import test from 'node:test';
import assert from 'node:assert/strict';
import {extractDocument,canonicalDate,classifyDocument,compareEvidence,makeEvidenceChain} from './intelligence.mjs';
const sample=(text,key)=>extractDocument(text).fields[key]?.[0]?.value;
const cases=[
 ['English name','Full name: Amelia Example','name','Amelia Example'],
 ['Croatian full name','Ime i prezime: Ivan Ković','name','Ivan Ković'],
 ['Croatian given name','Ime: Ivan','given','Ivan'],
 ['Croatian surname','Prezime: Ković','surname','Ković'],
 ['Croatian father name','Ime i prezime oca: Marko Ković','fatherName','Marko Ković'],
 ['Croatian father given','Ime oca: Marko','fatherGiven','Marko'],
 ['Croatian mother surname','Prezime majke: Ković','motherSurname','Ković'],
 ['Mother full name','Mother’s full name: Marta Example','motherName','Marta Example'],
 ['Mother section','Mother\nFull name: Marta Example','motherName','Marta Example'],
 ['Father section','Father\nDate of birth: 1 January 1900','fatherDate','1 January 1900'],
 ['Label on previous line','Full name\nAmelia Example','name','Amelia Example'],
 ['Croatian birth place','Mjesto rođenja: Korčula','place','Korčula'],
 ['Croatian birth date','Datum rođenja: 2. svibnja 1930.','date','2. svibnja 1930.'],
 ['Married surname','Maiden name: Ković','maiden','Ković'],
 ['Marriage date','Datum vjenčanja: 10. lipnja 1950.','marriageDate','10. lipnja 1950.'],
 ['Issuer','Issuing authority: Fictional registry','authority','Fictional registry'],
 ['Apostille date','Date of apostille: 2025-01-22','apostille','2025-01-22'],
 ['Former name','Previous name: Ivan Ković','previousName','Ivan Ković'],
 ['Changed name','New name: John Kovic','newName','John Kovic'],
 ['Unlabelled data ignored','Fictional name text','name',undefined]
];
for(const [name,source,key,want] of cases)test(name,()=>assert.equal(sample(source,key),want));
for(const [value,want] of [['2. svibnja 1930.','1930-05-02'],['2/5/1930','1930-05-02'],['12 October 1965','1965-10-12'],['2024-02-29','2024-02-29'],['2023-02-29',null],['31/04/2000',null],['circa 1930',null]])test('Date: '+value,()=>assert.equal(canonicalDate(value),want));
test('Explicit ambiguity',()=>assert.equal(extractDocument('Date of birth: 1/1/2000\nDate of birth: 2/1/2000').fields.date.length,2));
test('OCR provenance',()=>{let f=extractDocument([{text:'Full name: Amelia Example',page:3,confidence:91,box:{x:.1,y:.2,w:.3,h:.1}}]).fields.name[0];assert.equal(f.page,3);assert.equal(f.confidence,91);assert.equal(f.confirmed,false);assert.equal(f.box.y,.2)});
test('Birth classification',()=>assert.equal(classifyDocument('REPUBLIKA HRVATSKA\nRODNI LIST').type,'birth'));
test('Unknown mixed classification',()=>assert.equal(classifyDocument('Birth certificate\nApostille').type,'unknown'));
test('Alias is review, never verified',()=>assert.equal(compareEvidence('John Kovic','Ivan Ković','Name').state,'review'));
test('Diacritics are review',()=>assert.equal(compareEvidence('Korcula','Korčula','Birth place').state,'review'));
test('Match across date formats',()=>assert.equal(compareEvidence('2. svibnja 1930.','1930-05-02','Birth date').state,'match'));
test('Conflicting dates',()=>assert.equal(compareEvidence('1/1/2000','2/1/2000','Birth date').state,'review'));
test('Missing rather than inferred',()=>assert.equal(compareEvidence('','Ivan Example','Name').state,'missing'));
test('Direct line',()=>{let rows=makeEvidenceChain([{type:'birth',generation:0,label:'Child',parentRole:'mother',motherName:'Marta Example',motherDate:'1965-10-12'},{type:'birth',generation:1,label:'Mother',name:'Marta Example',date:'12 October 1965'}]);assert.deepEqual(rows.map(r=>r.state),['match','match','missing'])});
test('Missing intermediate generation',()=>assert.equal(makeEvidenceChain([{type:'birth',generation:0,label:'Child'},{type:'birth',generation:2,label:'Grandparent'}])[0].state,'missing'));
