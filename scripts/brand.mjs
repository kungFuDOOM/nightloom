// Make the NIGHTLOOM share card and icons from a clean in-game screenshot
// (node test/shot.mjs URL SHOT.png --clean).
//   node scripts/brand.mjs SHOT.png [heroX heroY]
// share/card.jpg (1200x630): the shot with the title in an inked comic
// panel, set in the game's own type, rendered in headless Chromium.
// share/icon-16/32/48.png and icon-512.jpg: an amber "N" thread mark in an
// octagon, over a square crop round the hero for the large one.
import sharp from 'sharp'
import {chromium} from 'playwright-core'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
const [shot,hx='640',hy='360']=process.argv.slice(2)
const ink='#07060b',char='#121118',amber='#ffb22e'
const font=(pkg,file)=>'data:font/woff2;base64,'+readFileSync(resolve('node_modules/@fontsource',pkg,'files',file)).toString('base64')
const bg='data:image/png;base64,'+(await sharp(shot).resize(1200,630,{fit:'cover'}).png().toBuffer()).toString('base64')
const html=`<!doctype html><style>
@font-face{font-family:Bangers;src:url(${font('bangers','bangers-latin-400-normal.woff2')})}
@font-face{font-family:Chakra;font-weight:700;src:url(${font('chakra-petch','chakra-petch-latin-700-normal.woff2')})}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:url(${bg}) center/cover}
.shade{position:absolute;inset:0;background:radial-gradient(circle,#07060b55 1.6px,transparent 2.2px) 0 0/9px 9px;
  mask-image:linear-gradient(0deg,#000 0,transparent 45%);-webkit-mask-image:linear-gradient(0deg,#000 0,transparent 45%)}
.panel{position:absolute;left:52px;bottom:58px;padding:18px 40px 12px;transform:rotate(-1.5deg);
  background:radial-gradient(circle,#ffb22e26 1.3px,transparent 1.8px) 0 0/8px 8px,linear-gradient(165deg,#26225a,#17152f 60%,${char});
  border:4px solid ${ink};box-shadow:11px 11px 0 #e2487f,11px 11px 0 4px ${ink}}
h1{margin:0;font:400 128px/1 Bangers;letter-spacing:.06em;color:${amber};-webkit-text-stroke:4px ${ink};paint-order:stroke fill;
  text-shadow:6px 6px 0 ${ink},10px 10px 0 #38c9b466}
p{position:absolute;left:96px;bottom:32px;margin:0;padding:9px 20px 8px;transform:rotate(1.5deg);
  font:700 25px/1 Chakra;letter-spacing:.12em;text-transform:uppercase;color:${char};background:${amber};
  border:3px solid ${ink};box-shadow:5px 5px 0 ${ink}}
.tag{position:absolute;right:40px;top:36px;padding:8px 16px;font:700 20px/1 Chakra;letter-spacing:.2em;
  color:${char};background:#38c9b4;border:3px solid ${ink};box-shadow:5px 5px 0 ${ink};transform:rotate(2deg)}
</style><div class="shade"></div><div class="tag">FREE IN YOUR BROWSER</div>
<div class="panel"><h1>NIGHTLOOM</h1></div><p>Spin amber silk across the city at night</p>`
const cache=join(homedir(),'.cache/ms-playwright')
const executablePath=process.env.CHROME||readdirSync(cache).filter(n=>n.startsWith('chromium-')).sort().reverse()
  .map(n=>join(cache,n,'chrome-linux/chrome')).find(existsSync)
const browser=await chromium.launch({executablePath})
const page=await browser.newPage({viewport:{width:1200,height:630}})
await page.setContent(html)
await page.evaluate(()=>document.fonts.ready)
const card=await page.screenshot({type:'png'})
await browser.close()
await sharp(card).jpeg({quality:88,mozjpeg:true}).toFile('share/card.jpg')

const meta=await sharp(shot).metadata()
const side=Math.min(meta.width,meta.height,380)
const left=Math.max(0,Math.min(meta.width-side,+hx-side/2)),top=Math.max(0,Math.min(meta.height-side,+hy-side/2))
const oct='M30 3h40l27 27v40L70 97H30L3 70V30z'
const mark=(s,back)=>Buffer.from(`<svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  ${back?`<rect width="100" height="100" fill="${char}" fill-opacity=".3"/>`:`<rect width="100" height="100" fill="${char}"/><path d="${oct}" fill="#26225a" stroke="${ink}" stroke-width="5"/>`}
  <path d="M27 80V20l46 60V20" transform="translate(4 4)" fill="none" stroke="${ink}" stroke-width="15" stroke-linejoin="miter" stroke-linecap="square"/>
  <path d="M27 80V20l46 60V20" fill="none" stroke="${ink}" stroke-width="17" stroke-linejoin="miter" stroke-linecap="square"/>
  <path d="M27 80V20l46 60V20" fill="none" stroke="${amber}" stroke-width="9" stroke-linejoin="miter" stroke-linecap="square"/></svg>`)
const crop=await sharp(shot).extract({left:Math.round(left),top:Math.round(top),width:side,height:side}).resize(512,512).toBuffer()
await sharp(crop).composite([{input:mark(512,true)}]).removeAlpha().jpeg({quality:90}).toFile('share/icon-512.jpg')
for(const s of [16,32,48]){
  // Small sizes: the mark alone reads better than the scene.
  await sharp(mark(s,false)).flatten({background:char}).png().toFile(`share/icon-${s}.png`)
}
console.log('share/ updated')
