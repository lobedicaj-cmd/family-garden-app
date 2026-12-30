// Screen templates. Every bit of text a person typed goes through esc().

import { petSVG, SPECIES } from './pets.js';
import { JOBS, PATH_INFO, SHAPES, icon, shapeSVG } from './jobs.js';
import * as L from './logic.js';
import { tipFor } from './tips.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SPECIES_IDS = ['puppy', 'kitten', 'bunny', 'panda'];
const SHAPE_IDS = ['star', 'heart', 'moon', 'triangle'];
export const KID_COLORS = ['#F2994A', '#8E6CF0'];
export const PET_NAMES = ['Mochi', 'Biscuit', 'Pip', 'Coco', 'Sunny', 'Bean', 'Lulu', 'Bolt'];

const stageOf = (k) => L.stageFor(k.goodDays);
const stageName = (k, st = stageOf(k)) => SPECIES[k.petSpecies].stages[st];
const pet = (k, size, st = stageOf(k)) => petSVG(k.petSpecies, st, { size, title: `${k.petName}, ${stageName(k, st)}` }).replace('role="img"', `role="img" aria-label="${esc(k.petName)}, ${esc(stageName(k, st))}"`).replace(/<title>.*?<\/title>/, '');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function bar({ left = '', title = '', right = '' } = {}) {
  return `<header class="bar"><div class="bar-l">${left}</div><div class="bar-t">${title}</div><div class="bar-r">${right}</div></header>`;
}
const backBtn = (label = 'Back', act = 'home') => `<button class="btn ghost" data-act="${act}">${icon('back', 20)}<span>${label}</span></button>`;

// ---------- family garden ----------
function flowerSVG(slot, i) {
  const c = KID_COLORS[slot % 2];
  const sway = (i % 3) - 1;
  if (slot % 2 === 0) {
    // round daisy
    return `<svg class="fl" width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 38 C15 30 ${15 + sway} 24 15 18" stroke="#3C8A4E" stroke-width="2.4" fill="none" stroke-linecap="round"></path><path d="M15 31 c-6 -1 -8 -5 -8 -7 c4 0 7 2 8 7z" fill="#5DB063" stroke="#1F2D3A" stroke-width="1.2"></path>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="15" cy="9" rx="4" ry="6" fill="${c}" stroke="#1F2D3A" stroke-width="1.2" transform="rotate(${a} 15 15)"></ellipse>`).join('')}<circle cx="15" cy="15" r="3.6" fill="#FFE08A" stroke="#1F2D3A" stroke-width="1.2"></circle></svg>`;
  }
  // tulip
  return `<svg class="fl" width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 38 C15 32 ${15 + sway} 26 15 19" stroke="#3C8A4E" stroke-width="2.4" fill="none" stroke-linecap="round"></path><path d="M15 32 c6 -1 8 -5 8 -7 c-4 0 -7 2 -8 7z" fill="#5DB063" stroke="#1F2D3A" stroke-width="1.2"></path><path d="M7 7 L11 11 L15 5 L19 11 L23 7 L23 14 C23 19 19 21 15 21 C11 21 7 19 7 14 Z" fill="${c}" stroke="#1F2D3A" stroke-width="1.3" stroke-linejoin="round"></path></svg>`;
}
const butterflySVG = `<svg class="bf" width="28" height="24" viewBox="0 0 28 24" aria-hidden="true"><path d="M14 12 C10 2 2 2 3 9 C4 14 10 14 14 12 Z M14 12 C18 2 26 2 25 9 C24 14 18 14 14 12 Z M14 12 C11 16 6 21 9 22 C12 23 13 17 14 12 Z M14 12 C17 16 22 21 19 22 C16 23 15 17 14 12 Z" fill="#6CB8E6" stroke="#1F2D3A" stroke-width="1.2" stroke-linejoin="round"></path><path d="M14 7v11" stroke="#1F2D3A" stroke-width="1.6" stroke-linecap="round"></path></svg>`;

