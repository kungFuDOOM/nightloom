// Screenshot a served build in headless Chromium (software WebGL).
//   node test/shot.mjs URL OUT.png [--swing] [--pause] [--clean] [--wait ms]
// --clean hides the interface, for the share card (scripts/brand.mjs).
// Waits for the loading screen to finish (#dawn.ready), prints console
// errors, and with --swing holds W+E to leap off the roof onto a line.
import {chromium} from 'playwright-core'
import {existsSync,readdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'

const [url,out]=process.argv.slice(2)
const swing=process.argv.includes('--swing')
const pause=process.argv.includes('--pause')
const clean=process.argv.includes('--clean')
const waitAt=process.argv.indexOf('--wait')
const settle=waitAt>0?+process.argv[waitAt+1]:4000
const cache=join(homedir(),'.cache/ms-playwright')
const executablePath=process.env.CHROME||readdirSync(cache).filter(n=>n.startsWith('chromium-')).sort().reverse()
  .map(n=>join(cache,n,'chrome-linux/chrome')).find(existsSync)
const browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader',
  '--disable-dev-shm-usage','--enable-webgl','--ignore-gpu-blocklist']})
const [vw,vh]=(process.env.VIEW||'1280x720').split('x').map(Number)
const page=await browser.newPage({viewport:{width:vw,height:vh}})
const errors=[]
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('pageerror',e=>errors.push(String(e)))
const t0=Date.now()
await page.goto(url)
await page.waitForSelector('#dawn.ready,#dawn.error',{timeout:600000}).catch(e=>errors.push('load: '+e.message))
console.log('loaded in',((Date.now()-t0)/1000).toFixed(1)+'s', await page.$('#dawn.error')?'ERROR':'ok')
await page.waitForTimeout(settle)
if(swing){
  await page.mouse.click(640,360)
  await page.keyboard.down('KeyW')
  await page.keyboard.down('KeyE')
  await page.waitForTimeout(+process.env.SWING_MS||5000)
}
if(clean)await page.addStyleTag({content:'.ink-route,.ink-controls,.ink-city,.ink-live,#loom-pops{display:none!important}'})
await page.screenshot({path:out,timeout:600000})
if(pause){
  // Then the pause card, from the keyboard.
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1500)
  await page.screenshot({path:out.replace(/\.png$/,'-pause.png'),timeout:600000})
}
console.log('saved',out)
console.log(errors.length?'console errors:\n'+errors.join('\n'):'no console errors')
await browser.close()
