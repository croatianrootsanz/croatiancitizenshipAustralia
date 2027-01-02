// Adaptive, bounded OCR planning and review. Pure helpers; no network, storage or identity decisions.
import {extractDocument,canonicalDate,fold} from './intelligence.mjs?v=ocr20270102';
const identity=new Set(['name','given','surname','maiden','date','place','motherName','motherGiven','motherSurname','motherDate','motherPlace','fatherName','fatherGiven','fatherSurname','fatherDate','fatherPlace']);
const dates=new Set(['date','motherDate','fatherDate','parentDate','deathDate','marriageDate','issue','apostille','translationDate']);
export function expectedFields(type){
 return ({birth:['given','surname','date','place','motherName','fatherName'],death:['name','deathDate'],marriage:['name','spouse','marriageDate'],police:['name','issue'],citizenship:['name','issue'],'name-change':['previousName','newName'],apostille:['apostille'],translation:['translationDate']})[type]||[];
}
function usable(k,c){return Boolean(c?.value&&!c.warning&&(!dates.has(k)||canonicalDate(c.value))&&(c.confidence==null||c.confidence>=45))}
export function hasField(fields,key){
 const ok=k=>(fields[k]||[]).length===1&&usable(k,fields[k][0]);
 if(key==='name')return ok(key)||(ok('given')&&ok('surname'));
 if(key==='given'||key==='surname')return ok(key)||ok('name');
 if(key==='motherName'||key==='fatherName'){const r=key.slice(0,-4);return ok(key)||(ok(r+'Given')&&ok(r+'Surname'))}
 return ok(key);
}
export function assessPass(lines,extraction=extractDocument(lines)){
 const fields=extraction.fields||{},type=extraction.classification.translatedType||extraction.classification.type;
 let score=type==='unknown'?0:3;
 for(const [key,candidates] of Object.entries(fields)){
  if(candidates.length!==1){score-=Math.min(2,candidates.length-1);continue}
  const c=candidates[0];if(!usable(key,c)){score-=.5;continue}
  let weight=identity.has(key)?(dates.has(key)?4:3):dates.has(key)?2:1;
  if(c.confidence!==null&&c.confidence<70)weight*=.65;
  score+=weight;
 }
 const missing=expectedFields(type).filter(k=>!hasField(fields,k));
 return {score,missing,usable: Object.entries(fields).filter(([k,c])=>c.length===1&&usable(k,c[0])).length,type,lines:lines.length,needsRetry:type==='unknown'||missing.length>0||Object.values(fields).some(v=>v.length>1||v.some(c=>c.warning||c.confidence!=null&&c.confidence<65))};
}
export function looksCroatian(lines){
 const raw=fold(lines.map(x=>x.text).join(' '));
 return /republika hrvatska|rodni list|matice rodenih|smrtni list|maticni ured|vjencani list|datum rodenja|sudski tumac|(?:\bime\b.*\bprezime\b)/.test(raw);
}
export const passKey=p=>[p.language,p.layout,p.contrast,p.rotation??0,p.crop??0,p.resolution??2600].join(':');
export function planFallbacks(first,assessment,{countryHint='auto',language='auto',auto=true,nz=false,croatian=false,rotation=0,crop=0}={}){
 if(!auto)return [];
 const explicit=language!=='auto',isNZ=countryHint==='New Zealand'||(countryHint==='auto'&&nz),isHR=countryHint==='Croatia'||croatian;
 const lang=isNZ?'mri+eng':isHR?'hrv':first.language;
 const chosen=explicit?first.language:lang;
 const result=[];
 const add=(l,layout,contrast,extra={})=>{const p={language:l,layout,contrast,rotation,crop,...extra};if(passKey(p)!==passKey(first)&&!result.some(x=>passKey(x)===passKey(p)))result.push(p)};
 // Localization and sparse layout are separate passes. Do not silently replace manual language selection.
 if(!explicit&&isNZ&&first.language!=='mri+eng')add('mri+eng','6','auto');
 if(isHR&&assessment.needsRetry){add(chosen,'11','original',{resolution:2600});add(chosen,'3','original',{resolution:2600});if(!explicit)add('eng','11','original',{resolution:2600});}
 else if(assessment.needsRetry){add(chosen,'11','original',{resolution:2800});if(isNZ&&!explicit)add('eng','11','original',{resolution:2600});add(chosen,'3','auto',{resolution:2600});}
 if(assessment.needsRetry&&assessment.lines<5&&!rotation){add(chosen,'3','auto',{rotation:90});add(chosen,'3','auto',{rotation:270});}
 return result.slice(0,assessment.lines<5?4:3);
}
const keyValue=(k,v)=>dates.has(k)?canonicalDate(v)||String(v).trim():String(v).normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
export function selectBestPass(passes,{preferMaori=false}={}){
 if(!passes.length)throw Error('No successful reading.');
 const evaluated=passes.map(p=>({...p,extraction:p.extraction||extractDocument(p.lines),assessment:p.assessment||assessPass(p.lines,p.extraction)}));
 // Score is a coverage / plausibility heuristic, not accuracy or identity verification.
 // Use whole passes rather than mixing coordinate systems and conflicting values.
 const agreement=p=>Object.entries(p.extraction.fields).reduce((s,[key,b])=>s+b.filter(c=>usable(key,c)&&evaluated.some(q=>q!==p&&q.extraction.fields[key]?.some(other=>usable(key,other)&&keyValue(key,other.value)===keyValue(key,c.value)))).length*.75,0);
 const ranked=[...evaluated].sort((a,b)=>(b.assessment.score+agreement(b))-(a.assessment.score+agreement(a)));
 const best=ranked[0];
 if(preferMaori&&!best.embedded){
  // On bilingual NZ records a high-confidence English pass often drops meaningful
  // macrons. Prefer the Māori-first pass when it has comparable labelled identity
  // coverage, never invent accents and retain divergent readings as alternatives.
  const identityCoverage=p=>[...identity].filter(k=>hasField(p.extraction.fields,k)).length;
  const localized=ranked.find(p=>p.settings?.language?.startsWith('mri')&&p.assessment.type!=='unknown'&&p.assessment.type===best.assessment.type&&identityCoverage(p)>=identityCoverage(best)&&p.assessment.usable>=best.assessment.usable-1&&p.assessment.score>=best.assessment.score*.80);
  if(localized)return localized;
 }
 return best;
}
export function combineReview(selectedLines,pagePasses){
 const result=extractDocument(selectedLines);
 for(const group of pagePasses){
  const chosen=group.selected,others=group.passes.filter(p=>p!==chosen);
  // Alternative pass values are not automatically filled or highlighted: source coordinates belong to the other preview.
  for(const [key,items] of Object.entries(chosen.extraction.fields)){
   for(const c of result.fields[key]||[]){
    if(c.page!==group.page)continue;
    const agree=others.filter(p=>p.extraction.fields[key]?.some(x=>keyValue(key,x.value)===keyValue(key,c.value)&&usable(key,x))).length;
    if(others.length)c.passAgreement=agree+1,c.passCount=group.passes.length;
   }
  }
  for(const {key,candidate} of group.focused||[]){
   const bucket=result.fields[key]||(result.fields[key]=[]);
   const match=bucket.find(x=>x.page===group.page&&keyValue(key,x.value)===keyValue(key,candidate.value));
   if(match){match.focusedAgreement=true;}else if(bucket.length<5)bucket.push(candidate);
  }
  for(const pass of others){
   for(const [key,items] of Object.entries(pass.extraction.fields)){
    const bucket=result.fields[key]||(result.fields[key]=[]);
    for(const c of items){
     if(!usable(key,c)||bucket.some(x=>keyValue(key,x.value)===keyValue(key,c.value)&&x.page===group.page)||bucket.length>=5)continue;
     bucket.push({...c,box:null,alternative:true,passLabel:pass.label||pass.settings?.language||'Alternate OCR',warning:'Alternative reading; compare with the original before using. Not automatically transferred.'});
    }
   }
  }
 }
 result.missing=expectedFields(result.classification.translatedType||result.classification.type).filter(k=>!hasField(result.fields,k));
 result.reviewCount=Object.values(result.fields).filter(a=>a.length!==1||a.some(c=>c.warning||c.confidence!=null&&c.confidence<65)).length;
 return result;
}
