// Browser acceptance checks against the shipped client. No capture mode or game hooks.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import worker from '../worker/index.js'
import { start as island } from '../src/game/routes/manhattan.js'

const {values:{edge,local,minimal,touch,help},positionals}=parseArgs({allowPositionals:true,options:{
  edge:{type:'boolean'},local:{type:'boolean'},minimal:{type:'boolean'},touch:{type:'boolean'},help:{type:'boolean'}
}})
if(help||positionals.length>1||touch&&minimal||local&&(edge||positionals.length)){
  console.log(`Usage: node test/browser.mjs [--local | [URL] [--edge]] [--minimal | --touch]
Default: http://127.0.0.1:4173/ serving out/build. Start npm run preview first.
--local    Serve out/test on a temporary loopback port. Used by npm test.
--edge     Check a deployment of out/edge, with Cloudflare Web Analytics enabled.
--minimal  One visit with keyboard gameplay, pause and reset. Skips the touch visit.
--touch    One visit with portrait and landscape touch controls.
Set CHROME to override Chromium. Screenshots go to out/shots/.`)
  process.exit(help?0:1)
}
const root=new URL(positionals[0]||'http://127.0.0.1:4173/')
assert.equal(root.href,root.origin+'/','Supply the site root without query parameters')
assert(edge||['127.0.0.1','localhost','[::1]'].includes(root.hostname),'Pass --edge for a public deployment')
const out=fileURLToPath(new URL('../out/',import.meta.url))
const target=local?'test':edge?'edge':'build'
const build=join(out,target)
const shots=join(out,'shots',target)
mkdirSync(shots,{recursive:true})
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const blocks=readdirSync(join(build,'scene')).sort().map(name=>'/scene/'+name)
const assets=readdirSync(join(build,'assets')).map(name=>'/assets/'+name)
assert(blocks.length && blocks.every(path=>/^\/scene\/[a-f0-9]{16}-\d+$/.test(path)))
// The scene's blocks load at the start; each other person's only when chosen.
const prefix='/scene/'+sha(readFileSync(join(out,'pack.bin'))).slice(0,16)+'-'
const first=blocks.filter(path=>path.startsWith(prefix))
assert(first.length,'The build does not hold out/pack.bin')
// Every file the build puts in assets/ goes out through the Worker, whole,
// as its own type and kept for good: scripts, styles, fonts, music and the
// people's small faces. A kind of file not named here fails the test.
const types={'.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff',
  '.mp3':'audio/mpeg','.webp':'image/webp'}
