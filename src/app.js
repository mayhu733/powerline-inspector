
/* ---------- Small helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;

// Icons: Lucide 0.468, ISC license
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  report: '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M3 15h6"/><path d="M6 12v6"/>',
  back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  list: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

const clock = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
function day(t) {
  const d = new Date(t), now = new Date();
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  if (diff === -1) return 'yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }) });
}
const when = t => `${day(t)}, ${clock(t)}`;
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- Saved state. Text is in localStorage, pictures are in IndexedDB ---------- */
const KEY = 'line-inspection-v1';
const fresh = () => ({
  signal: 'good', jobs: {}, finds: [], photos: [], threads: {}, unread: { ...UNREAD }, routine: { day: '', done: {} },
  out: [], sent: {}, server: [], applied: {}, alerts: true, hash: '', lastJob: '', signedOut: false, savedAt: 0
});
let S = fresh(), saveBroken = false, saveTimer = 0, saving = false;
try { S = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { saveBroken = true; }
S.out.forEach(o => { o.sending = false; });

function saveNow() {
  clearTimeout(saveTimer); saving = false; S.savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveBroken = false; } catch { saveBroken = true; }
  live();
}
function save() { saving = true; clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 300); live(); }
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

const PIC = {}; // picture id -> data URL
let db = null;
const openDb = () => new Promise(ok => {
  try {
    const q = indexedDB.open(KEY, 1);
    q.onupgradeneeded = () => q.result.createObjectStore('pics');
    q.onsuccess = () => { db = q.result; ok(); };
    q.onerror = q.onblocked = () => ok();
  } catch { ok(); }
});
const dbDo = (mode, fn) => new Promise((ok, no) => {
  if (!db) return no(new Error('no storage'));
  const t = db.transaction('pics', mode), r = fn(t.objectStore('pics'));
  t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error);
});
async function loadPics() {
  await openDb();
  try {
    const [keys, vals] = [await dbDo('readonly', s => s.getAllKeys()), await dbDo('readonly', s => s.getAll())];
    keys.forEach((k, i) => { PIC[k] = vals[i]; });
  } catch { /* pictures stay in memory only */ }
}

/* ---------- Reading the state ---------- */
const JS = id => S.jobs[id] ||= { checks: {}, notes: '', done: 0, movedTo: '', level: '', due: 0, notice: null, msgs: [] };
const levelOf = id => JS(id).level || JOBS[id].level;
const dueOf = id => JS(id).due || JOBS[id].due;
const isRO = id => !!(JS(id).done || JS(id).movedTo);
const findsOf = id => S.finds.filter(f => f.job === id);
const F = id => S.finds.find(f => f.id === id);
const hasText = f => !!(f.what || f.notes || f.level || f.where || picsOf({ f: f.id }).length);
const picsOf = ({ job, f }) => S.photos.filter(p => f ? p.f === f : p.job === job && !p.f);
const wholePics = id => picsOf({ job: id }).filter(p => p.kind === 'whole').length;
const answered = id => JOBS[id].checks.filter(c => JS(id).checks[c]?.v).length;
const whereOf = f => f.job ? `${JOBS[f.job].pole}, ${JOBS[f.job].place}` : f.where;
const thread = id => S.threads[id] ||= { msgs: [], draft: '' };
const msgsOf = id => [...THREADS[id].map(([from, at, text]) => ({ from, at, text })), ...thread(id).msgs];
const first = id => PEOPLE[id].name.split(' ')[0];

function routine() {
  const today = new Date().toDateString();
  if (S.routine.day !== today) S.routine = { day: today, done: {} }; // starts again each day
  return S.routine.done;
}

/* ---------- Sending (simulated). Urgent first, pictures last ---------- */
const signal = () => navigator.onLine === false ? 'none' : S.signal;
const waiting = key => S.out.find(o => o.key === key);
let catchUp = false, doneUntil = 0;

function queue(key, label, { urgent = false, photo = false, wait = 0 } = {}) {
  const old = waiting(key);
  if (old) Object.assign(old, { label, urgent, rev: old.rev + 1, ready: Date.now() + wait, sending: false });
  else S.out.push({ key, label, urgent, photo, at: Date.now(), ready: Date.now() + wait, rev: 1, sending: false });
  delete S.sent[key];
  if (signal() === 'none') catchUp = true;
}
function unqueue(key) { S.out = S.out.filter(o => o.key !== key); delete S.sent[key]; }

function pump() {
  const sg = signal(), now = Date.now();
  if (sg === 'none') { S.out.forEach(o => { o.sending = false; }); if (S.out.length) catchUp = true; return live(); }
  if (S.server.length) applyServer();
  const cur = S.out.find(o => o.sending);
  if (cur) {
    if (now - cur.start < 650) return;
    S.out = S.out.filter(o => o !== cur); S.sent[cur.key] = now; save();
    if (catchUp && !S.out.length) { catchUp = false; doneUntil = now + 4000; }
  }
  const next = S.out.filter(o => o.ready <= now && !(sg === 'weak' && o.photo))
    .sort((a, b) => b.urgent - a.urgent || a.photo - b.photo || a.at - b.at)[0];
  if (next) { next.sending = true; next.start = now; }
  live();
}
setInterval(pump, 400);
addEventListener('online', () => { pump(); render(); });
addEventListener('offline', () => { pump(); render(); });

function sync(key) {
  const o = waiting(key), sg = signal();
  if (o) return o.sending ? 'Sending' : sg === 'none' ? 'Waiting for signal' : sg === 'weak' && o.photo ? 'Waiting for better signal' : 'Waiting to send';
  return S.sent[key] ? `Sent ${clock(S.sent[key])}` : '';
}

/* A manager's change made on the server. It never replaces the technician's own work. */
function applyServer() {
  for (const ev of S.server.splice(0)) {
    const now = Date.now();
    if (ev === 'raise') {
      const j = JS('j3');
      j.level = 'urgent'; j.due = now + DAY;
      j.msgs.push(['dana', now, 'The crack is worse in today\'s drone photo. Please do this job next.']);
      j.notice = { at: now, text: `Dana Ruiz changed this job from Fix by date to Urgent.` + (j.done ? ' You finished it before this change. Check if it needs more work.' : '') };
    } else {
      const j = JS('j5');
      j.movedTo = 'Luis Ortega';
      j.notice = { at: now, text: 'Dana Ruiz gave this job to Luis Ortega. Luis can see everything you added.' };
    }
  }
  save();
  if (!typing()) render();
}

/* ---------- Pieces that update by themselves while the person types ---------- */
const typing = () => /^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName || '') && document.activeElement.type !== 'checkbox';

const openUrgent = f => f.level === 'urgent' && f.fix !== 'fixed' && f.fix !== 'safe';
const notSent = f => f.job ? !!waiting('f_' + f.id) : !f.sent || !!waiting('f_' + f.id);

