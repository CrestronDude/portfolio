# AI Digital Humans

Digital workers that use the software your team already uses.

![The review queue: digital workers waiting for a person to approve or deny an action.](../assets/screens/ai-digital-humans/review.webp)

<sub>The review queue, recorded from the real product with sample data. Nothing here happens without a person.</sub>

- **Status:** live in shadow mode: nothing is sent or refunded without a person
- **See it:** [product site](https://aidigitalhuman.services), [check a receipt](https://app.aidigitalhuman.services/verify)
- **My part:** product, spec, architecture, directing the build, verification, releases
- **Stack:** TypeScript monorepo, Next.js 15, Supabase, Prisma, Playwright, Chromium, Claude computer use, Grok, Stripe, Vercel

## The problem

Support and back-office work lives in web tools that don't talk to each other. Most bots can't use those tools, so people still copy and paste between tabs.

## What it does

- Signs in to the web tools a team already pays for and does the work in a real browser
- Runs six skills from end to end: order status, returns and refunds, account updates, ticket triage, refunds and credits, and subscription changes
- Offers a catalogue of 46 business tools and 17 typed skills
- Stops for a person before anything risky
- Records every action with a screenshot, and replays any job like a video
- Ends each job with a signed receipt that anyone can check on a public page
- Stops a session, a worker or a whole account with a kill switch
- Handles accounts, roles, trials and billing through Stripe

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/ai-digital-humans-dark.svg">
  <img src="../assets/drawings/ai-digital-humans-light.svg" width="960" alt="Signal flow for AI Digital Humans. A job goes to a digital worker, which asks an AI model for the next step, waits for a person's approval on risky steps, acts through an isolated browser session and records each action in an evidence trail that ends in a signed receipt.">
</picture>

1. **The model suggests.** It proposes the next step. It never moves money by itself.
2. **A person decides.** Refunds and other risky steps wait until someone approves or denies them.
3. **One browser for each job.** Every session is isolated from the others.
4. **A trail you can replay.** Each action is stored with a screenshot and a hash of the one before it.
5. **A receipt anyone can check.** The proof runs in the reader's own browser, so they don't have to trust our server.

## Hard parts

**Letting a model act without letting it decide.** A model that can click can also click the wrong thing. The job is split in three: the model proposes, a risk check sorts the step, and a person holds the gate on anything that costs money or can't be undone.

**Proof that doesn't rely on trust.** A log on our server proves little to a customer. Each action is linked to the one before it by its hash, the finished job is signed, and the verifier is a public page that does the maths in the browser.

**A real browser inside a serverless function.** Signed-in browser work normally needs its own machine. The runner starts Chromium inside the hosting platform, one session for each job, so there is no fleet of machines to look after.

**Finishing when the model is down.** Providers fail at bad moments. Claude and Grok are interchangeable here, and a fixed engine takes over the known steps when neither answers.

**Pages that try to steer the worker.** A link can redirect somewhere private. Every address is resolved and checked, and checked again at each redirect.

**Fast enough to watch.** A person supervising a worker notices every pause. The median live step went from 1.79 to 1.13 seconds.

## Results

| Result | What it measures |
|---|---|
| 1.13 s | Median time for one step of a live job, down from 1.79 s (11 September 2026) |
| 34 | Verification suites that run against the live deployment |
| 55 | Findings from a full audit of the stack, each one fixed |
| 6 of 17 | Skills that run from end to end today |

## More screens

![A finished job replayed step by step.](../assets/screens/ai-digital-humans/replay.webp)

<sub>Replaying a finished job, one step at a time.</sub>

![The skills catalogue.](../assets/screens/ai-digital-humans/skills.webp)

<sub>The skills a worker can be given.</sub>

![The public page that checks a work receipt in the reader's own browser.](../assets/screens/ai-digital-humans/receipt.webp)

<sub>Anyone can check a receipt here, without an account.</sub>
