import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const load = name => vm.runInNewContext(readFileSync(`examples/${name}/views.js`,'utf8')+'\n;model',{views:{}});
test('overlapping checks, serial check, conflict and duplicate events',()=>{
  const simulate = load('lab');
  assert.equal(simulate('ABAB',false).rows.length,2);
  assert.equal(simulate('BBAA',false).rows.length,1);
  const guarded = simulate('BAABB',true);
  assert.equal(guarded.rows.length,1); assert.equal(guarded.conflict,'B');
  assert.equal(guarded.trace.length,4);
});
test('budget cap, marginal return and balanced objective',()=>{
  const assess = load('strategy');
  assert.throws(()=>assess([60,30,15])); assert.throws(()=>assess([-5,50,55]));
  const a = assess([40,35,25]), b = assess([45,30,25]);
  assert.equal(a.left,0); assert.equal(b.adopt-a.adopt,3);
  assert.equal(b.retain-a.retain,-2.5);
  assert.equal(a.floor,Math.min(a.adopt,a.retain));
});