const faces=assets.filter(path=>path.endsWith('.webp'))
for(const path of assets){
  assert(Object.hasOwn(types,extname(path)),'Unexpected public asset '+path)
  const disk=readFileSync(join(build,path))
  const ASSETS={fetch:async input=>new URL(input.url||input).pathname===path?new Response(disk):new Response(null,{status:404})}
  for(const method of ['GET','HEAD']){
    const res=await worker.fetch(new Request('https://example.com'+path,{method}),{ASSETS})
    assert.equal(res.status,200,method+' '+path)
    assert.equal(res.headers.get('content-type'),types[extname(path)],path)
    assert.match(res.headers.get('cache-control'),/immutable/,path)
    if(method==='GET')assert(Buffer.from(await res.arrayBuffer()).equals(disk),'Content mismatch '+path)
  }
}
const sizes=new Map(blocks.map(path=>[path,statSync(join(build,path)).size]))
const hashes=new Map(assets.map(path=>[path,sha(readFileSync(join(build,path)))]))
const cache=join(homedir(),'.cache/ms-playwright')
const executablePath=process.env.CHROME||(existsSync(cache)&&readdirSync(cache)
  .filter(n=>n.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(n=>join(cache,n,'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync))||undefined
const args=['--use-angle=swiftshader','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--enable-webgl']
const browser=await chromium.launch({executablePath,args})
const start=performance.now()
const log=(...items)=>console.log(((performance.now()-start)/1000).toFixed(1)+'s',...items)
const pathOf=res=>new URL(res.url()).pathname
const isBeacon=url=>url.origin==='https://static.cloudflareinsights.com'&&url.pathname.startsWith('/beacon.min.js')
const rum='/cdn-cgi/rum'

// Observe values actually sent to WebGL and tap the final mix in parallel
// with the speakers. Keep the renderer, audio graph and frame clock live.
function observe(){
  const q=window.qa={progress:[],buffers:new Set(),voices:new Set()}
  const observer=new MutationObserver(()=>{
    const dial=document.getElementById('dawn-progress')
    if(dial)q.progress.push(+dial.getAttribute('aria-valuenow'))
    // The percentage under the bar says the bar's own value.
    const shown=document.getElementById('dawn-percent')?.textContent
    if(dial&&shown!==dial.getAttribute('aria-valuenow')+'%')q.percent=shown
    if(document.querySelector('#dawn.ready,#dawn.error'))observer.disconnect()
  })
  observer.observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow','class']})
  const gl=WebGL2RenderingContext.prototype
  const names=new WeakMap(),get=gl.getUniformLocation
  gl.getUniformLocation=function(program,name){
    const loc=get.apply(this,arguments)
    // The sky receives the clock phase. Buildings and the character
    // also get a variable amount of shade from the surrounding towers.
    if(loc)names.set(loc,name==='night'&&get.call(this,program,'leeward')?'skyNight':name)
    return loc
  }
  const scalar=gl.uniform1f,vector=gl.uniform3f
  gl.uniform1f=function(loc,value){
    const key=names.get(loc)
    if(['time','focus','paint','night','skyNight'].includes(key))q[key]=value
    return scalar.apply(this,arguments)
  }
  gl.uniform3f=function(loc,x,y,z){
    if(names.get(loc)==='cameraPosition')q.eye=[x,y,z]
    return vector.apply(this,arguments)
  }
  const play=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
  AudioBufferSourceNode.prototype.start=function(){
    const result=play.apply(this,arguments)
    q.buffers.add(this.buffer)
    q.voices.add(this)
    this.addEventListener('ended',()=>q.voices.delete(this),{once:true})
    return result
  }
  AudioNode.prototype.connect=function(destination){
    const result=connect.apply(this,arguments)
    if(destination===this.context.destination){
      q.context=this.context
      q.meter=this.context.createAnalyser()
      connect.call(this,q.meter)
    }
    return result
  }
  q.audible=()=>{
    if(!q.meter||q.context.state!=='running'||q.buffers.size!==2||!q.voices.size)return false
    const wave=new Float32Array(q.meter.fftSize)
    q.meter.getFloatTimeDomainData(wave)
    return wave.some(v=>Math.abs(v)>.0001)
  }
}

async function checkDelivery(page,main,responses){
  const html=await main.text()
  assert.match(html,/<title>swingverse<\/title>/)
  assert.doesNotMatch(html,/\/scene\/|\.(?:glb|gltf|bin|fbx)\b/i)
  assert.equal(main.headers()['x-content-type-options'],'nosniff')
  const downloaded=responses.filter(res=>blocks.includes(pathOf(res)))
  assert.deepEqual(downloaded.map(pathOf).sort(),first)
  for(const res of downloaded){
    const req=res.request(),headers=res.headers()
    assert.equal(req.method(),'POST')
    assert.equal(req.headers().origin,root.origin)
    assert.equal(req.postDataBuffer()?.length,65)
    assert.equal(headers['cross-origin-resource-policy'],'same-origin')
    assert.match(headers['cache-control'],/no-store/)
    assert.match(headers['content-type'],/^application\/octet-stream/)
    // P-256 public point, IV and authentication tag add 65 + 12 + 16 bytes.
    assert.equal((await res.body()).length,sizes.get(pathOf(res))+93)
  }
  assert.equal(responses.filter(r=>pathOf(r).endsWith('.mp3')).length,0,'Audio was fetched before the first input')
  if(edge){
    assert.equal(await page.locator('script[src^="https://static.cloudflareinsights.com/beacon.min.js"]').count(),1)
    assert.equal(responses.filter(r=>isBeacon(new URL(r.url()))).length,1)
    const posted=r=>pathOf(r)===rum && r.request().method()==='POST'
    const report=responses.find(posted)||await page.waitForResponse(posted)
    assert(report.ok(),'Analytics RUM returned HTTP '+report.status())
  }
  // Negative requests run outside the page so any failing page request is
  // still a test failure. Check one real URL from this exact release.
  const direct=options=>page.request.fetch(new URL(blocks[0],root).href,{...options,maxRedirects:0})
  assert.equal((await direct({method:'GET'})).status(),404,'Raw scene block was public')
  if(!minimal){
    const post={method:'POST',data:downloaded[0].request().postDataBuffer()}
    assert.equal((await direct(post)).status(),404,'POST without Origin')
    assert.equal((await direct({...post,headers:{Origin:'null'}})).status(),404,'POST with opaque Origin')
  }
}

// Each person besides Rook has a script of their own, fetched only when chosen,
// and so is any script only they share, which the page itself never names.
const people=existsSync(join(out,'people'))?readdirSync(join(out,'people')).filter(f=>f.endsWith('.bin')).map(f=>f.slice(0,-4)):[]
const own=assets.filter(path=>people.some(id=>path.startsWith('/assets/'+id+'-')))
const front=readFileSync(join(build,'index.html'),'utf8')
const shared=assets.filter(path=>path.endsWith('.js')&&!own.includes(path)&&!front.includes(path)&&
  own.some(f=>readFileSync(join(build,f),'utf8').includes(path.slice('/assets/'.length))))
// The island's view of its collision loads only with ?hits=1 in the address,
// for development: no visit asks for it.
const debug=assets.filter(path=>path.startsWith('/assets/hits-')&&path.endsWith('.js'))
const later=path=>own.includes(path)||shared.includes(path)||debug.includes(path)
// The scripts the Manhattan visit fetched: a city's own parts load only in
// that city, so between them the two cities fetch the whole release.
const fetched=new Set()

async function checkAssets(responses){
  for(const path of assets.filter(p=>/\.(js|css)$/.test(p)&&!later(p))){
    assert(responses.some(r=>pathOf(r)===path)||fetched.has(path),'Missing release asset '+path)
  }
  for(const res of responses.filter(r=>pathOf(r).startsWith('/assets/'))){
    assert(assets.includes(pathOf(res)),'Wrong release asset '+pathOf(res))
    assert.match(res.headers()['cache-control'],/immutable/)
    // A worker's script is gone with the worker: fetch it again.
    const body=await res.body().catch(()=>null)??Buffer.from(await (await fetch(res.url())).arrayBuffer())
    assert.equal(sha(body),hashes.get(pathOf(res)),'Content mismatch '+pathOf(res))
  }
}

async function screen(page,name){
  await page.waitForFunction(()=>{
    const canvas=document.getElementById('scene')
    const rect=canvas.getBoundingClientRect()
    return !rect.left&&!rect.top&&rect.width===innerWidth&&rect.height===innerHeight&&
      Math.abs(canvas.width/canvas.height-innerWidth/innerHeight)<.01
  })
  const gl=await page.evaluate(()=>{
    const ctx=document.getElementById('scene').getContext('webgl2')
    return {lost:ctx.isContextLost(),error:ctx.getError()}
  })
  assert.deepEqual(gl,{lost:false,error:0},(name||'Final')+' WebGL')
  if(!name)return
  const png=await page.screenshot({path:join(shots,(edge?'edge-':'')+name+'.png')})
  const {default:sharp}=await import('sharp')
  const {channels}=await sharp(png).removeAlpha().stats()
  assert(channels.some(c=>c.stdev>20),name+' is blank')
}

const eye=page=>page.evaluate(()=>qa.eye)
// The pause menu's own options, not the race card's buttons in the same dialog.
const option=(page,name)=>page.locator('dialog article:not(.race) [data-do="'+name+'"]')
async function pressed(page,name,value){
  assert.equal(await option(page,name).getAttribute('aria-pressed'),String(value),name)
}
async function pause(page){
  await page.keyboard.press('Escape')
  await page.locator('dialog[open]').waitFor()
  const t=await page.evaluate(()=>qa.time)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  assert.equal(await page.evaluate(()=>qa.time),t,'Time advanced during pause')
}

async function diveAfterJump(page,startHeight,down,up){
  await page.waitForFunction(y=>qa.eye[1]>y+.9,startHeight)
  const [rise,t]=await page.evaluate(()=>[qa.eye[1],qa.time])
  await down()
  try{
    // The camera keeps a steeper pitch after landing, so the eye can
    // settle about 45 cm higher than at takeoff on a portrait display.
    const floor=startHeight+.65
    await page.waitForFunction(([y,t])=>qa.eye[1]<y||qa.time>t+1.5,[floor,t])
    const landed=await eye(page)
    assert(landed[1]<floor&&landed[1]<rise-.2,'Dive failed to return to the roof')
  }finally{await up()}
}

const onSummit=page=>page.waitForFunction(()=>qa.eye[1]>459)

// The moves that have no button of their own. A second tap of Jump in
// mid-air is a rope zip, which a standing jump alone could never match
// for ground covered. The held swing button thrown to one side asks
// for a corner swing, and says so on the button until the thumb comes
// most of the way back. A thumb that lands just off a button, as one
// does when playing by feel, still presses it.
async function moves(page,send,home,jump,grip){
  const settled=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
  const off={...jump,x:jump.x-42}
  await send('touchStart',off)
  await page.locator('[data-hold="jump"].down').waitFor()
  await send('touchEnd')
  // Well clear of the roof, where a second tap can no longer be a jump.
  await page.waitForFunction(y=>qa.eye[1]>y+3.6,home[1])
  await send('touchStart',jump)
  await send('touchEnd')
  await page.waitForFunction(([x,,z])=>Math.hypot(qa.eye[0]-x,qa.eye[2]-z)>12,home)
  const low={...grip,y:grip.y+56}
  await send('touchStart',low)
  await page.locator('[data-hold="grip"].down').waitFor()
  assert.equal(await page.locator('.pad .down').count(),1,'A touch below the swing button pressed something else')
  assert.equal(await page.locator('[data-hold="grip"].thrown').count(),0,'Swing button thrown at rest')
  await send('touchMove',{...low,x:low.x+52})
  await page.locator('[data-hold="grip"].down.thrown').waitFor()
  await send('touchMove',{...low,x:low.x+33})
  await settled()
  assert.equal(await page.locator('[data-hold="grip"].thrown').count(),1,'Throw ended before the thumb came back')
  await send('touchMove',{...low,x:low.x+20})
  await page.locator('[data-hold="grip"].thrown').waitFor({state:'detached'})
  await send('touchMove',{...low,x:low.x+52})
  await page.locator('[data-hold="grip"].down.thrown').waitFor()
  await send('touchMove',{...low,y:low.y-52})
  await page.locator('[data-hold="grip"].thrown').waitFor({state:'detached'})
  await send('touchMove',{...low,x:low.x-52})
  await page.locator('[data-hold="grip"].down.thrown').waitFor()
  await send('touchEnd')
  assert.equal(await page.locator('.pad .down,.pad .thrown').count(),0)
  await page.locator('.pause').tap()
  await option(page,'reset').tap()
  await page.waitForFunction(([x,,z])=>Math.hypot(qa.eye[0]-x,qa.eye[2]-z)<.5,home)
}

// The race starts by leaving the summit roof. No key starts the clock: R only
// puts the player back on the tower, facing the course.
async function trial(page){
  const press=key=>page.keyboard.press(key)
  await press('r')
  await onSummit(page)
  assert(await page.locator('.ink-route .watch').isHidden(),'Clock shown before the start ring')
  assert.equal(await option(page,'race').count(),0,'R is the one way back to the summit')
  await page.keyboard.down('w')
  await page.keyboard.down('e')
  try{
    await page.locator('.ink-route .watch').waitFor()
    await page.waitForFunction(()=>/^0 \/ \d+$/.test(document.querySelector('.ink-route .total').textContent))
    await page.waitForFunction(()=>qa.eye[1]<440)
    const flying=await eye(page)
    assert(flying[2]<290,'Expected a leap off the summit towards the river')
  }finally{
    await page.keyboard.up('e')
    await page.keyboard.up('w')
  }
  assert.notEqual(await page.locator('.ink-route time').textContent(),'0:00.00')
  await pause(page)
  await page.locator('.ink-route').waitFor({state:'hidden'})
  assert.equal(await option(page,'board').locator('kbd').textContent(),'Tab')
  assert.equal(await option(page,'reset').locator('span').textContent(),'Restart')
  // During a run R restarts it: back on the tower, the clock waiting for the ring.
  await press('r')
  await page.waitForFunction(()=>!document.querySelector('dialog').open&&qa.eye[1]>459)
  await page.locator('.ink-route .watch').waitFor({state:'hidden'})
  log('Start ring, two rings by keyboard, timer, pause and restart passed')
}

// Link previews read the static HTML only: a large image, and on X a card
// that plays the game in a frame. Framed, the page waits for a tap before
// loading the game.
async function checkShare(){
  const page=await browser.newPage({viewport:{width:600,height:315},serviceWorkers:'block'})
  try{
    const metas=async path=>{
      const response=await page.request.get(new URL(path,root).href,{maxRedirects:0})
      assert.equal(response.status(),200,path)
      // The page may be framed, by itself and by X.
      assert.equal(response.headers()['x-frame-options'],undefined,path)
      assert.match(response.headers()['content-security-policy'],/^frame-ancestors 'self' https:\/\/x\.com /,path)
      const html=await response.text(),tags={}
      for(const [,key,content] of html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)">/g))tags[key]=content
      tags.canonical=html.match(/<link rel="canonical" href="([^"]+)">/)?.[1]
      assert.match(html,/<title>swingverse<\/title>/,path)
      return tags
    }
    const tags=await metas('/')
    const origin=new URL(tags['og:url']).origin
    assert.match(origin,/^https:\/\/[^/]+$/,'Share origin '+origin)
    for(const key of ['description','og:title','og:description','og:type','og:image:alt','twitter:title',
      'twitter:description','twitter:image:alt'])assert(tags[key],key)
    assert.equal(tags['og:title'],'swingverse')
    assert.equal(tags['og:type'],'website')
    assert.equal(tags['og:image:width'],'1200')
    assert.equal(tags['og:image:height'],'630')
    assert.equal(tags.canonical,origin+'/')
    assert.equal(tags['og:url'],origin+'/')
    for(const key of ['og:image','twitter:image'])assert.match(tags[key],new RegExp('^'+origin+'/share\\.jpg(\\?v=\\w+)?$'),key)
    assert.equal(tags['twitter:creator'],tags['twitter:site'])
    assert.equal(tags['twitter:card'],'player')
    assert.match(tags['twitter:site'],/^@\w+$/,'X requires twitter:site on a player card')
    assert.equal(tags['twitter:player'],origin+'/')
    assert.deepEqual([tags['twitter:player:width'],tags['twitter:player:height']],['1200','630'])
    // The image the tags name is served here, at its real size.
    const image=await page.request.get(new URL('/share.jpg',root).href)
    assert.equal(image.headers()['content-type'],'image/jpeg')
    const bytes=await image.body()
    assert(bytes.length<320*1024,'Share image is '+bytes.length+' bytes')
    // Walk the JPEG segments to the frame header: height, then width.
    let at=2
    while(at<bytes.length&&![0xc0,0xc1,0xc2].includes(bytes[at+1]))at+=2+bytes.readUInt16BE(at+2)
    assert.deepEqual([bytes.readUInt16BE(at+7),bytes.readUInt16BE(at+5)],[1200,630])
    const manifest=await (await page.request.get(new URL('/manifest.webmanifest',root).href)).json()
    assert.deepEqual([manifest.name,manifest.short_name],['swingverse','swingverse'])
    // Every icon is an opaque PNG of its stated size; favicon.ico holds 16, 32 and 48 px.
    const png=async path=>{
      const bytes=await (await page.request.get(new URL(path,root).href)).body()
      assert.equal(bytes.toString('latin1',1,4),'PNG',path)
      assert([2,3].includes(bytes[25])&&!bytes.includes('tRNS'),path+' should be opaque')
      return [bytes.readUInt32BE(16),bytes.readUInt32BE(20)]
    }
    for(const icon of manifest.icons)assert.equal((await png(icon.src)).join('x'),icon.sizes,icon.src)
    assert.deepEqual(await png('/apple-touch-icon.png'),[180,180])
    const ico=await (await page.request.get(new URL('/favicon.ico',root).href)).body()
    assert.equal(ico.readUInt16LE(2),1)
    assert.deepEqual([0,1,2].map(i=>ico[6+16*i]),[16,32,48])
    assert.equal(ico.readUInt16LE(4),3)

    // Framed, as in a post on X, the page shows the poster and loads
    // nothing heavy until the tap. The stand-in parent is on the same origin,
    // which the page's frame-ancestors allows.
    const requests=[]
    page.on('request',r=>requests.push(pathOf(r)))
    const parent=new URL('/frame-parent',root).href
    await page.route(parent,route=>route.fulfill({contentType:'text/html',
      body:'<!doctype html><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe src="/"></iframe>'}))
    await page.goto(parent)
    const frame=page.frameLocator('iframe')
    await frame.locator('#poster').waitFor()
    await page.waitForTimeout(500)
    assert(requests.includes('/'),'The frame did not load the page')
    assert.deepEqual(requests.filter(p=>p.startsWith('/scene/')||p.endsWith('.js')||p.endsWith('.mp3')),[],
      'Loaded before the tap')
    // Framed, a link in the corner opens the main page in a new tab, before
    // the tap and while the game plays.
    const full=frame.locator('#open-full')
    const link=()=>full.evaluate(a=>[a.href,a.target,a.rel,a.getAttribute('aria-label')])
    assert.deepEqual(await link(),[origin+'/','_blank','noopener','Open full game'])
    const script=page.waitForRequest(r=>/^\/assets\/index-[\w-]+\.js$/.test(pathOf(r)))
    await frame.locator('#poster').click()
    await script
    assert.equal(await frame.locator('#poster').count(),0)
    await frame.locator('#dawn-progress').waitFor()
    await frame.locator('.ink-controls').waitFor({state:'attached',timeout:120000})
    assert.deepEqual(await link(),[origin+'/','_blank','noopener','Open full game'])
    assert(await full.isVisible(),'Full-game link hidden in the game')
    log('Link preview tags, share image, icons and the framed poster passed')
  }finally{
    await page.close()
  }
}

async function visit(touch){
  const mode=touch?'touch':'desktop'
  const page=await browser.newPage({
    viewport:touch?{width:390,height:844}:{width:720,height:450},
    hasTouch:touch,isMobile:touch,serviceWorkers:'block'
  })
  page.setDefaultTimeout(120000)
  const errors=[],responses=[]
  const fail=problem=>{errors.push(problem);console.error(problem)}
  page.on('pageerror',e=>fail(e.stack||e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/WebGL: (?:INVALID|CONTEXT_LOST)|Could not load sound/i.test(m.text()))fail(m.text())
  })
  page.on('requestfailed',r=>fail(pathOf(r)+' '+r.failure()?.errorText))
  page.on('response',r=>{
    if(r.status()>=400)fail(r.status()+' '+pathOf(r))
    responses.push(r)
  })
  page.on('crash',()=>fail('Browser tab crashed'))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin===root.origin||edge&&isBeacon(url))return route.continue()
    fail('Unexpected external request to '+url.origin)
    return route.abort()
  })
  try{
    // These checks were made for Sunset City. A first visit opens Manhattan,
    // and the address never names the city, so ask for Sunset City the way
    // the game keeps it: as this browser's last city.
    await page.addInitScript(()=>{if(!localStorage.getItem('swing-map'))localStorage.setItem('swing-map','sunset')})
    await page.addInitScript(observe)
    const main=await page.goto(root.href)
    assert(main.ok())
    assert.equal(await page.title(),'swingverse')
    await page.waitForFunction(()=>document.querySelector('#dawn.ready,#dawn.error'))
    assert.deepEqual(errors,[])
    assert.equal(await page.locator('#dawn-message').textContent(),'')
    const progress=await page.evaluate(()=>qa.progress)
    assert(progress.length>2&&progress.at(-1)===100&&progress.every((v,i)=>!i||v>=progress[i-1]),
      'Loading progress '+progress)
    assert(await page.evaluate(()=>!window.study&&!window.debug),'Capture API exposed')
    // The title in the game's heading type, and the percentage, which
    // followed the bar to the end.
    assert.equal(await page.evaluate(()=>qa.percent),undefined,'The percentage parted from the bar')
    assert.equal(await page.locator('#dawn-percent').textContent(),'100%')
    assert.equal(await page.locator('#dawn-title').textContent(),'swingverse')
    assert.equal(await page.locator('#dawn').getAttribute('data-type'),'ready')
    assert.equal(await page.locator('#poster,#open-full').count(),0,'Poster or full-game link shown outside a frame')
    assert.equal(await page.locator('a[href]:not(.credit a),img,.mark,.logo,.watermark').count(),0)
    // The only links: the author's line in the pause menu and the race card,
    // with the game's source beside it.
    assert.deepEqual(await page.locator('.credit a').evaluateAll(links=>links.map(a=>[a.href,a.target,a.rel,a.textContent])),
      [0,1].flatMap(()=>[['https://x.com/earthtojake','_blank','noopener','Made by @earthtojake'],
        ['https://github.com/earthtojake/swingverse','_blank','noopener','Code on GitHub']]))
    assert.doesNotMatch(await page.locator('body').innerText(),/\bundefined\b|\bNaN\b/)
    await page.locator('.ink-controls.'+(touch?'touch':'keys')).waitFor()
    const script=assets.find(p=>p.endsWith('.js')&&front.includes(p))
    log(mode,'ready',first.length,'scene blocks',script)
    await checkDelivery(page,main,responses)
    await page.locator('#dawn').waitFor({state:'hidden'})
    await screen(page,mode)
    const summit=await eye(page)
    assert(summit[1]>459&&Math.hypot(summit[0]-94,summit[2]-294)<9,
      'Expected first view on the summit, got '+summit)
    // One way back, to the summit. The painted look has no switch.
    assert.equal(await option(page,'reset').locator('span').textContent(),'Restart')
    assert.equal(await option(page,'reset').locator('kbd').textContent(),'R')
    assert.equal(await page.locator('dialog [data-do="summit"],dialog [data-do="togglePaint"]').count(),0)
    log('Summit start and pause menu passed')
    if(touch)await mobile(page)
    else{
      await trial(page)
      if(!minimal)await desktop(page,responses)
    }
    await screen(page)
    await checkAssets(responses)
    assert.deepEqual(errors,[])
    log(mode,'passed',edge?'with automatic analytics':'locally','SHA-256',hashes.get(script))
  }catch(error){
    console.error(mode,await page.evaluate(()=>({
      time:qa.time,eye:qa.eye,paint:qa.paint,night:qa.night,skyNight:qa.skyNight,focus:qa.focus,
      audio:qa.context?.state,voices:qa.voices.size,text:document.body.innerText
    })).catch(()=>null))
    throw error
  }finally{
    await page.close()
  }
}

