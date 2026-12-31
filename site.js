/* Croatian Citizenship ANZ: shared navigation, theme and resource search. No analytics. */
(() => {
 'use strict';
 const root=document.documentElement,menu=document.querySelector('.nav-menu'),toggle=document.querySelector('.menu-toggle'),theme=document.getElementById('theme');
 root.classList.add('js-ready');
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
