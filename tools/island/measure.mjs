// Measure the island on scripted routes: frame time, draw calls, triangles
// and memory, and what each kind of mesh costs. Run after `npm run capture`.
//
// A frame here is the game's own draw followed by a one-pixel read-back,
// so it waits for the graphics card. The phone profile is the light
// graphics setting in a tall window with the processor slowed threefold.
// Software WebGL (the default) gives honest counts and memory but
// meaningless frame times: pass --gpu on a machine with a graphics card.
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs'
import {extname,resolve,sep,join} from 'node:path'
import {once} from 'node:events'
import {homedir} from 'node:os'
import {parseArgs} from 'node:util'

const {values} = parseArgs({options:{
  help:{type:'boolean'},source:{type:'string',default:'out/capture'},profile:{type:'string',default:'phone'},
  routes:{type:'string',default:'start,fifth,swing,village'},fps:{type:'string',default:'60'},throttle:{type:'string'},
  size:{type:'string'},gpu:{type:'boolean'},limit:{type:'string'},out:{type:'string',default:'out/measure'},label:{type:'string',default:'island'}
}})
if (values.help) {
  console.log(`Usage: node tools/island/measure.mjs [--profile phone|desktop] [--routes start,fifth,swing,village]
       [--gpu] [--fps 60] [--throttle 3] [--size 713x1543] [--limit FRAMES] [--source out/capture] [--out out/measure] [--label island]
Flies the routes and prints, a route: frame milliseconds (median, p95, worst, frames over 50 ms; tile arrivals and
light bakes apart), draw calls, triangles, page memory, then the draws and triangles of each kind of mesh at the
route's end, and whether the budgets hold. Writes out/measure/LABEL.json.
Routes: start (the opening view, held), fifth (up the avenue at 45 m/s, 60 m up), swing (through Midtown between
20 and 150 m), village (along a street at walking height). CHROME names another browser binary.`)
  process.exit(0)
}

// What the light graphics setting must hold to on the phone profile.
const BUDGET = {heapMB:300,triangles:1.0e6,calls:100,frameMs:50}

const STREET = -19.2, UP = Math.PI/2, DOWN = -Math.PI/2
const ROUTES = {
  start:{hold:240,at:'summit',yaw:DOWN},
  fifth:{legs:[{from:[-1500,70],to:[1500,70],y:STREET+60,speed:45,yaw:UP}]},
  swing:{legs:[{from:[-300,-225],to:[900,-225],y:{mid:STREET+85,swing:65,period:420},speed:32,yaw:UP},
    {from:[900,236],to:[-300,236],y:{mid:STREET+85,swing:65,period:420},speed:32,yaw:DOWN}]},
  village:{legs:[{from:[-2400,-224],to:[-1800,-224],y:STREET+1.8,speed:12,yaw:UP,pitch:.12}]}
}
// The frames of a route: a reset at the start of each leg, then one warp a frame.
function frames(route,fps) {
  if (route.hold) return [{reset:true,position:route.at,heading:Math.PI+route.yaw,view:{yaw:route.yaw,pitch:.3,zoom:6.1},steps:1},
    ...Array.from({length:Math.round(route.hold*fps/60)},() => ({steps:1}))]
  const list = []
  let run = 0
  for (const leg of route.legs) {
    const d = [leg.to[0]-leg.from[0],leg.to[1]-leg.from[1]], len = Math.hypot(...d), n = Math.ceil(len/leg.speed*fps)
    const y = s => typeof leg.y === 'number' ? leg.y : leg.y.mid-leg.y.swing*Math.cos(2*Math.PI*(run+s)/leg.y.period)
    const at = k => [leg.from[0]+d[0]*k/n,y(len*k/n),leg.from[1]+d[1]*k/n]
    list.push({reset:true,position:at(0),heading:Math.PI+leg.yaw,view:{yaw:leg.yaw,pitch:leg.pitch ?? .25,zoom:6.1},steps:1,leg:true})
    for (let k = 1; k <= n; k++) list.push({warp:at(k),velocity:[d[0]/len*leg.speed,0,d[1]/len*leg.speed],steps:Math.max(1,Math.round(60/fps))})
    run += len
  }
  return list
}

