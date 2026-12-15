// Measure the capture build: load phases, scene size, draw calls and the
// main-thread cost of a frame. Software WebGL makes real frame rates
// meaningless, so CPU time is taken with the draw calls stubbed out: the
// game still culls, sorts, animates and uploads, but nothing is rasterized.
import { chromium } from 'playwright-core'
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, join, extname } from 'node:path'
import { homedir } from 'node:os'
import { parseArgs } from 'node:util'

const {values,positionals}=parseArgs({allowPositionals:true,options:{
  help:{type:'boolean'},low:{type:'boolean'},profile:{type:'boolean'},alloc:{type:'boolean'},size:{type:'string',default:'640x360'},
  source:{type:'string',default:'out/capture'},query:{type:'string',default:''},runs:{type:'string'},
  frames:{type:'string',default:'240'}
}})
if(values.help||positionals.length>1){
  console.log(`Usage: node scripts/bench.mjs [LABEL] [--low] [--profile] [--alloc] [--size 640x360] [--frames 240]
       [--runs dive,pan,street|none] [--query quality=low]
Run after npm run capture. Writes out/bench/LABEL.json and prints a summary.
Reports load phases, heap, scene census, draw calls and triangles at fixed
stations, and per-frame CPU milliseconds (physics step and render submission)
over scripted runs with rasterization stubbed out. --profile also saves a
.cpuprofile per run for Chrome DevTools, and --alloc a sampled .heapprofile.`)
  process.exit(values.help?0:1)
}
const label=positionals[0]||'bench'
if(!/^[a-z0-9][-_.a-z0-9]*$/i.test(label))throw Error('Invalid label')
const root=resolve(values.source)
const dest=resolve('out/bench')
mkdirSync(dest,{recursive:true})
const [width,height]=values.size.split('x').map(Number)
const count=Number(values.frames)
const cache=join(homedir(),'.cache/ms-playwright')
const executablePath=process.env.CHROME||(existsSync(cache)&&readdirSync(cache)
  .filter(n=>n.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(n=>join(cache,n,'chrome-headless-shell-linux64/chrome-headless-shell')).find(f=>existsSync(f)))||undefined
const args=['--use-angle=swiftshader','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--enable-webgl',
  '--enable-precise-memory-info','--js-flags=--expose-gc']

const summit={position:[94,460,294],heading:Math.PI-2.8149,view:{yaw:-2.8149,pitch:.62,zoom:6.1}}
const repeat=(n,input)=>Array.from({length:n},()=>({input}))
// Each run starts from a reset, then replays fixed input at one step a frame.
const runs={
  // The opening move: leap from the tallest tower and swing down the avenue.
  dive:[{reset:true,...summit,steps:0},...repeat(count,{y:1,grip:true,locked:true})],
  // A full turn from the summit sees every district.
  pan:[{reset:true,...summit,view:{...summit.view,pitch:.3},steps:0},...repeat(count,{locked:true,dx:2*Math.PI/count})],
  // Sprint along the starting roofs and streets with a slow turn.
  street:[{reset:true,position:[-1.5,0,13.5],view:{yaw:0,pitch:.1},steps:0},...repeat(count,{y:1,run:true,locked:true,dx:.01})]
}
const stations={
  summit:{reset:true,...summit,steps:0},
  summitBack:{reset:true,...summit,view:{yaw:.33,pitch:.3,zoom:6.1},steps:0},
  studio:{reset:true,steps:0},
  street:{reset:true,position:[-1.5,0,13.5],view:{yaw:0,pitch:.1},steps:0}
}
const chosen=values.runs==='none'?[]:values.runs?values.runs.split(','):Object.keys(runs)

const out={label,size:values.size,low:!!values.low,query:values.query}
const browser=await chromium.launch({executablePath,args})
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
  page.on('console',msg=>{if(msg.type()==='error'&&!msg.text().includes('GPU stall'))errors.push(msg.text())})
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    const path=resolve(root,url.pathname==='/'?'index.html':'.'+url.pathname)
    if(url.origin!=='http://localhost'||!path.startsWith(root+'/')||!existsSync(path))return route.abort()
    const type={'.html':'text/html','.js':'application/javascript','.css':'text/css',
      '.woff':'font/woff','.woff2':'font/woff2','.mp3':'audio/mpeg'}
    return route.fulfill({path,contentType:type[extname(path)]||'application/octet-stream'})
  })
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Profiler.enable')
  await cdp.send('Profiler.setSamplingInterval',{interval:250})
  // Sample the heap while the city is built: phones fail on the peak, not the end.
  await page.addInitScript(()=>{
    window.__heapPeak=0
    setInterval(()=>{window.__heapPeak=Math.max(window.__heapPeak,performance.memory.usedJSHeapSize)},50)
  })
  const start=performance.now()
  if(values.profile)await cdp.send('Profiler.start')
  await page.goto('http://localhost/?proof'+(values.low?'&low':'')+(values.query?'&'+values.query:''))
  await page.waitForFunction(()=>window.study||document.querySelector('#dawn.error'),{},{timeout:300000})
  if(errors.length)throw Error(errors.join('\n'))
  if(values.profile)writeFileSync(join(dest,label+'-load.cpuprofile'),JSON.stringify((await cdp.send('Profiler.stop')).profile))
  out.readyMs=Math.round(performance.now()-start)
  out.load=await page.evaluate(()=>{
    const {ctx}=window.study,info=ctx.renderer.info
    const heapEndMB=Math.round(performance.memory.usedJSHeapSize/1048576)
    window.gc?.()
    return {
      heapEndMB,
      phases:Object.fromEntries(performance.getEntriesByType('measure').map(m=>[m.name,Math.round(m.duration)])),
      heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),
      heapPeakMB:Math.round(window.__heapPeak/1048576),
      geometries:info.memory.geometries,textures:info.memory.textures,programs:info.programs.length
    }
  })
  out.census=await page.evaluate(()=>{
    const {ctx}=window.study
    const geometries=new Set(),materials=new Set(),textures=new Set(),uncullable=[]
    let meshes=0,triangles=0,bufferBytes=0,textureBytes=0
    ctx.scene.traverse(o=>{
      if(!o.isMesh&&!o.isPoints&&!o.isLine)return
      meshes++
      if(!o.frustumCulled)uncullable.push(o.name||o.type)
      for(const m of [].concat(o.material)){
        materials.add(m)
        if(m.map)textures.add(m.map)
        for(const u of Object.values(m.uniforms||{}))if(u?.value?.isTexture)textures.add(u.value)
      }
      const g=o.geometry
      if(geometries.has(g))return
      geometries.add(g)
      const n=g.index?g.index.count:g.attributes.position?.count||0
      triangles+=n/3*(o.isInstancedMesh?o.count:1)
      // Static arrays are released after upload. Recover their size from the layout.
      for(const a of Object.values(g.attributes)){
        const width=a.array?.BYTES_PER_ELEMENT??(a.isFloat16BufferAttribute?2:a.normalized?(a.itemSize===3&&a.gpuType?1:2):4)
        bufferBytes+=a.count*a.itemSize*width
      }
      if(g.index)bufferBytes+=g.index.count*(g.index.array?.BYTES_PER_ELEMENT??(g.attributes.position.count>65535?4:2))
    })
    const largest=[]
    for(const t of textures){
      const w=t.image?.width||0,h=t.image?.height||0,d=t.image?.depth||1
      const bytes=w*h*d*(t.isDepthTexture?4:4)*(t.generateMipmaps&&!t.isDepthTexture?4/3:1)
      textureBytes+=bytes
      largest.push([t.name||'unnamed',w,h,d,Math.round(bytes/1048576)])
    }
    largest.sort((a,b)=>b[4]-a[4])
    return {meshes,geometries:geometries.size,materials:materials.size,triangles:Math.round(triangles),
      bufferMB:+(bufferBytes/1048576).toFixed(1),textures:textures.size,textureMB:+(textureBytes/1048576).toFixed(1),
      largest:largest.slice(0,12),uncullable}
  })
  out.stations={}
  for(const [name,frame] of Object.entries(stations)){
    const r=await page.evaluate(frame=>{
      window.study.draw(frame)
      const r=window.study.draw({steps:1})
      return {calls:r.calls,triangles:r.triangles}
    },frame)
    out.stations[name]=r
  }
  // From here on nothing is rasterized. Let the software rasterizer finish
  // the frames above first, or its backlog lands in the first timed run.
  await page.evaluate(()=>{
    const gl=window.study.ctx.renderer.getContext()
    gl.finish()
    gl.getError()
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])
      gl[name]=()=>{}
    const sizeOf=x=>x?.byteLength??0
    const sent=window.__sent={buffer:0,texture:0}
    const sub=gl.bufferSubData,data=gl.bufferData,tex=gl.texSubImage2D,tex3=gl.texSubImage3D
    gl.bufferSubData=function(target,offset,source,start,length){
      sent.buffer+=length?length*(source.BYTES_PER_ELEMENT||1):sizeOf(source)
      return sub.apply(this,arguments)
    }
    gl.bufferData=function(target,source){sent.buffer+=sizeOf(source);return data.apply(this,arguments)}
    gl.texSubImage2D=function(){
      const source=arguments[arguments.length-1]
      const pixels=typeof source==='number'?arguments[arguments.length-2]:source
      // A canvas or bitmap is a first upload, not per-frame traffic.
      if(arguments.length<9)return tex.apply(this,arguments)
      const channels={6403:1,36244:1,33319:2,33320:2,6407:3}[arguments[6]]??4
      sent.texture+=arguments[4]*arguments[5]*channels*(pixels?.BYTES_PER_ELEMENT??1)
      return tex.apply(this,arguments)
    }
    gl.texSubImage3D=function(){
      const pixels=[...arguments].reverse().find(x=>x?.byteLength)
      sent.texture+=sizeOf(pixels)
      return tex3.apply(this,arguments)
    }
  })
  out.runs={}
  for(const name of chosen){
    if(!runs[name])throw Error('Unknown run '+name)
    if(values.profile)await cdp.send('Profiler.start')
    if(values.alloc)await cdp.send('HeapProfiler.startSampling',{samplingInterval:2048,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true})
    const r=await page.evaluate(async frames=>{
      const {game,ctx}=window.study
      const step=game.step,render=game.render,sent=window.__sent
      let stepMs=0,renderMs=0
      game.step=function(){const a=performance.now();const v=step.apply(this,arguments);stepMs+=performance.now()-a;return v}
      game.render=function(){const a=performance.now();const v=render.apply(this,arguments);renderMs+=performance.now()-a;return v}
      const rows=[]
      // Time every world update on its own. The label is the start of its source.
      const {ticks}=ctx,spent=ticks.map(()=>0),originals=ticks.slice()
      ticks.forEach((fn,i)=>{
        ticks[i]=function(){const a=performance.now();fn.apply(this,arguments);spent[i]+=performance.now()-a}
      })
      const systems={world:0,shadow:0,draw:0}
      window.study.draw(frames[0])
      // Warm the code paths, then count from a collected heap.
      for(let i=1;i<20;i++)window.study.draw(frames[i])
      window.study.draw(frames[0])
      window.gc?.()
      spent.fill(0)
      let last=performance.memory.usedJSHeapSize,grown=0,collections=0
      for(let i=1;i<frames.length;i++){
        stepMs=renderMs=sent.buffer=sent.texture=0
        const record=window.study.draw(frames[i])
        const heap=performance.memory.usedJSHeapSize
        if(heap>last)grown+=heap-last
        else if(heap<last-65536)collections++
        last=heap
        rows.push([stepMs,renderMs,record.calls,record.triangles,sent.buffer,sent.texture])
        for(const key in systems)systems[key]+=window.study.perf.frame[key]
        if(i%30===0)await new Promise(resolve=>setTimeout(resolve,0))
      }
      game.step=step
      game.render=render
      originals.forEach((fn,i)=>{ticks[i]=fn})
      const count=frames.length-1
      for(const key in systems)systems[key]=+(systems[key]/count).toFixed(2)
      const updates=originals.map((fn,i)=>[+(spent[i]/count).toFixed(3),String(fn).replace(/\s+/g,' ').slice(0,90)])
        .sort((a,b)=>b[0]-a[0]).slice(0,14)
      return {rows,grown,collections,systems,updates}
    },runs[name])
    if(values.profile)writeFileSync(join(dest,label+'-'+name+'.cpuprofile'),JSON.stringify((await cdp.send('Profiler.stop')).profile))
    if(values.alloc)writeFileSync(join(dest,label+'-'+name+'.heapprofile'),
      JSON.stringify((await cdp.send('HeapProfiler.stopSampling')).profile))
    const column=i=>r.rows.map(row=>row[i]).sort((a,b)=>a-b)
    const stats=(values,digits=2)=>({
      mean:+(values.reduce((sum,x)=>sum+x,0)/values.length).toFixed(digits),
      p50:+values[values.length>>1].toFixed(digits),
      p95:+values[Math.floor(values.length*.95)].toFixed(digits),
      max:+values.at(-1).toFixed(digits)
    })
    out.runs[name]={frames:r.rows.length,stepMs:stats(column(0)),renderMs:stats(column(1)),
      calls:stats(column(2),0),triangles:stats(column(3),0),
      bufferKBperFrame:+(column(4).reduce((s,x)=>s+x,0)/r.rows.length/1024).toFixed(1),
      textureKBperFrame:+(column(5).reduce((s,x)=>s+x,0)/r.rows.length/1024).toFixed(1),
      heapKBperFrame:+(r.grown/1024/r.rows.length).toFixed(1),collections:r.collections,
      systems:r.systems,updates:r.updates}
  }
  if(errors.length)throw Error(errors.join('\n'))
}finally{
  await browser.close()
}
const bundle=join(root,'assets')
out.download=Object.fromEntries([...readdirSync(bundle).map(name=>['assets/'+name.replace(/-[\w-]{8}\./,'.'),
  readFileSync(join(bundle,name)).length]),...readdirSync(join(root,'scene')).map((name,i)=>['scene/'+i,
  readFileSync(join(root,'scene',name)).length])])
writeFileSync(join(dest,label+'.json'),JSON.stringify(out,null,1))
console.log(JSON.stringify(out,null,1))
