import {rng} from '../../batch.js'

// Fluted glass and coloured came in the broadcast hall. Streaks are
// staggered across the ribs so we see softened bands of interior light.
const glass=[
  ['#261938','#542d4c','#8c4c54','#523353','#dfa478'],
  ['#242840','#365e76','#49828a','#283658','#f8b673'],
  ['#56314c','#cb5356','#f68c51','#923346','#ffe28b'],
  ['#773553','#ef8241','#ffcb79','#b8544e','#ffe9af'],
  ['#402341','#975071','#c18081','#70455c','#ffcf88'],
  ['#202540','#2c334d','#735361','#4d374d','#e1846b'],
  ['#6f324b','#cd5c57','#ffa466','#ac5253','#fff4c8'],
  ['#4e2345','#a84e52','#f38261','#7e374d','#ffd397']
]

function pane(c,i) {
  const roll=rng(1577+i*661)
  const [ink,red,light,floor,glaze]=glass[i]
  function rect(x,y,w,h,p) {
    c.fillStyle=p
    c.fillRect(x,y,w,h)
  }
  function shape(path,color,stroke,width) {
    const p=new Path2D(path)
    if(color) {
      c.fillStyle=color
      c.fill(p)
    }
    if(stroke) {
      c.lineJoin='round'
      c.lineWidth=width
      c.strokeStyle=stroke
      c.stroke(p)
    }
  }
  const shade=c.createLinearGradient(4,0,33,256)
  for(const [v,h] of [[0,ink],[.17,red],[.33,light],[.62,red],[.86,floor],[1,ink]])shade.addColorStop(v,h)
  rect(0,0,64,256,shade)
  const x=i%2?40:21
  const lamp=c.createRadialGradient(x,53,1,x,53,59)
  lamp.addColorStop(0,glaze)
  lamp.addColorStop(.29,glaze+'9a')
  lamp.addColorStop(1,glaze+'00')
  rect(0,0,64,116,lamp)
  // Pendant, slanting landing rail and the pinstripes of its balustrade.
  if(i===3||i===6||i===2) {
    rect(x-1.3,0,2.6,45,ink)
    rect(x-.44,8,.65,25,'#ffa674')
    rect(x-4,45,8,6,floor)
    rect(x-5.3,51,10.6,27,'#ffedbd')
    rect(x-3,50,5,36,'#fffedb')
    rect(x-6,78,12,2,red)
  }
  if(i!==1 && i!==5) {
    c.save()
    c.translate(0,57+(i*23)%106)
    c.transform(1,.485,0,1,0,0)
    for(let j=0;j<6;j++) {
      rect(5+j*11,4,2,74,'#291c3988')
      rect(6+j*11,5,1,61,'#c7796e91')
    }
    rect(-5,0,79,6,'#311f3aa8')
    rect(-5,1,79,1,glaze+'b5')
    rect(-5,64,79,10,'#2217338b')
    c.restore()
  }
  if(i===6) {
    // A person moving between floors, seen behind the figured glass.
    shape('M64 221 L25 221 26 192 17 205 7 196 18 161 Q15 151 26 144 L39 140 37 134 Q21 128 28 113 C33 98 50 104 52 119 L47 129 44 139 55 146 Q66 172 64 221', '#34203bba')
    shape('M23 113 Q26 92 44 101 L53 114 51 121 45 110 25 122Z','#211a33cd')
  }
  for(let j=0;j<30;j++){
    const h=roll()*90+15
    rect(roll()*64,roll()*245,.3+roll()*2,h,roll()>.4?'#ffd6aa46':'#44305344')
  }
  for(let j=0;j<8;j++){
    rect(4+7*j,4,2,248,'#20173531')
    rect(6+7*j,4,.8,248,'#fff0b35f')
    const y=roll()*194+18
    rect(6+7*j,y,1,roll()*46,'#ffefb8a5')
  }
  // Diagonal light falling through the top landing, chipped around a
  // three-part fan and a diamond of yellow cathedral glass.
  shape('M0 108 L63 63 63 84 0 123Z M0 126 L64 87 64 89 0 129Z','#a4d6f437')
  const came='#261b35'
  shape('M6 1 H61 V17 L32 55 5 18 Z','#633555c1',came,2)
  shape('M7 9 L32 48 19 7 Z M56 10 L33 47 46 7 Z',glaze,came,1.6)
  shape('M23 9 L32 42 42 9 Z',light,came,2)
  shape('M-4 236 L32 198 70 236 V270 H-4 Z',ink,came,2)
  shape('M9 234 L32 204 19 243 Z M56 234 L32 204 44 243 Z',red,came,2)
  shape('M32 184 L45 204 32 226 19 204 Z',glaze,came,3)
  shape('M32 190 L41 204 32 214 Z',red)
  for(const x of [5,57]) {
    rect(x,0,2.4,252,came)
    rect(x+1,29,.83,199,'#ffc063a2')
    rect(x+2,53,1,25,'#e7f9e4')
  }
  for(const y of [2,249,184]){
    rect(3,y,58,2.5,came)
    rect(3,y+.3,31,.8,glaze)
  }
  for(let j=0;j<127;j++) {
    const x=3+roll()*58,y=11+roll()*230
    rect(x,y,1+roll(),1.1,roll()<.5?'#30203651':'#ffcaa970')
  }
}

// Eight 64 x 256 strips occupy half a masonry cell.
export function opal(c) {
  const lights=[]
  for(let i=0;i<8;i++) {
    const x=768+(i%4)*64,y=(i>>2)*256
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,64,256)
    c.clip()
    pane(c,i)
    c.restore()
    const l=(x+4)/2048,r=(x+60)/2048,t=1-(y+5)/1024,v=1-(y+251)/1024
    lights.push([[l,v],[r,v],[r,t],[l,t]])
  }
  return (i,reverse=false)=>{
    const uv=lights[i]
    return reverse?[uv[1],uv[0],uv[3],uv[2]]:uv
  }
}
