# Donald Trump Simulator · Technical guide

An original three-lane endless runner in Three.js. Play as Donald Trump while Barack Obama chases him. The animated caricatures are adapted from the supplied portraits. This is a fictional arcade chase. Select Skyline Express or Capitol Run before pressing Play.

## Play

Open `site/index.html` from the repository root in a current browser. The artwork, fonts, sound effects and code are embedded. Best distance and audio preferences are saved when the browser allows local storage.

- Steer with Left and Right or A and D.
- Jump striped barriers with Up, W or Space. Slide under blue signs with Down or S. Switch lanes to avoid train fronts, freight crates and vehicles.
- On Skyline Express, take the teal arrow ramps to reach the roofs. Jump just before a roof ends to follow an arch of coins, or move sideways to a parallel roof. A horn warns of an approaching train. Trains on the two lower tracks are scenery.
- Press B, double-tap the play area or use the Board button for a skateboard. It adds 8.5% of base speed and absorbs one crash before your coin shield is used. A board or shield save starts six seconds of danger. The board lasts up to 12 seconds and recharges in 9 seconds. The button shows the time remaining.
- On a touchscreen, swipe in the matching direction. Tap the pause icon or press P or Escape to pause and resume.
- Both runners appear at the start. Once Trump pulls ahead, the camera moves closer and Obama leaves the frame. A stumble brings him back. He also sprints for five seconds every 500–700 m. A countdown, audio cue and red edge flash warn of a sprint. A sprint due during flight waits until three seconds after landing. Clear two obstacles to end the sprint early.
- The red meter in the lower left shows the gap during danger. An unshielded hit while it is red ends the run. Clear the danger and the meter disappears.
- Front hits on solid vehicles, trains or freight crates end an unprotected run instantly. Side bumps and missed barriers or signs start six seconds of danger. A clean jump or slide removes 0.5 s. Coins leave the clock unchanged. Periodic sprints have their own clock.
- Grab the red magnet at 50 m and along later coin trails. It pulls in coins from all lanes for eight seconds. The timer above the board button shows how much time remains.
- Use the music note on the title or pause screen to control the track separately. The speaker mutes all sound.
- Collect 40 coins while clear of Obama for a one-hit shield that expires after 20 seconds. All pickups count toward the wallet. The smaller, faint bubble flashes when it charges and when it breaks.
- Grab the glowing Skyboard near 600 m for seven seconds of flight. Steer through coins, then let the automatic approach choose a lane. Flight freezes the skateboard, recharge and magnet timers. Touchdown starts 1.5 seconds of protection.
- Both routes are endless. Complete the three optional missions in Shop to earn bonus coins for boards and suits. There are 24 missions. Each completed slot draws from a saved shuffle of the other missions in its tier on the next run. The three goals also appear on the title, pause and results screens.
- Watch for the car or train direction warning on either route. The opposite outside lane stays clear while a train moves into the center. Jump the red fence and slide under the blue gate.
- Fill the three chevrons by clearing barriers or signs with jumps and slides. Star Rush lasts 3.2 seconds, adds up to 34% speed, pulls in coins and smashes barriers and signs only. The course reserves a clear exit lane ahead of expiry. A shield hit resets the chevrons.

Base speed begins at 24 m/s and rises to 38 m/s. A jump on flat ground lasts 0.76 seconds and a slide lasts 0.65 seconds. Skyline Express cycles through a New York-inspired elevated railway, station, suspension bridge and Midtown every 1,024 meters. Capitol Run passes through Capitol Avenue, Liberty Bridge and Blossom Park every 864 meters. The first three rows are consistent, with randomized patterns after that.

## Music

The original menu track in `assets/audio/menu.wav` starts after a menu gesture, such as opening Shop. The close chase brings in an eight-second layer from `assets/audio/danger.wav` synchronized to the running track. Both were generated for the game with Sound and prepared as looping 24 kHz mono audio.

The eight-second loop in `assets/audio/theme.wav` uses audio from the supplied video. The source includes a few effects mixed into the beat. A 100 ms crossfade joins the ends on a 16-beat boundary. The loop starts with the run, ducks on impacts, pauses at the current playback position and fades out at capture. The game embeds the PCM data for offline playback.

To change the music, use a loop you have permission to share. Convert it to mono PCM with `ffmpeg -i your-loop.wav -ar 24000 -ac 1 -c:a pcm_s16le assets/audio/theme.wav`, then rebuild. The 120 BPM pulse in `src/effects.js` drives the coin glints, warning lights and skateboard trails. If your loop length changes, update the duration and expected offset in `tests/music-test.cjs`.

## Build and test

Use Node.js 22 or newer. In the game folder, run `npm ci` and `npm run build`. The standalone HTML appears in the parent folder. The file `src/index.html` is a build template.

Use `npm test` to check the mechanics with a controlled clock, including phone and desktop layouts and 5,600-meter runs on both routes. The suite includes both software and WebGL paths, a complete shop transaction test and a dry run of the 60-second recording. Set CHROME to a Chromium executable if it is installed somewhere other than /usr/bin/chromium. Snapshots go to /tmp.

Run `node tests/spec-test.cjs` for 253 checks of route patterns, jumps, saves, timers and chase rules. Run `node tests/controls-test.cjs` to test swipes, keyboard controls, both orientations, reduced motion and saved preferences.

Run `node tests/touch-test.cjs` to check the packaged HTML with network access disabled and touch input enabled.

Run `node tests/music-test.cjs` to check the playback offset after a pause, both audio switches and restart behavior.

