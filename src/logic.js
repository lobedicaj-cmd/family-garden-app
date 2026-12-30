// Pure rules for the app: days, jobs, parent Yes, good days, growth, paths,
// stickers and the family garden. No screen code here, so it can be tested in Node.

import { jobById } from './jobs.js';

export const STAGE_AT = [0, 7, 21, 45]; // good days needed to reach Baby, Little, Big, Grown
export const PATHS = ['helper', 'tidy', 'garden', 'maker'];
export const STICKERS_PER_WEEK = 2;
export const MAX_JOBS = { little: 3, big: 6 };

// ---------- days ----------
const pad = (n) => String(n).padStart(2, '0');
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function parseDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(key, n) {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
// Monday that starts the week holding this day
export function weekStart(key) {
  const d = parseDay(key);
  const back = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - back);
  return dayKey(d);
}

// ---------- state ----------
export function newState() {
  return {
    v: 1,
    createdAt: Date.now(),
    appName: 'Family Garden',
    parent: null,          // { salt, hash }
    kids: [],
    customJobs: [],
    days: {},              // { [day]: { [kidId]: { jobs: { [jobId]: { done, yes } }, good, hard } } }
    lastBackup: null,
  };
}

export function newKid({ id, name, group, petSpecies, petName, lockShape, jobIds, slot }) {
  return {
    id, name, group, petSpecies, petName,
    lockShape: group === 'big' ? (lockShape || null) : null,
    jobIds: jobIds || [],
    slot: slot ?? 0,
    goodDays: 0,
    seenStage: 0,
    paths: { helper: 0, tidy: 0, garden: 0, maker: 0 },
    stickers: [],          // { at, day, shape, note }
    stickerSeen: 0,
  };
}

export const kidById = (s, id) => s.kids.find((k) => k.id === id);
export const jobOf = (s, id) => jobById(id) || s.customJobs.find((j) => j.id === id);

export function dayRec(s, kidId, day, create = false) {
  if (!s.days[day]) { if (!create) return null; s.days[day] = {}; }
  if (!s.days[day][kidId]) { if (!create) return null; s.days[day][kidId] = { jobs: {}, good: false, hard: '' }; }
  return s.days[day][kidId];
}
function jobRec(rec, jobId) {
  if (!rec.jobs[jobId]) rec.jobs[jobId] = { done: null, yes: null, again: false };
  return rec.jobs[jobId];
}

// ---------- stages ----------
export function stageFor(goodDays) {
  let s = 0;
  for (let i = 0; i < STAGE_AT.length; i++) if (goodDays >= STAGE_AT[i]) s = i;
  return s;
}
export function nextStage(goodDays) {
  const s = stageFor(goodDays);
  if (s >= 3) return null;
  return { stage: s + 1, need: STAGE_AT[s + 1] - goodDays };
}

// ---------- a kid's day ----------
// 'todo' | 'again' (a parent said not yet) | 'waiting' (kid said done) | 'yes'
export function jobState(s, kidId, day, jobId) {
  const r = dayRec(s, kidId, day);
  const j = r && r.jobs[jobId];
  if (!j) return 'todo';
  if (j.yes) return 'yes';
  if (j.done) return 'waiting';
  return j.again ? 'again' : 'todo';
}

export function todayList(s, kidId, day) {
  const k = kidById(s, kidId);
  return k.jobIds.map((id) => ({ job: jobOf(s, id), id, state: jobState(s, kidId, day, id) })).filter((x) => x.job);
}

// Kid taps "I did it!" (or taps again to take it back, before a parent says yes)
export function kidToggle(s, kidId, jobId, now = Date.now(), day = dayKey(new Date(now))) {
  const rec = dayRec(s, kidId, day, true);
  const j = jobRec(rec, jobId);
  if (j.yes) return 'yes';
  j.done = j.done ? null : now;
  if (j.done) j.again = false;
  return j.done ? 'waiting' : 'todo';
}

function allYes(s, kid, rec) {
  return kid.jobIds.length > 0 && kid.jobIds.every((id) => rec.jobs[id] && rec.jobs[id].yes);
}

