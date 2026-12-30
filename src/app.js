// Family Garden: boot, routes, taps and saving.

import * as L from './logic.js';
import * as store from './store.js';
import { DEFAULT_JOBS, jobById } from './jobs.js';
import { whoView, lockView, kidView, pinView, parentView, setupView, toastView } from './views.js';

const PARENT_IDLE_MS = 5 * 60 * 1000;
const app = document.getElementById('app');

const blankKid = (slot) => ({ name: '', group: slot === 0 ? 'little' : 'big', petSpecies: slot === 0 ? 'bunny' : 'puppy', petName: '', lockShape: 'star' });

const S = {
  st: null,
  parentOpen: false, parentAt: 0,
  unlocked: null,
  pin: '', pinMsg: '', pinTries: 0, pinWaitUntil: 0,
  lockMsg: '',
  setup: { step: 0, appName: '', pin1: '', pin2: '', kids: [blankKid(0), blankKid(1)], count: 2, msg: '' },
  stickerFor: null, stickerShape: 'star', stickerNote: '',
  cjTitle: '', cjPath: 'helper',
  newpin1: '', newpin2: '', pinChangeMsg: '',
  restoreMsg: '',
  bounce: null, toast: '', toastTimer: null,
  lastDay: L.dayKey(),
};

const today = () => L.dayKey();
const route = () => { const h = location.hash.replace(/^#\/?/, ''); return h ? h.split('/') : []; };
const go = (h) => { if (location.hash !== h) location.hash = h; else render(); };
const swap = (h) => { location.replace(h); render(); };
const uid = () => Math.random().toString(36).slice(2, 10);

function save() { store.save(S.st); }
function toast(msg) {
  S.toast = msg;
  clearTimeout(S.toastTimer);
  S.toastTimer = setTimeout(() => { S.toast = ''; render(); }, 2600);
}

// ---------- render ----------
function render() {
  const r = route();
  const setupDone = !!(S.st && S.st.parent && S.st.kids.length);
  if (!setupDone && r[0] !== 'setup') return swap('#/setup');
  if (setupDone && r[0] === 'setup') return swap('#/');
  if (!r.length) { S.parentOpen = false; S.unlocked = null; S.stickerFor = null; }
  if (r[0] === 'parent' && !S.parentOpen) return swap('#/pin');
  if (r[0] === 'pin' && S.parentOpen) return swap('#/parent/today');

  let html = '';
  if (r[0] === 'setup') html = setupView(S);
  else if (!r.length) html = whoView(S);
  else if (r[0] === 'lock' || r[0] === 'kid') {
    const k = L.kidById(S.st, r[1]);
    if (!k) return swap('#/');
    if (r[0] === 'kid' && k.lockShape && S.unlocked !== k.id) return swap(`#/lock/${k.id}`);
    if (r[0] === 'lock' && (!k.lockShape || S.unlocked === k.id)) return swap(`#/kid/${k.id}`);
    html = r[0] === 'lock' ? lockView(S, k) : kidView(S, k, today());
  } else if (r[0] === 'pin') html = pinView(S);
  else if (r[0] === 'parent') html = parentView(S, ['today', 'kids', 'backup'].includes(r[1]) ? r[1] : 'today', today());
  else return swap('#/');

  app.innerHTML = html + toastView(S);
  S.bounce = null;
  document.title = S.st ? S.st.appName : 'Family Garden';
}

// ---------- setup ----------
async function setupNext() {
  const s = S.setup;
  s.msg = '';
  if (s.step === 1) {
    if (!/^\d{4}$/.test(s.pin1)) { s.msg = 'Use exactly 4 numbers.'; return render(); }
    if (s.pin1 !== s.pin2) { s.msg = "The two PINs don't match."; return render(); }
  }
  if (s.step === 2 || s.step === 3) {
    const k = s.kids[s.step - 2];
    k.name = k.name.trim(); k.petName = k.petName.trim();
    if (!k.name) { s.msg = 'Type a name.'; return render(); }
    if (!k.petName) { s.msg = 'Give the pet a name, or tap one of the ideas.'; return render(); }
    if (s.step === 3) s.count = 2;
  }
  s.step = s.step === 2 && s.count === 1 ? 4 : Math.min(4, s.step + 1);
  render();
  window.scrollTo(0, 0);
}

async function setupFinish() {
  const s = S.setup;
  const st = L.newState();
  st.appName = s.appName.trim() || 'Family Garden';
  const salt = store.newSalt();
  st.parent = { salt, hash: await store.hashPin(s.pin1, salt) };
  s.kids.slice(0, s.count).forEach((k, i) => {
    st.kids.push(L.newKid({ id: uid(), name: k.name, group: k.group, petSpecies: k.petSpecies, petName: k.petName, lockShape: k.group === 'big' ? k.lockShape : null, jobIds: DEFAULT_JOBS[k.group].slice(), slot: i }));
  });
  S.st = st;
  await store.flush();
  store.save(st);
  await store.flush();
  store.askToKeep();
  S.setup = { step: 0, appName: '', pin1: '', pin2: '', kids: [blankKid(0), blankKid(1)], count: 2, msg: '' };
  swap('#/');
}

// ---------- parent PIN ----------
async function pinKey(k) {
  if (Date.now() < S.pinWaitUntil) { S.pinMsg = 'Too many tries. Wait a moment.'; return render(); }
  if (k === 'del') S.pin = S.pin.slice(0, -1);
  else if (S.pin.length < 4) S.pin += k;
  S.pinMsg = '';
  if (S.pin.length === 4) {
    const ok = (await store.hashPin(S.pin, S.st.parent.salt)) === S.st.parent.hash;
    S.pin = '';
    if (ok) {
      S.pinTries = 0; S.parentOpen = true; S.parentAt = Date.now();
      return swap('#/parent/today');
    }
    S.pinTries += 1;
    if (S.pinTries >= 5) { S.pinWaitUntil = Date.now() + 30000; S.pinTries = 0; S.pinMsg = 'Too many tries. Wait 30 seconds.'; }
    else S.pinMsg = 'Not that one. Try again.';
  }
  render();
}

function lockParent() {
  if (!S.parentOpen) return;
  S.parentOpen = false; S.stickerFor = null;
  if (route()[0] === 'parent') swap('#/');
}

// ---------- kid editing ----------
function setGroup(k, g) {
  k.group = g;
  k.lockShape = g === 'big' ? (k.lockShape || 'star') : null;
  k.jobIds = k.jobIds.filter((id) => { const j = jobById(id); return !j || j.groups.includes(g); }).slice(0, L.MAX_JOBS[g]);
  if (!k.jobIds.length) k.jobIds = DEFAULT_JOBS[g].slice();
}

// ---------- taps ----------
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === 'restore') return; // file input handles itself
  if (S.parentOpen) S.parentAt = Date.now();
  const st = S.st;
  const kid = () => L.kidById(st, el.dataset.kid || el.dataset.id);
  const setupKid = () => S.setup.kids[Number(el.dataset.i)];

  switch (act) {
    // setup
    case 's-next': return setupNext();
    case 's-back': S.setup.msg = ''; S.setup.step = S.setup.step === 4 && S.setup.count === 1 ? 2 : Math.max(0, S.setup.step - 1); return render();
    case 's-one': S.setup.count = 1; S.setup.step = 4; S.setup.msg = ''; return render();
    case 's-finish': return setupFinish();
    case 's-group': setupKid().group = el.dataset.val; return render();
    case 's-species': setupKid().petSpecies = el.dataset.val; return render();
    case 's-shape': setupKid().lockShape = el.dataset.val; return render();
    case 's-petname': setupKid().petName = el.dataset.val; return render();

    // who's playing
    case 'home': S.lockMsg = ''; return go('#/');
    case 'go-parent': S.pin = ''; S.pinMsg = ''; return go('#/pin');
    case 'pick-kid': {
      const k = kid();
      S.lockMsg = '';
      return go(k.lockShape ? `#/lock/${k.id}` : `#/kid/${k.id}`);
    }
    case 'try-shape': {
      const k = L.kidById(st, route()[1]);
      if (el.dataset.shape === k.lockShape) { S.unlocked = k.id; S.lockMsg = ''; return swap(`#/kid/${k.id}`); }
      S.lockMsg = 'Not that one. Try again!';
      return render();
    }

    // kid screens
    case 'did-it': {
      const k = L.kidById(st, route()[1]);
      const res = L.kidToggle(st, k.id, el.dataset.job);
      if (res === 'waiting') S.bounce = k.id;
      save(); return render();
    }
    case 'seen-stage': { const k = kid(); k.seenStage = L.stageFor(k.goodDays); save(); return render(); }
    case 'seen-sticker': { const k = kid(); k.stickerSeen = k.stickers.length; save(); return render(); }

    // parent PIN
    case 'pin-key': return pinKey(el.dataset.k);

    // parent: today
    case 'p-yes': {
      const k = kid();
      const r = L.parentYes(st, k.id, el.dataset.day, el.dataset.job);
      save();
      if (r.grew) toast(`${k.petName} grew up! ${k.name} will see it next time.`);
      else if (r.goodDay) toast(`Good day for ${k.name}. A flower was planted.`);
      return render();
    }
    case 'p-notyet': L.parentNotYet(st, el.dataset.kid, el.dataset.day, el.dataset.job); save(); return render();
    case 'p-undo': L.parentUndoYes(st, el.dataset.kid, el.dataset.day, el.dataset.job); save(); return render();
    case 'sticker-open': S.stickerFor = el.dataset.kid; S.stickerShape = 'star'; S.stickerNote = ''; return render();
    case 'sticker-shape': S.stickerShape = el.dataset.shape; return render();
    case 'sticker-cancel': S.stickerFor = null; return render();
    case 'sticker-give': {
      const k = kid();
      if (L.giveSticker(st, k.id, S.stickerShape, S.stickerNote.trim(), today())) { toast(`Sticker given. ${k.name} will see it next time.`); save(); }
      else toast('Both stickers are used for this week.');
      S.stickerFor = null;
      return render();
    }

    // parent: kids & jobs
    case 'k-group': { const k = kid(); setGroup(k, el.dataset.val); L.recheckDay(st, k.id, today()); save(); return render(); }
    case 'k-species': kid().petSpecies = el.dataset.val; save(); return render();
    case 'k-shape': kid().lockShape = el.dataset.val || null; save(); return render();
    case 'k-add': {
      const slot = st.kids[0] ? 1 - st.kids[0].slot : 0;
      st.kids.push(L.newKid({ id: uid(), name: 'New kid', group: 'big', petSpecies: 'kitten', petName: 'Coco', lockShape: 'star', jobIds: DEFAULT_JOBS.big.slice(), slot }));
      save(); return render();
    }
    case 'k-remove': {
      const k = kid();
      if (!confirm(`Remove ${k.name}, their pet and their flowers? This can't be undone unless you have a backup.`)) return;
      st.kids = st.kids.filter((x) => x.id !== k.id);
      for (const d of Object.values(st.days)) delete d[k.id];
      save(); return render();
    }
    case 'cj-add': {
      const title = S.cjTitle.trim();
      if (!title) { toast('Type the job first.'); return render(); }
      st.customJobs.push({ id: 'c' + uid(), title, short: title, path: S.cjPath });
      S.cjTitle = '';
      save(); toast('Job added. Tick it for a kid to use it.');
      return render();
    }
    case 'cj-remove': {
      const id = el.dataset.id;
      st.customJobs = st.customJobs.filter((j) => j.id !== id);
      for (const k of st.kids) k.jobIds = k.jobIds.filter((x) => x !== id);
      save(); return render();
    }
    case 'pin-change': {
      if (!/^\d{4}$/.test(S.newpin1)) S.pinChangeMsg = 'Use exactly 4 numbers.';
      else if (S.newpin1 !== S.newpin2) S.pinChangeMsg = "The two PINs don't match.";
      else {
        const salt = store.newSalt();
        st.parent = { salt, hash: await store.hashPin(S.newpin1, salt) };
        S.newpin1 = S.newpin2 = '';
        S.pinChangeMsg = 'New PIN saved.';
        save();
      }
      return render();
    }

    // parent: backup
    case 'backup': {
      st.lastBackup = Date.now();
      await store.flush();
      const url = URL.createObjectURL(store.backupBlob(st));
      const a = document.createElement('a');
      a.href = url; a.download = `family-garden-backup-${today()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      save(); toast('Backup saved to Downloads.');
      return render();
    }
    case 'wipe': {
      if (!confirm('Erase everything on this device? Every kid, pet, job and flower will be gone.')) return;
      if (!confirm('Last check: erase everything? Only a backup file can bring it back.')) return;
      await store.wipe();
      S.st = null; S.parentOpen = false;
      return swap('#/setup');
    }
  }
});

// ---------- typing ----------
document.addEventListener('input', (e) => {
  const el = e.target;
  if (S.parentOpen) S.parentAt = Date.now();
  if (el.dataset.setup) { S.setup[el.dataset.setup] = el.value; return; }
  if (el.dataset.setupKid) { S.setup.kids[Number(el.dataset.i)][el.dataset.setupKid] = el.value; return; }
  const inp = el.dataset.input;
  if (inp === 'hard') { L.setHard(S.st, el.dataset.kid, today(), el.value); save(); }
  else if (inp === 'sticker-note') S.stickerNote = el.value;
  else if (inp === 'cj-title') S.cjTitle = el.value;
  else if (inp === 'cj-path') S.cjPath = el.value;
  else if (inp === 'newpin1') S.newpin1 = el.value;
  else if (inp === 'newpin2') S.newpin2 = el.value;
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  const st = S.st;
  if (el.dataset.field) {
    const v = el.value.trim();
    if (el.dataset.field === 'appName') { st.appName = v || 'Family Garden'; save(); return render(); }
    const k = L.kidById(st, el.dataset.kid);
    if (!v) { render(); return; }
    k[el.dataset.field] = v;
    save(); return render();
  }
  if (el.dataset.jobtoggle) {
    const k = L.kidById(st, el.dataset.kid);
    const id = el.dataset.jobtoggle;
    if (el.checked && !k.jobIds.includes(id) && k.jobIds.length < L.MAX_JOBS[k.group]) k.jobIds.push(id);
    if (!el.checked) {
      if (k.jobIds.length <= 1) { toast('Each kid needs at least one job.'); return render(); }
      k.jobIds = k.jobIds.filter((x) => x !== id);
    }
    const r = L.recheckDay(st, k.id, today());
    if (r.goodDay) toast(`That makes today a good day for ${k.name}.`);
    save(); return render();
  }
  if (el.dataset.act === 'restore' && el.files && el.files[0]) {
    const text = await el.files[0].text();
    const res = store.readBackup(text);
    if (!res.ok) { S.restoreMsg = res.why; return render(); }
    const when = res.exportedAt ? new Date(res.exportedAt).toLocaleDateString() : 'an unknown day';
    if (!confirm(`Replace everything here with the backup from ${when}? It has ${res.state.kids.length} kid(s).`)) { el.value = ''; return; }
    S.st = res.state;
    save(); await store.flush();
    S.restoreMsg = `Restored the backup from ${when}.`;
    return render();
  }
});

// ---------- keep things tidy ----------
setInterval(() => {
  if (S.parentOpen && Date.now() - S.parentAt > PARENT_IDLE_MS) lockParent();
  if (S.lastDay !== today()) { S.lastDay = today(); render(); }
}, 20000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { store.flush(); lockParent(); }
  else if (S.lastDay !== today()) { S.lastDay = today(); render(); }
});
window.addEventListener('pagehide', () => store.flush());
window.addEventListener('hashchange', render);

// ---------- start ----------
(async function boot() {
  S.st = await store.load();
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Offline mode not available', err));
  }
})();
