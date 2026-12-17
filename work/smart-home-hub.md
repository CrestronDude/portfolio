# Smart Home Hub

A whole-house control panel on your Fire TV, with Alexa.

![A living room page on the TV with a keypad of scenes, dimmers and shades.](../assets/screens/smart-home-hub/room.webp)

<sub>Rendered from the app code at Fire TV size, with the built-in demo home.</sub>

- **Status:** working prototype on Vega OS, not in a store. Its AWS cloud is deployed, and Amazon's automated skill validation passed on 13 November 2026.
- **My part:** product, spec, architecture, directing the build, testing on a Fire TV stick with Vega OS
- **Stack:** React Native 0.83 for Vega OS, TypeScript, Home Assistant, AWS Lambda, API Gateway, DynamoDB, Alexa Smart Home API v3

## The problem

Whole-house control usually means a touch panel on the wall. Most rooms already have a bigger screen and a remote.

## What it does

**On the TV**

- Rooms with keypads, scene buttons, dimmers, shades, locks, music and a thermostat dial
- Whole-house pages for lights, climate, security, media and cameras
- A security keypad with entry and exit countdowns
- A door station that brings the camera up on the TV when someone rings
- Scenes and routines built with the remote
- Pairing screens for Zigbee, Z-Wave and Matter devices, through Home Assistant

**By voice**

- An Alexa Smart Home skill with 17 capability interfaces
- A custom skill for questions about the house, in US and Canadian English

**Without a house**

- A demo home of 40 devices in 9 rooms, which runs the same code as a real one

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/smart-home-hub-dark.svg">
  <img src="../assets/drawings/smart-home-hub-light.svg" width="960" alt="Signal flow for Smart Home Hub. Home Assistant and a Fire TV app exchange live states and commands inside the home. The app holds one outbound link to a bridge on AWS, which answers Alexa.">
</picture>

1. **Live states.** One WebSocket carries every change in the house to the screen.
2. **Built for a remote.** The whole house works from the arrows and the select button.
3. **No open ports.** The TV calls out to the cloud and holds the line. Nothing connects in.
4. **Voice requests.** Alexa asks the bridge, and the bridge asks the house.
5. **Truthful reports.** Alexa hears what changed, and what caused it.

## Hard parts

**Letting Alexa into a home with no open ports.** The TV holds one outbound link to a small AWS service. The cloud can answer "what devices are there" from the last saved layout, and the device itself keeps the list of what may be asked for.

**A link that died at every restart.** The JavaScript engine on Vega OS lacks a text function that every browser has. Encryption failed quietly, no secret was saved, and each start registered a new home. The dependency is gone, and the test runs with that function removed.

**A lock that reported itself open.** While a lock was turning, a half-finished state told Alexa the opposite of the truth. Only settled states are reported now. The test turns a lock both ways and jams it.

**Instant controls that can be wrong.** A button has to react at once, before the device has answered. The screen predicts the result, waits for confirmation and reverts if the device refuses.

**A demo that can't lie.** The demo home is a simulator that speaks the real protocol, so the demo, the tests and a real house all run the same code.

**Messages Amazon will accept.** Every kind of message the skill sends is checked against Amazon's published schema in the tests.

## Built with

| SDK or service | What it does here |
|---|---|
| Vega SDK 2.0, React Native for Vega | The TV app |
| SVG and vector icons for Vega | Dials, keypads and room pages |
| Home Assistant WebSocket and REST APIs | Live states, commands and device pairing |
| Alexa Smart Home API v3 | Voice control and state reports |
| Alexa custom skill | Questions about the house |
| AWS SAM, Lambda, API Gateway WebSocket, DynamoDB | The bridge between Alexa and the TV |
| Amazon In-App Purchasing | A subscription, with receipts checked on the server |

## Results

| Result | What it measures |
|---|---|
| 2 days | From a written brief to a deployed cloud and a validated skill (12 to 13 November 2026) |
| 528 | Automated tests in the repository, 419 of them for the app and its cloud (13 November 2026) |
| 17 | Alexa capability interfaces |
| 40 | Devices in the demo home, across 9 rooms |

## More screens

![The home page with favourite scenes and room cards.](../assets/screens/smart-home-hub/home.webp)

<sub>The home page. All screens are rendered from the app code at Fire TV size.</sub>

![The door station page with the doorbell picture.](../assets/screens/smart-home-hub/door.webp)

<sub>The door station. The camera picture is a drawing.</sub>

![The thermostat dial.](../assets/screens/smart-home-hub/thermostat.webp)

<sub>The thermostat dial, with the Alexa phrases for it.</sub>

![The security page counting down before the house arms.](../assets/screens/smart-home-hub/countdown.webp)

<sub>The exit countdown.</sub>
