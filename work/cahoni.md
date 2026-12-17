# Cahoni AI

Say the job out loud. Cahoni AI writes the quote.

![A finished quote from Cahoni AI: priced lines grouped by stage, a subtotal, Ontario tax and the total due.](../assets/screens/cahoni/quote.webp)

<sub>A quote drawn by the product's own document template, with a made-up client and job.</sub>

- **Status:** live at [intelligentai.services/cahoni](https://intelligentai.services/cahoni), with Windows and macOS apps
- **My part:** product, spec, architecture, directing the build, testing, releases and support
- **Stack:** Next.js 16, React 19, TypeScript, Supabase, Postgres with pgvector, Stripe, Claude, GPT-4o, Grok, ElevenLabs, Electron

## The problem

A contractor prices a job in an email, then types the same numbers again into a quote, a slide deck and a follow-up note.

## What it does

**Writing the quote**

- Takes the job by voice, by typing, or from a document, photo or drawing
- Drafts itemized lines grouped by stage, with the right tax for the province or state
- Changes a live quote by conversation: add a line, swap a material, drop a stage
- Remembers past jobs and prices, privately for each customer

**Sending it**

- Exports to PDF, Word, Excel, PowerPoint and live Google Slides
- Emails the client and follows up on a schedule that stops when the job is won or lost
- Gives the client a portal to read, chat and sign

**After it is won**

- Creates the estimate or invoice in QuickBooks Online
- Schedules crews, who get a portal of their own
- Runs plans and limits through Stripe

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/cahoni-dark.svg">
  <img src="../assets/drawings/cahoni-light.svg" width="960" alt="Signal flow for Cahoni AI. A described job and a draft from an AI model feed a quote engine that computes totals and tax in code and keeps a private memory. The engine produces documents, takes the client's signature from a portal and sends won jobs to QuickBooks.">
</picture>

1. **The first model to answer.** If a provider fails in the middle of a quote, the next one in line takes over: Claude, then GPT-4o, then Grok.
2. **Private memory.** Past jobs and prices are searchable by meaning, and kept apart for each customer.
3. **One quote, five formats.** Every document is built from the same stored lines, so the numbers can't drift between them.
4. **The client signs.** A signature in the portal moves the job forward.
5. **Accounting gets it once.** A won job becomes an estimate or an invoice without retyping.

## Hard parts

**Numbers a model must not touch.** Language models are confident and bad at sums. The model writes the lines, and code does the arithmetic and the tax. Even the total that Cahoni AI speaks aloud is handed to it by the server.

**Voice that works on a phone.** Mobile browsers block sound until you tap, and they fight over the microphone. Sound is switched on inside the first tap, and the microphone reopens only after speech has truly finished. It took testing on real phones to find the right order.

**Editing a quote without rewriting it.** Asking a model to repeat a forty-line quote to change one line is slow and loses lines. It now sends only the change, and the server merges it into the saved quote.

**Memory that forgot.** The assistant kept asking what it had already been told. It took several rounds to find every cause. One was saves that were cut off when a serverless function finished early.

**A provider outage in the middle of a sentence.** Each model speaks a slightly different format. One interface hides the differences, so a fallback changes the model and nothing else, and a test forces the failure.

## Built with

| SDK or service | What it does here |
|---|---|
| Anthropic, OpenAI and xAI APIs | Drafting, reading documents and images, conversation |
| ElevenLabs, Web Speech API | Speaking and listening |
| Supabase, pgvector | Accounts, storage, database and search by meaning |
| Stripe | Subscriptions and licences |
| QuickBooks Online (OAuth) | Estimates and invoices |
| docx, exceljs, pptxgenjs, Google Slides API | Word, Excel, PowerPoint and live slides |
| Brevo | Email delivery and follow-ups |
| Electron, Chrome extension | Desktop apps and a web clipper |
| Sentry | Error reports |

## Results

| Result | What it measures |
|---|---|
| 5 | Document formats made from one stored quote |
| 599 | Commits to the app and the company site it lives in (29 April to 8 December 2026) |
| 115 | API routes in the same codebase (December 2026) |
| 3 | AI providers in the automatic fallback chain |

## More screens

![The first page of the same quote: the client, the project, the region's tax and the scope of work.](../assets/screens/cahoni/quote-cover.webp)

<sub>The first page of the same quote.</sub>

![The product page, showing three ways to build a quote: voice, slides and documents.](../assets/screens/cahoni/build-a-quote.webp)

<sub>The product page: voice, slides or documents.</sub>
