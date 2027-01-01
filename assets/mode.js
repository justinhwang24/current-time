/* display (default): fullscreen, no links.  normal (?mode=normal): same size, plus links.
   Press M or double-click/tap to switch. */
function applyMode(m) {
  document.body.className = m;
  const u = new URL(location.href);
  m === 'normal' ? u.searchParams.set('mode', 'normal') : u.searchParams.delete('mode');
  history.replaceState(null, '', u);
  document.querySelectorAll('a[data-page]').forEach(a => {
    a.href = a.getAttribute('href').split('?')[0] + (m === 'normal' ? '?mode=normal' : '');
  });
}
const toggle = () => applyMode(document.body.className === 'normal' ? 'display' : 'normal');
applyMode(new URLSearchParams(location.search).get('mode') === 'normal' ? 'normal' : 'display');
addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') toggle(); });
document.addEventListener('dblclick', e => { if (!e.target.closest('a')) toggle(); });
document.querySelector('a[data-display]').addEventListener('click', e => { e.preventDefault(); applyMode('display'); });

/* fullscreen with no browser bars (45px allows for a notch): center exactly, no lift */
const checkFull = () => document.documentElement.classList.toggle('full', innerHeight >= screen.height - 45);
checkFull();
addEventListener('resize', checkFull);
