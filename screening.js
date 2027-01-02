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
 relationship:['Who is your Croatian emigrant ancestor?',[['self','I emigrated myself'],['parent','Parent'],['grandparent','Grandparent'],['great','Great-grandparent'],['earlier','Earlier direct ancestor'],['unknown','Not sure']]],
 when:['When did your ancestor move abroad to settle?',[['before','Before 8 October 1991'],['after','On or after 8 October 1991'],['unknown','Unknown']]],
 place:['Where did your ancestor live before moving overseas?',[['croatia','A place inside Croatia’s borders today'],['former','Another region of a former country that included Croatia'],['other','Somewhere else'],['unknown','Not sure']]],
 permanent:['Did they intend to settle abroad permanently?',[['yes','Yes'],['no','No, it was temporary'],['unknown','Not sure']]],
 destination:['Did they move only within the same country or state union at the time?',[['yes','Yes'],['no','No, they moved abroad'],['unknown','Not sure']]],
 migration:['Where did your Croatian ancestor settle?', [['direct-au','Directly in Australia'],['direct-nz','Directly in New Zealand'],['anz','Australia and New Zealand, one after the other'],['other','Another country was part of their migration history'],['unknown','I’m not sure']]],
 exception:['Did any of these special circumstances apply to your emigrating ancestor?',[['yes','Yes, at least one applies'],['no','None known'],['unknown','Not sure']]],
 alternative:['Does any other citizenship pathway sound relevant to you?',[['spouse','Spouse connected to a Croatian emigrant or descendant'],['ethnic','Evidence of belonging to the Croatian people'],['citizen','I am already registered as a Croatian citizen'],['no','None known'],['unknown','Not sure']]],
 evidence:['Do you have documents connecting you to your Croatian ancestor?', [['yes','Yes, I have all the relevant records'],['some','I have some of the records'],['no','I haven’t started collecting them'],['help','I need help finding my family records']]],
 circumstances:['Are there any special circumstances in your family history?', [['deceased','A parent or ancestor is deceased'],['adopted','I was legally adopted'],['ancestor-adopted','A parent or ancestor was legally adopted'],['unknown-parent','I don’t know one of my biological parents'],['name','Family members changed their names'],['missing','Historical records are missing'],['none','None of these apply'],['private','I prefer to discuss this privately']]],
 review:['Are you aware of any criminal convictions, proceedings or other legal issues that may require individual review?', [['no','No'],['yes','Yes'],['unknown','I’m unsure or prefer to discuss privately']]],
 married:['Have you married or changed your name?',[['yes','Yes'],['no','No'],['unknown','Not sure']]],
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
 migration:{hint:'Our standard preparation service focuses on families who settled directly in Australia or New Zealand. A migration history involving other countries may need a separate assessment; this is not a citizenship exclusion.',examples:['A Croatian ancestor who settled first in New Zealand and later moved to Australia may need records from both countries. Choose the Australia and New Zealand option.','If the first permanent settlement was elsewhere, choose Another country.']},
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
 circumstances:{hint:'Select all that apply. You can skip private details. A deceased ancestor does not automatically prevent you from applying; adoption or uncertain parentage may need specialist assessment.',examples:['A parent’s death may mean you need to obtain records yourself.','Croatian citizenship through legally adoptive or biological family connections can depend on individual circumstances. Seek confirmation before assuming which route applies.'],source:['Croatian Ministry of the Interior: citizenship by origin and adoption','https://mup.gov.hr/pristup-informacijama-16/najcesca-pitanja-219/drzavljanstvo-281594/na-koji-nacin-moze-steci-hrvatsko-drzavljanstvo-dijete-ciji-su-jedan-ili-oba-roditelja-hrvatski-drzavljani-u-trenutku-njegovog-rodjenja/281906']},
 review:{
  hint:'This concerns possible issues with criminal history, outstanding public dues or security requirements. Do not enter details here.',
  examples:['A criminal record does not automatically mean that every applicant is ineligible. The authorities assess the individual circumstances.','Select Unsure / prefer not to answer if you do not know or do not wish to disclose anything. Your answer stays in memory only.'],
  source:['Official law: Article 8 amendment',SOURCE.law]
 },
 married:{
  hint:'If you are married or have had a legal name change, the mission may require the marriage or name-change certificate, even if your surname stayed the same.',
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
 case 'destination':return a.destination==='no'?'migration':'exception';
 case 'migration':return 'exception';
 case 'exception':return 'alternative';
 case 'alternative':return 'evidence';
 case 'evidence':return 'circumstances';
 case 'circumstances':return 'review';
 case 'review':return 'married';
 case 'married':return a.country==='au'?'licenceMatch':null;
 case 'licenceMatch':return 'proofConfirmed';
 case 'proofConfirmed':return null;
 }
}
// Group by related subject while preserving the original adaptive branching and legal assessment.
const SCREEN_GROUPS=[
 {title:'Your starting point',keys:['country','ancestor','parent']},
 {title:'Your ancestor’s emigration',keys:['relationship','when','place','permanent','destination','migration']},
 {title:'Evidence and individual circumstances',keys:['exception','alternative','evidence','circumstances','review','married']},
 {title:'Before you book an appointment',keys:['licenceMatch','proofConfirmed']}
];
function screeningPath(a){const result=[];let k='country';while(k&&Q[k]&&!result.includes(k)){result.push(k);k=next(k,a)}return result}
function screeningGroups(a){const path=screeningPath(a);return SCREEN_GROUPS.map((g,i)=>({index:i,title:g.title,keys:g.keys.filter(k=>path.includes(k))})).filter(g=>g.keys.length)}
function pruneScreenAnswers(a){const keys=new Set(screeningPath(a));return Object.fromEntries(Object.entries(a).filter(([k])=>keys.has(k)))}
// This is an educational, answer-based assessment, not a probability or a legal decision.
function serviceFit(a){
 const flags=Array.isArray(a.circumstances)?a.circumstances:[];
 return {scope:a.country==='other'||['anz','other','unknown'].includes(a.migration)?'individual':'standard',familyReview:flags.some(x=>['adopted','ancestor-adopted','unknown-parent','private'].includes(x)),deceased:flags.includes('deceased'),names:flags.includes('name'),missing:flags.includes('missing')};
}
function questionFor(key,a){const q=Q[key];if(key==='evidence'){const r={parent:'parent',grandparent:'grandparent',great:'great-grandparent',earlier:'ancestor'}[a.relationship];return [a.parent==='yes'?'Do you have documents connecting you to your Croatian parent?':a.relationship==='self'?'Do you have records of your own emigration and citizenship?':r?'Do you have documents connecting you to your Croatian '+r+'?':q[0],q[1]]}return q}
function assess(a){
 const reasons=[];
 const add=(state,label,text,action,href)=>reasons.push({state,label,text,action,href});
 const good=(label,text)=>add('support',label,text);
 const check=(label,text,action,href)=>add('check',label,text,action,href);
 const barrier=(label,text,action,href)=>add('barrier',label,text,action,href);
 const alternate=(label,text,action,href)=>add('alternative',label,text,action,href);
 const rel={self:'your own emigration',parent:'your parent',grandparent:'your grandparent',great:'your great-grandparent',earlier:'an earlier direct ancestor'}[a.relationship];
 let route='descent';
 if(a.alternative==='citizen')route='citizen';
 else if(a.parent==='yes')route='origin';
 else if(a.alternative==='spouse')route='spouse';
 else if(a.alternative==='ethnic')route='ethnic';
 if(a.parent==='yes')alternate('Citizenship through a parent','You said a parent was a Croatian citizen when you were born. Acquisition by origin, registration or confirmation may apply, depending on the law at your birth, birthplace and deadlines.','Read the parent-based citizenship guide','citizenship-through-parent.html');
 if(a.parent==='unknown')check('Parent’s citizenship at your birth','You are unsure whether a parent already held Croatian citizenship. That could affect which pathway is most appropriate.','Check citizenship records','citizenship-through-parent.html');
 if(a.alternative==='spouse')alternate('Spouse-based pathway','You indicated a spouse may qualify through a Croatian emigrant or descendant. Article 11 has a separate provision for eligible spouses. The relevant relationship and underlying eligibility must be confirmed.','Explore the other pathways','pathways.html');
 if(a.alternative==='ethnic')alternate('Croatian national affiliation','You indicated you may have evidence of belonging to the Croatian people. Article 16 may be relevant; this requires its own documentary evidence and assessment.','Explore Article 16 and other routes','pathways.html');
 if(a.alternative==='citizen')alternate('Existing citizenship','You indicated you are already registered as a Croatian citizen. Confirmation, civil registration or passport procedures may be more appropriate than applying for naturalisation again.','Read the citizenship-to-passport guide','croatian-passport.html');
 // Emigration rules are only relevant when that route was actually explored.
 if(a.parent!=='yes'&&a.alternative!=='citizen'){
  if(a.ancestor==='no')barrier('No known Croatian emigrant connection','You answered that you do not have a known Croatian ancestor or your own emigration history. The standard descendant route requires a qualifying family connection or your own qualifying emigration.','Read about alternative citizenship pathways','pathways.html');
  if(a.ancestor==='unknown'||!a.ancestor)check('Croatian family connection not established','You have not yet confirmed a qualifying Croatian ancestor. This is missing information, not proof that you are ineligible.','Start with ancestral record research','records.html');
  if(a.ancestor==='yes'){
   if(rel)good('Direct family connection',a.relationship==='self'?'You reported emigrating yourself. A qualifying emigrant can apply under Article 11.':'You identified '+rel+' as the emigrant. The descendant route has no fixed generation limit, but you must establish every family link.');
   else check('Which ancestor emigrated?','The emigrating family member is not yet established.','Trace your family line','records.html');
   if(a.when==='before')good('Emigration date fits','You reported a move before 8 October 1991, which fits the standard Article 11 date requirement.');
   else if(a.when==='after')barrier('Emigration date does not fit','You reported a departure on or after 8 October 1991. The standard Article 11 definition requires an earlier qualifying departure, even if the person left during the war.','Check earlier ancestors or alternative routes','pathways.html');
   else check('Emigration date unknown','You have not confirmed whether the move occurred before 8 October 1991.','Look for passenger, immigration or naturalisation records','emigration-evidence.html');
   if(a.place==='croatia')good('Place of departure fits','You reported that the person left from within the borders of present-day Croatia, which fits the standard geographic condition.');
   else if(a.place==='former')check('Historical-border exception','You reported departure from another area of a former country that included Croatia. The exception may depend on Croatian national affiliation and the circumstances at the time.','Research historical geography and proof','emigration-evidence.html');
   else if(a.place==='other')barrier('Place of departure does not fit the standard rule','You reported departure from somewhere else. The usual rule concerns present-day Croatia, with an exception for qualifying members of the Croatian people emigrating from certain former states.','Check other pathways or historical evidence','pathways.html');
   else check('Place of departure unknown','The location and historical jurisdiction must be established.','Find the ancestor’s records','records.html');
   if(a.permanent==='yes')good('Permanent settlement','You reported that the move was intended to establish a permanent home abroad.');
   else if(a.permanent==='no')barrier('Temporary move','You reported a temporary departure rather than permanent emigration. That move does not meet the standard permanent-settlement condition.','Check whether a later qualifying move occurred','emigration-evidence.html');
   else check('Intent to settle abroad unknown','It is not yet clear that the person left to live overseas permanently.','Look for evidence of long-term settlement','emigration-evidence.html');
   if(a.destination==='no')good('Move abroad','You reported an international move outside the former state. Moving only within that state is excluded by Article 11.');
   else if(a.destination==='yes')barrier('Move was within the same former state','You reported only moving within the country or state union then including Croatia. Such a move is excluded under Article 11. A subsequent international move may warrant review.','Investigate the later migration history','emigration-evidence.html');
   else check('Destination unknown','Confirm the destination and historical state boundaries when the move occurred.','Check the migration evidence','emigration-evidence.html');
   if(a.exception==='no')good('No known special exclusion','You reported no known treaty-based emigration, formal renunciation or historical citizenship/domicile issue. These facts still need verification where relevant.');
   else check('Possible statutory exclusion',a.exception==='yes'?'You indicated a possible Article 11 exclusion. Confirm the circumstances of any formal renunciation, treaty-based move, or historical citizenship/right-of-domicile issue before spending money.':'You are unsure whether a special Article 11 exclusion applies. This needs clarification rather than a refusal.','Read the official law and seek individual review',SOURCE.law);
  }
 }
 if(a.evidence==='yes')good('Records reported available','You said relevant records are available. They have not been inspected and must still establish the family connection and applicable pathway.');
 else check('Evidence still needed',a.evidence==='some'?'You reported gaps in the records. A missing certificate is not itself a legal disqualification. You need records proving the family line and applicable citizenship or emigration facts.':'You have not confirmed the necessary records. Establish the family connection and applicable citizenship or emigration facts first.','Build a document checklist','document-checklist.html');
 if(a.review!=='no')check('Individual legal requirements','The authorities must assess the legal-order, public dues and security requirements individually. A criminal record is not automatically a universal bar. No details are needed here.','Read the official citizenship information',SOURCE.mup);
 if(a.alternative==='unknown')check('Other possible routes','You were unsure whether another basis may apply. Check the available pathways before committing to a route.','Compare the citizenship pathways','pathways.html');
 const issues=reasons.filter(r=>r.state==='barrier').map(r=>r.text),unknown=reasons.filter(r=>r.state==='check').map(r=>r.text),other=reasons.filter(r=>r.state==='alternative').map(r=>r.text),strengths=reasons.filter(r=>r.state==='support');
 const evidenceOnly=issues.length===0&&unknown.length===1&&reasons.some(r=>r.state==='check'&&r.label==='Evidence still needed')&&a.ancestor==='yes'&&a.parent==='no'&&a.alternative==='no';
 let status,title,explanation,verdict;
 if(other.length){status='review';verdict='alternative';title=route==='citizen'?'You may already be a Croatian citizen':'Another citizenship pathway looks worth checking';explanation='Your answers point to a different basis that deserves attention. Confirm that route before preparing an emigrant-descendant application.'}
 else if(issues.length){status='stop';verdict='barrier';title='The standard descendant route looks unlikely';explanation='At least one of your answers does not fit the standard Article 11 rules. Here is exactly why, and what you could investigate instead.'}
 else if(evidenceOnly){status='review';verdict='evidence';title='Your ancestry looks promising';explanation='Your reported family and emigration history fits the basic standard conditions, but documents are still missing. Gather the evidence before paying for application preparation.'}
 else if(unknown.length){status='review';verdict='check';title='Your case needs a few more checks';explanation='We cannot yet say whether your answers fit the standard requirements. Resolve the specific questions below before spending money on an application.'}
 else{status='go';verdict='promising';title='Your answers suggest a promising case';explanation='Based on your answers, your family and emigration history appears consistent with the standard Article 11 descendant pathway. Start preparing your evidence, and confirm the requirements with the appropriate Croatian authority.'}
 const readiness=[];
 if(a.country==='au'){
  if(a.licenceMatch==='no')readiness.push('Licence jurisdiction differs from your current residence. Confirm accepted proof or update documentation before booking.');
  if(a.proofConfirmed!=='yes')readiness.push('Ask your consulate to confirm your current-residence evidence before ordering time-sensitive certificates.');
 }
 const nextSteps=[];
 const addStep=(title,text,href,label)=>nextSteps.push({title,text,href,label});
 if(verdict==='promising'||verdict==='evidence'){
  addStep('Prove your family line','Collect the relevant birth, marriage and name-change certificates plus records proving the qualifying emigration.','document-checklist.html','View the document checklist');
  addStep('Make a document plan','Check names and dates, issuing countries, apostilles, translations and the cost of obtaining records.','citizenship-costs.html','Plan your costs');
  addStep('Confirm the appointment requirements','Check the appropriate consular office and what evidence it accepts before ordering time-sensitive police checks.','appointments.html','Find your consulate');
 }else if(verdict==='alternative'){
  const target=route==='origin'?'citizenship-through-parent.html':route==='citizen'?'croatian-passport.html':'pathways.html';
  addStep('Check the suggested pathway','Find out which eligibility rules and records apply to the alternative basis identified above.',target,'Read the relevant guide');
  addStep('Confirm your individual circumstances','Speak with the responsible Croatian authority or a qualified independent legal professional before spending money on preparation.','appointments.html','Find your consulate');
 }else{
  addStep('Resolve the reasons above','Use the linked resources for each outstanding fact or barrier. Check possible exceptions or a different family connection before ordering certificates.','pathways.html','Explore other pathways');
  addStep('Confirm before spending','Ask the competent Croatian authority or an independent qualified legal professional about your specific circumstances.','appointments.html','Find your consulate');
 }
 return {service:serviceFit(a),status,verdict,route,title,explanation,issues,unknown,other,strengths,reasons,readiness,nextSteps,canPrepare:verdict==='promising'||verdict==='evidence'};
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
if(typeof module!=='undefined')module.exports={Q,HELP,next,assess,registry,totals,currencyOf,screeningPath,screeningGroups,pruneScreenAnswers,serviceFit,questionFor};
if(typeof document!=='undefined'){
const by=id=>document.getElementById(id);
const make=(t,txt,cls)=>{let n=document.createElement(t);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const anchor=(label,url)=>{let a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const money=(v,c)=>new Intl.NumberFormat(c==='AUD'?'en-AU':'en-NZ',{style:'currency',currency:c,currencyDisplay:'code'}).format(v);
let answers={},history=['country'],pos=0,rows=[];
const form=by('screenForm'), result=by('screenResult');
const validation=make('p','','screen-validation');validation.id='screenValidation';validation.setAttribute('role','alert');by('screenQuestion').after(validation);
form.addEventListener('invalid',e=>{if(validation.textContent)return;const question=e.target.closest('fieldset')?.querySelector('legend')?.textContent;validation.textContent=question?'Please choose an answer: '+question+' If you are unsure, choose Not sure when available.':'Please answer the highlighted question.'},true);
form.addEventListener('change',()=>{validation.textContent=''});
const embedded=new URLSearchParams(location.search).get('embed')==='1';
if(embedded)document.documentElement.classList.add('assessment-embedded');
function show(){
 const path=screeningPath(answers);pos=Math.min(pos,path.length-1);const k=path[pos],q=questionFor(k,answers),group=screeningGroups(answers).find(g=>g.keys.includes(k)),box=by('screenQuestion');
 validation.textContent='';const total=answers.parent?path.length:null;
 by('screenStep').textContent='Question '+(pos+1)+(total?' of '+total:'');by('screenProgress').style.width=Math.max(5,Math.round((pos+1)/path.length*100))+'%';by('screenProgress').parentElement.setAttribute('aria-label','Question '+(pos+1)+(total?' of '+total:''));
 const phase=by('screenPhase');if(phase)phase.textContent=group?.title||'Eligibility assessment';
 const fieldset=make('fieldset',undefined,'single-question');const legend=make('legend');const title=make('h2',q[0],'question-title');title.tabIndex=-1;legend.append(title);fieldset.append(legend);
 const help=HELP[k];if(help){const hint=make('p',help.hint,'screen-hint');hint.id='screen-hint-'+k;fieldset.append(hint);fieldset.setAttribute('aria-describedby',hint.id);
  if(help.conditions){const list=make('ul',undefined,'screen-conditions');list.id='screen-conditions-'+k;help.conditions.forEach(item=>list.append(make('li',item)));fieldset.append(list);fieldset.setAttribute('aria-describedby',hint.id+' '+list.id)}
 }
 const visual=make('figure',undefined,'question-visual');visual.setAttribute('aria-hidden','true');const visualAPI=window.ANZQuestionVisuals;
 const updateVisual=(selection)=>visualAPI?.render(visual,visualAPI.visualFor(k,answers,selection));
 const multi=k==='circumstances',opts=make('div',undefined,'options single-options');if(multi)opts.setAttribute('aria-label','Select all that apply');
 q[1].forEach(([v,label])=>{let l=make('label',undefined,'option'),i=make('input');i.type=multi?'checkbox':'radio';i.name=k;i.value=v;i.required=!multi;i.checked=multi?(answers[k]||[]).includes(v):answers[k]===v;const t=make('span',label,'option-label');l.append(i,t);opts.append(l);if(!multi)i.addEventListener('change',()=>{if(i.checked)updateVisual(v)});
  if(multi)i.addEventListener('change',()=>{if(!i.checked)return;for(const item of opts.querySelectorAll('input'))if(item!==i&&(v==='none'||v==='private'||['none','private'].includes(item.value)))item.checked=false})
 });fieldset.append(opts);
 if(help){const detail=make('details',undefined,'screen-help');const summary=make('summary');const icon=make('span','i','screen-help-icon');icon.setAttribute('aria-hidden','true');summary.append(icon,make('span','Examples and explanation'),make('span','⌄','screen-help-chevron'));summary.lastChild.setAttribute('aria-hidden','true');detail.append(summary);const body=make('div',undefined,'screen-help-body');help.examples.forEach(t=>body.append(make('p',t)));if(help.source)body.append(anchor(help.source[0],help.source[1]));detail.append(body);fieldset.append(detail)}
 if(visualAPI){const layout=make('div',undefined,'visual-question-layout');layout.append(fieldset,visual);box.replaceChildren(layout);updateVisual()}else box.replaceChildren(fieldset);by('screenBack').disabled=pos===0;by('screenNext').textContent=pos===path.length-1?'View my results →':'Continue →';
}
function internalLink(label,href,cls){let link=make('a',label,cls);link.href=href;if(embedded){link.target='_blank';link.rel='noopener noreferrer'}return link}
const screenLayout=form.closest('.assessment-grid');
function setComplete(on){screenLayout?.classList.toggle('is-complete',on);form.hidden=on;result.hidden=!on}
function complete(){
 const a=assess(answers);const servicePlans=window.ANZServicePlans;const presentation=servicePlans?.resultPresentation(a);setComplete(true);by('screenStep').textContent='Assessment complete';by('screenProgress').style.width='100%';by('screenProgress').parentElement.setAttribute('aria-label','Screening complete');
 const badge=a.verdict==='promising'?'PROMISING PATHWAY':a.verdict==='evidence'?'PROMISING · EVIDENCE NEEDED':a.verdict==='barrier'?'STANDARD ROUTE UNLIKELY':a.verdict==='alternative'?'ALTERNATIVE PATHWAY':'FURTHER CHECKS NEEDED';
 const summary=make('header',undefined,'result-summary');summary.dataset.status=a.status;
 const info=make('div',undefined,'result-summary-copy');info.append(make('span',badge,'result-badge '+a.status),make('h2',a.title,'result-title'),make('p',a.explanation));summary.append(info);
 const outlook=make('div',undefined,'result-outlook');const jump=make('button','See how we can help →','button');jump.type='button';jump.onclick=()=>{const target=result.querySelector('.result-options');target?.scrollIntoView({block:'start',behavior:'instant'});};outlook.append(make('span','Your next step','result-outlook-label'),jump,make('small','Free DIY · A$150 Guided Application · A$500 Complete Application (proposed).'),make('small','Not a government decision or approval prediction.'));summary.append(outlook);result.replaceChildren(summary);
 const reasonSection=make('section',undefined,'result-section');reasonSection.append(make('h3','Why you received this result','result-section-title'));
 const groups=[['barrier','Potential barriers','!'],['alternative','Other relevant routes','↗'],['check','What still needs checking','?'],['support','What supports your case','✓']];
 const grid=make('div',undefined,'result-reasons');
 for(const [state,label,mark] of groups){
  const items=a.reasons.filter(r=>r.state===state);if(!items.length)continue;
  const block=make('section',undefined,'result-reason-block');block.dataset.state=state;const head=make('div',undefined,'result-reason-heading');const icon=make('span',mark,'result-symbol');icon.setAttribute('aria-hidden','true');head.append(icon,make('h4',label));block.append(head);
  for(const item of items){const row=make('div',undefined,'result-reason');row.append(make('strong',item.label),make('p',item.text));if(item.href){row.append(item.href.startsWith('https:')?anchor(item.action,item.href):internalLink(item.action+' →',item.href))}block.append(row)}
  grid.append(block);
 }
 reasonSection.append(grid);result.append(reasonSection);
 const service=make('aside',undefined,'result-service');service.append(make('h3','Your preparation plan'));
 service.append(make('p',a.service.scope==='individual'?'Your migration history or residence is outside our usual direct Australia/New Zealand preparation scope. A separate assessment may be appropriate; this is not a citizenship refusal.':'Our standard service focuses on Australian and New Zealand families with straightforward migration histories.'));
 if(a.service.familyReview)service.append(make('p','Adoption, uncertain parentage or another private family circumstance may require individual guidance. Do not assume that the family relationship is disqualifying.'));
 if(a.service.deceased)service.append(make('p','A deceased parent or ancestor may mean you need to request their records or provide relevant death certificates.'));
 if(a.service.names||a.service.missing)service.append(make('p','Collect historical records and any relevant evidence of name changes before paying for translations.'));
 result.append(service);

 if(a.readiness.length){const warning=make('aside',undefined,'result-readiness');warning.append(make('h3','Appointment readiness (separate from eligibility)'));a.readiness.forEach(x=>warning.append(make('p',x)));warning.append(internalLink('Check consular rules →','avoid-citizenship-mistakes.html'));result.append(warning)}
 const nextSection=make('section',undefined,'result-section');nextSection.append(make('h3','What to do next','result-section-title'));const next=make('ol',undefined,'result-next');
 a.nextSteps.forEach((item,index)=>{const row=make('li');row.append(make('span',String(index+1),'result-step-number'));const copy=make('div');copy.append(make('strong',item.title),make('p',item.text),internalLink(item.label+' →',item.href));row.append(copy);next.append(row)});nextSection.append(next);result.append(nextSection);
 const goChecklist=()=>{if(embedded){window.open('document-checklist.html#collection','_blank','noopener');return}let route=a.route==='citizen'?'uncertain':a.route==='descent'?(a.canPrepare?'descent':'uncertain'):a.route,depth={self:0,parent:1,grandparent:2,great:3}[answers.relationship]??null;try{const categories={country:answers.country,route,depth,marriage:answers.married||'unknown',screened:true};sessionStorage.setItem('croatia-au-nz-collection-handoff',JSON.stringify(categories));sessionStorage.setItem('croatia-au-nz-prep-handoff',JSON.stringify({...categories,licenceMatch:answers.licenceMatch,proofConfirmed:answers.proofConfirmed}))}catch{}location.href='document-checklist.html#collection'};
 const options=make('section',undefined,'result-section result-options service-result');options.id='service-options';options.append(make('h3',presentation?.heading||'Let us help you explore your options','result-section-title'),make('p',presentation?.intro||'Compare free preparation tools with our proposed paid packages.','service-intro'));
 const tiers=make('div',undefined,'result-tier-grid');
 const card=(name,price,body,cta,href,featured=false,features=[])=>{const node=make('article',undefined,'result-tier'+(featured?' featured':''));node.append(make('h4',name),make('div',price,'result-price'),make('p',body));if(features.length){const list=make('ul',undefined,'service-feature-list');features.forEach(text=>list.append(make('li',text)));node.append(list)}let action;if(href){action=internalLink(cta,href,'button '+(featured?'':'ghost'));action.addEventListener('click',()=>{try{sessionStorage.removeItem('anz-guided-planning');const depth={parent:1,grandparent:2,great:3}[answers.relationship]??null;if(!embedded&&a.canPrepare&&a.route==='descent'&&a.service?.scope==='standard'&&!a.service?.familyReview&&['au','nz'].includes(answers.country)&&depth!==null)sessionStorage.setItem('anz-guided-planning',JSON.stringify({country:answers.country,depth,marriage:['yes','no'].includes(answers.married)?answers.married:'unknown'}))}catch{}})}else{action=make('button',cta,'button ghost');action.type='button';action.onclick=goChecklist}node.append(action);tiers.append(node)};
 card('Do it yourself','Free','Prepare independently at your own pace.','Build my free checklist',null,false,['Personalised checklist','Document scanning and tracking','Official guides and booking links']);
 const audit=servicePlans?.plans.audit,full=servicePlans?.plans.complete;
 const confirmFirst=presentation?.mode==='confirm'||presentation?.mode==='review';
 card('Guided Application','A$150',audit?.ideal||'Follow a personalised digital preparation journey.',confirmFirst?'Explore guided preparation':'Explore Guided Application →',servicePlans?.orderLink('guided')||'services.html#document-audit',!confirmFirst,['Personalised tasks and appointment planner','Automated document checks and guidance','All guided drafts and PDF downloads']);
 card('Complete Application','A$500',full?.ideal||'I want a final human review.',confirmFirst?'Explore complete preparation':'Explore Complete Application →',servicePlans?.orderLink('complete')||'services.html#complete-preparation',false,['Everything in Guided Application','Human review of your assembled documents','Personalised discrepancy and correction feedback','Final administrative preparation review']);
 options.append(tiers,make('p',presentation?.note||'Confirm your pathway and service scope before buying preparation.','result-fine'),make('p','Proposed AUD prices per adult application. No real payments are being accepted yet. Government fees and third-party document costs are separate.','result-fine'));
 if(confirmFirst)options.append(internalLink('Find official citizenship and consular guidance →','pathways.html','service-secondary-link'));
 result.insertBefore(options,nextSection);
 const controls=make('div',undefined,'result-controls');const plan=make('button','Open document budget','button ghost');plan.type='button';plan.onclick=()=>{if(answers.country==='nz')by('defaultIssuer').value='NZ';else if(answers.country==='au'&&by('defaultIssuer').value==='NZ')by('defaultIssuer').value='WA';populate();location.hash='cost-planner';by('cost-planner').scrollIntoView({behavior:'instant'})};
 const edit=make('button','Edit answers','button ghost');edit.type='button';edit.onclick=()=>{setComplete(false);pos=0;show();by('screenQuestion').querySelector('h2').focus()};
 const restart=make('button','Start again','button ghost');restart.type='button';restart.onclick=()=>{answers={};history=['country'];pos=0;setComplete(false);show();by('screenQuestion').querySelector('h2').focus()};
 if(a.canPrepare&&!embedded)controls.append(plan);controls.append(edit,restart);result.append(controls);
 let review=make('details',undefined,'answer-review');review.append(make('summary','Review the answers used for this assessment'));for(const k of history){if(k==='review'||k==='circumstances')continue;let q=Q[k];if(answers[k]){let row=make('div',undefined,'answer-review-row');row.append(make('strong',q[0]),make('span',q[1].find(x=>x[0]===answers[k])?.[1]||'Not answered'));review.append(row)}}result.append(review);
 const legal=make('p','This assessment is based on unverified answers. Only Croatia’s competent authorities decide citizenship. No screening answer is sent to us. Clicking the checklist transfers limited preparation categories, not your legal-review answer, to the browser session.','result-fine');result.append(legal,anchor('Read the official Article 11 amendment',SOURCE.law),make('span',' · '),anchor('Croatian Ministry of the Interior citizenship information',SOURCE.mup));
 result.querySelectorAll('a[href="document-checklist.html"]').forEach(link=>{link.href='document-checklist.html#collection';if(!embedded)link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();goChecklist()})});
 result.focus();result.scrollIntoView({block:'start',behavior:'instant'});
}
form.addEventListener('submit',e=>{e.preventDefault();const k=screeningPath(answers)[pos];if(!k)return;const data=new FormData(form),v=k==='circumstances'?data.getAll(k):data.get(k);if(!v||(Array.isArray(v)&&!v.length)){validation.textContent='Choose an answer to continue. You can select the private or unsure option where available.';return}answers[k]=v;answers=pruneScreenAnswers(answers);history=screeningPath(answers);if(pos===history.length-1){complete();return}pos++;show();by('screenQuestion').querySelector('h2').focus({preventScroll:true});form.scrollIntoView({block:'nearest',behavior:'instant'})});by('screenBack').onclick=()=>{if(pos>0){pos--;show();by('screenQuestion').querySelector('h2').focus({preventScroll:true})}};
if(embedded){const publishSize=()=>parent.postMessage({type:'anz-screen-size',height:Math.ceil(document.querySelector('#screening').getBoundingClientRect().height+8)},location.origin);new ResizeObserver(publishSize).observe(by('screening'));window.addEventListener('load',publishSize)}
function rowData(name,issuer,price=null,apostille=null,qty=1){const nz=currencyOf(issuer)==='NZD';return {name,issuer,price:price??registry[issuer].price,apostille:apostille??(issuer.startsWith('CUSTOM')?0:nz?37:109),translate:0,qty,service:name==='Optional Guided Application (proposed service)'?'audit':name==='Optional Complete Application (proposed service)'?'complete':''}}
function populate(){let issuer=by('defaultIssuer').value;let count={self:1,parent:2,grandparent:3,great:4,earlier:5,unknown:2}[answers.relationship]||2;rows=[rowData('Applicant birth certificate',issuer)];for(let i=1;i<count;i++){let label=['','Parent birth certificate','Grandparent birth certificate','Great-grandparent birth certificate','Earlier ancestor birth certificate'][i];let knownEmigrant=i===count-1&&['parent','grandparent','great'].includes(answers.relationship);rows.push(knownEmigrant?rowData(label+' (emigrant; confirm issuing country)',issuer==='NZ'?'CUSTOM_NZ':'CUSTOM_AU',0,0):rowData(label,issuer));if(i<count-1||!knownEmigrant)rows.push(rowData(label.replace('birth certificate','marriage / name-change record (if needed; enter actual fee)'),issuer,issuer==='NZ'?35:0,0,0))};if(answers.married==='yes')rows.push(rowData('Marriage / name-change certificate (enter actual fee)',issuer,issuer==='NZ'?35:0));rows.push(rowData('Applicant criminal record / police certificate',issuer,issuer==='NZ'?0:56));rows.push(rowData('Croatian consular fee (confirm amount)',issuer==='NZ'?'CUSTOM_NZ':'CUSTOM_AU',0,0));for(const name of ['Additional-country police check (confirm fee)', 'Croatian record retrieval / courier', 'Certified translation quote (if separate)', 'Postage / travel to appointment', 'Citizenship certificate / passport fee (confirm amount)'])rows.push(rowData(name,issuer==='NZ'?'CUSTOM_NZ':'CUSTOM_AU',0,0,0));rows.push(rowData('NZ courier (within NZ, if needed; NZ$7)','CUSTOM_NZ',7,0,0));rows.push(rowData('NZ courier (to Australia, if needed; NZ$26)','CUSTOM_NZ',26,0,0));rows.push(rowData('Optional Guided Application (proposed service)','CUSTOM_AU',150,0,0));rows.push(rowData('Optional Complete Application (proposed service)','CUSTOM_AU',500,0,0));renderCosts()}
function renderCosts(){
 let list=by('costList');list.replaceChildren();rows.forEach((r,index)=>{
 let item=make('article',undefined,'budget-row'),title=make('label','Document / cost item','field'),name=make('input');name.value=r.name;name.maxLength=100;name.oninput=()=>r.name=name.value;title.append(name);let fields=make('div',undefined,'budget-fields');
 let iss=make('label','Issued / priced in','field'),sel=make('select');Object.entries(registry).forEach(([key,v])=>{let o=make('option',v.name);o.value=key;sel.append(o)});sel.value=r.issuer;sel.onchange=()=>{r.issuer=sel.value;r.price=registry[r.issuer].price;r.apostille=r.issuer.startsWith('CUSTOM')?0:currencyOf(r.issuer)==='NZD'?37:109;if(r.name.includes('police certificate'))r.price=currencyOf(r.issuer)==='NZD'?0:56;r.translate=0;renderCosts()};iss.append(sel);fields.append(iss);
 for(const [label,key] of [['Qty','qty'],['Document fee','price'],['Apostille','apostille'],['Translation / quote','translate']]){let l=make('label',label,'field'),i=make('input');i.type='number';i.min='0';i.max=key==='qty'?'50':'100000';i.step=key==='qty'?'1':'0.01';i.value=r[key];i.oninput=()=>{r[key]=key==='qty'?Math.min(r.service?1:50,Math.floor(num(i.value))):num(i.value);if(key==='qty'&&r.service&&r.qty>0){const other=rows.find(x=>x.service&&x.service!==r.service&&x.qty>0);if(other){other.qty=0;renderCosts();by('budgetDashboardStatus').textContent='Only one optional service is included. Your previous service choice was removed.';return}}updateTotal()};l.append(i);fields.append(l)}
 let bottom=make('div',undefined,'budget-bottom');let source=registry[r.issuer].url;if(r.name.includes('police certificate'))source=currencyOf(r.issuer)==='NZD'?SOURCE.nzPolice:SOURCE.auPolice;if(r.name.includes('consular fee'))source=SOURCE.au;if(source)bottom.append(anchor('Official document fee ↗',source));if(r.apostille>0&&!r.issuer.startsWith('CUSTOM'))bottom.append(anchor('Official apostille fee ↗',currencyOf(r.issuer)==='NZD'?SOURCE.nzApostille:SOURCE.auApostille));let remove=make('button','Remove','mini-btn');remove.onclick=()=>{rows.splice(index,1);renderCosts()};bottom.append(remove);item.append(title,fields,bottom);list.append(item)
 });updateTotal()
}
function updateTotal(){let {total,count}=totals(rows);by('budgetTotal').replaceChildren();for(let c of ['AUD','NZD'])if(count[c]||total[c])by('budgetTotal').append(make('div',money(total[c],c)+' · '+count[c]+' item(s)'));if(!rows.length)by('budgetTotal').textContent='No items yet.'}
by('addCost').onclick=()=>{let issuer=by('defaultIssuer').value;rows.push(rowData('Additional document / cost',issuer));renderCosts();window.AdriaticGuided?.costList?.last()};
by('defaultIssuer').onchange=()=>{by('budgetDashboardStatus').textContent='New items will use this location. Existing rows keep their issuing locations. Use Reset suggested list to rebuild the budget.';if(rows.length===0)populate()};
by('resetBudget').onclick=()=>{if(confirm('Replace this budget with suggested items? Your edited fees and custom items will be lost.'))populate()};
by('saveBudgetDashboard').onclick=()=>{let {total}=totals(rows);try{sessionStorage.setItem('croatia-au-nz-budget-totals',JSON.stringify(total));location.href='journey.html#budget'}catch{by('budgetDashboardStatus').textContent='Browser storage unavailable. Enter the total manually in the dashboard.'}};
by('downloadBudget').onclick=async()=>{const button=by('downloadBudget'),original=button.textContent;button.disabled=true;button.textContent='Preparing budget PDF…';by('budgetDashboardStatus').textContent='';try{
 const {renderReport,loadReportAssets}=await import('./portal/pdf-report.mjs?v=customer1');
 const {total}=totals(rows),sections=['AUD','NZD'].filter(c=>rows.some(r=>currencyOf(r.issuer)===c&&num(r.qty)>0)).map(c=>({title:c==='AUD'?'Australian dollar costs':'New Zealand dollar costs',subtitle:'Estimated total: '+money(total[c],c),items:rows.filter(r=>currencyOf(r.issuer)===c&&num(r.qty)>0).map(r=>({label:r.name,value:money((num(r.price)+num(r.apostille)+num(r.translate))*num(r.qty),c),status:'Estimated',detail:num(r.qty)+' × ('+money(num(r.price),c)+' document fee + '+money(num(r.apostille),c)+' apostille + '+money(num(r.translate),c)+' translation)'}))}));
 sections.push({title:'Confirm before paying',subtitle:'Budget is an estimate, not an invoice.',items:[{label:'Government fees',value:'Confirm current document, consular, passport and apostille charges before paying.'},{label:'Excluded or unpriced items',value:'Check translations, postage, travel, Croatian records and additional police checks. Government charges and third-party expenses are separate from optional assistance.'},{label:'Currencies',value:'AUD and NZD totals are not combined or converted.'}]});
 const model={kind:'journey',title:'Citizenship preparation budget',country:'Australia and New Zealand',reference:'LOCAL-ESTIMATE',applicant:'Preparation estimate',today:new Date().toISOString().slice(0,10),sections};
 const pdf=renderReport(model,await loadReportAssets());if(pdf.unsupported.length)throw Error('Some characters in your item names cannot be printed. Edit them and retry.');
 const u=URL.createObjectURL(new Blob([pdf.bytes],{type:'application/pdf'})),a=make('a');a.href=u;a.download='citizenship-document-budget.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);by('budgetDashboardStatus').textContent='Budget PDF prepared. If the download does not start, check your browser downloads.';
 }catch(e){by('budgetDashboardStatus').textContent='Could not prepare a PDF: '+e.message+' Your budget is still here; try again or print this page.'}finally{button.disabled=false;button.textContent=original}};

show();populate();
}
