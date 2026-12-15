// The Character panel: offered to the pause menu (overlay.js offer), it
// takes the menu's place when its entry is chosen (or from the results card
// when a run opens an outfit), until Back. Person: one portrait a person, named. Outfit: one swatch a set, its jacket with its lining, named; a
// locked set shows its lock and what it asks for. Rope color: one swatch
// a color. Choosing applies at once, on the figure behind the card, which
// stays in view.
import './outfits.css'
import { css } from '../../player/wardrobe.js'

const glyph = path => '<svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>'
const arrow = glyph('<path d="M10.4 4.3 12.6 6 8.3 10.6l12.6-.5.1 3.4-12.8.3 4.6 4.3-2 2.1L2.7 12z"/>')
const lock = '<svg class="lock" aria-hidden="true" viewBox="0 0 24 24">'+
  '<path d="M5.6 10.6 18.7 10l.5 11.4-13.5.6z"/><path class="line" d="M8.7 10.4C8.3 5 10 3.2 12.2 3.1s4 1.5 3.8 7"/></svg>'
// Swatches a row, for the arrow keys and the D-pad.
export const COLUMNS = 3

// One button a set: its name and, for a locked set, what it asks, both on
// the swatch and for screen readers. Locked sets stay focusable, to say so.
export function markup(list, worn) {
  return list.map(({set,open,ask})=>{
    const label = set.name+(open ? '' : ', locked: '+ask)
    return `<button type="button" class="swatch" data-outfit="${set.id}" aria-pressed="${set.id === worn}"`+
      `${open ? '' : ' aria-disabled="true"'} aria-label="${label}" title="${label}"`+
      ` style="--main:${css(set.jacket)};--accent:${css(set.lining)}">`+
      `<i>${open ? '' : lock}</i><b>${set.name}</b>${open ? '' : `<small>${ask}</small>`}</button>`
  }).join('')
}

// The people: one button each, their portrait over their name, the one
// playing pressed. The portraits load once the panel is on show.
export function personMarkup(list, playing) {
  return list.map(p=>`<button type="button" class="swatch person" data-person="${p.id}" aria-pressed="${p.id === playing}"`+
    ` aria-label="${p.name}" title="${p.name}"><i><img src="${p.picture}" alt="" width="56" height="56" loading="lazy" decoding="async"></i><b>${p.name}</b></button>`).join('')
}

// The rope colors: one button each, named, the one in use pressed.
export function webMarkup(list, used) {
  return list.map(r=>`<button type="button" class="swatch web" data-web="${r.id}" aria-pressed="${r.id === used}"`+
    ` aria-label="${r.name}" title="${r.name}" style="--main:${r.swatch}"><i></i><b>${r.name}</b></button>`).join('')
}

// Where a step goes from swatch `at` of `count`: +-1 along the swatches,
// wrapping, +-COLUMNS up or down a column. Up from the top row is -1, the
// Back button; down from the bottom row stays put.
export function step(count, at, move) {
  if (Math.abs(move) === 1) return (at+move+count)%count
  const to = at+move
  if (to < 0) return -1
  return to < count ? to : at
}

