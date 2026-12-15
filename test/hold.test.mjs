// A thumb held on the game: no text selection, callout, loupe, menu or
// tap highlight, while fields still take text and links still open.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pointers, KEEPS } from '../src/game/input/pointers.js'

const css = readFileSync(new URL('../src/screen.css',import.meta.url),'utf8')
const rule = selector => {
  const found = css.match(new RegExp('(?:^|[}/])\\s*'+selector.replace(/[[\]()"*]/g,'\\$&')+'\\s*\\{([^}]*)\\}'))
  assert(found,'No rule for '+selector)
  return Object.fromEntries(found[1].split(';').map(d=>d.split(':').map(s=>s.trim())).filter(([k])=>k))
}

test('the page selects nothing and shows no callout or tap highlight',()=>{
  const page = rule('html,dialog')
  assert.equal(page['-webkit-user-select'],'none')
  assert.equal(page['user-select'],'none')
  assert.equal(page['-webkit-touch-callout'],'none')
  assert.equal(page['-webkit-tap-highlight-color'],'transparent')
  assert.equal(page['touch-action'],'manipulation')
  assert.equal(rule('a,img,svg')['-webkit-user-drag'],'none')
})

test('fields and editable text still take text',()=>{
  const fields = rule(KEEPS)
  assert.equal(fields['-webkit-user-select'],'text')
  assert.equal(fields['user-select'],'text')
  assert.equal(fields['-webkit-touch-callout'],'default')
})

// A stand-in element: `kind` is the one selector it matches.
const node = (kind, parentElement=null) => ({nodeType:1, kind, parentElement,
  closest(selectors) { return selectors.split(',').includes(kind) ? this : parentElement?.closest(selectors) ?? null },
  classList:{add(){},remove(){}}})

test('a long press is cancelled on the game, and left to fields and links',()=>{
  const listeners = []
  const on = (target,type,fn,options) => listeners.push({target,type,fn,options})
  const page = {}, view = {}
  const canvas = node('canvas'), pad = node('div')
  const holds = ['grip','jump','dive'].map(role=>({...node('button',pad), dataset:{hold:role}}))
  pad.querySelectorAll = () => holds
  const saved = {document:globalThis.document, window:globalThis.window}
  Object.assign(globalThis,{document:page,window:view})
  try { pointers(on,canvas,{paused:false},{},{pad},()=>{}) }
  finally { Object.assign(globalThis,saved) }

  const touch = listeners.filter(l=>l.type==='touchstart')
  assert.deepEqual(touch.map(l=>l.target),[canvas,...holds])
  for (const l of touch) assert.equal(l.options?.passive,false,'A passive touchstart cannot be cancelled')
  const fire = (type,target) => {
    let prevented = false
    const event = {type,target,preventDefault(){prevented = true}}
    for (const l of listeners) if (l.target === page && l.type === type) l.fn(event)
    return prevented
  }
  const card = node('article'), field = node('input',card), link = node('a[href]',card)
  const text = {nodeType:3, parentElement:card}
  const editable = node('[contenteditable]:not([contenteditable="false"])',card)
  for (const type of ['contextmenu','selectstart','dragstart']) {
    for (const target of [canvas,holds[0],card,text]) assert(fire(type,target),type+' goes through on '+target.kind)
    for (const target of [field,editable]) assert(!fire(type,target),type+' is taken from a field')
  }
  // A link keeps its menu, but its text is not selected or dragged.
  assert(!fire('contextmenu',link))
  assert(fire('selectstart',link) && fire('dragstart',link))
})
