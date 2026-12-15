import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// One painting for the top face. Work in metres from the centre of the
// drum so that the fasteners and the two recessed pulls fit the drawing.
export function plate() {
  const paper=document.createElement('canvas')
  paper.width=paper.height=384
  const c=paper.getContext('2d',{alpha:false,willReadFrequently:true})
  const random=rng(71146)
  c.translate(192,192)
  c.scale(96,96)
  const ink='#211d31',night='#37304a',teal='#4f7475',slate='#56556a'
  const ivory='#f7cb8c',brass='#b7794f',rust='#864440',rose='#b95e52'
  const rect=(p,x,y,w,h)=>{c.fillStyle=p;c.fillRect(x,y,w,h)}
  const disc=(p,x,y,r)=>{
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle=p
    c.fill()
  }
  const path=points=>{
    c.beginPath()
    c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  }
  const shape=(p,...points)=>{path(points);c.fillStyle=p;c.fill()}
  const line=(p,width,...points)=>{
    path(points)
    c.lineWidth=width
    c.strokeStyle=p
    c.stroke()
  }
  function at(x,y,a,draw){
    c.save()
    c.translate(x,y)
    c.rotate(a)
    draw()
    c.restore()
  }
  function rub(x,y,w,h,n) {
    for(let j=0;j<n;j++){
      const a=x+random()*w,b=y+random()*h,len=.014+random()**2*.211
      const col=random()<.38?'#fde5c053':random()<.35?'#251d4676':'#75332c6b'
      shape(col,a,b,a+len,b+.009*random(),a+.4*len,b-.009-.024*random())
    }
  }
  rect(ink,-2,-2,4,4)
  // Eight independent iron castings. Porcelain drainage slots on the
  // long faces alternate with paired recessed ladder sockets.
  const pigments=['#384757','#535465','#3e555d','#574658','#44556a','#545268','#41505f','#595162']
  for(let i=0;i<8;i++)at(0,0,i*Math.PI/4,()=>{
    path([-.392,.987,-.797,1.97,.797,1.97,.392,.987])
    c.clip()
    const fade=c.createLinearGradient(0,1.02,.52,1.931)
    fade.addColorStop(0,night)
    fade.addColorStop(.23,pigments[i])
    fade.addColorStop(.71,pigments[(i+3)%8])
    fade.addColorStop(1,'#443845')
    rect(fade,-.812,.925,1.634,1.09)
    // Little chevrons of raised tread. Their thin sides wear bright.
    for(let j=0;j<8;j++)for(let k=-5;k<=5;k++){
      const x=k*.156+(j%2)*.078,y=1.041+j*.099
      const t=(k+j)%2?.053:-.053
      line('#241c315f',.018,x-.048,y,x+.048,y+t)
      line('#cfb0a34b',.014,x-.049,y+.019,x+.048,y+t+.019)
    }
    // Faded sunburst under the repairs echoes the enamel over the lobby.
    shape(i%2?'#965157d8':'#b2754dd9',-.202,1.006,0,1.727,.173,1.006)
    shape(i%2?'#b96e5b':'#d8a963',-.178,1.016,0,1.72,-.025,1.029)
    shape('#534257',-.078,1.015,.012,1.359,.054,1.015)
    for(const s of [-1,1]){
      line(brass,.037,.371*s,1.021,.754*s,1.937)
      line('#eeb5779d',.012,.353*s,1.017,.738*s,1.949)
      disc(ink,s*.591,1.656,.049)
      disc(brass,s*.589,1.656,.026)
    }
    rect(ink,-.838,1.724,1.676,.234)
    rect(rust,-.838,1.749,1.676,.175)
    rect(rose,-.838,1.753,1.676,.093)
    rect('#ed916866',-.78,1.753,1.56,.019)
    if(i%2){
      for(const s of [-1,1]){
        const x=s*.254
        rect(night,x-.134,1.692,.268,.254)
        rect(teal,x-.098,1.721,.196,.174)
        disc(ink,x,1.812,.068)
        disc('#594458',x,1.823,.039)
      }
    }else {
      rect('#daa269',-.416,1.758,.832,.157)
      rect(ink,-.392,1.776,.784,.119)
      for(let j=-6;j<=6;j++)rect(brass,j*.058-.009,1.777,.019,.114)
    }
    rect('#1c1b29',-.793,1.944,1.591,.037)
    rub(-.749,1.685,1.494,.277,83)
    rub(-.591,1.021,1.182,.659,72)
  })
  // Cast bronze ring and the indigo hatch. Its outer rim carries the
  // rivets. Two engraved latch marks point toward the hinge pins.
  for(const [r,p] of [[1.142,ink],[1.096,brass],[1.079,rust],[1.017,'#dc9f6b'],[.99,ink],
    [.945,teal],[.89,night],[.864,'#b17c54'],[.842,'#3b4353']])disc(p,0,0,r)
  for(let j=0;j<16;j++)at(0,0,j*Math.PI/8,()=>{
    disc(ink,0,1.048,.044)
    line('#856450',.027,.034,.826,.155,.817)
    shape('#565368',-.031,.427,0,.78,.031,.427)
    if(j%4===0)shape('#253448',-.181,.802,0,.264,.181,.802)
  })
  for(let j=0;j<8;j++)at(0,0,j*Math.PI/4,()=>{
    shape(j%2?'#916152':'#bd7d56',-.021,.706,.021,.058,.118,.164)
    shape(j%2?'#7b4750':'#93524a',-.021,.706,-.11,.186,-.045,.054)
    line('#272733',.013,-.104,.246,-.04,.582)
  })
  disc(ink,0,0,.278)
  disc('#b77b56',0,0,.238)
  disc('#536969',0,0,.183)
  disc('#292335',0,0,.072)
  for(const s of [-1,1]){
    const x=s*.662
    rect(rust,x-.127,-.267,.254,.533)
    rect('#c8a386',x-.104,-.239,.208,.478)
    rect(ink,x-.083,-.218,.166,.436)
    rect('#453347',x-.049,-.169,.094,.342)
    for(const a of [-1,1])disc(ink,x+.092*a,.219*s,.021)
  }
  rub(-.845,-.873,1.71,1.72,202)
  // Salt and scuffs in the channels. A few longer tangential scratches
  // left by the hatch as it was drawn aside for service.
  for(let j=0;j<18;j++){
    const x=random()*2.68-1.34, y=random()*2.68-1.34
    line(j%2?'#f4b29e4f':'#2820335d',.008,x,y,x+.158,y-.119,x+.194,y-.127)
  }
  // The last person up here stencilled a little flight of birds beside
  // an older taped repair. Part of a boot print is left on the plate.
  at(.996,1.164,.72,()=>{
    rect(ink,-.237,-.082,.421,.22)
    rect('#be8267',-.233,-.074,.414,.217)
    rect('#493a52',-.217,-.057,.388,.178)
    for(let j=0;j<4;j++)rect('#dbb588',-.17,.071-.031*j,.22-.013*j,.014)
    rect('#df7661',.101,-.034,.044,.122)
    shape('#b4aea6b4',-.31,-.107,-.218,-.139,-.14,.187,-.238,.213)
    rub(-.265,-.035,.404,.201,14)
  })
  at(-.573,1.325,-.299,()=>{
    for(let i=0;i<3;i++)at(-.018+i*.183,-i*.101,i*.182,()=>{
      c.scale(1-.175*i,1-.175*i)
      shape(ink,-.192,-.088,0,.007,.204,-.081,.083,-.015,.012,.092,-.079,.023)
      shape(ivory,-.234,-.146,-.03,-.047,.007,.017,.158,-.099,.046,.038,.008,.071,-.081,-.025)
      line(rose,.018,-.198,-.092,-.029,.117,.152,.018)
    })
  })
  for(const [x,y,a] of [[1.31,-.55,-.187],[-1.151,.208,.71]])at(x,y,a,()=>{
    for(let j=0;j<6;j++)line('#251f3596',.019,-.074,.024*j,.008,.024*j+.02,.074,.024*j)
    rect('#2b233684',-.057,.21,.117,.084)
  })
  const map=new CanvasTexture(paper)
  map.name='Signal hatch'
  map.anisotropy=4
  return map
}