const LIVE = {
  sync: key => esc(sync(key)),
  saved: () => saveBroken ? 'Not saved. Keep the app open.' : saving ? 'Saving' : S.savedAt ? `Saved on this phone, ${clock(S.savedAt)}` : 'Saves by itself',
  alert: id => {
    const f = F(id);
    if (!f || !openUrgent(f)) return '';
    const off = signal() === 'none', unsent = notSent(f);
    const say = `This is ${ME.name}, ${ME.crew}. Urgent problem at ${whereOf(f) || 'my location'}. ${f.what || 'I will describe it now.'}`;
    if (f.told) return `<section class="alert"><h3>You told the control center at ${clock(f.told)}</h3>
      <p>${unsent ? (off ? 'The written report is not sent yet. It sends by itself when signal is back.' : 'The written report is not sent yet.') : 'The written report is sent.'}</p>
      <p class="strong">Stay on site until someone takes over or it is safe.</p></section>`;
    return off
      ? `<section class="alert"><h3>Not sent. Radio the control center now</h3><p>Use radio ${ME.radio.toLowerCase()} and say:</p><p class="say">${esc(say)}</p>
        <p class="strong">Stay on site until someone takes over or it is safe.</p>
        <button class="btn red full" data-a="told" data-x="${f.id}">I told them by radio</button></section>`
      : `<section class="alert"><h3>Call the control center now</h3><p>${unsent ? 'The written report is not sent yet.' : 'The written report is sent.'} Call too, so someone acts right away.</p>
        <p class="strong">Stay on site until someone takes over or it is safe.</p>
        <a class="btn red full" href="tel:${PEOPLE.control.phone.replace(/\D/g, '')}">Call ${PEOPLE.control.phone}</a>
        <button class="btn plain full" data-a="told" data-x="${f.id}">I told them</button></section>`;
  },
  waitcount: () => S.out.length ? `${S.out.length} not sent` : 'All sent',
  queue: () => S.out.length
    ? `<ul class="list">${[...S.out].sort((a, b) => b.urgent - a.urgent || a.photo - b.photo || a.at - b.at).map(o => `<li class="item"><span><b>${esc(o.label)}</b><span class="sub" style="display:block">${sync(o.key)}, saved ${when(o.at)}</span></span>${o.urgent ? '<span class="badge urgent">Urgent</span>' : ''}</li>`).join('')}</ul>`
    : '<div class="card"><h2>Everything is sent</h2><p>New work shows up here until it is sent.</p></div>'
};
const liveBox = (name, arg = '', tag = 'div') => `<${tag} data-live="${name}" data-arg="${arg}">${LIVE[name](arg)}</${tag}>`;

function stripHtml() {
  const sg = signal(), n = S.out.length;
  if (S.signedOut) return '';
  if (saveBroken) return '<div class="strip"><span>This phone cannot save right now. Keep the app open and free up space.</span></div>';
  const u = S.finds.find(f => openUrgent(f) && !f.told && notSent(f));
  if (u && sg === 'none') return `<button class="strip red" data-a="openfind" data-x="${u.id}"><span>Urgent report not sent. Radio now.</span>${icon('next')}</button>`;
  if (sg === 'none') return `<button class="strip" data-a="go" data-x="queue"><span>${n ? `No signal. ${plural(n, 'item')} saved, not sent.` : 'No signal. Work saves on this phone.'}</span>${icon('next')}</button>`;
  const pics = S.out.filter(o => o.photo).length;
  if (sg === 'weak') return `<button class="strip" data-a="go" data-x="queue"><span>Weak signal. ${pics ? `${plural(pics, 'picture')} waiting.` : 'Text sends first, pictures wait.'}</span>${icon('next')}</button>`;
  if (catchUp && n) return `<div class="strip calm"><span>Signal is back. Sending ${n} saved ${n === 1 ? 'item' : 'items'}.</span></div>`;
  if (Date.now() < doneUntil) return '<div class="strip calm"><span>All saved work is sent.</span></div>';
  return '';
}
const put = (el, html) => { if (el && el._h !== html) { el._h = html; el.innerHTML = html; return true; } };

function live() {
  put($('#strip'), stripHtml());
  document.querySelectorAll('[data-live]').forEach(el => put(el, LIVE[el.dataset.live](el.dataset.arg)));
  put($('#bar'), `<span>${clock(Date.now())}</span><span>${{ good: 'Good signal', weak: 'Weak signal', none: 'No signal' }[signal()]}</span>`);
}

/* ---------- Shared markup ---------- */
function badge(level, due, verb = 'Fix by') {
  if (level === 'urgent') return `<span class="badge urgent">Urgent</span>`;
  if (level === 'date') return `<span class="badge date">${due ? (due < Date.now() ? `Late, due ${day(due)}` : `${verb} ${day(due)}`) : 'Fix by date'}</span>`;
  if (level === 'low') return `<span class="badge">Low risk</span>`;
  return '';
}
const jobBadge = id => badge(levelOf(id), dueOf(id), id === 'j4' ? 'Inspect by' : 'Fix by');
const dueLine = id => levelOf(id) !== 'urgent' ? '' : dueOf(id) < Date.now() ? `Late, due ${when(dueOf(id))}` : `Due ${when(dueOf(id))}`;

const opts = (list, val, a, x, cls = '') => list.map(([v, t]) => `<button class="opt ${cls}" data-a="${a}" data-x="${x}" data-v="${esc(v)}" aria-pressed="${v === val}">${t}</button>`).join('');

const pics = (list, ro) => list.length ? `<ul class="pics">${list.map(p => `<li><button data-a="viewpic" data-x="${p.id}" data-v="${ro ? 1 : ''}"><img src="${PIC[p.id] || ''}" alt="${p.kind === 'whole' ? 'Whole structure' : 'Close-up'}, taken ${when(p.at)}">${p.kind === 'whole' ? 'Whole' : 'Close-up'}<span class="sub" style="display:block">${liveBox('sync', 'p_' + p.id, 'span')}</span></button></li>`).join('')}</ul>` : '';

const notice = id => {
  const n = JS(id).notice;
  return n ? `<section class="note"><p class="strong">${esc(n.text)}</p><p>Changed ${when(n.at)}. Your checks, pictures and notes are kept.</p><button class="btn two" data-a="seen" data-x="${id}">OK</button></section>` : '';
};

function jobCard(id) {
  const j = JOBS[id], n = answered(id), changed = JS(id).notice;
  return `<article class="card job">
    <div class="row">${jobBadge(id)}<span class="sub">${dueLine(id)}</span></div>
    <div><h2><button data-a="go" data-x="job-${id}-details">${j.title}</button></h2>
    <p>${j.place}</p><p class="sub">Assigned by ${PEOPLE[j.by].name}</p></div>
    ${changed ? `<p class="strong">Changed by a manager. Open to see.</p>` : ''}
    <ul class="todo">${j.fix.slice(0, 2).map(t => `<li>${t}</li>`).join('')}</ul>
    <div class="row spread"><button class="btn two" data-a="takepics" data-x="${id}">${icon('camera')}Take pictures</button><span class="sub">${n} of ${plural(j.checks.length, 'check')}</span></div>
  </article>`;
}
function reportCard(f) {
  return `<article class="card job">
    <div class="row">${badge(f.level)}<span class="sub">${f.sent ? liveBox('sync', 'f_' + f.id, 'span') : 'Draft, not sent'}</span></div>
    <div><h2><button data-a="go" data-x="report-${f.id}">${esc(f.what.slice(0, 90) || 'New problem')}</button></h2>
    <p>${esc(f.where || 'No location yet')}</p><p class="sub">Reported by you</p></div>
    <div><button class="btn two" data-a="takepics" data-x="" data-v="${f.id}">${icon('camera')}Take pictures</button></div>
  </article>`;
}

/* ---------- Screens ---------- */
const RANK = { urgent: 0, date: 1, low: 2 };
const FAR = 9e15;

