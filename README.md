# Donald Trump Simulator

[**Play in your browser**](https://wtfdivyanshh.github.io/donald-trump-simulator/) · [**Watch 60 seconds**](https://wtfdivyanshh.github.io/donald-trump-simulator/gameplay.mp4) · [**Play offline**](#play) · [**Build your own**](#make-your-own-runner)

![Donald Trump Simulator title screen with the dancing runner and the US Capitol](media/title.jpg)

A fictional 3D endless runner built with Three.js. Play as Donald Trump and try to outrun Barack Obama. **A head-on hit with a train, vehicle or crate ends your run immediately.** A skateboard or a charged shield can each save you once. A save slows you down and brings Obama close.

A side bump, missed barrier or sign starts a six-second chase. A second unprotected mistake during that time ends the run. Each clean obstacle clear removes half a second. Coins only add to your score and wallet during a chase. Watch for scheduled sprints every 500–700 m. An unprotected collision during a sprint ends the run. Two clean clears end the sprint early.

## Gameplay

[![Download video 16:9](media/download-16x9.svg)](https://github.com/wtfdivyanshh/donald-trump-simulator/releases/download/gameplay-hd/trump-simulator-16x9.mp4) [![Download video 9:16](media/download-9x16.svg)](https://github.com/wtfdivyanshh/donald-trump-simulator/releases/download/gameplay-hd/trump-simulator-9x16.mp4)

The 60-second videos show gameplay recorded separately in landscape and portrait. Watch the night sprint and train roofs on Skyline Express, the Skyboard at 0:22, Capitol Run at 0:30 and the rain, catch and results from 0:52.

[![A barrier trip starts the chase. A missed sign ends it.](media/crash-rules.gif)](https://wtfdivyanshh.github.io/donald-trump-simulator/trump-simulator-crashes.mp4)

[Watch the 24-second crash demo](https://wtfdivyanshh.github.io/donald-trump-simulator/trump-simulator-crashes.mp4) · [Download the demo](https://github.com/wtfdivyanshh/donald-trump-simulator/releases/download/gameplay-hd/trump-simulator-crashes.mp4) · [Filter all 2,100 contact tests](https://wtfdivyanshh.github.io/donald-trump-simulator/crash-tests.html) · [CSV](crash-tests.csv)

| Time | Encounter |
| --- | --- |
| 0:02 | A top-speed train impact stops Trump at 38 m/s. |
| 0:09 | Star Rush is active when Trump hits the ambulance. |
| 0:14 | The skateboard breaks on impact and Obama closes in. |
| 0:18–0:20 | Trump trips over a barrier, then misses a sign during the chase. |

The recorder sets up the encounters and sends game inputs. The running game handles collisions, saves, camera movement, scoring and sound.

## Play

Download the repository ZIP, extract it, and open [site/index.html](site/index.html) in a browser. The game includes its own artwork, fonts and sound. You can play offline.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Change lane | ← or →, A or D | Swipe left or right |
| Jump | ↑, W or Space | Swipe up |
| Slide or drop quickly | ↓ or S | Swipe down |
| Use the skateboard | B | Double-tap or tap Board |
| Pause or resume | P or Escape | Tap Pause or Resume |

**Skyline Express** runs through stations and over bridges. Climb a teal ramp to reach a train roof. Jump along the high arc of coins or move sideways to a parallel roof. **Capitol Run** puts you on a street with cars, barriers and overhead signs.

The run starts at 24 m/s and builds to 38 m/s before boosts. Follow the gold coins through the first jump, then grab the red magnet near 50 m. For eight seconds, coins fly to you from all three lanes. The countdown is just above the board button.

Tap a route or open the shop to hear the menu music. A percussion layer joins the running track during danger. Use the **music note** on the title or pause screen to toggle music. The speaker controls all sound.

A board absorbs one hit. **40 coins** charge a one-hit shield. The countdown lasts 20 seconds. When it runs out or absorbs a hit, the meter resets to 0/40. During a chase, coins still go into your wallet while the shield meter stays frozen. Clear three obstacles with timed jumps and slides to trigger Star Rush. It smashes barriers and signs only. Stay on a safe path around solid obstacles or use the ramps to reach the roofs.

Look for the glowing **Skyboard** near 600 m. Steer along the airborne coins. The board picks a safe landing lane and gives you 1.5 seconds of protection. Board, recharge and magnet timers pause during flight. A scheduled sprint waits until at least three seconds after touchdown. Watch for a horn and an arrow before a train or car changes lanes. Jump the red fences and slide under the blue gates. The sky cycles from sunset through night, rain and morning every four kilometers.

At 1,500 m the patterns get tighter. Each additional kilometer reduces the gap toward a safe minimum. Capitol Run adds a racing coupe, delivery van and ambulance. Both routes have illuminated windows, streetlights and rain reflections.

**Missions** appear on the title, pause and results screens. There are eight goals per difficulty. Each completed goal awards its coins immediately. The next run replaces it with a randomly drawn mission of the same difficulty. Single-run goals reset on restart. Other goals keep their progress. The results include reward coins.

Use the phone icon to turn vibration on or off on compatible touch devices. The game remembers that choice and whether you have seen the controls. **Share score** opens the device share sheet with your distance and the game address. Browsers without native sharing offer a copy option.

| Shop | Coin prices |
| --- | --- |
| Skateboards | Solar 500 · Comet 1,200 · Glacier 2,500 · Venom 5,000 |
| Suits | Merlot 800 · Ivory 2,000 · Pacific 4,000 |

Everything is earned through play. Existing unlocks stay yours. Progress and purchases stay in this browser when local storage is available. Offline files and the website can have separate saves.

## Make your own runner

1. Fork this repository and clone your fork, or download and extract the ZIP.
2. Install Node.js 22 or newer. In a terminal opened at the project root, run the commands below.
3. Open the generated `site/index.html` in a browser. After each edit, run `npm run build` from the `game` directory and refresh the page.

```sh
cd game
npm ci
npm run build
```

### Try one change first

In [game/main.js](game/main.js), find the line that starts with `const pace=`. For a gentler practice route, replace the whole line with this function.

```js
const pace = meters => Math.min(26, 16 + meters * 0.01)
```

Your runner will start at 16 meters per second and reach 26 after 1,000 meters. Rebuild, jump over the first barrier, and check whether the next sign gives you enough time to slide. The recording and test scripts assume the original pace, so check their timing after you tune it.

| To change | Start here |
| --- | --- |
| Game name and logo | Edit the page title, accessible heading and SVG lettering in [game/index.html](game/index.html). Update both copies of the large lettering to keep the outlines aligned. |
| Characters | Use your own artwork for the front and back views. Match the layout of the two portrait textures. [head.js](game/head.js) maps those views to the head and [models.js](game/models.js) controls the suit, limbs and dance. |
| Train sequences | Adjust the ramp and roof sections in [rail.js](game/rail.js). Keep one accessible lane and leave time for a jump between roofs. |
| City and route | Edit [express.js](game/express.js) for the railway or [course.js](game/course.js) for the streets. |
| Pursuit | Change the recovery timers in [chase.js](game/chase.js). Test a clean escape and two consecutive hits. |
| Shop and missions | Edit the prices, rewards and color palettes in [wardrobe.js](game/wardrobe.js). |
| Weather | Set transition distances in [weather.js](game/weather.js). |
| Running theme | Replace `game/theme.wav` with your own loop in mono 16-bit PCM at 24 kHz. Adjust the level in [music.js](game/music.js) and the light pulse in [effects.js](game/effects.js) to match your recording. |
| Sound effects | Edit [sound.js](game/sound.js). For your own catch line, use a 24 kHz mono 16-bit PCM WAV named `four-no.wav` and adjust [reaction.js](game/reaction.js) if needed. |

### Record and share

With Chromium and FFmpeg installed, run `npm test` and `npm run capture` from the game directory. Set `CHROME` to your Chromium executable if it lives outside `/usr/bin/chromium`. Use `npm run capture:vertical` and `npm run capture:crashes` for the other two videos. They write MP4s to `site/`. Run `npm run preview-video` to refresh the legacy `gameplay.mp4` link.

For a free Cloudflare Pages address, choose **Workers & Pages → Create application → Pages → Direct Upload** in the Cloudflare dashboard. Choose a unique project name and upload just `site/index.html` as the top-level file. Host large videos separately on GitHub Releases. Cloudflare shows the assigned `pages.dev` URL after deployment. Change `gameURL` in `game/main.js` to your published URL and rebuild. Update the video links and screenshots in your fork before sharing it.

[Game specification review](SPEC-CHECK.md) · [Technical notes, recording instructions and credits](game/README.md) · [Railway design notes](game/Rail-Notes.md)

This game is fictional satire. The game includes Three.js and font license notices. The running loop comes from a user-supplied recording. The technical notes credit the third-party catch sample. Use artwork and recordings you have permission to publish.
