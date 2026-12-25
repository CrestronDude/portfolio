<a href="https://crestrondude.github.io/portfolio/">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (max-width: 640px)" srcset="assets/hero/title-narrow.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/hero/title.webp">
    <source media="(max-width: 640px)" type="image/avif" srcset="assets/hero/walk-narrow.avif">
    <source type="image/avif" srcset="assets/hero/walk.avif">
    <source media="(max-width: 640px)" srcset="assets/hero/title-narrow.webp">
    <img src="assets/hero/title.webp" width="1440" alt="Software for every screen. A walk through a dark hall of lit screens, each showing a product I built, with cables of light running to it.">
  </picture>
</a>

# Software for every screen

I'm CrestronDude, a full-stack and AI developer in Ontario, Canada. I started out programming Crestron rooms. Now I build whole products: the cloud behind them, the apps on the TV, phone, car and desktop, and the AI that does the work in between.

**[Walk through the hall](https://crestrondude.github.io/portfolio/)** to see the work running, break it and watch it recover, or [watch the film](https://crestrondude.github.io/portfolio/film/) in 89 seconds. Or read on here: every project has its own page, with the architecture, the results and the bugs that taught me something.

**Open for projects:** apps for [Amazon's new Vega OS](https://crestrondude.github.io/portfolio/vega-os/), [AI for the product you already have](https://crestrondude.github.io/portfolio/ai/), [TV and streaming apps](https://crestrondude.github.io/portfolio/services/tv-apps/) for Roku, Fire TV and Android TV, [web](https://crestrondude.github.io/portfolio/services/web-and-saas/) and [AI](https://crestrondude.github.io/portfolio/services/ai-agents/) work, [Crestron, Q-SYS, AMX and Microsoft 365](https://crestrondude.github.io/portfolio/services/av-and-meeting-rooms/). [Sketch yours](https://crestrondude.github.io/portfolio/start/) and the site draws the system while you choose, or write to [admin@intelligentai.services](mailto:admin@intelligentai.services).

There is also a page for [developers](https://crestrondude.github.io/portfolio/developers/), with the wiring and the tests, and one for [investors](https://crestrondude.github.io/portfolio/investors/), with the state of every product.

Or let your own assistant read it all. This gives Claude Code [an MCP server in one file](https://crestrondude.github.io/portfolio/lab/#mcp), and every answer comes with its address:

```sh
curl -O https://crestrondude.github.io/portfolio/mcp.mjs
claude mcp add crestrondude -- node "$PWD/mcp.mjs"
```

## Build one yourself

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://crestrondude.github.io/portfolio/learn/quote-app/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/quote-app.webp"><source type="image/avif" srcset="assets/cards/moving/quote-app.avif"><img src="assets/cards/moving/quote-app.webp" width="640" alt="Ten sheets of glass stand on top of each other, one for each stage of the build, from: it hears you, to: it goes live"></picture></a>
    </td>
    <td width="50%" valign="top">
      I write down how these systems are built, and what broke on the way. The first build is a quote app that listens: say the job out loud, and it writes the priced quote.
      <ul>
        <li><b>Stage 1 is free.</b> <a href="https://crestrondude.substack.com/p/speech-to-text-in-the-browser">Speech to text in the browser</a>, with no API key and no server. The <a href="https://github.com/CrestronDude/quote-app-that-listens">code is on GitHub</a></li>
        <li><b>10 stages</b>, one a week, from an empty folder to a live site that takes payments</li>
        <li><b>7 stories</b> of what broke, each with a film: <a href="https://crestrondude.substack.com/p/change-one-score">one changed score</a>, <a href="https://crestrondude.substack.com/p/agents-dont-get-to-say-done">agents that say done</a>, <a href="https://crestrondude.substack.com/p/saved-but-never-sent">an alarm that was never sent</a></li>
      </ul>
      <a href="https://crestrondude.github.io/portfolio/learn/">Everything there is to learn</a>, or <a href="https://crestrondude.substack.com/subscribe">get it by email</a>
    </td>
  </tr>
</table>

## Apps for Amazon's Vega OS

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://crestrondude.github.io/portfolio/vega-os/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/vega-os.webp"><source type="image/avif" srcset="assets/cards/moving/vega-os.avif"><img src="assets/cards/moving/vega-os.webp" width="640" alt="The words 9 days in large 3D letters. Behind them, PREMIUM NOVA PLAYER on Vega OS: its home screen and live TV"></picture></a>
    </td>
    <td width="50%" valign="top">
      Amazon's newest Fire TV sticks run Vega OS, a system of their own, and Android apps don't run on it. I build for it with the Vega SDK 2.0 and React Native, and test on real sticks.
      <ul>
        <li><b>In the store.</b> My TV player was on the Amazon Appstore 9 days after the first line of its Vega OS version, and 22 days after Amazon released version 2.0 of the SDK.</li>
        <li><b>On the wall.</b> My signage player comes back by itself 10 seconds after a crash.</li>
        <li><b>In the house.</b> A working prototype runs lights, locks and cameras from the remote.</li>
      </ul>
      <a href="https://crestrondude.github.io/portfolio/vega-os/">What Vega OS needs, and how an app gets there</a>
    </td>
  </tr>
</table>

## AI for the product you already have

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://crestrondude.github.io/portfolio/ai/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/ai.webp"><source type="image/avif" srcset="assets/cards/moving/ai.avif"><img src="assets/cards/moving/ai.webp" width="640" alt="The code 1 2040 in large 3D letters. Behind it, an old stock program with its answer to that code"></picture></a>
    </td>
    <td width="50%" valign="top">
      It can be a new web app, or a program from the nineties that nobody dares to touch. I put today's models beside it, such as Claude Opus 5.5 and Grok 4.7, and what works stays as it is.
      <ul>
        <li><b>No API?</b> An agent works in the screens, one step at a time, and stops for a person before anything risky.</li>
        <li><b>No cloud?</b> A smaller model runs on your own machine, if it passes a test on your own examples.</li>
        <li><b>A newer model?</b> The same examples run on it first. In my own tools two newer ones scored lower, so the older one stayed.</li>
      </ul>
      <a href="https://crestrondude.github.io/portfolio/ai/">Talk to an old stock program that understands you now</a>
    </td>
  </tr>
</table>

## Work

<table>
  <tr>
    <td colspan="2" valign="top">
      <a href="work/humanvault.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/humanvault.webp"><source type="image/avif" srcset="assets/cards/moving/humanvault.avif"><img src="assets/cards/moving/humanvault.webp" width="640" alt="Three screens of HumanVault side by side. The one in the middle checks a signed file"></picture></a>
      <h3><a href="work/humanvault.md">HumanVault</a></h3>
      Training data made by people who proved they are human, each file signed. Live since December 2026.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="work/atlas.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/atlas.webp"><source type="image/avif" srcset="assets/cards/moving/atlas.avif"><img src="assets/cards/moving/atlas.webp" width="640" alt="A wall of screens with boards, timelines and room cards from Atlas"></picture></a>
      <h3><a href="work/atlas.md">Atlas</a></h3>
      Every meeting room watched, repaired and ready before the call. In production at a global food company.
    </td>
    <td width="50%" valign="top">
      <a href="work/dealersign.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/dealersign.webp"><source type="image/avif" srcset="assets/cards/moving/dealersign.avif"><img src="assets/cards/moving/dealersign.webp" width="640" alt="DealerSign screens on a turning drum: a car for sale, a dinner menu and more"></picture></a>
      <h3><a href="work/dealersign.md">DealerSign</a></h3>
      Signage that updates itself, on the TVs you already own. Live, for 16 kinds of business.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="work/premium-nova-player.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/premium-nova-player.webp"><source type="image/avif" srcset="assets/cards/moving/premium-nova-player.avif"><img src="assets/cards/moving/premium-nova-player.webp" width="640" alt="Two rows of screens with PREMIUM NOVA PLAYER pass on the left and on the right"></picture></a>
      <h3><a href="work/premium-nova-player.md">PREMIUM NOVA PLAYER</a></h3>
      A TV player for the playlists you already have. On the Amazon Appstore for Vega OS and Fire OS.
    </td>
    <td width="50%" valign="top">
      <a href="work/ai-digital-humans.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/ai-digital-humans.webp"><source type="image/avif" srcset="assets/cards/moving/ai-digital-humans.avif"><img src="assets/cards/moving/ai-digital-humans.webp" width="640" alt="Three screens of AI Digital Humans, one behind the other. On the front one, requests wait for a person"></picture></a>
      <h3><a href="work/ai-digital-humans.md">AI Digital Humans</a></h3>
      Digital workers that use the software your team already uses. Live, with a person approving every risky step.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="work/cahoni.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/cahoni.webp"><source type="image/avif" srcset="assets/cards/moving/cahoni.avif"><img src="assets/cards/moving/cahoni.webp" width="640" alt="A quote from Cahoni AI on a lit screen. In front of it, a voice as a row of moving bars"></picture></a>
      <h3><a href="work/cahoni.md">Cahoni AI</a></h3>
      Say the job out loud. Cahoni AI writes the quote. Live on the web, Windows and macOS.
    </td>
    <td width="50%" valign="top">
      <a href="work/in-car-home-alarm.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/in-car-home-alarm.webp"><source type="image/avif" srcset="assets/cards/moving/in-car-home-alarm.avif"><img src="assets/cards/moving/in-car-home-alarm.webp" width="640" alt="The in-car home alarm app on three phones: armed, a question before disarming, and an alarm in large text"></picture></a>
      <h3><a href="work/in-car-home-alarm.md">In-car home alarm app</a></h3>
      Your home's alarm on the car screen, through CarPlay and Android Auto. In development.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="work/smart-home-hub.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/smart-home-hub.webp"><source type="image/avif" srcset="assets/cards/moving/smart-home-hub.avif"><img src="assets/cards/moving/smart-home-hub.webp" width="640" alt="Screens of Smart Home Hub circle its living room page: a door, a thermostat and a countdown"></picture></a>
      <h3><a href="work/smart-home-hub.md">Smart Home Hub</a></h3>
      A whole-house control panel for Fire TV sticks with Vega OS, and an Alexa skill on AWS. Working prototype.
    </td>
    <td width="50%" valign="top">
      <a href="work/live-media-server.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/live-media-server.webp"><source type="image/avif" srcset="assets/cards/moving/live-media-server.avif"><img src="assets/cards/moving/live-media-server.webp" width="640" alt="Signal checks of the live media server, with feeds coming in as cables of light"></picture></a>
      <h3><a href="work/live-media-server.md">Live media server</a></h3>
      A live video engine in Go that keeps one steady timeline. Internal project.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="work/tandem.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/tandem.webp"><source type="image/avif" srcset="assets/cards/moving/tandem.avif"><img src="assets/cards/moving/tandem.webp" width="640" alt="Two screens of Tandem joined by cables of light: the steps of a job, and a page design it measured"></picture></a>
      <h3><a href="work/tandem.md">Tandem</a></h3>
      My AI engineering team, and how it checks itself. In daily use.
    </td>
    <td width="50%" valign="top">
      <a href="work/more.md"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/cards/moving/more.webp"><source type="image/avif" srcset="assets/cards/moving/more.avif"><img src="assets/cards/moving/more.webp" width="640" alt="The hall of this portfolio, half bare mesh and half finished, between two other pieces of work"></picture></a>
      <h3><a href="work/more.md">More work</a></h3>
      App store rejection fixes, product films, event screens, client sites, prototypes and this portfolio.
    </td>
  </tr>
</table>

## What I can build for you

| You need | I have already built |
|---|---|
| Answers or data that must come from a real person | [HumanVault](work/humanvault.md), where everyone who answers proved with World ID that they are human, and every file can be checked |
| An app for Amazon's Vega OS | [A player](work/premium-nova-player.md#on-vega-os) that was in Amazon's store nine days after its first line |
| A TV app for the other systems | [The same player](work/premium-nova-player.md) on Fire OS, Android TV and Roku |
| An AI feature people can trust at work | [Digital workers](work/ai-digital-humans.md) that wait for a person before a refund, and [quotes by voice](work/cahoni.md) where code does the sums |
| A SaaS product, from sign-up to billing | [DealerSign](work/dealersign.md), with every customer's data kept apart inside the database |
| Rooms, screens or devices watched from one place | [Atlas](work/atlas.md), from the agent in the room to the board on the wall |
| A phone app that reaches the car | An [alarm app](work/in-car-home-alarm.md) for iPhone, Android, CarPlay and Android Auto |
| Live video, in and out | A [media server](work/live-media-server.md) that speaks HLS, DASH, SRT, RTMP, RTSP and WebRTC |
| A Windows or Mac app | A [native Windows app](work/premium-nova-player.md) in C#, and [desktop apps](work/cahoni.md) for both |
| Alexa, Siri or voice control | An [Alexa skill on AWS](work/smart-home-hub.md), and voice built into a web app |
| A website people remember | [This one](work/more.md#this-portfolio), drawn live in the browser by a 3D engine of my own |
| Your own team using AI well | [Tandem](work/tandem.md), where every requirement carries the command that proves it |

There is also a [full list of SDKs](CAPABILITIES.md), with where I used each one and how far it got.

## How I work

- **The plan comes first, in writing.** Every requirement carries the check that proves it.
- **AI agents build, and I'm responsible.** I direct them the way a lead directs a team. One model builds, a different one checks, and I own the spec, the architecture, the tests on real devices and what ships.
- **Real hardware decides.** If it runs on a TV stick, I test it on a TV stick.
- **Numbers come with a label.** Each one here says what it measures and when it was measured.

Read more about [how I work](HOW-I-WORK.md), step by step.

## What's in this repository

- **[`work/`](work)** holds the case studies.
- **[`assets/`](assets)** holds real product screens and the signal-flow drawings. The screens use sample data.
- **[`samples/`](samples)** holds three small parts of the site with their tests, so you can see how the code looks.

The products' source code is private, and so is the engine behind the site. [One live frame, taken apart](https://crestrondude.github.io/portfolio/this-site/) shows how the engine works, and I'm happy to walk you through any of the designs on a call.

## Contact

[admin@intelligentai.services](mailto:admin@intelligentai.services) or [intelligentai.services/contact](https://intelligentai.services/contact). I work through AI Intelligent Services in Ontario, and serve Canada and the United States.
