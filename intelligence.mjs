// Human-confirmed bilingual extraction. Deterministic labels, not identity verification.
const clean=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ');
export const fold=s=>clean(s).toLocaleLowerCase('en').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d');
const phrase=s=>fold(s).replace(/’/g,"'").replace(/[.,:;–—()]/g,' ').replace(/\s+/g,' ').trim();
const fieldDefs={
 name:['full name','name','name of child','child name','child full name','name of person','ime i prezime','ime i prezime djeteta','ime i prezime osobe'],
 given:['given names','given name','first names','first name','forenames','ime','osobno ime'],
 surname:['surname','last name','family name','prezime'],
 maiden:['maiden name','birth surname','surname at birth','rođeno prezime','djevojačko prezime'],
 date:['date of birth','birth date','dob','datum rođenja','nadnevak rođenja'],
 place:['place of birth','birth place','birthplace','mjesto rođenja','mjesto i država rođenja'],
 motherName:['mother name','mother full name','mother’s full name',"mother's full name",'name of mother','mother’s name',"mother's name",'ime i prezime majke','majka'],
 motherGiven:['mother given names','mother first name','mother forenames','mother given name','ime majke'],
 motherSurname:['mother surname','mother family name','mother maiden surname','prezime majke'],
 motherDate:['mother date of birth','mother birth date','mother’s date of birth',"mother's date of birth",'datum rođenja majke'],
 motherPlace:['mother place of birth','mother birthplace','mother’s place of birth',"mother's place of birth",'mjesto rođenja majke'],
 fatherName:['father name','father full name','father’s full name',"father's full name",'name of father','father’s name',"father's name",'ime i prezime oca','otac'],
 fatherGiven:['father given names','father first name','father forenames','father given name','ime oca'],
 fatherSurname:['father surname','father family name','prezime oca'],
 fatherDate:['father date of birth','father birth date',"father's date of birth",'father’s date of birth','datum rođenja oca'],
 fatherPlace:['father place of birth','father birthplace',"father's place of birth",'father’s place of birth','mjesto rođenja oca'],
 parentName:['parent full name','parent name','name of parent','ime i prezime roditelja'],
 parentDate:['parent date of birth','parent birth date','datum rođenja roditelja'],
 parentPlace:['parent place of birth','parent birth place','mjesto rođenja roditelja'],
 spouse:['spouse full name','spouse name','name of spouse','ime i prezime bračnog druga','ime i prezime supružnika'],
 deathDate:['date of death','death date','datum smrti'],
 marriageDate:['date of marriage','marriage date','datum sklapanja braka','datum vjenčanja'],
 previousName:['previous name','former name','old name','prijašnje ime','prethodno ime'],
 newName:['new name','changed name','novo ime'],
 issue:['date of issue','issue date','issued on','date issued','datum izdavanja','izdano dana','izdan dana'],
 authority:['issuing authority','registrar','registry','issued by','izdavatelj','nadležno tijelo','matični ured'],
 apostille:['apostille date','date of apostille','datum apostille','datum apostila'],
 country:['country of issue','issuing country','država izdavanja']
};
const catalog=Object.entries(fieldDefs).flatMap(([key,names])=>names.map(n=>({key,label:phrase(n)}))).sort((a,b)=>b.label.length-a.label.length);
const typePatterns=[['apostille',/\bapostille\b|\bapostila\b/],['translation',/certified translation|ovjereni prijevod|sudski tumac/],['name-change',/change of name|name change|promjena imena|promjena osobnog imena/],['marriage',/marriage certificate|certificate of marriage|vjencani list|izvadak iz matice vjencanih|vjen canon/],['birth',/birth certificate|certificate of birth|rodni list|izvadak iz matice rodenih|matica rodenih/],['death',/death certificate|certificate of death|smrtni list|izvadak iz matice umrlih/],['citizenship',/domovnica|citizenship certificate|certificate of citizenship|potvrda o drzavljanstvu/],['passport',/\bpassport\b|\bputovnica\b/],['migration',/naturalisation|naturalization|immigration|passenger arrival|iseljen|useljavanje/]];
export const fieldLabels={name:'Full name as written',given:'Given names',surname:'Surname',maiden:'Birth / maiden surname',date:'Birth date',place:'Birthplace',motherName:'Mother’s full name',motherGiven:'Mother’s given names',motherSurname:'Mother’s surname',motherDate:'Mother’s birth date',motherPlace:'Mother’s birthplace',fatherName:'Father’s full name',fatherGiven:'Father’s given names',fatherSurname:'Father’s surname',fatherDate:'Father’s birth date',fatherPlace:'Father’s birthplace',parentName:'Parent name (unspecified)',parentDate:'Parent birth date',parentPlace:'Parent birthplace',spouse:'Spouse name',marriageDate:'Marriage date',deathDate:'Death date',previousName:'Previous name',newName:'New name',issue:'Issue date',authority:'Issuing authority',apostille:'Apostille date',country:'Country of issue'};
export function classifyDocument(text){let t=phrase(text);let hits=typePatterns.filter(([,p])=>p.test(t)).map(([k])=>k);let countries=[];if(/\baustralia\b|\baustralija\b|new south wales|western australia|queensland|victoria registry|south australia|tasmania|northern territory/.test(t))countries.push('Australia');if(/new zealand|novi zeland|aotearoa/.test(t))countries.push('New Zealand');if(/republika hrvatska|republic of croatia|\bhrvatska\b/.test(t))countries.push('Croatia');if(/jugoslavija|yugoslavia/.test(t))countries.push('Historical Yugoslavia');return {type:hits.length===1?hits[0]:'unknown',typeHints:hits,country:countries.length===1?countries[0]:'Unconfirmed',countryHints:countries}}
const dateKeys=new Set(['date','motherDate','fatherDate','parentDate','marriageDate','deathDate','issue','apostille']);
const months={january:1,jan:1,sijecnja:1,february:2,feb:2,veljace:2,march:3,mar:3,ozujka:3,april:4,apr:4,travanj:4,travnja:4,may:5,svibnja:5,june:6,jun:6,lipnja:6,july:7,jul:7,srpnja:7,august:8,aug:8,kolovoza:8,september:9,sep:9,rujna:9,october:10,oct:10,listopada:10,november:11,nov:11,studenoga:11,december:12,dec:12,prosinca:12};
export function canonicalDate(value){let s=fold(value).replace(/\s+/g,' ').replace(/\.$/,'');let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);let y,mo,d;if(m){[,y,mo,d]=m.map(Number)}else{m=s.match(/^(\d{1,2})[.\/-]\s*(\d{1,2})[.\/-]\s*(\d{4})$/);if(m){d=+m[1];mo=+m[2];y=+m[3]}else{m=s.match(/^(\d{1,2})\.?\s+([a-z]+)\s+(\d{4})$/);if(!m||!months[m[2]])return null;d=+m[1];mo=months[m[2]];y=+m[3]}}if(y<1000||y>2200)return null;let dt=new Date(Date.UTC(y,mo-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()+1!==mo||dt.getUTCDate()!==d)return null;return [y,String(mo).padStart(2,'0'),String(d).padStart(2,'0')].join('-')}
export function extractDocument(input){const lines=Array.isArray(input)?input:String(input).split(/\r?\n/).map(text=>({text,page:1}));let results={};const add=(key,value,src)=>{value=clean(value);if(!value||value.length>180||catalog.some(c=>phrase(value)===c.label))return;let item={value,source:src.text,page:src.page||1,confidence:src.confidence==null?null:Math.round(src.confidence),box:src.box||null,confirmed:false,warning:dateKeys.has(key)&&!canonicalDate(value)?'Date format or value uncertain':''};let bucket=results[key]||(results[key]=[]);if(!bucket.some(x=>x.value===value))bucket.push(item)};
 let section='';for(let i=0;i<lines.length;i++){let line=lines[i],text=clean(line.text);if(!text)continue;let norm=phrase(text);if(/^(mother|majka|mother details|podaci o majci)$/.test(norm)){section='mother';continue}if(/^(father|otac|father details|podaci o ocu)$/.test(norm)){section='father';continue}if(/^(child|dijete|child details|podaci o djetetu|subject)$/.test(norm)){section='';continue}
 let match=catalog.find(c=>norm===c.label||norm.startsWith(c.label+' '));if(!match)continue;let key=match.key;
 if(section&&['name','given','surname','date','place'].includes(key)){key=section+({name:'Name',given:'Given',surname:'Surname',date:'Date',place:'Place'}[key]);}
 let sep=text.match(/^(.+?)\s*[:=]\s*(.+)$/);let val=sep&&phrase(sep[1])===match.label?sep[2]:'';
 if(!val&&norm!==match.label){let words=match.label.split(' ').length;val=text.split(/\s+/).slice(words).join(' ').replace(/^[:=\-–]\s*/,'');}
 if(!val&&norm===match.label&&lines[i+1]){let next=clean(lines[i+1].text);if(next&&!catalog.some(c=>phrase(next)===c.label||phrase(next).startsWith(c.label+' '))){add(key,next,{...lines[i+1],text:text+' → '+next});continue}}
 add(key,val,line)
 }
 const text=lines.map(l=>l.text).join('\n');return {classification:classifyDocument(text),fields:results,lines:lines.length}}
