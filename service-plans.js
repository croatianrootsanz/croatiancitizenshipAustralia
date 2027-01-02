'use strict';
/* Public service descriptions only. Plan selection never transfers screening
   answers, activates an entitlement, or submits a payment. */
(function(root){
 const plans={
  audit:{id:'audit',name:'Document audit',price:'A$150',amount:150,description:'A human administrative review of your assembled records before you submit or buy replacement documents.',ideal:'I have my documents and want someone to check them.',features:['Check your birth, marriage and ancestry evidence for missing records.','Compare names, dates and places across the family line.','Review recorded apostille, translation and document timing information.','Receive a written checklist of gaps, discrepancies and suggested corrections.'],excluded:'Does not include drafting the application, obtaining records, legal advice or representation.'},
  complete:{id:'complete',name:'Complete application preparation',price:'A$500',amount:500,description:'Full clerical preparation support from your family evidence checklist to an unsigned application draft.',ideal:'I want help organising the entire application.',features:['Everything in the document audit.','A personalised certificate and family-line evidence checklist.','Guidance on ordering originals, apostilles, translations and appointment preparation.','An unsigned application draft prepared from information you confirm.','Biography and motivation-letter drafting support and a final administrative review.'],excluded:'You obtain official documents, confirm the facts, sign and lodge your own application. Third-party, specialist genealogy and legal fees are separate.'}
 };
 function getPlan(id){return Object.prototype.hasOwnProperty.call(plans,id)?plans[id]:null}
 function orderLink(id){return getPlan(id)?'services.html?plan='+id+'#order':'services.html'}
 function resultPresentation(a){
  const ready=a.canPrepare&&a.service?.scope==='standard'&&!a.service?.familyReview;
  if(ready&&a.verdict==='promising')return {mode:'standard',heading:'Let us help you prepare your Croatian citizenship application',intro:'Your answers suggest a promising pathway. Choose how much administrative help you want with the paperwork.',note:'Your documents and pathway still need verification. Government and third-party fees are separate.'};
  if(ready&&a.verdict==='evidence')return {mode:'evidence',heading:'Let us help you get your documents in order',intro:'Your ancestry looks promising, but your evidence is incomplete. We can help you understand what records to collect and organise the application once the route is confirmed.',note:'Choose an audit once you have assembled your records. Confirm your pathway and scope before paying for complete preparation.'};
  if(a.verdict==='barrier'||a.route==='citizen')return {mode:'confirm',heading:'Let us help you explore your options',intro:a.route==='citizen'?'You may already have citizenship. Confirm the correct procedure before buying naturalisation preparation.':'Your answers suggest a possible obstacle to the standard route. Check whether another family connection or pathway may apply before paying for application preparation.',note:'Paid packages shown below are for administrative preparation after the relevant route and service scope are confirmed. They do not determine citizenship eligibility or remove legal barriers.'};
  return {mode:'review',heading:'Let us help you explore your citizenship pathway',intro:'There are still details to clarify. We can help you understand the evidence you may need and organise your records, with individual legal or consular confirmation where required.',note:'Confirm your citizenship route and whether your case fits our service before ordering a paid package. Complex cases may need specialist help.'};
 }
 const api={plans,getPlan,orderLink,resultPresentation};
 if(typeof module!=='undefined')module.exports=api;else root.ANZServicePlans=api;
})(typeof window!=='undefined'?window:globalThis);
