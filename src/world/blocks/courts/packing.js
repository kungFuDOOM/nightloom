import { FrontSide } from 'three'
import { Batch, rng } from '../../batch.js'
import { facades } from '../sites.js'
import { panel, pane, pier, material, ink, patina, verdigris, brass, buff, clay, flash, signs } from '../turner/drawing.js'
import { paint } from './packing/print.js'

const dark=material(0x221e39,'iron',.62), red=material(0xac3a39,'paint')
const ochre=material(0xe59146,'paint'), stone=material(0x876660,'stone')
const lamp={kind:'glass',color:0xffcb77,glow:1.64}
const tile={kind:'ceramic',color:0x407679}
const grade=-19.2

// Narrow relief. The old dado is 69 mm proud, so the lower openings
// start just outside that plane. Only the edge of the sill reaches 150 mm.
function frame(b,x,y,w,h,coat=patina,d=.11) {
  for(const i of signs) {
    const u=x+i*(w+.08)/2
    pier(b,u,y,.092,h,d,coat)
    panel(b,u-.023,y,d+.003,.012,h,flash)
  }
  b.box(x,y+h+.066,d*.5,w+.26,.138,d,coat)
  panel(b,x,y+h+.106,d+.003,w+.24,.022,brass)
  b.box(x,y-.055,.067,w+.28,.105,.134,coat)
}
function bars(b,x,y,w,h,n) {
  for(let j=1;j<n;j++)panel(b,x+w*(j/n-.5),y,.117,.025,h,ink)
  for(let j=0;j<2;j++)panel(b,x,y+.09+j*(h-.18),.123,w,.048,ink)
}
function conduit(b,x,h,coat) {
  panel(b,x+.03,0,.074,.158,h,dark)
  b.rod([x,0,.079],[x,h,.079],.052,coat,7,.052,false)
  for(let y=.36;y<h-.12;y+=2.73) {
    b.box(x,y,.08,.193,.084,.127,ink)
    panel(b,x,y-.024,.146,.117,.048,brass)
  }
}
function hatch({b,art,shop},x,i,w=1.54) {
  panel(art,x,.122,.083,w,2.44,{kind:'paint',glow:.215},shop.doors[i])
  frame(b,x,.122,w,2.44,ink,.127)
  panel(b,x+.19,.14,.089,w*.405,.104,flash)
  for(const s of signs)b.box(x+s*w*.078,1.122,.103,.029,.161,.062,brass)
  panel(b,x+w*.5+.236,1.29,.079,.148,.29,ink)
  panel(b,x+w*.5+.236,1.45,.085,.103,.079,brass)
  panel(b,x+w*.5+.236,1.36,.085,.051,.022,lamp)
}
function shade(b,x,y,w) {
  b.box(x,y+.07,.065,w+.17,.187,.127,ink)
  panel(b,x,y+.028,.13,w,.068,lamp)
  panel(b,x,y+.122,.131,w+.16,.024,flash)
  for(let j=0;j<5;j++)panel(b,x+(j-2)*w*.217,y+.025,.133,.018,.086,patina)
}