// `wardrobe` lists the people (`people`), gives the one playing (`person`)
// and changes them by id (`cast`, which answers once they have arrived);
// it lists the sets ({set,open,ask}), gives the set worn and
// chooses one by id, answering {set} or {set,locked}; it lists the rope
// colors ({id,name,swatch}), gives the one in use (`web`) and changes it
// by id (`dye`). The panel fills the menu's own panel when opened, and
// the menu's `back` returns from it.
export function outfitPanel({wardrobe}) {
  const node = document.createElement('div')
  node.className = 'outfits'
  node.setAttribute('role','group')
  node.setAttribute('aria-labelledby','outfit-title')
  node.innerHTML = '<header><h2 id="outfit-title">Character</h2>'+
    `<button type="button" class="back">${arrow}<span>Back</span></button></header>`+
    '<h3 id="person-head">Person</h3>'+
    '<div class="people" role="group" aria-labelledby="person-head"></div>'+
    '<h3 id="outfit-head">Outfit</h3>'+
    '<div class="wardrobe" role="group" aria-labelledby="outfit-head"></div>'+
    '<div class="outfit-say" role="status"></div>'+
    '<h3 id="rope-head">Rope color</h3>'+
    '<div class="webs" role="group" aria-labelledby="rope-head"></div>'
  const grid = node.querySelector('.wardrobe'), say = node.querySelector('.outfit-say')
  const lines = node.querySelector('.webs'), cast = node.querySelector('.people')
  lines.innerHTML = webMarkup(wardrobe.webs,wardrobe.web.id)
  cast.innerHTML = personMarkup(wardrobe.people,wardrobe.person.id)
  const backButton = node.querySelector('.back')
  let drawn = '', back = () => {}

  function tell(text, locked=false) {
    say.textContent = text
    say.classList.toggle('locked',locked)
  }
  // Draw the swatches again only when what is open has changed.
  function paint() {
    const worn = wardrobe.worn.id
    const key = wardrobe.list.map(o=>o.set.id+(o.open ? '' : '-')).join()
    if (key !== drawn) {
      drawn = key
      const focused = document.activeElement?.dataset?.outfit
      grid.innerHTML = markup(wardrobe.list,worn)
      if (focused) grid.querySelector(`[data-outfit="${focused}"]`)?.focus()
    }
    for (const b of grid.children) b.setAttribute('aria-pressed',String(b.dataset.outfit === worn))
    for (const b of lines.children) b.setAttribute('aria-pressed',String(b.dataset.web === wardrobe.web.id))
    for (const b of cast.children) b.setAttribute('aria-pressed',String(b.dataset.person === wardrobe.person.id))
  }
  const swatches = () => [...grid.children]
  const worn = () => grid.querySelector('[aria-pressed="true"]')

  function choose(button) {
    const {set,locked} = wardrobe.choose(button.dataset.outfit)
    paint()
    const name = button.querySelector('b').textContent
    if (locked) tell(name+' · '+locked,true)
    else tell('Wearing '+set.name)
  }
  // Someone new may take a moment to arrive; the last one chosen wins.
  let asked = null
  async function call(id) {
    const name = wardrobe.people.find(p=>p.id === id)?.name
    asked = id
    if (id !== wardrobe.person.id) tell(name+' is on the way')
    const who = await wardrobe.cast(id)
    if (asked !== id) return
    paint()
    tell(who.id === id ? 'Playing '+who.name : name+' could not load')
  }
  node.addEventListener('click',e=>{
    if (e.target.closest('.back')) return back()
    const person = e.target.closest('[data-person]')
    if (person) return call(person.dataset.person)
    const line = e.target.closest('[data-web]')
    if (line) {
      wardrobe.dye(line.dataset.web)
      paint()
      return tell('Rope color: '+wardrobe.web.name)
    }
    const button = e.target.closest('.swatch')
    if (button) choose(button)
  })
  // The arrows move through the outfits, then down to the rope colors (a
  // row of their own) and up again to Back.
  function move(by) {
    // Swatches a row as laid out: all six on one row on a short screen.
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length || COLUMNS
    if (Math.abs(by) === COLUMNS) by = Math.sign(by)*columns
    const all = swatches(), webs = [...lines.children], people = [...cast.children], at = document.activeElement
    if (at === backButton || !node.contains(at)) {
      if (by > 0) (cast.querySelector('[aria-pressed="true"]') || people[0]).focus()
      return
    }
    if (people.includes(at)) {
      const i = people.indexOf(at)
      if (Math.abs(by) === 1) return people[(i+by+people.length)%people.length].focus()
      if (by < 0) return backButton.focus()
      return (all[Math.min(all.length-1,Math.round(i*(columns-1)/Math.max(1,people.length-1)))] || all[0]).focus()
    }
    if (webs.includes(at)) {
      const i = webs.indexOf(at)
      if (Math.abs(by) === 1) return webs[(i+by+webs.length)%webs.length].focus()
      if (by < 0) (all[Math.min(all.length-1,all.length-columns+Math.round(i*(columns-1)/(webs.length-1)))] || all[0]).focus()
      return
    }
    const i = all.indexOf(at)
    if (by === columns && i+columns >= all.length) {
      const column = i%columns
      return webs[Math.round(column*(webs.length-1)/(columns-1))].focus()
    }
    const to = step(all.length,i,by)
    ;(to < 0 ? people[Math.round((i%columns)*(people.length-1)/(columns-1))] || backButton : all[to]).focus()
  }
  const arrows = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-COLUMNS, ArrowDown:COLUMNS}
  node.addEventListener('keydown',e=>{
    const by = arrows[e.key]
    if (!by) return
    e.preventDefault()
    e.stopPropagation()
    move(by)
  })

  // Into the menu's panel, on the person playing.
  function open(panel, done) {
    back = done
    panel.append(node)
    paint()
    tell('')
    ;(cast.querySelector('[aria-pressed="true"]') || worn() || backButton).focus({preventScroll:true})
  }
  return {node, open, paint,
    // For the menu's entry: its words, and the portrait of the person playing.
    label:'Character',
    swatch() {
      return `center/cover url("${wardrobe.person.picture}")`
    }}
}
