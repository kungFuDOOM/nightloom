import {CanvasTexture, FrontSide} from 'three'
import {Batch, rng} from '../batch.js'
import {asphalt} from '../street/map.js'

const tar='#242133', chalk='#e2cead', yellow='#df9342'
const sheet=56, north=Math.PI/2, west=Math.PI

// Coordinates on the page and in the alleys are metres. All the paint, metal,
// stains and scuffs share one print, including the joins in the old paving.
function tools(c,r,b) {
  function at(x,y,a,draw) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    draw()
    c.restore()
  }
  function rect(x,y,w,d,col) {
    c.fillStyle=col
    c.fillRect(x,y,w,d)
  }
  function line(points,w,col) {
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.strokeStyle=col
    c.lineWidth=w
    c.stroke()
  }
  function stain(x,y,w,d,col) {
    c.save()
    c.translate(x,y)
    c.scale(w,d)
    const pool=c.createRadialGradient(0,0,0,0,0,1)
    pool.addColorStop(0,col)
    pool.addColorStop(1,col.slice(0,7)+'00')
    rect(-1,-1,2,2,pool)
    c.restore()
  }
  // The lip of the cut is polished along one bank, blackened on the other.
  function cut(x,y,u,v,w=.055,rough=.072) {
    const n=Math.ceil(Math.hypot(u-x,v-y)*4)
    const p=[[x,y]]
    for(let j=1;j<n;j++)p.push([x+(u-x)*j/n+(r()-.5)*rough,y+(v-y)*j/n+(r()-.5)*rough])
    p.push([u,v])
    line(p,w*1.86,'#93858b71')
    line(p,w,tar)
  }
  function patch(x,y,w,d,color='#3b3844') {
    rect(x,y,w,d,color)
    for(let j=0;j<17;j++)rect(x+r()*w*.8,y+r()*d,w*.2,.03+r()*.08,j%3?'#1e172f17':'#bea29321')
    for(const k of [0,1]) {
      cut(x,y+k*d,x+w,y+k*d,.066)
      cut(x+k*w,y,x+k*w,y+d,.057)
    }
  }
  function paint(x,y,len,w,col=yellow) {
    rect(x,y,len,w,col)
    // Lost paint breaks open in small islands and longer scrape marks.
    for(let i=0;i<len*14;i++){
      rect(x+r()*len,y+r()*w,.015+r()**3*.31,.013+r()*.043,i%4?'#443545be':'#e1b69460')
    }
  }
  function turn(x,y,a,t,radius) {
    for(let side of [-1,1]) {
      for(let i=0;i<10;i++) {
        c.beginPath()
        c.arc(x,y,radius+side*.42+r()*.17,a+r()*.6,a+t-r()*.33)
        c.strokeStyle=i===0?'#d7a59744':'#100e252b'
        c.lineWidth=.023+.084*r()
        c.stroke()
      }
    }
  }
  // The bright window colour catches on only a few edges of the wash.
  function wet(x,y,w,d,hue) {
    stain(x,y,w*1.5,d*1.4,'#201c32c6')
    const bank=[]
    for(const side of [-1,1])for(let j=-19;j<=19;j++){
      const t=j/19
      bank.push([x+w*side*(t+(r()-.5)*.06),y+d*side*(.46+.42*r())*(1-t*t)])
    }
    line(bank,.041,'#93818680')
    c.fillStyle='#47465d'
    c.fill()
    stain(x-w*.14,y,w*.57,d*1.29,hue+'65')
    for(let i=0;i<65;i++) {
      const u=2*r()-1
      rect(x+w*u,y+d*(1-u*u)*(r()-.5)*1.66,r()**2*w*.32,.028+r()*.07,i%3?'#9c99af67':hue+'bc')
    }
  }
  function drain(x,y,n=1,mode=0) {
    const w=n*.93
    stain(x,y,w+.75,1.35,'#16121bb9')
    rect(x-w*.5-.138,y-.439,w+.276,.875,'#716272')
    rect(x-w*.5-.099,y-.403,w+.198,.79,tar)
    for(let j=0;j<n;j++){
      const a=x-w*.5+j*.93,l=39.5+mode*5
      const uv=(p,q)=>[(l+p)/sheet,1-(42.13+q)/sheet]
      b.quad([a,.006,y+.35],[a+.91,.006,y+.35],[a+.91,.006,y-.35],[a,.006,y-.35],
        {kind:'iron'},[uv(0,3.2),uv(4,3.2),uv(4,0),uv(0,0)])
    }
    for(let i=0;i<18;i++){
      const a=r()*w
      rect(x-w*.5+a,y+.39+r()**2*.33,.03+r()*.087,.049,i%4?'#9b644c88':'#e6b574cc')
    }
  }
  function lid(x,y,a) {
    stain(x,y,1.34,1.29,'#171129b0')
    b.push(x,.006,y,a)
    const point=t=>[.72*Math.cos(t),0,.72*Math.sin(t)]
    const uv=([x,,y])=>[(52.4+3*x)/sheet,1-(32.85+3*y)/sheet]
    const o=[0,0,0]
    for(let j=0;j<20;j++){
      const p=point(j*west/10),q=point((j+1)*west/10)
      b.tri(o,q,p,{kind:'iron'},[uv(o),uv(q),uv(p)])
    }
    b.pop()
  }
  function litter(x,y,hue=chalk) {
    for(let i=0;i<9;i++)at(x+(r()-.5)*3,y+(r()-.5)*.8,r()*6,()=>{
      const w=.053+r()**2*.142
      rect(-.018,.026,w,.69*w,'#191227c5')
      rect(0,0,w,.69*w,i%3?hue:'#be6957')
      rect(.013,.01,w*.58,w*.22,'#544257af')
    })
  }
  function road(length,width) {
    for(let i=0;i<length*3;i++){
      const x=r()*length,y=r()*width
      rect(x,y,r()*3,.02+r()*.19,i%3?'#1c16252c':'#aa8c7f21')
      stain(x,y,.32+1.8*r(),.2+r()*.4,i%5?'#2f223534':'#a5807842')
    }
    for(let i=0;i<length/4;i++){
      const x=r()*length,y=r()*width
      cut(x,y,x+r()*2.7,y+r()*1.4,.037,.3)
    }
  }
  return {lid,at,rect,line,stain,cut,patch,paint,turn,wet,drain,litter,road}
}