export function gardenStrip(st, { compact = false } = {}) {
  const g = L.garden(st);
  const show = g.flowers.slice(-(compact ? 24 : 40));
  const more = g.flowers.length - show.length;
  const bfs = Math.min(g.together, 8);
  let bed = '';
  if (!g.flowers.length) {
    bed = `<p class="garden-empty">The first good day plants the first flower.</p>`;
  } else {
    const items = show.map((slot, i) => flowerSVG(slot, i));
    for (let b = 0; b < bfs; b++) items.splice(Math.min(items.length, Math.round(((b + 1) * items.length) / (bfs + 1)) + b), 0, butterflySVG);
    bed = items.join('') + (more > 0 ? `<span class="garden-more">+${more}</span>` : '');
  }
  const legend = st.kids.map((k) => `<span class="legend">${flowerSVG(k.slot, 0).replace('class="fl"', 'class="fl sm"')}${esc(k.name)}</span>`).join('');
  const bfLegend = st.kids.length > 1 ? `<span class="legend">${butterflySVG} a day you all did it</span>` : '';
  return `<section class="card garden${compact ? ' compact' : ''}" aria-label="Family garden">
    <div class="garden-head">
      <span class="garden-title">${icon('sprout', 22)} Family garden</span>
      <span class="garden-count">${plural(g.flowers.length, 'flower', 'flowers')}${g.together ? ` · ${plural(g.together, 'butterfly', 'butterflies')}` : ''}</span>
    </div>
    <div class="garden-bed">${bed}</div>
    <div class="garden-legend">${legend}${bfLegend}</div>
  </section>`;
}

// ---------- who's playing ----------
export function whoView(S) {
  const st = S.st;
  const tiles = st.kids.map((k) => `
    <button class="tile" data-act="pick-kid" data-id="${esc(k.id)}">
      <span class="tile-pet">${pet(k, 210)}</span>
      <span class="tile-name">${esc(k.name)}</span>
      <span class="tile-sub">${esc(k.petName)} · ${esc(stageName(k))}</span>
      ${k.lockShape ? `<span class="tile-lock">${icon('lock', 16)} Secret shape</span>` : ''}
    </button>`).join('');
  return `<div class="screen who">
    ${bar({ left: `<span class="brand">${esc(st.appName)}</span>`, right: `<button class="btn ghost" data-act="go-parent">${icon('lock', 20)}<span>Parent</span></button>` })}
    <h1 class="title-xl">Who's playing?</h1>
    <div class="tiles">${tiles}</div>
    ${gardenStrip(st, { compact: true })}
    <p class="foot">${icon('shield', 16)} Everything stays on this device.</p>
  </div>`;
}

// ---------- big kid's secret shape ----------
export function lockView(S, k) {
  return `<div class="screen lock">
    ${bar({ left: backBtn() })}
    <div class="lock-body">
      <div class="lock-pet">${pet(k, 170)}</div>
      <h1 class="title-l">Hi ${esc(k.name)}! Tap your secret shape.</h1>
      <div class="shapes">${SHAPE_IDS.map((id) => `<button class="shape-btn" data-act="try-shape" data-shape="${id}" aria-label="${SHAPES[id].name}">${shapeSVG(id, 64)}</button>`).join('')}</div>
      <p class="lock-msg" role="status">${esc(S.lockMsg || '')}</p>
    </div>
  </div>`;
}

// ---------- overlays ----------
function overlays(S, k) {
  const st = stageOf(k);
  if (st > k.seenStage) {
    return `<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="ov-t">
      <div class="overlay-card">
        <div class="pet pop">${pet(k, 250, st)}</div>
        <h2 id="ov-t" class="title-l">${esc(k.petName)} grew up!</h2>
        <p class="lead">Now a ${esc(stageName(k, st))}. That's ${plural(k.goodDays, 'good day', 'good days')}.</p>
        <button class="btn big primary" data-act="seen-stage" data-id="${esc(k.id)}">Yay!</button>
      </div>
    </div>`;
  }
  if (k.stickerSeen < k.stickers.length) {
    const s = k.stickers[k.stickers.length - 1];
    return `<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="ov-t">
      <div class="overlay-card">
        <div class="sticker-big pop">${shapeSVG(s.shape, 150)}</div>
        <h2 id="ov-t" class="title-l">A sticker for you!</h2>
        ${s.note ? `<p class="lead">"${esc(s.note)}"</p>` : ''}
        <button class="btn big primary" data-act="seen-sticker" data-id="${esc(k.id)}">Thank you!</button>
      </div>
    </div>`;
  }
  return '';
}

