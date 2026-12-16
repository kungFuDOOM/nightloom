// NIGHTLOOM's comic extras: sound-effect words that pop up beside the hero
// on swings and launches (SWISH!, WHOOSH!, ZZIP!), and the title card shown
// once as the city appears. Plain DOM over the canvas; nothing is sent anywhere.
const style = `
#loom-pops{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden}
#loom-pops .pop{position:absolute;left:0;top:0;font:600 clamp(22px,5vmin,48px)/1 Cinzel,serif;
  letter-spacing:.12em;color:#c9924a;text-shadow:0 0 .6em #c9924a88;white-space:nowrap;
  animation:loom-pop 1.6s ease forwards;will-change:transform,opacity}
#loom-pops .pop.cool{color:#ffd27a}
@keyframes loom-pop{
  0%{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.2);opacity:0}
  18%{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1.12);opacity:1}
  70%{transform:translate(var(--x),calc(var(--y) - 10px)) rotate(var(--r)) scale(1);opacity:1}
  100%{transform:translate(var(--x),calc(var(--y) - 26px)) rotate(var(--r)) scale(.92);opacity:0}}
#loom-title{position:fixed;inset:0;display:grid;place-content:start center;padding-top:9vh;justify-items:center;gap:.6em;z-index:5;
  pointer-events:none;transition:opacity 1.1s ease;background:radial-gradient(ellipse at 50% 16%,#0b0a1299 0,#0b0a1200 52%)}
#loom-title h2{margin:0;font:600 clamp(42px,10vmin,108px)/.95 Cinzel,serif;letter-spacing:.14em;
  color:#c9924a;text-shadow:0 0 .45em #c9924a66}
#loom-title p{margin:0;padding:.4em 1em;background:#07060be6;color:#cbb89a;border:1px solid #c9924a55;
  font:600 clamp(12px,2.2vmin,18px)/1.3 'Chakra Petch',system-ui,sans-serif;letter-spacing:.16em}
#loom-title.gone{opacity:0}
@media (prefers-reduced-motion:reduce){#loom-pops .pop{animation-duration:.01s}}
`

export function comic() {
  const css = document.createElement('style')
  css.textContent = style
  document.head.append(css)
  const layer = document.createElement('div')
  layer.id = 'loom-pops'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  let anchor = null, move = null, mode = null, quiet = 0, side = 1, title = null

  function pop(word, cool = false) {
    if (quiet > 0 || document.hidden) return
    quiet = .42
    side = -side
    const el = document.createElement('span')
    el.className = 'pop' + (cool ? ' cool' : '')
    el.textContent = word
    const w = innerWidth, h = innerHeight
    el.style.setProperty('--x', Math.round(w * (.5 + side * (.13 + .06 * Math.random())) - 80) + 'px')
    el.style.setProperty('--y', Math.round(h * (.3 + .12 * Math.random())) + 'px')
    el.style.setProperty('--r', (side * (6 + 8 * Math.random())).toFixed(1) + 'deg')
    layer.append(el)
    el.addEventListener('animationend', () => el.remove(), {once: true})
    while (layer.childElementCount > 4) layer.firstChild.remove()
  }

  // Read the motor's state once per physics step.
  function step(action, speed, dt, paused) {
    quiet -= dt
    if (paused) return
    if (action.move !== move) {
      if (action.move === 'zip') pop('ZZIP!')
      else if (action.move === 'launch') pop('WHOOSH!')
      else if (action.move === 'corner') pop('SWISH!', true)
    }
    if (action.mode === 'swing' && action.anchor && action.anchor !== anchor) pop('SWISH!', true)
    else if (mode === 'swing' && action.mode !== 'swing' && speed > 13) pop('WHOOSH!')
    move = action.move
    mode = action.mode
    anchor = action.mode === 'swing' ? action.anchor : null
  }

  // The title card: shown as play begins, gone after a few seconds or the
  // first move, whichever comes first.
  function card() {
    if (title) return
    title = document.createElement('div')
    title.id = 'loom-title'
    title.innerHTML = '<h2>NIGHTLOOM</h2><p>Hold W + E to spin your first thread</p>'
    document.body.append(title)
    const hide = () => {
      title.classList.add('gone')
      setTimeout(() => title.remove(), 1300)
      for (const type of ['keydown', 'pointerdown', 'touchstart']) removeEventListener(type, hide, true)
    }
    for (const type of ['keydown', 'pointerdown', 'touchstart']) addEventListener(type, hide, true)
    setTimeout(hide, 4200)
  }
  return {step, pop, card}
}
