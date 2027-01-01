/* odometer-style current year; rolls at local midnight on Jan 1 */
const root = document.getElementById('year');
let digits = [];

function build(str) {
  root.innerHTML = '';
  digits = [...str].map(ch => {
    const d = document.createElement('div'); d.className = 'digit';
    const s = document.createElement('div'); s.className = 'strip';
    s.innerHTML = [0,1,2,3,4,5,6,7,8,9,0].map(n => `<div>${n}</div>`).join('');
    d.appendChild(s); root.appendChild(d);
    const o = { strip: s, pos: +ch };
    s.style.transition = 'none';
    s.style.transform = `translateY(${-o.pos}em)`;
    return o;
  });
}

function show(str) {
  if (digits.length !== str.length) return build(str);
  [...str].forEach((ch, i) => {
    const o = digits[i], n = +ch;
    if (o.pos === n) return;
    const s = o.strip;
    const target = n === 0 ? 10 : n;   // 9 -> 0 rolls forward using the extra 0
    s.style.transition = '';
    s.style.transform = `translateY(${-target}em)`;
    o.pos = n;
    if (target === 10) {
      s.addEventListener('transitionend', function f() {
        s.removeEventListener('transitionend', f);
        if (o.pos !== 0) return;
        s.style.transition = 'none';
        s.style.transform = 'translateY(0em)';
      });
    }
  });
}

let current = '';
function tick() {
  const y = String(new Date().getFullYear());
  if (y === current) return;
  const first = current === '';
  current = y;
  first ? build(y) : show(y);
}
tick();
setInterval(tick, 100);
document.addEventListener('visibilitychange', tick);
