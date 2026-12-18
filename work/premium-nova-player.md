# PREMIUM NOVA PLAYER

A TV player for the playlists you already have.

![The home screen of PREMIUM NOVA PLAYER with a large film banner and rows below it.](../assets/screens/premium-nova-player/windows-home.webp)

<sub>The newest home screen, here in the Windows app. Films in these screens are Blender Foundation open movies (CC BY).</sub>

- **Status:** on the Amazon Appstore for Fire TV, in a [Vega OS version](https://www.amazon.com/dp/B0HRVFWBSR) and a [Fire OS version](https://www.amazon.com/dp/B0HRSQCRPB). The Windows version is ready for the Microsoft Store. Android TV and Roku versions are built and tested. Those three are not public yet.
- **Support site:** [crestrondude.github.io/nova-player](https://crestrondude.github.io/nova-player/)
- **My part:** product, spec, architecture, directing the build, testing on real TVs and sticks, store submissions
- **Stack:** TypeScript, React Native for Vega, react-native-tvos, Kotlin, Media3, BrightScript, C#, .NET 10, WinUI 3

## The problem

People with their own playlists end up with players that are slow on a Fire TV stick, hide the guide or track what they watch.

## What it does

- A full TV guide with reminders and catch-up
- A live preview beside the channel list
- Two or four channels at once
- Movies and series that resume where you stopped
- Search across the whole guide
- A parental PIN
- 22 languages on Fire TV, Android TV and Windows, and 16 on Roku
- Subscriptions through each store's own billing
- No channels included and no tracking

## One product, five kinds of device

| Device | Built with | State |
|---|---|---|
| Fire TV on Vega OS | React Native 0.83 for Vega, W3C media player, Amazon In-App Purchasing | On the Amazon Appstore |
| Fire TV on Fire OS | react-native-tvos, Kotlin, Media3, Amazon Appstore SDK | On the Amazon Appstore |
| Android TV and Google TV | The same app with Google Play Billing and MediaSession | Built and tested, not public yet |
| Roku | BrightScript, SceneGraph, Roku Pay | Runs on a real Roku, not public yet |
| Windows PCs | C#, .NET 10, WinUI 3, Windows App SDK, FFmpeg, Microsoft Store purchases | Ready for the Microsoft Store, not public yet |

## On Vega OS

Vega OS is Amazon's own system for its newest Fire TV sticks, and Android apps don't run on it. So the player, which began as an Android app, was rebuilt with the Vega SDK and React Native. Amazon released version 2.0 of the SDK on 29 October 2026. The player was in its store 22 days later.

The Fire OS version came out of the same source. The guide, the search, the settings and the rules are shared, and each system brings its own video, store and remote underneath. [More about building for Vega OS](https://crestrondude.github.io/portfolio/vega-os/)

![The TV guide on a Fire TV stick with Vega OS: four channels, what is on now and next, and a live preview.](../assets/screens/premium-nova-player/vega-os-guide.webp)

<sub>The guide, captured on a Fire TV stick with Vega OS. The sample channels play Blender Foundation films.</sub>

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/premium-nova-player-dark.svg">
  <img src="../assets/drawings/premium-nova-player-light.svg" width="960" alt="Signal flow for PREMIUM NOVA PLAYER. The viewer's playlist and guide feed a shared TypeScript core, which builds the Vega OS, Fire OS and Android TV apps. The Roku and Windows apps are native and share its test cases. Streams go to a player engine chosen for each platform.">
</picture>

1. **Read as a stream.** Guides can be huge, so the text is parsed as it arrives and never held whole.
2. **One codebase, two runtimes.** Platform modules are swapped when the app is bundled. The shared screens don't know which TV they are on.
3. **Native where it has to be.** Roku and Windows are their own apps, checked against the same cases as the shared core.
4. **One engine per platform.** Each platform plays video its own way, behind one set of rules.

## Hard parts

**One codebase on two unrelated React Native runtimes.** Vega OS and Android TV differ in version and in native APIs. Platform modules are replaced at bundle time, and the shared code is type-checked against the stand-ins. Both apps are in the store, and no Vega file is changed for the Android one.

**A guide of more than 100,000 programmes in a 128 MB heap.** Refreshing it held two copies at once and killed the app before it could save, so it crashed again on the next start. It now reads the guide as a stream, keeps one copy and saves in parts. The peak on the stick is 67 MB.

**A remote that felt sticky.** Native and JavaScript scrolling were competing, and every row you passed started a video. Focus now has one owner, and heavy work waits until you stop. The slowest 1% of frames went from 500 ms to 109 ms on a 32-bit Fire TV.

**Live streams that end politely.** Some servers close a live stream cleanly, and the player took that as the end of the show. It now reconnects inside the same player and holds the last frame: 680 ms, against about 1.6 seconds of black.

**An operating system update that changed the rules.** A new Vega OS began ending apps with a busy main thread and reusing video surfaces that were gone. Both faults were reproduced on a device, then fixed at the cause.

**Errors that tell the truth.** Every video engine words failures differently, and one hides the server's answer. They are all reduced to one set of causes, tested against a local server that returns each kind of failure.

**Roku models with 512 MB of memory.** Compact records, paged lists and parsing in slices keep a 150,000-film playlist usable in simulation.

**A Windows app that crashed as it closed.** Nobody saw it, because the window was already gone. Callbacks were landing after the interface had shut down. The app now owns its shutdown: 14 recorded crashes before, clean closes in every scenario tested since.

## Results

| Result | What it measures |
|---|---|
| 1.9 s | To start a live channel on a Fire TV Stick 4K Max, down from 7.4 s (14 November 2026) |
| 1.8 s | To full-screen live on a Fire TV 4-Series (13 December 2026) |
| 208 to 50 MB | Graphics memory on the same TV, before and after (12 December 2026) |
| 2,244 | Automated tests across the four codebases, many of them the same cases ported (December 2026) |
| 94 of 94 | Windows input checks with injected mouse, touch and pen (14 December 2026) |
| 13 of 13 | Required tests in Microsoft's app certification kit, on x64 and ARM64 (17 December 2026) |
| 77 of 83 | Fire OS devices on Amazon's list supported |
| 9 days | From the first line of the Vega OS version to Amazon's store (11 to 20 November 2026) |
| 1,087 | Automated tests for the Vega OS version alone (13 December 2026) |
| 1.0 to 2.2 s | To a full-screen live picture on a stick with Vega OS, three channels in a row (27 November 2026) |
| 124 of 167 | Source files of the Vega OS version that the Fire OS version uses unchanged (16 December 2026) |

## More screens

![Live TV on a Fire TV stick with Vega OS: a list of channels with a rocket launch playing beside it.](../assets/screens/premium-nova-player/vega-os-live.webp)

<sub>Live TV on a Fire TV stick with Vega OS.</sub>

![The TV guide on Android TV: a grid of channels and programmes with a live preview.](../assets/screens/premium-nova-player/android-tv-guide.webp)

<sub>The guide on Android TV, with demo channels.</sub>

![Two channels playing side by side.](../assets/screens/premium-nova-player/multi-view.webp)

<sub>Two channels at once, on a Google TV emulator.</sub>

![The TV guide on Roku.](../assets/screens/premium-nova-player/roku-guide.webp)

<sub>The Roku guide, drawn by a simulator from the app's own code.</sub>

![The player controls on Fire TV over a film.](../assets/screens/premium-nova-player/fire-tv-player.webp)

<sub>The player on Fire TV.</sub>
