# Test coverage

The 14 test suites cover both routes, the WebGL and software renderers, controls, sound and saved progress. [Browse the collision results](https://wtfdivyanshh.github.io/donald-trump-simulator/crash-tests.html) by route, frame rate and obstacle.

| Section | What was reviewed or changed |
| --- | --- |
| 1 · Concept | Endless three-lane play, Skyline Express as the first default, Capitol Run as the alternate route, distance, coins and local best. Three active missions from a pool of 24 award coins and rotate individually on the next run. Buy four boards and three suits in Shop. |
| 2 · Technology | The standalone build embeds the assets and steps the simulation at most 1/120 s at a time. Sustained slow rendering now triggers the fallback even when individual frames take less than 75 ms. |
| 3 · Controls | The title guide follows the input device. A narrow desktop window still shows keyboard controls. Swipes use a 15 px threshold and double taps use a 320 ms window. |
| 4 · Movement | Verified 2.64 m lane spacing, 24–38 m/s base speed, the 1.95 m apex, 0.76 s jump, 0.65 s slide, fast drop and buffered jump. |
| 5 · Characters | Retained the supplied portrait adaptations, suit details, run and board poses, dance and the pursuer's reaching arm. |
| 6 · Chase | A head-on impact stops the runner immediately and starts the camera turn at 0.22 s. Minor mistakes and board or shield saves bring six seconds of danger. A clean obstacle clear subtracts 0.5 s. Coins leave the clock alone. A large visual alert, sound, red edge flash and countdown warn of five-second sprints. A flight delays a pending sprint until three seconds after touchdown. Two obstacle clears end a sprint early. |
| 7 · Coins | Coins now rotate all the way around, showing both raised stars. The wallet saves coins and rewards locally. Only coins picked up outside pursuit charge the 40-coin shield. |
| 8 · Powers | The board takes a hit before the shield. Each save slows the runner, shakes the camera and shows a message. A charged shield expires after 20 seconds and returns to 0/40. The board lasts 12 s and recharges in 9 s. Both clocks and the magnet freeze during flight. The magnet lasts 8 s and pulls from 12 m. Star Rush lasts 3.2 s and breaks barriers and signs only. The course reserves an exit path before expiry. The Skyboard first appears near 600 m, flies for 7 s and protects the player for 1.5 s after landing. |
| 9 · Obstacles | All three lanes now share one jump or slide on rows 6, 12, 18 and so on. A single row can award only one charge. Checked 120 rows per route and spacing from 1,500 m onward. Shorter gaps approach 32.3 m, leaving a full jump interval at top skateboard speed. |
| 10 · Skyline Express | Verified the four districts, signs, ramps, 2.62 m roofs, parallel crossings and 6 m gaps. Added three train designs, a signaled lane switch, red fences and blue gates. |
| 11 · Capitol Run | Three new vehicles, a car lane change with a horn and arrow, violet city lighting and warm wet-road reflections. |
| 12 · Background art | Sunset, night, rain and morning blend across a repeating 4 km cycle. Night uses illuminated windows, street lamps and a crescent. Star Rush adds a gold edge glow. |
| 13 · Title screen | Checked the title, route selector, Play button and audio controls. Reduced motion suppresses the confetti and holds the dancer still. |
| 14 · In-game display | Queued pop-ups sit below Star Rush. A stale Shield Ready message is discarded. The shield ring follows the waist during jumps, slides and skating. |
| 15 · Pause and end screens | Checked earned coins, mission count, individual goals and the new-best banner after pausing. Pausing also pauses the active pop-up. Empty messages lose their badge and layout box. The results count up earned coins and offer native sharing or copying. |
| 16 · Music | The two routes share the supplied eight-second loop. The original 16 s menu theme and 8 s danger layer follow the audio settings. Pausing preserves position and a catch stops the loop. A 2.4-second original ending tune leads into quiet menu music. |
| 17 · Sound effects | Tested 19 synthesized cues, including the four train impact variants. The existing 1.51 s catch clip plays once. Reuse rights for that third-party recording remain unverified. |
| 18 · Camera and effects | Checked the opening turn, closer solo view, roof tracking, speed and collision effects. During lane changes Obama stays on one side and retains 82% opacity when crossing the sightline. Both renderers draw the characters in front of the rails. Foreground coins fade. The catch clears pickups, slows motion for 0.5 seconds and frames the shoulder tag. The shield is 25% smaller, with flashes at charge and impact. |
| 19 · Final checks | See the commands below for the gameplay, input, audio and offline checks. |

## Reproduce the checks

From the game folder after installing dependencies, use the following commands with Chromium available.

```sh
npm test
```

The suite covers the rule simulation, keyboard and swipe controls, shop and storage, menu, music, sound effects, software rendering, WebGL, recording sequence and live touch events. The 253 gameplay checks include 120 generated rows on each route, a reserved path at train crossings, protected and unprotected sprint collisions, message order, Skyboard timing and the weather cycle. The shop checks exercise all seven purchases, insufficient funds, mission payout boundaries and reloading a save. A prior-version save with 327 coins, purchases and partial progress also survives migration. Separate upgrade checks bought two boards and a suit through builds `7a07d85` and `a04b429`, loaded the new HTML on the same origin, then equipped a previously purchased board. The balance remained at 250 coins. Both routes reached 5,600 m in software and WebGL tests.

The input tests use Chromium at 390 × 844 and 844 × 390. The offline checks serve the packaged HTML from memory and reject external requests. These are browser simulations. Performance on individual phones and GPUs will vary.

[All 2,100 collision results](crash-tests.csv) cover 25 obstacle variants, 7 speed or protection conditions, 3 contact types, 2 frame rates and both routes. Models are placed on both routes for testing.

## Phone simulation from the prior polish release

Chromium ran offline at 390 × 844 CSS pixels, device scale factor 1, with touch enabled, software rendering and 2× CPU slowdown. Each stretch used the regular game loop, with scripted steering and live animation frame timestamps. Each measurement covers five seconds after three seconds of warm-up. The Star Rush stress case holds the effect active for the entire sample. The other cases use the ordinary game rules.

The low is the fewest frames in any of the five one-second windows. The longest frame interval separately captures shorter hitches. Run `node tools/phone-bench.cjs` in the game folder after building, without another test or encoder competing for CPU.

| Route | Scene | Average fps | Lowest fps | Longest interval |
| --- | --- | ---: | ---: | ---: |
| Skyline Express | Night | 57.4 | 53 | 50 ms |
| Skyline Express | Rain | 59.2 | 58 | 50.1 ms |
| Skyline Express | Star Rush | 58.4 | 55 | 66.7 ms |
| Capitol Run | Night | 59.4 | 58 | 33.4 ms |
| Capitol Run | Rain | 58.6 | 57 | 66.7 ms |
| Capitol Run | Star Rush | 59.6 | 59 | 33.3 ms |

The offline build uses WebGL when available. When the browser only has a software GPU, the game can reduce mesh complexity and internal resolution, cache track geometry and use embedded WebAssembly to draw the scene. The displayed controls and text stay at screen resolution. The JavaScript fallback also passed the touch checks on both routes with WebAssembly disabled.

Native sharing and vibration were checked with browser test doubles. Physical vibration, device-specific share sheets and frame delivery on real phones still depend on the device and browser.
