import './controls.css'
import { icon, ring } from './ink.js'
import { form } from '../signup.js'
import { markup as menuCard, key, SETTINGS, spoken, offered } from './menu.js'

const touch = (role, label) => `
  <button data-hold="${role}" type="button" aria-label="${label}">
    ${ring}${icon(role)}
  </button>`

function markup(options) {
  return `
    <div class="play">
      <div class="cue">
        <div class="keys">
          <span>${key('WASD')} Move</span>
          <span>${key('Shift')} Sprint</span>
          <span>${key('E')} Hold to swing</span>
          <span>${key('Space')} Jump</span>
          <span>${key('Q')} Dive</span>
          <span class="roomy">${key('F')} Face checkpoint</span>
          <span class="menu-key">${key('Esc')} Menu</span>
        </div>
        <div class="gamepad">
          <span>${key('A')} Jump</span>
          <span>${key('RT')} Hold to swing</span>
          <span class="menu-key">${key('Menu')} <i>for</i> Restart</span>
        </div>
      </div>
      <div class="pad">
        <div class="stick" aria-hidden="true">${ring}<i></i></div>
        ${touch('jump','Jump')}${touch('dive','Dive')}${touch('grip','Hold and drag to swing')}
      </div>
      <button class="pause" type="button" data-do="togglePause" aria-label="Pause"
              aria-keyshortcuts="P Escape" aria-haspopup="dialog">${ring}${icon('pause')}</button>
      <output></output>
    </div>
    <dialog class="card" aria-labelledby="pause-title">
      <article>${menuCard(options)}
      </article>
      <article class="race" tabindex="-1" hidden></article>
      <article class="panel" tabindex="-1" hidden></article>
    </dialog>`
}

