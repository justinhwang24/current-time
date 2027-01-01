/* plain clock, no animation */
const hms = document.getElementById('hms'), ap = document.getElementById('ap');
function tick() {
  const d = new Date(), h = d.getHours();
  const p = n => String(n).padStart(2, '0');
  const s = (h % 12 || 12) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  if (hms.textContent !== s) hms.textContent = s;
  const a = h < 12 ? 'am' : 'pm';
  if (ap.textContent !== a) ap.textContent = a;
}
tick();
setInterval(tick, 100);
document.addEventListener('visibilitychange', tick);
