import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {Q,HELP,screeningGroups,screeningPath,pruneScreenAnswers,assess}=require('./screening.js');
const {clampPage,worldPoint}=require('./guided.js');
test('standard descendant screening fits into three question groups',()=>{
 const groups=screeningGroups({ancestor:'yes',parent:'no'});
 assert.deepEqual(groups.map(g=>g.keys.length),[3,5,5]);
 assert.equal(new Set(groups.flatMap(g=>g.keys)).size,13);
});
test('parent citizenship route skips emigrant questions',()=>{
 const groups=screeningGroups({ancestor:'yes',parent:'yes'});
 assert.deepEqual(groups.map(g=>g.keys),[['country','ancestor','parent'],['evidence','review','married']]);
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