// The blank strip beyond the Terrace bay holds the grilles at four times
// the paving resolution. Each is a single face inside the dark iron rim.
function foundry(c) {
  const {at,rect,line}=tools(c)
  for(let mode=0;mode<3;mode++)at(39.5+mode*5,42.13,0,()=>{
    rect(-.19,-.21,4.38,3.62,'#2d2435')
    rect(0,0,4,3.2,['#5f5057','#4e4c56','#624c4d'][mode])
    rect(.11,.115,3.78,2.96,'#181527')
    rect(.11,.11,3.78,.061,'#c9a893')
    rect(.12,3,3.78,.079,'#9c7e77')
    for(const i of [0,1]){
      for(let j=0;j<7;j++) {
        const x=.32+j*.537+.17*i,d=mode===1?.23*(1-2*i):0
        const y=.17+i*1.41
        line([[x,y],[x+d,y+1.43]],.226,'#5c505a')
        line([[x-.073,y],[x+d-.073,y+1.43]],.041,'#ada098')
        line([[x+.06,y],[x+d+.06,y+1.43]],.069,'#342b39')
      }
    }
    rect(.08,1.48,3.86,.25,'#5d5157')
    rect(.2,1.49,3.6,.053,'#aa9485')
    if(mode===2)for(const y of [.79,2.31])rect(.11,y,3.78,.137,'#675459')
    for(const x of [.12,3.61]) {
      rect(x,1.45,.25,.259,tar)
      rect(x+.01,1.51,.18,.106,'#c3967a')
    }
  })
  at(52.4,32.85,0,()=>{
    rect(-2,-2,4,4,tar)
    c.scale(3,3)
    for(const [rad,stroke,hue] of [[.68,.14,tar],[.598,.045,'#ab8871'],[.496,.16,'#584a54'],[.413,.03,'#967565']]) {
      c.beginPath()
      c.arc(0,0,rad,0,Math.PI*2)
      c.strokeStyle=hue
      c.lineWidth=stroke
      c.stroke()
    }
    for(let j=0;j<12;j++)at(0,0,j*west/6,()=>{
      rect(-.04,.445,.086,.109,tar)
      rect(-.04,.466,.077,.027,'#ad886b')
    })
    line([[.092,-.33],[-.16,.014],[.162,-.036],[-.099,.32]],.093,'#cf914c')
    line([[.092,-.33],[-.16,.014],[.162,-.036],[-.099,.32]],.037,'#eeba7e')
  })
}