async function desktop(page,responses){
  const {keyboard,mouse}=page
  const press=k=>keyboard.press(k)
  const home=await eye(page)
  await press('h')
  assert(await page.locator('.play .pause').isHidden())
  await press('h')
  assert(await page.locator('.play .pause').isVisible())
  // Sound and music are on by default and start with the first key.
  await page.waitForFunction(()=>qa.audible())
  assert.deepEqual(responses.map(pathOf).filter(p=>p.endsWith('.mp3')).sort(),
    assets.filter(p=>p.endsWith('.mp3')).sort())
  log('Both MP3s decoded and playing from the first key')
  await pause(page)
  await page.waitForFunction(()=>!qa.voices.size)
  // One Sound switch for the city and the music, and the browser remembers it.
  assert.equal(await page.locator('dialog [data-do="toggleMusic"],dialog [data-do="toggleEffects"]').count(),0)
  await pressed(page,'toggleSound',true)
  await option(page,'toggleSound').click()
  await pressed(page,'toggleSound',false)
  assert.equal(await page.evaluate(()=>localStorage.getItem('swing-sound')),'off')
  await option(page,'toggleSound').click()
  await pressed(page,'toggleSound',true)
  assert.equal(await page.evaluate(()=>localStorage.getItem('swing-sound')),null)
  assert.equal(await page.locator('dialog [data-do="toggleTwos"],dialog [data-do="toggleStats"],dialog .sharing').count(),0)
  // The menu lists no controls: the strip at the start shows them, and
  // points here as the menu. No panel is offered, so two actions.
  assert.equal(await page.locator('dialog dl,dialog .more').count(),0)
  assert.match(await page.locator('.play .cue .keys').textContent(),/Esc\s*Menu/)
  assert.doesNotMatch(await page.locator('.play .cue .keys').textContent(),/Restart|to look|Zip|Middle click/)
  assert.match(await page.locator('.play .cue .keys').textContent(),/F\s*Face checkpoint/)
  // While paused the strip shows again, below the card and clear of it,
  // without Esc: the card's Resume shows that key. A frame this low has no
  // room for it under the card.
  const held=page.locator('dialog .cue .keys')
  assert(await held.isHidden(),'A strip while paused in a low frame')
  const low=page.viewportSize()
  await page.setViewportSize({width:1280,height:720})
  assert(await held.isVisible(),'No strip while paused')
  assert(await page.locator('dialog .cue .keys .menu-key').isHidden(),'Esc Menu on the strip while paused')
  const [card,strip]=[await page.locator('dialog > article').first().boundingBox(),await page.locator('dialog .cue').boundingBox()]
  assert(strip.y>=card.y+card.height,'The strip covers the card')
  await page.setViewportSize(low)
  // The Character panel is offered from the menu: its entry opens it in the
  // card's place, on the person playing, and Back returns to the entry.
  const entry=page.locator('dialog .actions .entry')
  assert.equal((await entry.textContent()).trim(),'Character')
  await entry.click()
  await page.locator('dialog article.panel .outfits').waitFor()
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.person),'rook')
  // Each person shows a face, a file of the release, loaded with the panel.
  const pictures=await page.locator('dialog article.panel [data-person] img').evaluateAll(list=>
    Promise.all(list.map(img=>img.decode().then(()=>[new URL(img.src).pathname,img.naturalWidth],()=>[img.src,0]))))
  assert.equal(pictures.length,faces.length,'One face for each person')
  for(const [path,width] of pictures)assert(faces.includes(path)&&width>0,'Face not shown '+path)
  // The menu's Character button wears the face of the person playing.
  const worn=await page.locator('dialog .actions .entry .swatch').evaluate(async el=>{
    const url=getComputedStyle(el).backgroundImage.match(/url\("?([^")]+)/)?.[1]
    if(!url)return null
    const res=await fetch(url),img=new Image()
    img.src=url
    const width=await img.decode().then(()=>img.naturalWidth,()=>0)
    return {path:new URL(url).pathname,status:res.status,type:res.headers.get('content-type'),width}
  })
  assert(worn&&faces.includes(worn.path),'No face on the Character button')
  assert.deepEqual([worn.status,worn.type,worn.width>0],[200,'image/webp',true],'Face on the button not shown '+worn.path)
  await page.locator('dialog article.panel .back').click()
  await page.waitForFunction(()=>document.querySelector('dialog article.panel').hidden)
  assert(await page.evaluate(()=>document.activeElement?.classList.contains('entry')),'Back should return to the Character entry')
  // The panel sits just where the menu does, on every screen, upright or on
  // its side: the same width and side, centred the same way, and whole.
  const placed=()=>page.locator('dialog').evaluate(d=>{
    const r=d.getBoundingClientRect()
    return {x:r.x,width:r.width,middle:r.y+r.height/2,whole:d.scrollHeight<=d.clientHeight+1}
  })
  for(const [width,height] of [[390,844],[375,667],[360,740],[844,390],[667,375],[740,360],[1280,720]]){
    const at=width+'x'+height
    await page.setViewportSize({width,height})
    const menu=await placed()
    await entry.click()
    await page.locator('dialog article.panel .outfits').waitFor()
    const character=await placed()
    assert(Math.abs(character.x-menu.x)<1&&Math.abs(character.width-menu.width)<1,
      `The Character panel is not where the menu is at ${at}: ${JSON.stringify([menu,character])}`)
    assert(Math.abs(character.middle-menu.middle)<1,`The Character panel is not centred as the menu is at ${at}: ${JSON.stringify([menu,character])}`)
    assert(character.whole,'The Character panel scrolls at '+at)
    await page.locator('dialog article.panel .back').click()
    await page.waitForFunction(()=>document.querySelector('dialog article.panel').hidden)
  }
  await page.setViewportSize(low)
  // A touch screen's own switches are not offered to the keyboard.
  for(const name of ['toggleAssist','toggleHaptics'])assert(await option(page,name).isHidden(),name+' shown for the keyboard')
  // Sunset has no key: the menu's switch turns it.
  await pressed(page,'toggleNight',false)
  await option(page,'toggleNight').click()
  await pressed(page,'toggleNight',true)
  if(await page.evaluate(()=>document.fullscreenEnabled)){
    for(const on of [true,false]){
      // Fullscreen has no key of its own: the menu's button turns it on and off.
      await option(page,'fullscreen').click()
      await page.waitForFunction(on=>!!document.fullscreenElement===on,on)
      // The browser can expose fullscreenElement a frame before dispatching
      // fullscreenchange to the menu.
      await page.locator('dialog [data-do="fullscreen"][aria-pressed="'+on+'"]').waitFor()
      await pressed(page,'fullscreen',on)
    }
    log('Fullscreen entered and exited')
  }
  await option(page,'reset').click()
  await page.waitForFunction(()=>qa.skyNight===1&&qa.night===1&&qa.audible())
  // B no longer switches the painted look off, and M and N are not keys:
  // sound and the sunset are the menu's switches.
  await press('b')
  await press('m')
  await press('n')
  assert.deepEqual(await page.evaluate(()=>[qa.skyNight,qa.audible()]),[1,true])
  await pause(page)
  await option(page,'toggleSound').click()
  await page.waitForFunction(()=>!qa.voices.size&&qa.context.state==='suspended')
  await pressed(page,'toggleSound',false)
  await option(page,'toggleNight').click()
  await option(page,'reset').click()
  await page.waitForFunction(()=>qa.skyNight===0&&qa.night>=0&&qa.night<=.31)
  assert.equal(await page.evaluate(()=>qa.paint),1)
  log('Pause, mute and visual options passed')
  // Each pace starts from a standstill on the summit, and R brings the player
  // back. The summit is only a few metres across, so a run or a sprint
  // carries on off its edge: compare ground covered rather than exact
  // speeds, which test/footing.mjs checks in the capture build.
  const back=key=>press(key).then(()=>page.waitForFunction(([x,,z])=>
    Math.hypot(qa.eye[0]-x,qa.eye[2]-z)<.1,home))
  async function pace(...keys){
    const wait=async(since,seconds)=>page.waitForFunction(([t,d])=>qa.time>=t+d,[since,seconds])
    const since=await page.evaluate(()=>qa.time)
    for(const key of keys)await keyboard.down(key)
    await wait(since,.20)
    const [x,z,t]=await page.evaluate(()=>[qa.eye[0],qa.eye[2],qa.time])
    await wait(t,.22)
    const speed=await page.evaluate(([x,z,t])=>Math.hypot(qa.eye[0]-x,qa.eye[2]-z)/(qa.time-t),[x,z,t])
    for(const key of keys.reverse())await keyboard.up(key)
    await back('r')
    return speed
  }
  const walking=await pace('c','w')
  const normal=await pace('w')
  const sprint=await pace('Shift','w')
  log('Walk, default, sprint in m/s',...[walking,normal,sprint].map(n=>n.toFixed(2)))
  assert(walking>2.3&&walking<2.8,'C + W should walk')
  assert(normal>2.5*walking&&normal<11,'W should move at normal speed')
  assert(sprint>1.6*normal,'Shift + W should sprint')
  await press('Space')
  await diveAfterJump(page,home[1],()=>keyboard.down('q'),()=>keyboard.up('q'))
  // V is the same as R.
  await back('v')
  await mouse.move(280,210)
  await mouse.down({button:'right'})
  await mouse.move(480,220)
  await mouse.up({button:'right'})
  await page.waitForFunction(x=>Math.abs(qa.eye[0]-x)>1.5,home[0])
  const focus=await page.evaluate(()=>qa.focus)
  await mouse.wheel(0,-250)
  await page.waitForFunction(f=>qa.focus<f-.65,focus)
  log('Jump, dive, right-drag orbit and wheel zoom passed')
  await back('r')
  await mouse.click(480,220)
  await page.waitForFunction(()=>document.pointerLockElement===document.getElementById('scene'))
  await page.waitForFunction(t=>qa.time>t+.25,await page.evaluate(()=>qa.time))
  const captured=await eye(page)
  const displacement=Math.hypot(...captured.map((v,i)=>v-home[i]))
  assert(displacement<.05,'Camera jumped '+displacement.toFixed(2)+' m on pointer capture')
  await mouse.move(235,220)
  await pause(page)
  await page.waitForFunction(()=>!document.pointerLockElement)
  await option(page,'resume').click()
  await page.waitForFunction(()=>document.pointerLockElement===document.getElementById('scene'))
  await press('p')
  await page.waitForFunction(()=>!document.pointerLockElement&&document.querySelector('dialog').open)
  log('Click to capture, Escape, resume and release passed')
}

