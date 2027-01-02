'use strict';
/* Read-only visual context for the question in front of the visitor. No answers
   are persisted, transmitted, or used to make eligibility decisions here. */
(function(root){
 const geography=typeof module!=='undefined'?require('./question-geography.js'):root.ANZQuestionGeography;
 const map=(key,title,caption)=>({kind:'map',key,title,caption});
 const photo=(key,title,caption,extra={})=>({kind:'photo',key,title,caption,...extra});
 const world=(title,caption)=>({kind:'world',key:'world',title,caption});
 const country=(v)=>{
  if(v==='au'||v==='direct-au')return map('au','Australia','Use records and consular guidance relevant to your Australian location.');
  if(v==='nz'||v==='direct-nz')return map('nz','New Zealand','Use records and consular guidance relevant to New Zealand.');
  if(v==='other')return world('Another country','We focus on Australia and New Zealand. A different location or migration history may need individual guidance.');
  return map('anz','Australia & New Zealand','Our preparation guidance covers both countries.');
 };
 function visualFor(key,answers={},selection){
  const v=selection??answers[key];
  switch(key){
   case 'country':return country(v);
   case 'ancestor':return photo('archive','Your family origins','Think of the relatives in your direct family line, including earlier generations.');
   case 'parent':return photo('parents','Your parents','Citizenship when you were born is different from family heritage.');
   case 'relationship': {
    const r={self:['residence','Your own emigration','Choose this if you personally left Croatia to settle elsewhere.'],parent:['parents','Parent','Your mother or father is one generation above you.'],grandparent:['grandparents','Grandparent','Your grandmother or grandfather is two generations above you.'],great:['great','Great-grandparent','Your great-grandmother or great-grandfather is three generations above you.'],earlier:['archive','Earlier direct ancestor','Trace the family line one generation at a time.']};
    const [p,t,c]=r[v]||['archive','Generations of your family','Select the direct ancestor who originally emigrated.'];
    return photo(p,t,c);
   }
   case 'when':return photo(v==='before'?'ship':'era','8 October 1991','This exact legal cutoff matters for the standard emigrant-descendant pathway. The date of departure is the key fact.',{date:true,period:v==='before'?'before':v==='after'?'after':'neutral'});
   case 'place':return map('hr',v==='former'?'Modern Croatia and neighbours':'Present-day Croatia','Today’s borders are shown for orientation. Historical country names and boundaries may differ.');
   case 'permanent':return photo(v==='no'?'residence':'ship','A new home abroad','Think about whether the move was intended to be permanent.');
   case 'destination':return v==='no'?world('Moving overseas','An overseas move is different from a move within the same state union.'):map('hr','Historical and modern geography','This map shows present-day Croatia, not former state-union boundaries.');
   case 'migration':return v==='other'?world('Other migration histories','There may be records in several countries.'):v==='anz'?map('anz','Both destinations','Records may be needed from both Australia and New Zealand.'):v==='direct-au'||v==='direct-nz'?country(v):map('anz','Where the family settled','Choose the country or countries where they settled.');
   case 'exception':return photo('review','Historical citizenship records','Some circumstances need an individual review of records and legal status.');
   case 'alternative':return photo('records','Other possible pathways','Citizenship records and family evidence can help clarify a different route.');
   case 'evidence':return photo('records','Connect the generations','Birth, marriage and migration records help establish the family link.');
   case 'circumstances':return photo('archive','Every family is different','Missing records or complex family history may need individual guidance.');
   case 'review':return photo('review','Individual review','Sensitive circumstances are private and evaluated individually.');
   case 'married':return photo('records','Marriage and name changes','Relevant certificates can help explain changes in names across records.');
   case 'licenceMatch':return photo('residence','Your current residence','Confirm which current residence documents your consulate accepts.');
   case 'proofConfirmed':return photo('review','Before your appointment','Check residence evidence with the relevant consulate before ordering time-sensitive documents.');
   default:return photo('archive','Your Croatian roots','Take the assessment one question at a time.');
  }
 }
 const photoTiles={parents:[0,0],grandparents:[1,0],great:[2,0],archive:[0,1],ship:[1,1],era:[2,1],records:[0,2],review:[1,2],residence:[2,2]};
 function render(figure,model){
  if(!figure)return;
  const signature=JSON.stringify(model);
  if(figure.dataset.visual===signature)return;
  const doc=figure.ownerDocument,make=(tag,cls,text)=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
  figure.dataset.visual=signature;
  const scene=make('div','question-scene question-scene--'+model.kind);
  if(model.kind==='map'){
   const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 360 360');svg.setAttribute('aria-hidden','true');
   // This vector geography is generated from public-domain Natural Earth data.
   for(const [style,coords] of geography[model.key]||[]){const p=doc.createElementNS(ns,'path');p.setAttribute('class','map-land map-'+style);p.setAttribute('d',coords);svg.append(p);}
   scene.append(svg);
   const label=make('span','question-map-label',model.key==='hr'?'CROATIA':model.key==='au'?'AUSTRALIA':model.key==='nz'?'NEW ZEALAND':'AUSTRALIA · NEW ZEALAND');scene.append(label);
  }else if(model.kind==='world'){
   const img=make('img','question-world-image');img.src='assets/migration-world.svg';img.alt='';img.decoding='async';scene.append(img);
  }else{
   const tile=photoTiles[model.key]||photoTiles.archive;
   const image=make('div','question-photo');image.style.backgroundPosition=(tile[0]*50)+'% '+(tile[1]*50)+'%';image.dataset.tile=model.key;
   scene.append(image);
   if(model.date){
    const marker=make('div','question-date-marker');marker.append(make('small',null,'ARTICLE 11 CUTOFF'),make('strong',null,'8 OCT 1991'));
    if(model.period==='before')marker.append(make('span',null,'Before this date'));
    if(model.period==='after')marker.append(make('span',null,'On or after this date'));
    scene.append(marker);
   }
  }
  const caption=make('figcaption','question-visual-caption');caption.append(make('strong',null,model.title),make('p',null,model.caption),make('small','question-visual-credit',model.kind==='photo'?'AI-generated heritage illustration':model.kind==='map'?'Map: Natural Earth · modern borders':'Illustrative geographic map'));
  figure.replaceChildren(scene,caption);figure.classList.remove('question-visual-in');void figure.offsetWidth;figure.classList.add('question-visual-in');
 }
 const api={visualFor,render,photoTiles};if(typeof module!=='undefined')module.exports=api;else root.ANZQuestionVisuals=api;
})(typeof window!=='undefined'?window:globalThis);
