# Nightloom

**Nightloom** is an original open-world Brooklyn superhero game in Three.js + Vite + TypeScript. You play **Rafi Vasquez** (Nightloom), a 20-year-old from Park Slope who is strongest at dusk and night. This is **STEP 2**: a modeled, rigged hero, a Blender-built Brooklyn kit, a comic-film look, and fluid traversal. There's no story, combat or enemies yet.

- Original IP only. No third-party characters, names, logos, code, models, textures, fonts or music.
- **Every asset is generated**: Blender 4.2 Python scripts in `blender/` build and export the GLBs in `public/models/`. Sky, halftone, lit windows and the like are shader code. Nothing is downloaded.
- Custom AABB/raycast collision on a uniform grid (no physics engine).

## Run

```bash
npm install
npm run dev        # dev server (all interfaces, port 5173)
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ (port 4173)
```

URL overrides: `?quality=low|high` forces a quality tier, and `?touch=1` / `?touch=0` forces the touch UI on or off.

### Rebuilding the assets (optional, GLBs are committed)

```bash
blender -b --factory-startup --python blender/hero_nightloom.py   # -> public/models/nightloom.glb (+ /tmp/hero_*.png previews)
blender -b --factory-startup --python blender/kit_buildings.py    # -> public/models/kit.glb + kit.json (colliders)
blender -b --factory-startup --python blender/kit_props.py        # -> public/models/props.glb
```

## Controls

### PC

| Input | Action |
| --- | --- |
| `W A S D` / arrows | Move (on a wall: climb in any direction) |
| Mouse | Camera (click the canvas to capture the mouse, `Esc` releases it) |
| `Space` | Jump (coyote time + input buffer). On a wall: wall-jump. While swinging: release with an extra kick |
| **Hold Left mouse** or **hold `E`** | **Silk swing**: attaches to a building edge ahead and above. Release to launch |
| Right mouse / `Shift` / `F` | **Silk zip** to the reticle (cyan = valid) |
| `G` / `Ctrl` | Heat-glide toggle (vents lift you) |
| **Hold `X`** (or `Z`) in the air | **Dive**. Release (or near the ground) to pull out and convert height into speed |
| `C` / `Q` | Grab / release the nearest wall |

### Touch

- Left side: floating joystick. Right side: drag to look.
- Buttons: **JUMP**, **SWING** (hold), **ZIP**, **GLIDE**, **DIVE** (hold), **GRIP**.

### Moves

- **Pendulum swing**: the silk anchors at the closest point on a tall building near an ideal spot about 45° up-forward, with a line-of-sight check. The silk is an inextensible pendulum constraint, so momentum carries through. You get a boost near the bottom of the arc, input steers the heading, and the rope reels in to keep the arc above the street. Releasing gives a launch bonus (FWOOSH!). Chain swings by holding again in the air.
- **Wall-run / wall-climb**: hitting a wall at a glancing angle while fast starts a wall-run along it. Wall-runs carry around outer corners on a smooth arc and switch walls at inside corners. Head-on contact climbs instead, and run-up speed becomes upward climb speed. Climbing wraps around outer corners on a smooth arc and slides into inside corners. You mantle over ledges from climbing, wall-running or the air.
- **Silk zip**: point-to-point and chainable. Jump cancels it and keeps your momentum.
- **Heat-glide**: momentum-preserving glide with steering. Amber vent columns give updrafts. There are 24 vents: street grates plus a rooftop vent on the deco towers.
- **Dive**: fast downward dive. Pulling out converts vertical speed into forward speed.
- **Feel**: acceleration and deceleration curves, momentum carried on landing, coyote time, jump buffer, air control that never kills momentum, and smoothed hero orientation (slerped tilt for glide, dive, swing and wall-run).
- **Camera**: critically damped spring follow. FOV widens with speed, framing widens while swinging, and the camera pulls back and up in narrow alleys. It auto-follows behind fast motion when you aren't steering it, and shakes on hard landings.

## Art

- **Hero** (`blender/hero_nightloom.py`): stylized humanoid lofted from tapered superelliptic cross-sections. Charcoal and deep-indigo woven suit with glowing amber threads down the arms, legs and spine, a hooded half-mask with amber eye lenses, and a trailing scarf strip.
  - About 6.2k tris, 22 bones (including a 3-bone scarf chain) with proximity skin weights.
  - Clips: `idle run wallrun jump fall swing climb glide dive zip land`.
  - Driven by an `AnimationMixer` with crossfades, and stepped **on twos** (12 fps pose updates).
- **Brooklyn kit** (`blender/kit_buildings.py`, `blender/kit_props.py`), each with a LOD1 where noted:
  - 3 Park Slope brownstone variants: recessed windows with sashes, lintels and sills, arched doorways, stoops with iron railings, bracketed cornices, rusticated bases, a bay window, and roof chimneys and hatches. Each has a LOD1.
  - A setback Art-Deco tower and a DUMBO brick warehouse with arched windows and a rooftop sign. Each has a LOD1.
  - Street lamp, tree (with LOD1), rooftop AC unit, water tower (with LOD1), and a blade shop sign.
- **City**: a 4×4 grid of blocks (16 blocks). The north row is the Downtown/DUMBO district with towers. Brownstone rows are back-to-back with backyard gaps, some blocks have mid-block alleys, and streets have sidewalks, curbs, lane paint, crosswalks, trees and lamps.
  - Everything is drawn with `InstancedMesh`, with per-instance frustum culling and distance-based LOD every frame. Instance tints vary the brick.
  - Colliders come from `kit.json` and are invisible AABBs matching the models.
- **Comic-film look**:
  - Toon materials with 4 stepped bands.
  - Inverted-hull ink outlines, instanced on buildings and skinned on the hero.
  - Painterly posterized dusk sky (teal / magenta / orange) and custom height fog.
  - UnrealBloom on signs, lit windows, silk and amber threads; ACES tone mapping.
  - Comic pass: Ben-Day halftone in shadows, CMYK-style misregistration that grows with speed, split-tone grading, speed lines, vignette, grain.
  - Comic SFX popups: SWISH!, FWOOSH!, ZZIP!, SKRRT!, KIK!, VWOOM!, WHOOSH!, KRA-THOOM!.

## Quality tiers

The tier is auto-detected (mobile UA or coarse pointer → Low). The HUD label toggles it.

| | Low | High |
| --- | --- | --- |
| Pixel ratio cap | 1 | 2 |
| MSAA (composer) | off | 4× |
| Shadows | off | 2048 PCF soft |
| Bloom | off | on |
| Building ink outlines | off (hero only) | on |
| LOD switch / draw distance | 60 m / 230 m | 110 m / 420 m |

## Project layout

```
blender/               Blender scripts (hero, buildings kit, props)
public/models/         exported GLBs + kit.json colliders
src/main.ts            boot, loop, wiring, animation state selection, SFX events
src/render/            toon/outline/window/fog shaders, sky, post-processing
src/world/             collision grid (world.ts), city layout + instancing/LOD (city.ts)
src/player/            movement controller, swing anchors, hero model, silk, camera rig, vent FX
src/input/ src/ui/     keyboard/mouse/touch input, HUD, comic SFX popups
```

## Known limitations

- Swing anchors only exist on tall buildings. Over open streets far from buildings you get no anchor (the reticle doesn't preview swing anchors yet).
- Colliders are AABBs: cornices, bay windows and the deco tower's piers stick out a little beyond the collision volume.
- Hero animations are hand-keyed procedurally and are serviceable, not polished.
- No audio, combat, enemies or gamepad yet.
