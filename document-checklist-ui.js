'use strict';
(function(){
 const C=window.ANZDocumentChecklist;if(!C)return;
 const $=id=>document.getElementById(id);
 if(!$('collectionCards'))return;
 const KEY='anz-document-collection-v1',HANDOFF='croatia-au-nz-prep-handoff',COLLECTION_HANDOFF='croatia-au-nz-collection-handoff';
 const phaseInfo={now:['Start now','Locate information and confirm your route before spending money.'],plan:['Plan ahead','Locate the relevant civil registrations and confirm acceptable originals.'],time:['Timing matters','Order time-sensitive records after checking your appointment and official validity rules.'],final:['Final preparation','Complete your translations, application materials and appointment checks.']};
 const phases=Object.keys(phaseInfo),statusLabels={planning:'Preparation step',required:'Standard evidence',conditional:'If applicable',confirm:'Confirm requirements',supporting:'Supporting evidence'},stateLabels={locate:'To locate / confirm',ordered:'Requested / ordered',located:'Located, not prepared',ready:'Marked prepared','not-applicable':'Not applicable'};
 const safe=(x)=>C.normalise(x);
 let profile=safe(),states={},issuers={},remember=false,current='now',show='all';
 function parse(store,key){try{return JSON.parse(window[store].getItem(key))}catch{return null}}
 const saved=parse("localStorage",KEY);
 if(saved?.version===1){profile=safe(saved.profile);states=C.sanitiseStates(saved.states,C.buildChecklist(profile));issuers=cleanIssuers(saved.issuers);remember=true}
 const handoff=parse("sessionStorage",COLLECTION_HANDOFF);if(handoff?.screened){try{sessionStorage.removeItem(COLLECTION_HANDOFF)}catch{}const next=C.profileFromHandoff(handoff);if(JSON.stringify(next)!==JSON.stringify(profile)){states={};issuers={}}profile=next;$('collectionSource').textContent='Preparation categories loaded from your eligibility assessment. Adjust or confirm them below. No legal-review answer was transferred.'}
 function cleanIssuers(raw){const allowed=new Set(C.buildChecklist(profile).filter(i=>i.issuer).map(i=>i.id)),out={};for(const [id,v] of Object.entries(raw||{}))if(allowed.has(id)&&['au','nz','hr','other'].includes(v))out[id]=v;return out}
 function save(){if(!remember)return;try{localStorage.setItem(KEY,JSON.stringify({version:1,profile,states:C.sanitiseStates(states,C.buildChecklist(profile)),issuers:cleanIssuers(issuers)}));$('collectionSaveStatus').textContent='Checklist choices and progress saved on this device only.'}catch{$('collectionSaveStatus').textContent='Local saving is unavailable. Your current session still works.'}}
 function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}
 function link(label,url){const a=node('a',label+' →','collection-link');a.href=url;if(/^https:/.test(url)){a.target='_blank';a.rel='noopener noreferrer'}return a}
 function createSelect(options,value,label){const s=node('select');s.setAttribute('aria-label',label);for(const [v,t] of options){const o=node('option',t);o.value=v;s.append(o)}s.value=value;return s}
 const visuals={review:'review',records:'records',archive:'archive',family:'family',ship:'ship'};
 function syncControls(){ $('collectionCountry').value=profile.country;$('collectionRoute').value=profile.route;$('collectionDepth').value=profile.depth===null?'':String(profile.depth);$('collectionDepthField').hidden=profile.route!=='descent';$('collectionMarriage').value=profile.marriage;$('collectionRemember').checked=remember}
 function updateProfile(){
  const next=safe({country:$('collectionCountry').value,route:$('collectionRoute').value,depth:$('collectionDepth').value,marriage:$('collectionMarriage').value});
  if(next.route!==profile.route||next.depth!==profile.depth){delete states.ancestor;delete states.emigration;delete states.tree;delete issuers.ancestor;for(const k of Object.keys(states))if(/^birth-\d+$|^marriage-\d+$/.test(k))delete states[k]}
  profile=next;$('collectionSource').textContent='Checklist updated for your selected preparation categories.';states=C.sanitiseStates(states,C.buildChecklist(profile));issuers=cleanIssuers(issuers);syncControls();render();save();
 }
 for(const id of ['collectionCountry','collectionRoute','collectionDepth','collectionMarriage'])$(id).addEventListener('change',updateProfile);
 $('collectionRemember').addEventListener('change',e=>{remember=e.target.checked;if(remember)save();else{try{localStorage.removeItem(KEY);$('collectionSaveStatus').textContent='Saved progress removed. This session is still available.'}catch{$('collectionSaveStatus').textContent='Unable to clear storage in this browser.'}}});
 $('collectionShow').addEventListener('change',e=>{show=e.target.value;renderCards()});
 function renderProgress(){const items=C.buildChecklist(profile),p=C.progress(items,states),pct=p.total?Math.round(100*p.ready/p.total):0;$('collectionCount').textContent=p.ready+' / '+p.total;$('collectionPercent').textContent=pct+'%';$('collectionBar').style.width=pct+'%';$('collectionProgress').setAttribute('aria-valuenow',String(pct));$('collectionExcluded').textContent=p.excluded?p.excluded+' optional item'+(p.excluded===1?'':'s')+' marked not applicable.':'Prepared means you marked it ready, not that we verified it.';for(const b of $('collectionPhases').querySelectorAll('button')){const phase=b.dataset.phase;const v=C.progress(items.filter(x=>x.phase===phase),states);b.querySelector('small').textContent=v.ready+' / '+v.total+' ready'}renderChain();renderPrint(items)}
 function renderChain(){const c=$('collectionChain'),chain=C.chain(profile,states);c.replaceChildren();$('chainPanel').hidden=chain.length===0;if(!chain.length)return;for(const [i,x] of chain.entries()){const card=node('div',undefined,'evidence-person'+(x.ready?' is-prepared':''));const who=node('strong',x.label);const detail=node('span',x.ready?'Marked prepared':'Record still to prepare');card.append(who,detail);if(i){const connector=node('span','→','evidence-connector');connector.setAttribute('aria-hidden','true');c.append(connector)}c.append(card)}}
 function renderPrint(items){const list=$('collectionPrint');list.replaceChildren(node('h2','My preparation checklist'),node('p','Preliminary planning only. Confirm all requirements with the competent Croatian authority.'));items.forEach((d,i)=>list.append(node('p',String(i+1).padStart(2,'0')+' · '+d.title+' — '+(stateLabels[states[d.id]]||stateLabels.locate))))}
 function selectPhase(p,focus=false){current=p;show='all';$('collectionShow').value='all';for(const b of $('collectionPhases').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.phase===current));renderCards();if(focus){$('collectionPhaseTitle').focus();$('collectionPhaseTitle').scrollIntoView({block:'start'})}}
 for(const p of phases){const b=node('button',undefined,'collection-phase phase-'+p);b.type='button';b.dataset.phase=p;b.setAttribute('aria-pressed',String(p===current));b.append(node('strong',phaseInfo[p][0]),node('small','0 / 0 ready'));b.addEventListener('click',()=>selectPhase(p));$('collectionPhases').append(b)}
 function card(d,index){
  const a=node('article',undefined,'collection-card');a.id='doc-'+d.id;
  const head=node('div',undefined,'collection-card-head'),n=node('span',String(index+1).padStart(2,'0'),'collection-number');
  const photo=node('div',undefined,'collection-photo photo-'+(visuals[d.visual]||'records'));photo.setAttribute('aria-hidden','true');
  const copy=node('div',undefined,'collection-card-copy');const tags=node('div',undefined,'collection-tags');tags.append(node('span',statusLabels[d.status],'collection-badge '+d.status));
  const title=node('h3',d.title);copy.append(tags,title,node('p',d.summary));
  const status=createSelect(Object.entries(stateLabels).filter(([k])=>k!=='not-applicable'||['conditional','supporting'].includes(d.status)),states[d.id]||'locate','Progress for '+d.title);
  const statusLabel=node('label',undefined,'collection-status');statusLabel.append(node('span','My progress'),status);
  status.addEventListener('change',()=>{states[d.id]=status.value;a.classList.toggle('prepared',status.value==='ready');a.classList.toggle('excluded',status.value==='not-applicable');renderProgress();save();if(show!=='all')renderCards()});
  head.append(n,photo,copy,statusLabel);a.append(head);
  const detail=node('details',undefined,'collection-details');const summary=node('summary','Where to get it, cost and ordering advice');detail.append(summary);
  const cols=node('div',undefined,'collection-detail-grid');
  const addInfo=(name,body)=>{const el=node('div');el.append(node('h4',name),node('p',body));cols.append(el);return el};
  addInfo('What to request',d.format);addInfo('When to order',d.timing);
  const cost=addInfo('Cost estimate',d.cost);addInfo('Avoid this mistake',d.mistake);
  const links=node('div',undefined,'collection-document-links');d.links.forEach(([l,url])=>links.append(link(l,url)));
  if(d.issuer){
   const issue=node('label',undefined,'collection-issuer');issue.append(node('span','Where was this record issued?'));
   const sel=createSelect([['','Choose country'],['au','Australia'],['nz','New Zealand'],['hr','Croatia'],['other','Another country']],issuers[d.id]||'','Issuing country for '+d.title);issue.append(sel);
   const hint=node('p',undefined,'collection-issuer-hint'),extra=node('div',undefined,'collection-document-links');
   function refresh(){const val=C.issuerDetails(d.issuer,sel.value);cost.querySelector('p').textContent=val.fee;hint.textContent=val.timing;extra.replaceChildren(...val.links.map(([l,url])=>link(l,url)))}
   sel.onchange=()=>{if(sel.value)issuers[d.id]=sel.value;else delete issuers[d.id];refresh();save()};cols.prepend(issue);issue.append(hint,extra);refresh();
  }
  detail.append(cols,links);a.append(detail);
  a.classList.toggle('prepared',states[d.id]==='ready');a.classList.toggle('excluded',states[d.id]==='not-applicable');return a;
 }
 function renderCards(){const all=C.buildChecklist(profile),visible=all.filter(d=>d.phase===current&&(show==='all'||(show==='ready'?states[d.id]==='ready':!['ready','not-applicable'].includes(states[d.id]))));$('collectionPhaseTitle').textContent=phaseInfo[current][0];$('collectionPhaseDetail').textContent=phaseInfo[current][1];$('collectionCards').replaceChildren(...visible.map(d=>card(d,all.indexOf(d))));if(!visible.length)$('collectionCards').append(node('p','No items match this filter. Choose all items to see the full stage.','collection-empty'));
 const index=phases.indexOf(current);$('collectionPrev').hidden=index===0;$('collectionNext').hidden=index===phases.length-1;$('collectionNext').textContent=index<phases.length-1?'Next: '+phaseInfo[phases[index+1]][0]+' →':'';$('collectionPrev').textContent=index>0?'← '+phaseInfo[phases[index-1]][0]:''}
 $('collectionNext').onclick=()=>selectPhase(phases[Math.min(phases.length-1,phases.indexOf(current)+1)],true);$('collectionPrev').onclick=()=>selectPhase(phases[Math.max(0,phases.indexOf(current)-1)],true);
 function render(){renderCards();renderProgress();$('collectionRouteNotice').textContent=profile.route==='descent'&&profile.depth===null?'Select the direct ancestor to generate the relevant birth certificate chain.':profile.route==='uncertain'?'Not sure which pathway applies? Start with eligibility. This general list is only a planning preview.':profile.route==='descent'?'This is a provisional Article 11 collection plan tailored to your selected family line. Confirm the evidence with the mission.':'This route needs its own official requirements. The starter list is not a complete application checklist.'}
 $('collectionPrintButton').addEventListener('click',()=>window.print());
 $('collectionPlanner').addEventListener('click',()=>{try{const existing=parse("sessionStorage",HANDOFF)||{};sessionStorage.setItem(HANDOFF,JSON.stringify({...existing,...profile,depth:profile.depth,screened:!!existing.screened}))}catch{}});
 syncControls();if(remember){if(handoff?.screened)save();else $('collectionSaveStatus').textContent='Previously saved checklist choices restored on this device.'}render();
})();
