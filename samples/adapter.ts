// Lets plain sentences drive a program that only knows its own codes. A language model picks one command out of a list,
// and that is all it may do. Ordinary code looks up the names and the numbers, so nothing can be made up, and a command
// that changes something waits for a person.
//
//   const read = adapter(commands, names, beyond, embed);
//   read('Get us 40 more HDMI cables'); // { ok: true, line: '8 2040 40', asks: true, ... }

/** Something the program can do already. */
export type Command = {
  code: string;
  /** What it is for, in words a person understands. */
  does: string;
  /** What people say when they want it. A name stands there as its kind: "put order on hold". */
  said: readonly string[];
  /** What follows the code, in this order: a kind of name, or 'number'. */
  needs: readonly string[];
  /** Words that rule it out. To a small model "send it" and "do not send it" mean nearly the same. */
  never?: readonly string[];
  /** It changes something. */
  changes?: boolean;
};

/** A name the program knows, with what people call it. */
export type Name = { kind: string; key: string; words: string };

/** A text as a vector of length 1. Any embedding model will do. */
export type Embed = (text: string) => ArrayLike<number> | undefined;

export type Reading =
  /** `line` goes in at the prompt. With `asks` a person has to agree first. */
  | { ok: true; command: Command; line: string; names: Name[]; score: number; asks: boolean }
  /** The command is clear, but not which one of these, or how many. */
  | { ok: false; why: 'missing'; command: Command; needs: string; options: Name[]; score: number }
  /** Nothing here fits. Saying so beats a guess. */
  | { ok: false; why: 'unclear'; score: number };

/** Below this, the sentence is about something else. */
export const CLEAR = 0.5;
/** How far a command falls behind when the sentence lacks what it needs, or names something it has no use for. */
const MISFIT = 0.12;
/** What a telling word is worth, such as "overdue", which only one command's examples use. */
const EXACT = 0.05;
/** When one part is this much clearer about something the program can't do, the other parts don't count. */
const SURELY = 0.15;

