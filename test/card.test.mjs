// The link out of a frame to the full site: only framed, and a real link.
import assert from 'node:assert/strict'
import test from 'node:test'
import {framed,fullGame} from '../src/card.js'

test('a page is framed when its top window is another one',()=>{
  const page={}
  page.top=page.self=page
  assert.equal(framed(page),false)
  assert.equal(framed({top:{},self:{}}),true)
  // A parent on another origin that refuses to be compared is still a parent.
  assert.equal(framed({get top(){throw Error('cross-origin')},self:{}}),true)
  // Node has no frames.
  assert.equal(framed(),false)
})

test('the link opens the main page in a new tab',()=>{
  const html=fullGame('https://swing.example')
  const attribute=name=>html.match(new RegExp(' '+name+'="([^"]*)"'))?.[1]
  assert.match(html,/^<a [^>]*>.*<\/a>$/)
  assert.equal(attribute('href'),'https://swing.example/')
  assert.equal(attribute('target'),'_blank')
  assert.equal(attribute('rel'),'noopener')
  assert.equal(attribute('aria-label'),'Open full game')
  assert.match(html,/<span class="label">Open full game<\/span>/)
  assert.doesNotMatch(html,/<script|on\w+=/)
  // An origin with a trailing slash or a path still leads to the main page.
  assert.match(fullGame('https://swing.example/x'),/ href="https:\/\/swing\.example\/"/)
  assert.match(fullGame('https://a.example/?"<'),/ href="https:\/\/a\.example\/"/)
})
