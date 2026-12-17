# More work

Smaller builds, client sites and prototypes.

## Rejection Rescue

Paste an app store rejection and get the fix.

![A free reading of a sample rejection: the rule, what the reviewer means and the most likely cause.](../assets/screens/more/rejection-rescue.webp)

<sub>A real free reading of a sample rejection.</sub>

- **Status:** live since 7 December 2026 at [intelligentai.services/fix](https://intelligentai.services/fix)
- **What it does:** reads a rejection from Apple, Google Play, Amazon or Roku, names the rule and the likely cause for free, then sells the full fix: numbered steps, a note for the reviewer and a checklist
- **The interesting part:** it runs itself. Payment, delivery, up to three revised fixes and the refund all happen without me, and a daily check reports on it. A browser walk-through with 47 checks covers the whole sale.
- **Stack:** Next.js, TypeScript, Stripe, Supabase, AI models with fallback

## This portfolio

A hall you can walk through, with a case study behind every screen.

![One frame of the hall with a line down the middle: bare wire mesh on its left, the finished picture on its right.](../assets/screens/more/this-portfolio.webp)

<sub>One live frame of the hall, taken apart.</sub>

- **Status:** live at [crestrondude.github.io/portfolio](https://crestrondude.github.io/portfolio/)
- **What it does:** walks a camera past ten lit screens, lets you break a product and watch it recover, draws your system while you describe it, and answers questions about the work, from you or from [your own AI assistant](https://crestrondude.github.io/portfolio/lab/#mcp)
- **The interesting part:** no library runs in your browser. The WebGL 2 engine behind the hall is mine and arrives in under 20 KB. Questions are answered on your own machine by a language model of 1.8 MB. You can [take a live frame apart](https://crestrondude.github.io/portfolio/this-site/) and see each step.
- **Stack:** TypeScript, WebGL 2, GLSL, Node.js, Model Context Protocol, Playwright

## Motion studio

One brief in, a finished product film in three shapes.

- **Status:** internal, part of [Tandem](tandem.md)
- **What it does:** renders 18 variants from one brief, in vertical, square and wide, with captions timed to each word
- **The interesting part:** it draws every frame from a clock and not from a recording, so the same brief always gives the same film. Five quality passes run before a film leaves, and the finished file is compared with the reviewed frames.
- **Stack:** Node.js, headless Edge, FFmpeg, three.js, Lottie, whisper.cpp, Remotion

## Party screens for an event venue

Screens that change with the event and clear themselves.

- **Status:** delivered in November 2026, running on [DealerSign](dealersign.md). No pictures here, because the artwork and the guests belong to the venue.
- **What it does:** plays motion versions of the venue's own flyers, plus a 24 second birthday piece drawn entirely in code
- **The interesting part:** each event leaves the screen by itself the next morning. If someone presses Home on the stick, the sign is back in 13 seconds, or 51 seconds after a reboot.
- **Stack:** Node.js, Skia, FFmpeg, Fire TV on Vega OS

## Triple A Transmission

A local shop's lost website, rebuilt with online booking.

![The services page of the Triple A Transmission site.](../assets/screens/more/triple-a.webp)

<sub>The services section of the rebuilt site.</sub>

- **Status:** online as a [live preview](https://tripleatransmissions.vercel.app)
- **What it does:** ten service pages, a "What's your car doing?" picker that leads to the right service, and a three-step booking request
- **The interesting part:** the old site survived only in web archives. Every claim on the new one traces back to the shop's own pages, and the booking table is locked down with row-level security, a spam trap and a rate limit.
- **Stack:** Next.js, React, Tailwind CSS, shadcn/ui, Supabase, Vercel

## Smart home and AV practice

Where I started: programming rooms, lights, shades and sound.

- **What I do:** Crestron, Q-SYS, AMX and RTI programming for homes, offices and boats, with lighting scenes, motorized shades, whole-home audio, home theatre and meeting rooms
- **Why it matters here:** hardware teaches you to plan for the unplugged cable, the slow reply and the person who presses the button twice. Every product in this portfolio is built with that habit.

## 4K upscaling prototype

A test of how far a normal PC can lift low-resolution video.

- **Status:** prototype, finished in December 2026
- **What it does:** one FFmpeg pass decodes once and writes 4K, 1440p and 1080p, with an optional neural step and an Android TV player to judge the result
- **The interesting part:** choosing settings on four quality measures at once. A contrast boost can raise one score while it damages the picture.
- **Stack:** Python, FFmpeg, ONNX Runtime, VMAF, Kotlin, Media3

## Labs

- **REALZODIAC:** places a birthday among the 13 constellations the International Astronomical Union drew, corrected for the slow wobble of the Earth's axis. Next.js, Supabase, Stripe, Grok.
- **DealFlow AI:** scores a real-estate deal for a small investor. Next.js, Supabase, Claude.
- **ResumeAI:** rewrites résumé bullets for one job posting and returns structured JSON, with retries when the model is busy. Express, Grok.
