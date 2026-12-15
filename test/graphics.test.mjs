import assert from 'node:assert/strict'
import test from 'node:test'
import {budgets,levels,resolution} from '../src/quality.js'

// A browser for graphics(): storage, the pointer, memory and page events.
function browser({coarse=false,memory=8,saved={},session={}}={}){
  const store=data=>({
    data,
    getItem:k=>Object.hasOwn(data,k)?data[k]:null,
    setItem:(k,v)=>{data[k]=String(v)},
    removeItem:k=>{delete data[k]}
  })
  const listeners={}
  const timers=[]
  Object.assign(globalThis,{
    localStorage:store({...saved}),
    sessionStorage:store({...session}),
    matchMedia:q=>({matches:q==='(pointer:coarse)'&&coarse}),
    devicePixelRatio:coarse?3:1,
    addEventListener:(type,fn)=>{(listeners[type]??=[]).push(fn)},
    setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},
    clearTimeout:id=>{if(timers[id-1])timers[id-1].fn=null}
  })
  Object.defineProperty(globalThis,'navigator',{value:{deviceMemory:memory},configurable:true})
  return {
    saved:()=>globalThis.localStorage.data,
    fire:(type,event={})=>{for(const fn of listeners[type]??[])fn(event)},
    // Run every timer due within ms.
    wait:ms=>{for(const t of timers.splice(0))if(t.ms<=ms)t.fn?.();else timers.push(t)}
  }
}
const {graphics,guard}=await import('../src/graphics.js')
const open=(query='',proof=false,options)=>graphics(new URLSearchParams(query),proof,options)
const mark=(ago,step=0)=>JSON.stringify({at:Date.now()-ago,step})

test('a load leaves a mark that a steady run removes',()=>{
  const b=browser()
  const g=open()
  assert.equal(g.step,0)
  assert.equal(JSON.parse(b.saved()['swing-loading']).step,0)
  g.ready()
  b.wait(guard.stable-1)
  assert.ok(b.saved()['swing-loading'],'not yet steady')
  b.wait(guard.stable)
  assert.equal(b.saved()['swing-loading'],undefined)
})

test('a recent mark opens on the light tier and drops a saved High to Auto',()=>{
  const b=browser({saved:{'swing-quality':'high','swing-loading':mark(12e3)}})
  const g=open()
  assert.equal(g.step,1)
  assert.equal(g.low,true)
  assert.equal(g.recovering,true)
  assert.equal(g.quality.tier,'low')
  assert.equal(g.quality.mode,'auto')
  assert.equal(b.saved()['swing-quality'],undefined)
  assert.equal(g.quality.samples,0)
  assert.equal(g.quality.budget,budgets.low)
  assert.equal(JSON.parse(b.saved()['swing-loading']).step,1)
})

test('after a kill, High in the address yields too',()=>{
  browser({saved:{'swing-loading':mark(5e3)}})
  const g=open('quality=high')
  assert.equal(g.quality.mode,'auto')
  assert.equal(g.low,true)
})

test('a saved Low survives the first step',()=>{
  const b=browser({saved:{'swing-quality':'low','swing-loading':mark(5e3)}})
  const g=open()
  assert.equal(g.quality.mode,'low')
  assert.equal(b.saved()['swing-quality'],'low')
})

test('a stale mark is ignored',()=>{
  const b=browser({saved:{'swing-quality':'high','swing-loading':mark(guard.recent+1e3)}})
  const g=open()
  assert.equal(g.step,0)
  assert.equal(g.low,false)
  assert.equal(g.quality.mode,'high')
  assert.equal(b.saved()['swing-quality'],'high')
  // A mark from the future (a clock moved back) is no crash either.
  browser({saved:{'swing-loading':mark(-60e3)}})
  assert.equal(open().step,0)
  // Nor is one that does not parse.
  browser({saved:{'swing-loading':'{'}})
  assert.equal(open().step,0)
})

test('pagehide clears the mark, so a normal close is no crash',()=>{
  const b=browser({saved:{'swing-quality':'high'}})
  open()
  assert.ok(b.saved()['swing-loading'])
  b.fire('pagehide')
  assert.equal(b.saved()['swing-loading'],undefined)
  const g=open()
  assert.equal(g.step,0)
  assert.equal(g.quality.mode,'high')
})

test('back from the page cache before settling, the load is watched again',()=>{
  const b=browser()
  const g=open()
  g.ready()
  b.fire('pagehide')
  assert.equal(b.saved()['swing-loading'],undefined)
  b.fire('pageshow',{persisted:true})
  assert.ok(b.saved()['swing-loading'])
  b.wait(guard.stable)
  assert.equal(b.saved()['swing-loading'],undefined)
})