// Vane. Two reinstated cable runs lead back to the transformers on the
// east wall. The cast iron lids have polished ribs and a brass lightning bolt.
function station({at,rect,line,stain,cut,patch,paint,turn,wet,drain,lid}) {
  patch(8.16,4.92,1.92,5.75)
  patch(23.34,.15,.92,5.9)
  patch(23.34,5.81,15.91,1.11,'#393642')
  patch(38.08,6.92,1.17,3.72)
  for(const [x,y] of [[8.3,1],[25,9.84],[41.92,9.74],[50.3,1.04]]) {
    stain(x,y,2.36,2.3,'#18112be1')
    for(const s of [-1,1]) {
      paint(x+s*1.19-.03,y+.97,.41*s,.08,'#e297438c')
      paint(x+s*1.19-.03,y-.99,.41*s,.08,'#e297438c')
    }
  }
  // Broken guides run to the side of the delivery truck turning circle.
  for(const y of [3.44,8.33]){
    for(let j=0;j<6;j++)paint(2.22+j*2.9,y,1.64,.086,'#d7b08583')
    stain(4.82,y,2.82,.32,'#30213688')
  }
  turn(9.58,2.12,.04,1.66,2.78)
  turn(21.28,10.07,west,1.81,3.8)
  for(const k of [0,1,2]){
    const x=30.56+k*5.805
    turn(x+4.6,2.64,north,1.68,2.82)
    stain(x+2.91,3.9,2.17,1.8,'#1e192e95')
  }
  wet(13.32,9.65,3.84,1.32,'#e9b174')
  drain(12.11,9.58,2)
  wet(34.3,3.84,3.47,.81,'#c19478')
  drain(32.1,3.56)
  cut(8.14,5.44,5.84,3.55,.079,.3)
  cut(5.84,3.55,5.04,3.12,.044,.22)
  lid(9.11,5.76,-1.53)
  lid(24,6.27,1.68)
  lid(38.68,6.27,.07)
  // Utility surveyor's tick, still visible just outside the mill cut.
  line([[7.6,6.96],[7.57,8.26],[7.81,8.17]],.082,'#d15b44')
  line([[7.65,8.2],[7.39,7.95]],.077,'#db734f')
  for(let j=0;j<3;j++)rect(7.45,6.94+j*.16,.29,.047,'#f09573')
}

// Adelia and the print shops. Hand trucks cross the narrow lane, fan out
// at the hotel, and leave paired tracks in the lighter stone apron.
function printYard({at,rect,line,cut,patch,paint,turn,wet,drain,litter,stain}) {
  patch(7.14,4.36,13.66,2.1,'#766164')
  cut(18.64,9.18,20.67,7.49,.057,.21)
  cut(20.67,7.49,24.21,7.34,.045,.27)
  wet(34.62,8.11,3.8,1.06,'#df996c')
  patch(26.73,6.72,6.97,1.39)
  patch(33.88,.11,10.91,2.31,'#78686b')
  for(let i=0;i<6;i++)cut(9.24+2.19*i,4.36,9.24+2.19*i,6.46,.053,.021)
  for(let i=0;i<4;i++)cut(36.16+2.16*i,.11,36.16+2.16*i,2.42,.047,.018)
  turn(21.64,4.17,north,1.88,3.7)
  turn(37.72,1.23,north,1.98,4.63)
  for(let j of [-1,1]){
    cut(13.12+j*.41,5.3,15.16+j*.41,9.58,.036,.05)
    line([[16.34+j*.42,4.69],[16.3+j*.42,5.75],[16.48+j*.46,6.92]],.079,'#27213674')
  }
  for(const [x,y] of [[13.09,10.51],[44.36,8.89],[47.62,1.04]]) {
    wet(x+1.43,y,3.03,.86,'#f5b476')
    drain(x,y,1,1)
  }
  // Twin wheel scars down from the hotel service entry. Chipped stops
  // on the mill side show the footprint of the old pallet stand.
  for(const s of [-1,1]){
    const x=46.05+s*.45
    line([[x,9.37],[x-.09,7.1],[x-.38,6.62],[x-.57,6.43]],.077,'#23182b9d')
    paint(42.67+s*1.21,2.98,-s*.62,.086,'#cc925699')
    at(42.67+s*1.21,2.98,-north,()=>paint(0,0,.72,.085,'#cc925699'))
  }
  cut(43.38,8.21,45.04,6.17,.037,.14)
  cut(45.04,6.17,45.02,4.83,.066,.22)
  // The east handling bay. Pink dockets have
  // collected in the lee of the lip, a few in the drain on the far side.
  stain(16.34,10.48,2.28,1.98,'#d1725672')
  paint(13.2,6.32,2.37,.097,'#e79763c9')
  for(const x of [13.19,15.5])at(x,6.39,-north,()=>paint(0,0,1.58,.081,'#e79763ce'))
  for(let i=0;i<4;i++)line([[14+i*.17,5.52],[14+i*.17,5.98]],.044,chalk)
  line([[13.91,6.05],[14.68,5.49]],.048,chalk)
  stain(17.98,4.8,1.45,2.82,'#a06f5797')
  litter(16.61,5.1,'#d59985')
  litter(14.2,10.58)
  litter(32.92,3.83,'#dda797')
  litter(42.14,1)
}

