# Live media server

A live video engine in Go that keeps one steady timeline.

![Three frames from a test: a running test pattern, a slate that says the signal was interrupted, and the pattern back again.](../assets/screens/live-media-server/slate.webp)

<sub>A test signal cut on purpose: the pattern, the slate, and the recovery.</sub>

- **Status:** internal engineering project, not for sale. This page covers the streaming engine only.
- **My part:** spec, architecture, directing the build, protocol testing
- **Stack:** Go 1.27, FFmpeg, React 19, TypeScript, SQLite, Prometheus, OpenAPI

## The problem

Live video arrives in a dozen protocols, from sources that stall, jump and disagree about the time. Viewers notice every one of those faults.

## What it does

- Takes in RTMP (including HEVC), RTSP, SRT, HLS, MPEG-TS and WebRTC
- Repairs each source into one steady timeline
- Switches to a spare source when the main one fails, without restarting the player
- Packages HLS, low-latency HLS and DASH from one set of segments
- Serves MPEG-TS, RTMP, RTSP, SRT and WebRTC directly
- Records for catch-up and runs scheduled round-the-clock channels
- Transcodes to a ladder of sizes with FFmpeg
- Checks the signal against ETSI TR 101 290, the broadcast standard for transport streams
- Runs as a cluster with an elected leader
- Reports to Prometheus and documents its own API

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/live-media-server-dark.svg">
  <img src="../assets/drawings/live-media-server-light.svg" width="960" alt="Signal flow for the live media server. A main and a spare source feed one timeline inside a single Go program. The timeline feeds packaged outputs, direct outputs and a recorder, and reports its health to operations.">
</picture>

1. **Many protocols in.** Each source is turned into the same kind of frames before anything else sees it.
2. **Packaged once.** HLS, low-latency HLS and DASH share the same segments.
3. **Recorded on its own clock.** Catch-up and scheduled channels read from the recorder.
4. **Health you can graph.** Signal checks, switches and stalls all become metrics.

## Hard parts

**Switching sources without a freeze.** Two sources never share a clock, so a switch used to freeze every player. The engine rewrites the spare's timestamps onto the running timeline and joins at a clean picture. The test kills the main source while a spare runs on a different clock.

**One writer, many viewers.** A slow viewer must never hold back the rest. Each reader moves on its own, and one that falls too far behind jumps to the newest clean picture.

**Recording sources that arrive in bursts.** Dating segments by when they arrived made recordings overlap. Media time is now tied to the clock instead. A test with a fake clock replays bursts, restarts and stalls.

**Damage that stays quiet.** A damaged page in the database ended a query early without an error, so a guide looked short, not broken. Data that can be rebuilt now lives apart, gets checked, and is rebuilt while the server keeps running.

**Two leaders at once.** A fresh node once elected itself while another was leading. A test now stops the leader of three nodes, checks the takeover, then brings the old leader back.

**Moving a rule engine from SQL to Go.** A rewrite like this is where small differences hide. Both versions ran against thousands of random cases until they agreed on every one.

## Built with

| Library or standard | What it does here |
|---|---|
| gortsplib, gosrt, pion/webrtc | RTSP, SRT and WebRTC |
| HLS, LL-HLS, DASH, fMP4 | Packaging for players |
| MPEG-TS, TR 101 290, SCTE-35 | Broadcast transport, signal checks and cue markers |
| FFmpeg, ffprobe | Transcoding and stream inspection |
| SQLite in WAL mode | Settings, guides and history |
| Prometheus, OpenAPI | Metrics and API documents |
| React, hls.js | The console |

## Results

| Result | What it measures |
|---|---|
| 0 | Gaps or overlaps longer than 0.25 s across 35 recorded segments in the lab |
| 266 | Go test functions in 22 packages (November 2026) |
| 3.62 to 0.30 s | Rule counts before and after the rewrite, with 0 differences (25 November 2026) |
| 35.1 to 6.3 MB | A guide file before and after compression |

## More screens

![Signal checks for one stream: transport errors by priority, and the packager's figures.](../assets/screens/live-media-server/signal-checks.webp)

<sub>Signal checks for one stream, with demo data.</sub>

![The transcoding form with a ladder of sizes and bitrates.](../assets/screens/live-media-server/transcoding.webp)

<sub>The transcoding ladder, with demo data.</sub>

![Catch-up recordings and a scheduled channel with what is playing now.](../assets/screens/live-media-server/schedule.webp)

<sub>Catch-up and a scheduled channel, with demo data.</sub>
