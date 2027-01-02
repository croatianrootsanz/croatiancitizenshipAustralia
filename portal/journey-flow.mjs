// Educational workflow; neither completeness nor OCR constitutes legal eligibility or verified identity.
// The database retains the historical "audit" identifier for the Guided Application entitlement.
import {STAGES,requiredDocs,validDate,appointmentPlan} from './core.mjs?v=guided2';
import {appointmentRisk} from './appointment-review.mjs?v=guided2';
import {confirmedFieldGaps} from './family-review.mjs?v=guided2';
export const packages=Object.freeze({diy:{label:'DIY',paid:false,human:false},audit:{label:'Guided Application',paid:true,human:false},complete:{label:'Complete Application',paid:true,human:true}});
export const normalisePlan=p=>p==='guided'?'audit':Object.hasOwn(packages,p)?p:'diy';
export const hasGuidance=p=>packages[normalisePlan(p)].paid;
export const hasHumanReview=p=>packages[normalisePlan(p)].human;
export const humanQueueCase=c=>hasHumanReview(c?.package)&&['requested','reviewed'].includes(c?.review_status);
const stages={
 eligibility:['Understand your possible route before paying for preparation.','Complete the free screening and verify relevant questions with the competent authority. Do not transfer private legal-review answers into your account.','eligibility.html#screening'],
 personal:['Confirm your identity and current citizenship evidence.','Use your current passport; do not enter document numbers in the portal notes.','document-checklist.html#collection'],
 citizenship:['Identify citizenships and places of residence.','Additional citizenships may create document requirements. Confirm which police checks the office requires before ordering.','police-certificates.html'],
 ancestry:['Identify the direct ancestor and intervening generations.','Collect evidence of birth, relationship and emigration. Confirm unusual family circumstances individually.','emigration-evidence.html'],
 appointment:['Confirm the competent consulate and plan early.','Check official appointment availability and acceptable residence evidence. Use the date as a target, not a booking. Do not buy short-validity records prematurely. The official Croatian consular guidance is linked in the appointment guide.','appointments.html'],
 family:['Connect your family evidence chain.','Use documented given and family names, including historic spellings. Never overwrite an uncertain name without checking the original.','citizenship-through-grandparents.html'],
 checklist:['Identify which certificates you need before spending money.','Select the country of issue for every record in the free collection assistant. Follow its registry links and current fee guidance.','document-checklist.html#collection'],
 uploads:['Collect the relevant records in one place.','Use readable copies for preparation and retain official originals. Review copies are not substitutes for legally authenticated documents.','records.html'],
 scan:['Read each certificate and confirm its fields.','Choose the country and language reading preset, including English and te reo Māori for New Zealand. Check every name and date visually.','preparation.html'],
 consistency:['Compare names, dates and links across generations.','Investigate competing spellings, translation differences and missing fields. A text match is not proof of identity.','record-corrections.html'],
 police:['Confirm the timing and countries for police certificates.','Check the receiving office’s current validity and authentication requirements. Plan around the appointment.','police-certificates.html'],
 authentication:['Confirm apostilles and translations.','Use the issuing country’s official authentication service and confirm accepted translations with the receiving office.','authentication.html'],
 motivation:['Prepare a truthful biography and motivation draft.','Use your own facts and review all translated content before submission.','motivation-letter.html'],
 application:['Prepare the unsigned official application.','Use the draft only after confirming fields. Check the current official form and personally sign it.','application-forms.html'],
 review:['Run a final automated preparation check.','Resolve or investigate outstanding items. A human review is included only with Complete Application.','document-checklist.html'],
 complete:['Prepare to attend your appointment.','Review your original documents, current instructions and all outstanding checks before signing and submitting.','appointments.html']
};
const deps={personal:['eligibility'],citizenship:['personal'],ancestry:['eligibility'],appointment:['citizenship'],family:['ancestry'],checklist:['family'],uploads:['checklist'],scan:['uploads'],consistency:['scan'],police:['appointment'],authentication:['checklist','appointment'],motivation:['family'],application:['consistency'],review:['application','police','authentication'],complete:['review']};
export function taskInfo(id){const t=stages[id];return t?{why:t[0],how:t[1],guide:t[2],needs:deps[id]||[]}:null}
export function stagesFor(plan){
 return STAGES.map(([id,label,guide])=>[id,id==='review'?(hasHumanReview(plan)?'Automated check & human review':'Automated readiness check'):id==='complete'?(hasHumanReview(plan)?'Final preparation summary':'Your preparation summary'):label,guide]);
}
export function taskPlan(c,docs=[],findings=[],timing=[],today=new Date().toISOString().slice(0,10)){
 docs=docs.filter(d=>!c?.id||!d.case_id||d.case_id===c.id);
 const s=c?.state||{},done=new Set(s.completed||[]),packageId=normalisePlan(c?.package);
 // Never trust client-set review and complete markers.
 done.delete('review');done.delete('complete');
 const risk=appointmentRisk(c?.country,s),requirements=requiredDocs(s),issues=[];
 const add=(stage,label,detail)=>issues.push({stage,label,detail});
 for(const [id,label] of STAGES.filter(([id])=>!['review','complete'].includes(id)))if(!done.has(id))add(id,label,'You have not marked this preparation stage complete.');
 for(const r of requirements)if(s.checklist?.[r.id]!==true)add('checklist',r.label,'Confirm this checklist item and its applicability.');
 if(hasGuidance(packageId)){
  for(const r of requirements.filter(r=>r.type==='birth')){
   const records=docs.filter(d=>d.doc_type==='birth'&&d.generation===r.generation);
   if(records.length!==1)add('uploads',r.label,records.length?'Multiple records for one generation; clarify the correct evidence.':'No record has been added for this generation.');
  }
  for(const r of requirements.filter(r=>['passport','migration','police','marriage'].includes(r.type))){
   if(!docs.some(d=>d.doc_type===r.type))add('uploads',r.label,'No matching record is listed. If not applicable, confirm the correct route and requirement with the office.');
  }
  for(const d of docs){const gaps=confirmedFieldGaps(d);if(gaps.length)add('scan',d.label,'Fields to confirm: '+gaps.join(', ')+'.');if(d.review_status==='needs_correction')add('consistency',d.label,d.review_note||'Correction recorded.');}
  for(const f of findings.filter(x=>x.state!=='match'))add('consistency',f.title,f.message);
  for(const t of timing)add('police',t.doc?.label||'Time-sensitive record',t.label);
 }
 if(!validDate(s.appointment))add('appointment','Appointment date','Set an indicative target date once the office confirms the booking process.');
 else if(validDate(today)&&s.appointment<today)add('appointment','Appointment date','The recorded target date has passed; update it.');
 for(const issue of risk.issues)add('appointment','Consular arrangements',issue);
 const autoReady=issues.length===0;
 if(autoReady)done.add('review');
 if(hasHumanReview(packageId)){if(c.review_status==='reviewed')done.add('review');if(c.status==='preparation_complete'&&c.review_status==='reviewed')done.add('complete');}
 else if(autoReady)done.add('complete');
 const milestones=appointmentPlan(s.appointment,[...done],today).tasks.filter(t=>t.id!=='review'||hasHumanReview(packageId));
 const tasks=stagesFor(packageId).map(([id,label])=>({...taskInfo(id),id,label,done:done.has(id),target:milestones.find(t=>t.id===id)?.target||null,issues:issues.filter(t=>t.stage===id).length}));
 // Appointment planning is deliberately early, before time-sensitive records.
 const stage=tasks.find(t=>!t.done&&t.id==='appointment'&&done.has('eligibility')&&done.has('citizenship')&&done.has('ancestry'))||tasks.find(t=>!t.done);
 return {tasks,issues,autoReady,next:stage||null,total:tasks.filter(t=>t.done).length,percent:Math.round(tasks.filter(t=>t.done).length/tasks.length*100),requiresHuman:hasHumanReview(packageId),humanRequested:humanQueueCase(c),milestones};
}
export function reviewRequestAllowed(c,docs=[]){return hasHumanReview(c?.package)&&c.status==='draft'&&c.vault_enabled===true&&docs.length>0;}
export function documentLabel(c,d){
 if(d.review_status==='needs_correction')return 'Correction requested';
 if(hasHumanReview(c?.package)&&c.review_status!=='not_requested')return d.review_status==='reviewed'?'Human reviewed':'Awaiting human review';
 return Object.keys(d.extracted||{}).length?'Fields recorded · check original':'Fields not yet confirmed';
}
export function calendarText(c,today=new Date().toISOString().slice(0,10)){
 const tasks=appointmentPlan(c.state?.appointment,c.state?.completed||[],today).tasks.filter(t=>!t.done&&validDate(t.target)&&t.target>=today&&(t.id!=='review'||hasHumanReview(c.package)));
 // Intentionally generic titles; no names, reference, appointment location or sensitive information.
 const stamp=today.replaceAll('-','')+'T000000Z';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Croatian Citizenship ANZ//Preparation targets//EN','CALSCALE:GREGORIAN',...tasks.flatMap(t=>['BEGIN:VEVENT','UID:anz-preparation-'+t.id+'-'+t.target+'@local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+t.target.replaceAll('-',''),'SUMMARY:'+t.label,'DESCRIPTION:Suggested preparation target only. Confirm official requirements and appointment availability.','END:VEVENT']),'END:VCALENDAR',''].join('\r\n');
}

// Accept preparation categories only, never inferred eligibility or private legal answers.
export function safePlanningProfile(raw){
 if(!raw||!['au','nz'].includes(raw.country)||!Number.isInteger(raw.depth)||raw.depth<1||raw.depth>10)return null;
 return {country:raw.country==='nz'?'New Zealand':'Australia',generation:raw.depth,marriage:['yes','no'].includes(raw.marriage)?raw.marriage:'unknown'};
}