function stickerShelf(k) {
  if (!k.stickers.length) return '';
  const last = k.stickers.slice(-8).map((s) => shapeSVG(s.shape, 30)).join('');
  return `<div class="shelf" aria-label="${plural(k.stickers.length, 'sticker', 'stickers')}">${last}<span>${plural(k.stickers.length, 'sticker', 'stickers')}</span></div>`;
}

// ---------- little one ----------
function littleBubble(k, list) {
  if (list.length && list.every((x) => x.state === 'yes')) return 'We did it today! Thank you!';
  if (list.some((x) => x.state === 'waiting')) return 'Yay! Go show a grown-up.';
  if (list.some((x) => x.state === 'again')) return "Let's try that one again.";
  return `Hi ${esc(k.name)}! Let's help today.`;
}

function littleJob(x) {
  const c = PATH_INFO[x.job.path].color;
  let ctl;
  if (x.state === 'yes') ctl = `<span class="chip yes big">${icon('check', 26)} Done!</span>`;
  else if (x.state === 'waiting') ctl = `<span class="chip wait big">${icon('clock', 24)} Show a grown-up</span><button class="btn link" data-act="did-it" data-job="${esc(x.id)}">Oops, not yet</button>`;
  else ctl = `<button class="btn big primary" data-act="did-it" data-job="${esc(x.id)}">${x.state === 'again' ? 'Try again' : 'I did it!'}</button>`;
  return `<div class="job-card is-${x.state}">
    <span class="job-pic" style="--c:${c}">${icon(x.job.icon, 64)}</span>
    <span class="job-name">${esc(x.job.short || x.job.title)}</span>
    <div class="job-ctl">${ctl}</div>
  </div>`;
}

// ---------- big kid ----------
function ladder(k) {
  const now = stageOf(k);
  const steps = [0, 1, 2, 3].map((s) => `<li class="step${s <= now ? ' on' : ''}${s === now ? ' now' : ''}">
      <span class="step-pet">${pet(k, 64, s)}</span>
      <span class="step-name">${['Baby', 'Little', 'Big', 'Grown'][s]}</span>
    </li>`).join('');
  const nx = L.nextStage(k.goodDays);
  const line = nx ? `${plural(k.goodDays, 'good day', 'good days')} · ${nx.need} more to ${['Baby', 'Little', 'Big', 'Grown'][nx.stage]}` : `${plural(k.goodDays, 'good day', 'good days')} · all grown up!`;
  return `<ol class="ladder" aria-label="Growing up">${steps}</ol><p class="ladder-line">${line}</p>`;
}

function pathBars(k) {
  return `<div class="paths">${L.pathProgress(k).map((p) => {
    const info = PATH_INFO[p.path];
    const pct = Math.round((p.toward / L.PATH_STEP) * 100);
    return `<div class="path">
      <span class="path-name" style="--c:${info.color}">${icon(info.icon, 18)} ${info.name}</span>
      <span class="path-track" role="img" aria-label="${info.name}: ${p.count} jobs"><span class="path-fill" style="width:${pct}%;background:${info.color}"></span></span>
      <span class="path-n">${p.count}</span>
    </div>`;
  }).join('')}</div>
  <p class="hint">Every job grows a path. ${stageOf(k) >= 3 ? 'Every 20 jobs in a path earns your pet something to wear (coming soon).' : 'When your pet is grown, paths earn it things to wear.'}</p>`;
}

function bigJob(x) {
  const info = PATH_INFO[x.job.path];
  let ctl;
  if (x.state === 'yes') ctl = `<span class="chip yes">${icon('check', 20)} Yes!</span>`;
  else if (x.state === 'waiting') ctl = `<span class="chip wait">${icon('clock', 18)} Waiting for a parent</span><button class="btn link" data-act="did-it" data-job="${esc(x.id)}">Undo</button>`;
  else ctl = `<button class="btn primary" data-act="did-it" data-job="${esc(x.id)}">${x.state === 'again' ? 'Try again' : 'Done'}</button>`;
  return `<li class="row-job is-${x.state}">
    <span class="row-icon" style="--c:${info.color}">${icon(x.job.icon, 28)}</span>
    <span class="row-text"><span class="row-title">${esc(x.job.title)}</span><span class="row-sub">${info.name}${x.state === 'again' ? ' · a parent said "not yet", try once more' : ''}</span></span>
    <span class="row-ctl">${ctl}</span>
  </li>`;
}

