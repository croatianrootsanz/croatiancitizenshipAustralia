// Human-confirmed bilingual extraction. Deterministic labels, not identity verification.
const clean=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ');
export const fold=s=>clean(s).toLocaleLowerCase('en').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d');
const phrase=s=>fold(s).replace(/’/g,"'").replace(/[.,:;–—()]/g,' ').replace(/\s+/g,' ').trim();
const fieldDefs={
 name:['full name','name in full','full name of deceased','name of deceased','name of child (in full)','name','name of child','name of the child','child name','child’s name','child\'s name','child full name','name of person','ime i prezime','ime i prezime djeteta','ime i prezime osobe','prezime i ime','ime prezime','ime i prezime umrle osobe','ime i prezime pokojnika'],
 given:['given name(s)','given names','given name','first names','first name','forenames','ime','osobno ime','ime(na)','imena','given name(s) at registration'],
 surname:['surname','last name','family name','prezime','prezime(na)','prezimena'],
 maiden:['maiden name','birth surname','surname at birth','rođeno prezime','djevojačko prezime','prezime pri rođenju','prezime po rođenju','prezime prije sklapanja braka'],
 date:['date and time of birth','date and place of birth','date of birth','birth date','date born','born on','dob','datum rođenja','nadnevak rođenja','dan mjesec i godina rođenja','dan rođenja','dan mjesec godina rođenja','dan mjesec godina i sat rođenja','dan mjesec i godina i sat rođenja','dan mjesec godina i vrijeme rođenja','datum i vrijeme rođenja','datum i sat rođenja','godina i sat rođenja','i godina rođenja','dan i sat rođenja','date and hour of birth','day month year and hour of birth','day month and year of birth','date of birth and time','date and time of birth'],
 place:['birth town or city','town or city of birth','locality of birth','place of birth','birth place','birthplace','mjesto rođenja','mjesto i država rođenja','mjesto i zemlja rođenja','mjesto općina i država rođenja','mjesto grad rođenja','place town and country of birth','locality and country of birth'],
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
 deathDate:['date of death','death date','datum smrti','dan mjesec i godina smrti','dan mjesec godina smrti','datum i vrijeme smrti','datum i sat smrti','date and time of death'],
 marriageDate:['date of marriage','marriage date','datum sklapanja braka','datum vjenčanja'],
 previousName:['previous name','former name','old name','prijašnje ime','prethodno ime'],
 newName:['new name','changed name','novo ime'],
 issue:['date of issue','issue date','issued on','date issued','date of certificate','date of certification','datum izdavanja','izdano dana','izdan dana','datum izdanja','dan izdavanja','datum izdavanja isprave','izdano','izdan'],
 authority:['issuing authority','issuing office','registrar','registry','issued by','izdavatelj','nadležno tijelo','matični ured','matično područje','matičar','civil registry office','registry office'],
 apostille:['apostille date','date of apostille','datum apostille','datum apostila'],
 apostilleRef:['apostille number','apostille reference','apostille certificate number','apostille no','broj apostila'],
 translationDate:['translation date','date of translation','datum prijevoda'],
 country:['country of issue','issuing country','država izdavanja','država izdavanja isprave']
};
// Recognition uses folded label tokens only; values keep their original spelling and macrons.
// NZ bilingual forms repeat the English label in te reo Māori, sometimes on the next line.
const nzLabels={
 given:['first / given name(s)','first / given names','first i given name(s)','first i given names','first l given name(s)','firstlgiven name(s)','firstigiven name(s)','firslgiven name(s)','firsligiven name(s)','firstgiven name(s)','first or given names','all first or given names','ingoa tuatahi','ngā ingoa tuatahi','te ingoa tuatahi','ingoa tuatahi katoa','ngā ingoa tuatahi katoa'],
 surname:['surname / family name','surname or family name','surname i family name','surname l family name','ingoa whānau','te ingoa whānau','ngā ingoa whānau'],
 name:['ingoa katoa','te ingoa katoa','ingoa tūturu'],
 date:['date of birth (day month year)','date of birth (dd/mm/yyyy)','date / time of birth','rā whānau','te rā whānau','rā i whānau','te rā i whānau','rā whanautanga','te rā whanautanga','rā i whānau ai','te rā i whānau ai'],
 place:['wāhi whānau','te wāhi whānau','wāhi i whānau','te wāhi i whānau','wāhi i whānau ai','te wāhi i whānau ai'],
 maiden:['surname / family name at birth','surname or family name at birth','surname i family name at birth','surname l family name at birth','ingoa whānau i te whanautanga','ingoa whānau i te whānautanga'],
 issue:['rā i tukuna ai','te rā i tukuna ai','rā whakaputa','te rā whakaputa'],
 // These fields have no equivalent in the current review schema. Treat as boundaries,
 // never as given names, dates or current surnames.
 ignore:['first / given name(s) at birth','first / given names at birth','first i given name(s) at birth','first l given name(s) at birth','firstlgiven name(s) at birth','firstigiven name(s) at birth','firslgiven name(s) at birth','firsligiven name(s) at birth','firstgiven name(s) at birth','first or given names at birth','given names at birth','given name(s) at birth','ingoa tuatahi i te whanautanga','ngā ingoa tuatahi i te whanautanga','ingoa tuatahi i te whānautanga','name at birth','full name at birth','birth name','name changes','name change(s)','ngā huringa ingoa','ngā panonitanga ingoa','age','age of mother','age of father','age at birth','ngā tau','te pakeke','pakeke','sex','sex / gender','tāne / wahine','tāne wahine rānei','ira','registration number','te tau rēhita','new zealand citizenship by birth','citizenship by birth','he kirirarau o aotearoa','he kirirarau aotearoa','date of registration','registration date','date registered','multiple birth','certified copy','new zealand birth certificate','te tiwhikete whanautanga ki aotearoa','spol','državljanstvo','nacionalnost','narodnost','mjesto prebivališta','adresa','kućni broj','zanimanje','broj upisa','redni broj','broj matice','matični broj','osobni identifikacijski broj','oib','mjesto sklapanja braka','mjesto vjenčanja','napomena','napomene','potpis','potpis matičara','potpis prevoditelja','potpis sudskog tumača','ime i prezime matičara','ime i prezime prevoditelja','ime i prezime sudskog tumača','ime i prezime svjedoka','name of registrar','name of witness','name of translator','translator name','registration district','entry number','registry entry number','place of marriage','occupation','nationality','address','date of parents marriage','date of marriage of parents','datum sklapanja braka roditelja','mjesto i datum','place and date']
};
const tokens=s=>[...String(s||'').matchAll(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)*/gu)].map(m=>({word:fold(m[0]).replace(/’/g,"'"),end:m.index+m[0].length}));
const labelNorm=s=>tokens(s).map(t=>t.word).join(' ');
const catalog=[...Object.entries(fieldDefs).flatMap(([key,names])=>names.map(n=>({key,label:labelNorm(n),language:'base'}))),...Object.entries(nzLabels).flatMap(([key,names])=>names.map(n=>({key,label:labelNorm(n),language:/\b(ingoa|wahi|whanau|ra|pakeke|tane|tau|ira|huringa|panonitanga|kirirarau|tiwhikete)\b/.test(labelNorm(n))||/\bwhanautanga\b/.test(labelNorm(n))?'mri':'eng'})))].map(c=>({...c,words:c.label.split(' ')})).sort((a,b)=>b.words.length-a.words.length||b.label.length-a.label.length);
const roleLabels=new Map([
 ...['mother','majka','mother details','podaci o majci','podatci o majci','podaci o majki','podatci o majki','mother of child','majka djeteta','mother whaea','mother i whaea','mother l whaea','mother te whaea','whaea','te whaea','mother mama','māmā'].map(x=>[labelNorm(x),'mother']),
 ...['father','otac','father details','podaci o ocu','podatci o ocu','father of child','otac djeteta','father matua','father i matua','father l matua','father te matua','father papa','father i papa','father pāpā','pāpā','te pāpā'].map(x=>[labelNorm(x),'father']),
 ...['child','dijete','child details','podaci o djetetu','podatci o djetetu','podaci o osobi','podaci o umrlom','podatci o umrlom','subject','child tamaiti','child i tamaiti','child l tamaiti','tamaiti','te tamaiti'].map(x=>[labelNorm(x),'']),
 ...['translator','prevoditelj','sudski tumač','certified translator','witness','svjedok','witnesses','svjedoci','informant','prijavitelj','registrar','matičar','registrar details','translator details','brak roditelja','vjenčanje roditelja','marriage of parents','parents marriage','napomena','napomene','name changes','promjena imena','promjene imena'].map(x=>[labelNorm(x),'excluded'])
]);
function readLabel(value){
 const source=String(value||'').trim(),parts=tokens(source);
 const match=catalog.find(c=>parts.length>=c.words.length&&c.words.every((w,i)=>parts[i].word===w));
 if(!match)return null;
 let rest=source.slice(parts[match.words.length-1].end).replace(/^[\s:;=|/\–—()\-]+/,'').trim();
 // Remove a repeated translated label only when it is the same field and is recognisably Māori.
 // Do not translate, accent-strip, rearrange or otherwise rewrite an actual name.
 const remaining=tokens(rest);
 const alias=catalog.find(c=>c.key===match.key&&c.language!==match.language&&(c.language==='mri'||match.language==='mri')&&remaining.length>=c.words.length&&c.words.every((w,i)=>remaining[i].word===w));
 if(alias)rest=rest.slice(remaining[alias.words.length-1].end).replace(/^[\s:;=|/\–—()\-]+/,'').trim();
 return {...match,value:rest};
}
function roleOf(value){
 const label=labelNorm(value);
 if(roleLabels.has(label))return roleLabels.get(label);
 // Bilingual section headings occasionally acquire spurious vertical-rule glyphs or a section number.
 const simplified=label.replace(/^(?:(?:[il]|\d+) )+/,'').replace(/(?: [il])+$/,'');
 if(/^(?:mother (?:i |l )?whaea|father (?:i |l )?(?:matua|papa)|child (?:i |l )?tamaiti)$/.test(simplified)&&roleLabels.has(simplified))return roleLabels.get(simplified);
 return undefined;
}
const isBoundary=value=>roleOf(value)!==undefined||!!readLabel(value);

