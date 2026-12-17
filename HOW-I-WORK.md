# How I work

AI writes code quickly. The hard part is knowing the code does what was asked. My method is built around that.

## The steps

1. **You tell me the job.** A sentence, a call or a document is enough to start.
2. **You get a written plan.** It lists what will be built, and each requirement comes with the check that proves it. If we can't say how to prove something, we talk about it before anyone builds it.
3. **You see it running early.** A working version goes on your own devices while it is still easy to change.
4. **We launch, and I hand it over.** Stores, domains and billing are set up, and you get a clear way to keep it running.

## Who does what

I use AI agents every day, and I say so. Here is the split.

| The agents | Me |
|---|---|
| Draft plans and look up current documentation | Decide what is worth building and what is not |
| Write most of the code | Set the spec and the architecture |
| Run the checks after every change | Choose the checks, and reject the ones that prove nothing |
| Review each other's work, one model against another | Test on real TVs, sticks, rooms and phones |
| Write down what went wrong and why | Decide what ships, and answer for it |

The system that runs this is called [Tandem](work/tandem.md). No model signs off its own work.

## What I hold myself to

**Proof before "done".** A feature is finished when its check passes, on the thing it will run on. A green build on my PC doesn't count for a TV stick.

**Test the failure, not only the feature.** I cut the network, fill the queue, crash the app and pull out the camera. The [alarm app](work/in-car-home-alarm.md) has a proxy that breaks Redis in every way I have seen it break.

**Fix the cause.** When something breaks I find out why, then add a test that fails without the fix. Each lesson is written down, and the next job starts with it.

**A person decides what matters.** Where software can spend money, change a room or speak for a business, someone has to say yes first.

**Honest numbers.** Every figure in this portfolio says what it measures and when. If something runs only in a simulator, the page says so. If it isn't in a store yet, the page says that too.

**Your data stays yours.** Every screen here uses sample data, and nothing from a client's network appears in this portfolio.

## Questions people ask

**Can I see the source code of these products?**
No, the products are private, and so is the code behind this portfolio. Three small parts of it are public with their tests, in [`samples/`](samples). I can also walk you through a product's design on a call.

**Why are some things unnamed?**
One client's name is left out on purpose, and one app keeps its name back until launch.

**Do you use AI to write code?**
Yes, every day, with the checks above around it. The result is judged on the device it runs on, not on how it was typed.

## Contact

[admin@intelligentai.services](mailto:admin@intelligentai.services) or [intelligentai.services/contact](https://intelligentai.services/contact)
