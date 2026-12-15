// The picture a player shares: the finish frame, the time and where to play.
import { course } from './chosen.js'
import { time } from './hud.js'
import { cityName } from '../../map.js'

const W = 1200, H = 630
const face = "'Barlow Condensed',sans-serif"
// A shared run always points at the game's own address, from wherever it was played.
const home = __SITE__
export const site = new URL(home.origin).host
export const link = home.origin+'/'
export const words = result => 'I ran the '+course.title+' in '+cityName()+' in '+time(result.time)+'. Can you beat it?'

// Copy the frame just painted, before the browser presents and clears it.
export function snapshot(source,into) {
  const canvas = into || document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const scale = Math.max(W/source.width,H/source.height)
  const w = source.width*scale, h = source.height*scale
  canvas.getContext('2d').drawImage(source,(W-w)/2,(H-h)/2,w,h)
  return canvas
}

function slab(c,points,fill) {
  c.beginPath()
  points.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y))
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

// With no frame to show, paint the dusk and a column of light.
function dusk(c) {
  const sky = c.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#2a1d4d')
  sky.addColorStop(.55,'#b3505c')
  sky.addColorStop(1,'#ffbd75')
  c.fillStyle = sky
  c.fillRect(0,0,W,H)
  c.fillStyle = '#18152f'
  let x = 380
  for (const [w,h] of [[70,210],[46,320],[90,170],[58,400],[84,250],[40,300],[96,190],[66,360],[110,230],[60,280],[90,330]]) {
    c.fillRect(x,H-h,w,h)
    x += w+8
  }
  for (const [color,width] of [['#201b34',96],['#ff8a3d',80],['#ffbd61',52],['#fff1d2',16]]) {
    const light = c.createLinearGradient(0,0,0,H)
    light.addColorStop(0,color+'00')
    light.addColorStop(.5,color+'c0')
    light.addColorStop(1,color)
    c.fillStyle = light
    c.fillRect(900-width/2,0,width,H)
  }
}

export async function picture({frame,result,name,rank}) {
  const { title } = course
  await Promise.all([document.fonts?.load("italic 800 100px "+face),document.fonts?.load("500 30px Barlow")]).catch(()=>{})
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (frame) c.drawImage(frame,0,0,W,H)
  else dusk(c)
  const shade = c.createLinearGradient(0,0,W,0)
  shade.addColorStop(0,'#161328f2')
  shade.addColorStop(.42,'#161328c0')
  shade.addColorStop(.78,'#16132800')
  c.fillStyle = shade
  c.fillRect(0,0,W,H)
  const floor = c.createLinearGradient(0,H-170,0,H)
  floor.addColorStop(0,'#16132800')
  floor.addColorStop(1,'#161328d9')
  c.fillStyle = floor
  c.fillRect(0,H-170,W,170)
  c.textBaseline = 'alphabetic'
  const text = (value,x,y,size,color,weight='italic 800',family=face)=>{
    c.font = weight+' '+size+'px '+family
    c.fillStyle = color
    c.fillText(value,x,y)
    return c.measureText(value).width
  }
  // The course and the time are the picture's words; the game names nothing.
  text(title.toUpperCase(),59,117,86,'#ef6161')
  text(title.toUpperCase(),54,112,86,'#ffedcf')
  text(cityName().toUpperCase(),58,160,36,'#ffbd75')
  if (result.record) {
    const w = (c.font = 'italic 800 34px '+face, c.measureText('NEW BEST').width)
    slab(c,[[58,190],[94+w,184],[90+w,234],[54,238]],'#5fe3cb')
    text('NEW BEST',72,225,34,'#201b34')
  }
  const clock = time(result.time)
  text(clock,62,438,196,'#ef6161')
  text(clock,54,430,196,'#ffedcf')
  // A typed name is drawn as text. Nothing a player enters is ever markup.
  const line = [name,rank].filter(Boolean).join('  ·  ').toUpperCase()
  if (line) text(line,58,496,40,'#ffedcf')
  c.font = 'italic 800 40px '+face
  const w = c.measureText(site).width
  slab(c,[[40,538],[98+w,532],[94+w,598],[44,602]],'#ffedcf')
  text(site,66,584,40,'#201b34')
  text(home.title+'. Beat the clock.',124+w,582,30,'#ffedcf','500','Barlow,sans-serif')
  return canvas
}

export const blob = canvas => new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9))

// Hand the picture to the phone's share sheet. Anywhere that cannot take a
// file, the caller offers the link, the image and a ready post instead.
export async function send(file,result) {
  const data = {text:words(result),url:link}
  try {
    if (file && navigator.canShare?.({files:[file]})) {
      await navigator.share({...data,files:[file]})
      return 'shared'
    }
  } catch (error) {
    return error?.name === 'AbortError' ? 'cancelled' : 'sheet'
  }
  return 'sheet'
}

export async function copy(result) {
  const text = words(result)+' '+link
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers, and pages without clipboard permission.
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly','')
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.append(area)
    area.select()
    let done = false
    try { done = document.execCommand('copy') } catch { /* No clipboard at all. */ }
    area.remove()
    return done
  }
}

export function save(file) {
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.rel = 'noopener'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),4000)
}

export function post(result) {
  const url = 'https://x.com/intent/post?text='+encodeURIComponent(words(result))+'&url='+encodeURIComponent(link)
  window.open(url,'_blank','noopener,noreferrer')
}