// Parent taps Yes. Returns { goodDay, grew } so the screen can celebrate.
export function parentYes(s, kidId, day, jobId, now = Date.now()) {
  const kid = kidById(s, kidId);
  const rec = dayRec(s, kidId, day, true);
  const j = jobRec(rec, jobId);
  if (j.yes) return { goodDay: false, grew: false };
  if (!j.done) j.done = now;
  j.yes = now;
  const job = jobOf(s, jobId);
  if (job && kid.paths[job.path] !== undefined) kid.paths[job.path] += 1;
  let goodDay = false, grew = false;
  if (!rec.good && allYes(s, kid, rec)) {
    const before = stageFor(kid.goodDays);
    rec.good = true;
    kid.goodDays += 1;
    goodDay = true;
    grew = stageFor(kid.goodDays) > before;
  }
  return { goodDay, grew };
}

// Parent taps "Not yet": the job goes back to the kid's list, no penalty.
export function parentNotYet(s, kidId, day, jobId) {
  const rec = dayRec(s, kidId, day);
  if (!rec || !rec.jobs[jobId] || rec.jobs[jobId].yes) return;
  rec.jobs[jobId].done = null;
  rec.jobs[jobId].again = true;
}

// Parent takes back a Yes given by mistake.
export function parentUndoYes(s, kidId, day, jobId) {
  const kid = kidById(s, kidId);
  const rec = dayRec(s, kidId, day);
  if (!rec || !rec.jobs[jobId] || !rec.jobs[jobId].yes) return;
  rec.jobs[jobId].yes = null;
  const job = jobOf(s, jobId);
  if (job && kid.paths[job.path] > 0) kid.paths[job.path] -= 1;
  if (rec.good) {
    rec.good = false;
    kid.goodDays = Math.max(0, kid.goodDays - 1);
    if (kid.seenStage > stageFor(kid.goodDays)) kid.seenStage = stageFor(kid.goodDays);
  }
}

// After the job list changes, today may now count as done (or not).
// Only today is re-checked; past days keep what they earned.
export function recheckDay(s, kidId, day) {
  const kid = kidById(s, kidId);
  const rec = dayRec(s, kidId, day);
  if (!rec || rec.good) return { goodDay: false, grew: false };
  if (allYes(s, kid, rec)) {
    const before = stageFor(kid.goodDays);
    rec.good = true;
    kid.goodDays += 1;
    return { goodDay: true, grew: stageFor(kid.goodDays) > before };
  }
  return { goodDay: false, grew: false };
}

export function setHard(s, kidId, day, text) {
  const rec = dayRec(s, kidId, day, true);
  rec.hard = String(text || '').slice(0, 400);
}

// Jobs waiting for a parent, today and yesterday (for bedtime or next-morning checks)
export function pendingFor(s, kidId, today) {
  const out = [];
  for (const day of [today, addDays(today, -1)]) {
    const rec = dayRec(s, kidId, day);
    if (!rec) continue;
    for (const [jobId, j] of Object.entries(rec.jobs)) {
      if (j.done && !j.yes && jobOf(s, jobId)) out.push({ day, jobId });
    }
  }
  return out;
}

// ---------- stickers ----------
export function stickersThisWeek(kid, today) {
  const ws = weekStart(today);
  return kid.stickers.filter((x) => x.day >= ws && x.day <= addDays(ws, 6)).length;
}
export function giveSticker(s, kidId, shape, note, today, now = Date.now()) {
  const kid = kidById(s, kidId);
  if (stickersThisWeek(kid, today) >= STICKERS_PER_WEEK) return false;
  kid.stickers.push({ at: now, day: today, shape, note: String(note || '').slice(0, 80) });
  return true;
}

// ---------- family garden ----------
// One flower per good day, in that kid's color. A day when every kid had a good day adds a butterfly.
export function garden(s) {
  const flowers = [];
  let together = 0;
  const days = Object.keys(s.days).sort();
  for (const day of days) {
    let all = s.kids.length > 0;
    for (const kid of s.kids) {
      const rec = s.days[day][kid.id];
      if (rec && rec.good) flowers.push(kid.slot);
      else all = false;
    }
    if (all && s.kids.length > 1) together += 1;
  }
  return { flowers, together };
}

// ---------- paths ----------
export const PATH_STEP = 20; // jobs in a path for each path item (shown after Grown)
export function pathProgress(kid) {
  return PATHS.map((p) => ({ path: p, count: kid.paths[p] || 0, toward: (kid.paths[p] || 0) % PATH_STEP, items: Math.floor((kid.paths[p] || 0) / PATH_STEP) }));
}

// ---------- backup ----------
export function validState(x) {
  return x && typeof x === 'object' && x.v === 1 && Array.isArray(x.kids) && x.days && typeof x.days === 'object';
}