const SCREENS = {
  reports: {
    title: () => 'Reports', tab: 'reports',
    body() {
      const done = Object.keys(routine()).filter(k => S.routine.done[k]).length;
      const ids = Object.keys(JOBS), active = ids.filter(id => !isRO(id));
      const mine = S.finds.filter(f => !f.job && hasText(f));
      const cards = [
        ...active.map(id => ({ r: RANK[levelOf(id)], d: dueOf(id) || FAR, h: jobCard(id) })),
        ...mine.map(f => ({ r: RANK[f.level] ?? (f.sent ? 2 : 0.5), d: f.at, h: reportCard(f) }))
      ].sort((a, b) => a.r - b.r || a.d - b.d);
      const rest = (title, list, say) => list.length ? `<h2>${title}</h2>${list.map(id => `<button class="item" data-a="go" data-x="job-${id}-details"><span><b>${JOBS[id].title}</b><span class="sub" style="display:block">${say(id)}</span></span>${icon('next')}</button>`).join('')}` : '';
      return `<button class="item" data-a="go" data-x="checklist"><span><b>Today's checklist</b><span class="sub" style="display:block">${done === ROUTINE.length ? 'All done' : `${done} of ${ROUTINE.length} done`}</span></span>${icon('next')}</button>
        ${cards.map(c => c.h).join('') || '<div class="card"><h2>No jobs left</h2><p>New jobs show up here.</p></div>'}
        ${rest('Finished', ids.filter(id => JS(id).done && !JS(id).movedTo), id => `Finished ${when(JS(id).done)}. ${liveBox('sync', 'd_' + id, 'span')}`)}
        ${rest('Given to someone else', ids.filter(id => JS(id).movedTo), id => `Now with ${JS(id).movedTo}`)}`;
    }
  },

  checklist: {
    title: () => 'Checklist', tab: 'reports', up: () => 'reports',
    body: () => `<p>Do this before the first job. It starts again each day.</p>
      ${ROUTINE.map(([id, t, more]) => `<label class="tick"><input type="checkbox" id="r_${id}" data-a="tick" data-x="${id}" ${routine()[id] ? 'checked' : ''}><span><b>${t}</b><span class="sub" style="display:block">${more}</span></span></label>`).join('')}
      <p class="sub">${liveBox('saved')}</p>`
  },

  job: {
    title: () => 'Job', tab: 'reports', up: () => 'reports', ok: id => JOBS[id],
    body(id, tab) {
      const j = JOBS[id], st = JS(id), ro = isRO(id), fs = findsOf(id);
      const top = `${notice(id)}
        ${st.done && !st.movedTo ? `<section class="note"><p class="strong">You finished this job ${when(st.done)}.</p><p>${liveBox('sync', 'd_' + id, 'span')}</p><button class="btn two" data-a="reopen" data-x="${id}">Open job again</button></section>` : ''}
        ${st.movedTo && !st.notice ? `<section class="note"><p class="strong">This job is now with ${st.movedTo}.</p><p>You can read it, but not change it.</p></section>` : ''}
        <section class="card"><div class="row">${jobBadge(id)}<span class="sub">${dueLine(id)}</span></div>
          <div><h2>${j.title}</h2><p>${j.pole}, ${j.place}</p><p class="sub">Assigned by ${PEOPLE[j.by].name}, ${PEOPLE[j.by].role.toLowerCase()}</p></div></section>
        <div class="seg" role="group" aria-label="Job sections">
          <button class="opt" data-a="tab" data-x="job-${id}-details" aria-pressed="${tab !== 'findings'}">Details</button>
          <button class="opt" data-a="tab" data-x="job-${id}-findings" aria-pressed="${tab === 'findings'}">Findings${fs.length ? ` (${fs.length})` : ''}</button>
        </div>`;
      return top + (tab === 'findings' ? findingsTab(id, fs, ro) : detailsTab(id, j, st, ro));
    },
    act: id => isRO(id) ? '' : `<button class="btn two" data-a="takepics" data-x="${id}">${icon('camera')}Take pictures</button><button class="btn" data-a="finish" data-x="${id}">Finish job</button>`
  },

  finding: {
    title: () => 'Finding', tab: 'reports', ok: id => F(id)?.job, up: id => `job-${F(id).job}-findings`,
    body: id => findForm(F(id), isRO(F(id).job)),
    act: id => isRO(F(id).job) ? '' : `<button class="btn two" data-a="takepics" data-x="${F(id).job}" data-v="${id}">${icon('camera')}Take pictures</button><button class="btn" data-a="go" data-x="job-${F(id).job}-findings">Done</button>`
  },

  report: {
    title: () => 'New problem', tab: 'reports', ok: id => F(id) && !F(id).job, up: () => 'reports',
    body: id => findForm(F(id), false),
    act: id => `<button class="btn two" data-a="takepics" data-x="" data-v="${id}">${icon('camera')}Take pictures</button>${F(id).sent ? '<button class="btn" data-a="go" data-x="reports">Done</button>' : `<button class="btn" data-a="sendreport" data-x="${id}">Send report</button>`}`
  },

  messages: {
    title: () => 'Messages', tab: 'messages',
    body: () => Object.keys(PEOPLE).map(id => ({ id, last: msgsOf(id).at(-1) })).sort((a, b) => b.last.at - a.last.at).map(({ id, last }) => {
      const d = thread(id).draft, n = S.unread[id];
      return `<button class="item" data-a="go" data-x="chat-${id}"><span><span class="clip"><b>${PEOPLE[id].name}</b> <span class="sub">${PEOPLE[id].role}</span></span><span class="clip ${n ? 'strong' : 'sub'}">${d ? 'Draft: ' + esc(d) : (last.from === 'me' ? 'You: ' : '') + esc(last.text)}</span></span>
        <span class="end"><span class="sub">${day(last.at) === 'today' ? clock(last.at) : cap(day(last.at))}</span>${n ? `<span class="count">${n}<span class="vh"> new</span></span>` : ''}</span></button>`;
    }).join('')
  },

  chat: {
    title: id => PEOPLE[id].name, tab: 'messages', up: () => 'messages', ok: id => PEOPLE[id], bottom: true,
    body: id => `<p class="sub">${PEOPLE[id].role}${PEOPLE[id].phone ? `. <a href="tel:${PEOPLE[id].phone.replace(/\D/g, '')}">${PEOPLE[id].phone}</a>` : ''}</p>
      ${id === 'control' ? '<p class="note">In an emergency, call or use the radio. Do not wait for a text.</p>' : ''}
      ${msgsOf(id).map(m => `<div class="msg ${m.from === 'me' ? 'me' : ''}"><p>${esc(m.text)}</p><small>${m.id ? liveBox('sync', 'm_' + m.id, 'span') : cap(when(m.at))}</small></div>`).join('')}`,
    act: id => `<form data-a="sendmsg" data-x="${id}"><textarea id="draft" rows="1" data-i="draft" data-x="${id}" aria-label="Message to ${PEOPLE[id].name}" placeholder="Write a message">${esc(thread(id).draft)}</textarea><button class="btn" aria-label="Send">${icon('send')}</button></form>`
  },

  me: {
    title: () => 'Settings', tab: 'me',
    body: () => `<button class="item" style="min-height:132px" data-a="go" data-x="profile"><span><span style="font-size:1.25rem;font-weight:700;display:block">${ME.name}</span>${ME.role}<span class="sub" style="display:block">${ME.crew}, radio ${ME.radio.toLowerCase()}</span><span class="sub" style="display:block">Employee ${ME.number}</span></span>${icon('next')}</button>
      <button class="item" data-a="go" data-x="queue"><span><b>Waiting to send</b><span class="sub" style="display:block">${liveBox('waitcount', '', 'span')}</span></span>${icon('next')}</button>
      <button class="item" data-a="go" data-x="offline"><b>Saved for no signal</b>${icon('next')}</button>
      <button class="item" data-a="go" data-x="distances"><b>Safe distances and rules</b>${icon('next')}</button>
      <button class="item" role="switch" aria-checked="${S.alerts}" data-a="alerts"><span><b>Urgent job alerts</b><span class="sub" style="display:block">${S.alerts ? 'On, with sound' : 'Off'}</span></span><span class="sw"></span></button>
      <button class="item" data-a="go" data-x="tools"><span><b>Prototype controls</b><span class="sub" style="display:block">Try no signal and manager changes</span></span>${icon('next')}</button>`
  },

  profile: {
    title: () => 'Profile', tab: 'me', up: () => 'me',
    body: () => `<section class="card"><h2>${ME.name}</h2><dl class="facts">${[['Job', ME.role], ['Crew', ME.crew], ['Employee', ME.number], ['Radio', ME.radio], ['First aid trained', ME.firstAid], ['Trained up to', ME.maxVolt]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
      <button class="btn two full" data-a="sheet" data-x="signout">Sign out</button>`
  },

  queue: {
    title: () => 'Waiting to send', tab: 'me', up: () => 'me',
    body: () => `<p>Work sends by itself when there is signal. Urgent reports go first and pictures go last.</p>${liveBox('queue')}`
  },

  offline: {
    title: () => 'No signal', tab: 'me', up: () => 'me',
    body: () => `<section class="card"><h2>Works with no signal</h2><ul class="todo">${['All your jobs, checks and past inspections', 'Emergency contacts and radio channels', 'Safe distances', 'Pictures and notes you add', 'Messages you write, which send later'].map(t => `<li>${t}</li>`).join('')}</ul></section>
      <section class="card"><h2>Needs signal</h2><ul class="todo">${['New jobs and changes from managers', 'New messages from other people', 'Signing in again after you sign out'].map(t => `<li>${t}</li>`).join('')}</ul></section>
      <p class="sub">${plural(S.photos.length, 'picture')} and ${plural(Object.keys(JOBS).length, 'job')} on this phone. ${liveBox('saved', '', 'span')}</p>`
  },

  distances: {
    title: () => 'Safe distances', tab: 'me', up: () => 'me',
    body: () => `<p class="note strong">Your company sets the final distance. If it is larger than this table, use the larger one.</p>
      <section class="card"><h2>Stay this far from live parts</h2><table><thead><tr><th scope="col">Voltage, kV</th><th scope="col">Wire to ground</th><th scope="col">Wire to wire</th></tr></thead><tbody>${DISTANCES.map(([v, a, b]) => `<tr><th scope="row">${v.replace(' kV', '')}</th><td>${a} ft</td><td>${b} ft</td></tr>`).join('')}</tbody></table>
      <p class="sub">For trained workers, at 3,000 feet elevation or lower. From federal OSHA 1910.269, Tables R-6 and R-7. California has its own rule, Title 8, section 2940.2.</p></section>
      <section class="card"><h2>Rules this app follows</h2><ul class="todo">${RULES.map(([a, b, u]) => `<li><span>${a}<br><a href="${u}" target="_blank" rel="noopener">${b}</a></span></li>`).join('')}</ul></section>`
  },

  tools: { title: () => 'Prototype', tab: 'me', up: () => 'me', body: () => `<section class="card">${tools()}</section>` }
};

