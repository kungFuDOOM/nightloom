import { CanvasTexture } from 'three'

// A page of eight poses for each small backlit figure. Legs separate in
// the passing position, jackets and hair lag the shoulder turn. Green
// stores the strip of light caught on a cheek or the edge of a parcel.
function pose(c,frame,role) {
  const dark='#ed0000', far='#a40000', cut='#ff8b00', rim='#ffc200'
  function line(color,w,...points) {
    c.beginPath()
    c.moveTo(...points[0])
    for(const point of points.slice(1))c.lineTo(...point)
    c.lineWidth=w
    c.strokeStyle=color
    c.stroke()
  }
  function shape(color,...points) {
    c.beginPath()
    c.moveTo(...points[0])
    for(const point of points.slice(1))c.lineTo(...point)
    c.fillStyle=color
    c.fill()
  }
  function oval(color,x,y,w,h,a=0) {
    c.beginPath()
    c.ellipse(x,y,w,h,a,0,Math.PI*2)
    c.fillStyle=color
    c.fill()
  }
  const t=frame*Math.PI*.25
  const step=Math.cos(t), up=Math.sin(t)
  const walk=role<2, seated=role===3, pony=role===1
  const y=seated?15:walk?Math.cos(t*2)+.85:Math.sin(t)*.5
  c.translate(31,y)
  c.lineCap=c.lineJoin='round'
  if(seated){
    line(far,3,[-6,11],[-6,31],[7,31])
    line(far,2,[0,31],[0,44])
    line(dark,5,[0,29],[12,30],[13,44])
  }else for(const s of [-1,1]){
    const lift=walk?Math.max(0,up*s):0
    const reach=walk?step*s*10.26:s*3.4
    const sole=59-6.2*lift-y
    const knee=[reach*.48+4.2*lift,44-2.1*lift-y*.36]
    const shade=s===1?dark:far
    line(shade,4.1,[s*1.53,30],knee)
    line(shade,3.42,knee,[reach,sole])
    line(shade,2.71,[reach-.72,sole+.8],[reach+3.14,sole+.52+lift])
  }
  if(walk){
    line(far,3.2,[1,16],[3+step*5,23],[8+step*7,26])
    const hand=2-step*6.4
    line(dark,3.16,[0,17],[hand-4,24],[hand,31])
    if(!pony){
      line(far,1.5,[hand-2,35],[hand-2,32],[hand+2,32],[hand+2,35])
      shape(far,[hand-6,34],[hand+6,34],[hand+6,42],[hand-6,42])
      line(cut,.81,[hand+6,35],[hand+6,40])
    }
  }
  const shoulder=seated?2.03:.32
  const back=pony?-9-1.2*up:-5.55
  const coat=pony?38:32
  shape(dark,[shoulder-4,15],[shoulder+2,13],[5,18],[4,24],[5,coat-1],
    [back,coat],[-4,23],[shoulder-5,18])
  if(pony){
    line(far,2.9,[-5.61,14],[-8.42,26])
    oval(far,-7.28,29,4.49,5.44,-.2)
  }
  if(!walk) {
    const x=seated?12+step:10+2*up
    const h=seated?24+up:15.8+3*step
    line(dark,3.51,[1,18],[6,24],[x,h])
    if(!seated){
      line(dark,1.98,[x+.3,h],[x+1.7,h-4.9])
      line(rim,.83,[x+.97,h-3.41],[x+1.7,h-5.51])
    }else{
      line(far,1.94,[3,27],[25,27])
      line(far,1.57,[18,26],[21,17])
      line(rim,1.04,[19,19],[17.2,25])
    }
  }
  const chin=walk?1.64:3.17+step*.71
  line(dark,3.93,[.17,16],[chin,10])
  oval(dark,chin,9,3.78,4.66,-.12)
  shape(dark,[chin+3,8],[chin+4.55,10],[chin+3.32,11],[chin+2.33,13],[chin+1,10])
  line(cut,.78,[chin+3.61,8.43],[chin+4.24,9.85])
  oval(dark,chin-.82,6.39,3.89,2.776)
  if(pony){
    oval(dark,chin-4.43,6.1,2.31,2.48)
    shape(dark,[chin-4.53,5.38],[chin-6.89,11.64],[chin-10.66,13.37+up*1.93],
      [chin-7.83,6.74],[chin-5.43,5.25])
  }
  line(cut,.826,[shoulder+3.75,16.38],[4.957,18.45])
}

export function figures() {
  const sheet=document.createElement('canvas')
  sheet.width=512
  sheet.height=256
  const c=sheet.getContext('2d',{willReadFrequently:true})
  c.fillStyle='#000000'
  c.fillRect(0,0,512,256)
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    c.save()
    c.translate(64*i,64*j)
    pose(c,i,j)
    c.restore()
  }
  const tex=new CanvasTexture(sheet)
  tex.name='Passing behind the glass'
  return tex
}
