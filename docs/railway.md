# Skyline Express · Gameplay notes

The supplied five-minute vertical recording is 720 × 1280 at 30 frames per second. The following observations come from sampled frames. The recording does not identify the engine or expose the physics code.

| Time in the reference | What happens | How Skyline Express handles it |
| --- | --- | --- |
| 0–1 s | The camera looks past the runner along parallel train roofs. | The camera settles behind Trump after the opening chase. It leaves more space above him in portrait orientation. |
| 23–27 s | Side-by-side trains form several paths. Some coin lines stay flat while others form arcs. | A teal ramp leads onto a roof at 2.62 m. An adjacent train provides a sideways route. An arc of coins marks a jump across a six-meter gap. |
| 27–29 s | The runner returns to track level and passes trains coming toward the camera. | Gravity handles the drop. Speed differences make approaching trains close the distance faster than fixed barriers. A horn precedes the pass. |
| 75 s | A low striped obstacle sits across one lane. | Jump over red barriers and slide under blue signs. Take an open lane when available. |
| 246–254 s | A ground-level lane leads into ramps and a second sequence of roof jumps. | Groups of three obstacle rows alternate with train sections. The ramp lane, train colors and route choices vary as the run continues. |

## Camera and controls

In portrait play, the camera follows the selected lane, lowers the runner in the frame once Obama falls behind, and smooths changes in roof height. It follows only part of a jump’s vertical travel to keep the landing visible. Speed boosts widen the field of view. A collision briefly moves the camera closer.

The red, white and blue skateboard is an original design. Double-tap, press B or tap Board to engage it. It has a sideways stance, a flip during jumps and twin blue trails. It breaks on one impact before a coin shield is spent. This gives the player a way to preserve a clean escape.

## Sound

The five-minute railway reference has an audio stream. Five-second samples starting at 0, 23, 73, 158, 246 and 294 seconds contained silence. The game synthesizes its effects with Web Audio. It uses separate sounds for a horn, passing wheels, roof steps, a board breaking, a shield breaking and an unprotected collision. A separate eight-second video supplied the running theme. The music fades down during a collision so the hit stays clear. The gameplay recording includes both the theme and the action cues.