function detailsTab(id, j, st, ro) {
  const dis = ro ? ' disabled' : '', miss = ui.miss === id;
  const chat = j.by;
  return `
    <section class="card"><h3>Things to fix</h3><ul class="todo">${j.fix.map(t => `<li>${t}</li>`).join('')}</ul></section>
    <section class="card"><h3>About this line</h3><dl class="facts">${j.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <p>Stay at least <b>${j.mad[1]}</b> from live parts (${j.mad[0]}). <a href="#distances">See all distances</a></p></section>
    <section class="card"><div class="row spread"><h3>Things to check</h3><span class="sub">${answered(id)} of ${j.checks.length} done</span></div>
      <fieldset${dis}>${j.checks.map(c => {
        const [part, text] = CHECK[c], a = st.checks[c] || {}, f = a.f && F(a.f);
        return `<div class="chk ${miss && (!a.v || (a.v === 'no' && !a.why)) ? 'miss' : ''}" id="c_${c}" role="group" aria-label="${text}"><span class="badge part">${part}</span><p>${text}</p>
          <div class="seg">${opts([['ok', 'OK'], ['bad', 'Problem'], ['no', 'Can\'t check']], a.v, 'check', id + '.' + c)}</div>
          ${a.v === 'no' ? `<div class="chips" role="group" aria-label="Why?"><span class="strong" style="width:100%">Why?</span>${opts(REASONS.map(r => [r, r]), a.why, 'why', id + '.' + c)}</div>` : ''}
          ${a.v === 'bad' && f ? `<button class="btn two full" data-a="go" data-x="finding-${f.id}">${f.what ? 'Edit: ' + esc(f.what.slice(0, 40)) : 'Describe the problem'}</button>` : ''}</div>`;
      }).join('')}</fieldset></section>
    <section class="card"><h3>Notes from managers</h3>
      ${[...j.notes, ...st.msgs].sort((a, b) => b[1] - a[1]).map(([p, t, x]) => `<div><p class="sub">${PEOPLE[p].name}, ${when(t)}</p><p>${esc(x)}</p></div>`).join('') || '<p>No notes for this job.</p>'}
      <button class="btn two" data-a="go" data-x="chat-${chat}">Message ${first(chat)}</button></section>
    <section class="card"><label class="f" for="notes">Your notes</label><textarea id="notes" data-i="notes" data-x="${id}" placeholder="What you saw and what you did"${ro ? ' readonly' : ''}>${esc(st.notes)}</textarea><p class="sub">${liveBox('saved')}</p></section>
    <section class="card"><h3>Past inspections</h3>${j.history.map(([who, t, kind, res]) => `<div><p class="strong">${who}, ${day(t)}</p><p class="sub">${kind}</p><p>${res}</p></div>`).join('')}</section>`;
}

function findingsTab(id, fs, ro) {
  const w = wholePics(id), word = JOBS[id].facts[1][1].includes('tower') ? 'tower' : 'pole';
  return `${fs.map(f => `<button class="item" data-a="go" data-x="finding-${f.id}"><span><b>${esc(f.what.slice(0, 80) || 'Problem not described yet')}</b><span class="sub" style="display:block">${[f.part, f.fix && FIXES[f.fix], picsOf({ f: f.id }).length && plural(picsOf({ f: f.id }).length, 'picture')].filter(Boolean).join(', ')}</span><span class="sub" style="display:block">${liveBox('sync', 'f_' + f.id, 'span')}</span></span><span class="end">${badge(f.level)}${icon('next')}</span></button>`).join('')
      || '<div class="card"><h3>No findings yet</h3><p>Mark a check as Problem, or add a finding here.</p></div>'}
    ${ro ? '' : `<button class="btn two full" data-a="addfind" data-x="${id}">Add a finding</button>`}
    <section class="card"><div class="row spread"><h3>Pictures of the ${word}</h3><span class="sub">${Math.min(w, 2)} of 2 needed</span></div>
      <p>Take 2 pictures that show the whole ${word}. Close-ups are extra.</p>${pics(picsOf({ job: id }), ro)}</section>`;
}

