// Deals a game of Word sort: four groups from the list in src/content/word-sort.json, three words from each.
// A word may sit in more than one group ("Scripts" is both a thing Purna tunes and part of a TV production):
// that is the trap. Every deal is checked to have exactly one way to sort it, so the trap is never unfair.

export const GROUPS = 4;
export const PER_GROUP = 3;

export interface Group { name: string; words: string[] }

const shuffled = <T>(list: T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
export { shuffled };

/** How many ways the words can be sorted into the groups, three to each; stops counting at two. */
export function solutions(groups: Group[], words: string[]): number {
  const room = groups.map(() => PER_GROUP);
  const place = (i: number): number => {
    if (i === words.length) return 1;
    let found = 0;
    for (let g = 0; g < groups.length && found < 2; g++) {
      if (room[g] === 0 || !groups[g].words.includes(words[i])) continue;
      room[g]--;
      found += place(i + 1);
      room[g]++;
    }
    return found;
  };
  return place(0);
}

/** Three words from each group, no word twice, sortable in one way only; undefined when that can't be had. */
function pick(groups: Group[]): Group[] | undefined {
  // The smallest groups choose first: a group of exactly three needs all its words.
  const bySize = [...groups].sort((a, b) => a.words.length - b.words.length);
  for (let attempt = 0; attempt < 40; attempt++) {
    const used = new Set<string>();
    const dealt = bySize.map((group) => {
      const words = shuffled(group.words.filter((word) => !used.has(word))).slice(0, PER_GROUP);
      words.forEach((word) => used.add(word));
      return { name: group.name, words: group.words.filter((word) => words.includes(word)) }; // in the list's own order
    });
    if (dealt.some((group) => group.words.length < PER_GROUP)) continue;
    if (solutions(groups, dealt.flatMap((group) => group.words)) === 1) return dealt;
  }
  return undefined;
}

/** A dealer that goes through every group before one comes back, so "Play again" brings new ones. */
export function dealer(all: Group[]) {
  let deck: Group[] = [];
  return (): Group[] | undefined => {
    for (let attempt = 0; attempt < 40; attempt++) {
      if (deck.length < GROUPS) deck = [...deck, ...shuffled(all.filter((group) => !deck.includes(group)))];
      const four = deck.slice(0, GROUPS);
      const dealt = four.length === GROUPS ? pick(four) : undefined;
      if (dealt) {
        deck = deck.slice(GROUPS);
        return shuffled(dealt);
      }
      deck = shuffled(all);
    }
    return undefined;
  };
}
