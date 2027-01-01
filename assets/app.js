const $ = s => document.querySelector(s);

/* ---------- view (time | date | year) and mode (display | normal), plus whether the date shows its weekday ---------- */

// Remembered across refreshes of this tab; a new tab starts on time in normal mode.
const state = { view: 'time', mode: 'normal', weekday: true, ...JSON.parse(sessionStorage.getItem('state')) };

function set(change) {
  Object.assign(state, change);
  sessionStorage.setItem('state', JSON.stringify(state));
  document.body.dataset.view = state.view;
  document.body.dataset.mode = state.mode;
  document.title = { time: 'Current Time', date: 'Current Date', year: 'Current Year' }[state.view];
  document.querySelectorAll('.value').forEach(v => { v.hidden = v.id !== state.view; });
  $('#date .reel').hidden = !state.weekday;
  $('#weekday').hidden = state.view !== 'date';
  $('#weekday span').textContent = state.weekday ? 'Hide weekday' : 'Show weekday';
  document.querySelectorAll('.tab').forEach(b =>
    b.setAttribute('aria-current', b.dataset.view === state.view));
}

const toggleMode = () => set({ mode: state.mode === 'normal' ? 'display' : 'normal' });

document.querySelectorAll('.tab').forEach(b =>
  b.addEventListener('click', () => set({ view: b.dataset.view })));
$('#weekday').addEventListener('click', () => set({ weekday: !state.weekday }));
$('#display').addEventListener('click', () => set({ mode: 'display' }));
document.querySelectorAll('.value').forEach(v => v.addEventListener('click', toggleMode));
const KEYS = {
  t: () => set({ view: 'time' }),
  d: () => set({ view: 'date' }),
  y: () => set({ view: 'year' }),
  w: () => state.view === 'date' && set({ weekday: !state.weekday }),
  m: toggleMode,
};
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  KEYS[e.key.toLowerCase()]?.();
});

/* ---------- time: plain text, no animation ---------- */

const pad = n => String(n).padStart(2, '0');
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

function showTime(d) {
  const h = d.getHours();
  setText($('#clock'), `${h % 12 || 12}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
  setText($('#ampm'), h < 12 ? 'am' : 'pm');
}

/* ---------- date and year: odometer ---------- */

const ROLL = { duration: 500, easing: 'cubic-bezier(.2, .8, .2, 1)' };

function roll(reel, value) {
  const old = reel.dataset.value;
  if (value === old) return;

  const oldWidth = reel.getBoundingClientRect().width;
  const strip = document.createElement('span');
  strip.className = 'strip';
  strip.textContent = value;
  reel.replaceChildren(strip);
  reel.dataset.value = value;
  if (old === undefined || !reel.offsetParent) return;   // first draw, or not on screen

  // The new value is already in place; the animation only slides in to it.
  const ghost = document.createElement('span');
  ghost.className = 'old';
  ghost.textContent = old;
  const newWidth = reel.getBoundingClientRect().width;
  strip.append(ghost);
  reel.animate({ width: [`${oldWidth}px`, `${newWidth}px`] }, ROLL);
  strip.animate({ transform: ['translateY(1.2em)', 'none'] }, ROLL).onfinish = () => ghost.remove();
}

function rollAll(id, values) {
  document.querySelectorAll(`#${id} .reel`).forEach((reel, i) => roll(reel, values[i]));
}

const name = (d, part) => d.toLocaleDateString('en-US', { [part]: 'short' });

function showDate(d) {
  const day = d.getDate();
  const tens = day < 10 ? '' : String(Math.floor(day / 10));
  rollAll('date', [name(d, 'weekday'), name(d, 'month'), tens, String(day % 10)]);
}

const showYear = d => rollAll('year', String(d.getFullYear()));

/* ---------- start ---------- */

function tick() {
  const now = new Date();
  showTime(now);
  showDate(now);
  showYear(now);
}

set({});
tick();
setInterval(tick, 100);
document.addEventListener('visibilitychange', tick);
