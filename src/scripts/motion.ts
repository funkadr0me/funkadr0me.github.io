// Motion behaviours that CSS can't do alone:
// - reveal sections as they scroll into view
// - wash a drawing's color in over its ink lines
// - frost the nav once you scroll past the hero
// - flip the hero headline's verb and noun (flip-headline.ts)
// The `motion` class on <html> (set in BaseLayout) is the on-switch; with reduced motion it's never set.

import { initFlipHeadline } from './flip-headline';
import { initLoopToggle } from './loop-control';
import { initEgg } from './egg';

const root = document.documentElement;
const motionOn = root.classList.contains('motion');

// Flipping headline ------------------------------------------------------------
if (motionOn) {
  initLoopToggle();
  initFlipHeadline();
}

initEgg(); // PROTOTYPE: the headline period's easter egg; works with motion off too

// Scroll reveals (also drives the claret band's wipe) -------------------------
const revealTargets = document.querySelectorAll<HTMLElement>('[data-reveal], [data-wipe]');
if (motionOn && 'IntersectionObserver' in window) {
  const revealer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-revealed', '');
          revealer.unobserve(entry.target); // reveal once
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );
  revealTargets.forEach((el) => revealer.observe(el));
} else {
  revealTargets.forEach((el) => el.setAttribute('data-revealed', ''));
}

// Drawings that start as ink -----------------------------------------------------
// Once most of the drawing is on screen: a beat on the ink, then the color washes in (motion.css, section 7).
// The ink copy is fetched a screen ahead, so a visit that never scrolls, or has motion off, doesn't pay for it.
const washTargets = document.querySelectorAll<HTMLElement>('[data-wash]');
const washed = (el: HTMLElement) => { el.dataset.wash = 'done'; };
const fetchInk = (el: HTMLElement) => {
  const ink = el.querySelector<HTMLImageElement>('.ink');
  if (!ink || ink.src) return;
  if (ink.dataset.srcset) ink.srcset = ink.dataset.srcset;
  ink.src = ink.dataset.src ?? '';
};
if (motionOn && 'IntersectionObserver' in window) {
  const fetcher = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        fetcher.unobserve(entry.target);
        fetchInk(entry.target as HTMLElement);
      }
    },
    { rootMargin: '100% 0px' },
  );
  const washer = new IntersectionObserver(
    (entries) => {
      let turn = 0; // drawings that come in together (a row of cards) color one after another
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const wait = 900 + 250 * turn++;
        const el = entry.target as HTMLElement;
        washer.unobserve(el); // once
        fetchInk(el);
        const loaded = Promise.all([...el.querySelectorAll('img')].map((picture) => picture.decode()));
        const tooSlow = new Promise((_, reject) => window.setTimeout(reject, 2000));
        Promise.race([loaded, tooSlow]).then(() => {
          window.setTimeout(() => {
            el.querySelector('.color')?.addEventListener('animationend', () => washed(el), { once: true });
            el.dataset.wash = 'on';
          }, wait);
        }).catch(() => washed(el)); // a slow or failed picture: show the drawing as it is
      }
    },
    { threshold: 0.6 },
  );
  washTargets.forEach((el) => { fetcher.observe(el); washer.observe(el); });
} else {
  washTargets.forEach(washed);
}

// Frosted nav past the hero ----------------------------------------------------
const header = document.querySelector<HTMLElement>('.site-header');
const hero = document.querySelector<HTMLElement>('.hero');
if (header && hero && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => header.toggleAttribute('data-past-hero', !entry.isIntersecting),
    { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
  ).observe(hero);
}
