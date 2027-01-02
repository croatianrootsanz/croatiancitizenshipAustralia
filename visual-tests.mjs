import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
const require=createRequire(import.meta.url),{Q}=require('./screening.js'),{visualFor,photoTiles}=require('./question-visuals.js'),geography=require('./question-geography.js');
test('visual context exists for every question and every selection',()=>{
 for(const [key,[,options]] of Object.entries(Q)) {
  for(const v of [undefined,...options.map(([v])=>v)]) {
   const m=visualFor(key,{},v);
   assert.ok(m.title&&m.caption);
   if(m.kind==='photo')assert.ok(photoTiles[m.key],key+': '+v);
   if(m.kind==='map')assert.ok(geography[m.key]?.length,key+': '+v);
  }
 }
});
test('answer changes preview map without changing the existing answer object',()=>{
 const answers={country:'au'};
 assert.equal(visualFor('country',answers).key,'au');
 assert.equal(visualFor('country',answers,'nz').key,'nz');
 assert.equal(answers.country,'au');
});
test('family generations have distinct portraits',()=>{
 assert.deepEqual(['parent','grandparent','great','earlier'].map(v=>visualFor('relationship',{},v).key),['parents','grandparents','great','archive']);
});
test('1991 marker uses the exact cutoff for both answer states',()=>{
 for(const v of ['before','after','unknown']){const m=visualFor('when',{},v);assert.equal(m.title,'8 October 1991');assert.equal(m.date,true);}
});
test('sensitive legal and special-family answers do not visually label or distinguish people',()=>{
 assert.deepEqual(visualFor('review',{},'yes'),visualFor('review',{},'no'));
 assert.deepEqual(visualFor('circumstances',{},'adopted'),visualFor('circumstances',{},'deceased'));
});
test('modern map distinguishes Croatia without asserting historical boundaries',()=>{
 assert.ok(geography.hr.some(([kind])=>kind==='croatia'));
 assert.match(visualFor('place').caption,/historical/i);
 assert.ok(existsSync(new URL('./question-photo-atlas.webp',import.meta.url)));
});
