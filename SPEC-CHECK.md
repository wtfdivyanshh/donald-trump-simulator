# Donald Trump Simulator · Game specification review

The update keeps the original Three.js project, both routes and the existing character art. The numbers below follow the 19 sections of the supplied game brief.

| Section | What was reviewed or changed |
| --- | --- |
| 1 · Concept | Endless three-lane play, Skyline Express as the first default, Capitol Run as the alternate route, distance, coins and local best. No missions or finish line. |
| 2 · Technology | The standalone build embeds the assets and steps the simulation at most 1/120 s at a time. Sustained slow rendering now triggers the fallback even when individual frames take less than 75 ms. |
| 3 · Controls | The title guide follows the input device. A narrow desktop window still shows keyboard controls. Swipes use a 15 px threshold and double taps use a 320 ms window. |
| 4 · Movement | Verified 2.64 m lane spacing, 24–38 m/s base speed, the 1.95 m apex, 0.76 s jump, 0.65 s slide, fast drop and buffered jump. |
| 5 · Characters | Retained the supplied portrait adaptations, suit details, run and board poses, dance and the pursuer's reaching arm. |
| 6 · Chase | Checked 4.8 s danger, 2.8 s after a shield save, the second unprotected hit and both recovery bonuses. The escape cue now follows the pursuer leaving after a real chase. |
| 7 · Coins | Coins now rotate all the way around, showing both raised stars. Pickup sounds start on the lowest of five ascending pitches. |
| 8 · Powers | Verified Star Rush before board before shield, followed by ordinary danger. The board lasts 12 s and recharges in 9 s. The magnet lasts 8 s and pulls from 12 m. Star Rush lasts 3.2 s plus 0.54 s of grace. |
| 9 · Obstacles | All three lanes now share one jump or slide on rows 6, 12, 18 and so on. A single row can award only one charge. Checked the safe lane plan over 120 rows per route. |
| 10 · Skyline Express | Verified the four districts, signs, ramps, 2.62 m roofs, parallel crossings and 6 m gaps. The water reflection now follows the bridge section. |
| 11 · Capitol Run | Added wood and metal benches between the hedges in Blossom Park. Kept blue mailboxes on Capitol Avenue. |
| 12 · Background art | Kept the existing Capitol panorama, Manhattan sunset and four-shop apartment facade. |
| 13 · Title screen | Checked the title, route selector, Play button and audio controls. Reduced motion suppresses the confetti and holds the dancer still. |
| 14 · In-game display | Shield Ready now waits for the pickup message and cancels if the shield is lost. The shield ring follows the waist during jumps, slides and skating. |
| 15 · Pause and end screens | Checked the labels, score fields and tips. Pausing also pauses the active pop-up. |
| 16 · Music | The two routes share the supplied eight-second loop. Light pulses now follow the audio clock. Pausing preserves position and a catch stops the loop. |
| 17 · Sound effects | Tested 19 synthesized cues, including the four train impact variants. The existing 1.51 s catch clip plays once. Reuse rights for that third-party recording remain unverified. |
| 18 · Camera and effects | Checked the opening turn, closer solo view, roof tracking, speed and collision effects. The software renderer now draws a translucent shield shell with a cyan rim. |
| 19 · Final checks | See the commands below for the gameplay, input, audio and offline checks. |

## Reproduce the checks

From the game folder after installing dependencies, use the following commands with Chromium available.

```sh
npm test
node spec-test.cjs
node controls-test.cjs
node touch-test.cjs
node music-test.cjs
node menu-test.cjs
node sound-test.cjs
GPU=1 node smoke.cjs
```

The rule tests use a controlled clock. They isolate timing by clearing obstacles on a test road. The full route tests use generated obstacles. The keyboard and touch checks use Chromium at 390 × 844 and 844 × 390. The offline test serves the packaged HTML from memory and rejects external requests. These are browser simulations. Performance on individual phones and GPUs will vary.
