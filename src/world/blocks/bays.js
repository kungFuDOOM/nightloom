import {CanvasTexture, FrontSide} from 'three'
import {rng} from '../batch.js'
import {studio} from './windows/studios.js'

// A shop floor, a rehearsal room, an office and an apartment read as very
// different silhouettes at dusk. Keep seven distinct profiles and nine
// lighting studies on one sheet. Alpha is the silvering on the glass.
const cut=[
  // sill, head, jamb, upper sash, lower sash, frame, coat, light, return
  [44,  7,  7, 2,3,'#203445','#39586a','#bdbbb1','#273c50'],
  [66, 28, 37, 2,2,'#592f39','#ac6542','#ebbd85','#7b3e35'],
  [55, 18, 27, 4,4,'#352d3a','#9d4844','#cb9771','#6d3c46'],
  [54,  9, 22, 3,3,'#25253e','#56536a','#ab8c86','#3c354e'],
  [30,  7,  8, 2,2,'#2c4d51','#487775','#a7b79a','#274b51'],
  [58, 17, 34, 3,2,'#483542','#cfb699','#f6dfb3','#967867'],
  [62, 34, 30, 3,3,'#403543','#8f5146','#d48e70','#713747'],
  [28, 27, 12, 2,2,'#303440','#625568','#997866','#3c3946']
]

const skylight=[
  ['#393047','#5b6377','#362e45','#7e7588'],
  ['#284059','#52758f','#343d54','#789396'],
  ['#666588','#b4918d','#5d4668','#e2b497'],
  ['#483852','#695870','#3d3648','#ac7f81'],
  ['#2f4151','#3a576b','#293c55','#8aa6a1'],
  ['#7e5655','#b68875','#935058','#ffca8c'],
  ['#e7a968','#f2c08d','#955852','#ffe9b4'],
  ['#ce7972','#fab38b','#ac605b','#ffd396'],
  ['#944c63','#ffc58d','#bb5952','#ffe69a']
]

