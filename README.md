# Nightloom — Movement Prototype

**Nightloom** is an original open-world Brooklyn superhero game concept. You play **Rafi**, a hero from Park Slope who is strongest at night. This repo is **STEP 1: a movement prototype only** — not a finished game. There is no story, combat, enemies, or progression yet.

- Original IP. No third-party characters, names, logos, code, models, textures, or music.
- Movement is original: **wall-crawl**, point-to-point **silk zip lines**, and **heat-glide** on rising air from vents/subway grates. There is no pendulum web-swinging.
- **All art is gray-box primitives** (boxes, planes, a capsule hero, emissive pads, tiny procedural canvas window textures). No downloaded assets.
- Custom AABB/raycast collision (no physics engine).

## Run

```bash
npm install
npm run dev        # dev server (binds to all interfaces, port 5173)
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ (or: npx vite preview --host 0.0.0.0 --port 4173)
```

Append `?touch=1` to force the touch UI on desktop, `?touch=0` to force it off, and `?quality=low` / `?quality=high` to force a quality tier.

## Controls

### PC (keyboard + mouse)

| Input | Action |
| --- | --- |
| `W A S D` / arrows | Move (on a wall: up / left / down / right along the wall) |
| Mouse | Orbit camera (click the canvas to capture the mouse, `Esc` to release; click-drag also works) |
| `Space` | Jump (on a wall: jump off; while gliding: cancel glide) |
| `Shift` or `F` (or left/right click while captured) | **Silk zip** to the reticle target |
| `Ctrl` or `G` | **Glide** toggle (while airborne; also from a wall, or while standing on a vent). `G` is safer than `Ctrl` since `Ctrl+W` closes a browser tab |
| `C` or `Q` | Grab the nearest wall / release it |
| Walk or jump into a wall | Auto-attach and **wall-crawl** (walking into it for ~0.3 s, or jumping into it, or airborne contact) |

### Touch (phones / tablets)

- **Left side drag**: floating virtual joystick (move)
- **Right side drag**: look / aim
- **JUMP**, **ZIP**, **GLIDE** large buttons, plus a small **GRIP** button (grab/release wall). Jumping into a wall also attaches.
- The touch UI auto-shows on coarse-pointer / mobile user-agent / narrow viewports (or `?touch=1`). Browser gestures (scroll, pinch, long-press menu) are suppressed.

### Moves

- **Wall-crawl**: climb in any direction on a building face; crawl around building corners and alley edges; climbing past the ledge mantles you onto the roof; reach the ground and you step off. HUD shows `Crawling`.
- **Silk zip**: the center reticle turns **cyan** when the aimed point is a valid solid surface in range (≈3–48 m) with a clear straight path, **red** when out of range. Zip travels a straight (slightly arced) line and lands/attaches (roof/ground → standing, wall → crawling). Chain zips by pressing zip again during the last ~45% of a zip (presses are buffered ~0.45 s). `Jump` mid-zip cancels it and keeps your momentum. No cooldown.
- **Heat-glide**: slow forward drift and slow fall. Over an amber vent pad a translucent heat column lifts you (up to ~30 m at street vents). Inside a column you slow down so you can ride it up; leave it and you glide on at full speed. Cancel with Jump, or by touching the ground or a wall. There are 8 street/alley vents plus one on a mid-rise rooftop; they're close enough to chain.

## Quality tiers

Auto-detected (mobile UA / coarse pointer → **Low**, otherwise **High**); the HUD label (top right, clickable) shows and toggles the tier by reloading with `?quality=`.

| | Low | High |
| --- | --- | --- |
| Pixel ratio cap | 1 | 2 |
| Antialiasing | off | on |
| Shadows | off | 2048 PCF soft sun shadows |
| Materials | Lambert | Standard + per-vent point lights |
| Fog / draw distance | short | long |
| Vent particles | few | more |

## Project layout

```
src/main.ts            boot, loop, wiring
src/world/             gray-box city, AABB colliders, raycasts, vents, procedural textures
src/player/            player controller (crawl/zip/glide), zip aim, silk lines, vent FX, camera rig
src/input/             keyboard/mouse input, touch controls
src/quality/           quality tier detection
src/ui/                HUD
```

## Known limitations / next steps

- Park Slope slice with real street layout and block art; more than ~4 blocks of gray-box
- Combat, enemies, night-power mechanics, story
- Corner wrap is a short snap-tween, not a smooth rotation; roof edges and inside corners are basic
- No animation (capsule only), no audio, no gamepad
- Camera collision is a simple pull-in; very tight alleys can crowd the camera
