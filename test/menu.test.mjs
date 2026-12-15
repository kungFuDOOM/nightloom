// The pause menu's card: Restart and the Leaderboard side by side, with a
// place for a panel the game may offer, the settings from one list as
// round switches, and no list of controls.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { markup, SETTINGS, setting, offered } from '../src/game/input/menu.js'

const css = readFileSync(new URL('../src/game/input/controls.css',import.meta.url),'utf8')
const everything = {pulse:true, fullscreen:true}
const html = markup({signup:true, state:{sound:true, night:false, quality:'auto', assist:true, haptics:true}, device:everything, mode:'touch'})
// The buttons in the order they come, which is the order focus takes.
const order = text => [...text.matchAll(/<button\b([^>]*)>/g)].map(([,attrs])=>
  attrs.match(/data-do="([^"]+)"/)?.[1] || attrs.match(/class="([^"]+)"/)?.[1])
const between = (text, from, to) => text.slice(text.indexOf(from), text.indexOf(to, text.indexOf(from)))

test('the card reads: Resume, the actions, the settings, then Get Updates',()=>{
  assert.deepEqual(order(html),['resume','reset','board','entry',...SETTINGS.map(s=>s.do)])
  const at = needle => html.indexOf(needle)
  assert(at('<header>') < at('class="actions"'))
  assert(at('class="actions"') < at('class="settings"'))
  assert(at('class="settings"') < at('class="news"'))
  assert(at('class="news"') < at('class="credit"'))
  // Restart and the Leaderboard are alike, with their keys.
  const actions = between(html,'class="actions"','class="settings"')
  assert.match(actions,/data-do="reset"[^>]*aria-keyshortcuts="R"[\s\S]*<span>Restart<\/span><kbd>R<\/kbd>/)
  assert.match(actions,/data-do="board"[^>]*aria-keyshortcuts="Tab"[\s\S]*<span>Leaderboard<\/span><kbd>Tab<\/kbd>/)
  // Without SIGNUP=on there is no room for the form.
  assert(!markup({signup:false}).includes('class="news"'))
})

test('each setting is a labelled switch that shows its state',()=>{
  for (const entry of SETTINGS) {
    for (const state of [{sound:true, night:true, quality:'high', assist:true, haptics:true, fullscreen:true},
      {sound:false, night:false, quality:'low', assist:false, haptics:false, fullscreen:false}]) {
      const button = setting(entry,state,everything)
      const look = entry.show(state)
      assert.match(button,new RegExp('^<button data-do="'+entry.do+'" type="button"'),entry.do)
      assert.match(button,/aria-label="[^"]+"/,entry.do+' has no label')
      assert.match(button,new RegExp('<span>'+entry.name+'</span><b>'+look.value+'</b>'),entry.do)
      assert(look.icon && button.includes('<svg'),entry.do+' has no mark')
      if ('on' in look) assert(button.includes('aria-pressed="'+look.on+'"'),entry.do)
      // A switch says On or Off, and a choice what it is set to.
      if (!entry.choice) assert.equal(look.value,look.on?'On':'Off',entry.do)
    }
  }
  const pick = name => SETTINGS.find(s=>s.do === name)
  assert.equal(pick('toggleNight').show({night:true}).value,'Dusk')
  assert.equal(pick('toggleNight').show({night:false}).value,'Sunset')
  assert.deepEqual(['auto','high','low'].map(quality=>pick('quality').show({quality}).value),['Auto','High','Low'])
  assert(!('on' in pick('quality').show({quality:'auto'})),'Graphics is a choice, not a switch')
  assert.match(setting(pick('quality'),{quality:'low'}),/aria-label="Graphics: Low"/)
  assert.match(setting(pick('toggleAssist'),{assist:true}),/aria-label="Camera assist" aria-pressed|aria-pressed="true" aria-label="Camera assist"/)
})

test('a setting is one entry in the list',()=>{
  const entry = {do:'toggleTest', name:'Test', show:s=>s.test?{on:true,value:'On',icon:'sound'}:{on:false,value:'Off',icon:'muted'}}
  SETTINGS.push(entry)
  try {
    const card = markup({state:{test:true}})
    assert.match(between(card,'class="settings"','class="credit"'),/<button data-do="toggleTest" type="button" class="switch" aria-pressed="true" aria-label="Test">/)
    // Shown to one kind of player: one more field.
    entry.only = ['controller']
    assert.match(markup({state:{}, mode:'keys'}),/data-do="toggleTest"[^>]* hidden>/)
    assert.doesNotMatch(markup({state:{}, mode:'controller'}),/data-do="toggleTest"[^>]* hidden>/)
  } finally { SETTINGS.pop() }
})

