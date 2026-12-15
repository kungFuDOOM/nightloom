import { chromium } from 'playwright-core'
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve,join,extname } from 'node:path'
import { homedir } from 'node:os'
import { parseArgs } from 'node:util'

const {values,positionals}=parseArgs({
  allowPositionals:true,options:{
    low:{type:'boolean'},help:{type:'boolean'},footing:{type:'boolean'},size:{type:'string',default:'1200x675'},
    select:{type:'string'},source:{type:'string',default:'out/capture'}
  }})
if(values.help||positionals.length!==(values.footing?0:2)){
  console.log(`Usage: node scripts/replay.mjs LABEL FRAMES [--size 1200x675] [--low] [--select 0,2]
       node scripts/replay.mjs --footing [--size 800x450] [--low]
Use --footing to check camera-relative movement and climbs on the actual city geometry.
Run after npm run capture. Saves WebGL images and JSONL metrics under out/replay/LABEL.
FRAMES is a JSON array of {steps,input} or @filename.json. One step = 1/60 s.
Tick fields: x, y (forward), run, jump, grip, dive, dx, dy, zoom. Camera deltas are per tick.
An explicit ticks array replaces steps and input. Optional frame.sound records the full cue sheet.
A frame with reset:true can also set position:[x,y,z], heading, view:{yaw,pitch,zoom}, start.
Example: node scripts/replay.mjs sunset '[{"steps":0},{"steps":60,"input":{"grip":true}}]'`)
  process.exit(values.help?0:1)
}

const [name='footing',frames='[]']=positionals
if(!/^[a-z0-9][-_.a-z0-9/]*$/i.test(name)||name.includes('..'))throw Error('Invalid capture name')
const list=JSON.parse(frames.startsWith('@')?readFileSync(frames.slice(1),'utf8'):frames)
const poses=Array.isArray(list)?list:[list]
const dest=resolve('out/replay/',name)
const root=resolve(values.source)
const [width,height]=values.size.split('x').map(Number)
const selected=values.select?new Set(values.select.split(',').map(Number)):null
if(!values.footing)mkdirSync(dest,{recursive:true})
const cache=join(homedir(),'.cache/ms-playwright')
const executablePath=process.env.CHROME||(existsSync(cache)&&readdirSync(cache)
  .filter(n=>n.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(n=>join(cache,n,'chrome-headless-shell-linux64/chrome-headless-shell')).find(f=>existsSync(f)))||undefined
const args=['--use-angle=swiftshader','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--enable-webgl']
const browser=await chromium.launch({executablePath,args})
const start=performance.now()
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
  page.on('console',msg=>{
    if(msg.type()==='error')errors.push(msg.text())
    if(!msg.text().includes('GPU stall'))console.log(msg.type(),msg.text().slice(0,1600))
  })
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    const path=resolve(root,url.pathname==='/'?'index.html':'.'+url.pathname)
    if(url.origin!=='http://localhost'||!path.startsWith(root+'/')||!existsSync(path))return route.abort()
    const type={'.html':'text/html','.js':'application/javascript','.css':'text/css',
      '.woff':'font/woff','.woff2':'font/woff2','.mp3':'audio/mpeg'}
    return route.fulfill({path,contentType:type[extname(path)]||'application/octet-stream'})
  })
  await page.goto('http://localhost/?proof'+(values.low?'&low':''))
  await page.waitForFunction(()=>window.study||document.querySelector('#dawn.error'),{},{timeout:150000})
  if(errors.length)throw Error(errors.join('\n'))
  console.log('Ready in',Math.round(performance.now()-start),'ms')
  if(values.footing){
    const {checkFooting}=await import('../test/footing.mjs')
    await checkFooting(page)
    if(errors.length)throw Error(errors.join('\n'))
    console.log('Camera-relative movement, awning, fire escape, freight rail, curved facade and sawtooth roofs passed')
  }
  const results=[]
  for(let i=0;i<poses.length;i++){
    const capture=!selected||selected.has(i)
    const {record,png,error}=await page.evaluate(({pose,capture})=>{
      const record=window.study.draw(pose)
      const canvas=document.querySelector('#scene')
      return {record,png:capture?canvas.toDataURL().split(',')[1]:undefined,error:canvas.getContext('webgl2').getError()}
    },{pose:poses[i],capture})
    if(error||errors.length)throw Error('GL '+error+' '+errors.join('\n'))
    const file=String(i).padStart(4,'0')
    results.push(JSON.stringify(record))
    if(png)writeFileSync(join(dest,file+'.png'),Buffer.from(png,'base64'))
    console.log(file,record.t.toFixed(2),record.mode.padEnd(6),record.position.map(x=>x.toFixed(1)).join(' '),
      'cam',record.arm.toFixed(2),'draws',record.calls,record.triangles)
  }
  if(!values.footing)writeFileSync(join(dest,'frames.jsonl'),results.join('\n')+'\n')
}finally{
  await browser.close()
}
