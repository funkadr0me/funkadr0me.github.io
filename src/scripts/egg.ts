// PROTOTYPE: the headline's period is an easter egg that opens the Word sort game.
// Pulses three times once the first headline change has landed (motion only), unless the visitor has found
// it before. On a touchscreen the first tap shows the tooltip and the second follows the link. Esc closes it.

const FOUND = 'egg-found';
const PULSE_AFTER_MS = 4200; // the first headline change starts at 2.6s and takes about a second

export function initEgg() {
  const egg = document.querySelector<HTMLAnchorElement>('[data-egg]');
  if (!egg) return;

  const found = () => {
    egg.removeAttribute('data-pulse');
    try { localStorage.setItem(FOUND, '1'); } catch { /* private mode: it just pulses again next time */ }
  };
  let seen = false;
  try { seen = localStorage.getItem(FOUND) === '1'; } catch { /* ignore */ }
  if (!seen && document.documentElement.classList.contains('motion')) {
    setTimeout(() => { if (!egg.matches(':hover')) egg.setAttribute('data-pulse', ''); }, PULSE_AFTER_MS);
    egg.addEventListener('animationend', () => egg.removeAttribute('data-pulse'), { once: true });
  }

  egg.addEventListener('pointerenter', () => { egg.removeAttribute('data-closed'); found(); });
  egg.addEventListener('focus', found);

  // Touch: the first tap opens the tooltip, the second opens the game.
  egg.addEventListener('click', (event) => {
    const touch = matchMedia('(hover: none)').matches;
    if (touch && !egg.hasAttribute('data-open')) {
      event.preventDefault();
      egg.setAttribute('data-open', '');
      found();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!egg.contains(event.target as Node)) egg.removeAttribute('data-open');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { egg.removeAttribute('data-open'); egg.setAttribute('data-closed', ''); }
  });
  egg.addEventListener('blur', () => egg.removeAttribute('data-closed'));
}