function dispatch({b,marks,tiles,ctx,art,shop},x) {
  const w=3.31,y=1.074
  panel(marks,x,y,.059,w,1.65,{kind:'glass',glow:1.01},tiles.dispatch)
  frame(b,x,y,w,1.65,patina,.129)
  for(let j=-1;j<=1;j++) {
    const u=x+j*w*.25
    b.box(u,y+.83,.086,.048,1.67,.063,ink)
    panel(b,u-.009,y,.12,.013,1.65,brass)
  }
  panel(b,x,y+1.283,.108,w,.054,ink)
  b.box(x,y-.045,.118,w+.33,.069,.064,brass)
  panel(b,x,.037,.081,w+.21,.906,tile)
  for(let j=-4;j<=4;j++)panel(b,x+.368*j,.04,.085,.018,.9,patina)
  for(let j=1;j<4;j++)panel(b,x,j*.229,.086,w+.21,.024,patina)
  panel(b,x,.051,.09,w+.22,.102,ink)
  b.box(x,3.345,.053,w+.08,.794,.108,ink)
  panel(marks,x,2.991,.115,w,.72,{kind:'paint',glow:.41},tiles.enamel)
  shade(b,x,3.825,1.45)
  ctx.light(-x,-16.76,79.46,4.31,0xff8a42,1.29)
  panel(art,x+2.034,1.514,.047,.406,.685,{kind:'paint',glow:.14},shop.cards[2])
  // Metal tray for the paper chits and an old bell on the jamb.
  b.box(x+1.428,1.188,.109,.392,.206,.06,red)
  panel(b,x+1.428,1.206,.142,.311,.041,ink)
  b.rod([x-1.754,1.51,.078],[x-1.754,1.51,.141],.096,brass,10,.082)
  b.rod([x-1.754,1.51,.141],[x-1.754,1.51,.149],.04,ink,8)
}

function overhead({b,art,shop,marks,tiles},x,w,h,k) {
  if(k<0)panel(marks,x,.098,.08,w,h,{kind:'paint',glow:.19},tiles.shutter)
  else panel(art,x,.098,.08,w,h,{kind:'iron',glow:k===4?.392:.091},shop.grilles[k])
  frame(b,x,.098,w,h,patina,.12)
  b.box(x,h+.322,.068,w+.36,.202,.141,ink)
  panel(b,x,h+.355,.143,w+.33,.045,verdigris)
  for(const s of signs) {
    const u=x+s*(w*.5+.113)
    pier(b,u,0,.119,1.21,.141,ink)
    for(let i=0;i<4;i++){
      const y=.19+i*.246
      b.quad([u-.06,y,.145],[u+.06,y+.069,.145],[u+.06,y+.201,.145],[u-.06,y+.132,.145],ochre)
    }
  }
  b.box(x,.082,.111,w-.12,.109,.055,ink)
  for(const i of signs)panel(b,x+i*w*.32,.18,.088,.239,.058,brass)
}
function factory(q) {
  const {b,kit,art,shop}=q
  const center=j=>-10.45+(2.5-j)*4.6533
  // Two rows of sash remain below the painted bottle. The first three
  // bays still work late, the end pair have been shut for the weekend.
  for(let j=0;j<6;j++){
    const x=center(j)
    for(let i=0;i<2;i++){
      const y=5.012+i*3.68
      const state=(i?['soft','dark','dark','bright','soft','dark']:['bright','soft','soft','dark','dark','soft'])[j]
      pane(kit,x,y,.041,3.4,2.32,'steel',state,1932+i*13+j)
      frame(b,x,y,3.4,2.32,stone,.085)
      if((i+j)%3===1) {
        panel(b,x+.6,y+1.593,.082,1.185,.614,ink)
        for(let k=0;k<6;k++)panel(b,x+.6,y+1.622+k*.092,.095,1.095,.057,patina)
      }
    }
    if(j===0)dispatch(q,x)
    if(j===1||j===2||j===4||j===5)overhead(q,x,3.635,3.24,[-1,-1,4,0,3,6][j])
    if(j===3){
      hatch(q,x+.922,6,1.348)
      panel(art,x-.925,1.052,.08,1.405,1.665,{kind:'glass',glow:.56},shop.sashes[2])
      frame(b,x-.925,1.052,1.405,1.665)
      shade(b,x+.89,2.89,.72)
    }
    q.cut()
    if(j===5)continue
    const p=x-2.327
    pier(b,p,0,.473,11.3,.092,stone)
    panel(b,p,1.34,.095,.338,9.96,clay)
    pier(b,p,0,.514,1.337,.117,ink)
    if(j===1||j===4)conduit(b,p+.327,11.27,patina)
  }
  for(const y of [4.188,7.951,11.441]) {
    b.box(-10.45,y,.06,28.18,.241,.121,stone)
    panel(b,-10.45,y+.077,.123,28.18,.041,buff)
    panel(b,-10.45,y-.103,.123,28.18,.051,ink)
  }
  conduit(b,3.381,11.307,patina)
}

