# DealerSign

Signage that updates itself, on the TVs you already own.

![A DealerSign welcome slide for a car dealership, with a three-day weather column beside it.](../assets/screens/dealersign/welcome.webp)

<sub>Rendered by the real player at TV size. The business is made up.</sub>

- **Status:** live at [workforcex.services](https://workforcex.services). Store releases in progress.
- **My part:** product, spec, architecture, directing the build, testing on real Fire TV sticks, releases
- **Stack:** Next.js 15, React 19, NestJS 12, Prisma 7, PostgreSQL, Supabase, Vercel, Stripe, Kotlin, React Native for Vega, Python

## The problem

Screens in a showroom or a dining room show last month's prices, because changing them means a USB stick and an afternoon.

## What it does

**For the business**

- Designs slides, schedules them and sends them to any screen from one dashboard
- Drafts slides from a chat or a monthly plan in AI Signage Studio. A person approves each one, and it never invents a price, an hour or an event
- Reads a dealer's own website every hour, so a sold car leaves the screens by itself
- Frames every screen with a clock, local weather and a news ticker
- Splits a screen into zones, each with its own playlist
- Shows which screens are up, what played, where and for how long

**For the person who runs the platform**

- Plans, player licences and trials through Stripe
- Sixteen kinds of business, each with its own departments, slides and starter playlist
- An operator console with two-factor sign-in
- Staged player updates that check the file and its signer before installing

**On the wall**

- One player for Fire TV, Android TV, Raspberry Pi, Samsung, LG and BrightSign screens, and any browser. It is proven so far on Fire OS, Vega OS and browsers
- Keeps playing when the internet drops
- Puts the player to sleep and wakes it with the business hours

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/dealersign-dark.svg">
  <img src="../assets/drawings/dealersign-light.svg" width="960" alt="Signal flow for DealerSign. A dashboard and an AI studio feed an API that scopes every query to one business, backed by Postgres and file storage. The API sends checked files to a player at the business and takes its heartbeat. The player drives the TV on the wall.">
</picture>

1. **The owner approves.** The AI studio sends drafts. Nothing reaches a screen until a person says yes.
2. **One outbound link.** The player calls out with a heartbeat and collects its commands on the same trip, so the shop's network needs no open port.
3. **Checked before it shows.** New content goes on screen only after every file passes its size and SHA-256 checks.
4. **Kept apart by the database.** Row-level security means a query with no business attached returns nothing.
5. **Plays offline.** The TV runs from local files, so a dropped connection never shows on the wall.

## Hard parts

**A screen that must never go dark.** Vega OS blanks a screen it thinks is idle after five minutes, and a sign looks idle. The platform has no call to prevent it, so I timed four approaches on a real stick and kept the one that held.

**An app that cannot relaunch itself.** Vega OS doesn't let an app bring itself back to the front. I built the on-device version, measured it being refused, and moved recovery outside the app. The sign now returns 10 seconds after a crash and 45 seconds after a reboot.

**Black video on one brand of stick.** The video was playing the whole time. The app's own drawing layer was covering it, which only showed up by debugging remotely on the device.

**Updates that never arrived.** Nothing failed and nothing updated. Three separate causes hid behind each other: a dropped credential, releases that were never published, and sticks refused before pairing. Builds now publish themselves, and a test stick has updated itself.

**Keeping businesses apart.** A forgotten filter in one query is enough to leak a customer's data. The rule lives in PostgreSQL instead, and every backend test runs on a real throwaway database with the real migrations and the restricted role.

**Text that fits every zone.** The same slide runs on a wide TV, a tall totem and a narrow corner. An automated audit measures the visible text in each one. It went from 1,324 errors to 0 across 530 renders of real content.

**A CI pipeline that had been red for a month.** Two hidden causes kept it failing: generated code that was never created, and scripts that Linux would not run. It has a check now so the second cannot return.

## Results

| Result | What it measures |
|---|---|
| 10 s | For the sign to return after a crash on a Fire TV stick with Vega OS (7 November 2026) |
| 1,607 | Automated tests (22 November 2026), including 711 backend tests on a real PostgreSQL |
| 31 of 31 | CI checks passing (20 November 2026) |
| Same day | From the first commit to a production deployment (12 October 2026) |
| 0 | Layout errors on real content, down from 1,324, across 530 renders |
| 509 | API routes, over 98 data models and 59 migrations (20 November 2026) |

## More screens

The dealership, restaurant and gym are made up.

![The DealerSign dashboard with a live view of the entrance screen.](../assets/screens/dealersign/dashboard.webp)

<sub>The dashboard, with what is on the entrance screen right now.</sub>

![A week calendar with service offers on weekday mornings, test drives at the weekend and a Thursday evening slot.](../assets/screens/dealersign/schedules.webp)

<sub>A week of schedules.</sub>

![The page for one screen, with what is playing and the display controls.](../assets/screens/dealersign/screen.webp)

<sub>One screen: what is playing, and the controls for the display behind it.</sub>

![The devices page with six screens running.](../assets/screens/dealersign/devices.webp)

<sub>Every screen, with its last check-in. Here they all run in a browser.</sub>

![A featured vehicle slide with a price and a payment.](../assets/screens/dealersign/vehicle.webp)

<sub>A vehicle slide, rendered by the player.</sub>

![A restaurant dinner menu with a weather column.](../assets/screens/dealersign/menu.webp)

<sub>A restaurant menu board, rendered by the player.</sub>

![A gym class schedule.](../assets/screens/dealersign/classes.webp)

<sub>A gym class schedule, rendered by the player.</sub>

![A slide about setting up from the web, with the Toronto weather beside it.](../assets/screens/dealersign/vega-os-stick.webp)

<sub>The player on a Fire TV stick with Vega OS, captured on the stick.</sub>