Use `node tests/sound-test.cjs` to render each action cue separately and check its attack, peak level and duration. Web Audio synthesizes the effects locally, including horn warnings, train passes, coins, metal footsteps, skateboard sounds, jumping, sliding and impacts. A direct train collision uses a short, damped metal thud. The passing sound only plays when a train clears the runner.

For a real-time benchmark run `node tools/bench.cjs ../Trump-Simulator.html` from the game folder. The benchmark uses a 960 by 540 headless Chromium viewport and samples animation frame callbacks over about 5.4 seconds. Results depend on hardware and load.

## Project files

| Folder | Contents |
| --- | --- |
| `src/` | Game code, page template and styles |
| `src/raster/` | WebAssembly software rasterizer and its C source |
| `assets/` | Audio and images embedded at build time |
| `tests/` | Test suites, started by `run-all.cjs` |
| `tools/` | Build, video capture and benchmarks |

Run every command from the `game` folder.

| Source file | Responsibility |
| --- | --- |
| `main.js` | Game clock, input, obstacle placement, boosts, rendering and camera |
| `chase.js` | Follows the player’s route by distance, matches the timing of jumps and slides, and handles the pursuit gap and recovery |
| `music.js` | Embedded menu, running and chase loops |
| `wardrobe.js` | Missions, saves and cosmetics |
| `weather.js` | Draws and blends the four sky stages |
| `lighting.js` | Batches city and train windows and lights the background separately from the track |
| `showcase.js` | Menu stage and dancer animation |
| `reaction.js` | Plays the catch line |
| `models.js`, `head.js` | Both articulated runners, vehicles, barriers and collectibles |
| `express.js` | Elevated tracks, lower railway, bridge, station and facades |
| `rail.js` | Commuter trains, ramps, roof crossings, approaching trains and contact with each rail surface |
| `course.js`, `asphalt.js` | Rolling landscape and roadway |
| `software.js` | Draws the Three.js scene with a CPU depth buffer when hardware acceleration is unavailable. Accelerated devices use WebGL 2 with dynamic shadows |
| `effects.js`, `sound.js` | Glints, lighting effects, leaves, speed streaks and procedural audio |
| `index.html`, `style.css` | Menus, HUD and touch layout |

`tools/build.cjs` packages everything into one HTML file and includes the font and Three.js license notices.

The skylines, brick facade and the portrait textures were generated for this project. Only the edited audio from the running-theme clip is included. The project uses Three.js under the MIT license and Anton and Barlow under the SIL Open Font License.

## Recording and collision checks

Install Chromium and FFmpeg. Run `npm run capture` for 1920 × 1080, `npm run capture:vertical` for 720 × 1280, or `npm run capture:crashes` for the staged 24-second collision demo. The one-minute recordings use normal-speed excerpts from both routes. Each frame comes from the game at the requested aspect ratio. The recorder samples the 60 Hz clock at 30 fps and renders game audio against the same clock. Output goes into `site/`. Run `npm run preview-video` to refresh the old landscape link.

Use `CHECK=1 node tools/capture.cjs` to verify the input sequence without encoding. Add `CRASHES=1` to check all four special encounters. Run `REPORT=../docs/crash-tests.csv node tests/crash-test.cjs` to export contact results from the production update loop. The harness injects all 25 variants into both environments to exercise both route configurations. Use `node tests/visibility-test.cjs` for actual pixel checks in software and WebGL.

## Phone performance and controls

Run `node tests/polish-test.cjs` for first-run hints, vibration support and preference storage, animated coin totals, score sharing and both copy fallbacks. The tests intercept platform calls locally. Run `node tools/phone-bench.cjs` separately on an idle machine to measure live frame delivery with 2× CPU throttling. The benchmark keeps Star Rush active during that stress case. See [the audit](../docs/testing.md) for the configuration and measurements.

The standard build embeds the checked-in software rasterizer. WebGL is preferred on hardware, and the JavaScript implementation remains available if WebAssembly is blocked. After editing `src/raster/raster.c`, rebuild it using Zig 0.13 and then run the standard build.

```sh
zig cc -target wasm32-freestanding -O3 -ffast-math -nostdlib -Wl,--no-entry -Wl,--export=render -Wl,--export=wall -Wl,--export=ground -Wl,--export=setup -Wl,--export=__heap_base -Wl,--strip-all -o src/raster/raster.wasm src/raster/raster.c
npm run build
```

## Menu dance and catch reaction

The title screen renders a separate instance of the runner. The fists alternate, the shoulders turn against the hips, and a two-segment leg solver keeps the feet on the platform. The menu uses a stationary pose when the operating system requests reduced motion. Returning to the main menu resumes the dance.

The catch uses a short speech sample from [Trump saying No on Myinstants](https://www.myinstants.com/en/instant/trump-saying-no-4834/). The uploader's voice attribution is unverified. Four timed repetitions of the word, with a longer final beat, are embedded as mono 24 kHz PCM from `assets/audio/four-no.wav`. The clip is an edit made for this fictional game. No voice cloning was used. Confirm reuse rights before distributing the third-party sample commercially.

The scoreboard plays the original 2.4-second sting in `assets/audio/ending.wav` and counts up earned coins with soft ticks. Menu music comes back at reduced volume. The game plays the reaction once on capture and stops it on mute, restart or return to the menu. A stumble, a spent shield or a skateboard save alone does not trigger it. Run `node tools/moments.cjs` after building to capture the 13-second menu-to-catch demonstration. It uses the standalone build and checks that the catch voice plays exactly once.

Run `node tests/menu-test.cjs` to verify the dance loop, mute, single catch trigger, return to the menu and replay.
