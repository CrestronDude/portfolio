# In-car home alarm app

Your home's alarm on the car screen, for iPhone and Android.

<img src="../assets/screens/in-car-home-alarm/iphone-armed.webp" width="32%" alt="The iPhone app showing the home armed, with a disarm button and garage controls below."> <img src="../assets/screens/in-car-home-alarm/android-confirm.webp" width="30%" alt="The Android app asking for confirmation before it disarms the home."> <img src="../assets/screens/in-car-home-alarm/android-large-text.webp" width="32%" alt="The Android app with text at 200 percent during an alarm, with nothing cut off.">

<sub>iPhone, Android, and Android with text at 200%. The household is made up.</sub>

- **Status:** in development, not released. Tested on simulators and emulators. The name stays private until launch.
- **My part:** product, spec, architecture, directing the build, test design
- **Stack:** SwiftUI, CarPlay, Kotlin, Jetpack Compose, Android for Cars, NestJS 12, PostgreSQL 17, Redis 8

## The problem

An alarm goes off while you are driving. The alert is on a phone you shouldn't touch, and the car screen in front of you knows nothing about it.

## What it does

- Shows the state of the home on iPhone, iPad, Android phones and tablets, CarPlay and Android Auto
- Sends an alert to the phone and the car when the alarm reports something
- Arms, disarms, closes the garage and runs scenes, asking first when an action matters
- Works with alarm systems and smart-home hubs that can send a webhook
- Keeps showing the last known state when there is no signal
- Answers to Siri and App Intents on iPhone

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/in-car-home-alarm-dark.svg">
  <img src="../assets/drawings/in-car-home-alarm-light.svg" width="960" alt="Signal flow for the in-car alarm app. An alarm or hub sends a signed event to a backend, which stores the event and its push together, then sends the push to the phone app. The phone app drives the car screen, and an action from the car goes back as a command.">
</picture>

1. **Signed events in.** The backend checks who sent each report before it believes it.
2. **Saved together.** The event and its push are written in one transaction, so one can't exist without the other.
3. **Push out.** Messages go straight to Apple and Google over their own protocols.
4. **A shorter version for the car.** The car gets a few clear rows, not the phone app.
5. **Ask first.** Anything sensitive needs a confirming tap.

## Hard parts

**An alarm that was saved but never sent.** The database and the push queue could fail separately, and the sender's retry looked like a duplicate. The event and its push now commit together, and a worker sends from that record. Fake Apple and Google servers that cut, throttle, refuse and delay prove it. Taking out any part of the fix fails a test.

**Redis failing in every way production sees.** Unreachable, full, silent and back from a failover are all different failures. A proxy in the test suite injects each one, and alarms still get through.

**Clocks that disagree.** A real disarm could look older than an earlier arm, so the app kept showing the home as armed. Reports are now ordered by the clock of the system that sent them, and received times are kept apart.

**An interface you are not allowed to draw.** CarPlay and Android Auto render templates and limit the rows. One planning rule is written in both Swift and Kotlin and tested the same way on each side, from a signed webhook through the car screen to a disarm.

**Three codebases, one API.** Both apps decode the same 117 recorded server responses in their tests. If the published API description is out of date, the build fails.

**A late answer that undid a tap.** A slow response could bring back a button the person had just used. Only the newest request may change the screen now. The failing test was committed first, then the fix.

**Text at 200%.** All nine phone screens failed their first run with large text. The test now checks what a reader would see, and nothing is cut.

**A phone lab in CI.** Nine emulated devices cover Android API 28 to 37. The foldable hung the small build machine, because drawing its full-size screen in software was too much work. It now draws fewer pixels for the same layout, and all nine have passed.

## Built with

| SDK or service | What it does here |
|---|---|
| CarPlay templates | List, information and alert screens in the car |
| Android for Cars App Library | The same screens for Android Auto |
| APNs over HTTP/2, FCM v1 | Push to iPhone and Android, without a third party between |
| App Intents, Siri | Voice and shortcuts on iPhone |
| NestJS, BullMQ, PostgreSQL, Redis | Intake, rules, queues and storage |
| OpenAPI, server-sent events | One described API, and live updates |
| GitHub Actions | Tests, emulators and signed builds |

## Results

| Result | What it measures |
|---|---|
| 11 of 11 | Steps from a signed event to the car screen to a disarm, in simulation (3 December 2026) |
| 650+ | Automated tests: 253 backend, 190 Android and 199 iOS, plus 12 on Android emulators (6 December 2026) |
| 23 of 23 | Deliberate faults in new code that the tests caught (4 December 2026) |
| 117 | Recorded server responses that both apps must decode |
| 9 | Emulated Android devices in the test lab |
