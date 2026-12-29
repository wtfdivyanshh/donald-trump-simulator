# Make your own runner

1. Fork this repository and clone your fork.
2. Install Node.js 22 or newer. In a terminal opened at the project root, run the commands below.
3. Open the generated `site/index.html` in a browser. After each edit, run `npm run build` from the `game` directory and refresh the page.

```sh
cd game
npm ci
npm run build
```

## Tune the pace

In [game/main.js](../game/main.js), find the line that starts with `const pace=`. For a gentler practice route, replace the whole line with this function.

```js
const pace = meters => Math.min(26, 16 + meters * 0.01)
```

Your runner will start at 16 meters per second and reach 26 after 1,000 meters. Rebuild, jump over the first barrier, and check whether the next sign gives you enough time to slide. The recording and test scripts assume the original pace. Check their timing after changing it.

## Where to edit

| To change | Start here |
| --- | --- |
| Game name and logo | Edit the page title, accessible heading and SVG lettering in [game/index.html](../game/index.html). Update both copies of the large lettering to keep the outlines aligned. |
| Characters | Use your own artwork for the front and back views. Match the layout of the two portrait textures. [head.js](../game/head.js) maps those views to the head and [models.js](../game/models.js) controls the suit, limbs and dance. |
| Train sequences | Adjust the ramp and roof sections in [rail.js](../game/rail.js). Keep one accessible lane and leave time for a jump between roofs. |
| City and route | Edit [express.js](../game/express.js) for the railway or [course.js](../game/course.js) for the streets. |
| Pursuit | Change the recovery timers in [chase.js](../game/chase.js). Test a clean escape and two consecutive hits. |
| Shop and missions | Edit the prices, rewards and color palettes in [wardrobe.js](../game/wardrobe.js). |
| Weather | Set transition distances in [weather.js](../game/weather.js). |
| Running theme | Replace `game/theme.wav` with your own loop in mono 16-bit PCM at 24 kHz. Adjust the level in [music.js](../game/music.js) and the light pulse in [effects.js](../game/effects.js) to match your recording. |
| Sound effects | Edit [sound.js](../game/sound.js). For your own catch line, use a 24 kHz mono 16-bit PCM WAV named `four-no.wav` and adjust [reaction.js](../game/reaction.js) if needed. |

## Test and publish

From `game/`, run `npm test` with Chromium installed. Set `CHROME` to your browser executable if it lives outside `/usr/bin/chromium`. See the [test report](testing.md) for coverage and the [technical guide](../game/README.md#recording-and-collision-checks) for recording instructions.

Before sharing a fork, set `gameURL` in [main.js](../game/main.js) to your published URL so shared scores point to your game. Run `npm run build` again. Publish the generated `site/index.html` on a static host such as GitHub Pages or Cloudflare Pages. It includes all the assets needed to play.

Use artwork and recordings you have permission to publish. Keep the bundled Three.js and font license notices intact. The [audio credits](../game/README.md#menu-dance-and-catch-reaction) explain the provenance of the catch sample.
