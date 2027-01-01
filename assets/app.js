const $ = s => document.querySelector(s);

/* ---------- view (time | year) and mode (display | normal) ---------- */

// Remembered across refreshes of this tab; a new tab starts on time in display mode.
const state = { view: 'time', mode: 'display', ...JSON.parse(sessionStorage.getItem('state')) };

function set(change) {
  Object.assign(state, change);
  sessionStorage.setItem('state', JSON.stringify(state));
  Object.assign(document.body.dataset, state);
  document.title = state.view === 'year' ? 'Current Year' : 'Current Time';
  document.querySelectorAll('.tab').forEach(b =>
    b.setAttribute('aria-current', b.dataset.view === state.view));
}

const toggleMode = () => set({ mode: state.mode === 'normal' ? 'display' : 'normal' });

document.querySelectorAll('.tab').forEach(b =>
  b.addEventListener('click', () => set({ view: b.dataset.view })));
$('#display').addEventListener('click', () => set({ mode: 'display' }));
document.querySelectorAll('.value').forEach(v => v.addEventListener('click', toggleMode));
addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) toggleMode();
});

/* ---------- time: plain text, no animation ---------- */

const pad = n => String(n).padStart(2, '0');
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

function showTime(d) {
  const h = d.getHours();
  setText($('#clock'), `${h % 12 || 12}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
  setText($('#ampm'), h < 12 ? 'am' : 'pm');
}

/* ---------- year: odometer ---------- */

const ROLL_MS = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--roll')) * 1000 || 500;
let shownYear = '', strips = [];

function moveTo(strip, row, animate) {
  strip.style.transition = animate ? '' : 'none';
  strip.style.transform = `translateY(${-row}em)`;
}

function showYear(d) {
  const year = String(d.getFullYear());
  if (year === shownYear) return;

  if (year.length !== shownYear.length) {
    // Each digit is a strip of 0-9 plus a second 0, so 9 can roll forward to 0.
    const strip = '<div class="digit"><div class="strip">' +
      [...'01234567890'].map(n => `<div>${n}</div>`).join('') + '</div></div>';
    $('#year').innerHTML = strip.repeat(year.length);
    strips = [...document.querySelectorAll('.strip')];
    strips.forEach((s, i) => moveTo(s, +year[i], false));
  } else {
    strips.forEach((s, i) => {
      if (year[i] === shownYear[i]) return;
      const wraps = year[i] === '0';
      moveTo(s, wraps ? 10 : +year[i], true);
      if (wraps) setTimeout(() => moveTo(s, 0, false), ROLL_MS + 100);   // back to the first 0, unseen
    });
  }
  shownYear = year;
}

/* ---------- start ---------- */

function tick() {
  const now = new Date();
  showTime(now);
  showYear(now);
}

set({});
tick();
setInterval(tick, 100);
document.addEventListener('visibilitychange', tick);