const typePatterns=[
 ['apostille',/\bapostille\b|\bapostila\b|convention de la haye|hague convention of 5 october 1961|convention of 5 october 1961/],
 ['translation',/certified translation|translation from|ovjereni prijevod|sudski tumac|certified translator|certified true translation/],
 ['police',/national police( history)? (check|certificate)|criminal (record|history)( check| certificate| statement)|police clearance( certificate)?|police certificate|criminal conviction history|criminal records check|national police clearance|nacionalna policijska potvrda|nacionalna policijska provjera|nacionalna provjera policijske evidencije|kaznenoj evidenciji|potvrda iz kaznene evidencije|potvrda o nekaznjavanju|uvjerenje o nekaznjavanju/],
 ['name-change',/change of name|name change|promjena imena|promjena osobnog imena/],
 ['marriage',/marriage certificate|certificate of marriage|record of marriage|marriage register|vjencani list|izvadak iz matice vjencanih|matica vjencanih|izvod iz maticne knjige vjencanih/],
 ['birth',/tiwhikete whanautanga|birth certificate|certificate of birth|record of birth|certified copy of (an )?entry of birth|birth registration|birth register|birth registration certificate|rodni list|izvadak iz matice rodenih|matica rodenih|izvod iz maticne knjige rodenih|izvod iz matice rodenih/],
 ['death',/death certificate|certificate of death|record of death|death registration|death register|smrtni list|izvadak iz matice umrlih|matica umrlih|izvod iz maticne knjige umrlih/],
 ['citizenship',/domovnica|citizenship certificate|certificate of citizenship|potvrda o drzavljanstvu/],
 ['passport',/\bpassport\b|\bputovnica\b/],
 ['migration',/naturalisation|naturalization|immigration|passenger arrival|iseljen|useljavanje/]
];
const authKinds=new Set(['apostille','translation']);
export const fieldLabels={name:'Full name as written',given:'Given names',surname:'Surname',maiden:'Birth / maiden surname',date:'Birth date',place:'Birthplace',motherName:'Mother’s full name',motherGiven:'Mother’s given names',motherSurname:'Mother’s surname',motherDate:'Mother’s birth date',motherPlace:'Mother’s birthplace',fatherName:'Father’s full name',fatherGiven:'Father’s given names',fatherSurname:'Father’s surname',fatherDate:'Father’s birth date',fatherPlace:'Father’s birthplace',parentName:'Parent name (unspecified)',parentDate:'Parent birth date',parentPlace:'Parent birthplace',spouse:'Spouse name',marriageDate:'Marriage date',deathDate:'Death date',previousName:'Previous name',newName:'New name',issue:'Issue date',authority:'Issuing authority',apostille:'Apostille date',apostilleRef:'Apostille reference as written',translationDate:'Translation date',country:'Country of issue'};
export function classifyDocument(text){
 const t=phrase(text),hits=typePatterns.filter(([,p])=>p.test(t)).map(([k])=>k),primary=hits.filter(k=>!authKinds.has(k));
 const countries=[];
 if(/\baustralia\b|\baustralija\b|new south wales|western australia|queensland|victoria registry|south australia|tasmania|northern territory|department of foreign affairs and trade/.test(t))countries.push('Australia');
 if(/new zealand|novi zeland|aotearoa|department of internal affairs/.test(t))countries.push('New Zealand');
 if(/republika hrvatska|republic of croatia|\bhrvatska\b/.test(t))countries.push('Croatia');
 if(/jugoslavija|yugoslavia/.test(t))countries.push('Historical Yugoslavia');
 return {type:hits.length===1?hits[0]:'unknown',typeHints:hits,country:countries.length===1?countries[0]:'Unconfirmed',countryHints:countries}
}
function hasNZBirthStructure(text){
 const t=fold(text);
 return /new zealand|aotearoa/.test(t)&&/mother\s*[i|/l]?\s*whaea/.test(t)&&/father\s*[i|/l]?\s*matua/.test(t)&&/date of birth|ra whanau/.test(t)&&/place of birth|wahi whanau/.test(t)&&/surname\s*[/i|l]?\s*family name|ingoa whanau/.test(t);
}
export function classifyPages(lines){
 const grouped=new Map();
 for(const l of lines){const p=l.page||1; if(!grouped.has(p))grouped.set(p,[]);grouped.get(p).push(l)}
 return [...grouped].map(([page,items])=>{
   const text=items.map(l=>l.text).join('\n'),classification=classifyDocument(text);
   // This is an apparent authentication marking, not a genuine or verified apostille.
   const heading=phrase(items.slice(0,12).map(l=>l.text).join(' '));
   const hasApostille=classification.typeHints.includes('apostille');
   const hasTranslation=classification.typeHints.includes('translation');
   const apostilleHeading=items.slice(0,4).some(l=>/^(apostille|apostila)( |$)|^convention de la haye/.test(phrase(l.text)));
   const translationHeading=items.slice(0,4).some(l=>/^(certified translation|translation from|ovjereni prijevod|certified true translation)/.test(phrase(l.text)));
   const headingHits=typePatterns.filter(([k,p])=>!authKinds.has(k)&&p.test(heading)).map(([k])=>k);
   const initialKind=hasApostille&&apostilleHeading?'apostille':hasTranslation&&translationHeading?'translation':headingHits.length===1?headingHits[0]:classification.type;
   // A bilingual NZ birth layout can contain a 'name changed' section. Infer only
   // a suggested primary birth type when the full birth layout is present and no
   // distinct name-change certificate title is visible.
   const explicitChange=items.slice(0,4).some(l=>/^(?:certificate of (?:a )?(?:name change|change of name)|name change certificate|change of name certificate)/.test(phrase(l.text)));
   const kind=['name-change','unknown'].includes(initialKind)&&!explicitChange&&hasNZBirthStructure(text)?'birth':initialKind;
   const substantive=classification.typeHints.filter(k=>!authKinds.has(k)&&k!=='passport');
   const translatedType=kind==='translation'?(headingHits.filter(k=>k!=='passport').length===1?headingHits.find(k=>k!=='passport'):substantive.length===1?substantive[0]:null):null;
   return {page,classification,kind,translatedType,hasApostille,hasTranslation,confirmed:false};
 });
}
const dateKeys=new Set(['date','motherDate','fatherDate','parentDate','marriageDate','deathDate','issue','apostille','translationDate']);
const months={january:1,jan:1,sijecnja:1,february:2,feb:2,veljace:2,march:3,mar:3,ozujka:3,april:4,apr:4,travanj:4,travnja:4,may:5,svibnja:5,june:6,jun:6,lipnja:6,july:7,jul:7,srpnja:7,august:8,aug:8,kolovoza:8,september:9,sep:9,rujna:9,october:10,oct:10,listopada:10,november:11,nov:11,studenoga:11,december:12,dec:12,prosinca:12,sijecanj:1,veljaca:2,ozujak:3,svibanj:5,lipanj:6,srpanj:7,kolovoz:8,rujan:9,listopad:10,studeni:11,prosinac:12,sept:9};
export function canonicalDate(value){
 let s=fold(value).replace(/\s+/g,' ').trim().replace(/\.$/,'');
 // A printed time may follow a fully written date. Retain the raw value in evidence.
 s=s.replace(/(?:\s+(?:u|at)\s+|[;,]\s*|\s+)(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s*(?:sati|h|hours))?$/,'').trim().replace(/\.$/,'');
 s=s.replace(/^(\d{1,2})\.?(?:\s*)\([a-z\s.!-]{2,40}\)\s*/, '$1. ');
 let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/),y,mo,d;
 if(m){[,y,mo,d]=m.map(Number)}else{
  m=s.match(/^(\d{1,2})[.\/-]\s*(\d{1,2})[.\/-]\s*(\d{4})$/);
  if(m){d=+m[1];mo=+m[2];y=+m[3]}else{
   m=s.match(/^(\d{1,2})\.?\s+([a-z]+)\.?[,]?\s+(\d{4})(?:\s*(?:godine|god))?$/);
   if(!m||!months[m[2]])return null;d=+m[1];mo=months[m[2]];y=+m[3]
  }
 }
 if(y<1000||y>2200)return null;const dt=new Date(Date.UTC(y,mo-1,d));
 if(dt.getUTCFullYear()!==y||dt.getUTCMonth()+1!==mo||dt.getUTCDate()!==d)return null;
 return [y,String(mo).padStart(2,'0'),String(d).padStart(2,'0')].join('-')
}
// OCR may interpret printed vertical table borders as punctuation, or as a narrow
// I/l/1. Preserve real initials and letters; treat ambiguous glyphs as borders
// only with geometric or adjacent labelled evidence. Never cross page boundaries.
const verticalRule=/[|¦│┃┆┇┊┋‖∣❘❙❚｜]/u;
const stripBorder=value=>clean(value).replace(/^[\s|¦│┃┆┇┊┋‖∣❘❙❚｜]+|[\s|¦│┃┆┇┊┋‖∣❘❙❚｜]+$/gu,'').trim();
const onlyRule=value=>{const v=clean(value);return !!v&&verticalRule.test(v)&&/^[\s|¦│┃┆┇┊┋‖∣❘❙❚｜]+$/u.test(v)};
const narrowGlyph=(value,source)=>/^[iIlL1]$/.test(clean(value))&&source?.box&&source.box.w>0&&source.box.h>0&&source.box.w<.012&&source.box.w/source.box.h<.35;
const personField=key=>/^(?:name|given|surname|maiden|previousName|newName|spouse|motherName|motherGiven|motherSurname|fatherName|fatherGiven|fatherSurname|parentName)$/i.test(key);
const possibleName=v=>/^[\p{L}][\p{L}\p{M}'’ .-]{1,179}$/u.test(v)&&!onlyRule(v);
function spatiallyAdjacent(a,b){
 if(!a.box||!b.box)return true;
 const dy=b.box.y-a.box.y,dx=Math.abs(b.box.x-a.box.x);
 return Math.abs(dy)<=.045&&(dx<=.15||Math.abs(dy)<=.015);
}
function parentColumns(lines,page){
 const heads=lines.filter(l=>(l.page||1)===page&&l.box&&['mother','father'].includes(roleOf(l.text)));
 const m=heads.find(l=>roleOf(l.text)==='mother'),f=heads.find(l=>roleOf(l.text)==='father');
 if(!m||!f||Math.abs(m.box.y-f.box.y)>.035||Math.abs(m.box.x-f.box.x)<.16)return null;
 const ordered=[{role:'mother',b:m.box},{role:'father',b:f.box}].sort((a,b)=>a.b.x-b.b.x);
 const [left,right]=ordered;const split=(left.b.x+left.b.w/2+right.b.x+right.b.w/2)/2;
 const top=Math.max(m.box.y,f.box.y);
 return {left:left.role,right:right.role,split,top,leftX:left.b.x,bottom:Math.min(.98,top+.25)};
}
function columnRole(lines,line){
 if(!line.box)return undefined;const c=parentColumns(lines,line.page||1);
 if(!c||line.box.y<c.top+.012||line.box.y>c.bottom||line.box.x+line.box.w<c.leftX-.05)return undefined;
 const mid=line.box.x+line.box.w/2;if(Math.abs(mid-c.split)<.015)return undefined;
 return mid<c.split?c.left:c.right;
}
function geometricValue(lines,i,key,consumed){
 const l=lines[i],a=l.box;if(!a)return null;
 const samePage=lines.map((x,j)=>({x,j})).filter(({x,j})=>j!==i&&!consumed.has(j)&&(x.page||1)===(l.page||1)&&x.box&&x.box.x>=a.x+a.w-.007&&Math.abs((x.box.y+x.box.h/2)-(a.y+a.h/2))<Math.max(.014,(a.h+x.box.h)*.65)&&x.box.x-(a.x+a.w)<.50).sort((u,v)=>u.x.box.x-v.x.box.x);
 if(!samePage.length)return null;
 const nearest=samePage[0],v=stripBorder(nearest.x.text);
 if(isBoundary(v)||onlyRule(v)||!v||personField(key)&&!possibleName(v)||dateKeys.has(key)&&!canonicalDate(v))return null;
 const r1=columnRole(lines,l),r2=columnRole(lines,nearest.x);
 if(r1&&r2&&r1!==r2)return null;
 return nearest.j;
}
function sharedParentRow(lines,i,match,consumed){
 const line=lines[i],a=line.box,c=parentColumns(lines,line.page||1);
 if(!a||!c||a.y<c.top+.008||a.y>c.bottom||a.x+a.w/2>c.leftX-.07||!['given','surname','date','place','name'].includes(match.key))return null;
 // The shared label is in a third column to the *left* of the two parent headings.
 // Associate values by horizontal column and the band before the next printed label.
 const next=lines.filter(x=>(x.page||1)===(line.page||1)&&x.box&&x.box.x+x.box.w/2<c.leftX-.07&&x.box.y>a.y+.016&&readLabel(x.text)&&['given','surname','date','place','name'].includes(readLabel(x.text).key)).sort((u,v)=>u.box.y-v.box.y)[0];
 const end=Math.min(next?.box?.y-.003||a.y+.032,a.y+.042,c.bottom);
 const found=[];
 for(const [role,min,max] of [[c.left,a.x+a.w+.004,c.split],[c.right,c.split,1]]){
  const fits=lines.map((x,j)=>({x,j})).filter(({x,j})=>{
   if(j===i||consumed.has(j)||(x.page||1)!==(line.page||1)||!x.box)return false;
   const center=x.box.x+x.box.w/2,v=stripBorder(x.text);
   return center>=min&&center<max&&x.box.x>a.x+.11&&x.box.y>=a.y-.016&&x.box.y<end&&x.box.w<.43&&!isBoundary(v)&&v&&(!personField(match.key)||possibleName(v))&&(!dateKeys.has(match.key)||canonicalDate(v))&&/[\p{L}\p{N}]/u.test(v);
  }).sort((u,v)=>Math.abs(u.x.box.y-a.y)-Math.abs(v.x.box.y-a.y));
  if(fits.length===1){const v=fits[0],key=role+({given:'Given',surname:'Surname',date:'Date',place:'Place',name:'Name'}[match.key]);found.push({key,index:v.j});}
 }
 return found;
}
export function extractDocument(input){const lines=Array.isArray(input)?input:String(input).split(/\r?\n/).map(text=>({text,page:1}));let results={};const add=(key,value,src)=>{value=stripBorder(value);if(!value||onlyRule(value)||value.length>180||roleLabels.has(labelNorm(value))||catalog.some(c=>labelNorm(value)===c.label))return false;
 // Reject obvious form punctuation fragments, never guess an identity from an unreadable box.
 if(!/[\p{L}\p{N}]/u.test(value))return false;
 if(personField(key)&&(/\d/.test(value)||/(?:\b(?:potpis|maticar|sudski tumac|registrar|translator|signature|witness)\b)/.test(fold(value))))return false;
 let item={value,source:src.text,page:src.page||1,confidence:src.confidence==null?null:Math.round(src.confidence),box:src.box||null,confirmed:false,translatedSource:pageHints.find(p=>p.page===(src.page||1))?.kind==='translation',warning:dateKeys.has(key)&&!canonicalDate(value)?'Date format or value uncertain':personField(key)&&/^[iIlL1]$/.test(value)?'Single-character OCR value; inspect the original before confirming.':personField(key)&&/^(?:[iIlL1]\s+|.*\s+[iIlL1])$/u.test(value)?'Possible table-rule glyph beside a name; check the source.':''};let bucket=results[key]||(results[key]=[]);if(!bucket.some(x=>x.value===value))bucket.push(item);return true};
 let section='',lastPage=null,previous=null;const pageHints=classifyPages(lines);
 const consumed=new Set();
 for(let i=0;i<lines.length;i++){
  let line=lines[i],text=clean(line.text);const activePage=line.page||1;
  if(lastPage!==activePage){section='';lastPage=activePage;previous=null;}
  const pageInfo=pageHints.find(p=>p.page===activePage);if(!text||consumed.has(i))continue;
  const norm=labelNorm(text);
  const role=roleOf(text);if(role!==undefined){section=role;previous=null;continue}
  let match=readLabel(text);if(!match)continue;
  let key=match.key;
  const parentRow=sharedParentRow(lines,i,match,consumed);
  if(parentRow){for(const p of parentRow){const v=lines[p.index];if(add(p.key,v.text,{...v,text:text+' → '+v.text}))consumed.add(p.index);}previous=null;continue;}
  if(key==='ignore'||section==='excluded'&&personField(key)||(section&&key==='maiden')){previous=null;continue;}
  if(pageInfo?.kind==='apostille'){if(key==='issue')key='apostille';else if(!['apostille','apostilleRef','authority','country'].includes(key))continue;}
  if(pageInfo?.kind==='translation'&&key==='issue'&&!pageInfo.translatedType)key='translationDate';
  const spatialRole=columnRole(lines,line);const cols=line.box&&parentColumns(lines,activePage);const pastTable=cols&&line.box.y>cols.bottom;const activeRole=spatialRole??(pastTable?'excluded':section);if(pastTable&&['name','given','surname','date','place'].includes(key))continue;
  if(['mother','father'].includes(activeRole)&&['name','given','surname','date','place'].includes(key))key=activeRole+({name:'Name',given:'Given',surname:'Surname',date:'Date',place:'Place'}[key]);
  let val=stripBorder(match.value);
  // Remove only punctuation artifacts from a nearly empty OCR label. Do not strip letters from a real name.
  if(/^[|!_.,:;=]+$/.test(val)||onlyRule(val))val='';
  if(/^[iIlL1]$/.test(val)&&lines[i+1]&&(lines[i+1].page||1)===activePage){const twin=readLabel(lines[i+1].text);if(twin?.key===match.key&&twin.language==='mri'&&twin.value)val='';}
  // A separated table line may stand between a label and its name. If the
  // ambiguous glyph is on a label itself, only skip it when followed by another
  // name-like row or matching translation. A solitary legitimate initial stays.
  if(personField(key)&&/^[iIlL1]$/.test(val)){
   let k=i+1;while(k<Math.min(lines.length,i+4)&&(lines[k].page||1)===activePage&&(!clean(lines[k].text)||onlyRule(lines[k].text)))k++;
   if(k<Math.min(lines.length,i+4)&&(lines[k].page||1)===activePage){const n=stripBorder(lines[k].text),twin=readLabel(n);if((twin?.key===match.key&&twin.language==='mri')||(!isBoundary(n)&&possibleName(n)&&narrowGlyph(val,line)))val='';}
  }
  // Same-row geometry can associate a separately recognised value with its printed label.
  // Never take a candidate across another label or another page. No guessed values.
  if(!val&&line.box){const paired=geometricValue(lines,i,key,consumed);if(paired!=null){
    const filled=add(key,lines[paired].text,{...lines[paired],text:text+' → '+lines[paired].text});if(filled){consumed.add(paired);previous={key,filled,index:i};continue;}
  }}
  // For a label with no value, inspect an adjacent matching bilingual label or one unlabelled line.
  // Do not walk across a page, another field or a parent heading.
  if(!val){
   let j=i+1;
   while(j<Math.min(lines.length,i+5)&&(lines[j].page||1)===activePage&&(!clean(lines[j].text)||onlyRule(lines[j].text)||(personField(key)&&narrowGlyph(lines[j].text,lines[j]))))j++;
   if(j>=i+5)j=lines.length;
   if(j<lines.length&&(lines[j].page||1)===activePage){
    let next=stripBorder(lines[j].text),nextLabel=readLabel(next);
    if(nextLabel&&nextLabel.key===match.key&&(nextLabel.language==='mri'||match.language==='mri')){
      // The next iteration will read the translated row, retaining its own source coordinates.
    }else if(!isBoundary(next)&&!(previous?.key===key&&previous.filled&&previous.index===i-1)){
      const filled=add(key,next,{...lines[j],text:text+' → '+lines[j].text});previous={key,filled,index:j};i=j;continue;
    }
   }
  }
  // Some OCR runs mistake a vertical table rule for a one-letter label suffix. Do not
  // discard legitimate single-letter names automatically: keep uncertain values reviewable.
  const filled=add(key,val,line);
  previous={key,filled:filled||Boolean(previous?.key===key&&previous?.filled&&previous.index===i-1),index:i};
 }
 const text=lines.map(l=>l.text).join('\n');let classification=classifyDocument(text);
 const primaryPages=[...new Set(pageHints.map(p=>p.kind).filter(k=>k!=='unknown'&&!authKinds.has(k)))];
 if(primaryPages.length===1)classification={...classification,type:primaryPages[0]};
 else if(primaryPages.length===0&&pageHints.length&&pageHints.every(p=>p.kind==='unknown'||p.kind===pageHints[0].kind)&&authKinds.has(pageHints[0].kind))classification={...classification,type:pageHints[0].kind};
 const translatedTypes=[...new Set(pageHints.map(p=>p.translatedType).filter(Boolean))];if(primaryPages.length===0&&translatedTypes.length===1)classification={...classification,translatedType:translatedTypes[0]};
 return {classification,authentication:{pages:pageHints.filter(p=>p.hasApostille||p.hasTranslation)},pageHints,fields:results,lines:lines.length}}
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
export function namePartsConflict(record,prefix=''){
 const full=record[prefix?prefix+'Name':'name'],given=record[prefix?prefix+'Given':'given'],surname=record[prefix?prefix+'Surname':'surname'];
 return Boolean(clean(full)&&clean(given)&&clean(surname)&&compareEvidence(full,clean(given)+' '+clean(surname),'Name').state!=='match');
}
export function makeEvidenceChain(records){const allBirths=records.filter(r=>r.type==='birth').sort((a,b)=>a.generation-b.generation),out=[],groups=new Map();for(const r of allBirths){if(!groups.has(r.generation))groups.set(r.generation,[]);groups.get(r.generation).push(r)}for(const [generation,group] of groups)if(group.length>1)out.push({title:'Generation '+generation,field:'Multiple birth records',left:group.map(r=>r.label).join(' / '),right:'',state:'review',message:'More than one birth record assigned to this generation. Confirm the correct direct-line record and change other copies to supporting records before comparing this generation.'});for(const r of records){for(const prefix of ['','mother','father'])if(namePartsConflict(r,prefix))out.push({title:r.label,field:'Conflicting '+(prefix?prefix+' ':'')+'name fields',left:r[prefix?prefix+'Name':'name'],right:[r[prefix?prefix+'Given':'given'],r[prefix?prefix+'Surname':'surname']].join(' '),state:'review',message:'Full name and given/surname fields disagree. Confirm all fields on the original before transferring.'})}const births=allBirths.filter(r=>groups.get(r.generation).length===1);for(let i=0;i<births.length-1;i++){let a=births[i],b=births[i+1],parent=a.parentRole==='mother'?['motherName','motherDate','motherPlace']:a.parentRole==='father'?['fatherName','fatherDate','fatherPlace']:['parentName','parentDate','parentPlace'];if(b.generation!==a.generation+1){out.push({title:'Missing generation',field:'Family link',left:a.label,right:b.label,state:'missing',message:'Add the intervening generation'});continue}for(let [index,field] of ['Name','Birth date','Birth place'].entries()){let left=a[parent[index]]||'',right=b[['name','date','place'][index]]||'';if(index===0){if(namePartsConflict(b))right='';else if(!right&&b.given&&b.surname)right=[b.given,b.surname].join(' ');if(a.parentRole==='mother'){if(namePartsConflict(a,'mother'))left='';else if(!left&&a.motherGiven&&a.motherSurname)left=[a.motherGiven,a.motherSurname].join(' ')}if(a.parentRole==='father'){if(namePartsConflict(a,'father'))left='';else if(!left&&a.fatherGiven&&a.fatherSurname)left=[a.fatherGiven,a.fatherSurname].join(' ')}}out.push({title:a.label+' → '+b.label,field,left,right,...compareEvidence(left,right,field)})}}for(let r of records.filter(r=>r.type!=='birth'&&!['apostille','translation'].includes(r.type))){let b=births.find(x=>x.generation===r.generation);if(!b){out.push({title:r.label,field:'Family link',left:'',right:'',state:'missing',message:'Add the linked birth record'});continue}for(let [i,field] of ['Name','Birth date','Birth place'].entries()){let k=['name','date','place'][i],left=b[k]||'',right=r[k]||'';out.push({title:b.label+' ↔ '+r.label,field,left,right,...compareEvidence(left,right,field)})}
 if(r.previousName&&r.newName)out.push({title:r.label,field:'Name evidence',left:r.previousName,right:r.newName,state:'review',message:'Possible documented change; inspect the original and confirm the identity link'})}
 return out}

// Croatian civil-register birth forms can have shared row labels and two parent columns.
// Derive review crop boxes solely from labels detected in the actual scan.
export function croatianBirthCells(lines,page=1){
 const list=lines.filter(x=>(x.page||1)===page&&x.box);
 const raw=fold(list.map(x=>x.text).join(' '));
 if(!/rodni list|matice rodenih|maticu rodenih/.test(raw))return [];
 const cols=parentColumns(list,page);if(!cols)return [];
 const subject=list.filter(l=>l.box.y<cols.top-.018&&l.box.y>cols.top-.24&&l.box.x<cols.leftX-.08);
 const parents=list.filter(l=>l.box.y>cols.top+.012&&l.box.y<cols.bottom&&l.box.x+l.box.w/2<cols.leftX-.07);
 const locate=(items,key)=>items.filter(l=>readLabel(l.text)?.key===key).sort((a,b)=>a.box.y-b.box.y)[0];
 const pairs=['given','surname','date','place'];
 const subjectAnchors=pairs.map(k=>[k,locate(subject,k)]).filter(([,v])=>v),parentAnchors=pairs.map(k=>[k,locate(parents,k)]).filter(([,v])=>v);
 if(subjectAnchors.length<3||parentAnchors.length<2)return [];
 const leftEdge=Math.max(...[...subjectAnchors,...parentAnchors].filter(([k])=>['given','surname','place'].includes(k)).map(([,l])=>l.box.x+l.box.w))+.025;
 if(leftEdge>cols.split-.12||leftEdge<.12)return [];
 // Use the observed left-hand value geometry to avoid the printed label column.
 const candidateStarts=list.filter(l=>l.box.y>subjectAnchors[0][1].box.y-.012&&l.box.y<cols.top-.02&&l.box.x>leftEdge&&l.box.x<cols.split-.05&&l.box.w>.02).map(l=>l.box.x);
 const valueStart=candidateStarts.length?Math.min(...candidateStarts)-.012:leftEdge;
 const cells=[];
 function bounds(anchors,idx){const b=anchors[idx][1].box,prev=anchors[idx-1]?.[1].box,next=anchors[idx+1]?.[1].box;return {y:Math.max(.01,prev?(prev.y+prev.h+b.y)/2:b.y-.011),end:Math.min(.98,next?(b.y+b.h+next.y)/2:b.y+b.h+.011)};}
 function add(key,anchor,x1,x2,vertical){
  const y=vertical.y,end=vertical.end;
  if(x2-x1>.06&&end-y>.007&&end-y<.08)cells.push({key,page,box:{x:x1,y,w:x2-x1,h:end-y},label:anchor.text});
 }
 for(let i=0;i<subjectAnchors.length;i++){const [k,l]=subjectAnchors[i];add(k,l,Math.max(leftEdge,valueStart),Math.min(.78,cols.split+.18),bounds(subjectAnchors,i));}
 // Parent heading centres locate the boundary, but the text starts near each cell's left edge.
 for(let i=0;i<parentAnchors.length;i++){const [k,l]=parentAnchors[i];if(!['given','surname'].includes(k))continue;
  const vertical=bounds(parentAnchors,i);const suffix=k==='given'?'Given':'Surname';
  add(cols.left+suffix,l,Math.max(leftEdge,valueStart),cols.split-.008,vertical);
  add(cols.right+suffix,l,cols.split+.005,Math.min(.94,cols.split+.32),vertical);
 }
 return cells;
}
export function focusedCellCandidate(cell,raw,confidence){
 let value=stripBorder(raw).replace(/^[=|_]+|[=|_]+$/g,'').trim();
 if(!value||!/[\p{L}\p{N}]/u.test(value)||value.length>160||isBoundary(value))return null;
 if(dateKeys.has(cell.key)&&!canonicalDate(value))return null;
 if(personField(cell.key)&&(!possibleName(value)||/\b(?:potpis|maticar|sudski tumac|registrar|translator)\b/.test(fold(value))))return null;
 if(confidence!=null&&confidence<45)return null;
 return {value,source:cell.label+' → '+value,page:cell.page,box:cell.box,confidence:confidence==null?null:Math.round(confidence),confirmed:false,cellRead:true,alternative:true,warning:'Focused table-cell reading; confirm against the highlighted original.'};
}
