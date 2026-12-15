import { cities, mapName, chooseMap } from '../map.js'

// How many are playing right now, in a small pill in the top-right corner:
// a red dot, the number and "playing". It asks the Worker every thirty seconds
// while the tab is on show, and shows only from 100 players up and only
// while the number can be had. On arrival it reads in full, then folds to
// the dot and the number a few seconds in, or sooner as the first-visit
// line on the summit goes or the race clock comes up. A click or a tap opens the leaderboard. It
// asks for a number and sends nothing.

// Fewer than this and the pill keeps out of the way.
export const floor = 100
// How often to ask, while the tab is on show. Every open tab asks, so this
// sets most of the Worker's requests; twice a minute keeps the number
// current without one from every tab every few seconds.
export const every = 30000
// How long the pill reads in full, at most.
export const hold = 4000
// Once on show, at least this long in full, so the word can be read.
export const least = 1200

export const worth = n => Number.isSafeInteger(n) && n >= floor
export const spoken = n => n.toLocaleString('en')+' playing now, open leaderboard'

// The count, or null when it cannot be had: no database, an error, a slow
// answer or no network.
// Nightloom has no live-count server: without a play origin named at build
// time it answers "no count" and never touches the network.
const LIVE = typeof __PLAY_ORIGIN__ !== 'undefined' && !!__PLAY_ORIGIN__
export async function ask(get = globalThis.fetch, {live = LIVE} = {}) {
  if (!live) return null
  const control = new AbortController()
  const timer = setTimeout(()=>control.abort(),8000)
  try {
    const response = await get('/play/live',{credentials:'omit',referrerPolicy:'origin',signal:control.signal})
    if (response.status !== 200) return null
    const data = await response.json()
    return Number.isSafeInteger(data?.live) && data.live >= 0 ? data.live : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// Asks now and every `period` after, only while the page is on show: hidden,
// it stops; on show again, it asks at once. Each answer goes to `emit`.
export function poll(read, emit, {page = document, wait = setTimeout, stop = clearTimeout, period = every} = {}) {
  let timer = 0, asking = false, ended = false
  async function tick() {
    timer = 0
    if (page.hidden || asking || ended) return
    asking = true
    const n = await read()
    asking = false
    if (ended) return
    emit(n)
    if (!page.hidden) timer = wait(tick,period)
  }
  function seen() {
    if (page.hidden) { stop(timer); timer = 0 }
    else if (!timer) tick()
  }
  page.addEventListener('visibilitychange',seen)
  tick()
  return {
    end() { ended = true; stop(timer); timer = 0; page.removeEventListener('visibilitychange',seen) },
    get waiting() { return !!timer }
  }
}

// When the pill folds. `step(ms, intro, racing)` is told the time it has
// been on show since the last call, whether the first-visit line is up and
// whether the race clock is, and says whether the pill still reads in full.
// It folds after `hold`, or as that line goes if it has been read for
// `least`, or at once when the clock comes up, which needs the room.
// Folded, it stays folded.
export function fold({hold:full = hold, least:min = least} = {}) {
  let shown = 0, seen = false, folded = false
  return {
    step(ms, intro, racing) {
      if (folded) return false
      shown += ms
      if (intro) seen = true
      if (racing || shown >= full || shown >= min && seen && !intro) folded = true
      return !folded
    },
    get folded() { return folded }
  }
}

const style = `
.ink-live {
  --top:env(safe-area-inset-top,0px);
  --right:env(safe-area-inset-right,0px);
  position:fixed;
  /* Down the right edge: the city on top, this count under it and the pause
     button under both (controls.css), lowest and so nearest a thumb. */
  z-index:3;
  top:calc(var(--top) + 58px);
  right:calc(var(--right) + 14px);
  display:flex;
  align-items:center;
  justify-content:flex-end;
  min-height:44px;
  margin:0;
  padding:0;
  border:0;
  background:none;
  color:#fff3dc;
  font:italic 800 17px/1 'Barlow Condensed',sans-serif;
  letter-spacing:.02em;
  text-transform:uppercase;
  cursor:pointer;
  pointer-events:auto;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
  user-select:none;
  -webkit-user-select:none;
  opacity:0;
  visibility:hidden;
  transition:opacity .45s ease,visibility 0s .45s;
}
.ink-live.on {opacity:1;visibility:visible;transition:opacity .45s ease}
.ink-live .chip {
  display:flex;
  align-items:center;
  padding:8px 13px 8px 11px;
  border-radius:999px;
  background:rgba(21,19,42,.72);
  box-shadow:0 2px 10px rgba(0,0,0,.25);
  white-space:nowrap;
  transition:background .15s;
}
.ink-live:focus {outline:none}
.ink-live:focus-visible .chip {outline:2px solid #ef6161;outline-offset:3px}
@media (hover:hover) {.ink-live:hover .chip {background:rgba(21,19,42,.9)}}
.ink-live .dot {
  flex:none;
  width:8px;
  height:8px;
  margin-right:8px;
  border-radius:50%;
  background:#ff4d5e;
  box-shadow:0 0 0 3px rgba(255,77,94,.28);
  animation:ink-live 1.6s ease-in-out infinite;
}
@keyframes ink-live {50% {box-shadow:0 0 0 5px rgba(255,77,94,.08)}}
/* The number rolls: the old one slides out as the new one slides in, in a
   window one line tall. Figures of one width keep the pill from twitching. */
.ink-live .n {
  position:relative;
  display:block;
  height:1.06em;
  overflow:hidden;
  padding-right:.1em;
  margin-right:-.1em;
  font-variant-numeric:tabular-nums;
}
.ink-live .n b {display:block;font:inherit;line-height:1.06;transition:transform .38s cubic-bezier(.2,.8,.2,1)}
.ink-live .n b.out {position:absolute;left:0;top:0}
.ink-live .word {
  display:block;
  overflow:hidden;
  margin-left:.3em;
  transition:max-width .6s ease,margin-left .6s ease,opacity .45s ease;
}
.ink-live.folded .word {max-width:0!important;margin-left:0;opacity:0}
/* A touch screen: a little smaller. The button is 44px tall for a thumb;
   the pill sits in it. */
body:has(.ink-controls.touch) .ink-live {font-size:15px}
body:has(.ink-controls.touch) .ink-live .chip {padding:7px 11px 7px 10px}
body:has(.ink-controls.touch) .ink-live .dot {margin-right:7px}
/* In a frame the link to the full game holds the corner and the pause button
   moves below it (controls.css): the pill goes under the pause button, on any
   device. */
body:has(>#open-full) .ink-live {top:calc(var(--top) + 97px);right:calc(var(--right) + 14px);font-size:15px}
body:has(>#open-full) .ink-live .chip {padding:7px 11px 7px 10px}
@media (max-width:419px) {
  body:has(>#open-full) .ink-live {top:calc(var(--top) + 49px);right:calc(var(--right) + 48px)}
}
/* A narrow screen: the race clock and its notes (routes/hud.js) reach over to
   the pill, which gives way to them during a run. */
@media (max-width:350px) {
  body:has(.ink-controls.touch):has(.ink-route .watch:not([hidden])) .ink-live {opacity:0;visibility:hidden}
}
@media (max-width:360px) {
  body:not(:has(.ink-controls.touch)):has(.ink-route .watch:not([hidden])) .ink-live {opacity:0;visibility:hidden}
}
@media (max-width:384px) {
  body:has(>#open-full):has(.ink-route .watch:not([hidden])) .ink-live {opacity:0;visibility:hidden}
}
/* The X card's own size is too short for a pill under the pause button: the
   jump button is there. It goes left of the pause button on the top row,
   which is clear before a run, and gives way to the race clock during one. */
@media (max-width:419px) and (max-height:300px) {
  body:has(>#open-full) .ink-live {top:calc(var(--top) + 6px);right:calc(var(--right) + 94px)}
  body:has(>#open-full):has(.ink-route .watch:not([hidden])) .ink-live {opacity:0;visibility:hidden}
}
/* A short frame (a phone on its side) has the jump button high on the right:
   the pill goes beside the pause button, to its left. */
@media (max-height:575px) and (min-width:420px) {
  body:has(>#open-full) .ink-live {top:calc(var(--top) + 51px);right:calc(var(--right) + 66px)}
}
@media (prefers-reduced-motion:reduce) {
  .ink-live,.ink-live.on,.ink-live .word,.ink-live .n b {transition:none}
  .ink-live .dot {animation:none}
}

/* The city switcher: a pill with the city's name, at the top of the right
   edge, over the count and the pause button. It opens to the two cities,
   over them. Not in a frame: the full game has it. */
.ink-city {
  --top:env(safe-area-inset-top,0px);
  --right:env(safe-area-inset-right,0px);
  position:fixed;
  z-index:4;
  top:calc(var(--top) + 12px);
  right:calc(var(--right) + 14px);
  display:flex;
  flex-direction:column;
  align-items:flex-end;
  font:italic 800 17px/1 'Barlow Condensed',sans-serif;
  letter-spacing:.02em;
  text-transform:uppercase;
  color:#fff3dc;
  user-select:none;
  -webkit-user-select:none;
  opacity:0;
  visibility:hidden;
  transition:opacity .45s ease,visibility 0s .45s;
}
.ink-city.on {opacity:1;visibility:visible;transition:opacity .45s ease}
.ink-city button {
  display:flex;
  align-items:center;
  min-height:44px;
  margin:0;
  padding:0;
  border:0;
  background:none;
  color:inherit;
  font:inherit;
  letter-spacing:inherit;
  text-transform:inherit;
  cursor:pointer;
  pointer-events:auto;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}
.ink-city button:focus {outline:none}
.ink-city .chip {
  display:flex;
  align-items:center;
  gap:7px;
  padding:8px 11px 8px 13px;
  border-radius:999px;
  background:rgba(21,19,42,.72);
  box-shadow:0 2px 10px rgba(0,0,0,.25);
  white-space:nowrap;
  transition:background .15s;
}
.ink-city .chip svg {width:11px;height:8px;fill:#ffbd75;transition:transform .2s}
.ink-city .open .chip svg {transform:rotate(180deg)}
.ink-city .toggle:focus-visible .chip,.ink-city .menu button:focus-visible {outline:2px solid #ef6161;outline-offset:3px}
@media (hover:hover) {.ink-city .toggle:hover .chip {background:rgba(21,19,42,.9)}}
.ink-city .menu {
  display:flex;
  flex-direction:column;
  min-width:100%;
  margin-top:2px;
  padding:5px;
  border-radius:14px;
  background:rgba(21,19,42,.9);
  box-shadow:0 2px 10px rgba(0,0,0,.25);
}
.ink-city .menu[hidden] {display:none}
.ink-city .menu button {justify-content:space-between;gap:12px;padding:0 10px;border-radius:9px;white-space:nowrap}
.ink-city .menu button[aria-checked="true"] {color:#ffbd75}
.ink-city .menu button svg {width:14px;height:14px;fill:currentColor;visibility:hidden}
.ink-city .menu button[aria-checked="true"] svg {visibility:visible}
@media (hover:hover) {.ink-city .menu button:hover {background:rgba(255,243,220,.1)}}
body:has(.ink-controls.touch) .ink-city {font-size:15px}
body:has(.ink-controls.touch) .ink-city .chip {padding:7px 10px 7px 11px}
/* The pause button: under the count while it shows, else in its place. */
body:has(.ink-live.on) .ink-controls .play .pause {top:calc(var(--top) + 104px)}
/* A phone on its side has the action buttons under the count: the pause
   button goes below them, at the foot of the column, clear of the reach a
   thumb on them is read with (input/cluster.js). Open, the two cities lie
   in a row to the switcher's left, clear of the count and the jump button. */
@media (max-height:575px) and (min-width:420px) {
  body:has(.ink-controls.touch) .ink-controls .play .pause {top:auto;bottom:calc(var(--bottom) + 16px)}
  body:has(.ink-controls.touch) .ink-city .menu {position:absolute;top:0;right:calc(100% + 6px);flex-direction:row;margin-top:0;min-width:0}
}
/* Shorter still, the buttons fill the column: the pause button keeps the
   top corner, the switcher beside it and the count under it. */
@media (max-height:350px) and (min-width:420px) {
  body:has(.ink-controls.touch) .ink-controls .play .pause {top:calc(var(--top) + 12px);bottom:auto}
  body:has(.ink-controls.touch) .ink-city {right:calc(var(--right) + 68px)}
}
/* A narrow screen: the race clock reaches it, and it gives way during a run. */
@media (max-width:380px) {
  body:has(.ink-route .watch:not([hidden])) .ink-city {opacity:0;visibility:hidden}
}
body:has(>#open-full) .ink-city {display:none}
@media (prefers-reduced-motion:reduce) {
  .ink-city,.ink-city.on,.ink-city .chip,.ink-city .chip svg {transition:none}
}
`

export function livePill({open, read = ask, page = document} = {}) {
  const root = document.createElement('button')
  root.type = 'button'
  root.className = 'ink-live'
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  root.innerHTML = `<span class="chip" aria-hidden="true"><i class="dot"></i>`+
    `<span class="n"><b></b></span><span class="word">Playing</span></span>`
  const number = root.querySelector('.n'), word = root.querySelector('.word')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let count = null, on = false, visible = false, last = 0
  const folding = fold()
  document.body.append(root)

  root.addEventListener('click',e=>{
    e.preventDefault()
    // The focus leaves, so Space jumps again after the board.
    root.blur()
    open?.()
  })

  // A new number rolls in from below as it rises, from above as it falls.
  function write(n) {
    const text = n.toLocaleString('en')
    const current = number.querySelector('b:not(.out)')
    if (current.textContent === text) return
    root.setAttribute('aria-label',spoken(n))
    for (const old of number.querySelectorAll('b.out')) old.remove()
    if (!visible || calm.matches || !current.textContent) { current.textContent = text; return }
    const rise = n > Number(current.textContent.replace(/,/g,'')) ? 1 : -1
    const next = document.createElement('b')
    next.textContent = text
    next.style.transform = `translateY(${rise*100}%)`
    current.classList.add('out')
    number.append(next)
    void next.offsetHeight
    current.style.transform = `translateY(${-rise*100}%)`
    next.style.transform = 'translateY(0)'
    setTimeout(()=>current.remove(),420)
  }

  function paint() {
    const show = on && worth(count)
    if (show !== visible) root.classList.toggle('on',visible = show)
    if (!visible && root === document.activeElement) root.blur()
  }

  const asking = poll(read,n=>{
    count = n
    if (worth(n)) write(n)
    paint()
  },{page})

  // Called every drawn frame, `allowed` while the HUD is up and play is not
  // paused. Touches the page only when something changes. The seconds in
  // full count only while the pill is on show.
  function show(allowed) {
    const now = performance.now(), was = visible
    on = !!allowed
    paint()
    const hud = document.querySelector('.ink-route:not([hidden])')
    if (visible && !folding.folded && !folding.step(was ? Math.min(1000,now-last) : 0,
      !!hud?.querySelector('.hint:not([hidden])'),!!hud?.querySelector('.watch:not([hidden])'))) {
      // From the word's own width, so the fold moves from its first frame.
      word.style.maxWidth = word.scrollWidth+'px'
      void word.offsetWidth
      root.classList.add('folded')
    }
    last = now
  }

  return {show, node:root,
    get count() { return count },
    get folded() { return folding.folded },
    end() { asking.end(); root.remove(); sheet.remove() }}
}

// The city switcher (styled above): the city's name, which opens to the
// two cities. Choosing the other one loads it, which ends a run under way;
// the choice is kept as the player's last city. `show(allowed)` as for the
// count: while the HUD is up and play is not paused.
const caret = '<svg viewBox="0 0 11 8" aria-hidden="true"><path d="M0 0h11L5.5 8z"/></svg>'
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2.6 12.6 2.3-2.2 4.6 4.5L19.4 4l2.2 2.3L9.6 19.8z"/></svg>'

export function citySwitch({current = mapName, choose = chooseMap} = {}) {
  const here = cities.find(c=>c.name === current) ?? cities[0]
  const root = document.createElement('nav')
  root.className = 'ink-city'
  root.setAttribute('aria-label','City')
  root.innerHTML = `<button type="button" class="toggle" aria-haspopup="menu" aria-expanded="false">`+
    `<span class="chip"><span class="name"></span>${caret}</span></button>`+
    `<div class="menu" role="menu" hidden>${cities.map(c=>
      `<button type="button" role="menuitemradio" data-city="${c.name}" aria-checked="${c === here}"><span></span>${tick}</button>`).join('')}</div>`
  root.querySelector('.name').textContent = here.label
  for (const c of cities) root.querySelector(`[data-city="${c.name}"] span`).textContent = c.label
  root.querySelector('.toggle').setAttribute('aria-label','City: '+here.label+', change city')
  const toggle = root.querySelector('.toggle'), menu = root.querySelector('.menu')
  let visible = false
  document.body.append(root)

  function open(on, focus) {
    menu.hidden = !on
    root.classList.toggle('open',on)
    toggle.setAttribute('aria-expanded',String(on))
    if (on && focus) menu.querySelector('[aria-checked="true"]').focus()
    // The focus leaves, so Space jumps again.
    if (!on && root.contains(document.activeElement)) document.activeElement.blur()
  }
  toggle.addEventListener('click',e=>{
    e.preventDefault()
    open(menu.hidden,e.detail === 0)
    if (e.detail) toggle.blur()
  })
  menu.addEventListener('click',e=>{
    const pick = e.target.closest('[data-city]')
    if (!pick) return
    e.preventDefault()
    open(false)
    if (pick.dataset.city !== here.name) choose(pick.dataset.city)
  })
  // Escape closes the list and does not pause.
  root.addEventListener('keydown',e=>{
    if (e.key !== 'Escape' || menu.hidden) return
    e.preventDefault()
    open(false)
  })
  // A tap or click anywhere else closes it.
  addEventListener('pointerdown',e=>{ if (!menu.hidden && !root.contains(e.target)) open(false) },{capture:true})

  function show(allowed) {
    const on = !!allowed
    if (on === visible) return
    root.classList.toggle('on',visible = on)
    if (!on) open(false)
  }
  return {show, open, node:root, get city() { return here.name }, end() { root.remove() }}
}
