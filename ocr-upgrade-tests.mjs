import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalDate,extractDocument,focusedCellCandidate,croatianBirthCells,makeEvidenceChain,namePartsConflict} from './intelligence.mjs';
import {assessPass,planFallbacks,selectBestPass,combineReview,hasField,expectedFields} from './ocr-adaptive.mjs';
import {pdfLines} from './scan-reader.mjs';
import {draftFields} from './portal/pdf-draft.mjs';
import {familyProposal,confirmedFieldGaps,reviewTasks} from './portal/family-review.mjs';
import {preparePDFParts} from './portal/file-optimiser.mjs';
const ls=(...text)=>text.map(t=>({text:t,page:1,confidence:95}));
const cfg={language:'eng+hrv',layout:'6',contrast:'auto',rotation:0,crop:0,resolution:2600};
const weak={needsRetry:true,lines:12};
test('adaptive Croatia passes use native language, distinct layouts and bounded runtime',()=>{
 const p=planFallbacks(cfg,weak,{countryHint:'Croatia'});assert.equal(p.length,3);assert.equal(p[0].language,'hrv');assert.equal(p[0].layout,'11');assert.ok(p.some(x=>x.language==='eng'));
});
test('manual OCR language and opt-out are respected',()=>{
 assert.ok(planFallbacks({...cfg,language:'eng'},weak,{countryHint:'Croatia',language:'eng'}).every(x=>x.language==='eng'));
 assert.deepEqual(planFallbacks(cfg,weak,{countryHint:'Croatia',auto:false}),[]);
});
test('NZ alternate includes English for historical forms',()=>{
 let p=planFallbacks({...cfg,language:'mri+eng'},weak,{countryHint:'New Zealand'});assert.ok(p.some(x=>x.language==='eng'));assert.ok(p.some(x=>x.language==='mri+eng'));assert.ok(p.length<=3);
});
test('Croatian printed date spelling and time preserve calendar date',()=>{
 assert.equal(canonicalDate('2.(DRUGI) SVIBNJA 1930.'),'1930-05-02');
 assert.equal(canonicalDate('02. svibanj 1930. u 12:30'),'1930-05-02');
 assert.equal(canonicalDate('31. veljače 1930.'),null);assert.equal(canonicalDate('4.5.30'),null);
});
test('police translation and apostille types do not conflate original and authentication dates',()=>{
 const r=extractDocument([...ls('OVJERENI PRIJEVOD','NACIONALNA POLICIJSKA POTVRDA','Passport','Ime i prezime: Fictional Person','Datum izdavanja: 03.02.2026.'),{page:2,text:'APOSTILLE'},{page:2,text:'Date of issue: 04.02.2026.'},{page:2,text:'Name: Not Applicant'}]);
 assert.equal(r.classification.translatedType,'police');assert.equal(r.fields.name[0].value,'Fictional Person');assert.equal(r.fields.name[0].translatedSource,true);assert.equal(r.fields.issue[0].value,'03.02.2026.');assert.equal(r.fields.apostille[0].value,'04.02.2026.');assert.equal(r.fields.name.length,1);
});
test('scoring prefers valid structured fields to unreadable dates',()=>{
 const a=ls('Birth certificate','Given names: Sample','Date of birth: 32.99.2026'),b=ls('Birth certificate','Given names: Sample','Date of birth: 02.05.1930');
 assert.ok(assessPass(b).score>assessPass(a).score);assert.equal(selectBestPass([{lines:a},{lines:b}]).lines,b);
});
test('retains competing alternate reading with no incorrect overlay or automatic confirmation',()=>{
 const a=ls('Birth certificate','Given names: Sample'),b=ls('Birth certificate','Given names: Another');
 const p={lines:a,extraction:extractDocument(a)},q={lines:b,extraction:extractDocument(b)};
 q.extraction.fields.given[0].box={x:.1,y:.2,w:.2,h:.03};
 const r=combineReview(a,[{page:1,selected:p,passes:[p,q]}]);
 assert.equal(r.fields.given.length,2);assert.equal(r.fields.given[1].box,null);assert.equal(r.fields.given[1].confirmed,false);assert.equal(r.fields.given[1].alternative,true);assert.ok(r.missing.includes('given'));
});
test('a complete matching set of parent components counts as a candidate, not verification',()=>{
 const r=extractDocument(ls('Birth certificate','Mother','Given names: Sample','Surname: Parent'));
 assert.equal(hasField(r.fields,'motherName'),true);assert.equal(r.fields.motherGiven[0].confirmed,false);assert.ok(expectedFields('birth').includes('fatherName'));
});
test('focus cell rejects garbage, dates and roles as names, preserves diacritics and source box',()=>{
 const cell={key:'motherGiven',page:1,box:{x:.6,y:.5,w:.2,h:.04},label:'Ime'};
 assert.equal(focusedCellCandidate(cell,'||',90),null);
 assert.equal(focusedCellCandidate(cell,'12',90),null);
 assert.equal(focusedCellCandidate(cell,'Majka',90),null);
 assert.equal(focusedCellCandidate(cell,'Željka',30),null);
 const c=focusedCellCandidate(cell,'Željka',95);assert.equal(c.value,'Željka');assert.deepEqual(c.box,cell.box);assert.equal(c.confirmed,false);assert.equal(c.alternative,true);
});
test('Croatian parent column anchors isolate the two distinct names',()=>{
 const b=(text,x,y,w=.05)=>({text,page:1,confidence:90,box:{x,y,w,h:.012}});
 const lines=[b('Rodni list',.3,.2,.15),b('Ime',.17,.36),b('Ana',.33,.36),b('Prezime',.17,.39,.09),b('Primjer',.33,.39),b('Datum rođenja',.17,.42,.12),b('2. svibnja 1930.',.33,.42,.15),b('Mjesto rođenja',.17,.45,.12),b('Primjergrad',.33,.45,.1),b('Otac',.43,.50),b('Majka',.68,.50),b('Ime',.17,.53),b('Ivan',.33,.53),b('Mara',.61,.53),b('Prezime',.17,.56,.09),b('Primjer',.33,.56),b('Druga',.61,.56)];
 const cells=croatianBirthCells(lines);
 assert.ok(cells.some(c=>c.key==='fatherGiven'));assert.ok(cells.some(c=>c.key==='motherGiven'));assert.ok(cells.find(c=>c.key==='fatherGiven').box.x<cells.find(c=>c.key==='motherGiven').box.x);
 const r=extractDocument(lines);assert.equal(r.fields.fatherGiven[0].value,'Ivan');assert.equal(r.fields.motherGiven[0].value,'Mara');
});
test('embedded PDF joins fragmented same-word glyphs, leaves separate value columns intact',()=>{
 const item=(str,x,w)=>({str,width:w,height:10,transform:[1,0,0,1,x,100]});
 const r=pdfLines({items:[item('Pre',20,15),item('zime',35,20),item('Čolić',120,25)]},1,{scale:1,width:200,height:200,convertToViewportPoint:(x,y)=>[x,y]});
 assert.deepEqual(r.map(x=>x.text),['Prezime','Čolić']);assert.equal(r[1].page,1);
});
test('conflicting full name and parts are blocked from draft and automatic tree transfer',()=>{
 const f={name:'Wrong Example',given:'Good',surname:'Example',date:'1990-01-01',place:'Sample City'};
 const d={doc_type:'birth',generation:0,review_status:'reviewed',extracted:f,label:'Fictional'};
 assert.equal(namePartsConflict(f),true);
 assert.equal(draftFields({state:{}},[d]).values.first,undefined);
 assert.equal(familyProposal({generation:1},[d])[0].status,'review');assert.ok(confirmedFieldGaps(d).includes('Full name as written'));
});
test('partial parent name cannot produce a false exact direct-line match',()=>{
 const r=makeEvidenceChain([{type:'birth',generation:0,parentRole:'father',fatherGiven:'Sample',label:'Child'},{type:'birth',generation:1,given:'Sample',label:'Parent'}]);assert.equal(r.find(x=>x.field==='Name').state,'missing');
});
test('unknown or missing confirmed dates remain review action, not completed',()=>{
 const d={doc_type:'police',review_status:'reviewed',extracted:{issue:'32.12.2020'},label:'Fictional',id:'fake'};
 assert.ok(confirmedFieldGaps(d).includes('Issue date'));assert.ok(reviewTasks({state:{generation:1}},[d],[]).some(t=>t.kind==='field'));
});
test('oversized single-page PDFs use locally rasterised review derivative under the limit',async()=>{
 const origin=new File([new Uint8Array(2_100_000)],'fictional.pdf',{type:'application/pdf'});
 const PDF={PDFDocument:{load:async()=>({getPageCount:()=>1}),create:async()=>({copyPages:async()=>[{}],addPage:()=>{},save:async()=>new Uint8Array(2_100_000)})}};
 let called=0;
 const parts=await preparePDFParts(origin,PDF,{rasterise:async(f,index)=>{assert.equal(f,origin);assert.equal(index,1);called++;return new File([new Uint8Array(1_900_000)],'derivative.pdf',{type:'application/pdf'})}});
 assert.equal(called,1);assert.equal(parts[0].rasterised,true);assert.equal(parts[0].file.size,1_900_000);assert.equal(origin.size,2_100_000);
});

test('NZ automatic pass prefers comparable Māori-first labelled evidence over English macron loss',async()=>{
 const {selectBestPass}=await import('./ocr-adaptive.mjs');
 const lines=(name,surname,place)=>[{text:'New Zealand Birth Certificate'},{text:'Given names: '+name},{text:'Surname: '+surname},{text:'Place of birth: '+place}];
 const first={lines:lines('Maia','Rawiri','Otautahi'),settings:{language:'eng+hrv'}},second={lines:lines('Māia','Rāwiri','Ōtautahi'),settings:{language:'mri+eng'}};
 const selected=selectBestPass([first,second],{preferMaori:true});
 assert.equal(selected.settings.language,'mri+eng');
 const weak={lines:[{text:'New Zealand Birth Certificate'},{text:'Given names: Māia'}],settings:{language:'mri+eng'}};
 assert.equal(selectBestPass([first,weak],{preferMaori:true}).settings.language,'eng+hrv');
});
