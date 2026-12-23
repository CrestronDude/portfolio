# What I can build, and what with

Every SDK and platform here was used in something real. The last column says where, and how far it got.

- **Live:** running in production, or in a store
- **Tested:** built and passing its tests, not public yet
- **Prototype:** working, with no plan to release it yet

[Vega OS](#vega-os) | [TV apps](#tv-apps) | [AI and agents](#ai-and-agents) | [Web and SaaS](#web-and-saas) | [Phone and car](#phone-and-car) | [Windows and desktop](#windows-and-desktop) | [Voice and smart home](#voice-and-smart-home) | [AV and control](#av-and-control) | [Video and streaming](#video-and-streaming) | [Cloud and operations](#cloud-and-operations) | [Testing](#testing) | [Languages](#languages)

## Vega OS

Amazon's own system for its newest Fire TV sticks. Android apps don't run on it, so it needs an app of its own. [What that takes, and where I have done it](https://crestrondude.github.io/portfolio/vega-os/)

| SDK or platform | What I used it for | Where |
|---|---|---|
| Vega SDK 2.0, React Native for Vega | Apps for Amazon's newest Fire TV sticks | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live. [DealerSign](work/dealersign.md) and [Smart Home Hub](work/smart-home-hub.md), tested on sticks |
| Vega W3C media player | Live channels, films, and two channels side by side | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| Amazon In-App Purchasing for Vega | A subscription in Amazon's store | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| Vega WebView | A web player packed as an app | [DealerSign](work/dealersign.md), tested on two sticks |
| Vega navigation, storage and device modules | Screens, settings, and what the stick underneath can do | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| SVG and vector icons for Vega | Dials, keypads and room pages, drawn for a TV | [Smart Home Hub](work/smart-home-hub.md), prototype |
| Vega CLI, VPKG packages | Building, trying it on a stick, and sending it to the store | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| C++ Turbo Module, Vega Task Manager | A task in the background, measured on a stick and then left out | [DealerSign](work/dealersign.md), tested on a stick |

## TV apps

| SDK or platform | What I used it for | Where |
|---|---|---|
| react-native-tvos, Kotlin | Fire OS, Android TV and Google TV | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live on Fire OS |
| Media3 and ExoPlayer | Playback on Fire OS, Android TV and Google TV | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| BrightScript, SceneGraph, BrighterScript | A native Roku app | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), tested |
| Amazon Appstore SDK | Subscriptions on Fire OS | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| Google Play Billing 9, Roku Pay | Subscriptions on Android TV and Roku | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), tested |
| Amazon App Submission API | Store releases from a script | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| Samsung Tizen, LG webOS, BrightSign | Signage through one web player | [DealerSign](work/dealersign.md), built for these, not yet run on them |

## AI and agents

Today's models can also go into a product that exists already, new or old. [How they get in, with an old program to try it on](https://crestrondude.github.io/portfolio/ai/)

