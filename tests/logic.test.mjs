import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';

function setup() {
  const s = L.newState();
  s.kids.push(L.newKid({ id: 'a', name: 'Little', group: 'little', petSpecies: 'bunny', petName: 'Pip', jobIds: ['toys', 'shoes'], slot: 0 }));
  s.kids.push(L.newKid({ id: 'b', name: 'Big', group: 'big', petSpecies: 'puppy', petName: 'Rex', lockShape: 'star', jobIds: ['bed', 'bag', 'water'], slot: 1 }));
  return s;
}

test('days and weeks', () => {
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(L.addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(L.weekStart('2026-12-30'), '2026-12-28'); // Wednesday -> Monday
  assert.equal(L.weekStart('2027-01-03'), '2026-12-28'); // Sunday belongs to the same week
});

test('stages at 0, 7, 21, 45 good days', () => {
  assert.deepEqual([0, 6, 7, 20, 21, 44, 45, 300].map(L.stageFor), [0, 0, 1, 1, 2, 2, 3, 3]);
  assert.deepEqual(L.nextStage(5), { stage: 1, need: 2 });
  assert.equal(L.nextStage(45), null);
});

test('kid taps, parent says yes, good day only when every job is yes', () => {
  const s = setup();
  const d = '2026-12-30';
  assert.equal(L.kidToggle(s, 'a', 'toys', 1, d), 'waiting');
  assert.equal(L.jobState(s, 'a', d, 'toys'), 'waiting');
  assert.equal(L.kidToggle(s, 'a', 'toys', 2, d), 'todo'); // take it back
  L.kidToggle(s, 'a', 'toys', 3, d);
  let r = L.parentYes(s, 'a', d, 'toys');
  assert.deepEqual(r, { goodDay: false, grew: false });
  assert.equal(L.kidById(s, 'a').paths.tidy, 1);
  r = L.parentYes(s, 'a', d, 'shoes'); // parent can say yes even if the kid forgot to tap
  assert.equal(r.goodDay, true);
  assert.equal(L.kidById(s, 'a').goodDays, 1);
  // a second yes the same day does not count twice
  r = L.parentYes(s, 'a', d, 'shoes');
  assert.equal(L.kidById(s, 'a').goodDays, 1);
  assert.equal(L.kidToggle(s, 'a', 'toys', 9, d), 'yes'); // kid cannot undo a yes
});

test('not yet sends it back with no penalty', () => {
  const s = setup();
  const d = '2026-12-30';
  L.kidToggle(s, 'b', 'bed', 1, d);
  L.parentNotYet(s, 'b', d, 'bed');
  assert.equal(L.jobState(s, 'b', d, 'bed'), 'again');
  assert.equal(L.kidById(s, 'b').paths.tidy, 0);
  L.kidToggle(s, 'b', 'bed', 2, d);
  assert.equal(L.jobState(s, 'b', d, 'bed'), 'waiting');
});

test('undo a yes takes back the good day and the path point', () => {
  const s = setup();
  const d = '2026-12-30';
  for (const j of ['bed', 'bag', 'water']) L.parentYes(s, 'b', d, j);
  const k = L.kidById(s, 'b');
  assert.equal(k.goodDays, 1);
  assert.equal(k.paths.garden, 1);
  L.parentUndoYes(s, 'b', d, 'water');
  assert.equal(k.goodDays, 0);
  assert.equal(k.paths.garden, 0);
  assert.equal(L.dayRec(s, 'b', d).good, false);
});

test('growing up: 7 good days makes a Little', () => {
  const s = setup();
  let day = '2027-01-01', grewAt = null;
  for (let i = 1; i <= 8; i++) {
    L.parentYes(s, 'a', day, 'toys');
    const r = L.parentYes(s, 'a', day, 'shoes');
    if (r.grew) grewAt = i;
    day = L.addDays(day, 1);
  }
  assert.equal(grewAt, 7);
  assert.equal(L.stageFor(L.kidById(s, 'a').goodDays), 1);
});

test('both kids grow at the same pace whatever the job count', () => {
  const s = setup();
  let day = '2027-01-01';
  for (let i = 0; i < 21; i++) {
    for (const j of ['toys', 'shoes']) L.parentYes(s, 'a', day, j);
    for (const j of ['bed', 'bag', 'water']) L.parentYes(s, 'b', day, j);
    day = L.addDays(day, 1);
  }
  assert.equal(L.kidById(s, 'a').goodDays, 21);
  assert.equal(L.kidById(s, 'b').goodDays, 21);
  const g = L.garden(s);
  assert.equal(g.flowers.length, 42);
  assert.equal(g.together, 21);
});

test('pending shows today and yesterday only', () => {
  const s = setup();
  L.kidToggle(s, 'a', 'toys', 1, '2026-12-28');
  L.kidToggle(s, 'a', 'toys', 1, '2026-12-29');
  L.kidToggle(s, 'a', 'shoes', 1, '2026-12-30');
  const p = L.pendingFor(s, 'a', '2026-12-30');
  assert.deepEqual(p.map((x) => x.day).sort(), ['2026-12-29', '2026-12-30']);
});

test('two stickers a week, per kid', () => {
  const s = setup();
  assert.equal(L.giveSticker(s, 'a', 'star', 'kind to your brother', '2026-12-28'), true);
  assert.equal(L.giveSticker(s, 'a', 'heart', '', '2026-12-30'), true);
  assert.equal(L.giveSticker(s, 'a', 'moon', '', '2027-01-03'), false); // still the same week
  assert.equal(L.giveSticker(s, 'b', 'moon', '', '2027-01-03'), true);
  assert.equal(L.giveSticker(s, 'a', 'moon', '', '2027-01-04'), true); // new week
});

test('changing the job list re-checks today', () => {
  const s = setup();
  const d = '2026-12-30';
  L.parentYes(s, 'b', d, 'bed');
  L.parentYes(s, 'b', d, 'bag');
  L.kidById(s, 'b').jobIds = ['bed', 'bag'];
  const r = L.recheckDay(s, 'b', d);
  assert.equal(r.goodDay, true);
  assert.equal(L.kidById(s, 'b').goodDays, 1);
});

test('backup check', () => {
  assert.equal(!!L.validState(setup()), true);
  assert.equal(!!L.validState({ v: 2 }), false);
});