function findForm(f, ro) {
  const x = f.id, bad = ui.missFind === x, dis = ro ? ' disabled' : '';
  const here = !f.job && S.lastJob && !f.where ? `<button class="btn two full" data-a="usehere" data-x="${x}">Use ${JOBS[S.lastJob].pole}, ${JOBS[S.lastJob].place}</button>` : '';
  const list = picsOf({ f: x });
  return `${liveBox('alert', x)}
    ${f.job ? '' : `<section class="card ${bad && !f.where ? 'bad' : ''}"><label class="f" for="where">Where is it?</label><input type="text" id="where" data-i="where" data-x="${x}" value="${esc(f.where)}" placeholder="Pole number, road or landmark" autocomplete="off">${bad && !f.where ? '<p class="err">Add a place so a crew can find it.</p>' : ''}${here}</section>`}
    <section class="card ${bad && !f.what ? 'bad' : ''}"><label class="f" for="what">What is wrong?</label><textarea id="what" data-i="what" data-x="${x}" placeholder="Example: Middle insulator is cracked"${ro ? ' readonly' : ''}>${esc(f.what)}</textarea>${bad && !f.what ? '<p class="err">Describe the problem in a few words.</p>' : ''}<p class="sub">${liveBox('saved')}</p></section>
    <section class="card"><fieldset${dis} id="level"><legend>How urgent is it?</legend>${Object.entries(LEVELS).map(([k, l]) => `<button class="opt lv ${k}" data-a="set" data-x="${x}.level" data-v="${k}" aria-pressed="${f.level === k}"><b>${l.label}</b><span>${l.help}</span></button>`).join('')}</fieldset>${bad && !f.level ? '<p class="err">Choose how urgent it is.</p>' : ''}</section>
    <section class="card"><fieldset${dis}><legend>Which part?</legend><div class="chips">${opts(PARTS.map(p => [p, p]), f.part, 'set', x + '.part')}</div></fieldset></section>
    <section class="card"><h3>Pictures</h3>${pics(list, ro) || '<p>No pictures yet. Take one close-up of the problem.</p>'}</section>
    <section class="card"><fieldset${dis}><legend>What did you do about it?</legend><div class="chips">${opts(Object.entries(FIXES), f.fix, 'set', x + '.fix')}</div></fieldset>
      <label class="f" for="fnotes">Notes</label><textarea id="fnotes" data-i="fnotes" data-x="${x}" placeholder="Parts used, size, anything the next person needs"${ro ? ' readonly' : ''}>${esc(f.notes)}</textarea></section>
    ${ro ? '' : `<button class="btn plain full" data-a="delfind" data-x="${x}">${f.job ? 'Delete this finding' : f.sent ? 'Delete this report' : 'Delete this draft'}</button>`}`;
}

const tools = () => `<fieldset><legend>Phone signal</legend><div class="seg">${opts([['good', 'Good'], ['weak', 'Weak'], ['none', 'None']], S.signal, 'signal', '')}</div></fieldset>
  <fieldset><legend>A manager changes a job</legend><div style="display:grid;gap:8px"><button class="btn two" data-a="server" data-x="raise">Make a job urgent</button><button class="btn two" data-a="server" data-x="move">Give a job to someone else</button></div></fieldset>
  <button class="btn plain full" data-a="sheet" data-x="reset">Start over</button>
  <p class="sub">Names, places and phone numbers are samples. Sending is simulated.</p>`;

/* ---------- Bottom sheets ---------- */
const sheetTop = t => `<div class="top"><h2 tabindex="-1" id="st">${t}</h2><button class="hb" data-a="close" aria-label="Close">${icon('close')}</button></div>`;
const SHEETS = {
  contacts() {
    const off = signal() === 'none', at = JOBS[S.lastJob];
    const call = (name, sub, num, cls = '') => `<a class="call ${cls}" href="tel:${num.replace(/\D/g, '')}"><span><b>${name}</b><span style="display:block">${sub}</span></span>${icon('phone')}</a>`;
    return `${sheetTop('Emergency contacts')}
      ${off ? `<section class="alert"><h3>No signal. Use the radio</h3><p>Radio ${ME.radio.toLowerCase()} reaches the control center. Still try 911, because it can use any phone network nearby.</p></section>` : ''}
      ${call('Call 911', 'Fire, injury, or danger to people', '911', 'now')}
      ${call('Control center', `${PEOPLE.control.phone}, radio channel 3`, PEOPLE.control.phone)}
      ${call('Dana Ruiz, shift supervisor', PEOPLE.dana.phone, PEOPLE.dana.phone)}
      ${call('Tom Becker, safety officer', PEOPLE.tom.phone, PEOPLE.tom.phone)}
      <section class="card"><h3>Tell them where you are</h3>${at ? `<p>${at.pole}<br>${at.place}<br>GPS ${at.gps}</p><p class="sub">From the last job you opened. Check that you are still there.</p>` : '<p>Open your job to see the pole number, road and GPS here.</p>'}</section>`;
  },
  pics({ job, f, kind, err }) {
    const list = picsOf({ job, f }), word = job && JOBS[job].facts[1][1].includes('tower') ? 'tower' : 'pole', w = job ? wholePics(job) : 0;
    return `${sheetTop('Take pictures')}
      <p>${f ? esc(F(f).what || 'New finding') : JOBS[job].title}</p>
      ${f ? '' : `<fieldset><legend>What does it show?</legend><div class="seg">${opts([['whole', `Whole ${word}`], ['close', 'Close-up']], kind, 'pickind', '')}</div></fieldset><p>${w >= 2 ? `You have the 2 pictures of the whole ${word}.` : `${2 - w} more of the whole ${word} needed.`}</p>`}
      ${err ? `<p class="err" role="alert">${err}</p>` : ''}
      <label class="btn full">${icon('camera')}Open camera<input class="vh" type="file" accept="image/*" capture="environment" data-file></label>
      <label class="btn two full">Choose from this phone<input class="vh" type="file" accept="image/*" multiple data-file></label>
      <button class="btn plain full" data-a="samplepic">Add a sample picture</button>
      ${pics(list)}`;
  },
  photo({ id, ro }) {
    const p = S.photos.find(x => x.id === id);
    return `${sheetTop(p.kind === 'whole' ? 'Whole structure' : 'Close-up')}<img class="big" src="${PIC[id] || ''}" alt="${p.sample ? 'Sample drawing of a power pole' : 'Your picture'}"><p>${p.sample ? 'Sample picture, added' : 'Taken'} ${when(p.at)} by ${ME.name}. ${liveBox('sync', 'p_' + id, 'span')}</p>${ro ? '' : `<button class="btn plain full" data-a="delpic" data-x="${id}">Delete picture</button>`}`;
  },
  missing({ job }) {
    const m = missing(job);
    return `${sheetTop('Not finished yet')}<p>${plural(m.length, 'thing')} left. Tap one to go there.</p>${m.map((x, i) => `<button class="item" data-a="jump" data-x="${job}" data-v="${i}"><b>${esc(x.t)}</b>${icon('next')}</button>`).join('')}`;
  },
  finish({ job }) {
    const fs = findsOf(job), no = Object.values(JS(job).checks).filter(c => c.v === 'no').length;
    return `${sheetTop('Finish this job?')}<section class="card"><h3>${JOBS[job].title}</h3><ul class="todo"><li>${plural(JOBS[job].checks.length, 'check')} answered${no ? `, ${no} could not be checked` : ''}</li><li>${plural(fs.length, 'finding')}</li><li>${plural(S.photos.filter(p => p.job === job).length, 'picture')}</li></ul></section>
      ${signal() === 'none' ? '<p>No signal. The job is saved on this phone and sends by itself later.</p>' : ''}
      <button class="btn full" data-a="finishyes" data-x="${job}">Finish job</button><button class="btn plain full" data-a="close">Keep working</button>`;
  },
  keepfind({ job, c, v }) {
    return `${sheetTop('Keep the finding?')}<p>You wrote a finding for this check: ${esc(F(JS(job).checks[c].f)?.what || 'with pictures or notes')}</p><button class="btn full" data-a="keepfind" data-x="keep">Keep the finding</button><button class="btn two full" data-a="keepfind" data-x="drop">Delete the finding</button>`;
  },
  signout() {
    const n = S.out.length;
    if (signal() === 'none') return `${sheetTop('Stay signed in')}<p>There is no signal, so you could not sign in again. Sign out when signal is back.</p><button class="btn full" data-a="close">OK</button>`;
    return `${sheetTop('Sign out?')}<p>${n ? `${plural(n, 'item')} not sent yet. They stay on this phone and send after you sign in again.` : 'All your work is sent.'}</p><button class="btn full" data-a="close">Stay signed in</button><button class="btn two full" data-a="signout">Sign out</button>`;
  },
  reset: () => `${sheetTop('Start over?')}<p>This deletes every check, note, picture and message you added to the prototype.</p><button class="btn full" data-a="reset">Delete and start over</button><button class="btn plain full" data-a="close">Cancel</button>`
};

