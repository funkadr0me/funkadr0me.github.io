// Word sort, the game on /play/: pick three words that belong together, four times. The page is play.astro.
// Tiles and controls are real buttons; the status line is read out by screen readers. A solved group folds into
// a band like the headline's split-flap letters (only with motion on), and the band always says its name.

import { dealer, shuffled, GROUPS, PER_GROUP, type Group } from './word-sort-deal';

const MISTAKES = 4;
const FOLD_MS = 240;
const REVEAL_MS = 500; // between the groups shown after a lost game

const root = document.querySelector<HTMLElement>('[data-word-sort]');
if (root) init(root);

function init(root: HTMLElement) {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const board = $('board'), status = $('status'), left = $('left'), dots = $('dots');
  const shuffle = $<HTMLButtonElement>('shuffle'), clear = $<HTMLButtonElement>('clear');
  const submit = $<HTMLButtonElement>('submit'), again = $<HTMLButtonElement>('again');
  const deal = dealer(JSON.parse(root.dataset.wordSort ?? '[]') as Group[]);
  const motion = document.documentElement.classList.contains('motion');
  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, motion ? ms : 0));

  let groups: Group[] = [];
  let found = new Set<Group>();
  let picked = new Set<string>();
  let tried = new Set<string>();
  let mistakes = 0;
  let busy = false; // while tiles fold, or the game is over

  const tiles = () => [...board.querySelectorAll<HTMLButtonElement>('.ws-tile')];
  const tileOf = (word: string) => tiles().find((tile) => tile.dataset.word === word)!;
  const groupOf = (word: string) => groups.find((group) => group.words.includes(word))!;
  // Emptied first, so the same message twice in a row is read out twice.
  const say = (text: string) => {
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = text; });
  };

  function sync() {
    tiles().forEach((tile) => tile.setAttribute('aria-pressed', String(picked.has(tile.dataset.word!))));
    // aria-disabled, not disabled: a disabled button drops keyboard focus when it was the one just pressed.
    submit.setAttribute('aria-disabled', String(picked.size !== PER_GROUP));
    clear.setAttribute('aria-disabled', String(picked.size === 0));
    left.textContent = `Mistakes left: ${MISTAKES - mistakes}`;
    [...dots.children].forEach((dot, i) => dot.classList.toggle('spent', i >= MISTAKES - mistakes));
  }

  function toggle(word: string) {
    if (busy) return;
    if (picked.has(word)) picked.delete(word);
    else if (picked.size < PER_GROUP) picked.add(word);
    else return say('Three at a time. Deselect one first.');
    sync();
  }

  function start() {
    const dealt = deal();
    if (!dealt) return;
    groups = dealt;
    found = new Set(); picked = new Set(); tried = new Set();
    mistakes = 0; busy = false;
    board.replaceChildren(...shuffled(groups.flatMap((group) => group.words)).map((word) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'ws-tile';
      tile.textContent = word;
      tile.dataset.word = word;
      tile.addEventListener('click', () => toggle(word));
      return tile;
    }));
    [shuffle, clear, submit].forEach((button) => { button.hidden = false; });
    again.hidden = true;
    status.textContent = '';
    sync();
  }

  /** Three tiles become one band above the rest. */
  function band(group: Group) {
    found.add(group);
    const el = document.createElement('div');
    el.className = 'ws-band';
    el.dataset.hue = String(groups.indexOf(group));
    const name = document.createElement('span');
    name.className = 'ws-name';
    name.textContent = group.name;
    const words = document.createElement('span');
    words.textContent = group.words.join(', ');
    el.append(name, words);
    group.words.forEach((word) => tileOf(word).remove());
    const last = [...board.querySelectorAll('.ws-band')].at(-1);
    if (last) last.after(el);
    else board.prepend(el);
  }

  function end(text: string) {
    say(text);
    const focused = root.contains(document.activeElement);
    again.hidden = false;
    [shuffle, clear, submit].forEach((button) => { button.hidden = true; });
    if (focused) again.focus({ preventScroll: true });
  }

  async function check() {
    if (busy) return;
    if (picked.size !== PER_GROUP) return say('Pick three words first.');
    const words = [...picked];
    const key = [...words].sort().join('|');
    if (tried.has(key)) return say('You’ve tried those three already.');
    tried.add(key);

    const group = groups.find((one) => words.every((word) => one.words.includes(word)));
    if (group) {
      busy = true;
      words.forEach((word) => tileOf(word).classList.add('fold'));
      await wait(FOLD_MS);
      picked.clear();
      band(group);
      sync();
      if (found.size === GROUPS) return end(mistakes ? `Sorted, with ${mistakes} ${mistakes === 1 ? 'slip' : 'slips'}.` : 'Sorted, not a slip.');
      busy = false;
      return say(`Found one: ${group.name}.`);
    }

    mistakes++;
    sync();
    if (mistakes < MISTAKES) {
      words.forEach((word) => {
        const tile = tileOf(word);
        tile.classList.add('nudge');
        tile.addEventListener('animationend', () => tile.classList.remove('nudge'), { once: true });
      });
      const close = groups.some((one) => words.filter((word) => groupOf(word) === one).length === PER_GROUP - 1);
      return say(close ? 'One away.' : 'Not a group.');
    }

    busy = true;
    picked.clear();
    sync();
    say('Out of tries. Here’s how they sort.');
    for (const one of groups.filter((g) => !found.has(g))) {
      await wait(REVEAL_MS);
      band(one);
    }
    end('Out of tries. Here’s how they sort.');
  }

  shuffle.addEventListener('click', () => { if (!busy) board.append(...shuffled(tiles())); });
  clear.addEventListener('click', () => { if (!busy) { picked.clear(); sync(); } });
  submit.addEventListener('click', check);
  again.addEventListener('click', () => { start(); tiles()[0]?.focus({ preventScroll: true }); });
  start();
}
