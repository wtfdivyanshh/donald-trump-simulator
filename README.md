# Donald Trump Simulator

[**Play in your browser**](https://wtfdivyanshh.github.io/donald-trump-simulator/) · [**Watch both runs**](https://wtfdivyanshh.github.io/donald-trump-simulator/gameplay.mp4) · [**Play offline**](#play) · [**Build your own**](#make-your-own-runner)

![Donald Trump Simulator title screen with the dancing runner and the US Capitol](media/title.jpg)

A fictional 3D endless runner built with Three.js. Play as Donald Trump and try to outrun Barack Obama. One mistake brings the chase back. A second unprotected hit while the gap is red ends the run.

## Gameplay

[![Obama closes the gap on Capitol Run. Select to watch both runs with sound.](media/capitol-chase.gif)](https://wtfdivyanshh.github.io/donald-trump-simulator/gameplay.mp4)

**Two runs, two catches, one uncut minute.** In the [gameplay video](site/gameplay.mp4), Obama catches Trump after a missed slide on Capitol Run. The player returns to the menu, switches to Skyline Express and tries the train roofs. Watch the gap meter turn red before the final catch.

The game itself is endless. The recording script sends keyboard and menu inputs on a fixed clock. The game handles movement, protection, scoring and both catches.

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

Use the **music note** on the title or pause screen to switch the running theme on or off. The speaker controls all sound.

A board absorbs one hit. Fifteen coins charge a shield. Clear three barriers or signs with timed jumps and slides to trigger Star Rush.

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
| Running theme | Replace `game/theme.wav` with your own loop in mono 16-bit PCM at 24 kHz. Adjust the level in [music.js](game/music.js) and the light pulse in [effects.js](game/effects.js) to match your recording. |
| Sound effects | Edit [sound.js](game/sound.js). For your own catch line, use a 24 kHz mono 16-bit PCM WAV named `four-no.wav` and adjust [reaction.js](game/reaction.js) if needed. |

### Record and share

With Chromium and FFmpeg installed, run `npm test` and `npm run capture` from the game directory. Set `CHROME` to your Chromium executable if it lives outside `/usr/bin/chromium`. The capture creates `Gameplay-master.mp4` at the project root. Run `npm run preview-video` in the same game directory to make a smaller copy in `site/gameplay.mp4` for sharing.

For a free Cloudflare Pages address, choose **Workers & Pages → Create application → Pages → Direct Upload** in the Cloudflare dashboard. Choose a unique project name and upload the contents of `site/` with `index.html` at the top level. Cloudflare shows the assigned `pages.dev` URL after deployment. Update the video links and screenshots in your fork before sharing it.

[Game specification review](SPEC-CHECK.md) · [Technical notes, recording instructions and credits](game/README.md) · [Railway design notes](game/Rail-Notes.md)

This game is fictional satire. The game includes Three.js and font license notices. The running loop comes from a user-supplied recording. The technical notes credit the third-party catch sample. Use artwork and recordings you have permission to publish.
