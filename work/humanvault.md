# HumanVault

Training data made by people who proved they are human, with a signed record of how it was made.

![The Verification tab of a finished project in HumanVault: all three files check out, six verified people, four with an Orb and two with a Selfie Check, and how the answers were checked.](../assets/screens/humanvault/verification.webp)

<sub>A project from the product's own demo film, with made-up example data.</sub>

- **Status:** live at [humanvault.services](https://humanvault.services) since December 2026. Its mini app for World App is in World's review
- **My part:** product, spec, architecture, directing the build, testing, releases and the narrated films
- **Stack:** Next.js 16, React 19, TypeScript, Supabase, Postgres, World ID, Stripe, USDC on World Chain, Claude, Vercel

## The problem

AI teams buy labels, rankings and expert answers without knowing who gave them. One person can answer under many names, and nothing in the file shows how it was made or whether it was changed later.

## What it does

**For a company**

- Starts a project from a template: labels, rankings, model evaluation or expert answers
- Adds money to its balance by card, and launching a project sets its price aside
- Mixes in hidden checks with known answers, and stops careless people by the company's own rule
- Exports JSON Lines, JSON or CSV, each with a statement signed by HumanVault

**For the people who do the work**

- Join with World ID, without giving a name, a picture or an identity number
- Work on the web or inside World App, where HumanVault opens as a mini app
- See the pay for each answer before they start

**For anyone who gets a file**

- Checks it on the public verify page: the signature, the checksum, and one record on its own if they want
- Needs no account, and the file never leaves their computer

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/humanvault-dark.svg">
  <img src="../assets/drawings/humanvault-light.svg" width="960" alt="Signal flow for HumanVault. Verified people send answers and companies send projects to HumanVault, which keeps its rules in a Postgres database. HumanVault asks World ID about each person, takes card payments through Stripe, and hands out signed files that anyone can check in a browser.">
</picture>

1. **Answers from verified people.** Each answer keeps the way its person was verified when they gave it, and the file says so for every answer.
2. **One person, one account.** World gives HumanVault a code that is always the same for one person and means nothing anywhere else. A second account with the same code is refused, and so is a banned person under a new name.
3. **Rules in the database.** One answer per person and item, money that can't appear or disappear, an audit log in which a later change can be noticed, and every company sees its own rows only.
4. **Paid before it starts.** A company adds money by card, and launching a project sets aside the price of every open answer.
5. **Signed files.** A statement signed with HumanVault's key names one file by its checksum. The check runs in the browser.

## Hard parts

**One person, one account, without knowing who they are.** HumanVault never learns a name. The code from World is the only thing that ties two visits to one person, so the database holds the rule itself: a unique code, and a ban that stays with the code.

**Hidden checks that look like work.** Items with known answers measure how often each person is right. If they looked different, people would treat them differently. People can't read which item is which, and both are handed out the same way.

**Work and money right when many things happen at once.** People answer while workers decide items and pay for them. Two servers may do the same thing in the same moment, and the rules still hold: one answer per person and item, and a payment sent once.

**A file that proves itself.** Change one character of an exported file and its check fails at once. One record can also be proven on its own, so a buyer can show it to somebody without handing over the rest.

**Three ways in from World App.** People with an Orb, people with a passport or ID card, and people on the older World ID 3.0 each needed their own path into the same account.

## Built with

| SDK or service | What it does here |
|---|---|
| World ID 4.0 and 3.0, MiniKit | Proof of a unique person, and the mini app inside World App |
| Supabase, Postgres | Accounts, storage and the database that holds the rules |
| Stripe | Card payments for projects |
| viem, World Chain | Payouts in USDC |
| Claude | Suggestions on items before the first person opens them |
| MCP server, REST API, webhooks | A company's own tools and assistants reach its projects |
| W3C Verifiable Credentials | A credential for the work a person has done |
| Playwright, Vitest | Tests in a real browser, and unit and database tests |
| Vercel | Hosting |

## Results

| Result | What it measures |
|---|---|
| 1,079 | Automated tests that passed on 22 December 2026: 978 unit and database tests and 101 in a real browser |
| 600,000 | Answers in the database during the load test, while 24 people worked at the same time |
| 69 | Items decided and paid for each second in that test, on an old desktop with two cores |
| 47 | Pull requests merged between the first commit on 18 December and 22 December 2026 |

## More screens

![HumanVault's public check with a changed file: the signature fits, and the file is not the one the statement names.](../assets/screens/humanvault/check-fails.webp)

<sub>One changed score, and the check fails.</sub>

![The same check with the untouched file: both checks pass, and one record can be proven on its own.](../assets/screens/humanvault/check-passes.webp)

<sub>The untouched file checks out.</sub>

![HumanVault on a phone, as a person sees it first: paid work that needs a person, and a button to continue with World App.](../assets/screens/humanvault/join.webp)

<sub>Joining from a phone.</sub>
