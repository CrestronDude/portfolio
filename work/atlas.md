# Atlas

Every meeting room watched, repaired and ready before the call.

![The Atlas operations board: room counts, meetings at risk, call quality and a card for each room with its fault and the fix.](../assets/screens/atlas/board.webp)

<sub>The operations board. Every Atlas screen here uses a demo tenant: the rooms, people and faults are made up.</sub>

- **Client:** a global food company, left unnamed here
- **Status:** in production since October 2026
- **My part:** spec, architecture, directing the build, testing in real rooms, releases and rollout
- **Stack:** PowerShell, C#, JavaScript, three.js, Power BI, KQL, Windows Server, Microsoft Teams Rooms

## The problem

When a meeting room fails, people find out at the start of the call. Support teams chase cameras, touch panels and network drops one room at a time, with no single picture of what is about to go wrong.

## What it does

**In the room**

- Checks the devices, the network path and the live call every five seconds
- Restores the audio route and the network quality settings, and relaunches the Teams Rooms app when it stops
- Runs a full readiness check at 06:00 on each room's own clock

**For the support team**

- Ranks every incident by the next meeting it puts at risk
- Opens a 3D globe that drills down from site to building to room to device
- Opens a remote for any room from a QR code, with every press logged
- Controls AV gear from one library: 17 drivers and 45 commands, for makers such as Crestron, AMX, Q-SYS, Extron, Sony, Samsung, LG and Shure
- Holds updates until the room is idle

**For the people who answer for it**

- Roles by site, and two people to approve the big actions
- An audit log that shows when someone has changed it
- A Power BI model with 28 report pages

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/drawings/atlas-dark.svg">
  <img src="../assets/drawings/atlas-light.svg" width="960" alt="Signal flow for Atlas. An agent in every meeting room reports health to a fleet server on the client's own network and receives approved repairs. The server feeds an operations board, a remote with two-person approvals, Power BI and a tamper-evident audit log.">
</picture>

1. **Health, every five seconds.** Each room judges its own devices, network path and call quality, then reports to a server the client hosts.
2. **Repairs that know about meetings.** The agent fixes what is safe to fix. Anything that would disturb people waits until the room is idle.
3. **Two people for the big actions.** One person asks and another approves.
4. **A log that shows tampering.** Each entry carries a hash of the one before it, so a changed or missing line breaks the chain.

## Hard parts

**Repairing a room without interrupting a call.** A restart at the wrong moment is worse than the fault it fixes. Of the 22 actions the platform can take in a room, the 8 that would disturb people run only when the room is idle.

**Telling people what matters first.** A list of red rooms helps nobody choose. Symptoms are grouped into one incident per cause, and the queue is ordered by the next meeting each one threatens. The same sentence describes the fault on every page, so two people never argue about what is wrong.

**Judging a call from inside the room.** While a call runs, the agent watches the audio levels, the video engine and each segment of the network path. A bad link shows up as a bad link, with the segment named.

**Talking to many makers at once.** Cameras, displays, mixers and switchers each speak their own protocol. One control library puts them behind one remote, and that remote offers only commands that are safe in a room people are using.

**Shipping 73 versions in 30 days to rooms in daily use.** Every release passes a gate of checks, goes out by a script that proves the result, and is followed by an audit that compares what the screens say with what is true.

## Results

| Result | What it measures |
|---|---|
| 20 s | From unplugging a real camera to Critical on the board (pilot room, 13 October 2026) |
| 26 s | From plugging it back in to marked fixed (same test) |
| 512 | Checks passed in the full release gate, with 1 skipped (version 2.17.0, 26 October 2026) |
| 73 | Versions shipped in 30 days (30 September to 29 October 2026) |
| 2% | CPU for the agent in each room, with about 230 MB of memory and 12 kbps of network |

## More screens

![The timeline of every room: calls starting and ending, devices going missing, maintenance and who acknowledged what.](../assets/screens/atlas/timeline.webp)

<sub>The timeline of every room, newest first.</sub>

![One room's drawer with its last 48 hours and latest activity.](../assets/screens/atlas/room.webp)

<sub>One room: the last 48 hours and what happened when.</sub>

![Room cards with readiness scores, network state and hardware state.](../assets/screens/atlas/cards.webp)

<sub>Room cards with a readiness score for each.</sub>