async function mobile(page){
  const driver=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>driver.send('Input.dispatchTouchEvent',{type,touchPoints})
  const pad=async(selector,id)=>{
    const rect=await page.locator(selector).boundingBox()
    const {width,height}=page.viewportSize()
    assert(rect&&rect.width>=40&&rect.height>=40&&rect.x>=0&&rect.y>=0&&
      rect.x+rect.width<=width&&rect.y+rect.height<=height,'Clipped '+selector)
    return {x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2),id}
  }
  const buttons=()=>Promise.all(['.stick','[data-hold="grip"]','[data-hold="jump"]',
    '[data-hold="dive"]','.pause'].map((selector,i)=>pad(selector,i+1)))
  const [stick,grip,jump,dive]=await buttons()
  const active=await eye(page)
  const forward={...stick,y:stick.y-60}
  await send('touchStart',stick)
  await send('touchMove',forward)
  await page.locator('.stick.moving.run').waitFor()
  await page.waitForFunction(([x,,z])=>Math.hypot(qa.eye[0]-x,qa.eye[2]-z)>.45,active)
  await send('touchStart',forward,grip)
  await send('touchMove',forward,{...grip,x:grip.x-29})
  await page.locator('[data-hold="grip"].down').waitFor()
  await page.waitForFunction(([x,y,z])=>Math.abs(qa.eye[1]-y)>2&&Math.hypot(qa.eye[0]-x,qa.eye[2]-z)>4,active)
  await send('touchEnd')
  assert.equal(await page.locator('.pad .down,.stick.moving').count(),0)
  // The first touches started sound and music.
  await page.waitForFunction(()=>qa.audible())
  await page.locator('.pause').tap()
  await page.locator('dialog[open] .settings').waitFor()
  // A thumb's own switches show for touch: the camera assist always, and
  // vibration where the device has it.
  assert(await option(page,'toggleAssist').isVisible())
  assert.equal(await option(page,'toggleHaptics').isVisible(),await page.evaluate(()=>typeof navigator.vibrate==='function'))
  // A phone's screen needs no Fullscreen switch.
  assert(await option(page,'fullscreen').isHidden(),'Fullscreen shown on a touch screen')
  // Each switch is a round disc a thumb can find: as wide as tall, 44 pixels or more.
  for(const box of await page.locator('dialog .settings button:visible svg').evaluateAll(l=>l.map(e=>e.getBoundingClientRect())))
    assert(Math.abs(box.width-box.height)<.5&&box.width>=44,`Switch disc ${box.width}x${box.height}`)
  await option(page,'reset').tap()
  await page.waitForFunction(([x,,z])=>Math.hypot(qa.eye[0]-x,qa.eye[2]-z)<.1,active)
  await send('touchStart',jump)
  await send('touchEnd')
  await diveAfterJump(page,active[1],async()=>{
    await send('touchStart',dive)
    await page.locator('[data-hold="dive"].down').waitFor()
  },()=>send('touchEnd'))
  log('Two-thumb run and swing, jump, dive, pause and reset passed')
  await moves(page,send,active,jump,grip)
  log('Touch zip and corner flick passed in portrait')
  const a={x:245,y:303,id:1},b={x:173,y:300,id:2}
  await send('touchStart',a)
  const turn={...a,x:324}
  await send('touchMove',turn)
  await page.waitForFunction(x=>Math.abs(qa.eye[0]-x)>1.6,active[0])
  const f=await page.evaluate(()=>qa.focus)
  await send('touchStart',turn,b)
  await send('touchMove',turn,{...b,x:54})
  await page.waitForFunction(f=>qa.focus<f-.7,f)
  await send('touchEnd')
  await page.setViewportSize({width:844,height:390})
  await screen(page,'landscape')
  const [,wideGrip,wideJump]=await buttons()
  // Start from the summit view again: the orbit above moved the eye.
  await page.locator('.pause').tap()
  await option(page,'reset').tap()
  await page.waitForFunction(t=>qa.time>t+.5,await page.evaluate(()=>qa.time))
  await moves(page,send,await eye(page),wideJump,wideGrip)
  log('Touch zip and corner flick passed in landscape')
  // Pause is the one button in the corner: Restart in its menu puts the player on the tower.
  assert.equal(await page.locator('.play>button').count(),1,'Pause should be the only button over the play')
  await page.locator('.pause').tap()
  await option(page,'reset').tap()
  await page.waitForFunction(()=>!document.querySelector('dialog').open&&qa.eye[1]>459)
  assert(await page.locator('.ink-route .watch').isHidden(),'Clock shown before the start ring')
  log('Touch orbit, pinch, rotation and race controls passed')
}

