# Two small samples

Parts of [the lab](https://crestrondude.github.io/portfolio/lab/), with their tests. TypeScript, no dependencies.

| File | What it is | Try it |
|---|---|---|
| [`focus-grid.ts`](focus-grid.ts) | Where an arrow on a TV remote leads, and how each row remembers where you were | [Drive the TV](https://crestrondude.github.io/portfolio/lab/#tv) |
| [`ledger.ts`](ledger.ts) | A log that shows when someone has changed it, even someone who can recalculate every hash | [Try to fake it](https://crestrondude.github.io/portfolio/lab/#log) |

Both hold the rules only. The page that uses them sits on the other side of a small interface, so the tests need no browser:

```sh
cd samples
node --test
```

That needs Node.js 22.18 or newer, which runs TypeScript as it is.
