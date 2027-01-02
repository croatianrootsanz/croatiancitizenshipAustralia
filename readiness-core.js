/* Educational preparation rules. Only fixed-choice planning data is persisted by the new dashboard. */
(function(root){
'use strict';
const sources={
 citizenship:'https://mvep.gov.hr/applying-for-croatian-citizenship/180429',
 mission:'https://mvep.gov.hr/consular-information-145927/consular-section-of-the-embassy/180422',
 nzDays:'https://mvep.gov.hr/consular-information-145927/consular-days-in-new-zealand/248345',
 croRecords:'https://mvep.gov.hr/ordering-documents-from-croatian-registry-offices/180428',
 legalisation:'https://mvep.gov.hr/consular-information-145927/notarial-support-and-authentication-of-documents/180423',
 auApostille:'https://www.smartraveller.gov.au/our-role/notarial-services',
 nzApostille:'https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/use-your-nz-documents-overseas/',
 nzBirth:'https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/order-a-birth-certificate/',
 nzBDM:'https://bdmhistoricalrecords.dia.govt.nz/',
 nzCorrection:'https://www.legislation.govt.nz/act/public/2021/57/en/latest/sections/DLM7273502/DLM7273780',
 nzArchive:'https://www.archives.govt.nz/find-a-record/immigration-records',
 nzOIA:'https://www.mbie.govt.nz/about/open-government-and-official-information/make-a-request-for-official-information',
 auArchive:'https://www.naa.gov.au/explore-collection/immigration-and-citizenship',
 auPolice:'https://www.afp.gov.au/our-services/national-police-checks',
 nzPolice:'https://www.justice.govt.nz/criminal-records/get-your-own/',
 ukPolice:'https://www.acro.police.uk/s/acro-services/police-certificates',
 ukException:'https://www.acro.police.uk/s/acro-services/police-certificates/embassiesandhighcomissions'
};
const regions={WA:'Western Australia',VIC:'Victoria',SA:'South Australia',TAS:'Tasmania',NSW:'New South Wales',ACTB:'NSW near ACT (verify boundary)',QLD:'Queensland',NT:'Northern Territory',ACT:'Australian Capital Territory',NZ:'New Zealand',OTHER:'Other country'};
const offices={WA:'Perth',VIC:'Melbourne',SA:'Melbourne',TAS:'Melbourne',NSW:'Sydney',QLD:'Sydney',NT:'Sydney',ACT:'Canberra',ACTB:'Canberra',NZ:'Canberra / visiting NZ consular days'};
const countries={AU:'Australia',NZ:'New Zealand',UK:'United Kingdom',HR:'Croatia',OTHER:'Another country'};
const policeLinks={AU:sources.auPolice,NZ:sources.nzPolice,UK:sources.ukPolice,HR:sources.citizenship,OTHER:sources.citizenship};
const only=(v,allowed,def='')=>allowed.includes(v)?v:def;
const dateOK=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;let d=new Date(v+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v};
function monthShift(date,n){if(!dateOK(date))return '';let d=new Date(date+'T12:00:00Z'),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));return d.toISOString().slice(0,10)}
function dayShift(date,n){if(!dateOK(date))return '';let d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const daysBetween=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/86400000);
function appointmentPlan(date,lead=42,now=today()){
 if(!dateOK(date))return {status:'unknown',message:'Enter a planned appointment before ordering time-sensitive records.'};
 if(date<now)return {status:'past',message:'This appointment date has passed. Confirm a new date.'};
 lead=Math.min(180,Math.max(7,Number(lead)||42));
 const order=dayShift(date,-lead),earliest=monthShift(date,-6);
 return {status:order<=earliest?'conflict':order<now?'urgent':'planned',order,earliest,days:daysBetween(now,date),message:order<=earliest?'The chosen preparation lead overlaps the six-month validity window. Confirm a workable sequence before ordering.':order<now?'Your illustrative order target has passed. Confirm delivery, legalisation and translation times immediately.':'Indicative target only. Confirm appointment, issuance, delivery, legalisation and translation times before spending.'};
}
function dateReview(issue,appointment,now=today()){
 if(!issue)return {status:'missing',message:'Date not recorded; confirm applicable freshness rule.'};
 if(!dateOK(issue)||issue>now)return {status:'invalid',message:'Check the issue date; it is invalid or in the future.'};
 const expiry=monthShift(issue,6),target=dateOK(appointment)&&appointment>=now?appointment:now;
 if(expiry<=target)return {status:'attention',expiry,message:'Six-month threshold '+expiry+' is at or before '+(target===appointment?'your planned appointment':'today')+'. Confirm renewal requirements.'};
 if(daysBetween(target,expiry)<=30)return {status:'near',expiry,message:'Six-month threshold '+expiry+' is within 30 days of '+(target===appointment?'your appointment':'today')+'. Confirm timing and allow for rescheduling.'};
 return {status:'ok',expiry,message:'Six-month planning threshold: '+expiry+'. Before threshold at '+(target===appointment?'planned appointment':'today')+'; confirm the specific rule.'};
}
function jurisdiction(v){
 const region=v.region,licence=v.licenceRegion,office=offices[region]||'',issues=[];
 if(!office)issues.push('Select current residence and confirm the competent mission.');
 if(region&&licence&&regions[licence]&&licence!==region&&region!=='NZ'&&region!=='OTHER'&&!(region==='ACTB'&&licence==='NSW'))issues.push('Your licence was issued outside your current state or territory. Confirm acceptable current-residence evidence before attending.');
 if(v.licenceMatch==='no'&&!issues.some(x=>x.includes('licence')))issues.push('Your licence jurisdiction differs from your current residence. A refused appointment can mean applying again and replacing documents.');
 if(v.addressMatch==='no')issues.push('Your identification does not show your current address. Ask which alternative evidence the mission accepts.');
 if(v.bookedOffice&&office&&v.bookedOffice!==office)issues.push('Your selected appointment office differs from the expected office for your residence. Confirm jurisdiction before attending.');
 if(v.proofConfirmed!=='yes')issues.push('Obtain confirmation from the consulate that your proof of residence is acceptable.');
 return {office,issues,confirmed:!!office&&!issues.length};
}
function policePlan(p){
 const map=new Map(),add=(c,r)=>{if(!countries[c])return;const item=map.get(c)||{code:c,name:countries[c],reasons:[],url:policeLinks[c]};if(!item.reasons.includes(r))item.reasons.push(r);map.set(c,item)};
 for(let c of p.citizenships||[])add(c,'citizenship');add(p.birthCountry,'birth');add(p.permanentCountry,'permanent residence');for(let c of p.otherResidences||[])add(c,'additional residence to confirm');
 return [...map.values()];
}
const journeySections=['profile','consulate','personal-plan','police-plan','ancestry','checklist','letter','budget','timeline','requests','readiness','export'];
function defaults(){return {resumeSection:'',reference:'',licenceRegion:'',licenceMatch:'',addressMatch:'',bookedOffice:'',proofConfirmed:'',appointmentDate:'',leadDays:42,birthCountry:'',citizenships:[],permanentCountry:'',otherResidences:[],emigrantRegion:'',emigrationEra:'',priorApplication:'',nameChanges:'',evidenceStatus:'',service:'free'}}
function sanitizeSettings(p={}){
 const d=defaults(),countryKeys=Object.keys(countries),regKeys=[...Object.keys(regions),'none'];
 d.resumeSection=only(p.resumeSection,journeySections);
 for(const [k,list] of Object.entries({licenceRegion:regKeys,licenceMatch:['yes','no','none','unknown'],addressMatch:['yes','no','unknown'],bookedOffice:Object.values(offices),proofConfirmed:['yes','no','unknown'],birthCountry:countryKeys,permanentCountry:countryKeys,emigrantRegion:['croatia','former','unknown','other'],emigrationEra:['before','after','unknown'],priorApplication:['yes','no','unknown'],nameChanges:['yes','no','unknown'],evidenceStatus:['some','complete','missing','unknown'],service:['free','audit','complete']}))d[k]=only(p[k],list,d[k]);
 for(const k of ['citizenships','otherResidences'])d[k]=Array.isArray(p[k])?[...new Set(p[k].filter(c=>countryKeys.includes(c)))]:[];
 d.reference=typeof p.reference==='string'&&/^AR-[A-Z0-9]{12}$/.test(p.reference)?p.reference:'';
 d.appointmentDate=dateOK(p.appointmentDate)?p.appointmentDate:'';d.leadDays=Math.min(180,Math.max(7,Math.round(Number(p.leadDays)||42)));return d;
}
function reference(){let bytes=new Uint8Array(6);crypto.getRandomValues(bytes);return 'AR-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()}
function minimalState(s){
 // Explicit allowlist. Exclude all user-entered names, addresses, historical notes, custom document labels and document files.
 const plan=sanitizeSettings(s.plan),docs={};
 for(const [k,v] of Object.entries(s.docs||{}))if(/^(passport|birth|marriage|bio|form|ancestor|emigration|tree|spouse|parentcit|ethnic|childbirth|consent|apostille|translation|address|appointment|casecheck|police|correction|death|police-[A-Z]+|[bm]\d+)$/.test(k)&&v&&['missing','ordered','ready','na'].includes(v.status)){
 docs[k]={status:v.status,date:dateOK(v.date)?v.date:'',apostilleDate:dateOK(v.apostilleDate)?v.apostilleDate:'',issuer:only(v.issuer,['WA','VIC','SA','TAS','NSW','QLD','ACT','NT','NZ','HR','OTHER'])}}
 return {country:only(s.country,['au','nz','other'],'au'),route:only(s.route,['descent','origin','spouse','ethnic','uncertain'],'uncertain'),depth:Math.max(0,Math.min(39,Math.floor(Number(s.depth)||0))),marriage:only(s.marriage,['yes','no','unknown'],'unknown'),children:only(s.children,['yes','no'],'no'),docs,extra:[],tree:(s.tree||[]).slice(0,40).map(x=>({label:'',place:'',year:'',emigration:'',birth:!!x.birth,marriage:!!x.marriage,emigrant:!!x.emigrant})),budgetAUD:Math.max(0,Math.min(1000000,Number(s.budgetAUD)||0)),budgetNZD:Math.max(0,Math.min(1000000,Number(s.budgetNZD)||0)),spentAUD:Math.max(0,Math.min(1000000,Number(s.spentAUD)||0)),spentNZD:Math.max(0,Math.min(1000000,Number(s.spentNZD)||0)),submittedDate:dateOK(s.submittedDate)?s.submittedDate:'',stages:(s.stages||[]).filter(x=>Number.isInteger(x)&&x>=0&&x<=8),region:only(s.region,Object.keys(regions)),plan};
}
const api={sources,regions,offices,countries,policeLinks,journeySections,dateOK,monthShift,dayShift,dateReview,appointmentPlan,jurisdiction,policePlan,defaults,sanitizeSettings,minimalState,reference,today};
if(typeof module!=='undefined')module.exports=api;else root.AdriaticReadiness=api;
})(typeof window!=='undefined'?window:globalThis);
