-- Guided Application uses the historical audit package ID. No live payments, public signup,
-- upload window, staff enrollment, or broad permissions are enabled by this migration.
begin;
-- Reviewer access is intentionally limited to Complete Application cases explicitly submitted.
drop policy cases_select on public.portal_cases;
drop policy docs_select on public.portal_documents;
drop policy messages_select on public.portal_messages;
create policy cases_select on public.portal_cases for select to authenticated using(
 owner_id=auth.uid() or (package='complete' and review_status in ('requested','reviewed') and (select public.portal_is_staff())));
create policy docs_select on public.portal_documents for select to authenticated using(storage_status='ready' and exists(
 select 1 from public.portal_cases c where c.id=case_id and (c.owner_id=auth.uid() or
 (c.package='complete' and c.review_status in ('requested','reviewed') and (select public.portal_is_staff())))));
create policy messages_select on public.portal_messages for select to authenticated using(exists(
 select 1 from public.portal_cases c where c.id=case_id and c.package='complete' and c.review_status in ('requested','reviewed') and
 (c.owner_id=auth.uid() or (select public.portal_is_staff()))));
-- Old staging uploads automatically marked review requested. Reset draft staging requests so all must explicitly resubmit. Completed historical tests remain intact.
update public.portal_cases set review_status='not_requested' where status='draft' and review_status='requested';
-- Only aggregate counts for non-review clients; no names or individual guided case details.
create or replace function public.portal_staff_counts() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.portal_is_staff() then raise exception 'Reviewer authentication required';end if;
 return (select jsonb_build_object('total',count(*),'diy',count(*) filter(where package='diy'),'guided',count(*) filter(where package='audit'),'complete',count(*) filter(where package='complete'),'pending',count(*) filter(where package='complete' and review_status='requested')) from public.portal_cases);
end$$;
revoke all on function public.portal_staff_counts() from public,anon;
grant execute on function public.portal_staff_counts() to authenticated;