/* ---------- Drawing the screen ---------- */
const ui = { sheet: null, miss: '', missFind: '', key: null, scroll: {}, from: null };
const parse = h => { const [n, ...a] = h.replace(/^#/, '').split('-'); const s = SCREENS[n]; return s && (!s.ok || s.ok(...a)) ? { n, a, s, h: h.replace(/^#/, '') } : { n: 'reports', a: [], s: SCREENS.reports, h: 'reports' }; };
const here = () => parse(location.hash);
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };

function render() {
  const r = here(), main = $('#main');
  if (S.signedOut) {
    ui.key = null;
    put($('#head'), `<button class="hb sos" data-a="sheet" data-x="contacts" aria-label="Emergency contacts" title="Emergency contacts">${icon('phone')}</button><span></span><h1 tabindex="-1">Signed out</h1>`); put($('#act'), ''); put($('#nav'), '');
    put(main, `<section class="card"><h2>You are signed out</h2><p>${S.out.length ? `${plural(S.out.length, 'item')} not sent. Your work is safe on this phone.` : 'Your work is saved.'}</p><button class="btn full" data-a="signin">Sign in as ${ME.name}</button></section>`);
    return after();
  }
  const same = ui.key === r.h, prev = ui.key && parse(ui.key);
  if (!same && ui.key) ui.scroll[ui.key] = ui.top || 0;
  const isBack = prev && prev.s.up && prev.s.up(...prev.a) === r.h;
  const top = same ? main.scrollTop : isBack ? ui.scroll[r.h] || 0 : ui.keepTop ? main.scrollTop : 0;
  ui.keepTop = false;
  if (r.n === 'job') S.lastJob = r.a[0];
  if (r.n === 'chat' && S.unread[r.a[0]]) { delete S.unread[r.a[0]]; save(); }

  // Remember which control had focus so a redraw does not lose it
  const act = document.activeElement, fk = act && $('#phone').contains(act) ? (act.id ? '#' + act.id : act.dataset?.a ? `[data-a="${act.dataset.a}"][data-x="${act.dataset.x ?? ''}"]${act.dataset.v !== undefined ? `[data-v="${act.dataset.v}"]` : ''}` : '') : '';

  put($('#head'), `<button class="hb sos" data-a="sheet" data-x="contacts" aria-label="Emergency contacts" title="Emergency contacts">${icon('phone')}</button>
    ${r.s.up ? `<button class="hb back" data-a="back" aria-label="Back">${icon('back')}</button>` : '<span></span>'}
    <h1 tabindex="-1">${r.s.title(...r.a)}</h1>
    <button class="hb new" data-a="newreport" aria-label="Report a new problem" title="Report a new problem">${icon('report')}</button>`);
  put(main, r.s.body(...r.a));
  put($('#act'), r.s.act ? r.s.act(...r.a) : '');
  const unread = Object.values(S.unread).reduce((a, b) => a + b, 0);
  put($('#nav'), [['reports', 'Reports', 'list'], ['messages', 'Messages', 'chat'], ['me', 'Settings', 'gear']].map(([h, t, i]) => `<a href="#${h}" ${r.s.tab === h ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span>${h === 'messages' && unread ? `<i class="count">${unread}<span class="vh"> new</span></i>` : ''}</a>`).join(''));

  ui.key = r.h;
  if (S.hash !== r.h) { S.hash = r.h; save(); }
  main.scrollTop = r.s.bottom && !same ? main.scrollHeight : top;
  if (same && fk && document.activeElement !== act) $('#phone').querySelector(fk)?.focus({ preventScroll: true });
  if (!same && prev) $('#head h1').focus({ preventScroll: true });
  after();
}
function after() {
  put($('#side'), `<h2>Line inspection prototype</h2><p>Click through the phone. Use these controls to see what happens with no signal.</p><div class="panel card">${tools()}</div>`);
  drawSheet(); live();
}
$('#main').addEventListener('scroll', e => { ui.top = e.target.scrollTop; }, { passive: true });

let opener = null;
function drawSheet(fresh) {
  const box = $('#sheet'), s = ui.sheet;
  for (const id of ['head', 'strip', 'main', 'act', 'nav']) $('#' + id).inert = !!s;
  if (!s) return put(box, '');
  const old = box.querySelector('.sheet')?.scrollTop || 0;
  const changed = put(box, `<div class="scrim" data-a="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="st"${fresh ? '' : ' style="animation:none"'}>${SHEETS[s.n](s)}</section></div>`);
  if (changed) { const el = box.querySelector('.sheet'); if (fresh) $('#st').focus({ preventScroll: true }); else el.scrollTop = old; }
}
function openSheet(n, more = {}) {
  const a = document.activeElement;
  if (!ui.sheet) opener = a?.dataset?.a ? `[data-a="${a.dataset.a}"][data-x="${a.dataset.x ?? ''}"]` : null;
  ui.sheet = { n, ...more }; drawSheet(true);
}
function closeSheet() { const back = ui.sheet?.back; ui.sheet = null; if (back) { ui.sheet = back; render(); return; } render(); if (opener) $('#phone').querySelector(opener)?.focus({ preventScroll: true }); opener = null; }

let toastTimer = 0, undo = null;
function toast(text, onUndo) {
  undo = onUndo || null; clearTimeout(toastTimer);
  put($('#toast'), `<div><p>${esc(text)}</p>${onUndo ? '<button data-a="undo">Undo</button>' : ''}</div>`);
  toastTimer = setTimeout(() => put($('#toast'), ''), onUndo ? 7000 : 4000);
}

/* ---------- Finish rules ---------- */
function missing(id) {
  const st = JS(id), out = [], add = (t, h, sel) => out.push({ t, h, sel });
  const none = JOBS[id].checks.filter(c => !st.checks[c]?.v);
  if (none.length) add(`${plural(none.length, 'check')} not answered`, `job-${id}-details`, '#c_' + none[0]);
  JOBS[id].checks.forEach(c => { if (st.checks[c]?.v === 'no' && !st.checks[c].why) add(`Say why you can't check: ${CHECK[c][0].toLowerCase()}`, `job-${id}-details`, '#c_' + c); });
  findsOf(id).forEach(f => {
    const name = f.what ? `"${f.what.slice(0, 40)}"` : `${(f.part || 'new').toLowerCase()} finding`;
    if (!f.what) add(`Describe the ${name}`, `finding-${f.id}`, '#what');
    if (!f.level) add(`Choose how urgent: ${name}`, `finding-${f.id}`, '#level');
    if (openUrgent(f) && !f.told) add(`Tell the control center about ${name}`, `finding-${f.id}`);
  });
  const w = wholePics(id);
  if (w < 2) add(`${plural(2 - w, 'picture')} of the whole ${JOBS[id].facts[1][1].includes('tower') ? 'tower' : 'pole'}`, 'pics');
  return out;
}

/* ---------- Changes ---------- */
const newFind = o => { const f = { id: uid('f'), job: '', check: '', where: '', what: '', part: '', level: '', fix: '', notes: '', told: 0, sent: 0, at: Date.now(), ...o }; S.finds.push(f); return f; };
function touchFind(f, wait = 0) {
  if (!f.job && !f.sent) return save(); // drafts stay on the phone until Send report is tapped
  if (hasText(f)) queue('f_' + f.id, `${f.job ? 'Finding' : 'Report'}: ${f.what.slice(0, 50) || f.part || 'no description yet'}`, { urgent: openUrgent(f), wait });
  save();
}
const touchChecks = id => queue('c_' + id, `Checks: ${JOBS[id].title}`, { wait: 800 });

function dropFind(f) {
  const i = S.finds.indexOf(f), ps = S.photos.filter(p => p.f === f.id), wasSent = !!S.sent['f_' + f.id];
  S.finds.splice(i, 1); S.photos = S.photos.filter(p => p.f !== f.id);
  unqueue('f_' + f.id); ps.forEach(p => unqueue('p_' + p.id));
  if (wasSent) queue('x_' + f.id, 'Deleted: ' + (f.what.slice(0, 40) || 'finding'));
  const ck = f.job && f.check && JS(f.job).checks[f.check], old = ck && { ...ck };
  if (ck) delete JS(f.job).checks[f.check];
  save();
  return () => { S.finds.splice(i, 0, f); S.photos.push(...ps); unqueue('x_' + f.id); if (old) JS(f.job).checks[f.check] = old; ps.forEach(p => queue('p_' + p.id, 'Picture', { photo: true })); touchFind(f); };
}

async function addPic(url, sample) {
  const { job, f, kind } = ui.sheet, id = uid('p');
  PIC[id] = url;
  try { await dbDo('readwrite', s => s.put(url, id)); }
  catch (e) {
    if (e?.name === 'QuotaExceededError') { delete PIC[id]; ui.sheet.err = 'This phone is full, so the picture was not saved. Free up space and take it again.'; return drawSheet(); }
    ui.sheet.err = 'This picture is only kept while the app is open. The phone cannot store it.';
  }
  S.photos.push({ id, job, f: f || '', kind: f ? 'close' : kind, at: Date.now(), sample: !!sample });
  queue('p_' + id, `Picture: ${f ? F(f).what.slice(0, 40) || 'new finding' : JOBS[job].title}`, { photo: true });
  if (f) touchFind(F(f), 500);
  if (!f && wholePics(job) >= 2 && ui.sheet) ui.sheet.kind = 'close';
  save(); render();
}
async function readFiles(files) {
  ui.sheet.err = '';
  for (const file of files) {
    try {
      const img = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      await addPic(c.toDataURL('image/jpeg', 0.78));
    } catch { if (ui.sheet) { ui.sheet.err = 'That file could not be opened as a picture. Take it again or choose another one.'; drawSheet(); } }
  }
}
function samplePic(close) {
  const c = Object.assign(document.createElement('canvas'), { width: 720, height: 720 }), g = c.getContext('2d');
  const box = (col, ...r) => { g.fillStyle = col; g.fillRect(...r); };
  const wire = (y, sag) => { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(360, y + sag, 720, y - 10); g.stroke(); };
  const n = S.photos.length % 3;
  box(['#cfdff3', '#dfe6ec', '#c5d8ea'][n], 0, 0, 720, 720);
  g.strokeStyle = '#2b3140'; g.lineWidth = close ? 9 : 4;
  if (close) { box('#8a6a4c', 0, 420, 720, 96); box('#6e543c', 0, 494, 720, 22); [0, 1, 2, 3].forEach(i => box(i % 2 ? '#8d9bab' : '#a9b5c2', 270 - i * 6 + 18, 230 + i * 48, 180 + i * 12 - 36, 44)); box('#4c5563', 344, 170, 32, 64); wire(170, 40); }
  else { box('#8f9f78', 0, 580, 720, 140); box('#7b8c66', 0, 640, 720, 80); const x = 330 + n * 24; box('#75583f', x, 90, 30, 520); box('#8a6a4c', x - 150, 150, 330, 24); [-130, -40, 70, 150].forEach(d => box('#8793a3', x + d, 116, 20, 34)); [116, 122, 128].forEach((y, i) => wire(y, 46 + i * 12)); box('#fff', x + 3, 430, 24, 34); }
  box('#0f1b3d', 0, 660, 720, 60); g.fillStyle = '#fff'; g.font = '600 32px sans-serif'; g.fillText('Sample picture', 24, 701);
  return c.toDataURL('image/jpeg', 0.85);
}

/* ---------- Taps ---------- */
const DO = {
  go: x => go(x), back: () => { const r = here(); go(r.s.up(...r.a)); },
  tab: x => { ui.keepTop = true; go(x); },
  openfind: x => go(F(x).job ? 'finding-' + x : 'report-' + x),
  sheet: x => openSheet(x), close: closeSheet,
  scrim: (x, v, el, e) => { if (e.target === el) closeSheet(); },
  undo: () => { put($('#toast'), ''); const u = undo; undo = null; u?.(); render(); },

  tick(x, v, el) { const n = ROUTINE.find(r => r[0] === x)[1]; routine()[x] = el.checked ? Date.now() : 0; queue('r_day', `Today's checklist`, { wait: 800 }); save(); if (Object.values(S.routine.done).filter(Boolean).length === ROUTINE.length) toast('Checklist done.'); render(); },
  seen(x) { JS(x).notice = null; save(); render(); },

  check(x, v) {
    const [id, c] = x.split('.'), st = JS(id).checks, a = st[c] ||= {};
    if (a.v === v) return;
    const f = a.f && F(a.f);
    if (a.v === 'bad' && f) {
      if (hasText(f)) return openSheet('keepfind', { job: id, c, v });
      S.finds = S.finds.filter(y => y !== f); a.f = '';
    }
    a.v = v; if (v !== 'no') a.why = '';
    if (v === 'bad') a.f = newFind({ job: id, check: c, part: CHECK[c][0] }).id;
    touchChecks(id); save(); render();
  },
  keepfind(x) {
    const { job, c, v } = ui.sheet, a = JS(job).checks[c], f = F(a.f);
    if (x === 'drop') { f.check = ''; dropFind(f); } else f.check = '';
    JS(job).checks[c] = { v }; touchChecks(job); save(); closeSheet();
  },
  why(x, v) { const [id, c] = x.split('.'); JS(id).checks[c].why = v; touchChecks(id); save(); render(); },

  addfind: x => go('finding-' + newFind({ job: x }).id),
  set(x, v) { const [id, k] = x.split('.'), f = F(id); f[k] = f[k] === v && k !== 'level' ? '' : v; if (k === 'level' && v !== 'urgent') f.told = 0; touchFind(f); render(); },
  told(x) { F(x).told = Date.now(); touchFind(F(x)); render(); },
  delfind(x) { const f = F(x), up = here().s.up(x); const back = dropFind(f); ui.key = null; go(up); toast(f.job ? 'Finding deleted.' : 'Report deleted.', back); },
  usehere(x) { const j = JOBS[S.lastJob]; F(x).where = `${j.pole}, ${j.place}`; touchFind(F(x)); render(); },
  newreport() { const f = S.finds.find(y => !y.job && !y.sent) || newFind({}); save(); go('report-' + f.id); },
  sendreport(x) {
    const f = F(x);
    if (f.sent) return;
    if (!f.where.trim() || !f.what.trim() || !f.level) {
      ui.missFind = x; render();
      const el = $(!f.where.trim() ? '#where' : !f.what.trim() ? '#what' : '#level .opt'); el.focus(); el.scrollIntoView({ block: 'center' }); return;
    }
    ui.missFind = ''; f.sent = Date.now(); f.at = f.sent; touchFind(f);
    const danger = openUrgent(f) && !f.told;
    if (danger) { render(); $('#main').scrollTop = 0; } else go('reports');
    toast(signal() === 'none' ? 'Report saved. It sends when signal is back.' : 'Report is being sent.');
  },

  takepics: (x, v) => openSheet('pics', { job: x, f: v || '', kind: x && wholePics(x) >= 2 ? 'close' : 'whole' }),
  pickind: (x, v) => { ui.sheet.kind = v; drawSheet(); },
  samplepic: () => addPic(samplePic(ui.sheet.f || ui.sheet.kind === 'close'), true),
  viewpic: (x, v) => { const back = ui.sheet; openSheet('photo', { id: x, ro: !!v, back }); },
  delpic(x) {
    const i = S.photos.findIndex(p => p.id === x), [p] = S.photos.splice(i, 1);
    unqueue('p_' + x); save(); closeSheet();
    toast('Picture deleted.', () => { S.photos.splice(i, 0, p); queue('p_' + x, 'Picture', { photo: true }); save(); });
  },

  finish(x) { if (missing(x).length) { ui.miss = x; render(); openSheet('missing', { job: x }); } else openSheet('finish', { job: x }); },
  finishyes(x) {
    if (missing(x).length) return DO.finish(x);
    JS(x).done = Date.now(); JS(x).notice = null; ui.miss = ''; queue('d_' + x, `Finished: ${JOBS[x].title}`, { urgent: levelOf(x) === 'urgent' }); save();
    ui.sheet = null; opener = null; go('reports'); toast(signal() === 'none' ? 'Job finished. It sends when signal is back.' : 'Job finished.');
  },
  jump(x, v) {
    const m = missing(x)[v]; ui.sheet = null; opener = null;
    if (m.h === 'pics') { render(); return openSheet('pics', { job: x, f: '', kind: 'whole' }); }
    go(m.h); requestAnimationFrame(() => setTimeout(() => { const el = m.sel && $(m.sel); if (el) { el.scrollIntoView({ block: 'start' }); (el.matches('textarea') ? el : el.querySelector('button'))?.focus({ preventScroll: true }); } }, 30));
  },
  reopen(x) { JS(x).done = 0; unqueue('d_' + x); queue('o_' + x, `Opened again: ${JOBS[x].title}`); save(); render(); },

  sendmsg(x) {
    const t = thread(x), text = t.draft.trim();
    if (!text) return $('#draft').focus();
    const m = { id: uid('m'), from: 'me', at: Date.now(), text };
    t.msgs.push(m); t.draft = ''; queue('m_' + m.id, `Message to ${PEOPLE[x].name}`); save();
    $('#act')._h = ''; render(); $('#main').scrollTop = 1e9; $('#draft').focus();
  },

  alerts() { S.alerts = !S.alerts; save(); render(); },
  signal(x, v) { S.signal = v; if (v === 'none') doneUntil = 0; save(); pump(); render(); },
  server(x) {
    if (S.applied[x]) return toast('You already tried this. Press Start over to try it again.');
    S.applied[x] = 1; S.server.push(x); save();
    if (signal() === 'none') toast('The manager made a change. This phone gets it when signal is back.');
    else { applyServer(); render(); toast(x === 'raise' ? '"Cracked insulator" is now urgent.' : '"Leaning pole" went to Luis Ortega.'); }
  },
  signout() { S.signedOut = true; ui.sheet = null; opener = null; save(); render(); },
  signin() { S.signedOut = false; save(); $('#main')._h = ''; location.hash = 'reports'; render(); },
  async reset() {
    S = fresh(); Object.keys(PIC).forEach(k => delete PIC[k]);
    try { await dbDo('readwrite', s => s.clear()); } catch { /* nothing stored */ }
    Object.assign(ui, { sheet: null, miss: '', missFind: '', key: null, scroll: {} }); opener = null; catchUp = false; doneUntil = 0;
    saveNow(); location.hash = 'reports'; render(); toast('Started over.');
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.tagName === 'FORM' || el.type === 'checkbox') return;
  DO[el.dataset.a](el.dataset.x, el.dataset.v, el, e);
});
document.addEventListener('submit', e => { e.preventDefault(); DO[e.target.dataset.a](e.target.dataset.x); });
document.addEventListener('change', e => {
  if (e.target.matches('[data-file]')) { const files = [...e.target.files]; e.target.value = ''; if (files.length) readFiles(files); }
  else if (e.target.type === 'checkbox') DO[e.target.dataset.a](e.target.dataset.x, '', e.target);
});
document.addEventListener('input', e => {
  const { i, x } = e.target.dataset, v = e.target.value;
  if (!i) return;
  if (i === 'notes') { JS(x).notes = v; queue('n_' + x, `Notes: ${JOBS[x].title}`, { wait: 1500 }); save(); }
  else if (i === 'draft') { thread(x).draft = v; save(); }
  else { F(x)[i === 'fnotes' ? 'notes' : i] = v; touchFind(F(x), 1500); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ui.sheet) closeSheet();
  if (e.key === 'Tab' && ui.sheet) {
    const all = [...$('#sheet').querySelectorAll('button, a, input')], a = document.activeElement;
    if (e.shiftKey && (a === all[0] || a.id === 'st')) { e.preventDefault(); all.at(-1).focus(); }
    else if (!e.shiftKey && a === all.at(-1)) { e.preventDefault(); all[0].focus(); }
  }
});
addEventListener('hashchange', () => { ui.sheet = null; render(); });

loadPics().then(() => {
  if (!location.hash && S.hash) { try { history.replaceState(null, '', '#' + S.hash); } catch { location.hash = S.hash; } } // open where the person left off
  if (S.out.length && signal() === 'none') catchUp = true;
  render();
});
