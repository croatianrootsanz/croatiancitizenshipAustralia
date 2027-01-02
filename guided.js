/* Progressive, keyboard-accessible panel navigation. No external dependencies. */
(function(root){
'use strict';
const clampPage=(count,size,requested)=>Math.max(0,Math.min(Math.max(0,Math.ceil(count/size)-1),requested));
const worldPoint=(lon,lat)=>[(lon+180)/360*1000,(82-lat)/160*460];
if(typeof module!=='undefined')module.exports={clampPage,worldPoint};
if(typeof document==='undefined')return;
const make=(tag,text,cls)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,handler,cls='button ghost small')=>{const e=make('button',text,cls);e.type='button';e.addEventListener('click',handler);return e};
const moveFocus=(el)=>{if(!el)return;el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'})};
const validWithin=(panel)=>{for(const el of panel.querySelectorAll('input, select, textarea')){if(el.disabled||el.closest('[hidden]')||el.type==='file'||(el.form?.id==='extraDocForm'&&!el.value))continue;if(!el.checkValidity()){el.reportValidity();return false}}return true};
function pager(container,{size=4,label='Items',selector=':scope > *',initial=0}={}){
 if(!container)return null;
 let page=initial,items=[],nav=make('div',null,'pager-nav'),status=make('span'),prev,next;
 status.setAttribute('aria-live','polite');prev=btn('← Back',()=>go(page-1));next=btn('Next →',()=>go(page+1),'button small');nav.append(prev,status,next);container.insertAdjacentElement('afterend',nav);
 function refresh(){items=Array.from(container.querySelectorAll(selector));page=clampPage(items.length,size,page);for(let i=0;i<items.length;i++){items[i].classList.add('paged-item');items[i].hidden=Math.floor(i/size)!==page}
 let count=Math.ceil(items.length/size);nav.hidden=count<=1;prev.disabled=page===0;next.disabled=page>=count-1;status.textContent=count?label+' '+(page*size+1)+'–'+Math.min(items.length,(page+1)*size)+' of '+items.length:label+' 0';}
 function go(p,focus=true){const target=clampPage(items.length,size,p);if(target!==page){if(p>page){let current=items.filter((_,i)=>Math.floor(i/size)===page);if(current.some(item=>!validWithin(item)))return}page=target;refresh();if(focus){const focusable=items[page*size]?.querySelector('h3,h4,legend')||items[page*size];moveFocus(focusable)}}}
 const observer=new MutationObserver(refresh);observer.observe(container,{childList:true});refresh();return {refresh,go,last(){refresh();go(Math.ceil(items.length/size)-1,false)},destroy(){observer.disconnect();nav.remove();for(const i of items)i.hidden=false}};
}
function createPanelFlow(layout){
 const main=layout.querySelector('.dashboard-main'),side=layout.querySelector('.workspace-nav');if(!main||!side)return;
 const panels=[...main.children].filter(x=>x.matches('section[id]'));const ordered=[...side.querySelectorAll('a[href^="#"]')].map(a=>panels.find(p=>p.id===a.getAttribute('href').slice(1))).filter(Boolean);const stages=[...new Set([...ordered,...panels])];if(stages.length<2)return;for(const panel of stages)main.append(panel);
 layout.classList.add('guided-active');for(let s of stages)s.classList.add('flow-stage');
 const chooser=make('label','Jump to section','field section-picker'),picker=make('select');for(const s of stages){let option=make('option',s.querySelector('h2')?.textContent||s.id);option.value=s.id;picker.append(option)}chooser.append(picker);side.after(chooser);picker.addEventListener('change',()=>{location.hash=picker.value});
 let current=0;const head=make('div',null,'flow-head'),meta=make('div',null,'flow-meta'),title=make('span'),counter=make('span'),progress=make('div',null,'flow-progress'),bar=make('span');meta.append(title,counter);progress.append(bar);head.append(meta,progress);main.prepend(head);
 const nav=make('div',null,'flow-nav'),back=btn('← Back',()=>navigate(current-1),'button ghost'),next=btn('Next section →',()=>navigate(current+1),'button'),remaining=make('span');remaining.setAttribute('aria-live','polite');nav.append(back,remaining,next);main.append(nav);
 function pathForHash(){let id=location.hash.slice(1);if(!id)return 0;let point=document.getElementById(id);let index=stages.findIndex(s=>s===point||s.contains(point));return index<0?0:index}
 function activate(index,focus=false){current=Math.max(0,Math.min(stages.length-1,index));stages.forEach((s,i)=>s.hidden=i!==current);for(const a of side.querySelectorAll('a[href^="#"]')){let target=document.getElementById(a.getAttribute('href').slice(1));if(target&&(stages[current]===target||stages[current].contains(target)))a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')}
 picker.value=stages[current].id;const heading=stages[current].querySelector('h2');title.textContent=heading?.textContent||'Preparation';counter.textContent='Section '+(current+1)+' of '+stages.length;bar.style.width=((current+1)/stages.length*100)+'%';back.disabled=current===0;next.disabled=current===stages.length-1;next.textContent=current===stages.length-1?'Finished':'Next: '+(stages[current+1].querySelector('h2')?.textContent||'section')+' →';remaining.textContent=current===stages.length-1?'Revisit any step using the menu.':'Private entries stay in this page until it closes.';progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','Section position (not application completion)');progress.setAttribute('aria-valuemin','1');progress.setAttribute('aria-valuemax',String(stages.length));progress.setAttribute('aria-valuenow',String(current+1));if(focus)moveFocus(heading);
 document.dispatchEvent(new CustomEvent('adriatic:section',{detail:{id:stages[current].id}}))}
 function navigate(index){if(index<0||index>=stages.length)return;if(index>current&&!validWithin(stages[current]))return;location.hash=stages[index].id}
 addEventListener('hashchange',()=>activate(pathForHash(),true));activate(pathForHash(),false);
 return {activate,navigate,stages,current:()=>current};
}
root.AdriaticGuided={pager,validWithin,moveFocus};
for(const layout of document.querySelectorAll('[data-guided]'))createPanelFlow(layout);
const switched=[...document.querySelectorAll('[data-switch-panel]')];
if(switched.length){function chooseSwitch(focus=false){const selected=switched.find(p=>location.hash==='#'+p.id)||switched[0];switched.forEach(p=>p.hidden=p!==selected);for(const a of document.querySelectorAll('.section-tabs a')){if(a.getAttribute('href')==='#'+selected.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}if(focus)moveFocus(selected.querySelector('h2'))}addEventListener('hashchange',()=>chooseSwitch(true));chooseSwitch()}

for(const [id,size,label] of [['dynamicChecklist',3,'Records'],['lineageTree',1,'Generations'],['costList',3,'Budget items'],['taskList',5,'Checklist items'],['documentList',3,'Documents'],['costRows',3,'Budget items'],['tree',3,'Family records']]){
 const node=document.getElementById(id);if(node)root.AdriaticGuided[id]=pager(node,{size,label})
}
// Reading guides retain visible article text and native links; the TOC is an aid, not a gate.
const article=document.querySelector('article.wrap.content');
if(article){let hs=[...article.querySelectorAll('h2')];if(hs.length>=3){let wrapper=make('div',null,'wrap guide-reading-layout'),toc=make('aside',null,'guide-toc'),detail=make('details'),summary=make('summary','On this page');detail.open=matchMedia('(min-width:881px)').matches;detail.append(summary);hs.forEach((h,i)=>{if(!h.id)h.id='guide-section-'+(i+1);const a=make('a',h.textContent);a.href='#'+h.id;detail.append(a)});toc.append(detail);article.before(wrapper);wrapper.append(toc,article)}}
// An offline map with public-domain Natural Earth geography. Lines are illustrative only.
const region=document.getElementById('migrationRegion'),destination=document.getElementById('migrationDestination');
if(region&&destination){
 const regions={dalmatia:['Dalmatia / Split',16.44,43.51],korcula:['Korčula',17.13,42.96],istria:['Istria / Pula',13.85,44.87],zagreb:['Zagreb',15.98,45.81],slavonia:['Slavonia / Osijek',18.69,45.55]};
 const destinations={perth:['Perth / Fremantle',115.75,-32.05,'au'],melbourne:['Melbourne',144.96,-37.81,'au'],sydney:['Sydney',151.21,-33.87,'au'],auckland:['Auckland',174.76,-36.85,'nz'],northland:['Northland',173.27,-35.72,'nz']};
 const origin=document.getElementById('migrationOrigin'),end=document.getElementById('migrationEnd'),story=document.getElementById('routeStory');
 function update(){const r=regions[region.value],d=destinations[destination.value];if(!r||!d)return;const [x1,y1]=worldPoint(r[1],r[2]),[x2,y2]=worldPoint(d[1],d[2]);const controlX=(x1+x2)/2,controlY=Math.max(22,Math.min(y1,y2)-83);const copy=document.getElementById('migrationPath').cloneNode(false);copy.setAttribute('d',`M${x1},${y1} Q${controlX},${controlY} ${x2},${y2}`);document.getElementById('migrationPath').replaceWith(copy);origin.setAttribute('cx',x1);origin.setAttribute('cy',y1);end.setAttribute('cx',x2);end.setAttribute('cy',y2);
 const narrative=d[3]==='nz'?'Dalmatian migrants came to New Zealand’s northern gumfields from the late nineteenth century; communities developed in Northland and Auckland. Research passenger lists, naturalisation and civil registers.':'Croatian settlement in Australia began in the nineteenth century, including migration from Dalmatia. Later arrivals included post-war migrants. Search immigration, naturalisation and relevant civil records.';
 story.replaceChildren(make('p',r[0]+' → '+d[0],'route-title'),make('p',narrative),make('p','The selected places are research starting points, not a statement that an individual migrated between them.','fine'))}
 region.addEventListener('change',update);destination.addEventListener('change',update);update();
}
})(typeof window!=='undefined'?window:globalThis);
