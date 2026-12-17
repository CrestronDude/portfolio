# Tandem

My AI engineering team, and how it checks itself.

![A frame from the Tandem film: one agent builds, another verifies, with the steps brief, spec, build, verify, audit and retro.](../assets/screens/tandem/film-loop.webp)

<sub>A frame from a 25 second film that Tandem's own motion studio made.</sub>

- **Status:** internal, in daily use since October 2026. It is how I build, not something I sell.
- **My part:** I designed it, I run it and I decide what ships
- **Stack:** Claude Code, Grok CLI, Ollama, PowerShell 7 and 5.1, C#, Node.js, three.js, FFmpeg

## The problem

AI writes code quickly. The hard part is knowing the code does what was asked.

## What it does

- Turns a request into a brief, a spec, a build, a check, an audit and a short retrospective
- Attaches a command to every requirement, and the job isn't done until each command passes
- Has one company's model check another's, so no model signs off its own work
- Runs model-written code in a Windows sandbox with no access to the local network
- Gives cheap work to local models, such as shrinking a long log before a cloud model reads it
- Writes down what went wrong and the rule that prevents it, and feeds those lessons to the next job
- Stops a job that has stalled or is spending too much
- Measures design: contrast, sizes and spacing come from the rendered page, not from an opinion
- Makes product films from a structured brief

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/tandem-dark.svg">
  <img src="../assets/drawings/tandem-light.svg" width="960" alt="Signal flow for Tandem. One model writes a plan, another writes the spec and builds, and checks run until every requirement passes. Finished work is verified by one model and audited by another, then goes to me. Failures become lessons that feed the next plan.">
</picture>

1. **A plan from a second mind.** The model that plans is not the one that builds.
2. **One command for each requirement.** The job runs until every one of them passes.
3. **Verify, then audit.** A different model checks the result. The builder never marks its own homework.
4. **I decide.** I set the goal, test on real devices and choose what ships.
5. **Lessons.** Each failure leaves a cause and a rule behind, and the next job starts with them.

## Hard parts

**Agents that say "done" too soon.** A model will report success with great confidence. Tandem ignores the claim and runs the proof. Work ends when the commands pass.

**Two models that agree with each other.** Checking only helps when the checker is independent. The builder and the checker come from different companies, and neither signs off its own work.

**Running code a model wrote.** It runs in a Windows AppContainer with one folder, no local network, and limits on memory and processes.

**Getting more from a small model.** A small model running on my own PC scored 62% alone on a fixed set of 29 questions. With Tandem's help, the same model scored 93%.

**The newest model that lost.** Two small models from 2026 were faster than the one on my PC, so they took the same questions. They scored 79% and 69%, against 93%. The older model stayed. A new one is a candidate, and the questions decide.

**Films that can't invent a number.** The motion studio renders only approved claims. A number that isn't in the brief stops the render. One brief gives 18 variants in vertical, square and wide.

## Results

| Result | What it measures |
|---|---|
| 93% | Score for a small local model with Tandem on 29 questions, against 62% alone (1 November 2026) |
| 380 | Self-checks passing on both PowerShell 7 and 5.1 (19 November 2026) |
| 768 | Text elements on its dashboard that pass the contrast audit |
| 731 | Lessons kept and searchable (November 2026) |
| 56.7 dB | Match between the motion studio's own frame and its Remotion export |
| 79% | Best of two newer small models on those same questions, so the older one stayed (17 November 2026) |

## More screens

![The design lab, where every colour pair on a page is measured.](../assets/screens/tandem/design-lab.webp)

<sub>The design lab. All 768 text elements pass the contrast audit.</sub>

![A contact sheet of the film across its scenes.](../assets/screens/tandem/film-contact-sheet.webp)

<sub>The contact sheet from the film's quality pass.</sub>
