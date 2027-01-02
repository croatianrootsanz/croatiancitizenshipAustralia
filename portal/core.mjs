// Shared deterministic workflow rules; no identity or citizenship decisions.
export const MAX_FILE=2_000_000, CLIENT_QUOTA=30_000_000;
export const FILE_TYPES=['application/pdf','image/jpeg','image/png','image/webp'];
export const DOC_TYPES=[
 ['birth','Birth certificate'],['marriage','Marriage certificate'],['death','Death certificate'],
 ['passport','Passport / proof of citizenship'],['police','Police certificate'],['migration','Migration evidence'],
 ['citizenship','Croatian citizenship record'],['apostille','Apostille'],['translation','Certified translation'],
 ['name-change','Name change record'],['support','Supporting evidence']
];
export const STAGES=[
 ['eligibility','Eligibility assessment','eligibility.html'],
 ['personal','Personal information',null],
 ['citizenship','Citizenship & residency',null],
 ['ancestry','Croatian ancestry','citizenship-through-grandparents.html'],
 ['appointment','Costs & appointment','appointments.html'],
 ['family','Family tree','journey.html#ancestry'],
 ['checklist','Required certificates','document-checklist.html'],
 ['uploads','Document uploads',null],
 ['scan','Scan & extract','preparation.html'],
 ['consistency','Evidence consistency',null],
 ['police','Police certificates','police-certificates.html'],
 ['authentication','Apostilles & translations','authentication.html'],
 ['motivation','Biography & motivation','journey.html#letter'],
 ['application','Application form','application-forms.html'],
 ['review','Automated readiness check',null],
 ['complete','Preparation complete',null]
];
export const reviewStates=['awaiting_review','needs_correction','reviewed'];
export const validDate=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s};
export function monthLimit(s,months=6){if(!validDate(s))return null;const y=+s.slice(0,4),m=+s.slice(5,7),d=+s.slice(8,10);const dt=new Date(Date.UTC(y,m-1+months,1));dt.setUTCDate(Math.min(d,new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,0)).getUTCDate()));return dt.toISOString().slice(0,10)}
export function deadlineInfo(issue,appointment,today=new Date().toISOString().slice(0,10)){
 const limit=monthLimit(issue); if(!limit)return {status:'unknown',label:'Issue date needed'};
 if(!validDate(today))return {status:'unknown',label:'Confirm current date'};
 if(issue>today)return {status:'attention',label:'Issue date is in the future; verify the record'};
 const days=Math.ceil((Date.parse(limit)-Date.parse(today))/86400000);
 if(days<=0)return {status:'attention',label:'Six-month planning threshold reached',limit,days};
 if(validDate(appointment)&&appointment>=limit)return {status:'attention',label:'May need a replacement before appointment',limit,days};
 return {status:days<=30?'attention':'ok',label:days+' days to six-month planning threshold',limit,days};
}
export function bytesLabel(n){return n>=1_000_000?(n/1_000_000).toFixed(1)+' MB':Math.ceil(n/1000)+' KB'}
export function checkFile(meta,used=0,duplicate=false){
 if(!FILE_TYPES.includes(meta.type))return 'Use PDF, JPG, PNG or WebP.';
 if(!Number.isSafeInteger(meta.size)||meta.size<1)return 'File is empty or invalid.';
 if(meta.size>MAX_FILE)return 'File exceeds 2 MB. Optimise it or split into related parts.';
 if(used+meta.size>CLIENT_QUOTA)return 'This account would exceed its 30 MB quota.';
 if(duplicate)return 'This file is already in the application.';
 return null;
}
export function requiredDocs(state={}){
 const n=Number(state.generation);const depth=Number.isInteger(n)&&n>=1&&n<=10?n:2;
 const out=[{id:'passport',label:'Applicant passport / citizenship evidence',type:'passport'},...Array.from({length:depth+1},(_,g)=>({id:'birth-'+g,label:(g===0?'Applicant':g===1?'Parent':g===2?'Grandparent':g===3?'Great-grandparent':'Ancestor generation '+g)+' birth certificate',type:'birth',generation:g})),{id:'migration',label:'Evidence of ancestor’s emigration',type:'migration'},{id:'police',label:'Police certificates for applicable countries',type:'police'},{id:'apostille',label:'Apostilles where required',type:'apostille'},{id:'translation',label:'Accepted Croatian translations where required',type:'translation'}];
 if(state.married==='yes')out.push({id:'marriage',label:'Applicable marriage certificate',type:'marriage'});
 return out;
}
export function progress(caseRow,docs=[]){const set=new Set(caseRow.state?.completed||[]);set.delete('review');set.delete('complete');if(caseRow.review_status==='reviewed')set.add('review');if(caseRow.status==='preparation_complete')set.add('complete');const total=STAGES.filter(([id])=>set.has(id)).length;return {total,percent:Math.round(total/STAGES.length*100),next:STAGES.find(([id])=>!set.has(id))||null,review:docs.filter(d=>d.review_status==='awaiting_review').length}}
export function statusLabel(s){return ({awaiting_review:'Awaiting review',needs_correction:'Needs correction',reviewed:'Reviewed',draft:'In preparation',preparation_complete:'Preparation complete',requested:'Review requested',not_requested:'Not requested',diy:'Free DIY',audit:'Guided Application',complete:'Complete Application',test:'Test payment'})[s]||'Not set'}
export function packText(c,docs,findings=[]){
 const req=requiredDocs(c.state);return ['CROATIAN CITIZENSHIP ANZ','APPLICATION PREPARATION WORKSHEET — '+c.reference,'Educational preparation only. Not a citizenship approval or official document.', 'Country: '+c.country,'Potential relationship: '+(c.state?.generation||'Not established'),'Appointment: '+(c.state?.appointment||'Not booked'),'','DOCUMENT INVENTORY',...docs.map(d=>[d.label,statusLabel(d.review_status),d.issue_date||'Date not entered'].join(' | ')),'','REQUIREMENTS TO VERIFY',...req.map(d=>'- '+d.label),'','REVIEW FINDINGS',...findings.map(f=>'- '+f),'','NEXT ACTIONS','Confirm requirements with the competent Croatian office. Review all drafts, obtain applicable originals and personally sign and lodge your application.'].join('\n')
}
export function makeReference(){return 'ANZ-'+crypto.randomUUID().slice(0,8).toUpperCase()}
export const emptyState=()=>({completed:[],generation:2,married:'unknown',appointment:'',citizenships:[],birthCountry:'',jurisdiction:'',residenceRegion:'',licenceRegion:'',bookedOffice:'',residenceConfirmed:'unknown',checklist:{},family:[],notes:'',motivation:''});

// Illustrative buffers, not processing-time promises or legal deadlines.
export const prepMilestones=[
 ['eligibility','Confirm your pathway',120],
 ['family','Connect your family records',100],
 ['checklist','Order historical and civil records',90],
 ['uploads','Collect your documents',60],
 ['consistency','Resolve document discrepancies',45],
 ['police','Confirm police-check timing with the consulate',35],
 ['authentication','Arrange required apostilles and translations',21],
 ['application','Prepare the unsigned application',14],
 ['review','Allow time for the final human review',7]
];
export function appointmentPlan(appointment,completed=[],today=new Date().toISOString().slice(0,10)){
 if(!validDate(appointment)||!validDate(today))return {days:null,tasks:[]};
 const days=Math.round((Date.parse(appointment)-Date.parse(today))/86400000),done=new Set(completed);
 return {days,tasks:prepMilestones.map(([id,label,buffer])=>{
  const target=new Date(Date.parse(appointment)-buffer*86400000).toISOString().slice(0,10);
  return {id,label,target,days:days-buffer,done:done.has(id)}
 })};
}
