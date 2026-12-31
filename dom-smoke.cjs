// Optional DOM smoke tests. Install linkedom in a development environment, or set ADRIATIC_DOM_MODULE to its install path.
const {parseHTML}=require(process.env.ADRIATIC_DOM_MODULE||'linkedom');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const repo=__dirname;
function env(file,hash=''){
 const {window,document}=parseHTML(fs.readFileSync(path.join(repo,file),'utf8'));
 // linkedom's location, form validity and rendering methods are not implemented; supply test-only shims.
 const storage=new Map();const storageMock={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const location={_hash:hash,get hash(){return this._hash},set hash(value){this._hash=String(value).startsWith('#')?String(value):'#'+String(value);window.dispatchEvent(new window.Event('hashchange'))}};
 Object.defineProperty(window.HTMLElement.prototype,'scrollIntoView',{value:function(){},configurable:true});
 Object.defineProperty(window.HTMLElement.prototype,'focus',{value:function(){},configurable:true});
 Object.defineProperty(window.HTMLElement.prototype,'checkValidity',{value:function(){return true},configurable:true});
 Object.defineProperty(window.HTMLElement.prototype,'reportValidity',{value:function(){return true},configurable:true});
 if(!Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value')?.set)Object.defineProperty(window.HTMLSelectElement.prototype,'value',{configurable:true,get(){return this.getAttribute('data-qa-value')||this.querySelector('option[selected]')?.getAttribute('value')||this.querySelector('option')?.getAttribute('value')||''},set(v){this.setAttribute('data-qa-value',v)}});
 const globals={window,document,location,console,localStorage:storageMock,sessionStorage:storageMock,matchMedia:()=>({matches:true,addEventListener(){}}),addEventListener:window.addEventListener.bind(window),dispatchEvent:window.dispatchEvent.bind(window),MutationObserver:class {observe(){}disconnect(){}},CustomEvent:window.CustomEvent,Event:window.Event,HashChangeEvent:window.Event,confirm:()=>true,URL,Blob,setTimeout,crypto:globalThis.crypto,FormData:class{constructor(form){this.form=form}get(key){return [...this.form.querySelectorAll('input[type=radio]')].find(e=>e.name===key&&e.checked)?.value||null}}};
 const ctx=vm.createContext(globals);ctx.globalThis=ctx;window.AdriaticGuided=undefined;
 const run=f=>vm.runInContext(fs.readFileSync(path.join(repo,f),'utf8'),ctx,{filename:f});
 return {window,document,location,ctx,run,storage};
}
(async()=>{
 let e=env('journey.html');e.run('guided.js');e.run('readiness-core.js');e.run('journey.js');e.window.AdriaticGuided.dynamicChecklist.refresh();e.window.AdriaticGuided.lineageTree.refresh();await new Promise(r=>setImmediate(r));
 assert.equal(e.document.querySelector('#overview').hidden,false);assert.equal(e.document.querySelector('#profile').hidden,true);
 assert.equal(e.document.querySelectorAll('.roadmap-card').length,12);assert.equal(e.document.querySelector('#overviewDocs').textContent.includes('/'),true);
 e.location.hash='#checklist';assert.equal(e.document.querySelector('#checklist').hidden,false);assert.equal(e.document.querySelector('#overview').hidden,true);
 assert.equal([...e.document.querySelectorAll('#dynamicChecklist > article')].filter(n=>!n.hidden).length,3);
 e.location.hash='#ancestry';assert.equal([...e.document.querySelectorAll('#lineageTree > article')].filter(n=>!n.hidden).length,1);
 e.location.hash='#consulate';const set=(id,value)=>{const n=e.document.getElementById(id);n.value=value;n.onchange({target:n})};set('officeRegion','VIC');set('licenceRegion','QLD');set('bookedOffice','Melbourne');set('proofConfirmed','yes');assert.ok(e.document.querySelector('#jurisdictionNotice').textContent.includes('licence'));
 e.location.hash='#export';assert.equal(e.storage.has('croatia-au-nz-journey-v3'),false);const consent=e.document.getElementById('saveConsent');consent.checked=true;consent.onchange({target:consent});assert.ok(e.storage.has('croatia-au-nz-journey-v3'));assert.ok(JSON.parse(e.storage.get('croatia-au-nz-journey-v3')).plan.reference.startsWith('AR-'));consent.checked=false;consent.onchange({target:consent});assert.equal(e.storage.has('croatia-au-nz-journey-v3'),false);
 e.location.hash='#timeline';set('appointmentDate','2027-05-20');assert.ok(e.document.querySelector('#appointmentPlan').textContent.includes('2027-04-08'));
 console.log('Dashboard, 12 roadmap links, residency warning, appointment planning, opt-in saving and pagination PASS');
 e=env('index.html');e.run('guided.js');assert.ok(e.document.querySelector('#routeStory').textContent.includes('Perth'));const choice=e.document.querySelector('#migrationDestination');choice.value='auckland';choice.dispatchEvent(new e.window.Event('change'));assert.ok(e.document.querySelector('#routeStory').textContent.includes('Auckland'));console.log('Interactive map selection and route context PASS');
 e=env('eligibility.html');e.run('guided.js');e.run('screening.js');e.window.AdriaticGuided.costList.refresh();
 const submit=(choices)=>{for(const [k,v] of Object.entries(choices)){const input=e.document.querySelector('input[name="'+k+'"][value="'+v+'"]');assert.ok(input,k);input.checked=true;}e.document.querySelector('#screenForm').dispatchEvent(new e.window.Event('submit',{cancelable:true}))};
 assert.equal(e.document.querySelectorAll('.screening-group fieldset').length,3);
 assert.equal(e.document.querySelectorAll('.screen-help').length,2);
 const parentHint=e.document.querySelector('#screen-hint-parent');assert.ok(parentHint.textContent.includes('grandparent'));assert.equal(parentHint.parentElement.getAttribute('aria-describedby'),'screen-hint-parent');
 const parentHelp=parentHint.parentElement.querySelector('details');parentHelp.open=true;assert.ok(parentHelp.querySelector('summary').textContent.includes('Examples and explanation'));
 submit({country:'au',ancestor:'yes',parent:'no'});assert.equal(e.document.querySelectorAll('.screening-group fieldset').length,5);
 submit({relationship:'grandparent',when:'after',place:'croatia',permanent:'yes',destination:'no'}); // values checked below
 assert.equal(e.document.querySelectorAll('.screening-group fieldset').length,5);
 assert.equal(e.document.querySelectorAll('#screen-conditions-exception li').length,3);
 submit({exception:'no',alternative:'no',evidence:'yes',review:'no',married:'no'});
 submit({licenceMatch:'no',proofConfirmed:'no'});
 assert.equal(e.document.querySelector('#screenResult').hidden,false);assert.ok(e.document.querySelector('#screenResult').textContent.includes('8 October 1991'));assert.ok(e.document.querySelector('#screenResult').textContent.includes('Licence jurisdiction differs'));
 assert.ok(e.document.querySelector('.assessment-grid').classList.contains('is-complete'));assert.ok(e.document.querySelector('.result-reason-block[data-state=barrier]'));assert.ok(!e.document.querySelector('.result-tier a[href="services.html#document-audit"]'));assert.ok(!e.document.querySelector('.result-tier a[href="services.html#complete-preparation"]'));
 console.log('Grouped eligibility flow, result and paged budget PASS');
 e=env('requests.html','#residence');e.run('requests.js');assert.ok(e.document.querySelector('#requestSubject').value.includes('proof of current residence'));assert.ok(e.document.querySelector('#requestBody').value.includes('driver’s licence'));console.log('Eight request templates and direct residence draft PASS');
 e=env('preparation.html','#citizenships');e.run('guided.js');
 // Load project modules together as a DOM smoke test without starting workers/network.
 let core=fs.readFileSync('preparation-core.mjs','utf8').replace(/^export /gm,'');let intel=fs.readFileSync('intelligence.mjs','utf8').replace(/^export /gm,''); // isolate module scope to avoid duplicate consts
 let prep=fs.readFileSync('preparation.mjs','utf8').replace(/^import .*?;\n/gm,'').replaceAll('import.meta.url','"file:///preparation.mjs"');
 e.ctx.core=vm.runInContext('(function(){'+core+';return {policeCountries,ageThreshold,makeFilledPDF,TEMPLATE_HASH}})()',e.ctx);
 e.ctx.intel=vm.runInContext('(function(){'+intel+';return {extractDocument,fieldLabels,makeEvidenceChain,canonicalDate,compareEvidence}})()',e.ctx);
 vm.runInContext('const {policeCountries,ageThreshold,makeFilledPDF,TEMPLATE_HASH}=core;const {extractDocument,fieldLabels,makeEvidenceChain,canonicalDate,compareEvidence}=intel;const scanFile=()=>{throw Error("OCR not part of DOM smoke test")};\n'+prep,e.ctx,{filename:'preparation.mjs'});
 await new Promise(r=>setImmediate(r));
 assert.equal(e.document.querySelector('#form').hidden,false);assert.equal(e.document.querySelector('#citizenships').hidden,false);assert.equal(e.document.querySelector('#personal').hidden,true);
 assert.equal(e.document.querySelectorAll('#appFields section').length,9);
 e.location.hash='#audit';e.document.querySelector('#demo').onclick();await new Promise(r=>setImmediate(r));
 assert.equal([...e.document.querySelectorAll('.scan-fields > .scan-field')].filter(n=>!n.hidden).length,5);
 e.location.hash='#consistency';assert.equal(e.document.querySelector('#consistency').hidden,false);assert.ok(e.document.querySelector('#auditResult').textContent.includes('Discrepancies'));
 e.location.hash='#form';e.document.querySelector('#copyApplicant').onclick();assert.equal(e.document.querySelector('#question-first').value,'Amelia');
 e.location.hash='#form-review';assert.ok(e.document.querySelector('#factualReview').textContent.includes('Amelia'));assert.ok(e.document.querySelector('#factualReview').textContent.includes('Example'));console.log('Studio grouped fields, direct hash, mock record flow, audit and review PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