test('a page only clears its own mark',()=>{
  const b=browser()
  const g=open()
  b.saved()['swing-loading']=mark(0,1)
  g.ready()
  b.wait(guard.stable)
  assert.ok(b.saved()['swing-loading'])
})

test('a capture build skips the guard',()=>{
  const left=mark(5e3,1)
  const b=browser({coarse:true,saved:{'swing-quality':'high','swing-loading':left}})
  const g=open('quality=high',true,{capPhoneHigh:true})
  assert.equal(g.step,0)
  assert.equal(g.low,false)
  assert.equal(g.quality.mode,'high')
  assert.equal(g.quality.samples,levels[0].samples)
  assert.equal(g.quality.budget,budgets.high)
  assert.equal(b.saved()['swing-quality'],'high')
  assert.equal(b.saved()['swing-loading'],left)
  b.fire('pagehide')
  assert.ok(b.saved()['swing-loading'],'the capture build leaves storage alone')
})

test('a load killed on the light tier steps down to Low and fewer pixels, and stays there',()=>{
  // A phone on Auto is already as light as step 1: its mark says so.
  let b=browser({coarse:true})
  let g=open()
  assert.equal(g.step,0)
  assert.equal(JSON.parse(b.saved()['swing-loading']).step,1)
  // Killed: the next load is step 2.
  const left=b.saved()
  b=browser({coarse:true,saved:left})
  g=open()
  assert.equal(g.step,2)
  assert.equal(g.quality.mode,'low')
  assert.equal(b.saved()['swing-quality'],'low')
  assert.equal(g.quality.samples,0)
  assert.equal(g.quality.budget.most,budgets.low.most*guard.shrink)
  const fewer=resolution(g.quality,390,844,3).nominal
  assert.ok(fewer<resolution({budget:budgets.low},390,844,3).nominal)
  // Killed again: step 2 again, the end of the ladder.
  b=browser({coarse:true,saved:b.saved()})
  g=open()
  assert.equal(g.step,2)
  assert.equal(g.quality.mode,'low')
  assert.equal(resolution(g.quality,390,844,3).nominal,fewer)
  // A steady run ends it, and the next visit keeps the saved Low only.
  g.ready()
  b.wait(guard.stable)
  b=browser({coarse:true,saved:b.saved()})
  g=open()
  assert.equal(g.step,0)
  assert.equal(g.quality.mode,'low')
  assert.equal(g.quality.budget,budgets.low)
})

test('a desktop killed on High goes to the light tier, then to Low',()=>{
  let b=browser({saved:{'swing-quality':'high'}})
  let g=open()
  assert.equal(JSON.parse(b.saved()['swing-loading']).step,0)
  b=browser({saved:b.saved()})
  g=open()
  assert.equal(g.step,1)
  assert.equal(g.quality.tier,'low')
  assert.equal(g.quality.mode,'auto')
  b=browser({saved:b.saved()})
  g=open()
  assert.equal(g.step,2)
  assert.equal(g.quality.mode,'low')
})

test('in Manhattan a phone\'s High keeps to the light tier\'s pixels and samples',()=>{
  browser({coarse:true})
  const g=open('quality=high',false,{capPhoneHigh:true})
  assert.equal(g.quality.mode,'high')
  assert.equal(g.quality.name,'full')
  assert.equal(g.quality.samples,0)
  assert.equal(g.quality.budget.most,budgets.low.most)
  const capped=resolution(g.quality,390,844,3).nominal
  browser({coarse:true})
  const auto=open('',false,{capPhoneHigh:true})
  assert.equal(resolution(auto.quality,390,844,3).nominal,capped)
  // Changing the mode in the pause menu keeps the cap.
  auto.cycle()
  assert.equal(auto.quality.mode,'high')
  assert.equal(auto.quality.samples,0)
  assert.equal(auto.quality.budget.most,budgets.low.most)
  // Auto and Low on the phone are as before.
  auto.cycle()
  assert.equal(auto.quality.budget,budgets.low)
})

test('Sunset City\'s High, and High on a desktop, are as before',()=>{
  browser({coarse:true})
  const phone=open('quality=high',false,{capPhoneHigh:false})
  assert.equal(phone.quality.samples,levels[0].samples)
  assert.equal(phone.quality.budget,budgets.high)
  browser({coarse:true})
  const plain=open('quality=high')
  assert.equal(plain.quality.samples,levels[0].samples)
  assert.equal(plain.quality.budget,budgets.high)
  browser()
  const desk=open('quality=high',false,{capPhoneHigh:true})
  assert.equal(desk.quality.samples,levels[0].samples)
  assert.equal(desk.quality.budget,budgets.high)
})