function boxGarden(b,x,y) {
  b.box(x,y+.088,.096,1.053,.173,.101,clay)
  panel(b,x,y+.143,.149,1.081,.036,ochre)
  for(let j=0;j<31;j++) {
    const a=x+(j%11-5)*.09,h=.33+.255*(j*7%11)/10
    const z=.063+j*.002, tip=a+Math.sin(j*2.3)*.174
    b.tri([a-.074,y+.15,z],[a+.049,y+.165,z],[tip,y+h,z],
      {kind:'leaf',color:j%3===0?0x5f8e60:j%3===1?0x33675a:0x82904e})
    if(j%5===0){
      b.quad([tip-.063,y+h-.025,z],[tip+.059,y+h-.03,z],[tip+.042,y+h+.049,z],[tip-.051,y+h+.06,z],red)
      b.tri([tip-.027,y+h,z+.004],[tip+.019,y+h,z+.004],[tip,y+h+.04,z+.004],ochre)
    }
  }
}

function homes(q,center,door,windows) {
  const {b,art,shop}=q
  hatch(q,center,door)
  if(door===5){
    panel(b,center,2.178,.098,1.284,.301,patina)
    for(let j=0;j<4;j++)panel(b,center,2.234+j*.052,.102,1.172,.026,ink)
    conduit(b,13.106,3.657,ink)
    panel(art,9.986,1.434,.043,.445,.74,{kind:'paper',glow:.095},shop.cards[3])
  }
  for(const [i,x] of windows.entries()){
    panel(art,x,.827,.079,1.465,1.862,{kind:'glass',glow:i===1?.85:.47},shop.sashes[(i+1)%4])
    frame(b,x,.827,1.465,1.862,stone)
    bars(b,x,.827,1.465,1.862,8)
    if(i===(door===5?2:0))boxGarden(b,x,.797)
  }
  shade(b,center,2.935,.647)
}

function copley(q,list) {
  const {b,kit,art,shop}=q
  // Register the kitchen sashes with the pair of rows already above
  // the shared wall. Only the last two columns face the loading court.
  const f=facades(list.find(r=>r.id==='Copley'),list).find(f=>f.dir==='+x')
  const p=f.pitch
  for(const [j,y0] of f.sills.entries()){
    const y=y0-grade
    if(y0>f.chimney+.6)break
    if(j%4===0)q.cut()
    for(const i of [3,4]){
      const x=i*p
      const seed=11*j+i
      const state=seed%7===0?'bright':seed%5<2?'soft':'dark'
      pane(kit,x,y,.044,f.ww,f.wh,'home',state,seed)
      frame(b,x,y,f.ww,f.wh,stone,.097)
      panel(b,x,y+f.wh+.025,.101,.181,.174,buff)
      if(seed%4===1)bars(b,x,y,f.ww,.662,7)
      if(seed%5===0)boxGarden(b,x,y)
    }
  }
  q.cut()
  conduit(b,3.5*p,41.114,patina)
  homes(q,4*p,4,[3*p])
  // Meters, lateral and cut-off.
  const x=6.941
  conduit(b,x-.44,4.063,ink)
  b.box(x,1.639,.063,.662,.813,.126,patina)
  panel(b,x,1.309,.127,.541,.673,verdigris)
  for(const i of [-1,1]){
    const a=x+.15*i
    b.rod([a,1.795,.127],[a,1.795,.147],.124,ink,9)
    panel(b,a,1.74,.149,.161,.105,buff)
    panel(b,a,1.748,.150,.102,.025,ink)
    b.tri([a-.015,1.78,.15],[a+.015,1.78,.15],[a+.053*i,1.829,.15],dark)
    for(let j=0;j<5;j++)panel(b,a,1.378+j*.046,.132,.166,.024,ink)
    panel(b,a,.1,.092,.044,1.208,patina)
  }
  panel(art,x,.495,.083,.221,.331,{kind:'paper',glow:.089},shop.cards[3])
}