function study(c,index,lit) {
  // One louvre. The seven spaces below it each show a late shift.
  if(index===7 && lit>0) {
    index=lit-1
    lit=8
  }
  const roll=rng(6012+index*421+lit*69997)
  const [sill,head,jamb,sash,bars,iron,stone,lip,shade]=cut[index]
  const amber=lit>4, panelled=index===3||index===5
  const base=256-sill, width=256-2*jamb, height=base-head
  const arch=index===1?45:index===6?20:0
  const box=(x,y,w,h,p)=>{
    c.fillStyle=p
    c.fillRect(x,y,w,h)
  }
  function wash(x,y,w,h,colors) {
    const grad=c.createLinearGradient(x,y,x,y+h)
    for(let j=0;j<colors.length;j++) grad.addColorStop(j/(colors.length-1),colors[j])
    box(x,y,w,h,grad)
  }
  function swipe(x,y,w,h,a,p) {
    c.fillStyle=p
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+w*.34,y+a*.34+h*.04)
    c.lineTo(x+w*.4,y+a*.4+h*.21)
    c.lineTo(x+w*.89,y+a*.89)
    c.lineTo(x+w,y+a+h*.12)
    c.lineTo(x+w*.79,y+a*.79+h*.97)
    c.lineTo(x+w*.19,y+a*.19+h*.66)
    c.lineTo(x,y+h*.82)
    c.fill()
  }
  function shape(d) {
    c.beginPath()
    c.moveTo(jamb-d,base+d)
    c.lineTo(jamb-d,head-d+arch)
    if(arch) c.bezierCurveTo(jamb-d,head-d-arch*.32,256-jamb+d,head-d-arch*.32,256-jamb+d,head-d+arch)
    else c.lineTo(256-jamb+d,head-d)
    c.lineTo(256-jamb+d,base+d)
    c.closePath()
  }
  function pane(d,p) {
    shape(d)
    c.fillStyle=p
    c.fill()
  }
  function etch(x,y,w,h,p) {
    box(x,y,w,h,p)
    c.globalCompositeOperation='destination-out'
    box(x,y,w,h,'#0000005e')
    c.globalCompositeOperation='source-over'
  }

  box(-1,-1,258,258,stone)
  wash(0,base+5,256,sill-5,['#27163979','#2916320f','#ffc0a119'])
  if(index===2 || index===6) {
    for(let j=0;j<23;j++) {
      const y=11*j
      box(0,y,256,1.1,'#ffd4bf36')
      for(let i=-1;i<11;i++) {
        const x=i*27+(j%2)*13
        box(x,y,1.4,10,'#f4c5a521')
        if(roll()>.74) box(x+1,y+1,25,10,roll()>.5?'#f5bfac29':'#412b452b')
      }
    }
  }
  if(index===2 || index===5) for(const x of [1,246]) {
    box(x,0,9,256,lip)
    box(x+3,0,3,256,shade)
  }
  if(index===1||index===6) {
    box(0,base+15,256,9,lip)
    box(0,base+22,256,4,shade)
    box(0,6,256,2,'#f8e2b658')
    pane(13,lip)
    pane(8,shade)
    pane(5,stone)
    box(116,head-16,24,17,lip)
  } else if(panelled) {
    box(jamb+1,base+5,width-2,sill-13,shade)
    box(jamb+4,base+9,width-8,sill-20,stone)
    for(let k=0;k<10;k++) {
      const x=jamb+7+k*(width-10)/10
      box(x,base+9,6,sill-20,shade)
      box(x,base+9,2,sill-20,lip)
    }
    box(jamb,base+7,width,4,'#26172c77')
    box(0,base+6,256,2,lip)
  } else {
    box(0,base+3,256,6,shade)
    box(0,base+13,256,2,lip)
  }
  for(let j=0;j<21;j++) {
    const x=roll()*256
    swipe(x,roll()*256,4+roll()*39,2+roll()*5,12,roll()>.5?'#32203821':'#fffff229')
    box(x,base,1+roll()*4,roll()*sill,'#39213d16')
  }
  pane(Math.min(jamb*.46,5),iron)
  // Dull wall and polished metal need separate responses under a grazing sun.
  c.globalCompositeOperation='destination-out'
  box(0,0,256,256,'#00000065')
  c.globalCompositeOperation='source-over'
  if(index===7) {
    for(let i=head;i<base-2;i+=13) {
      box(jamb,i,width,12,iron)
      box(jamb,i+2,width,5,shade)
      etch(jamb,i+7,width,2,lip)
    }
    box(123,head,5,height,iron)
    return
  }
  c.save()
  shape(0)
  c.clip()
  const glint=skylight[lit][3]
  c.save()
  c.translate(jamb,head)
  c.scale(width/220,height/192)
  studio(c,index,lit,roll,skylight[lit])
  c.restore()
  const bar=panelled?5.4:4
  for(let j=1;j<sash;j++) {
    const x=jamb+j*width/sash
    box(x-3,head,bar+4,height,'#1b103043')
    etch(x-2,head,bar,height,iron)
    const y=head+15+roll()*height*.66
    swipe(x-2,y,2,27,0,glint+'8c')
    box(x-2,head,1.3,height,'#d4b5a49a')
  }
  for(let j=1;j<bars;j++) {
    const y=bars===2?head+height*(arch?.38:.55):head+j*height/bars
    box(jamb,y-2,width,bar+4,'#180f394c')
    etch(jamb,y-3,width,bar+1,iron)
    swipe(jamb+roll()*width*.6,y-4,44,2,0,glint+'a1')
    box(jamb,y-3,width,1.2,'#ffe9c1bd')
  }
  // Deep jambs, a short break in the top edge of the sill and the
  // light from inside turning the corner onto the paint.
  etch(jamb,head,5,height,iron)
  etch(jamb+width-5,head,5,height,iron)
  box(jamb+5,head,1.6,height,lip+'95')
  if(amber)swipe(jamb+width-7,base-54,4,45,0,'#ff97687a')
  etch(jamb,base-6,width,5,shade)
  box(jamb+4,base-8,width-10,2,glint)
  c.restore()
}

