// Make the NIGHTLOOM share card and icons from an in-game screenshot.
//   node scripts/brand.mjs SHOT.png [heroX heroY]
// share/card.jpg (1200x630, title over the shot) and share/icon-16/32/48.png,
// icon-512.jpg (a square crop round the hero with an amber "N" thread mark).
import sharp from 'sharp'
const [shot,hx='640',hy='360']=process.argv.slice(2)
const ink='#14112a',amber='#ffb347'
const meta=await sharp(shot).metadata()
const title=(w,h)=>Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink}" stop-opacity=".0"/>
  <stop offset=".62" stop-color="${ink}" stop-opacity=".15"/><stop offset="1" stop-color="${ink}" stop-opacity=".9"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <text x="60" y="${h-92}" font-family="Barlow Condensed, Impact, sans-serif" font-style="italic" font-weight="800"
    font-size="118" letter-spacing="6" fill="${amber}" stroke="${ink}" stroke-width="5" paint-order="stroke">NIGHTLOOM</text>
  <text x="66" y="${h-46}" font-family="Barlow, sans-serif" font-weight="600" font-size="30" fill="#ffe7c4">Spin amber silk through a painted city at night</text>
</svg>`)
await sharp(shot).resize(1200,630,{fit:'cover'}).composite([{input:title(1200,630)}]).jpeg({quality:88,mozjpeg:true}).toFile('share/card.jpg')
const side=Math.min(meta.width,meta.height,380)
const left=Math.max(0,Math.min(meta.width-side,+hx-side/2)),top=Math.max(0,Math.min(meta.height-side,+hy-side/2))
const mark=s=>Buffer.from(`<svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="${ink}" fill-opacity=".35"/>
  <path d="M22 84V18l56 64V16" fill="none" stroke="${ink}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M22 84V18l56 64V16" fill="none" stroke="${amber}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/></svg>`)
const crop=await sharp(shot).extract({left:Math.round(left),top:Math.round(top),width:side,height:side}).resize(512,512).toBuffer()
await sharp(crop).composite([{input:mark(512)}]).removeAlpha().jpeg({quality:90}).toFile('share/icon-512.jpg')
for(const s of [16,32,48]){
  // Small sizes: the mark alone reads better than the scene.
  await sharp({create:{width:s,height:s,channels:3,background:ink}}).composite([{input:await sharp(mark(s)).png().toBuffer()}])
    .png().toFile(`share/icon-${s}.png`)
}
console.log('share/ updated')