// Kitchen door and the last row of booths in the diner. Fluted
// stainless panels wrap the old masonry at the foot of the window.
function diner({b,kit,art,shop}) {
  const x=-.68
  panel(art,x,.956,.08,5.08,1.872,{kind:'glass',glow:.855},shop.glass[5])
  frame(b,x,.956,5.08,1.872,ink,.117)
  for(const s of [-1,0,1])pier(b,x+s*1.27,.956,.051,1.872,.108,patina)
  panel(b,x,2.379,.116,5.08,.057,patina)
  panel(b,x,0,.085,5.31,.866,patina)
  for(let j=0;j<9;j++)panel(b,x,.084+j*.081,.089,5.3,.025,flash)
  b.box(x,3.095,.058,5.57,.208,.117,red)
  panel(b,x,3.107,.12,5.52,.039,buff)
  hatch({b,art,shop},3.43,6)
  shade(b,3.43,2.957,1.092)
  panel(art,4.886,1.336,.044,.503,.889,{kind:'paper',glow:.13},shop.cards[3])
  pane(kit,6.327,1.426,.04,1.366,1.251,'steel','soft',418)
  frame(b,6.327,1.426,1.366,1.251)
  conduit(b,7.317,3.83,patina)
}

function cold(q) {
  const {b,kit,art,shop}=q
  overhead(q,16.41,4.75,3.195,2)
  hatch(q,19.942,7,1.352)
  for(const x of [9.471,11.213,12.958]) {
    panel(b,x,1.21,.073,1.52,1.88,ink)
    for(let i=0;i<12;i++)panel(b,x,1.317+i*.143,.091,1.375,.076,verdigris)
    frame(b,x,1.21,1.52,1.88)
  }
  panel(art,19.352,3.17,.044,.499,.801,{kind:'paper',glow:.141},shop.cards[1])
  conduit(b,8.46,5.35,patina)
  for(let j=0;j<4;j++){
    const x=10.196+j*3.051
    pane(kit,x,4.141,.042,2.685,.842,'steel',j===1?'soft':'dark',1047+j)
    frame(b,x,4.141,2.685,.842,ink,.084)
  }
}

// Large stains belong to the apron painting. In arm's reach, the
// last few chevrons have actual chipped edges and leaves sit on top.
function corner(b) {
  const r=rng(17261)
  const line=material(0xd09551,'paint'), faded=material(0xb78754,'paint')
  for(let j=0;j<10;j++){
    const z=74.916+j*.549
    for(let i=0;i<6;i++){
      const x=-3.971+i*.18,h=z-i*.088
      if(r()<.11)continue
      b.quad([x,.011,h],[x+.177,.011,h-.091],[x+.179,.011,h-.182],[x,.011,h-.077-r()*.041],i===1?faded:line)
    }
  }
  for(let j=0;j<12;j++){
    const z=74.47+j*.484
    b.quad([-2.903,.012,z+.462],[-2.789,.012,z+.48],[-2.798,.012,z],[-2.894,.012,z+r()*.05],j%4?line:faded)
  }
  for(const x of [3.47,8.12,17.43,22.08]){
    for(const s of signs){
      const u=x+1.78*s
      for(let j=0;j<7;j++){
        const z=73.62+j*.939
        b.quad([u-.064,.011,z+.929],[u+.058,.011,z+.928],[u+.061,.011,z+r()*.17],
          [u-.053,.011,z+r()*.047],r()>.32?line:faded)
      }
      const v=u-.271*s
      b.quad([v-.31,.013,73.72],[v+.31,.013,73.72],[v+.31,.013,73.599],[v-.31,.013,73.599],line)
    }
  }
  const colours=[0x93613e,0xbc5633,0x8f4835,0xd6943b,0x654236].map(c=>material(c,'leaf'))
  for(let i=0;i<112;i++){
    const x=i<55?-4.075+6.2*r()**2:1.8+22*r(),z=80.059-4.67*r()**3
    if(Math.abs(x+2.897)<.732&&Math.abs(z-79.187)<.411)continue
    const a=6.28*r(),s=Math.sin(a),c=Math.cos(a),k=.59+r()*.69
    const at=(u,v,y)=>[x+k*(u*c-v*s),y,z+k*(v*c+u*s)]
    b.tri(at(-.081,.056,.014),at(.082,.013,.014),at(.014,-.047,.014),dark)
    b.tri(at(-.077,0,.016),at(-.029,.052,.019),at(.091,0,.026),colours[i%5])
    b.tri(at(-.077,0,.016),at(.091,0,.026),at(-.019,-.04,.029),colours[(i+1)%5])
  }
}

