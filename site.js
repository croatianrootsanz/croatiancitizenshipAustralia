/* Croatian Citizenship ANZ: shared navigation, theme and resource search. No analytics. */
(() => {
 'use strict';
 const root=document.documentElement,menu=document.querySelector('.nav-menu'),toggle=document.querySelector('.menu-toggle'),theme=document.getElementById('theme');
 root.classList.add('js-ready');
 // The public header has one clear starting point. Local DIY tools and the
 // authenticated staging client workspace are intentionally separate.
 if(menu){
  if(!document.querySelector('link[href^="start-flow.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='start-flow.css?v=2';document.head.append(css)}
  if(!menu.hasAttribute('data-flow-nav')){
   const page=location.pathname.split('/').pop()||'index.html';
   const active=['journey.html','preparation.html','workspace.html','requests.html'].includes(page)?'start-tools.html':page;
   const make=(href,label,cls)=>{const a=document.createElement('a');a.href=href;a.textContent=label;if(cls)a.className=cls;if(active===href.split('#')[0])a.setAttribute('aria-current','page');return a};
   const start=make('eligibility.html#screening','','flow-start');
   const hint=document.createElement('span');hint.className='start-hint';hint.textContent='↳ Start here';
   const label=document.createElement('span');label.textContent='Eligibility →';start.append(hint,label);
   menu.replaceChildren(start,make('how-to-get-croatian-citizenship.html','How it works'),make('services.html','Pricing'),make('resources.html','Guides'),make('faq.html','FAQ'),make('start-tools.html','Free tools'),make('client-access.html','Client login ↗','button nav-cta flow-login'),...(theme?[theme]:[]));
   menu.classList.add('flow-nav');menu.setAttribute('data-flow-nav','');
  }
  const mobile=document.createElement('a');mobile.className='flow-mobile-start';mobile.href='eligibility.html#screening';mobile.innerHTML='<span><strong>↳ Start here</strong> Check eligibility</span><span aria-hidden="true">→</span>';
  if(location.pathname.endsWith('/eligibility.html'))mobile.setAttribute('aria-current','page');
  menu.before(mobile);
 }

 function closeMenu(){if(!toggle||!menu)return;toggle.setAttribute('aria-expanded','false');menu.classList.remove('is-open')}
 if(menu&&toggle){toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';if(open)closeMenu();else{toggle.setAttribute('aria-expanded','true');menu.classList.add('is-open')}});menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus()}});matchMedia('(min-width: 1181px)').addEventListener('change',closeMenu)}
 try{if(localStorage.getItem('croatia-theme')==='dark')root.classList.add('dark')}catch{}
 function themeLabel(){if(!theme)return;const dark=root.classList.contains('dark');theme.setAttribute('aria-pressed',String(dark));theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');theme.textContent=dark?'☀':'◐'}
 themeLabel();theme?.addEventListener('click',()=>{root.classList.toggle('dark');try{localStorage.setItem('croatia-theme',root.classList.contains('dark')?'dark':'light')}catch{}themeLabel()});
 const search=document.getElementById('resourceSearch'),filters=document.querySelector('.resource-filters'),list=document.getElementById('resourceList'),counter=document.getElementById('resourceCount');
 if(search&&filters&&list&&counter){
 let category='all';
 const items=[...list.querySelectorAll('[data-topic]')];
 function update(){const q=search.value.toLocaleLowerCase().trim();let count=0;for(const item of items){const show=(category==='all'||item.dataset.topic.split(' ').includes(category))&&item.textContent.toLocaleLowerCase().includes(q);item.hidden=!show;if(show)count++}counter.textContent=count+' '+(count===1?'guide':'guides')+' shown';document.getElementById('resourceEmpty').hidden=count!==0}
 search.addEventListener('input',update);filters.addEventListener('click',e=>{const btn=e.target.closest('button[data-filter]');if(!btn)return;category=btn.dataset.filter;for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn));update()});document.getElementById('clearResourceFilters')?.addEventListener('click',()=>{search.value='';category='all';for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.filter==='all'));update();search.focus()});update()
 }
 // Mark the section selected in the local workspace without changing the user's page.
 const sections=[...document.querySelectorAll('.workspace-nav a[href^="#"]')];
 function current(){for(const a of sections){if(location.hash===a.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
 addEventListener('hashchange',current);current();
})();
