// The pause menu's card, top to bottom: the heading and Resume, the things
// to do (Restart, the Leaderboard, and a third that opens a panel of its
// own when the game offers one), the settings as a row of round switches,
// and Get Updates with the author's line. The controls are shown on the
// screen at the start, not here. Plain markup, kept apart from the page so
// it can be read and tested.
import { icon, credit } from './ink.js'

export const key = text => '<kbd>'+text+'</kbd>'
const button = (action, label, glyph, code='') => `
  <button data-do="${action}" type="button"${code ? ` aria-keyshortcuts="${code === 'Esc'?'Escape':code}"` : ''}>
    ${icon(glyph)}<span>${label}</span>${code ? key(code) : ''}
  </button>`

// A switch that is on or off: lit when on, faded and struck through when off.
const onOff = (field, on, off) => s => s[field] ? {on:true, value:'On', icon:on} : {on:false, value:'Off', icon:off}
const title = word => word[0].toUpperCase()+word.slice(1)

// The settings, in order. Adding one is one entry here: `do` is the action
// a tap invokes, `name` the short word on it and `label` its full name for
// a screen reader when the word is not enough. `show(state)` gives its
// look: `value`, the word under the name; `icon`, a mark from ink.js; and
// `on`, true or false for a switch (its aria-pressed), left out for a
// choice such as the graphics, which is never "off". `choice:true` keeps a
// two-way choice lit both ways. `only` lists the players it is shown to
// ('touch', 'keys', 'controller'; all when left out), and `able(device, mode)`
// false leaves it out where the device cannot do it.
export const SETTINGS = [
  {do:'toggleSound', name:'Sound', show:onOff('sound','sound','muted')},
  {do:'toggleNight', name:'Sky', choice:true,
    show:s=>({on:!!s.night, value:s.night?'Dusk':'Sunset', icon:s.night?'moon':'sun'})},
  {do:'quality', name:'Graphics', choice:true, show:s=>({value:title(s.quality||'auto'), icon:'gauge'})},
  {do:'toggleAssist', name:'Assist', label:'Camera assist', only:['touch'], show:onOff('assist','auto','manual')},
  // One switch for the phone's pulse and the gamepad's rumble: shown where
  // the phone can vibrate (navigator.vibrate, which an iPhone lacks) or the
  // pad in use can rumble.
  {do:'toggleHaptics', name:'Vibrate', label:'Vibration', only:['touch','controller'],
    able:(device,mode)=>mode === 'touch' ? device.pulse : device.rumble, show:onOff('haptics','pulse','still')},
  // Fullscreen for a keyboard or a gamepad, where the browser offers it; a
  // phone's own screen needs none.
  {do:'fullscreen', name:'Fullscreen', only:['keys','controller'], able:device=>device.fullscreen,
    show:onOff('fullscreen','full','full')}
]

// What a screen reader hears: the name, and for a choice its value too.
// A switch says on or off by its pressed state.
export const spoken = (entry, look) => (entry.label||entry.name)+('on' in look && !entry.choice ? '' : ': '+look.value)

// Whether a setting is offered to this kind of player on this device.
export const offered = (entry, mode, device={}) =>
  (!entry.only || entry.only.includes(mode)) && (!entry.able || !!entry.able(device,mode))

export function setting(entry, state, device={}, mode='keys') {
  const look = entry.show(state)
  const kind = entry.choice ? 'choice' : 'switch'
  const hidden = offered(entry,mode,device) ? '' : ' hidden'
  const pressed = 'on' in look ? ` aria-pressed="${look.on}"` : ''
  return `<button data-do="${entry.do}" type="button" class="${kind}"${pressed} aria-label="${spoken(entry,look)}"${hidden}>`+
    `${icon(look.icon)}<span>${entry.name}</span><b>${look.value}</b></button>`
}

// `signup` leaves room for Get Updates; `device` says what this device can
// do ({pulse, fullscreen}), `mode` which kind of player starts ('touch',
// 'keys' or 'controller'), and `state` sets the switches as they start.
export function markup({signup=false, state={}, device={}, mode='keys'}={}) {
  return `
        <header>
          <h2 id="pause-title">Paused</h2>
          ${button('resume','Resume','play','Esc')}
        </header>
        <div class="actions">
          ${button('reset','Restart','reset','R')}
          ${button('board','Leaderboard','trophy','Tab')}
          <button class="entry" type="button" hidden><i class="swatch"></i><span></span></button>
        </div>
        <div class="settings" role="group" aria-label="Settings">
          ${SETTINGS.map(entry=>setting(entry,state,device,mode)).join('\n          ')}
        </div>
        ${signup ? '<div class="news"></div>' : ''}
        ${credit}`
}