export function kidView(S, k, today) {
  const st = S.st;
  const list = L.todayList(st, k.id, today);
  const doneN = list.filter((x) => x.state === 'yes').length;
  const head = bar({ left: backBtn('All done'), title: `<span class="bar-name">${esc(k.name)}</span>`, right: stickerShelf(k) });
  const bounce = S.bounce === k.id ? ' bounce' : '';
  if (k.group === 'little') {
    return `<div class="screen kid little">
      ${head}
      <div class="split">
        <section class="card pet-card">
          <p class="bubble" role="status">${littleBubble(k, list)}</p>
          <div class="pet${bounce}">${pet(k, 270)}</div>
          <p class="pet-name">${esc(k.petName)}</p>
          <p class="pet-stage">${esc(stageName(k))}</p>
        </section>
        <section class="jobs-little" aria-label="Today's jobs">
          ${list.map(littleJob).join('') || '<p class="lead">No jobs yet. Ask a grown-up to pick some.</p>'}
        </section>
      </div>
      ${gardenStrip(st)}
      ${overlays(S, k)}
    </div>`;
  }
  const rec = L.dayRec(st, k.id, today);
  return `<div class="screen kid bigkid">
    ${head}
    <div class="split">
      <section class="card pet-card big-pet">
        <div class="pet-top">
          <div class="pet${bounce}">${pet(k, 190)}</div>
          <div><p class="pet-name">${esc(k.petName)}</p><p class="pet-stage">${esc(stageName(k))}</p></div>
        </div>
        ${ladder(k)}
        ${pathBars(k)}
      </section>
      <section class="card">
        <div class="card-head"><h2 class="title-m">Today's jobs</h2><span class="count">${doneN} of ${list.length} done</span></div>
        <ul class="rows">${list.map(bigJob).join('') || '<li class="lead">No jobs yet. Ask a parent to pick some.</li>'}</ul>
        <label class="field-label" for="hard">What was hard today?</label>
        <textarea id="hard" data-input="hard" data-kid="${esc(k.id)}" maxlength="400" rows="3" placeholder="Anything at all.">${esc(rec ? rec.hard : '')}</textarea>
        <p class="hint">${icon('lock', 14)} Only your parents can read this.</p>
      </section>
    </div>
    ${overlays(S, k)}
  </div>`;
}

// ---------- parent PIN ----------
export function pinView(S) {
  const dots = [0, 1, 2, 3].map((i) => `<span class="dot${i < S.pin.length ? ' on' : ''}"></span>`).join('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) => {
    if (!k) return '<span></span>';
    if (k === 'del') return `<button class="key" data-act="pin-key" data-k="del" aria-label="Delete">${icon('back', 26)}</button>`;
    return `<button class="key" data-act="pin-key" data-k="${k}">${k}</button>`;
  }).join('');
  return `<div class="screen pin">
    ${bar({ left: backBtn() })}
    <div class="pin-body">
      <h1 class="title-l">Parent</h1>
      <p class="lead">Enter your PIN</p>
      <div class="dots" aria-label="${S.pin.length} of 4 digits">${dots}</div>
      <p class="pin-msg" role="status">${esc(S.pinMsg || '')}</p>
      <div class="keypad">${keys}</div>
    </div>
  </div>`;
}

