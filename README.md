# Donald Trump Simulator

A satirical 3D endless runner built with Three.js. Play as Donald Trump and outrun Barack Obama across train roofs and city streets.

**[Play in your browser](https://wtfdivyanshh.github.io/donald-trump-simulator/)** · [Player guide](docs/playing.md) · [Build your own runner](docs/customization.md)

[![Start Donald Trump Simulator on Skyline Express or Capitol Run](media/title.jpg)](https://wtfdivyanshh.github.io/donald-trump-simulator/)

## Choose a route

- **Skyline Express** — Take the ramps, jump between train roofs and catch the Skyboard above the tracks.
- **Capitol Run** — Weave through traffic, slide under signs and watch for cars switching lanes on Liberty Bridge.

A head-on crash ends the run unless a skateboard or shield saves you. A side bump or missed obstacle starts a six-second chase. Clear obstacles to pull away.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Change lanes | ← / → or A / D | Swipe left or right |
| Jump | ↑, W or Space | Swipe up |
| Slide or drop | ↓ or S | Swipe down |
| Skateboard | B | Double-tap or tap Board |
| Pause or resume | P or Esc | Tap Pause or Resume |

## Run locally

Open `site/index.html` in a browser to play offline. The game includes its artwork, fonts and audio. Coins, purchases and mission progress are saved in the current browser.

To build from source, use Node.js 22 or newer and run these commands from the repository root.

```sh
cd game
npm ci
npm run build
```

The build updates `site/index.html`. Run `npm test` from `game/` with Chromium installed to check both routes and renderers.

[Technical guide](game/README.md) · [Railway design](docs/railway.md) · [Test coverage](docs/testing.md) · [Audio credits](game/README.md#menu-dance-and-catch-reaction)