const groups=[['ivan','john','johann'],['jakov','james','jacob'],['josip','joseph'],['juraj','george'],['petar','peter'],['stjepan','stephen'],['nikola','nicholas'],['marija','mary'],['ana','anna','anne'],['katarina','catherine','katherine'],['margareta','margaret'],['antun','anthony','anton']];
const aliasMap=new Map(groups.flatMap((g,i)=>g.map(v=>[v,i])));
const split=s=>phrase(s).split(/\s+/).filter(Boolean);
const surnameFold=s=>fold(s).replace(/(?:ch|tch)$/,'c').replace(/[^a-z]/g,'');
function knownAlias(a,b){let x=split(a),y=split(b);if(x.length<2||y.length<2)return false;let xx=aliasMap.get(x[0]),yy=aliasMap.get(y[0]);return xx!==undefined&&xx===yy&&surnameFold(x.at(-1))===surnameFold(y.at(-1))}
export function compareEvidence(left,right,field){if(!clean(left)||!clean(right))return {state:'missing',message:'Not recorded on both records'};if(field==='Birth date'){let x=canonicalDate(left),y=canonicalDate(right);if(!x||!y)return {state:'review',message:'Date format or calendar value uncertain; inspect originals'};return x===y?{state:'match',message:'Same calendar date'}:{state:'review',message:'Conflicting birth dates'}}
 if(clean(left).toLowerCase()===clean(right).toLowerCase())return {state:'match',message:'Same written text'};if(fold(left)===fold(right))return {state:'review',message:'Possible diacritic difference; corroborate identity'};
 if(field==='Name'&&knownAlias(left,right))return {state:'review',message:'Possible anglicised given name and surname spelling; require documentary link'};
 if(field==='Name'&&surnameFold(left)===surnameFold(right))return {state:'review',message:'Possible surname transliteration; require corroboration'};
 return {state:'review',message:field==='Name'?'Name discrepancy: investigate maiden, married or changed names':'Locality discrepancy: inspect historical names or boundaries'}}
