'use strict';
/* This is a transparent, non-transactional order preview. Live checkout is
   intentionally not enabled. No credentials, payment data or personal details. */
(function(){
 const api=window.ANZServicePlans,order=document.getElementById('order');
 if(!api||!order)return;
 const requested=new URLSearchParams(location.search).get('plan');
 const plan=api.getPlan(requested);
 if(!plan)return;
 const text=(tag,value,cls)=>{const el=document.createElement(tag);if(value)el.textContent=value;if(cls)el.className=cls;return el};
 const link=(label,href,cls)=>{const a=text('a',label,cls);a.href=href;return a};
 const list=text('ul',null,'order-list');plan.features.forEach(f=>list.append(text('li',f)));
 const left=text('div',null,'order-includes');left.append(text('h2',plan.name),text('p',plan.description),text('h3','What we would do for you'),list,text('p',plan.excluded,'order-excluded'));
 const right=text('div',null,'order-summary');right.append(text('h3','Your service selection'),text('p',plan.name),text('div',plan.price,'order-price'),text('p','Proposed one-time price per adult application, in Australian dollars. Official fees and third-party costs are separate.','order-fine'));
 if(plan.id==='audit')right.append(text('p','Proposed upgrade credit: the A$150 audit would count toward the A$500 complete preparation package for the same application, leaving A$350 to upgrade. Subject to launch terms.','order-fine'));
 right.append(text('p','Checkout is not open yet. No payment or registration has been made, and no service is booked.','order-status'));
 right.append(link('Explore the client workspace preview →','portal/','button'),link('Compare all packages ↓','#packages','order-compare'));
 const grid=text('div',null,'order-grid');grid.append(left,right);order.append(text('p','REVIEW YOUR SERVICE','eyebrow'),grid);order.hidden=false;
 const other=plan.id==='audit'?'complete':'audit';const switchLink=link('Prefer '+api.plans[other].name.toLowerCase()+'? View '+api.plans[other].price+' option','?plan='+other+'#order','order-compare');right.append(switchLink);
 if(location.hash==='#order')order.scrollIntoView({block:'start',behavior:'instant'});
})();