function drain(b,x,z,w,d) {
  const slab=(u,v,y,a,c,mat)=>b.quad([u-a/2,y,v+c/2],[u+a/2,y,v+c/2],[u+a/2,y,v-c/2],[u-a/2,y,v-c/2],mat)
  slab(x,z,.014,w+.145,d+.159,stone)
  slab(x,z,.017,w+.076,d+.081,patina)
  slab(x,z,.02,w,d,dark)
  const n=Math.round(w/.075)
  for(let i=1;i<n;i++)slab(x+w*(i/n-.5),z,.026,.026,d,patina)
  slab(x,z,.029,w,.042,patina)
}

export function packingYard(b,list,parts,kit,ctx) {
  const {art,glass,panes}=kit
  const tiles=paint(ctx.low),marks=new Batch()
  function cut() {
    parts.push(b.indexCount)
    panes.push(glass.indexCount)
  }
  const q={b,kit,art,shop:kit.storefronts.tiles,tiles,marks,ctx,cut}
  function wall(x,z,turn,draw) {
    for(const layer of [b,art,glass,marks])layer.push(x,grade,z,turn*Math.PI/2)
    draw(q,list)
    for(const layer of [b,art,glass,marks])layer.pop()
    cut()
  }
  wall(0,80.3,2,factory)
  wall(-4.3,86.5,1,copley)
  wall(0,63.4,0,cold)
  wall(0,66,0,q=>homes(q,-11.4,3,[-14.2,-8.6,-5.8]))
  wall(-4,66,1,({b,art,shop})=>{
    conduit(b,.342,22.6,patina)
    panel(art,1.13,1.222,.075,.96,1.415,{kind:'glass',glow:.49},shop.sashes[0])
    frame(b,1.13,1.222,.96,1.415)
    for(let i=0;i<5;i++){
      const y=5.47+i*3.251
      panel(b,1.13,y,.039,.873,.642,ink)
      for(let j=0;j<5;j++)panel(b,1.13,y+.078+j*.106,.074,.748,.052,stone)
    }
  })
  wall(0,64,0,diner)
  wall(0,74,2,q=>homes(q,8.79,5,[6.06,11.51,14.24]))
  b.push(0,grade,0)
  corner(b)
  for(const [x,z] of [[-2.897,79.187],[3.47,73.01],[17.43,73.01],[14.68,64.25]])drain(b,x,z,1.094,.473)
  b.pop()
  parts.push(b.indexCount)
  const y=grade+.008
  marks.quad([-16,y,81],[40,y,81],[40,y,63],[-16,y,63],{kind:'asphalt'},tiles.court)
  const sheet=marks.build(ctx,{map:tiles.map,name:'Bottle returns',shadow:false,side:FrontSide})
  kit.watch(sheet,[[92,0]])
}
