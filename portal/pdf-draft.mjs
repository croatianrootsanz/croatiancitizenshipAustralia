import {canonicalDate,namePartsConflict} from '../intelligence.mjs?v=ocr20270102';
import {makeFilledPDF,TEMPLATE_HASH,pdfMap} from '../preparation-core.mjs';
const asText=v=>typeof v==='string'?v.trim():'';
const croDate=v=>{const d=canonicalDate(v);return d?d.split('-').reverse().join('.'):''};
const person=(f,prefix)=>asText(f[prefix+'Name'])||[asText(f[prefix+'Given']),asText(f[prefix+'Surname'])].filter(Boolean).join(' ');
const placeDate=(f,prefix)=>[croDate(f[prefix+'Date']),asText(f[prefix+'Place'])].filter(Boolean).join(', ');
export const draftLabels={first:'Given names',last:'Surname',birthSurname:'Birth surname',dob:'Birth date (DD.MM.YYYY)',birthPlace:'Birthplace',citizenships:'Citizenships (applicant provided)',motherName:'Mother’s name',motherBirth:'Mother’s birth date and place',fatherName:'Father’s name',fatherBirth:'Father’s birth date and place'};
export function draftFields(c,docs){
 const births=docs.filter(d=>d.doc_type==='birth'&&d.generation===0&&(!d.storage_status||d.storage_status==='ready')&&d.review_status!=='needs_correction');
 const values={};const warnings=[];
 if(births.length!==1)warnings.push(births.length?'Multiple applicant birth records; choose the correct evidence manually.':'No applicant birth certificate confirmed yet.');
 else {const f=births[0].extracted||{};
 Object.assign(values,{first:asText(f.given),last:asText(f.surname),birthSurname:asText(f.maiden),dob:croDate(f.date),birthPlace:asText(f.place),motherName:person(f,'mother'),motherBirth:placeDate(f,'mother'),fatherName:person(f,'father'),fatherBirth:placeDate(f,'father')});
 if(namePartsConflict(f)){delete values.first;delete values.last;warnings.push('Confirmed full name and name components differ. Resolve the discrepancy before preparing a draft.');}
 for(const role of ['mother','father'])if(namePartsConflict(f,role)){delete values[role+'Name'];warnings.push('Confirmed '+role+' name fields disagree. Inspect the original.');}
 if(f.date&&!values.dob)warnings.push('Applicant date could not be parsed; check the original.');
 }
 values.citizenships=(c.state?.citizenships||[]).filter(x=>typeof x==='string').join(', ');
 return {values,warnings};
}
export async function createDraft(bytes,data,PDF,canvasFactory){
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==TEMPLATE_HASH)throw Error('The template revision is not recognised. Use the current official blank form.');
 const supported=Object.fromEntries(Object.entries(data).filter(([k,v])=>Object.hasOwn(draftLabels,k)&&Object.hasOwn(pdfMap,k)&&typeof v==='string'&&v.trim()));
 if(!supported.first||!supported.last)throw Error('Confirm given names and surname before creating a draft.');
 if(supported.dob&&!canonicalDate(supported.dob))throw Error('Check birth date format.');
 return makeFilledPDF(bytes,supported,PDF,canvasFactory);
}