export function makeEvidenceChain(records){const allBirths=records.filter(r=>r.type==='birth').sort((a,b)=>a.generation-b.generation),out=[],groups=new Map();for(const r of allBirths){if(!groups.has(r.generation))groups.set(r.generation,[]);groups.get(r.generation).push(r)}for(const [generation,group] of groups)if(group.length>1)out.push({title:'Generation '+generation,field:'Multiple birth records',left:group.map(r=>r.label).join(' / '),right:'',state:'review',message:'More than one birth record assigned to this generation. Confirm the correct direct-line record and change other copies to supporting records before comparing this generation.'});const births=allBirths.filter(r=>groups.get(r.generation).length===1);for(let i=0;i<births.length-1;i++){let a=births[i],b=births[i+1],parent=a.parentRole==='mother'?['motherName','motherDate','motherPlace']:a.parentRole==='father'?['fatherName','fatherDate','fatherPlace']:['parentName','parentDate','parentPlace'];if(b.generation!==a.generation+1){out.push({title:'Missing generation',field:'Family link',left:a.label,right:b.label,state:'missing',message:'Add the intervening generation'});continue}for(let [index,field] of ['Name','Birth date','Birth place'].entries()){let left=a[parent[index]]||'',right=b[['name','date','place'][index]]||'';out.push({title:a.label+' → '+b.label,field,left,right,...compareEvidence(left,right,field)})}}for(let r of records.filter(r=>r.type!=='birth')){let b=births.find(x=>x.generation===r.generation);if(!b){out.push({title:r.label,field:'Family link',left:'',right:'',state:'missing',message:'Add the linked birth record'});continue}for(let [i,field] of ['Name','Birth date','Birth place'].entries()){let k=['name','date','place'][i],left=b[k]||'',right=r[k]||'';out.push({title:b.label+' ↔ '+r.label,field,left,right,...compareEvidence(left,right,field)})}
 if(r.previousName&&r.newName)out.push({title:r.label,field:'Name evidence',left:r.previousName,right:r.newName,state:'review',message:'Possible documented change; inspect the original and confirm the identity link'})}
 return out}
