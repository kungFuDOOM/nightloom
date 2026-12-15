# NIGHTLOOM

An open-world, third-person rope-swinging game in a painted city at night. Spin amber silk
between towers, dive down avenues, climb walls and race the clock through checkpoints of
light. Runs in the browser (Three.js + hand-written GLSL).

**Based on [2.5d](https://github.com/earthtojake/2.5d) by Jake Fitzgerald (earthtojake), MIT.**
The city, painted shaders, swing physics, camera, controls (keyboard, touch, gamepad),
quality tiers and synthesized sound come from 2.5d; see [`LICENSE-2.5d`](LICENSE-2.5d)
(Copyright (c) 2026 Thompson Labs LLC) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Controls

| Action | Keyboard and mouse | Touch | Gamepad |
| --- | --- | --- | --- |
| Move | WASD | Drag lower left | Left stick |
| Slow walk / sprint | Hold C / Shift | Push farther | Tilt gently / LT |
| Look | Click to capture the mouse, or arrow keys | Drag on the right | Right stick |
| Jump / rope zip in mid-air | Space | Jump | A |
| Swing (release on the upswing to launch) | Hold E | Hold Swing | Hold RT |
| Dive | Hold Q or Ctrl | Hold Dive | Hold B |
| Pause, controls, credits | Esc or P | Pause | Menu |
| Restart on the summit | R | | |

You start on top of the tallest tower: hold **W + E** to leap and catch a line.

## Build and run

Needs Node 20+ and npm.

```sh
npm ci
npm run build     # static site in dist/
npm run preview   # serves dist/ on http://localhost:4173/
```

`npm run build` reads the packed scene and the recorded sound from `generated/` (committed,
about 7 MB), so it needs no Python, Blender or FFmpeg.

### Deploy on Vercel

Plain static hosting: `vercel.json` sets the build command `npm run build` and the output
directory `dist`. No server, Worker or database is needed. Optionally set
`NIGHTLOOM_ORIGIN=https://your.domain` so link previews use absolute URLs for your
address (on Vercel the production URL is picked up automatically).

### Regenerating `generated/`

Only needed after changing the hero, a painting in `art/` or the sound scripts. Needs
Python 3 with numpy and FFmpeg with libmp3lame.

```sh
# The hero (CC0): MakeHuman MPFB 2 data, only src/mpfb/data is read
git clone --depth 1 https://github.com/makehumancommunity/mpfb2 /tmp/mpfb2
MPFB=/tmp/mpfb2/src/mpfb/data npm run hero   # out/scans/Hero.glb
npm run generate                             # pack + sound, copied into generated/
```

`scripts/hero.py` builds the player's skeleton from MPFB 2's game-engine rig on a shaped
MakeHuman base body (bone names and axes as the movement and tailoring code expect),
adds a short procedural Walk clip, and fits the body with `scripts/person.py`. The
player is then dressed in code by `src/player/`.

## What changed from 2.5d

- New CC0 player rig (no Renderpeople scan), restyled as the Nightloom hero.
- Static delivery: scene blocks are plain files fetched with GET (no Worker, no encryption).
- No play counts, load vitals, analytics, email signup or online leaderboard: nothing is
  sent anywhere. Race best times stay in the browser.
- NIGHTLOOM branding, title card and share image.

## License

Game code and `art/` paintings: MIT (see [`LICENSE-2.5d`](LICENSE-2.5d)). City tiles
derived from NYC Open Data, player body from MakeHuman MPFB 2 (CC0), name filter word
list from LDNOOBW (CC BY 4.0): see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