// Lyra. The old flagstones under the shop windows have been lifted for
// a long slot drain. Chalk out on the dry side, a game interrupted by rain.
function lyra({at,line,stain,cut,patch,wet,drain,litter,rect}) {
  for(const k of [0,1]){
    const y=k?4.57:.13
    patch(k?4.36:.37,y,k?24.83:28.85,1.29,'#605460')
    for(let j=k?3:1;j<16;j++){
      const x=.36+j*1.84
      cut(x,y,x,y+1.29,.04,.018)
    }
  }
  for(const [x,y] of [[9.14,.76],[6.66,5.26],[19.85,.76],[20.3,5.26]]) {
    stain(x,y,2.83,3.18,'#d27553be')
    wet(x,y<2?1.48:4.29,2.52,1.15,'#fca271')
    for(let i=0;i<7;i++){
      const u=x+(i-3)*.39
      rect(u,y,.25,(y<2?1:-1)*(1.3-Math.abs(i-3)*.2),'#efa16269')
    }
  }
  for(const x of [7.74,22.31]){
    cut(x-3,.97,x+3.32,.97,.082,.02)
    drain(x,.97,1,2)
  }
  drain(5.8,4.8,1,2)
  drain(18.26,4.8,1,2)
  litter(4.88,5.19,'#e4ba7a')
  litter(14.68,.66,'#e6a873')
  at(10.94,3.72,-.147,()=>{
    let u=0
    for(let j=0;j<6;j++){
      const pair=j===1||j===4
      const d=pair?.53:.297,col=j%2?'#99bac1e5':'#e4bdabbf'
      line([[u,-d],[u+.6,-d+.014],[u+.62,d-.012],[u-.02,d],[u,-d]],.043,col)
      if(pair)line([[u,.02],[u+.62,.007]],.047,col)
      u+=.62
    }
    line([[u+.06,-.49],[u+.36,-.46],[u+.55,-.24],[u+.63,0],[u+.49,.28],[u+.32,.44],[u+.08,.48]],.052,'#ec8774d0')
    line([[u+.29,-.15],[u+.21,.08],[u+.43,.04],[u+.23,-.1],[u+.31,.16],[u+.29,-.15]],.039,chalk)
    line([[.52,.073],[.43,.021],[.13,.043]],.054,chalk)
    line([[.96,.37],[1.03,.33],[1.05,.16],[.77,.36],[.76,.16]],.046,chalk)
  })
}

function wings({patch,cut,wet,drain},width,left) {
  const side=left?.92:width-.91
  patch(.1,side-.31,22.9,.59)
  for(let x of [4.33,17.31]){
    cut(x,side,x+2.73,width-side,.053,.22)
    wet(x+.78,side,2.75,.71,'#e6b587')
    drain(x,side,1,2)
  }
}

