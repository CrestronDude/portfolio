// A log that shows when someone has touched it. Every entry carries the hash of the one before, so a change anywhere
// breaks every link after it. That alone isn't enough: whoever can edit the log can also recalculate all of it. The last
// hash therefore goes out as a receipt, to someone who doesn't hold the log.
export type Fields = { at: string; who: string; what: string };
export type Entry = Fields & { previous: string; hash: string };
export type Verdict =
  | { ok: true }
  /** `at` is the first entry that can't be trusted, counted from 0. */
  | { ok: false; why: 'changed' | 'unlinked'; at: number }
  | { ok: false; why: 'receipt' };

/** What the first entry points back to. */
export const START = '0'.repeat(64);

async function digest(entry: Fields, previous: string): Promise<string> {
  // An array keeps the fields apart. Joined text would not: "ab" + "c" and "a" + "bc" would share a hash.
  const bytes = new TextEncoder().encode(JSON.stringify([previous, entry.at, entry.who, entry.what]));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function write(all: readonly Fields[]): Promise<Entry[]> {
  const log: Entry[] = [];
  for (const { at, who, what } of all) {
    const previous = log.at(-1)?.hash ?? START;
    log.push({ at, who, what, previous, hash: await digest({ at, who, what }, previous) });
  }
  return log;
}

/** Checks every entry and every link, then the last hash against the receipt. */
export async function check(log: readonly Entry[], receipt: string): Promise<Verdict> {
  let previous = START;
  for (const [at, entry] of log.entries()) {
    if (entry.previous !== previous) return { ok: false, why: 'unlinked', at };
    if ((await digest(entry, previous)) !== entry.hash) return { ok: false, why: 'changed', at };
    previous = entry.hash;
  }
  return previous === receipt ? { ok: true } : { ok: false, why: 'receipt' };
}