create or replace function public.portal_request_review(p_case uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.portal_cases set review_status='requested',updated_at=now()
  where id=p_case and owner_id=auth.uid() and vault_enabled and status='draft' and package='complete' and review_status in ('not_requested','requested')
   and exists(select 1 from public.portal_documents d where d.case_id=p_case and d.storage_status='ready');
 if not found then raise exception 'Review is not available';end if;
 perform portal_private.log(auth.uid(),p_case,null,'request_review');
end$$;

create or replace function public.portal_send_message(p_case uuid,p_body text) returns void language plpgsql security definer set search_path='' as $$
declare c public.portal_cases; r text;
begin
 select * into c from public.portal_cases where id=p_case;
 if not found then raise exception 'Application not available';end if;
 if c.owner_id=auth.uid() then r:='client';elsif public.portal_is_staff() then r:='reviewer';else raise exception 'Access denied';end if;
 if c.package<>'complete' or c.review_status not in ('requested','reviewed') or not c.vault_enabled or length(trim(coalesce(p_body,''))) not between 1 and 2000 then raise exception 'Message unavailable';end if;
 if (select count(*) from public.portal_messages where case_id=p_case and created_at>now()-interval '1 minute')>=10 then raise exception 'Please wait before sending another message';end if;
 insert into public.portal_messages(case_id,sender,body) values(p_case,r,trim(p_body));
 perform portal_private.log(auth.uid(),p_case,null,'message');
end$$;

create or replace function public.portal_save_extracted(p_doc uuid,p_fields jsonb) returns public.portal_documents language plpgsql security definer set search_path='' as $$
declare d public.portal_documents; c public.portal_cases;
begin
 if p_fields is null or jsonb_typeof(p_fields)<>'object' or octet_length(p_fields::text)>8192 then raise exception 'Invalid confirmed fields';end if;
 if exists(select 1 from jsonb_each(p_fields) v where v.key not in ('name','given','surname','maiden','date','place','parentRole','parentName','parentDate','parentPlace','motherName','motherGiven','motherSurname','motherDate','motherPlace','fatherName','fatherGiven','fatherSurname','fatherDate','fatherPlace','spouse','marriageDate','deathDate','previousName','newName','issue','country','authority','apostille','translationDate','apostilleStatus','translationStatus','authFor') or jsonb_typeof(v.value)<>'string' or length(v.value#>>'{}')>200) then raise exception 'Unsupported field';end if;
 select * into d from public.portal_documents where id=p_doc and storage_status='ready';
 if not found then raise exception 'Document not available';end if;
 select * into c from public.portal_cases where id=d.case_id for update;
 perform 1 from public.portal_documents where id=p_doc and case_id=c.id and storage_status='ready' for update;
 if not found then raise exception 'Document not available';end if;
 if c.status<>'draft' or c.owner_id<>auth.uid() or c.package not in ('audit','complete') or not c.vault_enabled then raise exception 'Access denied';end if;
 if auth.uid() is null then raise exception 'Access denied';end if;
 if p_fields ? 'parentRole' and p_fields->>'parentRole' not in ('mother','father') then raise exception 'Invalid family link';end if;
 if exists(select 1 from jsonb_each_text(p_fields) v where v.key in ('apostilleStatus','translationStatus') and v.value not in ('present','not_present','not_applicable')) then raise exception 'Invalid authentication status';end if;
 if p_fields ? 'authFor' and (d.doc_type not in ('apostille','translation') or not exists(select 1 from public.portal_documents a where a.id::text=p_fields->>'authFor' and a.case_id=c.id and a.id<>p_doc and a.storage_status='ready' and a.doc_type not in ('apostille','translation'))) then raise exception 'Invalid linked certificate';end if;
 update public.portal_documents set extracted=p_fields,review_status='awaiting_review',review_note='' where id=p_doc returning * into d;
 update public.portal_cases set updated_at=now() where id=c.id;
 perform portal_private.log(auth.uid(),c.id,d.id,'save_extracted');return d;
end$$;

create or replace function public.portal_staff_review(p_doc uuid,p_status text,p_note text) returns public.portal_documents language plpgsql security definer set search_path='' as $$
declare d public.portal_documents; c public.portal_cases;
begin
 if not public.portal_is_staff() then raise exception 'Reviewer authentication required';end if;
 if p_status='needs_correction' and length(trim(coalesce(p_note,'')))=0 then raise exception 'Correction notes required';end if;
 if p_status not in ('awaiting_review','needs_correction','reviewed') or length(coalesce(p_note,''))>2000 then raise exception 'Invalid review';end if;
 select * into d from public.portal_documents where id=p_doc and storage_status='ready';
 if not found then raise exception 'Document not available';end if;
 select * into c from public.portal_cases where id=d.case_id for update;
 if c.status<>'draft' or c.package<>'complete' or c.review_status<>'requested' then raise exception 'Document not available';end if;
 update public.portal_documents d0 set review_status=p_status,review_note=coalesce(p_note,'')
 where d0.id=p_doc and d0.storage_status='ready' and exists(select 1 from public.portal_cases c where c.id=d0.case_id and c.status='draft') returning * into d;
 if not found then raise exception 'Document not available';end if;
 perform portal_private.log(auth.uid(),d.case_id,d.id,'review_document');return d;
end$$;

create or replace function public.portal_staff_finish(p_case uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.portal_is_staff() then raise exception 'Reviewer authentication required';end if;
 perform 1 from public.portal_cases where id=p_case and status='draft' and package='complete' and review_status='requested' for update;
 if not found then raise exception 'Application not ready';end if;
 if not exists(select 1 from public.portal_documents where case_id=p_case and storage_status='ready')
  or exists(select 1 from public.portal_documents where case_id=p_case and (storage_status<>'ready' or review_status<>'reviewed')) then raise exception 'Review outstanding documents first';end if;
 update public.portal_cases set review_status='reviewed',status='preparation_complete',updated_at=now() where id=p_case;
 perform portal_private.log(auth.uid(),p_case,null,'finish_review');
end$$;

create or replace function public.portal_reserve_upload(p_actor uuid,p_case uuid,p_label text,p_type text,p_generation integer,p_issue date,p_mime text,p_bytes integer,p_hash text)
 returns public.portal_documents language plpgsql security definer set search_path='' as $$
declare c public.portal_cases; d public.portal_documents; u bigint; capacity bigint; can_upload boolean; doc_id uuid:=gen_random_uuid();
begin
 select (allow_uploads and synthetic_until>now()),max_vault_bytes into can_upload,capacity from portal_private.settings where id=true for update;
 if can_upload is distinct from true then raise exception 'Vault is disabled';end if;
 select * into c from public.portal_cases where id=p_case and owner_id=p_actor and vault_enabled and package in ('audit','complete') and status='draft' for update;
 if not found then raise exception 'Upload not available';end if;
 if not exists(select 1 from portal_private.synthetic_test_owners where owner_id=p_actor) then raise exception 'Synthetic test only';end if;
 if p_bytes is null or p_bytes not between 1 and 2000000 then raise exception 'Maximum file size is 2 MB';end if;
 select coalesce(sum(size_bytes),0) into u from public.portal_documents where case_id=c.id;
 if u+p_bytes>30000000 then raise exception 'Application exceeds 30 MB';end if;
 select coalesce(sum(size_bytes),0) into u from public.portal_documents;
 if u+p_bytes>capacity then raise exception 'Vault capacity reached';end if;
 if exists(select 1 from public.portal_documents where case_id=c.id and fingerprint=p_hash) then raise exception 'Duplicate document';end if;
 if (select count(*) from public.portal_documents where case_id=c.id)>=150 then raise exception 'Document count limit reached';end if;
 insert into public.portal_documents(id,case_id,object_key,label,doc_type,generation,issue_date,mime,size_bytes,fingerprint)
 values(doc_id,c.id,c.owner_id::text||'/'||doc_id::text,trim(p_label),p_type,p_generation,p_issue,p_mime,p_bytes,p_hash) returning * into d;
 perform portal_private.log(p_actor,c.id,d.id,'reserve_upload');return d;
end$$;

create or replace function public.portal_upload_ready(p_doc uuid) returns void language plpgsql security definer set search_path='' as $$
declare d public.portal_documents;
begin
 select * into d from public.portal_documents where id=p_doc and storage_status='reserved';
 if not found then raise exception 'Upload reservation not available';end if;
 perform 1 from public.portal_cases where id=d.case_id for update;
 update public.portal_documents set storage_status='ready' where id=p_doc and storage_status='reserved' returning * into d;
 if not found then raise exception 'Upload reservation not available';end if;
 update public.portal_cases set updated_at=now() where id=d.case_id;
 perform portal_private.log(null,d.case_id,d.id,'upload_ready');
end$$;

create or replace function public.portal_authorize_document(p_actor uuid,p_staff boolean,p_doc uuid,p_action text)
 returns public.portal_documents language plpgsql security definer set search_path='' as $$
declare d public.portal_documents; c public.portal_cases;
begin
 if p_action not in ('read','delete') then raise exception 'Invalid action';end if;
 select * into d from public.portal_documents where id=p_doc and storage_status='ready';
 if not found then raise exception 'Document not available';end if;
 select * into c from public.portal_cases where id=d.case_id for update;
 select * into d from public.portal_documents where id=p_doc and case_id=c.id and storage_status='ready' for update;
 if not found then raise exception 'Document not available';end if;
 if c.owner_id<>p_actor and not (p_staff and c.package='complete' and c.review_status in ('requested','reviewed') and exists(select 1 from portal_private.staff where user_id=p_actor)) then raise exception 'Document not available';end if;
 if p_actor is null then raise exception 'Document not available';end if;
 if p_action='read' then perform portal_private.log(p_actor,c.id,d.id,'document_read');
 elsif c.owner_id=p_actor then
  update public.portal_documents set storage_status='deleting' where id=p_doc returning * into d;
  update public.portal_cases set status='draft',review_status=case when review_status='requested' and package='complete' then 'requested' else 'not_requested' end,updated_at=now() where id=c.id;
  perform portal_private.log(p_actor,c.id,d.id,'document_delete');
 else raise exception 'Document not available';end if;
 return d;
end$$;

create or replace function public.portal_upload_cleanup(p_doc uuid,p_deleted boolean) returns void language plpgsql security definer set search_path='' as $$
declare d public.portal_documents;
begin
 select * into d from public.portal_documents where id=p_doc and storage_status in ('reserved','deleting','cleanup_required');
 if not found then raise exception 'Not eligible for cleanup';end if;
 perform 1 from public.portal_cases where id=d.case_id for update;
 select * into d from public.portal_documents where id=p_doc and storage_status in ('reserved','deleting','cleanup_required') for update;
 if not found then raise exception 'Not eligible for cleanup';end if;
 if p_deleted then
  delete from public.portal_documents where id=p_doc;
  update public.portal_cases set status='draft',review_status=case when review_status='requested' and package='complete' then 'requested' else 'not_requested' end,updated_at=now() where id=d.case_id;
 else update public.portal_documents set storage_status='cleanup_required' where id=p_doc;end if;
 perform portal_private.log(null,d.case_id,d.id,'upload_cleanup');
end$$;

-- CREATE OR REPLACE retains existing privileges. Explicitly reaffirm restricted callers.
revoke all on function public.portal_reserve_upload(uuid,uuid,text,text,integer,date,text,integer,text),public.portal_upload_ready(uuid),public.portal_authorize_document(uuid,boolean,uuid,text),public.portal_upload_cleanup(uuid,boolean) from public,anon,authenticated;
grant execute on function public.portal_reserve_upload(uuid,uuid,text,text,integer,date,text,integer,text),public.portal_upload_ready(uuid),public.portal_authorize_document(uuid,boolean,uuid,text),public.portal_upload_cleanup(uuid,boolean) to service_role;
commit;