export function overlay(on, state, invoke, canPulse=false) {
  const root = document.createElement('div')
  root.className = 'ink-controls'
  // What the settings show: the game's state, and whether the page is
  // fullscreen. What this device can do decides which are offered at all.
  const fullActive = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
  const looks = () => ({...state, fullscreen:fullActive()})
  // `rumble`: whether the gamepad in use can rumble, asked of the pad (controls.js).
  let rumbles = () => false
  const device = {pulse:canPulse, fullscreen:!!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    get rumble(){ return !!rumbles() }}
  const initial = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'
  root.innerHTML = markup({signup:__SIGNUP__, state:looks(), device, mode:initial})
  const get = query => root.querySelector(query)
  const menu = get('dialog'), pad = get('.pad'), cue = get('.cue')
  const output = get('output'), base = get('.stick'), knob = get('.stick i')
  const swing = get('[data-hold="grip"] svg:last-child')
  const settings = get('.settings'), full = get('.settings [data-do="fullscreen"]')
  const switches = SETTINGS.map(entry=>[entry,get('.settings [data-do="'+entry.do+'"]')])
  // While paused, the strip again at the foot of the screen for a keyboard
  // or a gamepad, less the keys the card shows itself (controls.css).
  const held = cue.cloneNode(true)
  held.classList.add('held')
  held.setAttribute('aria-hidden','true')
  menu.append(held)
  let mode = initial
  let lastSound = state.sound, hidden = state.hide, fade, summit = false, shown = false
  const notice = () => {
    output.textContent = state.boundary ? 'City limit · Turn back' : ''
  }
  root.classList.add(mode)
  document.body.append(root)

  // Each switch shows its state: the word under its name, its mark, and
  // for one that is on or off, its pressed state (menu.js).
  function paint() {
    const now = looks()
    for (const [entry,button] of switches) {
      const look = entry.show(now)
      if ('on' in look) button.setAttribute('aria-pressed',String(look.on))
      button.setAttribute('aria-label',spoken(entry,look))
      const word = button.querySelector('b')
      if (word.textContent !== look.value) word.textContent = look.value
      if (button.dataset.icon !== look.icon) {
        button.querySelector('svg').outerHTML = icon(look.icon)
        button.dataset.icon = look.icon
      }
    }
  }
  const showFull = paint
  const actions = get('.actions'), leaders = get('.actions [data-do="board"]')
  const pauseCard = get('article'), raceCard = get('article.race')
  // A panel the game offers from the menu, such as the character: offer({
  // label, swatch(), open(panel, back)}) puts its button beside Restart and
  // the Leaderboard, with a round swatch of the CSS background swatch() gives; a tap
  // empties the panel and calls open(panel, back), and the panel takes the
  // menu's place until back() is called. offer(null) takes it away. The
  // results card can open it too, with openPanel('race'), and Back returns there.
  const entry = get('.actions .entry'), panel = get('article.panel')
  let extra = null, origin = 'menu'
  function swatch() {
    if (extra) entry.querySelector('.swatch').style.background = extra.swatch?.() || ''
  }
  function offer(item) {
    extra = item || null
    entry.hidden = !extra
    if (extra) {
      entry.querySelector('span').textContent = extra.label
      swatch()
    }
    arrange()
  }
  function openPanel(from = 'menu') {
    if (!extra) return
    origin = from
    panel.replaceChildren()
    view('panel')
    extra.open(panel, back)
    if (!panel.contains(document.activeElement)) panel.focus({preventScroll:true})
  }
  // Back from the panel to the menu, with the focus on its button. Escape,
  // B and a click outside the card come here first. Says whether it went back.
  function back() {
    if (panel.hidden || !menu.open) return false
    if (origin === 'race') view('race')
    else view('menu',entry)
    swatch()
    return true
  }
  // Get Updates, under the options, in a build that has it. Once the
  // address is on the list it says so instead.
  const signup = __SIGNUP__ ? form('menu') : null
  if (signup) get('.news').append(signup.node)
  let raceKeys = null
  // The Leaderboard stands beside Restart when there is one. A setting
  // shows only to the players it is for (a touch screen's own while touch
  // is in use) and where the device can do it. They share one row, or two
  // when there are too many for one: the count sets the columns (controls.css).
  function arrange() {
    leaders.hidden = !state.board
    actions.dataset.n = [...actions.children].filter(b=>!b.hidden).length
    for (const [entry,button] of switches) button.hidden = !offered(entry,mode,device)
    const shown = switches.filter(([,button])=>!button.hidden).length
    settings.dataset.n = shown
    settings.style.setProperty('--n',shown)
  }
  arrange()
  // The dialog shows the pause card, the race's results and leaderboard,
  // or the offered panel. Back on the card, the focus goes to `to`.
  function view(name, to=leaders) {
    menu.classList.toggle('card', name === 'menu')
    raceCard.hidden = name !== 'race'
    panel.hidden = name !== 'panel'
    pauseCard.hidden = name !== 'menu'
    if (name === 'menu' && menu.open) to.focus()
  }
  on(document,'fullscreenchange',showFull)
  on(document,'webkitfullscreenchange',showFull)
  showFull()

  async function fullscreen() {
    if (full.hidden) return
    const doc = document, page = doc.documentElement
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)
      } else {
        await (page.requestFullscreen || page.webkitRequestFullscreen).call(page)
      }
    } catch { showFull() }
  }
  on(root,'click',e=>{
    if (e.target === menu) invoke('togglePause')
    else {
      if (e.target.closest('.actions .entry')) return openPanel()
      const action = e.target.closest('[data-do]')?.dataset.do
      if (action) invoke(action,e)
    }
  })
  on(menu,'cancel',e=>{
    e.preventDefault()
    invoke('togglePause',e)
  })
  function update() {
    get('.play').hidden = state.hide || state.paused
    if (summit !== state.summit) {
      summit = state.summit
      if (summit && !shown && !state.hide && !state.paused) {
        cue.hidden = false
        cue.classList.remove('done')
        shown = true
      }
    }
    if (state.hide || state.paused) cue.hidden = true
    else if (hidden) {
      cue.hidden = false
      cue.classList.remove('done')
    }
    hidden = state.hide
    if (menu.open !== state.paused) {
      if (state.paused) {
        arrange()
        swatch()
        menu.showModal()
      }
      else {
        menu.close()
        if (root.contains(document.activeElement)) document.activeElement.blur()
        view('menu')
      }
    }
    if (leaders.hidden === state.board) arrange()
    if (state.paused) signup?.paint()
    const {sound} = state
    paint()
    if (fade && (state.boundary || state.paused || state.hide)) {
      clearTimeout(fade)
      fade = null
    }
    if (!fade) notice()
    if (lastSound !== sound) {
      lastSound = sound
      if (!state.paused && !state.hide && !state.boundary) {
        cue.hidden = true
        output.textContent = lastSound?'Sound on':'Sound off'
        clearTimeout(fade)
        fade = setTimeout(()=>{ fade=null; notice() },1300)
      }
    }
  }
  function activity(device) {
    if (mode !== device) {
      if (mode === 'touch' && pad.querySelector('.down,.moving')) return
      root.classList.replace(mode,device)
      mode = device
      arrange()
      if (mode === 'controller' && !state.paused && !state.hide) {
        cue.hidden = false
        cue.classList.remove('done')
      }
    }
    if (mode !== 'controller') cue.classList.add('done')
  }
  function unplug() {
    if (mode === 'controller') activity(initial)
  }
  function navigate(step) {
    if (!raceCard.hidden) return raceKeys?.(step)
    // The buttons on show, in reading order, on the card or the offered
    // panel: none that is hidden or meant for another kind of player.
    const card = panel.hidden ? pauseCard : panel
    const buttons = [...card.querySelectorAll('button')].filter(b=>b.getClientRects().length)
    if (!buttons.length) return
    const i = Math.max(0,buttons.indexOf(document.activeElement))
    if (!step) return buttons[i].click()
    if (Math.abs(step) === 1) {
      buttons[(i+step+buttons.length)%buttons.length].focus()
      return
    }
    // Up and down: the nearest row of buttons that way, and in it the one
    // nearest across. Past the last row, round to the first. Rows are read
    // from where the buttons sit, so a card in two columns works too.
    const centre = b => {
      const r = b.getBoundingClientRect()
      return {b, x:r.left+r.width/2, y:r.top+r.height/2}
    }
    const here = centre(buttons[i]), sign = Math.sign(step)
    const others = buttons.filter(b=>b !== buttons[i]).map(centre)
    if (!others.length) return
    const ahead = others.filter(o=>(o.y-here.y)*sign > 8)
    const pool = ahead.length ? ahead : others
    const ys = pool.map(o=>o.y)
    const line = sign > 0 ? Math.min(...ys) : Math.max(...ys)
    const row = pool.filter(o=>Math.abs(o.y-line) <= 12)
    row.sort((m,n)=>Math.abs(m.x-here.x)-Math.abs(n.x-here.x))
    row[0].b.focus()
  }
  function stick(x,y,dx,dy,run) {
    if (x === undefined) {
      base.classList.remove('moving','run')
      base.style.transform = knob.style.transform = ''
      return
    }
    base.classList.add('moving')
    base.classList.toggle('run',run)
    base.style.transform = 'translate('+x+'px,'+y+'px)'
    knob.style.transform = 'translate('+dx+'px,'+dy+'px)'
  }
  function aim(x,y) {
    swing.style.transform = 'translate('+x*16+'px,'+y*16+'px)'
  }
  function press(role, pressed) {
    get('[data-hold="'+role+'"]').classList.toggle('down',pressed)
  }
  function dispose() {
    clearTimeout(fade)
    if (menu.open) menu.close()
    root.remove()
  }
  update()
  return {pad, update, fullscreen, activity, stick, aim, press, navigate, unplug, dispose, view, offer, openPanel, back,
    raceCard, set raceKeys(fn){raceKeys=fn}, set rumbles(fn){rumbles=fn; arrange()},
    get device(){return mode==='controller'?'gamepad':mode==='touch'?'touch':'keyboard'}}
}