// The Lark's stage entrance faces the back of the old warehouse. The rug
// marks and tape on the ground are where the scenery carts turn.
function theatre({patch,stain,paint,cut,turn,wet,drain,litter,line}) {
  patch(17.09,.2,7.42,2.32,'#63505a')
  patch(8.06,4.3,9.03,.95)
  cut(33.1,1.67,33.18,5.32)
  turn(20.3,.38,.1,1.69,3.57)
  stain(21.17,1.19,3.18,2.17,'#844c4a9a')
  for(const x of [18.69,23.33]){
    paint(x-.29,2.66,.58,.082,'#c76955')
    line([[x,2.37],[x,2.96]],.087,'#ca7455')
  }
  wet(13.48,4.72,3.55,1.14,'#f0ba7b')
  drain(11.56,4.73,1,1)
  litter(18.15,1.02,'#dec29c')
  litter(24.18,1.33)
  patch(35.16,.46,5.64,3.53)
  turn(36.8,6.1,west,1.61,2.54)
  wet(44.71,1.66,2.87,1.08,'#b0ceb8')
  drain(43.38,1.43,2,1)
}

function terrace({at,patch,cut,stain,paint,turn,wet,drain}) {
  patch(1.53,.11,14.85,5.28,'#73676d')
  stain(3.08,.32,2.4,3.87,'#d27a5891')
  for(let j=0;j<5;j++)cut(3.73+2.8*j,.12,3.69+2.8*j,5.39,.051,.02)
  cut(1.52,2.94,16.35,2.97)
  for(const x of [3.31,9.19,15.06,20.94]) {
    stain(x,4.79,3.92,2.19,'#201626dc')
    for(const side of [-1,1])at(x+side*1.95,4.28,west,()=>{
      paint(0,0,.64*side,.085,'#efc68ad4')
      at(0,0,north,()=>paint(0,0,.69,.086,'#efc68ad4'))
    })
  }
  turn(3.76,-.09,north,1.71,2.37)
  wet(5.12,1.24,3.76,1.36,'#f2906e')
  drain(6.78,1.35,1,1)
  drain(16.51,4.34,2,1)
  patch(21.92,1.88,8.34,.83)
  wet(28.24,1.93,5.26,1.34,'#61d5db')
  drain(28.92,1.87,1,1)
}

// Exchange. The diagonal queue line fades out at the corner of Cold
// Storage. Red light from the long row of shutters catches the tracks.
function exchange({at,rect,patch,paint,stain,wet,drain,turn,cut,litter}) {
  patch(10.34,.27,35.28,1.55,'#524655')
  patch(12.06,4.37,1.56,2.42)
  patch(29.7,2.61,5.96,.74)
  turn(10.46,.54,.16,1.55,3.1)
  turn(10.21,6.79,west,1.71,3.29)
  patch(6.81,5.28,3.97,.82,'#514957')
  for(const y of [2.37,4.72])cut(2.15,y,10.29,y+.43,.05,.075)
  for(let j=0;j<6;j++){
    const x=12.43+j*6.03
    cut(x,.27,x,1.83,.05,.021)
    stain(x+2.83,1.11,4.14,2.57,'#b9473ec9')
    for(let i=0;i<3;i++)at(x+i*.54,1.22,.76,()=>paint(0,0,1.03,.121,'#f79a39dc'))
    paint(x+.72,2.04,2.43,.088,'#de9949c4')
    rect(x+2.42,1.15,.93,.188,'#e170514a')
  }
  wet(14.55,1.89,3.44,.89,'#ff6c4e')
  wet(32,1.45,4.72,.74,'#f15745')
  drain(18.14,1.5)
  drain(32.46,1.52,2)
  drain(7.99,5.71)
  stain(13.78,6.31,2.47,2.59,'#bd765777')
  litter(12.11,5.97)
  cut(24.58,2.22,25.66,6.39,.083,.26)
  turn(24.47,5.66,west,1.58,2.66)
}

function storage({patch,turn,wet,drain,litter,cut}) {
  patch(.79,1.24,8.17,2.28)
  turn(1.21,.28,north,1.68,2.29)
  cut(11.52,.18,12.15,4.27,.06,.19)
  wet(8.47,1.34,3.11,.82,'#e3986f')
  drain(9.64,1.42)
  litter(17.45,3.84)
}