| SDK or platform | What I used it for | Where |
|---|---|---|
| Claude, including computer use | Agents that work inside real web tools, drafting, reading documents, suggestions that people check | [AI Digital Humans](work/ai-digital-humans.md), [Cahoni AI](work/cahoni.md), [HumanVault](work/humanvault.md), live |
| Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5 | One for each kind of work, with Grok 4.7 next in line. An answer in the wrong shape is dropped | [Rejection Rescue](work/more.md#rejection-rescue), live |
| GPT-4o and Grok | Fallback providers behind one interface | [Cahoni AI](work/cahoni.md), live |
| Model Context Protocol (MCP) | A server in one file, for the revision of July 2026 and the ones before. Your own assistant searches my work, or changes an old program after its person says yes | [This portfolio](work/more.md#this-portfolio), live. A company's assistant runs its projects in [HumanVault](work/humanvault.md), live |
| Playwright and Chromium | Isolated browser sessions that an agent drives, some inside serverless functions | [AI Digital Humans](work/ai-digital-humans.md), live |
| pgvector | Private memory: search past work by meaning | [Cahoni AI](work/cahoni.md), live |
| ElevenLabs, Web Speech API | Speaking and listening in the browser and on phones | [Cahoni AI](work/cahoni.md), live |
| Approval gates, kill switches, signed receipts | Keeping a person in charge, with proof | [AI Digital Humans](work/ai-digital-humans.md), live |
| Question sets with known answers | Deciding which model does a job, and whether a newer one replaces it | [Tandem](work/tandem.md), in daily use |
| Ollama | Local models for private or cheap work | [Tandem](work/tandem.md), in daily use |
| Claude Code and Grok CLI | A team of agents that build and check each other | [Tandem](work/tandem.md), in daily use |
| ONNX Runtime | Neural upscaling on a normal PC | [Upscaler](work/more.md#4k-upscaling-prototype), prototype |
| whisper.cpp | Captions timed to each word | [Motion studio](work/more.md#motion-studio), in use |
| Model2Vec | Answers in the browser, without a server | [This portfolio](work/more.md#this-portfolio), live |

## Web and SaaS

| SDK or platform | What I used it for | Where |
|---|---|---|
| Next.js 15 and 16, React 19, TypeScript | Dashboards, portals, marketing sites | [HumanVault](work/humanvault.md), [DealerSign](work/dealersign.md), [Cahoni AI](work/cahoni.md), [AI Digital Humans](work/ai-digital-humans.md), live |
| NestJS 12 | Large typed APIs with OpenAPI documents | [DealerSign](work/dealersign.md), live. [Alarm app](work/in-car-home-alarm.md), tested |
| PostgreSQL with row-level security | Keeping customers apart inside the database, and rules the database holds by itself | [DealerSign](work/dealersign.md), [HumanVault](work/humanvault.md), live |
| Prisma 7 | Data models and migrations | [DealerSign](work/dealersign.md), live |
| Supabase | Accounts, storage and realtime | [Cahoni AI](work/cahoni.md), [DealerSign](work/dealersign.md), [HumanVault](work/humanvault.md), live |
| World ID 4.0 and 3.0, MiniKit | One account for each real person, without their name, and a mini app inside World App | [HumanVault](work/humanvault.md), live |
| Signed exports, Merkle proofs, W3C Verifiable Credentials | Files and single records that anyone can check in a browser, without an account | [HumanVault](work/humanvault.md), live |
| Redis 8, BullMQ | Queues that survive an outage | [Alarm app](work/in-car-home-alarm.md), tested |
| Stripe | Subscriptions, licences, customer portal, webhooks, one-off sales and refunds | Five products, live |
| QuickBooks Online, Google Slides, Brevo | Accounting, live presentations, email | [Cahoni AI](work/cahoni.md), live |
| docx, exceljs, pptxgenjs | Word, Excel and PowerPoint files from the same data | [Cahoni AI](work/cahoni.md), live |
| Service workers, Cache Storage | Players that keep running offline | [DealerSign](work/dealersign.md), live |
| three.js | A 3D globe that drills down to one device | [Atlas](work/atlas.md), live |
| WebGL 2, GLSL | A rendering engine of my own, with lights, reflections and film grain | [This portfolio](work/more.md#this-portfolio), live |
| Chrome extension | Clipping a web page into a quote | [Cahoni AI](work/cahoni.md), live |
| Weather, news and city open data | Environment Canada, US National Weather Service, RSS, City of Toronto | [DealerSign](work/dealersign.md), live |

## AV and control

| System | What I used it for | Where |
|---|---|---|
| Crestron, Q-SYS, AMX, RTI | Programming homes, offices and boats | [AV practice](work/more.md#smart-home-and-av-practice), in the field |
| Microsoft Teams Rooms | Monitoring, self-repair and updates | [Atlas](work/atlas.md), live |
| Microsoft 365: Graph, Intune, Exchange, SharePoint | Room calendars, call records, service health and device compliance | [Atlas](work/atlas.md), tested against stand-ins, not yet on a real tenant |
| Crestron, AMX, Q-SYS, Extron, Kramer, Sony, Samsung, LG, Shure, PJLink | One control library: 17 drivers, 45 commands | [Atlas](work/atlas.md), live |
| Dante | Reading audio routes and clock health | [Atlas](work/atlas.md), live |
| HDMI-CEC, Samsung MDC, LG RS-232 | Display power from a small player | [DealerSign](work/dealersign.md), written, not yet run on hardware |
| Raspberry Pi 5, Python, systemd | A signage player with signed updates | [DealerSign](work/dealersign.md), tested |

## Phone and car

| SDK or platform | What I used it for | Where |
|---|---|---|
| SwiftUI, Swift concurrency | iPhone and iPad | [Alarm app](work/in-car-home-alarm.md), tested |
| CarPlay templates | Lists, details and alerts on the car screen | [Alarm app](work/in-car-home-alarm.md), tested |
| App Intents, Siri, Core Location | Voice, shortcuts and places | [Alarm app](work/in-car-home-alarm.md), tested |
| Kotlin, Jetpack Compose | Android phones, tablets and foldables | [Alarm app](work/in-car-home-alarm.md), tested |
| Android for Cars App Library | Android Auto | [Alarm app](work/in-car-home-alarm.md), tested |
| APNs over HTTP/2, FCM v1 | Push without a third party between | [Alarm app](work/in-car-home-alarm.md), tested |

## Windows and desktop

| SDK or platform | What I used it for | Where |
|---|---|---|
| C#, .NET 10, WinUI 3, Windows App SDK | A native Windows app for mouse, touch, pen, keyboard and gamepad | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), tested |
| AdaptiveMediaSource, FFmpeg | Two video engines behind one player | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), tested |
| Microsoft Store purchases, DPAPI, media controls, picture in picture | The parts people expect from a Windows app | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), tested |
| PowerShell 5.1 and 7, Windows Server | Agents and servers for managed Windows estates | [Atlas](work/atlas.md), live |
| AppContainer | A sandbox for code a model wrote | [Tandem](work/tandem.md), in daily use |
| Electron | Windows and macOS apps from a web product | [Cahoni AI](work/cahoni.md), live |

## Video and streaming

| Protocol or tool | What I used it for | Where |
|---|---|---|
| HLS, low-latency HLS, DASH, fMP4 | Packaging for players | [Media server](work/live-media-server.md), tested |
| RTMP, RTSP, SRT, WebRTC, MPEG-TS | Live video in and out | [Media server](work/live-media-server.md), tested |
| TR 101 290, SCTE-35 | Broadcast signal checks and cue markers | [Media server](work/live-media-server.md), tested |
| FFmpeg | Transcoding, inspection, film rendering | [Media server](work/live-media-server.md), tested. [Motion studio](work/more.md#motion-studio), in use |
| M3U, XMLTV | Playlists and TV guides at scale | [PREMIUM NOVA PLAYER](work/premium-nova-player.md), live |
| VMAF, PSNR, SSIM | Measuring picture quality | [Upscaler](work/more.md#4k-upscaling-prototype), prototype |

## Voice and smart home

| SDK or platform | What I used it for | Where |
|---|---|---|
| Alexa Smart Home API v3 | 17 capability interfaces and state reports | [Smart Home Hub](work/smart-home-hub.md), prototype, passed Amazon's automated validation |
| Alexa custom skills | Questions about the house | [Smart Home Hub](work/smart-home-hub.md), prototype |
| Home Assistant WebSocket and REST APIs | Live states, commands and device pairing | [Smart Home Hub](work/smart-home-hub.md), prototype |
| Zigbee, Z-Wave and Matter | Pairing screens, through Home Assistant | [Smart Home Hub](work/smart-home-hub.md), prototype |

## Cloud and operations

| Platform | What I used it for | Where |
|---|---|---|
| Vercel | Web apps, APIs and browser sessions | [HumanVault](work/humanvault.md), [DealerSign](work/dealersign.md), [Cahoni AI](work/cahoni.md), [AI Digital Humans](work/ai-digital-humans.md), live |
| AWS SAM, Lambda, API Gateway WebSocket, DynamoDB | The bridge between Alexa and a home | [Smart Home Hub](work/smart-home-hub.md), deployed |
| GitHub Actions | Tests, emulators and signed builds | [DealerSign](work/dealersign.md) and [Alarm app](work/in-car-home-alarm.md), in daily use |
| Prometheus, OpenAPI, server-sent events | Metrics, API documents, live screens | [Media server](work/live-media-server.md), [Alarm app](work/in-car-home-alarm.md), tested |
| Power BI, KQL | Reports on a fleet over time | [Atlas](work/atlas.md), live |
| Sentry | Error reports | [Cahoni AI](work/cahoni.md), live |

## Testing

- Unit and screen tests with Vitest, Jest, XCTest and `node:test`, and end-to-end tests with Playwright
- Backend tests on a real, throwaway PostgreSQL, with the real migrations and the restricted role
- Fake Apple, Google and Redis servers that fail on purpose
- Differential tests that compare an old engine with its replacement on random input
- Mutation checks: break the new code on purpose and see that a test notices
- A virtual remote with exact timing, and injected mouse, touch and pen input
- Emulators and simulators for Android, iPhone, Roku and Google TV, then real sticks and TVs
- Contrast measured from the rendered page, in Edge, Firefox and WebKit

## Languages

TypeScript, JavaScript, C#, Go, Kotlin, Swift, PowerShell, Python, BrightScript, GLSL, SQL and KQL.

## Contact

[admin@intelligentai.services](mailto:admin@intelligentai.services) or [intelligentai.services/contact](https://intelligentai.services/contact)
