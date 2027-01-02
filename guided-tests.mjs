import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {Q,HELP,screeningGroups,screeningPath,pruneScreenAnswers,assess}=require('./screening.js');
const {clampPage,worldPoint}=require('./guided.js');
test('standard descendant screening fits into three question groups',()=>{
 const groups=screeningGroups({ancestor:'yes',parent:'no'});
 assert.deepEqual(groups.map(g=>g.keys.length),[3,5,6]);
 assert.equal(new Set(groups.flatMap(g=>g.keys)).size,14);
});
test('parent citizenship route skips emigrant questions',()=>{
 const groups=screeningGroups({ancestor:'yes',parent:'yes'});
 assert.deepEqual(groups.map(g=>g.keys),[['country','ancestor','parent'],['evidence','circumstances','review','married']]);
});
test('no known ancestor still includes alternative grounds',()=>{
 const path=screeningPath({ancestor:'no',parent:'no'});
 assert.ok(path.includes('alternative'));assert.ok(!path.includes('when'));assert.ok(path.includes('married'));
});
test('changing parent citizenship removes stale emigrant facts',()=>{
 const result=pruneScreenAnswers({ancestor:'yes',parent:'yes',when:'after',place:'croatia',alternative:'no',evidence:'yes',review:'no',married:'yes'});
 assert.equal(result.when,undefined);assert.equal(result.place,undefined);assert.equal(result.alternative,undefined);assert.equal(result.evidence,'yes');
 assert.notEqual(assess(result).title,'Standard Article 11 route not supported');
});
test('pager bounds safely handle empty and deleted collections',()=>{
 assert.equal(clampPage(0,5,10),0);assert.equal(clampPage(16,5,4),3);assert.equal(clampPage(4,5,3),0);assert.equal(clampPage(10,5,-1),0);
});
test('map projection matches the generated Natural Earth coordinate system',()=>{
 const [x,y]=worldPoint(16.44,43.51);assert.ok(Math.abs(x-545.667)<.01);assert.ok(Math.abs(y-110.659)<.01);
 const [nx,ny]=worldPoint(174.76,-36.85);assert.ok(nx>x&&ny>y&&nx<=1000&&ny<=460);
});
test('all factual application fields appear in exactly one questionnaire group',()=>{
 const src=readFileSync(new URL('./preparation.mjs',import.meta.url),'utf8');
 const list=src.match(/const mainFields=([\s\S]*?);\nconst extraFields=([\s\S]*?);/);
 const groups=src.match(/const groups=([\s\S]*?);\nfunction markEdited/);
 assert.ok(list&&groups);
 // Both arrays are static literals maintained in the project's source. Parse only quoted field keys.
 const formKeys=[...list[1].matchAll(/\['([^']+)'\s*,/g),...list[2].matchAll(/\['([^']+)'\s*,/g)].map(m=>m[1]);
 const groupKeys=[...groups[1].matchAll(/\['[^']+'\s*,\s*'[^']+'\s*,\s*\[([^\]]+)\]\]/g)].flatMap(m=>[...m[1].matchAll(/'([^']+)'/g)].map(n=>n[1]));
 assert.equal(new Set(groupKeys).size,groupKeys.length);assert.deepEqual([...groupKeys].sort(),[...formKeys].sort());
});

test('every potentially confusing question has plain guidance and expandable examples',()=>{
  assert.deepEqual(Object.keys(HELP).sort(),Object.keys(Q).filter(k=>k!=='country').sort());
  for(const item of Object.values(HELP)){assert.ok(item.hint.length>20);assert.ok(item.examples.length>0)}
});
test('parent citizenship help makes the grandparent route clear',()=>{
  assert.match(HELP.parent.hint,/grandparent/);
  assert.ok(screeningPath({country:'au',ancestor:'yes',parent:'no'}).includes('relationship'));
  assert.ok(!screeningPath({country:'au',ancestor:'yes',parent:'yes'}).includes('relationship'));
});
test('complex exclusions list all three issues in everyday language',()=>{
  assert.equal(HELP.exception.conditions.length,3);
  assert.match(HELP.exception.conditions[0],/gave up/);
  assert.match(HELP.exception.conditions[1],/international agreement/);
  assert.match(HELP.exception.conditions[2],/domicile/);
});
test('positive or uncertain exception answer requires individual review, not refusal',()=>{
  const a={country:'au',ancestor:'yes',parent:'no',relationship:'grandparent',when:'before',place:'croatia',permanent:'yes',destination:'no',alternative:'no',evidence:'yes',review:'no',married:'no'};
  assert.equal(assess({...a,exception:'no'}).status,'go');
  assert.equal(assess({...a,exception:'yes'}).status,'review');
  assert.equal(assess({...a,exception:'unknown'}).status,'review');
  assert.equal(assess({...a,exception:'yes',when:'after'}).status,'stop');
});

test('promising assessment explains supporting facts and offers three preparation routes',()=>{
 const a={country:'au',ancestor:'yes',parent:'no',relationship:'grandparent',when:'before',place:'croatia',permanent:'yes',destination:'no',exception:'no',alternative:'no',evidence:'yes',review:'no',married:'no',licenceMatch:'yes',proofConfirmed:'yes'};
 const r=assess(a);assert.equal(r.verdict,'promising');assert.equal(r.canPrepare,true);
 assert.match(r.title,/promising/);assert.ok(r.strengths.some(x=>x.text.includes('grandparent')));assert.ok(r.strengths.some(x=>x.text.includes('8 October 1991')));assert.equal(r.nextSteps.length,3);
});
test('missing records do not become a legal barrier',()=>{
 const a={country:'nz',ancestor:'yes',parent:'no',relationship:'grandparent',when:'before',place:'croatia',permanent:'yes',destination:'no',exception:'no',alternative:'no',evidence:'some',review:'no',married:'no'};
 const r=assess(a);assert.equal(r.verdict,'evidence');assert.equal(r.status,'review');assert.equal(r.issues.length,0);assert.equal(r.canPrepare,true);assert.match(r.title,/promising/);
});
test('reported post-cutoff departure explains the barrier and never recommends paid prep',()=>{
 const a={country:'nz',ancestor:'yes',parent:'no',relationship:'grandparent',when:'after',place:'croatia',permanent:'yes',destination:'no',exception:'no',alternative:'no',evidence:'yes',review:'no',married:'no'};
 const r=assess(a);assert.equal(r.verdict,'barrier');assert.equal(r.canPrepare,false);assert.ok(r.issues.some(x=>x.includes('8 October 1991')));assert.equal(r.nextSteps[0].href,'pathways.html');
});
test('citizen parent gets a parent-specific explanation and guidance without irrelevant emigrant barriers',()=>{
 const r=assess({country:'au',ancestor:'no',parent:'yes',evidence:'yes',review:'no',married:'no'});
 assert.equal(r.verdict,'alternative');assert.equal(r.route,'origin');assert.equal(r.issues.length,0);assert.equal(r.nextSteps[0].href,'citizenship-through-parent.html');assert.equal(r.canPrepare,false);
});
test('unanswered or unclear cases never receive a promising result',()=>{
 assert.notEqual(assess({}).verdict,'promising');
 const r=assess({country:'nz',ancestor:'yes',parent:'no',relationship:'grandparent',when:'unknown',place:'croatia',permanent:'yes',destination:'no',exception:'no',alternative:'no',evidence:'yes',review:'no'});
 assert.equal(r.verdict,'check');assert.equal(r.canPrepare,false);
});
