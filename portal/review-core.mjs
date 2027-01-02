import {canonicalDate} from '../intelligence.mjs?v=ocr20270102';
import {deadlineInfo} from './core.mjs';
export const reviewFields=['name','given','surname','maiden','date','place','parentRole','parentName','parentDate','parentPlace','motherName','motherGiven','motherSurname','motherDate','motherPlace','fatherName','fatherGiven','fatherSurname','fatherDate','fatherPlace','spouse','marriageDate','deathDate','previousName','newName','issue','country','authority','apostille','translationDate','apostilleStatus','translationStatus','authFor'];
export const authStates=[['','Not checked'],['present','Seen in record'],['not_present','Not found'],['not_applicable','Not applicable (confirm with office)']];
export function timingWarnings(docs,appointment,country,today){
 const warnings=[];
 for(const d of docs){
   const f=d.extracted||{};
   const items=[];
   if(d.doc_type==='police')items.push(['Police certificate',canonicalDate(f.issue)||d.issue_date]);
   if(country==='Australia'&&d.doc_type==='marriage')items.push(['Marriage certificate',canonicalDate(f.issue)||d.issue_date]);
   if(d.doc_type==='apostille'||((country==='Australia'||d.doc_type==='police')&&['birth','marriage','police'].includes(d.doc_type)))items.push(['Apostille',canonicalDate(f.apostille)||(d.doc_type==='apostille'?(canonicalDate(f.issue)||d.issue_date):'')]);
   for(const [kind,date] of items){const result=deadlineInfo(date,appointment,today);if(result.status!=='ok')warnings.push({doc:d,kind,...result,label:kind+': '+result.label});}
 }
 return warnings;
}
export function authInventory(docs){
 return docs.filter(d=>!['apostille','translation'].includes(d.doc_type)).map(d=>{
   const f=d.extracted||{};
   const links=docs.filter(a=>a.extracted?.authFor===d.id&&a.case_id===d.case_id);
   return {doc:d,apostille:f.apostilleStatus||'unknown',translation:f.translationStatus||'unknown',linkedApostilles:links.filter(x=>x.doc_type==='apostille').length,linkedTranslations:links.filter(x=>x.doc_type==='translation').length}
 });
}
export const packageOffers=[{id:'diy',label:'Free DIY',amount:0,description:'Eligibility guidance, checklists and preparation tools.'},{id:'audit',label:'Guided Application',amount:150,description:'Personalised task engine, local scanning, automated checks and application drafts.'},{id:'complete',label:'Complete Application',amount:500,description:'Everything in Guided Application, plus final human administrative review.'}];
export function packageQuote(current,desired){if(!packageOffers.some(x=>x.id===current)||!packageOffers.some(x=>x.id===desired))throw Error('Unknown service');if(current===desired||desired==='diy'||current==='complete')return null;return desired==='audit'?150:current==='audit'?350:500}