// A first visit opens Manhattan on its summit and keeps it as the browser's
// city; the next visit opens it again from that. Runs before the Sunset City
// visits, whose release check counts what it fetched.
async function manhattan(){
  const page=await browser.newPage({viewport:{width:720,height:450},serviceWorkers:'block'})
  page.setDefaultTimeout(120000)
  const errors=[]
  const fail=problem=>{errors.push(problem);console.error(problem)}
  page.on('pageerror',e=>fail(e.stack||e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/WebGL: (?:INVALID|CONTEXT_LOST)|Could not load sound/i.test(m.text()))fail(m.text())
  })
  page.on('requestfailed',r=>fail(pathOf(r)+' '+r.failure()?.errorText))
  page.on('response',r=>{if(r.status()>=400)fail(r.status()+' '+pathOf(r));else fetched.add(pathOf(r))})
  page.on('crash',()=>fail('Browser tab crashed'))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin===root.origin||edge&&isBeacon(url))return route.continue()
    fail('Unexpected external request to '+url.origin)
    return route.abort()
  })
  await page.addInitScript(observe)
  try{
    for(const visit of ['first','stored']){
      assert.equal(await page.evaluate(()=>localStorage.getItem('swing-map')).catch(()=>null),visit==='first'?null:'manhattan')
      assert((await page.goto(root.href)).ok())
      await page.waitForFunction(()=>document.querySelector('#dawn.ready,#dawn.error'))
      assert.deepEqual(errors,[])
      assert.equal(await page.locator('#dawn-message').textContent(),'')
      await page.locator('#dawn').waitFor({state:'hidden'})
      const summit=await eye(page)
      assert(summit[1]>island.y-1&&Math.hypot(summit[0]-island.x,summit[2]-island.z)<9,
        'Expected the '+visit+' view on Manhattan\'s summit, got '+summit)
      assert.equal(await page.evaluate(()=>localStorage.getItem('swing-map')),'manhattan')
    }
    await screen(page,'manhattan')
    assert.deepEqual(errors,[])
    log('Manhattan first and stored visits passed')
  }finally{
    await page.close()
  }
}

let server
try{
  if(local){
    const {serve}=await import('../scripts/serve.mjs')
    server=await serve(target,0)
    root.port=server.address().port
  }
  await checkShare()
  await manhattan()
  if(!touch)await visit(false)
  if(!minimal)await visit(true)
}finally{
  server?.close()
  await browser.close()
}
