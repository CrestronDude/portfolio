# Three small samples

Parts of [my portfolio](https://crestrondude.github.io/portfolio/), with their tests. TypeScript, no dependencies. The site runs the same files.

| File | What it is | Try it |
|---|---|---|
| [`adapter.ts`](adapter.ts) | Lets plain sentences drive a program that only knows its own codes. A language model picks one command, code looks up the rest, and a change waits for a yes | [Talk to the old program](https://crestrondude.github.io/portfolio/ai/#try) |
| [`focus-grid.ts`](focus-grid.ts) | Where an arrow on a TV remote leads, and how each row remembers where you were | [Drive the TV](https://crestrondude.github.io/portfolio/lab/#tv) |
| [`ledger.ts`](ledger.ts) | A log that shows when someone has changed it, even someone who can recalculate every hash | [Try to fake it](https://crestrondude.github.io/portfolio/lab/#log) |

They hold the rules only. The page that uses them sits on the other side of a small interface, so the tests need no browser and no model:

```sh
cd samples
node --test
```

That needs Node.js 22.18 or newer, which runs TypeScript as it is.

The site's [MCP server](https://crestrondude.github.io/portfolio/lab/#mcp) can be read as well. It comes whole, as [one file with its comments](https://crestrondude.github.io/portfolio/mcp.mjs), so you can see what it does before your assistant starts it.