function sheet(low) {
  const canvas=document.createElement('canvas')
  canvas.width=low?1024:2048
  canvas.height=low?512:1024
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(canvas.width/2048,canvas.height/2048)
  for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
    c.save()
    c.translate(256*i,256*j)
    c.beginPath()
    c.rect(0,0,256,256)
    c.clip()
    study(c,i,j)
    c.restore()
  }
  const t=new CanvasTexture(canvas)
  t.anisotropy=low?2:4
  return t
}

const rooms=`
  vec2 bay=floor(vCard);
  float column=bay.x+.2*bay.y;
  vec3 rand=fract(bay.xyx*vec3(.13517,.15479,.23128));
  rand+=dot(rand,rand.yzx+31.71);
  vec3 state=fract((rand.xxy+rand.yzx)*rand.zyx);
  float suite=state.x;
  float row=fract(.179675*bay.y+.1731*floor(.457*bay.x));
  bool late=suite>.865 || (row>.87 && suite>.315);
  // Stagger the late shifts across diagonals as well as along the street.
  float studio=fract(dot(bay,vec2(.2263,.4662))+.021*state.y);
  float roomChoice=fract(dot(bay,vec2(.532,.314))+.053*state.y);
  float room=late ? 5.+floor(3.*roomChoice) : floor(5.*studio);
  room=k==7 ? 0. : room;
  bool occupied=mod(bay.x+5.*bay.y+4.*mod(float(k),4.),17.)<.5;
  vec2 cell=k!=7 && late && occupied ? vec2(7.,6.-float(k)) : vec2(float(k),7.-room);
  vec2 screen=fract(vCard);
  if(state.z>.498)screen.x=1.-screen.x;
  vec2 point=(cell+.017+.966*screen)*.125;
  vec4 mark=textureGrad(card,point,dFdx(vCard)*.121,dFdy(vCard)*.121);
  float lamp=k==7 ? 0. : smoothstep(.645,.956,mark.a);
  float bulb=late ? .45+.58*fract(91.3*suite) : mix(.037,.225,step(3.5,room));
  float litRoom=lamp*bulb*(.62+.59*night);
  float loft=k==0||k==4?1.:.35;
  k=lamp>.28 ? 8 : (k==2||k==6 ? 1 : k==0||k==3||k==4||k==7 ? 4 : 2);
  mark.rgb*=1.+(state.y-.45)*.27*lamp;
  mark.rgb+=vec3(.123,.037,-.067)*(state.z-.61)*lamp;
  mark.a=.785+.14*suite;
`
const reflection=`
  vec3 mirror=reflect(-eye,N);
  float horizon=dot(mirror,vec3(.684,-.08,.731))+.004*column;
  float angle=mirror.y+.07;
  float haze=smoothstep(-.12,.31,angle);
  float reflection=step(angle,.005+.31*fract(floor(horizon*23.)*.3879));
  vec3 fog=mix(vec3(.205,.205,.32),vec3(.58,.652,.874),haze);
  fog=mix(fog,vec3(.92,.542,.382),.53*(1.-night)*exp(-abs(7.*angle)));
  fog*=1.-.45*reflection;
  float gleam=smoothstep(-.027,.035,angle+.12*horizon-.24)
             -smoothstep(.055,.087,angle+.12*horizon-.24);
  float frost=lamp*(1.-litRoom*.71)*loft;
  base=mix(base,fog,.41*frost);
  base+=vec3(.102,.067,.06)*gleam*frost;
`

// One quad per wall. Coordinates run in whole bays, with an integer phase
// offset so the row of lamps never repeats on all four sides of a tower.
export function upperMaterial(ctx) {
  const map=sheet(ctx.low)
  const m=ctx.material({map,side:FrontSide,alphaTest:0,name:'Upper storeys'})
  if(m.fragmentShader) {
    m.fragmentShader=m.fragmentShader
      .replace('vec4 mark=texture2D(card,vCard);',rooms)
      .replace('float glow=vSurface.y;',reflection+'\n  float glow=litRoom;')
    m.userData.cutoutMap=null
  }
  return m
}
