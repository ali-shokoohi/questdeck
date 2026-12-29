import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {session} from '../skills/questdeck/assets/runtime/state.js';

const deck = JSON.parse(readFileSync(new URL('fixtures/valid.json', import.meta.url)));
deck.scenes[1].choices.push({id:'reward', to:'c', requires:'cold', points:2});

test('double and stale events cannot grant credit after retry', () => {
  const g = session(deck), epoch = g.epoch;
  assert.ok(g.choose('cold', epoch));
  assert.equal(g.choose('cold', epoch), false);
  g.back();
  assert.equal(g.choose('cold', epoch), false);
  assert.equal(g.score, 0);
});
test('branch rollback removes unlock, points and completion', () => {
  const g = session(deck);
  g.choose('cold'); g.choose('reward');
  assert.equal(g.score, 3); assert.ok(g.complete);
  g.back(); g.back(); g.choose('hot');
  assert.equal(g.choose('reward'), false);
  assert.equal(g.score, 0); assert.ok(!g.complete);
  g.choose('done'); g.reset();
  assert.equal(g.scene.id, 'a'); assert.deepEqual(g.history, []);
});
test('intentional loop erases suffix, revisits cannot farm points', () => {
  const g = session(deck);
  g.choose('cold'); g.choose('again'); g.choose('cold');
  assert.equal(g.score, 1); assert.equal(g.history.length, 1);
});
test('forged, corrupt and foreign saves rejected atomically', () => {
  const g = session(deck); g.choose('cold');
  const saved = g.export();
  for (const bad of ['{', saved.replace('trial','other'), saved.replace('cold','reward'), saved.replace('"cold"','"hot","reward"')]) {
    assert.equal(g.restore(bad), false); assert.equal(g.export(), saved);
  }
  g.reset(); assert.ok(g.restore(saved)); assert.equal(g.score, 1);
});
test('storage failures and reload', () => {
  const m = new Map(), open = () => ({getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)});
  session(deck, open).choose('cold');
  assert.equal(session(deck, open).score, 1);
  m.set('questdeck:1:trial','oops');
  assert.equal(session(deck, open).scene.id,'a');
  const g = session(deck, () => {throw Error('denied')});
  g.choose('cold'); assert.equal(g.score,1);
});
test('presenter preview never adds credit', () => {
  assert.equal(session(deck).jump('c'),false);
  const g = session({...deck,presenter:true});
  g.jump('a'); g.choose('cold'); g.choose('reward');
  assert.equal(g.score,0); assert.equal(g.complete,false);
  g.reset(); assert.ok(!g.preview);
});
test('presenter can recover the original path without storage',()=>{
  const game=session({version:1,id:'demo',entry:'start',presenter:true,scenes:[
    {id:'start',choices:[{id:'ok',to:'end',points:1}]},{id:'end',end:true}
  ]});
  game.choose('ok');game.jump('start');game.jump('end');
  assert.equal(game.score,0);assert.equal(game.resume(),true);
  assert.equal(game.complete,true);assert.equal(game.score,1);
});