export function serviceLanes(ctx,watch) {
  const canvas=document.createElement('canvas')
  const scale=ctx.low?18:28
  canvas.width=canvas.height=sheet*scale
  const c=canvas.getContext('2d')
  c.scale(scale,scale)
  c.fillStyle='#4a4852'
  c.fillRect(0,0,sheet,sheet)
  foundry(c)
  const map=new CanvasTexture(canvas)
  map.name='Five service lanes'
  const material=ctx.material({map,side:FrontSide})
  let b,parts
  // Step around the setback of each shop. The two arms of a T junction
  // meet edge to edge on the same plane, clear of the adjoining sidewalk.
  function strip(u,v,x,z,a,spans,draw,gaps=[]) {
    const art=tools(c,rng(4278+Math.round(100*v+67*u)),b)
    const uv=(x,y)=>[(u+x)/sheet,1-(v+y)/sheet]
    c.save()
    c.translate(u,v)
    c.beginPath()
    b.push(x,asphalt+.006,z,a)
    let l=0,width=0
    for(const [r,h,k] of spans){
      c.rect(l,h,r-l,k-h)
      b.quad([l,0,k],[r,0,k],[r,0,h],[l,0,h],{kind:'asphalt'},[uv(l,k),uv(r,k),uv(r,h),uv(l,h)])
      width=Math.max(width,k)
      l=r
    }
    c.clip()
    art.road(l,width)
    draw(art)
    // Shadows at the foot of each wall stop at the cross passages.
    if(gaps.length){
      c.beginPath()
      c.rect(0,0,l,width)
      for(const [edge,x0,x1] of gaps)c.rect(x0,edge-.9,x1-x0,1.8)
      c.clip('evenodd')
    }
    let start=0
    for(const [end,h,k] of spans){
      for(const edge of [h,k]){
        const side=edge===h?1:-1
        const shadow=c.createLinearGradient(0,edge,0,edge+side*.83)
        shadow.addColorStop(0,'#171126c1')
        shadow.addColorStop(1,'#28183500')
        art.rect(start,edge,end-start,side*.83,shadow)
      }
      start=end
    }
    c.restore()
    b.pop()
    parts.push(b.indexCount)
  }
  function site(name,draw) {
    b=new Batch()
    parts=[]
    draw()
    const mesh=b.build(ctx,{name,material,shadow:false})
    watch(mesh,[[ctx.low?43:56,0]],parts)
  }
  site('Vane cable trenches',()=>{
    strip(.5,.36,-153.6,98.5,north,[[53,0,11]],station)
  })
  site('Print shop apron',()=>{
    strip(.5,12,-124.6,155.02,west,[[27.56,4.14,11.55],[31.9,4.14,9.96],[54.72,0,9.96]],printYard)
  })
  site('Lyra passage',()=>{
    strip(.5,24.1,13.97,149.12,west,[[29.36,0,5.99]],lyra,[[0,0,3.19],[5.99,0,4.36]])
    strip(.5,30.6,9.61,143.13,north,[[23.45,0,4.36]],art=>wings(art,4.36,true))
    strip(25.1,30.6,10.78,172.32,north,[[23.2,0,3.19]],art=>wings(art,3.19,false))
  })
  site('Lark and Terrace',()=>{
    strip(.5,35.5,162.4,98.9,north,[[15.2,.6,5.6],[26.6,0,5.6],[38,1.6,5.6],[53.8,.4,5.6]],theatre,[[5.6,31.9,37.4]])
    strip(.5,41.6,168,61.5,0,[[17.1,0,5.5],[35.9,.5,5.5]],terrace)
  })
  site('Exchange docks',()=>{
    strip(.5,47.6,178,170,north,[[28.5,0,7],[49,0,5]],exchange,[[7,24,28.5]])
    strip(31,24.1,185,141.5,0,[[18.9,0,4.5]],storage)
  })
  // Pool the light beneath the existing hoods, just inside the work yards.
  for(const [x,z] of [[-153.01,83.61],[-143.24,82.21],[-142.45,150.29],[-136.6,144.05],[-170.64,145.65],
    [171.08,62.05],[194.81,66.46],[178.57,160.58],[184.45,156.22],[200.25,142.04]])
    ctx.light(x,-16.31,z,5.14,0xffa253,1.53)
  ctx.light(-152.29,-15.13,60.39,6.03,0xffb460,1.53)
  ctx.light(194.6,-17.26,62.91,3.72,0x6bcde9,.66)
  ctx.light(178.92,-17.26,154.55,4.41,0xff684d,.85)
  for(const [x,z] of [[7.31,143.83],[4.83,148.42],[-5.88,148.42],[-6.32,143.83]])
    ctx.light(x,-17.39,z,4.09,0xff934a,1.09)
}
