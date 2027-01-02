import {compareEvidence,canonicalDate,namePartsConflict,fieldLabels} from '../intelligence.mjs?v=ocr20270102';
const clean=v=>typeof v==='string'?v.trim():'';
const full=(f,p='')=>clean(f[p?p+'Name':'name'])||(clean(f[p?p+'Given':'given'])&&clean(f[p?p+'Surname':'surname'])?[clean(f[p?p+'Given':'given']),clean(f[p?p+'Surname':'surname'])].join(' '):'');
export function familyProposal(state,documents){
 const rows=[];const generation=Math.max(1,Math.min(10,Number(state.generation)||2));
 for(let g=0;g<=generation;g++){
 const chosen=documents.filter(d=>d.doc_type==='birth'&&d.generation===g&&d.review_status!=='needs_correction'&&Object.keys(d.extracted||{}).length);
 const entered=state.family?.find(f=>f.generation===g);
 if(chosen.length!==1){rows.push({generation:g,status:chosen.length?'ambiguous':'missing',entered,name:'',date:'',place:'',source:null});continue}
 const d=chosen[0],f=d.extracted||{},date=canonicalDate(f.date)||'',name=full(f),place=clean(f.place);
 let diffs=[];if(namePartsConflict(f))diffs.push('Full name and given/surname fields disagree. Check the original.');
 if(entered?.name&&name){const c=compareEvidence(entered.name,name,'Name');if(c.state!=='match')diffs.push(c.message)}
 if(entered?.year&&date&&entered.year!==date.slice(0,4))diffs.push('Entered birth year differs from certificate.');
 if(entered?.place&&place){const c=compareEvidence(entered.place,place,'Birth place');if(c.state!=='match')diffs.push(c.message)}
 rows.push({generation:g,status:diffs.length?'review':name&&date&&place?'proposed':'incomplete',entered,name,date,place,source:d.label,diffs})
 }
 return rows
}
export function populateFamily(state,proposal){
 const previous=Array.isArray(state.family)?structuredClone(state.family):[];const result=[];
 for(const row of proposal){const old=previous.find(f=>f.generation===row.generation)||{generation:row.generation,name:'',year:'',place:''};
 if(row.status!=='proposed'&&row.status!=='incomplete'){result.push(old);continue}
 result.push({...old,name:old.name||row.name,year:old.year||(row.date||'').slice(0,4),place:old.place||row.place});
 }return result
}
export function confirmedFieldGaps(doc){
 const f=doc.extracted||{},missing=[];
 const fields=({birth:['name','date','place'],death:['name','deathDate'],marriage:['name','spouse','marriageDate'],police:['issue'],citizenship:['name'],apostille:['apostille'],translation:['translationDate']})[doc.doc_type]||[];
 for(const k of fields){
  const missingField=k==='name'?!full(f)||namePartsConflict(f):k==='date'||k==='issue'||k==='deathDate'||k==='marriageDate'||k==='apostille'||k==='translationDate'?!canonicalDate(f[k]||((k==='issue'||k==='apostille')?doc.issue_date:'')):!clean(f[k]);
  if(missingField)missing.push(fieldLabels[k]||k);
 }
 return missing;
}
export function reviewTasks(c,docs,findings,timing=[]){
 const issues=[];
 for(const p of familyProposal(c.state,docs))if(['missing','ambiguous','incomplete','review'].includes(p.status))issues.push({kind:'family',label:'Generation '+p.generation,detail:p.status==='review'?p.diffs.join(' '):p.status});
 for(const d of docs){
  if(d.review_status==='needs_correction'||(c.package==='complete'&&c.review_status==='requested'&&d.review_status!=='reviewed'))issues.push({kind:'document',label:d.label,detail:d.review_status==='needs_correction'?'Correction requested':'Awaiting human review',docId:d.id,priority:d.review_status==='needs_correction'?0:3});
  const gaps=confirmedFieldGaps(d);if(gaps.length)issues.push({kind:'field',label:d.label,detail:'Unconfirmed or missing review fields: '+gaps.join(', '),docId:d.id,priority:2});
 }
 for(const f of findings)if(f.state!=='match')issues.push({kind:'comparison',label:f.title,detail:f.message});
 for(const t of timing)issues.push({kind:'timing',label:t.doc.label,detail:t.label});
 const priorities={comparison:0,timing:1,field:2,family:2,document:3};return issues.sort((a,b)=>(a.priority??priorities[a.kind]??4)-(b.priority??priorities[b.kind]??4))
}
export function motivationWorksheet(c){
 const f=(c.state.family||[]).map(a=>'Generation '+a.generation+': '+[a.name,a.year,a.place].filter(Boolean).join(' | ')).join('\n');
 return ['DRAFT ONLY — NOT READY FOR SUBMISSION','Complete a truthful biography and motivation statement in Croatian. Have the translation reviewed.','Application route and personal background (applicant provided):', 'Country of residence: '+c.country,'Citizenships: '+(c.state.citizenships||[]).join(', '),'Family line (applicant provided):',f,'Applicant’s own motivation notes:',c.state.motivation||'[Not provided]','Complete: education, employment, residence history and personal reasons if required by the official form. Do not invent details.'].join('\n');
}
