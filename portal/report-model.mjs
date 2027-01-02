import {requiredDocs,progress,statusLabel,DOC_TYPES,STAGES} from './core.mjs?v=guided2';
import {timingWarnings,authInventory,packageOffers} from './review-core.mjs?v=guided2';
import {confirmedFieldGaps} from './family-review.mjs?v=guided2';
import {appointmentRisk} from './appointment-review.mjs?v=guided2';
import {documentLabel,taskPlan} from './journey-flow.mjs?v=guided2';

export const reportKinds={full:'Application preparation dossier',family:'Direct-line family tree',audit:'Document evidence check report',checklist:'Personalised preparation checklist',motivation:'Biography and motivation worksheet'};
export const relationLabel=g=>['Applicant','Parent','Grandparent','Great-grandparent','Great-great-grandparent'][g]||'Ancestor generation '+g;
const safe=(v,fallback='Not recorded')=>typeof v==='string'&&v.trim()?v.trim():fallback;
const fmt=(data)=>data.map(x=>safe(x,'')).filter(Boolean).join(' · ')||'Not recorded';
const row=(label,value,status,detail='')=>({label,value,status,detail});
const section=(title,subtitle,items)=>({title,subtitle,items});
const block=(label,value)=>({label,value});
export function buildReport(c,documents,findings=[],kind='full',{includeMotivation=true,today=new Date().toISOString().slice(0,10)}={}){
 if(!Object.hasOwn(reportKinds,kind))throw Error('Unknown report.');
 if(!c?.id||!c?.reference)throw Error('An application is required.');
 const s=c.state||{}, docs=documents.filter(d=>d.case_id===c.id),rawTiming=timingWarnings(docs,s.appointment,c.country,today),p=taskPlan(c,docs,findings,rawTiming,today);
 const family=Array.from({length:Math.max(1,Math.min(10,Number(s.generation)||2))+1},(_,g)=>{
   const f=(s.family||[]).find(x=>x.generation===g)||{};
   const matching=docs.filter(d=>d.doc_type==='birth'&&d.generation===g);
   return {label:relationLabel(g),value:safe(f.name,'Name not entered'),detail:fmt([f.year,f.place]),status:matching.length>1?'Multiple birth records - review':matching.length===1?documentLabel(c,matching[0]):'Birth record not listed',generation:g};
 });
 const required=requiredDocs(s).map(r=>{
   const matching=docs.filter(d=>d.doc_type===r.type&&(r.generation==null||d.generation===r.generation));
   const recorded=s.checklist?.[r.id]===true;
   return row(r.label,matching.length?matching.length+' listed record'+(matching.length===1?'':'s'):'No matching record listed',recorded?'Applicant marked prepared':'To confirm',matching.length?'Record presence is not proof of compliance.':'Check the applicable requirement with your office.');
 });
 const inventory=docs.map(d=>row(safe(d.label,'Untitled document'),fmt([DOC_TYPES.find(([id])=>d.doc_type===id)?.[1],relationLabel(d.generation),d.issue_date?'Issued '+d.issue_date:'Issue date not entered']),documentLabel(c,d),fmt([safe(d.review_note,''),confirmedFieldGaps(d).length?'Review fields missing: '+confirmedFieldGaps(d).join(', '):''])));
 const issues=findings.filter(f=>f.state!=='match').map(f=>row(safe(f.title,'Evidence check'),safe(f.field,'Family link'),f.state==='missing'?'Missing evidence':'Needs review',fmt([safe(f.message,''),f.left?'Record A: '+f.left:'',f.right?'Record B: '+f.right:''])));
 const timing=rawTiming.map(w=>row(safe(w.doc.label,'Document'),w.label,'Check timing',w.limit?'Planning threshold '+w.limit:'Confirm issue date and official requirements.'));
 const auth=authInventory(docs).map(a=>row(safe(a.doc.label,'Document'),'Apostille: '+a.apostille.replaceAll('_',' ')+' · Translation: '+a.translation.replaceAll('_',' '),'Confirm requirements',a.linkedApostilles+' associated apostille(s); '+a.linkedTranslations+' associated translation(s).'));
 const gaps=docs.flatMap(d=>confirmedFieldGaps(d).map(field=>row(safe(d.label,'Document'),field,'Unconfirmed / missing','Only a review reminder; some record types may not contain the field.')));
 const risk=appointmentRisk(c.country,s);
 const service=packageOffers.find(x=>x.id===c.package);
 const summary=section('Application overview','A snapshot of your recorded preparation, not a citizenship determination.',[
  block('Preparation status',p.percent+'% · '+p.total+' of '+STAGES.length+' workflow stages recorded'),
  block('Application country',c.country),block('Potential ancestral line',relationLabel(Number(s.generation)||2)),
  block('Service',service?service.label+' · Proposed fee A$'+service.amount:'Not selected'),
  block('Next recommended action',p.next?.label||'Confirm the official submission requirements.'),
  block('Human review',c.package==='complete'?statusLabel(c.review_status):'Not included in self-service plan'),block('Application status',statusLabel(c.status)),
  block('Documents listed',String(docs.length)),block('Review items flagged',String(issues.length+timing.length+gaps.length)),
  block('Court or citizenship decision','Not assessed. This is independent administrative preparation only.')
 ]);
 const familySec=section('Your direct family line','Applicant-provided information. Confirm every relationship against original evidence.',family);
 const inventorySec=section('Document inventory','Listed records and their recorded review status. Original scans are not embedded.',inventory.length?inventory:[block('No documents listed','Collect the originals relevant to your application.')]);
 const requirements=section('Personalised checklist','Suggested preparation tasks. Requirements depend on your route and consular office.',required);
 const fieldSec=section('Review missing information','These are review fields, not official document requirements. Confirm or leave unrecorded if a field is absent in the original.',gaps.length?gaps:[block('No expected review field gaps detected','Check the originals and confirm all recorded details.')]);
 const evidence=section('Evidence consistency','Only manually recorded fields are compared. Matches do not establish legal identity.',issues.length?issues:[block('No flagged discrepancies in recorded comparisons','Missing or unrecorded evidence may still exist. Inspect the records.')]);
 const timingSec=section('Certificate timing & authentication','Planning thresholds are not definitive legal expiry dates. Confirm the current official requirements.',[...timing,...auth,...(!timing.length&&!auth.length?[block('Nothing recorded yet','Add issue dates and verify authentication requirements.')]:[])]);
 const appointment=section('Cost and appointment planning','Review official fees, residence evidence, translations and appointment availability before ordering records.',[
  block('Appointment',safe(s.appointment,'Not booked')),block('Office',safe(s.bookedOffice,risk.office||'Confirm with competent office')),
  block('Residence evidence',safe(s.residenceConfirmed,'Not confirmed')),
  ...risk.issues.map(x=>row('Appointment risk',x,'Check before booking')),
  block('Preparation service fee',service?'A$'+service.amount+' (proposed package price; not a government fee)':'Not selected'),
  block('AUD upgrade credit','A$150 Guided Application payment may be credited toward A$500 Complete Application; A$350 difference, subject to verified payment.'),
  block('Third-party fees','Not calculated in this report. Use the country-specific cost calculator and confirm current government, certificate, apostille and translation fees.'),
 ]);
 const motivation=section('Biography & motivation','Draft notes only. Do not invent facts; verify all statements and arrange accepted translation where required.',[
  block('Applicant-provided draft notes',includeMotivation?safe(s.motivation,'No draft notes entered.'):'Not included in this export.'),
  block('Points to prepare','Your background and family connection; ancestor’s migration; reasons for applying; documentary support.'),
 ]);
 const final=section('Final readiness review','Before signing or lodging your application, complete and personally verify the outstanding work.',[
   ...STAGES.filter(([id])=>!['review','complete'].includes(id)).map(([id,label])=>row(label,'',s.completed?.includes(id)?'Applicant marked prepared':'Outstanding')),
   row('Automated preparation review','',p.autoReady?'No outstanding checklist items detected':'Preparation items require attention'),row('Human document review','',c.package==='complete'?statusLabel(c.review_status):'Not included in self-service plan'),row('Administrative completion','',statusLabel(c.status)),
   block('Official application form','Export the separate unsigned official-form draft; verify the current version and all unfilled fields, complete and sign personally.'),
 ]);
 let sections=kind==='full'?[summary,familySec,inventorySec,requirements,fieldSec,evidence,timingSec,appointment,motivation,final]:kind==='family'?[familySec]:kind==='audit'?[inventorySec,fieldSec,evidence,timingSec]:kind==='checklist'?[requirements,appointment,final]:[motivation,familySec];
 return {kind,title:reportKinds[kind],reference:c.reference,country:c.country,today,applicant:family[0].value,progress:p.percent,documents:docs.length,issues:issues.length+timing.length+gaps.length,sections};
}
