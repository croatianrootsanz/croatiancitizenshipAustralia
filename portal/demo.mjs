// Fictional, in-memory data. No real records, authentication, network, or persistence.
import {emptyState,checkFile} from './core.mjs';
import {normalisePlan,hasGuidance,hasHumanReview,reviewRequestAllowed,humanQueueCase} from './journey-flow.mjs';
const now=new Date().toISOString();
export function syntheticCases(){
 return [
 {id:'demo-1',reference:'ANZ-DEMO-001',country:'Australia',status:'draft',review_status:'requested',package:'complete',vault_enabled:true,state:{...emptyState(),completed:['eligibility','personal','citizenship','ancestry','family','checklist','uploads'],generation:2,married:'no',appointment:'2027-05-10',citizenships:['Australia','United Kingdom'],birthCountry:'Australia',jurisdiction:'WA',family:[{generation:0,name:'Fictional Applicant A',year:'1988',place:'Perth'},{generation:1,name:'Fictional Parent A',year:'1960',place:'Perth'},{generation:2,name:'Fictional Ancestor A',year:'1930',place:'Korčula'}]},updated_at:now},
 {id:'demo-2',reference:'ANZ-DEMO-002',country:'New Zealand',status:'draft',review_status:'not_requested',package:'audit',vault_enabled:true,state:{...emptyState(),completed:['eligibility','ancestry'],generation:3},updated_at:now},
 {id:'demo-3',reference:'ANZ-DEMO-003',country:'Australia',status:'preparation_complete',review_status:'reviewed',package:'complete',vault_enabled:true,state:{...emptyState(),completed:['eligibility','personal','citizenship','ancestry','family','checklist','uploads','scan','consistency','police','authentication','motivation','application','appointment']},updated_at:now}
 ];
}
export function syntheticDocs(){return [
 {id:'demo-birth1',case_id:'demo-1',label:'Applicant birth certificate (fictional)',doc_type:'birth',generation:0,size_bytes:820000,review_status:'reviewed',issue_date:'2026-11-10',extracted:{name:'Fictional Applicant A',parentName:'Fictional Parent A',date:'1988-04-07'},review_note:'Example only. Names are fictional.'},
 {id:'demo-birth2',case_id:'demo-1',label:'Parent birth certificate (fictional)',doc_type:'birth',generation:1,size_bytes:640000,review_status:'needs_correction',issue_date:'2026-12-05',extracted:{name:'Fictional Parent B',parentName:'Fictional Ancestor A',date:'1960-06-04'},review_note:'Example spelling mismatch; clarify the family connection.'},
 {id:'demo-migration',case_id:'demo-1',label:'Migration evidence (fictional)',doc_type:'migration',generation:2,size_bytes:1040000,review_status:'awaiting_review',issue_date:'',extracted:{},review_note:''},
 {id:'demo-police',case_id:'demo-1',label:'Police certificate (fictional)',doc_type:'police',generation:0,size_bytes:420000,review_status:'awaiting_review',issue_date:'2026-08-10',extracted:{},review_note:''}
]}
export function demoAdapter(options={}){
 let cases=syntheticCases(),docs=syntheticDocs(),messages=[{id:'demo-msg',case_id:'demo-1',sender:'reviewer',body:'Fictional review request: please check the parent name on the example birth certificate.',created_at:now}];
 if(options.package){const pkg=normalisePlan(options.package);cases[0]={...cases[0],package:pkg,vault_enabled:hasGuidance(pkg),review_status:'not_requested'};if(!hasGuidance(pkg)){docs=docs.filter(d=>d.case_id!==cases[0].id);messages=[];}if(!hasHumanReview(pkg))messages=[];}
 if(options.blank===true){cases[0]={...cases[0],reference:'ANZ-DEMO-NEW',country:options.country==='New Zealand'?'New Zealand':'Australia',review_status:'not_requested',state:{...emptyState(),...(options.profile?{generation:options.profile.generation,married:options.profile.marriage}:{})}};docs=docs.filter(d=>d.case_id!==cases[0].id);messages=[];}
 const files=new Map();const copy=x=>structuredClone(x);
 const access=(role,id)=>{if(!cases.some(c=>c.id===id)||(role!=='admin'&&id!==cases[0].id)||(role==='admin'&&!humanQueueCase(cases.find(c=>c.id===id))))throw Error('Application not available.');};
 const record=(role,doc)=>{const d=docs.find(d=>d.id===doc.id);if(!d)throw Error('Document not available.');access(role,d.case_id);return d;};
 return {mode:'demo',role:'client',
 async listCases(){return copy(this.role==='admin'?cases:cases.slice(0,1))},
 async listDocs(id){access(this.role,id);return copy(docs.filter(d=>d.case_id===id))},
 async listMessages(id){access(this.role,id);return copy(messages.filter(m=>m.case_id===id))},
 async createCase(){return copy(cases[0])},
 async saveCase(id,state){const c=cases.find(c=>c.id===id);if(this.role!=='client'||id!==cases[0].id)throw Error('Only the fictional owner can edit the application.');c.state=copy(state);return copy(c)},
 async upload(id,file,metadata){if(this.role!=='client'||id!==cases[0].id)throw Error('Only the fictional owner can add test documents.');const c=cases.find(c=>c.id===id);if(c.status!=='draft'||!hasGuidance(c.package)||!c.vault_enabled)throw Error('Paid preparation preview is required.');const existing=docs.filter(d=>d.case_id===id);const violation=checkFile(file,existing.reduce((n,d)=>n+d.size_bytes,0),existing.some(d=>d.fingerprint&&d.fingerprint===metadata.fingerprint));if(violation)throw Error(violation);const d={id:crypto.randomUUID(),case_id:id,doc_type:metadata.doc_type,generation:metadata.generation,label:metadata.label,size_bytes:file.size,review_status:'awaiting_review',issue_date:metadata.issue_date||'',extracted:{},review_note:'',fingerprint:metadata.fingerprint};files.set(d.id,file);docs.push(d);return copy(d)},
 async getFile(doc){const d=record(this.role,doc);return files.get(d.id)||null},
 async removeDoc(doc){const d=record(this.role,doc);if(this.role!=='client'||d.case_id!==cases[0].id)throw Error('Only the fictional owner can delete.');docs=docs.filter(d=>d.id!==doc.id);files.delete(doc.id);const c=cases.find(c=>c.id===d.case_id);c.status='draft';c.review_status=hasHumanReview(c.package)&&c.review_status==='requested'?'requested':'not_requested'},
 async saveExtracted(doc,extracted){const d=record(this.role,doc);const c=cases.find(c=>c.id===d.case_id);if(c.status!=='draft')throw Error('Application is complete.');if(this.role!=='client'||!hasGuidance(c.package))throw Error('Owner preparation access required.');d.extracted=copy(extracted);d.review_status='awaiting_review';d.review_note='';return copy(d)},
 async review(doc,status,note){if(this.role!=='admin')throw Error('Reviewer only.');const d=record(this.role,doc);if(cases.find(c=>c.id===d.case_id).status!=='draft')throw Error('Application is complete.');d.review_status=status;d.review_note=note;return copy(d)},
 async requestReview(id){if(this.role!=='client'||id!==cases[0].id)throw Error('Owner only.');const c=cases.find(c=>c.id===id);if(!reviewRequestAllowed(c,docs.filter(d=>d.case_id===id)))throw Error('Complete Application and submitted records required.');c.review_status='requested'},
 async previewUpgrade(id,desired){if(this.role!=='client'||id!==cases[0].id)throw Error('Owner only.');const c=cases[0],target=normalisePlan(desired);if(!hasGuidance(target)||target===c.package||c.package==='complete'||(c.package==='audit'&&target!=='complete'))throw Error('Upgrade unavailable.');c.package=target;c.vault_enabled=true;c.review_status='not_requested';return copy(c)},
 async finish(id){if(this.role!=='admin')throw Error('Reviewer only.');access(this.role,id);const c=cases.find(c=>c.id===id);if(!docs.some(d=>d.case_id===id)||docs.some(d=>d.case_id===id&&d.review_status!=='reviewed'))throw Error('Outstanding documents must be reviewed first.');c.review_status='reviewed';c.status='preparation_complete'},
 async message(id,body){access(this.role,id);if(!humanQueueCase(cases.find(c=>c.id===id)))throw Error('Human review has not been requested.');if(typeof body!=='string'||!body.trim()||body.length>2000)throw Error('Message unavailable.');messages.push({id:crypto.randomUUID(),case_id:id,sender:this.role==='admin'?'reviewer':'client',body,created_at:new Date().toISOString()})}
 };
}
