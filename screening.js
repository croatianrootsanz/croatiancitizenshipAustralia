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
 parent:['Did either of your parents already have Croatian citizenship when you were born?',[['yes','Yes'],['no','No'],['unknown','Not sure']]],
 relationship:['Which family member originally emigrated?',[['self','I emigrated myself'],['parent','Parent'],['grandparent','Grandparent'],['great','Great-grandparent'],['earlier','Earlier direct ancestor'],['unknown','Not sure']]],
 when:['When did your ancestor move abroad to settle?',[['before','Before 8 October 1991'],['after','On or after 8 October 1991'],['unknown','Unknown']]],
 place:['Where did your ancestor live before moving overseas?',[['croatia','A place inside Croatia’s borders today'],['former','Another region of a former country that included Croatia'],['other','Somewhere else'],['unknown','Not sure']]],
 permanent:['Did they intend to settle abroad permanently?',[['yes','Yes'],['no','No, it was temporary'],['unknown','Not sure']]],
 destination:['Was the move only within the same country or state union at the time?',[['yes','Yes'],['no','No, they moved abroad'],['unknown','Not sure']]],
 exception:['Did any of these special circumstances apply to your emigrating ancestor?',[['yes','Yes, at least one applies'],['no','None known'],['unknown','Not sure']]],
 alternative:['Does any other citizenship pathway sound relevant to you?',[['spouse','Spouse connected to a Croatian emigrant or descendant'],['ethnic','Evidence of belonging to the Croatian people'],['citizen','I am already registered as a Croatian citizen'],['no','None known'],['unknown','Not sure']]],
 evidence:['Do you have records to prove your family connection or your own emigration?',[['yes','Yes, records available'],['some','Some records are missing'],['no','Not yet']]],
 review:['Is there anything the Croatian authorities may need to review individually?',[['no','None known'],['yes','Yes, including a possible criminal record or other concern'],['unknown','Unsure / prefer not to answer']]],
 married:['Could marriage or a change of name affect your documents?',[['yes','Yes'],['no','No'],['unknown','Not sure']]],
 licenceMatch:['Is your driver’s licence issued in your current state or territory?',[['yes','Yes'],['no','No, issued elsewhere'],['none','I have no driver’s licence'],['unknown','Not sure']]],
 proofConfirmed:['Has your consulate confirmed your proof of current residence is acceptable?',[['yes','Yes'],['no','Not yet'],['unknown','Unsure']]]
};
// Compact clues are always visible; the extra examples can be opened with a tap, click or keyboard.
const HELP={
 ancestor:{
  hint:'A parent, grandparent, great-grandparent or earlier direct ancestor can count. If you personally emigrated from Croatia, select Yes too.',
  examples:['For example, your grandfather was born on Korčula and settled in New Zealand. You can answer Yes even if your parents were born in New Zealand.','You do not need to know the exact village or already have their certificates. If your family connection is unclear, choose Not sure.']
 },
 parent:{
  hint:'This means legal citizenship at the time of your birth, not just Croatian ancestry. Choose No if you know neither parent was a citizen. You can still continue through a grandparent.',
  examples:['If your mum was already a Croatian citizen when you were born in Australia, answer Yes, even if she did not hold a current passport.','If your dad only acquired Croatian citizenship after you were born, that does not establish that he was a citizen at your birth. If his historical or registered status is unclear, choose Not sure.','A parent with Croatian heritage may not have been a legal citizen. Direct acquisition by origin and the emigrant-descendant pathway are different.'],
  source:['Official consular guidance on registering a child born abroad','https://mvep.gov.hr/consular-information-145927/registration-of-birth/180425?big=0']
 },
 relationship:{
  hint:'Choose the person who first emigrated from Croatia (or a relevant historic region), rather than the family member born in Australia or New Zealand.',
  examples:['Your grandfather moved from Split to Sydney. Your father was born in Sydney. Choose Grandparent.','If your great-grandmother moved to Auckland and your grandmother was born there, choose Great-grandparent. There is no fixed generation limit for the Article 11 descendant pathway, but each link needs evidence.']
 },
 when:{
  hint:'The legal cutoff for the standard Article 11 route is before 8 October 1991. This is an exact date, not just the year of the war.',
  examples:['A grandparent who settled in Perth in 1965 fits the date condition. Someone who first emigrated in 1993 does not fit that standard condition.','If you only know they left in 1991 and cannot establish the date, choose Unknown. Other citizenship routes may still apply.'],
  source:['Official law: Article 11 amendment',SOURCE.law]
 },
 place:{
  hint:'Think about today’s borders, even if the old documents say Yugoslavia, Austria-Hungary or another historical name. Split, Zagreb, Dubrovnik and Korčula are in Croatia today.',
  examples:['A grandparent who left Korčula in 1925 should be recorded as having come from a place within modern Croatia, despite historical changes in country names.','If the person was ethnically Croatian and left a region outside today’s Croatia that belonged to the same former country at the time, there may be an exception. For example, a Croatian person who emigrated from Bosnia and Herzegovina during Yugoslavia. Choose the former-country option for individual review.','If you only know a port of departure or a birthplace, try to establish where they actually lived before emigrating.'],
  source:['Official Croatian citizenship overview (emigrant definition)', 'https://mvep.gov.hr/UserDocsImages/2023/datoteke/Croatian%20Citizenship%20Overview%20October%202023.pdf']
 },
 permanent:{
  hint:'Was it a move to establish a new home, rather than a holiday, temporary work contract or short stay overseas?',
  examples:['Your grandmother moved to Australia to settle and raise her family. That suggests a permanent move.','A brief stay in New Zealand with a clear plan to return home is different. If the original intention is uncertain, select Not sure.']
 },
 destination:{
  hint:'This asks where they moved at the time. An overseas move to Australia or New Zealand normally answers No to this question.',
  examples:['A move from Split to Sydney while Croatia was part of Yugoslavia is a move abroad, so choose No.','A move from Croatia to another Yugoslav republic while both were in Yugoslavia is not the same as emigration abroad. If the family later emigrated internationally, seek individual review of that history.'],
  source:['Official law: Article 11 amendment',SOURCE.law]
 },
 exception:{
  hint:'This is about unusual legal circumstances affecting the person who emigrated, not whether you have an Australian or New Zealand passport.',
  conditions:['They formally gave up Croatian citizenship (renounced it).','Their move was specifically made under an international agreement between countries, rather than an ordinary migration.','They left Croatia without having had the relevant historical Croatian republican citizenship or recognised local right of domicile there.'],
  examples:['Taking up Australian or New Zealand citizenship does not by itself prove a formal renunciation. Look for a record confirming it.','An ordinary work visa, immigration visa or passenger ticket does not by itself mean an international agreement applied.','Historical republican citizenship and local domicile are formal legal concepts. A missing old passport or birth certificate does not prove the condition was unmet.','If you know of none of these circumstances, choose None known. If you have a reason to be uncertain, choose Not sure. An uncertain or positive answer needs review, not an automatic refusal.'],
  source:['Official Croatian citizenship overview (emigrant exclusions)','https://mvep.gov.hr/UserDocsImages/2023/datoteke/Croatian%20Citizenship%20Overview%20October%202023.pdf']
 },
 alternative:{
  hint:'This checks possible routes other than the one based on an ancestor who emigrated.',
  examples:['You may need to investigate a spouse-based pathway, evidence of belonging to the Croatian people, or confirmation of citizenship you already hold.','Choose None known if you have no reason to think these apply.']
 },
 evidence:{
  hint:'You may need birth, marriage, name-change, citizenship and migration records. Missing documents do not automatically mean you are ineligible.',
  examples:['For a grandfather-based application, you might need your birth certificate naming your parent, your parent’s birth certificate naming your grandfather, and records identifying your grandfather and his move abroad.','If applying through a citizen parent, check their citizenship at your birth. If you emigrated yourself, check records of your own citizenship or affiliation and emigration.']
 },
 review:{
  hint:'This concerns possible issues with criminal history, outstanding public dues or security requirements. Do not enter details here.',
  examples:['A criminal record does not automatically mean that every applicant is ineligible. The authorities assess the individual circumstances.','Select Unsure / prefer not to answer if you do not know or do not wish to disclose anything. Your answer stays in memory only.'],
  source:['Official law: Article 8 amendment',SOURCE.law]
 },
 married:{
  hint:'If a surname changed through marriage or another legal process, you may need records linking the names.',
  examples:['A marriage certificate may connect a birth surname with a married surname. This is about document preparation, not an eligibility condition.']
 },
 licenceMatch:{
  hint:'If you live in Victoria but your licence is still issued in Queensland, choose No. Your consular office may need acceptable proof of your current residence.',
  examples:['Do not assume working or renting in the state is enough. Confirm your consulate’s accepted address evidence before attending or ordering time-sensitive records.','If you have no driver’s licence, select that option and ask which alternatives are accepted.'],
  source:['Australian Croatian mission citizenship information',SOURCE.au]
 },
 proofConfirmed:{
  hint:'Has the consulate told you that your current address evidence is acceptable for its jurisdiction?',
  examples:['If you have not checked, choose Not yet. A future appointment booking does not necessarily confirm your proof of address is acceptable.']
 }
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
 if(a.exception==='yes')unknown.push('A possible Article 11 exclusion needs individual verification. Confirm the circumstances of any formal renunciation, treaty-based move, or historical citizenship/right-of-domicile issue before spending money.');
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
if(typeof module!=='undefined')module.exports={Q,HELP,next,assess,registry,totals,currencyOf,screeningPath,screeningGroups,pruneScreenAnswers};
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
 const help=HELP[k];if(help){
  const hint=make('p',help.hint,'screen-hint');hint.id='screen-hint-'+k;fieldset.append(hint);fieldset.setAttribute('aria-describedby',hint.id);
  if(help.conditions){const list=make('ul',undefined,'screen-conditions');list.id='screen-conditions-'+k;help.conditions.forEach(item=>list.append(make('li',item)));fieldset.append(list);fieldset.setAttribute('aria-describedby',hint.id+' '+list.id)}
  const detail=make('details',undefined,'screen-help');const summary=make('summary');const icon=make('span','i','screen-help-icon');icon.setAttribute('aria-hidden','true');summary.append(icon,make('span','Examples and explanation'),make('span','⌄','screen-help-chevron'));summary.lastChild.setAttribute('aria-hidden','true');detail.append(summary);
  const body=make('div',undefined,'screen-help-body');help.examples.forEach(t=>body.append(make('p',t)));if(help.source)body.append(anchor(help.source[0],help.source[1]));detail.append(body);fieldset.append(detail);
 }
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
