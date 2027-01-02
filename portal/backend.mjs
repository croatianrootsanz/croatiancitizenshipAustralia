// Connected-staging adapter. Auth via Supabase SDK; no service role or secret in browser.
export function connectedAdapter(config){
 const s=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:config.persistSession!==false,autoRefreshToken:true}});
 const unwrap=async promise=>{const {data,error}=await promise;if(error)throw Error(error.message||'Request unavailable');return data};
 const rpc=(name,args={})=>unwrap(s.rpc(name,args));
 async function edge(action,fields={}){
   const {data:{session}}=await s.auth.getSession();
   if(!session)throw Error('Please sign in again.');
   const form=new FormData();form.append('action',action);
   for(const [key,val] of Object.entries(fields)){if(val!==undefined&&val!==null)form.append(key,val)}
   const r=await fetch(config.supabaseUrl.replace(/\/$/,'')+'/functions/v1/portal-documents',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:config.supabaseAnonKey},body:form});
   if(!r.ok){let message='Document request failed.';try{message=(await r.json()).error||message}catch{}throw Error(message)}
   return action==='read'?r.blob():r.json()
 }
 return {mode:'connected-staging',role:'client',auth:s.auth,
 async checkout(id,desired){if(!config.paymentsEnabled)throw Error('Test checkout is disabled.');const{data:{session}}=await s.auth.getSession();if(!session)throw Error('Sign in required.');const response=await fetch(config.supabaseUrl+'/functions/v1/portal-checkout',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:config.supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({case_id:id,desired})});const data=await response.json();if(!response.ok||typeof data.url!=='string'||!data.url.startsWith('https://checkout.stripe.com/'))throw Error(data.error||'Test checkout unavailable');return data.url},
 async paymentHistory(){return rpc('portal_checkout_history')},
 async queueStats(){return rpc('portal_staff_counts')},
 async roleInfo(){return {staff:await rpc('portal_is_staff'),enrolled:await rpc('portal_staff_enrolled')}},
 async listCases(){return unwrap(s.from('portal_cases').select('*').order('updated_at',{ascending:false}))},
 async listDocs(id){return unwrap(s.from('portal_documents').select('*').eq('case_id',id).order('created_at'))},
 async listMessages(id){return unwrap(s.from('portal_messages').select('id,case_id,sender,body,created_at').eq('case_id',id).order('created_at'))},
 async createCase(country){return rpc('portal_create_case',{p_country:country})},
 async saveCase(id,state){return rpc('portal_save_case',{p_case:id,p_state:state})},
 async upload(id,file,metadata){if(!config.uploadsEnabled)throw Error('Connected staging uploads are disabled.');return edge('upload',{case_id:id,file,label:metadata.label,doc_type:metadata.doc_type,generation:String(metadata.generation),issue_date:metadata.issue_date||''})},
 async getFile(doc){return edge('read',{document_id:doc.id})},
 async removeDoc(doc){return edge('delete',{document_id:doc.id})},
 async saveExtracted(doc,extracted){return rpc('portal_save_extracted',{p_doc:doc.id,p_fields:extracted})},
 async review(doc,status,note){return rpc('portal_staff_review',{p_doc:doc.id,p_status:status,p_note:note})},
 async requestReview(id){return rpc('portal_request_review',{p_case:id})},
 async finish(id){return rpc('portal_staff_finish',{p_case:id})},
 async activate(id,pkg){return rpc('portal_staff_activate_test',{p_case:id,p_package:pkg})},
 async message(id,body){return rpc('portal_send_message',{p_case:id,p_body:body})},
 async privacy(kind){return rpc('portal_request_privacy',{p_kind:kind})}
 };
}