const root = resolve(values.source)
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}
const server = createServer(async (req,res) => {
  try {
    const path = new URL(req.url,'http://127.0.0.1').pathname
    const file = resolve(root,path.endsWith('/') ? '.'+path+'index.html' : '.'+path)
    if (req.method === 'GET' && file.startsWith(root+sep)) {
      const bytes = await readFile(file)
      res.writeHead(200,{'Content-Type':types[extname(file)] ?? 'application/octet-stream','Cache-Control':'no-store','Content-Length':bytes.length})
      res.end(bytes)
      return
    }
  } catch {}
  res.writeHead(404).end()
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin = 'http://127.0.0.1:'+server.address().port

const quantile = (a,p) => { const s = a.slice().sort((x,y) => x-y); return s.length ? s[Math.min(s.length-1,Math.floor(s.length*p))] : null }
const round = v => v == null ? null : Math.round(v*10)/10

// In the page: what one frame draws after culling, by kind of mesh.
const audit = () => {
  const {ctx} = window.study, drawn = {}, hooked = []
  ctx.scene.traverse(o => {
    const g = o.geometry
    if (!g || !(o.isMesh || o.isPoints || o.isLine)) return
    const key = (o.name || o.material?.name || o.type).replace(/Island -?\d+,-?\d+ · /,'tile · ').replace(/(landmark(?: far)?) · .*/,'$1').replace(/ · level \d/,'')
    const before = o.onBeforeRender
    hooked.push([o,before,Object.hasOwn(o,'onBeforeRender')])
    o.onBeforeRender = function (...a) {
      const d = drawn[key] ??= {draws:0,triangles:0}
      const range = Number.isFinite(g.drawRange.count) ? g.drawRange.count : g.index ? g.index.count : g.attributes.position?.count ?? 0
      d.draws++
      d.triangles += Math.round(range/3*(o.isInstancedMesh ? o.count : 1))
      return before.apply(this,a)
    }
  })
  window.study.draw({steps:0})
  for (const [o,before,own] of hooked) { if (own) o.onBeforeRender = before; else delete o.onBeforeRender }
  return {drawn,props:ctx.island?.props ?? null,tiles:ctx.island?.tiles.size ?? 0}
}

const phone = values.profile !== 'desktop'
const [width,height] = (values.size ?? (phone ? '713x1543' : '1600x900')).split('x').map(Number)
const cache = join(homedir(),'.cache/ms-playwright')
const executablePath = process.env.CHROME || (!values.gpu && existsSync(cache) && readdirSync(cache)
  .filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(n => join(cache,n,'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync)) || undefined
const args = values.gpu ? ['--enable-gpu','--ignore-gpu-blocklist','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface'] :
  ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage']
const browser = await chromium.launch({executablePath,...values.gpu && !executablePath ? {channel:'chromium'} : {},
  args:[...args,'--enable-precise-memory-info','--js-flags=--expose-gc']})
const result = {label:values.label,profile:phone ? 'phone' : 'desktop',size:width+'x'+height,gpu:!!values.gpu,routes:{}}
let failed = false
try {
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'})
  const cdp = await page.context().newCDPSession(page)
  const rate = Number(values.throttle ?? (phone ? 3 : 1))
  if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate',{rate})
  await page.route('**/*',r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort())
  const errors = []
  page.on('pageerror',e => errors.push(String(e.stack || e.message).slice(0,800)))
  // The highest the page's memory reaches, sampled from inside the page.
  await page.addInitScript(() => {
    window.__peak = 0
    setInterval(() => { window.__peak = Math.max(window.__peak,performance.memory.usedJSHeapSize) },25)
  })
  // Memory after a collection: objects plus the buffers they hold.
  const heap = async () => {
    await cdp.send('HeapProfiler.collectGarbage')
    const h = await cdp.send('Runtime.getHeapUsage')
    return round((h.usedSize+(h.backingStorageSize ?? 0))/1e6)
  }
  await page.goto(origin+'/?proof&map=manhattan'+(phone ? '&low' : ''),{waitUntil:'domcontentloaded'})
  await page.waitForFunction(() => typeof window.study?.draw === 'function' || !!document.querySelector('#dawn.error'),null,{timeout:600_000,polling:100})
  if (!await page.evaluate(() => typeof window.study?.draw === 'function')) throw new Error('The scene did not load: '+errors.join('\n'))
  result.renderer = await page.evaluate(() => {
    const gl = document.querySelector('#scene').getContext('webgl2'), d = gl.getExtension('WEBGL_debug_renderer_info')
    return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : null
  })
  result.load = {peakMB:round(await page.evaluate(() => window.__peak/1e6)),heapMB:await heap()}
  console.log(`${result.profile} ${result.size} on ${result.renderer}\nload: memory peak ${result.load.peakMB} MB, ${result.load.heapMB} MB after`)
  for (const name of values.routes.split(',').filter(Boolean)) {
    if (!ROUTES[name]) throw new Error('No route named '+name)
    let list = frames(ROUTES[name],Number(values.fps))
    if (values.limit) list = list.slice(0,Number(values.limit))
    await page.evaluate(() => { window.__peak = 0 })
    const res = await page.evaluate(async list => {
      const {ctx} = window.study, gl = document.querySelector('#scene').getContext('webgl2'), px = new Uint8Array(4)
      // A task, not a timer: the next frame starts as soon as this one is done.
      const next = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) })
      const state = () => ctx.island ? [ctx.island.shown,ctx.island.bakes] : [0,0]
      const ms = [],calls = [],triangles = [],arrive = [],bake = [],legs = [],heap = []
      let prev = state()
      for (let i = 0; i < list.length; i++) {
        await next()
        const f = list[i]
        if (f.position === 'summit') f.position = ctx.summit.position
        if (f.leg) legs.push(i)
        const t = performance.now()
        const r = window.study.draw(f)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
        ms.push(performance.now()-t)
        calls.push(r.calls)
        triangles.push(r.triangles)
        const now = state()
        arrive.push(now[0]-prev[0])
        bake.push(now[1]-prev[1])
        prev = now
        if (i%10 === 0) heap.push(performance.memory.usedJSHeapSize/1e6)
      }
      return {ms,calls,triangles,arrive,bake,legs,heap,peakMB:window.__peak/1e6}
    },list)
    // The frames just after a leg starts (a teleport) are left out.
    const skip = new Set(res.legs.flatMap(i => Array.from({length:20},(_,k) => i+k)))
    const rows = res.ms.map((v,i) => ({i,v,arrive:res.arrive[i],bake:res.bake[i]})).filter(x => !skip.has(x.i))
    const ms = rows.map(x => x.v), arrivals = rows.filter(x => x.arrive > 0).map(x => x.v), bakes = rows.filter(x => x.bake > 0).map(x => x.v)
    const route = result.routes[name] = {frames:rows.length,
      frame:{median:round(quantile(ms,.5)),p95:round(quantile(ms,.95)),worst:round(Math.max(...ms)),over:ms.filter(v => v > BUDGET.frameMs).length},
      arrivals:{count:arrivals.length,median:round(quantile(arrivals,.5)),worst:round(Math.max(0,...arrivals))},
      bakes:{count:bakes.length,median:round(quantile(bakes,.5)),worst:round(Math.max(0,...bakes))},
      calls:{median:quantile(res.calls,.5),p95:quantile(res.calls,.95)},
      triangles:{median:quantile(res.triangles,.5),p95:quantile(res.triangles,.95)},
      heapMB:{median:round(quantile(res.heap,.5)),peak:round(res.peakMB),settled:await heap()}}
    route.audit = await page.evaluate(audit)
    console.log(`\n${name}: ${route.frames} frames`)
    console.log(`  frame ms    median ${route.frame.median}  p95 ${route.frame.p95}  worst ${route.frame.worst}  over ${BUDGET.frameMs} ms: ${route.frame.over}`)
    console.log(`  arrivals    ${route.arrivals.count}: median ${route.arrivals.median} worst ${route.arrivals.worst} ms    light bakes ${route.bakes.count}: median ${route.bakes.median} worst ${route.bakes.worst} ms`)
    console.log(`  draw calls  median ${route.calls.median}  p95 ${route.calls.p95}    triangles median ${(route.triangles.median/1e6).toFixed(2)} M  p95 ${(route.triangles.p95/1e6).toFixed(2)} M`)
    console.log(`  memory MB   median ${route.heapMB.median}  peak ${route.heapMB.peak}  settled ${route.heapMB.settled}`)
    const kinds = Object.entries(route.audit.drawn).sort((a,b) => b[1].triangles-a[1].triangles)
    for (const [kind,d] of kinds.slice(0,24)) console.log(`    ${kind.padEnd(38)} draws ${String(d.draws).padStart(3)}  triangles ${String(d.triangles).padStart(8)}`)
    if (phone) {
      const checks = [['memory',route.heapMB.peak,BUDGET.heapMB,'MB'],['triangles',route.triangles.median,BUDGET.triangles,''],
        ['draw calls',route.calls.median,BUDGET.calls,''],...values.gpu ? [['frames over '+BUDGET.frameMs+' ms',route.frame.over,0,'']] : []]
      for (const [what,got,most,unit] of checks) {
        const ok = got <= most
        if (!ok) failed = true
        console.log(`  ${ok ? 'within' : 'OVER  '} budget: ${what} ${got}${unit && ' '+unit} of ${most}${unit && ' '+unit}`)
      }
    }
  }
  if (errors.length) { result.errors = errors.slice(0,10); console.log('\npage errors:\n'+result.errors.join('\n')) }
} finally {
  await browser.close()
  server.close()
}
const dest = resolve(values.out)
mkdirSync(dest,{recursive:true})
writeFileSync(join(dest,values.label+'.json'),JSON.stringify(result,null,1))
process.exitCode = failed ? 2 : 0