// ---------- parent ----------
function tabs(active) {
  const t = [['today', 'Today'], ['kids', 'Kids & jobs'], ['backup', 'Backup']];
  return `<nav class="tabs" aria-label="Parent sections">${t.map(([id, label]) => `<a class="tab${id === active ? ' on' : ''}" href="#/parent/${id}"${id === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
}

function parentJobRow(st, k, day, jobId, state) {
  const job = L.jobOf(st, jobId);
  const info = PATH_INFO[job.path];
  const d = `data-kid="${esc(k.id)}" data-day="${day}" data-job="${esc(jobId)}"`;
  let ctl;
  if (state === 'yes') ctl = `<span class="chip yes">${icon('check', 18)} Yes</span><button class="btn link" data-act="p-undo" ${d}>Undo</button>`;
  else if (state === 'waiting') ctl = `<button class="btn primary" data-act="p-yes" ${d}>Yes</button><button class="btn ghost" data-act="p-notyet" ${d}>Not yet</button>`;
  else ctl = `<span class="chip">${state === 'again' ? 'Trying again' : 'Not done yet'}</span><button class="btn ghost" data-act="p-yes" ${d}>Yes, done</button>`;
  return `<li class="row-job is-${state}">
    <span class="row-icon" style="--c:${info.color}">${icon(job.icon, 24)}</span>
    <span class="row-text"><span class="row-title">${esc(job.title)}</span><span class="row-sub">${info.name}${state === 'waiting' ? ' · says done' : ''}</span></span>
    <span class="row-ctl">${ctl}</span>
  </li>`;
}

function stickerBox(S, k, today) {
  const left = L.STICKERS_PER_WEEK - L.stickersThisWeek(k, today);
  if (S.stickerFor !== k.id) {
    return `<div class="sticker-line"><button class="btn ghost" data-act="sticker-open" data-kid="${esc(k.id)}"${left <= 0 ? ' disabled' : ''}>${icon('star', 18)} Give a sticker</button><span class="hint">${left > 0 ? `${left} of ${L.STICKERS_PER_WEEK} left this week. Keep them for something you really noticed.` : 'Both stickers given this week.'}</span></div>`;
  }
  return `<div class="sticker-pick">
    <div class="shapes small">${SHAPE_IDS.map((id) => `<button class="shape-btn${S.stickerShape === id ? ' on' : ''}" data-act="sticker-shape" data-shape="${id}" aria-pressed="${S.stickerShape === id}" aria-label="${SHAPES[id].name}">${shapeSVG(id, 40)}</button>`).join('')}</div>
    <label class="field-label" for="snote">What it's for (they'll see this)</label>
    <input id="snote" data-input="sticker-note" maxlength="80" placeholder="For helping your brother without being asked" value="${esc(S.stickerNote)}">
    <div class="btn-row"><button class="btn primary" data-act="sticker-give" data-kid="${esc(k.id)}">Give sticker</button><button class="btn ghost" data-act="sticker-cancel">Cancel</button></div>
  </div>`;
}

function parentKidToday(S, k, today) {
  const st = S.st;
  const list = L.todayList(st, k.id, today);
  const rec = L.dayRec(st, k.id, today);
  const yest = L.addDays(today, -1);
  const yPending = L.pendingFor(st, k.id, today).filter((p) => p.day === yest);
  const nx = L.nextStage(k.goodDays);
  const notes = [[today, 'Today'], [yest, 'Yesterday']].map(([d, label]) => {
    const r = L.dayRec(st, k.id, d);
    return r && r.hard ? `<div class="note"><span class="note-l">${label}, what was hard:</span> "${esc(r.hard)}"</div>` : '';
  }).join('');
  return `<section class="card pkid">
    <div class="pkid-head">
      <span class="pkid-pet">${pet(k, 76)}</span>
      <div><h2 class="title-m">${esc(k.name)}</h2><p class="row-sub">${esc(k.petName)} · ${esc(stageName(k))} · ${plural(k.goodDays, 'good day', 'good days')}${nx ? ` · ${nx.need} more to ${['Baby', 'Little', 'Big', 'Grown'][nx.stage]}` : ''}</p></div>
      ${rec && rec.good ? `<span class="chip yes">${icon('flower', 18)} Good day</span>` : ''}
    </div>
    <ul class="rows">${list.map((x) => parentJobRow(st, k, today, x.id, x.state)).join('') || '<li class="hint">No jobs picked. Add some in Kids &amp; jobs.</li>'}</ul>
    ${yPending.length ? `<p class="field-label">From yesterday</p><ul class="rows">${yPending.map((p) => parentJobRow(st, k, p.day, p.jobId, 'waiting')).join('')}</ul>` : ''}
    ${notes}
    ${stickerBox(S, k, today)}
  </section>`;
}

function todayTab(S, today) {
  const st = S.st;
  return `<div class="ptoday">
    <section class="card tip">${icon('sun', 26)}<div><p class="field-label">Today's reminder</p><p class="tip-text">${esc(tipFor(today))}</p></div></section>
    <div class="pkids">${st.kids.map((k) => parentKidToday(S, k, today)).join('')}</div>
    ${gardenStrip(st)}
  </div>`;
}

function jobChecks(st, k) {
  const avail = JOBS.filter((j) => j.groups.includes(k.group)).concat(st.customJobs);
  const max = L.MAX_JOBS[k.group];
  const full = k.jobIds.length >= max;
  return `<fieldset class="jobchecks"><legend class="field-label">Jobs (pick 1 to ${max})</legend>
    ${avail.map((j) => {
      const on = k.jobIds.includes(j.id);
      return `<label class="check${!on && full ? ' off' : ''}"><input type="checkbox" data-jobtoggle="${esc(j.id)}" data-kid="${esc(k.id)}"${on ? ' checked' : ''}${!on && full ? ' disabled' : ''}><span class="row-icon sm" style="--c:${PATH_INFO[j.path].color}">${icon(j.icon || PATH_INFO[j.path].icon, 20)}</span><span>${esc(k.group === 'little' ? (j.short || j.title) : j.title)}</span></label>`;
    }).join('')}
  </fieldset>`;
}

function kidEditor(st, k) {
  const id = esc(k.id);
  return `<section class="card editor">
    <div class="pkid-head"><span class="pkid-pet">${pet(k, 76)}</span><h2 class="title-m">${esc(k.name)}</h2></div>
    <div class="grid2">
      <label class="field"><span class="field-label">Name</span><input data-field="name" data-kid="${id}" maxlength="24" value="${esc(k.name)}"></label>
      <label class="field"><span class="field-label">Pet's name</span><input data-field="petName" data-kid="${id}" maxlength="16" value="${esc(k.petName)}"></label>
    </div>
    <p class="field-label">Age</p>
    <div class="seg">${[['little', '3 to 6'], ['big', '6 to 12']].map(([g, label]) => `<button class="seg-btn${k.group === g ? ' on' : ''}" aria-pressed="${k.group === g}" data-act="k-group" data-kid="${id}" data-val="${g}">${label}</button>`).join('')}</div>
    <p class="field-label">Animal</p>
    <div class="animals small">${SPECIES_IDS.map((sp) => `<button class="animal${k.petSpecies === sp ? ' on' : ''}" aria-pressed="${k.petSpecies === sp}" data-act="k-species" data-kid="${id}" data-val="${sp}">${petSVG(sp, Math.min(1, stageOf(k)), { size: 70 }).replace('role="img"', 'aria-hidden="true"')}<span>${SPECIES[sp].name}</span></button>`).join('')}</div>
    ${k.group === 'big' ? `<p class="field-label">Secret shape</p><div class="shapes small">${SHAPE_IDS.map((sh) => `<button class="shape-btn${k.lockShape === sh ? ' on' : ''}" aria-pressed="${k.lockShape === sh}" data-act="k-shape" data-kid="${id}" data-val="${sh}" aria-label="${SHAPES[sh].name}">${shapeSVG(sh, 40)}</button>`).join('')}<button class="seg-btn${!k.lockShape ? ' on' : ''}" aria-pressed="${!k.lockShape}" data-act="k-shape" data-kid="${id}" data-val="">No lock</button></div>` : ''}
    ${jobChecks(st, k)}
    ${st.kids.length > 1 ? `<button class="btn link danger" data-act="k-remove" data-kid="${id}">Remove ${esc(k.name)}</button>` : ''}
  </section>`;
}

function kidsTab(S) {
  const st = S.st;
  const custom = st.customJobs.map((j) => `<li class="row-job"><span class="row-icon" style="--c:${PATH_INFO[j.path].color}">${icon(PATH_INFO[j.path].icon, 22)}</span><span class="row-text"><span class="row-title">${esc(j.title)}</span><span class="row-sub">${PATH_INFO[j.path].name}</span></span><span class="row-ctl"><button class="btn link danger" data-act="cj-remove" data-id="${esc(j.id)}">Remove</button></span></li>`).join('');
  return `<div class="pkids">
    ${st.kids.map((k) => kidEditor(st, k)).join('')}
    ${st.kids.length < 2 ? `<section class="card"><button class="btn primary" data-act="k-add">${icon('plus', 20)} Add a second kid</button></section>` : ''}
  </div>
  <div class="pkids">
    <section class="card">
      <h2 class="title-m">Add your own job</h2>
      <div class="grid2">
        <label class="field"><span class="field-label">Job</span><input id="cj-title" data-input="cj-title" maxlength="40" placeholder="Feed the fish" value="${esc(S.cjTitle)}"></label>
        <label class="field"><span class="field-label">Path</span><select id="cj-path" data-input="cj-path">${Object.entries(PATH_INFO).map(([p, i]) => `<option value="${p}"${S.cjPath === p ? ' selected' : ''}>${i.name}</option>`).join('')}</select></label>
      </div>
      <button class="btn primary" data-act="cj-add">${icon('plus', 20)} Add job</button>
      ${custom ? `<ul class="rows">${custom}</ul>` : ''}
      <p class="hint">Helper is helping people, Tidy is looking after things, Garden is caring for living things, Maker is making and learning.</p>
    </section>
    <section class="card">
      <h2 class="title-m">This app</h2>
      <label class="field"><span class="field-label">Name at the top</span><input data-field="appName" maxlength="30" value="${esc(st.appName)}"></label>
      <p class="field-label">Change parent PIN</p>
      <div class="grid2">
        <input type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-input="newpin1" aria-label="New PIN" placeholder="New PIN">
        <input type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-input="newpin2" aria-label="New PIN again" placeholder="New PIN again">
      </div>
      <button class="btn ghost" data-act="pin-change">Save new PIN</button>
      <p class="hint" role="status">${esc(S.pinChangeMsg || '')}</p>
    </section>
  </div>`;
}

function backupTab(S) {
  const st = S.st;
  const last = st.lastBackup ? new Date(st.lastBackup) : null;
  const ago = last ? Math.floor((Date.now() - last.getTime()) / 86400000) : null;
  return `<div class="pkids">
    <section class="card">
      <h2 class="title-m">${icon('download', 24)} Save a backup</h2>
      <p>Everything lives only in this browser on this device. If Chrome's data for this site is cleared, or the tablet is reset, it's gone, so save a backup about once a week.</p>
      <p class="lead">${last ? `Last backup: ${ago === 0 ? 'today' : plural(ago, 'day ago', 'days ago')}` : 'No backup yet.'}</p>
      <button class="btn primary" data-act="backup">${icon('download', 20)} Save backup file</button>
      <p class="hint">It goes to your Downloads folder. Keep a copy somewhere safe. It holds your kids' names and notes, so don't post it anywhere.</p>
    </section>
    <section class="card">
      <h2 class="title-m">${icon('upload', 24)} Restore from a backup</h2>
      <p>Use this on a new device, or after Chrome was cleared. It replaces everything here with what's in the file.</p>
      <label class="btn ghost file-btn">${icon('upload', 20)} Choose backup file<input type="file" accept="application/json,.json" data-act="restore" hidden></label>
      <p class="hint" role="status">${esc(S.restoreMsg || '')}</p>
    </section>
    <section class="card">
      <h2 class="title-m">Start over</h2>
      <p>Erases every kid, pet, job and flower on this device. This can't be undone unless you have a backup.</p>
      <button class="btn link danger" data-act="wipe">Erase everything</button>
    </section>
  </div>`;
}

export function parentView(S, tab, today) {
  const body = tab === 'kids' ? kidsTab(S) : tab === 'backup' ? backupTab(S) : todayTab(S, today);
  return `<div class="screen parent">
    ${bar({ left: `<span class="brand">${icon('lock', 20)} Parent</span>`, title: tabs(tab), right: `<button class="btn ghost" data-act="home">Lock and exit</button>` })}
    ${body}
  </div>`;
}

// ---------- first-time setup ----------
function setupKid(S, i) {
  const k = S.setup.kids[i];
  const first = i === 0;
  return `<h1 class="title-l">${first ? 'Your first kid' : 'Your second kid'}</h1>
    <label class="field"><span class="field-label">Name</span><input data-setup-kid="name" data-i="${i}" maxlength="24" value="${esc(k.name)}" autocomplete="off"></label>
    <p class="field-label">Age</p>
    <div class="seg">${[['little', '3 to 6'], ['big', '6 to 12']].map(([g, label]) => `<button class="seg-btn${k.group === g ? ' on' : ''}" aria-pressed="${k.group === g}" data-act="s-group" data-i="${i}" data-val="${g}">${label}</button>`).join('')}</div>
    <p class="field-label">Pick an animal</p>
    <div class="animals">${SPECIES_IDS.map((sp) => `<button class="animal${k.petSpecies === sp ? ' on' : ''}" aria-pressed="${k.petSpecies === sp}" data-act="s-species" data-i="${i}" data-val="${sp}">${petSVG(sp, 0, { size: 110 }).replace('role="img"', 'aria-hidden="true"')}<span>${SPECIES[sp].name}</span></button>`).join('')}</div>
    <label class="field"><span class="field-label">Name the pet</span><input data-setup-kid="petName" data-i="${i}" maxlength="16" value="${esc(k.petName)}" autocomplete="off"></label>
    <div class="chips">${PET_NAMES.map((n) => `<button class="chip-btn" data-act="s-petname" data-i="${i}" data-val="${n}">${n}</button>`).join('')}</div>
    ${k.group === 'big' ? `<p class="field-label">Secret shape</p><p class="hint">Only this kid and you will know it. It keeps a little brother or sister out of their page. It is not a real password.</p>
    <div class="shapes small">${SHAPE_IDS.map((sh) => `<button class="shape-btn${k.lockShape === sh ? ' on' : ''}" aria-pressed="${k.lockShape === sh}" data-act="s-shape" data-i="${i}" data-val="${sh}" aria-label="${SHAPES[sh].name}">${shapeSVG(sh, 40)}</button>`).join('')}</div>` : ''}`;
}

export function setupView(S) {
  const s = S.setup;
  let body, nav;
  if (s.step === 0) {
    body = `<h1 class="title-xl">Welcome!</h1>
      <p class="lead">Small real jobs at home, a pet that grows up with each kid, and a family garden you grow together.</p>
      <ul class="facts">
        <li>${icon('shield', 22)} Everything stays on this device. No accounts, nothing sent anywhere.</li>
        <li>${icon('check', 22)} Kids tap "I did it!", and a parent says Yes.</li>
        <li>${icon('sprout', 22)} Every good day grows their pet and plants a flower.</li>
      </ul>
      <label class="field"><span class="field-label">Name at the top of the app (you can change it later)</span><input data-setup="appName" maxlength="30" value="${esc(s.appName)}" placeholder="Family Garden" autocomplete="off"></label>
      <p class="hint">It stays on this device.</p>`;
    nav = `<button class="btn big primary" data-act="s-next">Let's start</button>`;
  } else if (s.step === 1) {
    body = `<h1 class="title-l">Make a parent PIN</h1>
      <p class="lead">4 numbers. You'll use it to say Yes to jobs and to change settings. It keeps little fingers out. It's not a bank lock.</p>
      <div class="grid2">
        <label class="field"><span class="field-label">PIN</span><input type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-setup="pin1" value="${esc(s.pin1)}"></label>
        <label class="field"><span class="field-label">PIN again</span><input type="password" inputmode="numeric" maxlength="4" autocomplete="off" data-setup="pin2" value="${esc(s.pin2)}"></label>
      </div>`;
    nav = `<button class="btn ghost" data-act="s-back">Back</button><button class="btn big primary" data-act="s-next">Next</button>`;
  } else if (s.step === 2 || s.step === 3) {
    body = setupKid(S, s.step - 2);
    nav = `<button class="btn ghost" data-act="s-back">Back</button>${s.step === 3 ? '<button class="btn ghost" data-act="s-one">Just one kid</button>' : ''}<button class="btn big primary" data-act="s-next">Next</button>`;
  } else {
    const kids = s.kids.slice(0, s.count);
    body = `<h1 class="title-xl">All set!</h1>
      <div class="tiles">${kids.map((k) => `<div class="tile static"><span class="tile-pet">${petSVG(k.petSpecies, 0, { size: 170 }).replace('role="img"', 'aria-hidden="true"')}</span><span class="tile-name">${esc(k.name)}</span><span class="tile-sub">${esc(k.petName)} · ${SPECIES[k.petSpecies].stages[0]}</span></div>`).join('')}</div>
      <p class="lead">Each kid starts with a few easy jobs. Change them anytime in Parent, then Kids &amp; jobs.</p>
      <p class="hint">Tip: to put it on the home screen, open Chrome's menu (three dots) and tap "Add to Home screen" or "Install app".</p>`;
    nav = `<button class="btn ghost" data-act="s-back">Back</button><button class="btn big primary" data-act="s-finish">Start</button>`;
  }
  return `<div class="screen setup">
    <div class="setup-card card">
      ${body}
      <p class="setup-msg" role="status">${esc(s.msg || '')}</p>
      <div class="btn-row end">${nav}</div>
    </div>
  </div>`;
}

export function toastView(S) {
  return S.toast ? `<div class="toast" role="status">${esc(S.toast)}</div>` : '';
}