const numbers = (words: string, value: (i: number) => number) => words.split(' ').map((word, i): [string, number] => [word, value(i)]);
const COUNTS = new Map([
  ...numbers('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty', (i) => i + 1),
  ...numbers('thirty forty fifty sixty seventy eighty ninety hundred', (i) => (i + 3) * 10),
  ['couple', 2],
  ['dozen', 12],
]);
/** 10 m and 55 in belong to the name of a thing. Nobody orders ten of them by saying that. */
const MEASURE = /(\d+)\s*-?\s*(?:mm|m|metres?|meters?|in|inch|inches|")(?![a-z])/gi;

/** Asking never changes anything. "Is it on hold?" is close to "put it on hold", and only one of them may stop an order. */
const QUESTION = /^\W*(?:is|are|was|were|why|when|what|who|whose|how|where|which|does|did|has|had|do (?:we|you|they|i))\b/i;

type Known = { name: Name; words: ReadonlySet<string> };
type Match = { command?: Command; score: number };

/** Words and numbers, with a "not" where the sentence has a "don't". */
const split = (text: string): string[] => text.toLowerCase().replace(/n['\u2019]t\b/g, ' not').match(/[a-z]+|\d+/g) ?? [];
/** "Cables" is a cable, and "boxes" are a box. */
const single = (word: string): string => (word.length > 2 ? word.replace(/(?<=[sxz]|ch|sh)es$|(?<=[^s])s$/, '') : word);

/** `beyond` is what people also ask for although the program can't do it. Without that, everything looks like a command. */
export function adapter(commands: readonly Command[], names: readonly Name[], beyond: readonly string[], embed: Embed): (sentence: string) => Reading {
  const vectors = (list: readonly string[]) => list.map((text) => embed(text)).filter((v) => v !== undefined);
  const said = commands.map((c) => vectors(c.said));
  const outside = vectors(beyond);
  /** Words that only one command's examples use, with the place of that command. */
  const telling = new Map<string, number>();
  for (const [i, c] of commands.entries()) for (const word of new Set(c.said.flatMap(split).map(single))) telling.set(word, telling.has(word) ? -1 : i);
  for (const word of beyond.flatMap(split).map(single)) telling.set(word, -1);
  const known: Known[] = names.map((name) => ({ name, words: new Set(split(name.words).map(single)) }));
  const kinds = [...new Set(names.map((n) => n.kind))];

  /** Every name the sentence could mean: by its number, or by the most words in common. */
  const named = (kind: string, words: readonly string[]): { list: Name[]; number: boolean } => {
    const mine = known.filter(({ name }) => name.kind === kind);
    const byKey = mine.filter(({ name }) => words.includes(name.key.toLowerCase()));
    if (byKey.length) return { list: byKey.map(({ name }) => name), number: /\d/.test(byKey[0]!.name.key) };
    const hits = mine.map(({ name, words: own }) => ({ name, n: new Set(words.filter((w) => own.has(w))).size }));
    const most = Math.max(0, ...hits.map((h) => h.n));
    return { list: most ? hits.filter((h) => h.n === most).map((h) => h.name) : [], number: false };
  };

  return (sentence) => {
    const words = split(sentence);
    const found = new Map(kinds.map((kind) => [kind, named(kind, words.map(single))]));
    const amount = count(sentence, new Set(names.map((n) => n.key)));
    const asks = QUESTION.test(sentence);
    const has = (need: string) => (need === 'number' ? amount !== undefined : found.get(need)!.list.length > 0);
    const hasName = kinds.some(has);
    /** A number such as 7315 is said on purpose. A command that has no use for it can't be the right one. */
    const ignored = (needs: readonly string[]) => kinds.some((kind) => found.get(kind)!.number && !needs.includes(kind));

    // The model sees what is wanted, not for which name. A customer's name can also stand for their order, so each
    // command gets the text the way it would read it.
    const views = new Map<string, ArrayLike<number> | undefined>();
    const near = (part: string, needs: readonly string[], to: readonly ArrayLike<number>[]): number => {
      const text = plain(part, [...kinds].sort((a, b) => Number(needs.includes(b)) - Number(needs.includes(a))), found, known, needs.includes('number'));
      if (!views.has(text)) views.set(text, embed(text));
      const vector = views.get(text);
      // Two ways of saying it are better evidence than one.
      const [best = 0, next = 0] = vector ? to.map((v) => alike(vector, v)).sort((a, b) => b - a) : [];
      return (best * 2 + next) / 3;
    };
    const judge = (part: string) => {
      const own = split(part).map(single);
      const all = commands.map((command, i) => {
        const { needs, never } = command;
        if (ignored(needs) || (command.changes && asks) || never?.some((word) => words.includes(word))) return { command, score: 0 };
        const fits = needs.length ? needs.every(has) : !hasName;
        const spare = amount !== undefined && !asks && !needs.includes('number');
        const exact = Math.min(2, new Set(own.filter((word) => telling.get(word) === i)).size);
        return { command, score: near(part, needs, said[i]!) + exact * EXACT - (fits ? 0 : MISFIT) - (spare ? MISFIT / 2 : 0) };
      });
      const cant = near(part, ['number'], outside);
      return { cant, can: all.filter(({ score }) => score >= Math.max(CLEAR, cant)) };
    };
    // People explain themselves, so what they want is often in one part of the sentence. Every part speaks for itself.
    const parts = [sentence, ...sentence.split(/[.?!;,:]+(?:\s|$)/).filter((part, _, all) => all.length > 1 && part.trim())];
    const heard = parts.map(judge);
    const { command, score } = heard.flatMap((h) => h.can).reduce<Match>((a, b) => (b.score > a.score ? b : a), { score: 0 });
    if (!command || Math.max(...heard.map((h) => h.cant)) > score + SURELY) return { ok: false, why: 'unclear', score };

    const chosen: Name[] = [];
    const line = [command.code];
    for (const needs of command.needs) {
      const options = found.get(needs)?.list ?? [];
      if (needs === 'number' ? amount === undefined : options.length !== 1) return { ok: false, why: 'missing', command, needs, options, score };
      if (needs !== 'number') chosen.push(options[0]!);
      line.push(needs === 'number' ? String(amount) : options[0]!.key);
    }
    return { ok: true, command, line: line.join(' '), names: chosen, score, asks: command.changes === true };
  };
}

/** The sentence with every name replaced by its kind. Where a word could be two kinds, the first of `kinds` wins. A number
 *  stays only for a command that can use it. */
function plain(sentence: string, kinds: readonly string[], found: ReadonlyMap<string, { list: readonly Name[] }>, known: readonly Known[], counts: boolean): string {
  const kindOf = new Map<string, string>();
  for (const kind of kinds)
    for (const name of found.get(kind)!.list)
      for (const word of [name.key.toLowerCase(), ...known.find((k) => k.name === name)!.words]) if (!kindOf.has(word)) kindOf.set(word, kind);
  const out: string[] = [];
  for (const raw of split(sentence.replace(MEASURE, ' '))) {
    const word = kindOf.get(single(raw)) ?? (/^\d+$/.test(raw) || COUNTS.has(raw) ? 'number' : raw);
    if (word !== out.at(-1) && (counts || word !== 'number')) out.push(word);
  }
  return out.join(' ');
}

/** The first number that is neither a size, such as 10 m, nor the number of something. "Two dozen" is 24. */
function count(sentence: string, keys: ReadonlySet<string>): number | undefined {
  const words = split(sentence.replace(MEASURE, ' ').replace(/half a dozen/i, 'six'));
  for (const [i, word] of words.entries()) {
    const n = /^\d{1,3}$/.test(word) && !keys.has(word) ? Number(word) : COUNTS.get(word);
    if (!n) continue;
    const next = words[i + 1];
    return next === 'dozen' ? n * 12 : next === 'hundred' ? n * 100 : n;
  }
  return undefined;
}

function alike(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!;
  return sum;
}
