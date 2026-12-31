'use strict';
/* Educational triage only. No answers persisted or transmitted. Sources: official gazette 102/19, Art 5 (amending Art 11), and Art 3 (amending Art 8). */
const SOURCE={
 law:'https://narodne-novine.nn.hr/clanci/sluzbeni/full/2019_10_102_2050.html',
 mup:'https://mup.gov.hr/print.aspx?id=281629&url=print',
 origin:'https://gov.hr/en/determining-croatian-citizenship/462',
 au:'https://mvep.gov.hr/applying-for-croatian-citizenship/180429',
 nz:'https://mvep.gov.hr/au',
 auApostille:'https://www.smartraveller.gov.au/notarial',
 nzApostille:'https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/use-your-nz-documents-overseas/',
 nzBirth:'https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/order-a-birth-certificate/',
 nzMarriage:'https://www.govt.nz/browse/family-and-whanau/getting-married/get-a-marriage-certificate/',
 nzPolice:'https://www.justice.govt.nz/about/fees/',
 auPolice:'https://ablis.business.gov.au/service/ag/australian-federal-police-certificate/40919?modal=true'
};
const Q={
 country:['Where do you live?',[['au','Australia'],['nz','New Zealand'],['other','Another country']]],
 ancestor:['Do you have a Croatian ancestor?',[['yes','Yes'],['unknown','Not sure'],['no','No']]],
 parent:['Was a parent a Croatian citizen when you were born?',[['yes','Yes'],['no','No'],['unknown','Not sure']]],
 relationship:['How are you related to the Croatian emigrant?',[['self','I emigrated myself'],['parent','Parent'],['grandparent','Grandparent'],['great','Great-grandparent'],['earlier','Earlier direct ancestor'],['unknown','Not sure']]],
 when:['When did that ancestor leave?',[['before','Before 8 October 1991'],['after','On or after 8 October 1991'],['unknown','Unknown']]],
 place:['Where did the emigrant leave from?',[['croatia','Present-day Croatia'],['former','Another area of a former state that included Croatia'],['other','Somewhere else'],['unknown','Not sure']]],
 permanent:['Did they leave intending to live abroad permanently?',[['yes','Yes'],['no','No, it was temporary'],['unknown','Not sure']]],
 destination:['Was their move only to another part of the same former state, such as within Yugoslavia at the time?',[['yes','Yes'],['no','No, they moved abroad'],['unknown','Not sure']]],
 exception:['Do you know of renunciation of Croatian citizenship, a move under an international treaty, or a lack of prior Croatian republican citizenship/local affiliation?',[['yes','Yes, one or more'],['no','None known'],['unknown','Not sure']]],
 alternative:['Could another Croatian citizenship route be relevant?',[['spouse','Spouse connected to a Croatian emigrant or descendant'],['ethnic','Evidence of belonging to the Croatian people'],['citizen','I am already registered as a Croatian citizen'],['no','None known'],['unknown','Not sure']]],
 evidence:['Can you document the ancestor and each link to yourself?',[['yes','Yes, records available'],['some','Some records are missing'],['no','Not yet']]],
 review:['Is there anything that could need individual review under the legal-order, public dues or security conditions?',[['no','None known'],['yes','Yes, including a possible criminal record or other concern'],['unknown','Unsure / prefer not to answer']]],
 married:['Do you have marriage or name-change records that may be relevant?',[['yes','Yes'],['no','No'],['unknown','Not sure']]],
 licenceMatch:['Is your driver’s licence issued in your current state or territory?',[['yes','Yes'],['no','No, issued elsewhere'],['none','I have no driver’s licence'],['unknown','Not sure']]],
 proofConfirmed:['Has your consulate confirmed your proof of current residence is acceptable?',[['yes','Yes'],['no','Not yet'],['unknown','Unsure']]]
};
function next(k,a){
 switch(k){
 case 'country':return 'ancestor';
 case 'ancestor':return 'parent';
 case 'parent':return a.parent==='yes'?'evidence':a.ancestor==='yes'?'relationship':'alternative';
 case 'relationship':return 'when';
 case 'when':return 'place';
 case 'place':return 'permanent';
 case 'permanent':return 'destination';
 case 'destination':return 'exception';
 case 'exception':return 'alternative';
 case 'alternative':return 'evidence';
 case 'evidence':return 'review';
 case 'review':return 'married';
 case 'married':return a.country==='au'?'licenceMatch':null;
 case 'licenceMatch':return 'proofConfirmed';
 case 'proofConfirmed':return null;
 }
}
// Group by related subject while preserving the original adaptive branching and legal assessment.
const SCREEN_GROUPS=[
 {title:'Your starting point',keys:['country','ancestor','parent']},
 {title:'Your ancestor’s emigration',keys:['relationship','when','place','permanent','destination']},
 {title:'Evidence and individual circumstances',keys:['exception','alternative','evidence','review','married']},
 {title:'Before you book an appointment',keys:['licenceMatch','proofConfirmed']}
];
function screeningPath(a){const result=[];let k='country';while(k&&Q[k]&&!result.includes(k)){result.push(k);k=next(k,a)}return result}
function screeningGroups(a){const path=screeningPath(a);return SCREEN_GROUPS.map((g,i)=>({index:i,title:g.title,keys:g.keys.filter(k=>path.includes(k))})).filter(g=>g.keys.length)}
function pruneScreenAnswers(a){const keys=new Set(screeningPath(a));return Object.fromEntries(Object.entries(a).filter(([k])=>keys.has(k)))}
function assess(a){
 let issues=[],unknown=[],other=[];
 if(a.parent==='yes')other.push('A parent was a Croatian citizen at your birth. Ask about acquisition by origin, registration deadlines, birthplace and the applicable historical rules.');
 else if(a.parent==='unknown')unknown.push('Confirm whether a parent held Croatian citizenship at your birth.');
 if(a.alternative==='spouse')other.push('A spouse of an emigrant or descendant may have a separate Article 11 basis; confirm the exact facts.');
 if(a.alternative==='ethnic')other.push('Article 16 may be relevant if you have documentary evidence of belonging to the Croatian people.');
 if(a.alternative==='citizen')other.push('If you already hold citizenship, ask about confirmation/registration and passport procedures, not naturalisation.');
 if(a.ancestor==='no')issues.push('No known Croatian ancestor for the standard emigrant-descendant route.');
 if(a.ancestor==='unknown')unknown.push('Establish the Croatian ancestor and their connection to you.');
 if(a.when==='after')issues.push('Departure on or after 8 October 1991 does not meet the standard Article 11 emigration date definition.');
 if(a.when==='unknown')unknown.push('Establish the exact emigration date.');
 if(a.place==='former')unknown.push('Former-state exception: eligibility may depend on Croatian ethnic affiliation, historical borders and circumstances; seek individual review.');
 if(a.place==='other')issues.push('Departure from a location outside present-day Croatia does not meet the standard definition; a different route may apply.');
 if(a.place==='unknown')unknown.push('Confirm place of emigration and the historical jurisdiction.');
 if(a.permanent==='no')issues.push('A temporary departure does not meet the standard permanent-emigration condition.');
 if(a.permanent==='unknown')unknown.push('Confirm whether emigration was intended to be permanent.');
 if(a.destination==='yes')issues.push('Moving within the same former state at that time is excluded from the Article 11 definition.');
 if(a.destination==='unknown')unknown.push('Confirm the destination and historical state boundaries.');
 if(a.exception==='yes')issues.push('An Article 11 statutory exclusion may apply (treaty migration, renunciation, or lack of required prior affiliation).');
 if(a.exception==='unknown')unknown.push('Check whether a statutory exclusion applies.');
 if(a.relationship==='unknown')unknown.push('Confirm the direct line of descent.');
 if(a.evidence!=='yes')unknown.push('Locate records linking each relevant generation and proving emigration.');
 if(a.review!=='no')unknown.push('The Croatian authorities must assess the legal-order, public dues and security requirements individually; a criminal record is not automatically a universal bar. No details are needed here.');
 if(a.alternative==='unknown')unknown.push('Consider other statutory routes with a qualified professional.');
 let status, title, explanation;
 if(other.length){status='review';title='Another pathway worth checking';explanation='Your answers suggest a different basis may apply. Do not use the emigrant-route result as a decision on citizenship.'}
 else if(issues.length){status='stop';title='Standard Article 11 route not supported';explanation='Based on your answers, a standard emigrant-descendant condition appears unmet. Pause spending on that route and ask about exceptions or alternative grounds. This is not a refusal of citizenship.'}
 else if(unknown.length){status='review';title='More information or individual review needed';explanation='Do not order costly documents until the outstanding questions are resolved.'}
 else{status='go';title='Potential Article 11 pathway';explanation='Your answers are consistent with the basic standard emigrant-route screening conditions. This is not approval or verification of eligibility.'}
 return {status,title,explanation,issues,unknown,other};
}
const registry={
 WA:{name:'Western Australia',price:60,url:'https://www.wa.gov.au/service/justice/civil-law/birth-registration-and-certificates'},
 NSW:{name:'New South Wales',price:70,url:'https://www.nsw.gov.au/departments-and-agencies/births-deaths-marriages/fees-and-processing-times'},
 VIC:{name:'Victoria',price:59.10,url:'https://www.bdm.vic.gov.au/fees'},
 QLD:{name:'Queensland',price:58.10,url:'https://www.qld.gov.au/family/births/births-and-registrations/get-birth-certificate'},
 SA:{name:'South Australia',price:72,url:'https://www.sa.gov.au/topics/family-and-community/births-deaths-and-marriages/certificates/birth-certificates'},
 TAS:{name:'Tasmania',price:60.76,url:'https://www.justice.tas.gov.au/bdm/fees'},
 ACT:{name:'Australian Capital Territory',price:53,url:'https://www.accesscanberra.act.gov.au/births-relationships-and-deaths/births-relationships-and-deaths-related-forms-and-fees'},
 NT:{name:'Northern Territory',price:74,url:'https://nt.gov.au/law/bdm/births-deaths-and-marriages-office-fees'},
 NZ:{name:'New Zealand',price:35,url:SOURCE.nzBirth},
 CUSTOM_AU:{name:'Other AU-priced record / custom',price:0,url:null},
 CUSTOM_NZ:{name:'Other NZ-priced record / custom',price:0,url:null}
};
const currencyOf=x=>x==='NZ'||x==='CUSTOM_NZ'?'NZD':'AUD';
const num=x=>Math.max(0,Math.min(100000,Number(x)||0));
function totals(rows){let total={AUD:0,NZD:0},count={AUD:0,NZD:0};rows.forEach(r=>{let c=currencyOf(r.issuer),v=num(r.price)+num(r.apostille)+num(r.translate);total[c]+=v*num(r.qty);count[c]+=num(r.qty)});return {total,count}}
if(typeof module!=='undefined')module.exports={Q,next,assess,registry,totals,currencyOf,screeningPath,screeningGroups,pruneScreenAnswers};
if(typeof document!=='undefined'){
const by=id=>document.getElementById(id);
const make=(t,txt,cls)=>{let n=document.createElement(t);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const anchor=(label,url)=>{let a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const money=(v,c)=>new Intl.NumberFormat(c==='AUD'?'en-AU':'en-NZ',{style:'currency',currency:c,currencyDisplay:'code'}).format(v);
let answers={},history=['country'],pos=0,rows=[];
const form=by('screenForm'), result=by('screenResult');
function show(){
 const groups=screeningGroups(answers),g=groups[Math.min(pos,groups.length-1)],box=by('screenQuestion');
 pos=Math.min(pos,groups.length-1);by('screenStep').textContent='Step '+(pos+1)+' of '+groups.length+' · '+g.title;by('screenProgress').style.width=Math.round((pos+1)/groups.length*100)+'%';by('screenProgress').parentElement.setAttribute('aria-label','Screening step '+(pos+1)+' of '+groups.length);
 let title=make('h2',g.title,'question-title');title.tabIndex=-1;box.replaceChildren(title);
 const grid=make('div',undefined,'screening-group');
 for(const k of g.keys){let q=Q[k],fieldset=make('fieldset'),legend=make('legend',q[0]);fieldset.append(legend);
 if(k==='review')fieldset.append(make('p','Do not share offences, health data or other personal details. This answer stays in memory only.','small-text'));
 if(k==='licenceMatch')fieldset.append(make('p','A licence from another state can lead to a refused appointment, even if you live and work in the correct jurisdiction. Ask about accepted proof before attending.','small-text'));
 if(k==='when')fieldset.append(make('p','The statutory cutoff is before 8 October 1991, not simply before or during the war.','small-text'));
 let opts=make('div',undefined,'options');q[1].forEach(([v,label])=>{let l=make('label',undefined,'option'),i=make('input');i.type='radio';i.name=k;i.value=v;i.required=true;i.checked=answers[k]===v;l.append(i,make('span',label));opts.append(l)});fieldset.append(opts);grid.append(fieldset)}
 box.append(grid);by('screenBack').disabled=pos===0;by('screenNext').textContent=pos===groups.length-1?'View screening result':'Next step →';
}
function list(title,items){if(!items.length)return;result.append(make('h3',title));let ul=make('ul');items.forEach(x=>ul.append(make('li',x)));result.append(ul)}
function complete(){let a=assess(answers);form.hidden=true;result.hidden=false;by('screenProgress').style.width='100%';result.replaceChildren(make('span',a.status==='go'?'POTENTIAL PATHWAY':a.status==='stop'?'PAUSE AND VERIFY':'REVIEW REQUIRED','result-badge '+a.status),make('h2',a.title,'question-title'),make('p',a.explanation));list('Possible barriers',a.issues);list('Questions to verify',a.unknown);list('Other possible routes',a.other);if(answers.country==='au'){let notices=[];if(answers.licenceMatch==='no')notices.push('Licence jurisdiction differs from your current residence. Confirm accepted proof or update documentation before booking.');if(answers.proofConfirmed!=='yes')notices.push('Ask the consulate to confirm your current-residence evidence before ordering time-sensitive certificates.');list('Appointment readiness warnings (separate from legal eligibility)',notices);}let review=make('details',undefined,'answer-review');review.append(make('summary','Review the answers used for this screening'));for(const k of history){if(k==='review')continue;let q=Q[k];if(answers[k]){let row=make('div',undefined,'answer-review-row');row.append(make('strong',q[0]),make('span',q[1].find(x=>x[0]===answers[k])?.[1]||'Not answered'));review.append(row)}}result.append(review);result.append(make('p','Only Croatia’s competent authorities decide citizenship. No screening answer is stored or transmitted. You can still use every resource.'),anchor('Read the official Article 11 amendment',SOURCE.law),make('p'),anchor('Croatian Ministry of the Interior citizenship information',SOURCE.mup));let controls=make('div',undefined,'actions'),restart=make('button','Start again','button ghost'),plan=make('button','Build my document budget','button');restart.onclick=()=>{answers={};history=['country'];pos=0;form.hidden=false;result.hidden=true;show()};plan.onclick=()=>{if(answers.country==='nz')by('defaultIssuer').value='NZ';else if(answers.country==='au'&&by('defaultIssuer').value==='NZ')by('defaultIssuer').value='WA';populate();location.hash='cost-planner';by('cost-planner').scrollIntoView({behavior:'instant'})};let checklist=make("button","Build my personalised checklist","button ghost");checklist.onclick=()=>{let route=answers.parent==="yes"?"origin":answers.alternative==="spouse"?"spouse":answers.alternative==="ethnic"?"ethnic":a.status==="go"?"descent":"uncertain",depth={self:0,parent:1,grandparent:2,great:3,earlier:4,unknown:2}[answers.relationship]??2;try{sessionStorage.setItem("croatia-au-nz-prep-handoff",JSON.stringify({country:answers.country,route,depth,marriage:answers.married||"unknown",licenceMatch:answers.licenceMatch,proofConfirmed:answers.proofConfirmed}))}catch{}location.href="journey.html#profile"};let edit=make('button','Edit answers','button ghost');edit.onclick=()=>{form.hidden=false;result.hidden=true;pos=0;show();by('screenQuestion').querySelector('h2').focus()};controls.append(checklist,plan,edit,restart);result.append(controls);result.focus()}
form.addEventListener('submit',e=>{e.preventDefault();const g=screeningGroups(answers)[pos];if(!g)return;const data=new FormData(form);for(const k of g.keys){const v=data.get(k);if(!v)return;answers[k]=v}answers=pruneScreenAnswers(answers);history=screeningPath(answers);const groups=screeningGroups(answers);if(pos===groups.length-1){complete();return}pos++;show();by('screenQuestion').querySelector('h2').focus()});by('screenBack').onclick=()=>{if(pos>0){pos--;show();by('screenQuestion').querySelector('h2').focus()}};
function rowData(name,issuer,price=null,apostille=null,qty=1){const nz=currencyOf(issuer)==='NZD';return {name,issuer,price:price??registry[issuer].price,apostille:apostille??(issuer.startsWith('CUSTOM')?0:nz?37:105),translate:0,qty}}
function populate(){let issuer=by('defaultIssuer').value;let count={self:1,parent:2,grandparent:3,great:4,earlier:5,unknown:2}[answers.relationship]||2;rows=[rowData('Applicant birth certificate',issuer)];for(let i=1;i<count;i++){let label=['','Parent birth certificate','Grandparent birth certificate','Great-grandparent birth certificate','Earlier ancestor birth certificate'][i];let knownEmigrant=i===count-1&&['parent','grandparent','great'].includes(answers.relationship);rows.push(knownEmigrant?rowData(label+' (emigrant; confirm issuing country)',issuer==='NZ'?'CUSTOM_NZ':'CUSTOM_AU',0,0):rowData(label,issuer));if(i<count-1||!knownEmigrant)rows.push(rowData(label.replace('birth certificate','marriage / name-change record (if needed; enter actual fee)'),issuer,issuer==='NZ'?35:0,0,0))};if(answers.married==='yes')rows.push(rowData('Marriage / name-change certificate (enter actual fee)',issuer,issuer==='NZ'?35:0));rows.push(rowData('Applicant criminal record / police certificate',issuer,issuer==='NZ'?0:56));rows.push(rowData('Croatian consular fee (confirm amount)',issuer==='NZ'?'CUSTOM_NZ':'CUSTOM_AU',0,0));for(const name of ['Additional-country police check (confirm fee)', 'Croatian record retrieval / courier', 'Certified translation quote (if separate)', 'Postage / travel to appointment', 'Citizenship certificate / passport fee (confirm amount)'])rows.push(rowData(name,issuer==='NZ'?'CUSTOM_NZ':'CUSTOM_AU',0,0,0));rows.push(rowData('NZ courier (within NZ, if needed; NZ$7)','CUSTOM_NZ',7,0,0));rows.push(rowData('NZ courier (to Australia, if needed; NZ$26)','CUSTOM_NZ',26,0,0));rows.push(rowData('Optional document review (proposed service)','CUSTOM_AU',150,0,0));rows.push(rowData('Optional complete application preparation (proposed service)','CUSTOM_AU',500,0,0));renderCosts()}
function renderCosts(){
 let list=by('costList');list.replaceChildren();rows.forEach((r,index)=>{
 let item=make('article',undefined,'budget-row'),title=make('label','Document / cost item','field'),name=make('input');name.value=r.name;name.maxLength=100;name.oninput=()=>r.name=name.value;title.append(name);let fields=make('div',undefined,'budget-fields');
 let iss=make('label','Issued / priced in','field'),sel=make('select');Object.entries(registry).forEach(([key,v])=>{let o=make('option',v.name);o.value=key;sel.append(o)});sel.value=r.issuer;sel.onchange=()=>{r.issuer=sel.value;r.price=registry[r.issuer].price;r.apostille=r.issuer.startsWith('CUSTOM')?0:currencyOf(r.issuer)==='NZD'?37:105;if(r.name.includes('police certificate'))r.price=currencyOf(r.issuer)==='NZD'?0:56;r.translate=0;renderCosts()};iss.append(sel);fields.append(iss);
 for(const [label,key] of [['Qty','qty'],['Document fee','price'],['Apostille','apostille'],['Translation / quote','translate']]){let l=make('label',label,'field'),i=make('input');i.type='number';i.min='0';i.max=key==='qty'?'50':'100000';i.step=key==='qty'?'1':'0.01';i.value=r[key];i.oninput=()=>{r[key]=key==='qty'?Math.min(50,Math.floor(num(i.value))):num(i.value);updateTotal()};l.append(i);fields.append(l)}
 let bottom=make('div',undefined,'budget-bottom');let source=registry[r.issuer].url;if(r.name.includes('police certificate'))source=currencyOf(r.issuer)==='NZD'?SOURCE.nzPolice:SOURCE.auPolice;if(r.name.includes('consular fee'))source=SOURCE.au;if(source)bottom.append(anchor('Official fee source ↗',source));let remove=make('button','Remove','mini-btn');remove.onclick=()=>{rows.splice(index,1);renderCosts()};bottom.append(remove);item.append(title,fields,bottom);list.append(item)
 });updateTotal()
}
function updateTotal(){let {total,count}=totals(rows);by('budgetTotal').replaceChildren();for(let c of ['AUD','NZD'])if(count[c]||total[c])by('budgetTotal').append(make('div',money(total[c],c)+' · '+count[c]+' item(s)'));if(!rows.length)by('budgetTotal').textContent='No items yet.'}
by('addCost').onclick=()=>{let issuer=by('defaultIssuer').value;rows.push(rowData('Additional document / cost',issuer));renderCosts();window.AdriaticGuided?.costList?.last()};
by('defaultIssuer').onchange=()=>{if(rows.length===0)populate()};
by('resetBudget').onclick=populate;
by('saveBudgetDashboard').onclick=()=>{let {total}=totals(rows);try{sessionStorage.setItem('croatia-au-nz-budget-totals',JSON.stringify(total));location.href='journey.html#budget'}catch{by('budgetDashboardStatus').textContent='Browser storage unavailable. Enter the total manually in the dashboard.'}};
by('downloadBudget').onclick=()=>{let {total}=totals(rows),lines=['Preparation budget — estimates only; not a final invoice. Checked 30 December 2026.',...rows.map(r=>r.name+' | '+currencyOf(r.issuer)+' | qty '+r.qty+' | records '+r.price+' | apostille '+r.apostille+' | translation '+r.translate),'Totals: AUD '+total.AUD.toFixed(2)+'; NZD '+total.NZD.toFixed(2),'Unpriced: consular, translation, postage, Croatian records, additional police checks. Confirm requirements and fees.'];let u=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'})),a=make('a');a.href=u;a.download='citizenship-document-budget.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),800)};
show();populate();
}
