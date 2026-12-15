// Build the city on both paths of the capture build and check they make the
// same world: districts built in workers (the default) and every district on
// the main thread (?workers=0), and again as a browser without offscreen
// canvases would. Compares every vertex and index buffer sent to WebGL, the
// offloaded districts' atlases, the 3D light texture, the collision shapes
// and the scene's structure (order, names, materials). Run after npm run capture.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

// The districts the build sends to workers, as listed in their module.
const listed=readFileSync(new URL('../src/world/offloaded.js',import.meta.url),'utf8').match(/builders=\{([^}]*)\}/)
const names=listed[1].split(',').map(s=>s.trim()).filter(Boolean)
const root=fileURLToPath(new URL('../out/capture',import.meta.url))
assert(existsSync(join(root,'index.html')),'Run npm run capture first')
const cache=join(homedir(),'.cache/ms-playwright')
const executablePath=process.env.CHROME||(existsSync(cache)&&readdirSync(cache)
  .filter(n=>n.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(n=>join(cache,n,'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync))||undefined
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css',
  '.woff':'font/woff','.woff2':'font/woff2','.mp3':'audio/mpeg'}
const server=createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname
    const file=resolve(root,path==='/'?'index.html':'.'+path)
    if(!file.startsWith(root+sep))throw new Error('outside')
    const bytes=await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
    res.end(bytes)
  }catch{
    res.writeHead(404).end()
  }
}).listen(0,'127.0.0.1')
await new Promise(r=>server.once('listening',r))
const origin='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath,
  args:['--use-angle=swiftshader','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--enable-webgl']})

// Hash every buffer and 3D texture as WebGL receives it, in any order.
function observe(bare){
  // An older browser: no offscreen canvas, so no workers either.
  if(bare)delete window.OffscreenCanvas
  const Offscreen=window.OffscreenCanvas
  window.uploads=new Map()
  window.atlases=new Map()
  let hashes=window.uploads
  const add=data=>{
    if(!data||!ArrayBuffer.isView(data)||!data.byteLength)return
    const b=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
    let h=2166136261
    for(let i=0;i<b.length;i++)h=Math.imul(h^b[i],16777619)
    h=(h>>>0)+':'+b.length
    hashes.set(h,(hashes.get(h)||0)+1)
  }
  const proto=WebGL2RenderingContext.prototype
  for(const [name,at] of [['bufferData',1],['texImage3D',9]]){
    const original=proto[name]
    proto[name]=function(...args){
      add(args[at])
      return original.apply(this,args)
    }
  }
  // The districts that can build in a worker draw their atlases on offscreen
  // canvases on both paths: hash their pixels. (Other districts draw on page
  // canvases, the same way on both paths, and some of those vary from load
  // to load in software rendering.)
  for(const name of ['texImage2D','texSubImage2D']){
    const original=proto[name]
    proto[name]=function(...args){
      const source=args[args.length-1]
      if(Offscreen&&source instanceof Offscreen){
        const copy=document.createElement('canvas')
        copy.width=source.width
        copy.height=source.height
        const paint=copy.getContext('2d')
        paint.drawImage(source,0,0)
        hashes=window.atlases
        add(paint.getImageData(0,0,source.width,source.height).data)
        hashes=window.uploads
      }
      return original.apply(this,args)
    }
  }
}

function summary(){
  const {ctx,perf}=window.study
  let structure=2166136261
  const text=[]
  ctx.scene.traverse(o=>{
    const m=o.material
    text.push([o.type,o.name,o.visible,o.renderOrder,o.castShadow,o.frustumCulled,
      m?.type,m?.name,JSON.stringify(m?.defines),Object.keys(m?.uniforms??{}).join(),m?.side,m?.transparent].join('|'))
  })
  const joined=text.join('\n')
  for(let i=0;i<joined.length;i++)structure=Math.imul(structure^joined.charCodeAt(i),16777619)
  return {uploads:[...window.uploads].sort(),atlases:[...window.atlases].sort(),collision:ctx.collision,objects:text.length,
    structure:(structure>>>0).toString(16),text,spans:Object.keys(perf.spans)}
}

async function build(query,bare=false){
  const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1})
  page.setDefaultTimeout(600000)
  const errors=[],warnings=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='warning')warnings.push(m.text())})
  await page.addInitScript(observe,bare)
  await page.goto(origin+'/?proof'+query)
  await page.waitForFunction(()=>window.study||document.querySelector('#dawn.error'))
  assert.deepEqual(errors,[],'Errors while building with '+(query||'workers'))
  const result=await page.evaluate(summary)
  await page.close()
  return {...result,warnings}
}

try{
  const away=await build('')
  const home=await build('&workers=0')
  // Without offscreen canvases the atlases are drawn on page canvases, which
  // may smooth edges differently: everything else must still match.
  const bare=await build('',true)
  for(const name of names)
    assert(away.spans.some(s=>s.startsWith('add '+name+' (worker')),name+' was not built in a worker: '+
      away.warnings.join(' / '))
  assert(!home.spans.some(s=>s.includes('(worker')),'?workers=0 still used a worker')
  assert(!bare.spans.some(s=>s.includes('(worker')),'A browser without offscreen canvases used a worker')
  for(const [path,other] of [['?workers=0',home],['no offscreen canvas',bare]]){
    assert.equal(other.collision,away.collision,'Collision shapes differ: workers and '+path)
    assert.equal(other.objects,away.objects,'Object count differs: workers and '+path)
    const first=away.text.findIndex((line,i)=>line!==other.text[i])
    assert.equal(other.structure,away.structure,'Scene order, names or materials differ: workers and '+path+
      ', first at object '+first+':\n  '+away.text[first]+'\n  '+other.text[first])
    assert.deepEqual(other.uploads,away.uploads,'Vertex buffers or the light texture differ: workers and '+path)
  }
  assert(away.atlases.length,'No offscreen atlases seen')
  assert.deepEqual(home.atlases,away.atlases,'Atlases differ: workers and ?workers=0')
  console.log('Workers, main thread and no offscreen canvas built the same world:',names.join(', '),
    '| collision',away.collision,'|',away.uploads.length,'distinct buffers |',away.atlases.length,'atlases |',
    away.objects,'objects')
}finally{
  await browser.close()
  server.close()
}