test('each setting shows only to the players it is for, where the device can do it',()=>{
  const pick = name => SETTINGS.find(s=>s.do === name)
  const assist = pick('toggleAssist'), vibrate = pick('toggleHaptics'), full = pick('fullscreen')
  // The camera assist is for touch alone.
  assert.deepEqual(['touch','keys','controller'].map(mode=>offered(assist,mode,everything)),[true,false,false])
  // Vibration: on a phone that can vibrate, or with a pad that can rumble; never for the keyboard.
  assert.equal(offered(vibrate,'touch',{pulse:true}),true)
  assert.equal(offered(vibrate,'touch',{pulse:false, rumble:true}),false,'A phone without navigator.vibrate')
  assert.equal(offered(vibrate,'controller',{rumble:true}),true)
  assert.equal(offered(vibrate,'controller',{pulse:true, rumble:false}),false,'A pad that cannot rumble')
  assert.equal(offered(vibrate,'keys',{pulse:true, rumble:true}),false)
  // Fullscreen for the keyboard and a gamepad where the browser has it;
  // never on a touch screen, which needs none.
  for (const mode of ['keys','controller']) {
    assert.equal(offered(full,mode,{fullscreen:true}),true)
    assert.equal(offered(full,mode,{fullscreen:false}),false)
  }
  assert.equal(offered(full,'touch',{fullscreen:true}),false)
  // One Sound switch for the effects and the music.
  assert.deepEqual(SETTINGS.filter(s=>/sound|music|effects/i.test(s.do)).map(s=>s.do),['toggleSound'])
  // What each player is offered with everything the device can do.
  const shown = (mode, device) => SETTINGS.filter(s=>offered(s,mode,device)).map(s=>s.name)
  assert.deepEqual(shown('touch',everything),['Sound','Sky','Graphics','Assist','Vibrate'])
  assert.deepEqual(shown('touch',{pulse:false, fullscreen:true}),['Sound','Sky','Graphics','Assist'])
  assert.deepEqual(shown('keys',{...everything, rumble:true}),['Sound','Sky','Graphics','Fullscreen'])
  assert.deepEqual(shown('controller',{...everything, rumble:true}),['Sound','Sky','Graphics','Vibrate','Fullscreen'])
  assert.deepEqual(shown('controller',{...everything, rumble:false}),['Sound','Sky','Graphics','Fullscreen'])
  // The card starts as the first player sees it.
  const hidden = (card, name) => new RegExp('data-do="'+name+'"[^>]* hidden>').test(card)
  const keys = markup({state:{}, device:everything, mode:'keys'})
  assert(hidden(keys,'toggleAssist') && hidden(keys,'toggleHaptics') && !hidden(keys,'fullscreen'))
  const thumbs = markup({state:{}, device:everything, mode:'touch'})
  assert(!hidden(thumbs,'toggleAssist') && !hidden(thumbs,'toggleHaptics') && hidden(thumbs,'fullscreen'))
  const iphone = markup({state:{}, device:{pulse:false, fullscreen:false}, mode:'touch'})
  assert(!hidden(iphone,'toggleAssist') && hidden(iphone,'toggleHaptics') && hidden(iphone,'fullscreen'))
})

test('a panel the game offers has one place, hidden until offered',()=>{
  // The third action: its name and swatch come from the game (overlay.js offer).
  const actions = between(html,'class="actions"','class="settings"')
  assert.match(actions,/<button class="entry" type="button" hidden><i class="swatch"><\/i><span><\/span><\/button>/)
  // Three actions stack the mark over the word, so all three fit a narrow phone.
  assert.match(css,/\.actions\[data-n="3"\] button \{flex-direction:column/)
})

test('the settings are round: a disc as wide as it is tall, at least 44 pixels',()=>{
  const disc = css.match(/\.ink-controls \.settings svg \{([^}]+)\}/)[1]
  const size = name => Number(disc.match(new RegExp('(?:^|;|\\s)'+name+':(\\d+)px'))?.[1])
  assert.equal(size('width'),size('height'))
  assert(size('width') >= 44)
  assert.match(disc,/border-radius:50%/)
  // Nothing narrower or shorter overrides it at any size.
  assert.equal([...css.matchAll(/\.settings[^{]*svg \{[^}]*(?:width|height):/g)].length,1)
})

test('the menu lists no controls: they are on the strip at the start',()=>{
  for (const gone of ['class="guide"','class="more"','More controls','<dl','Move into walls'])
    assert(!html.includes(gone),gone)
  assert.doesNotMatch(css,/\.ink-controls \.(guide|extra|more)\b/)
})

test('the credit ends the card: the author, and the game\'s source beside it',()=>{
  const line = html.slice(html.indexOf('class="credit"'))
  const links = [...line.matchAll(/<a ([^>]*)>([^<]+)<\/a>/g)].map(([,attrs,text])=>[attrs.match(/href="([^"]+)"/)[1],text,attrs])
  assert.deepEqual(links.map(([href,text])=>[href,text]),
    [['https://x.com/earthtojake','Made by @earthtojake'],['https://github.com/earthtojake/swingverse','Code on GitHub']])
  // Each opens apart from the game, without a hold on it.
  for (const [,,attrs] of links) assert.match(attrs,/target="_blank" rel="noopener"/)
  // The mark between them is not read out.
  assert.match(line,/<span class="dot" aria-hidden="true">·<\/span>/)
  // One line that wraps whole, and a finger's reach above and below each link.
  assert.match(css,/\.ink-controls \.credit \{[^}]*display:flex;flex-wrap:wrap/)
  assert.match(css,/\.ink-controls \.credit a \{[^}]*margin:-8px 0;padding:12px 8px/)
})
