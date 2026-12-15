import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'
import { rng } from '../../batch.js'

// Twelve 128 px impressions, plus an independent continuous layer of
// dragged aggregate and tar seams. The road material supplies the inks.
export function plates(low) {
  const c=document.createElement('canvas')
  const scale=low?.5:1
  c.width=384*scale
  c.height=512*scale
  const g=c.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  const rand=rng(706531)
  const black='#211e30',blue='#393847',highlight='#b29881'
  const brass='#c69461',dark='#68505a',light='#887373'
  function rect(x,y,w,h,dye) {
    g.fillStyle=dye
    g.fillRect(x,y,w,h)
  }
  function dot(x,y,r,dye) {
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    g.fillStyle=dye
    g.fill()
  }
  function path(points,dye,width=0) {
    g.beginPath()
    g.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    if(width) {
      g.lineWidth=width
      g.strokeStyle=dye
      g.stroke()
    } else {
      g.fillStyle=dye
      g.fill()
    }
  }
  function spokes(n,draw) {
    g.save()
    g.translate(64,64)
    for(let j=0;j<n;j++) {
      draw(j)
      g.rotate(Math.PI*2/n)
    }
    g.restore()
  }
  function stamp(id,fn) {
    const col=id%3,row=Math.floor(id/3)
    g.save()
    g.translate(col*128,row*128)
    g.beginPath()
    g.rect(0,0,128,128)
    g.clip()
    rect(0,0,128,128,black)
    fn()
    if(id<6 || id>9) {
      // Old plate edges have picked up ochre runoff and silver scuffs.
      for(let i=0;i<960;i++){
        const x=rand()*128,y=rand()*128
        rect(x,y,.45+rand()**4*5,.45+rand(),rand()<.55?'#ffc89229':'#22183161')
      }
    }
    g.restore()
  }

  function cover(water) {
    const tint=water?'#918072':'#5d5962'
    for(const [r,ink] of [[63,black],[60,tint],[58,black],[53,light],[51,black],[49,tint],[46,blue]])dot(64,64,r,ink)
    spokes(28,i=>{
      if(i%7===0) {
        dot(0,55,2.85,black)
        dot(-.4,54.4,1.7,highlight)
      } else path([-4,54,-3,56,3,56,4,54],dark,2)
      path([-2,44,-2.6,37,2,37,3,44],black)
      path([-2,43,-2,37,2,37],i%3?light:highlight,1.6)
    })
    dot(64,64,35,black)
    dot(64,64,33,water?dark:light)
    dot(64,64,30,blue)
    if(water) {
      // A cast wave, repeated on the little shutoffs along the waterfront.
      for(let j=0;j<3;j++) {
        const y=60+8*j
        path([44,y-3,50,y-3,57,y+1,65,y+1,72,y-3,78,y-3,85,y],black,5.5)
        path([44,y-5,50,y-5,57,y-1,65,y-1,72,y-5,78,y-5,85,y-2],brass,3)
      }
      dot(64,48,5.6,black)
      dot(64,47,4.4,highlight)
    } else {
      spokes(8,i=>{
        path([0,30,-6,16,0,5,6,16],black)
        path([-5,15,0,5,0,26],i%2?highlight:light)
        path([1,8,4.5,16,1.5,21],dark)
      })
      dot(64,64,6.5,black)
      dot(64,64,4.6,brass)
    }
    for(const x of [26,102]){
      rect(x-4,54,8,19,black)
      rect(x-2,58,4,11,'#141528')
      rect(x-2.4,68,5,2,highlight)
    }
  }

  function grate() {
    rect(2,2,124,124,dark)
    rect(4,4,119,119,black)
    rect(7,8,115,114,light)
    rect(9,10,110,108,'#151526')
    for(let i=0;i<12;i++) {
      const x=11+9*i
      path([x+3,9,x-1,51,x+2,78,x-.5,119],dark,5.7)
      path([x+2,9,x-2,51,x+1,78,x-1.5,119],i%4?light:highlight,2.1)
    }
    for(const y of [12,60,116]) {
      rect(6,y-3,114,7,dark)
      rect(7,y-3,112,2.15,highlight)
      for(const x of [11,113])dot(x,y,2.5,black)
    }
    for(let i=0;i<19;i++) {
      const x=105+rand()*22,y=rand()*128
      path([x-7,y,x,y+1,x+3,y+4,x-2,y+5],rand()<.5?'#b25d37':'#a49247')
    }
  }

  function hatch() {
    rect(2,2,124,124,'#625c60')
    rect(4,5,120,120,black)
    for(const x of [6,65]) {
      rect(x,7,57,114,'#595862')
      rect(x,9,1.7,108,'#887d79')
      for(let i=0;i<16;i++)for(let j=0;j<7;j++) {
        const l=x+4+j*8,v=12+i*7
        if((j+i)%2)path([l-2,v-1,l+2,v+1.5],light,1.45)
        else path([l+1.5,v-1.5,l-2,v+2],blue,1.65)
      }
    }
    for(const x of [6,120]){
      for(const y of [18,38,83,103]) {
        rect(x-3,y,8,9,black)
        rect(x-2,y-1,7,3,light)
      }
    }
    rect(46,58,33,14,black)
    rect(49,58,27,10,dark)
    rect(54,60,17,3,brass)
    dot(68,65,3.5,black)
  }

  function daylight() {
    rect(2,2,124,124,light)
    rect(4,4,120,120,blue)
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const x=i*14+15,y=j*14+15
      dot(x,y,6.3,black)
      dot(x,y,4.7,rand()>.14?'#796e93':'#392f54')
      path([x-4,y,x-3,y-3,x+2,y-3,x-2,y+2],'#b6a4ad')
      path([x-1,y+4,x+3,y+2,x+3,y],'#493f72',1.6)
    }
    for(const x of [6,122])for(const y of [6,122])dot(x,y,2.11,brass)
  }

  function dial() {
    dot(64,64,62,black)
    dot(64,64,59,brass)
    dot(64,64,56,dark)
    dot(64,64,51,'#326168')
    spokes(32,i=>rect(-1,43,2,i%4?5:11,'#cfad80'))
    spokes(8,i=>{
      const r=i%2===0?48:30
      path([-8,11,0,r,8,11,0,0],black)
      path([-7,11,0,r,0,4],'#efd09f')
      path([0,11,0,r,6,11],brass)
    })
    dot(64,64,11,black)
    dot(64,64,7,'#dba763')
    dot(63,62,4,'#fbdb9b')
  }

  function bike() {
    rect(0,0,128,128,'#000')
    for(const x of [32,96]){
      dot(x,86,23,'#fff')
      dot(x,86,17,'#000')
    }
    path([32,86,47,59,85,59,62,86,32,86,48,59,62,86],'#fff',5)
    path([96,86,81,44,69,44],'#fff',5.8)
    path([37,50,53,50,47,50,48,60],'#fff',5.5)
    path([18,34,64,12,110,34],'#fff',9.2)
  }

  // Stencil bridges keep the counters attached to the sheet.
  const type={
    B:[[0,16,0,0,4,0],[5.8,0,8,2,8,6,6,8,0,8],[6,8,8,10,8,14,6,16,5.5,16],[4,16,0,16]],
    U:[[0,0,0,14,2,16,6,16,8,14,8,0]],
    S:[[8,3.5,8,2,6,0,2,0,0,2,0,6,8,10,8,14,6,16,2,16,0,14,0,12]],
    T:[[0,0,8,0],[4,0,4,16]],
    O:[[0,7,0,2,2,0,6,0,8,2,8,7],[8,9,8,14,6,16,2,16,0,14,0,9]],
    P:[[0,16,0,0,3,0],[5,0,6,0,8,2,8,7,6,9,0,9]],
    '2':[[0,4,0,2,2,0,6,0,8,2,8,6,0,14,0,16,8,16]],
    '5':[[8,0,0,0,0,7,6,7,8,9,8,14,6,16,2,16,0,14,0,12]]
  }
  function letters(text,x,y,width,height) {
    g.save()
    g.translate(x,y)
    g.scale(width/(text.length*13-5),height/16)
    for(const ch of text) {
      for(const p of type[ch])path(p,'#fff',2.9)
      g.translate(13,0)
    }
    g.restore()
  }
  function words() {
    rect(0,0,128,128,'#000')
    letters('STOP',10,8,108,46)
    letters('BUS',16,74,96,46)
  }

  function chalk() {
    rect(0,0,128,128,'#000')
    // Chalk arrows and an abandoned game of hopscotch.
    const colors=['#e6bc79','#c891a9','#83c8bf','#e6dcd8']
    function line(p) {
      path(p,colors[Math.floor(rand()*4)],2.1)
    }
    line([48,118,49,90,81,92,78,117,45,116])
    line([31,91,30,68,93,65,95,92,28,91])
    line([63,91,64,66])
    line([49,67,45,44,78,39,79,67])
    line([32,45,31,24,43,10,77,9,94,19,94,41,30,46])
    line([59,103,65,98,65,111])
    line([40,75,47,73,49,76,41,85,52,84])
    line([74,73,83,73,78,79,84,81,80,85,73,84])
    line([60,47,55,57,70,57,66,57,65,48,66,63])
    line([61,38,47,26,48,21,56,18,61,22,68,16,75,21,75,26,60,37])
  }
  function relief() {
    rect(0,0,128,128,'#000')
    // Marking out a new utility trench. The crew's offset ticks survive.
    for(let j=0;j<4;j++){
      const x=32+rand()*66,y=26+rand()*77
      path([x-5,y-9,x,y,x+7,y-9,x,y,x,y-16],'#f08248',2)
      path([x-13,y+3,x+13,y+2],'#d88740',2)
    }
    path([27,28,29,104,109,102,106,21,23,26],'#d66b56',1.8)
  }
  function swallows() {
    rect(0,0,128,128,'#000')
    g.lineCap='round'
    const tints=['#e79674','#bba2bb','#f3ca96']
    for(let i=0;i<3;i++){
      const x=34+i*33,y=79-21*i
      path([x-22,y-11,x-4,y-6,x+1,y,x+7,y-9,x+21,y-15],tints[i],2.9)
    }
    for(let i=0;i<15;i++) {
      const x=13+rand()*102,y=91+rand()*21
      path([x,y,x+10,y-2,x+14,y+2],'#76bbcb',2)
    }
  }

  stamp(0,()=>cover(false))
  stamp(1,()=>cover(true))
  stamp(2,grate)
  stamp(3,hatch)
  stamp(4,daylight)
  stamp(5,dial)
  stamp(6,bike)
  stamp(7,words)
  stamp(8,()=>{rect(0,0,128,128,'#000');letters('25',16,14,96,100)})
  stamp(9,chalk)
  stamp(10,relief)
  stamp(11,swallows)
  const pixels=g.getImageData(0,0,c.width,c.height).data
  rect(0,0,384,512,'#808080')
  // Repeat the alpha field across several flags or an entire lane.
  for(let i=0;i<66;i++){
    const x=rand()*384,y=rand()*512
    const w=rand()**3*90+12,h=rand()**3*58+6
    path([x,y,x+w*.6,y-h*.07,x+w,y+h*.29,x+w*.91,y+h*.86,x+w*.11,y+h,x-3,y+.7*h],
      rand()>.58?'#eee4':'#2222')
  }
  function crack(x,y,dx,dy,n,w) {
    const p=[x,y]
    for(let i=0;i<n;i++){
      x+=(rand()-.5)*14+dx
      y+=(rand()-.5)*15+dy
      if(x<4||y<4||x>378||y>504)break
      p.push(x,y)
      if(i===6&&n>12)crack(x,y,-dy*.76,dx*.72,6,w*.54)
    }
    path(p,'#cabfa581',w+1.73)
    g.translate(.51,.73)
    path(p,'#393939de',w)
    g.translate(-.51,-.73)
  }
  for(let i=0;i<18;i++)crack(6+rand()*372,10+rand()*492,(rand()-.5)*9,3,5+Math.floor(rand()*18),.8+rand()*1.44)
  for(let i=0;i<2700;i++){
    const x=rand()*380,y=rand()*505
    rect(x,y,.7+rand()**3*3,.6+rand()**4*7,rand()<.55?'#30303063':'#eeeeee46')
  }
  const scars=g.getImageData(0,0,c.width,c.height).data
  for(let i=0;i<pixels.length;i+=4)pixels[i+3]=scars[i]
  const texture=new DataTexture(new Uint8Array(pixels.buffer),c.width,c.height)
  texture.magFilter=LinearFilter
  texture.minFilter=LinearMipmapLinearFilter
  texture.wrapT=texture.wrapS=RepeatWrapping
  texture.anisotropy=low?2:4
  texture.generateMipmaps=texture.needsUpdate=true
  texture.name='Island • Foundry impressions'
  return texture
}
