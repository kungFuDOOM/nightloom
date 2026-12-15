import { rng } from '../batch.js'
import { asphalt } from '../street/map.js'
import { transfers } from './transfers.js'

const themes={
  docks:    ['gate','hose','meter','bills',0xff9645,0x3de3ce],
  park:     ['pots','bills','workshop','hose',0xffb859,0x76ffc0],
  opera:    ['bills','workshop','gate','meter',0xff6844,0x82aaff],
  parade:   ['workshop','lockers','pots','bills',0xff6587,0xffbe62],
  exchange: ['lockers','meter','gate','workshop',0x31daff,0xff9754]
}
const iron={kind:'iron',color:0x383344}
const brass={kind:'zinc',color:0xb59574}
const plain=Array(4).fill([992/1024,16/1024])
function panel(b,x,y,d,w,h,style) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,d],[r,y,d],[r,y+h,d],[l,y+h,d],style,plain)
}

// Closed returns on all projecting casings. From the street the dark
// sides and the thin highlight on the lip often show before the front.
function casing(b,x,y,w,h,d,side=iron) {
  const l=x-w/2,r=x+w/2,t=y+h
  b.quad([l,y,0],[l,y,d],[l,t,d],[l,t,0],side,plain)
  b.quad([r,y,d],[r,y,0],[r,t,0],[r,t,d],side,plain)
  b.quad([l,t,d],[r,t,d],[r,t,0],[l,t,0],side,plain)
  b.quad([l,y,0],[r,y,0],[r,y,d],[l,y,d],side,plain)
}

function lamp(kit,b,f,x,y,w,col) {
  const m={color:col,glow:-2.23}
  casing(b,x,y,w,.21,.276)
  panel(b,x,y,.276,w,.21,iron)
  panel(b,x,y+.027,.281,w-.093,.106,m)
  b.quad([x-w*.4,y-.004,.049],[x+w*.4,y-.004,.049],
    [x+w*.4,y-.004,.273],[x-w*.4,y-.004,.273],m,plain)
  kit.ctx.light(f.x+x*f.nz+.73*f.nx,asphalt+y-.14,f.z-x*f.nx+.73*f.nz,7.75,col,2.18)
}

const paint=color=>({kind:'paint',color})
const edge=paint(0x282334)
function wall(b,uv) {
  return (key,x,y,d,w,h,kind='paint',glow=0,color=0xffffff)=>{
    const l=x-w*.5,r=x+w*.5
    b.quad([l,y,d],[r,y,d],[r,y+h,d],[l,y+h,d],{kind,color,glow},uv[key])
  }
}

function ground(b,uv) {
  return (key,x,d,w,h,y,kind='asphalt',color=0xffffff)=>{
    const l=x-w*.5,r=x+w*.5
    b.quad([l,y,d+h/2],[r,y,d+h/2],[r,y,d-h/2],[l,y,d-h/2],{kind,color},uv[key])
  }
}

function fixture(b,print,paving,rand,key,x,w0,accent) {
  if(!key){
    // Older pipes stay where the new service cabinets were taken out.
    if(rand()<.57)return
    panel(b,x,.39,.048,.19,4.24,edge)
    panel(b,x-.045,.39,.056,.043,4.24,paint(accent))
    for(const y of [.66,2.16,3.95])panel(b,x,y,.062,.26,.103,iron)
    return
  }
  if(key==='bills') {
    const w=Math.min(w0,2.19+rand()*1.28)
    const y=.52+rand()*.18
    panel(b,x,y,.011,w*.91,1.92,iron)
    print(key,x,y+.02,.016,w,1.98,'paper',.11)
  } else if(key==='pots'){
    const w=Math.min(w0,2.12+rand()*.72)
    const h=.59+rand()*.36
    casing(b,x,h,w,.14,.247)
    panel(b,x,h,.247,w,.14,brass)
    panel(b,x,h,.25,w,.058,iron)
    print(key,x,h+.115,.173,w,1.16+rand()*.44,'leaf',.18)
    print('damp',x,.412,.014,w,h-.4,'stone')
    paving('leaves',x,.39,w,.66,.0064,'paper')
  } else if(key==='hose') {
    panel(b,x,.79,.048,.81,1.03,edge)
    print(key,x,.57,.065,1.36,1.4,'iron',.1)
    print('damp',x,.43,.016,.9,.55,'stone')
  } else {
    const gate=key==='gate',win=key==='workshop'
    const [w1,y,h,d]=gate?[3.8+rand()*1.6,.002,3.03,.125]:
      win?[3.05+rand(),.89,1.82,.133]:key==='meter'?[1.39,.71,.93,.167]:[2.38,.46,1.58,.207]
    const w=Math.min(w0,w1)
    casing(b,x,y,w,h,d)
    print(key,x,y,d,w,h,win?'glass':'iron',win?-.93:0,gate?accent:win&&rand()<.52?0x8cfcff:0xffffff)
    if(gate||win) {
      const cap=y+h
      casing(b,x,cap,w+.08,.134,.236)
      panel(b,x,cap,.236,w+.08,.134,iron)
      panel(b,x,cap+.024,.242,w+.034,.032,brass)
      if(gate)paving('bay',x,.95,w,1.33,.004)
      else{
        panel(b,x,y-.12,.021,w+.13,.124,edge)
        print('damp',x,.42,.013,w,.35,'stone')
      }
    } else if(key==='meter'){
      for(const s of [-1,1]){
        const u=x+s*w*.39
        panel(b,u,1.64,.019,.073,2.95,iron)
        panel(b,u+.016,1.64,.026,.021,2.95,brass)
        panel(b,u,3.58,.037,.126,.098,iron)
      }
    }
  }
}

// An expanded-metal guard over the existing vent. Keep the dark openings
// between each of the original five slats, with the drip cap above them.
function grille(b,print,f,accent) {
  const {opening:x,cover:w,pipe}=f.service
  print('grille',x,.442,.126,w,2.08,'iron')
  panel(b,x,2.55,.079,w+.16,.139,iron)
  panel(b,x,2.66,.088,w+.18,.031,paint(accent))
  if(f.seed%3===1)print('damp',x,3.39,.017,w*.87,1.19,'stone')
  if(f.seed%4!==0)print('damp',pipe,.427,.012,1.37,.71,'stone')
}

function dress(kit,f,uv,theme,index,take,legend) {
  const {width,seed,r:{district},service:{dx,opening,cover,pipe}}=f
  const rand=rng(seed+4879)
  const side=Math.sign(pipe)
  const span=width/2
  const color=theme[4+index%2]
  const accent=[0xd18a63,0xedbb76,0x7ec3bc,0xb68596][seed%4]
  // The long clear flank opposite the vent, and a second piece of wall
  // between door and vent. Keep a margin for the returns at both ends.
  const room=span-Math.abs(dx)-2.29
  const end=-side*(span-1.21)
  const run=Math.ceil(room/7.8)
  kit.face(f,69,b=>{
    b.push(0,asphalt,0)
    const print=wall(b,uv),paving=ground(b,uv)
    const focal=room/(run*2)
    const spot=end+side*focal
    const subject=theme[(index+3)%4]
    grille(b,print,f,accent)
    if(index===1) {
      const w=Math.min(cover-.08,3.22)
      print(legend,opening,2.89,.029,w,.65,'paint',.19)
    }
    panel(b,0,.355,.059,width-.04,.043,paint(accent))
    if(seed%3)print('damp',dx,3.55,.015,2.57,1.04,'stone')
    // Each stretch has a separate purpose. Put the old wall painting or
    // the busiest wicket towards a corner where it catches the street.
    for(let j=0;j<run;j++) {
      const mid=spot+j*side*2*focal
      const space=Math.min(focal*1.79,6.48)
      if(!j&&!index) {
        const w=Math.min(space,4.97+rand())
        print(district,mid,.51,.016,w,Math.min(w*.72,2.92),'paint',.21)
      } else {
        const key=j?theme[(index+j)%4]:subject
        fixture(b,print,paving,rand,take(key,space),mid,space,accent)
      }
    }
    const extra=Math.abs(dx-opening)-cover/2-1.46
    if(extra>2.4) {
      const count=Math.ceil(extra/7.9)
      for(let j=0;j<count;j++){
        const t=dx+side*(1.21+extra*(j+.5)/count)
        const key=extra<3?(rand()<.58?'meter':'hose'):theme[(index+2+j)%4]
        fixture(b,print,paving,rand,take(key,extra/count-.5),t,extra/count-.5,accent)
      }
    }
    const h=4.17+rand()*.22
    // Splice boxes and sagging cable runs stay above the door lintels.
    if(rand()<.62||!index){
      const start=-side*(span-1.1)
      const n=Math.ceil(Math.abs(pipe-start)/(8.4+rand()*5))
      const pitch=(pipe-start)/n
      for(let j=0;j<=n;j++) {
        const x=start+j*pitch
        if(j<n){
          panel(b,x,h-.159,.109,.275,.36,iron)
          panel(b,x,h-.09,.117,.211,.24,brass)
        }
        if(j)print('wire',x-pitch/2,h-.42,.073,Math.abs(pitch),.52,'iron')
      }
    }else{
      panel(b,0,4.28,.069,width-.04,.114,iron)
      panel(b,0,4.33,.074,width-.04,.038,brass)
    }
    if(index<3) {
      const x=index===0?spot:index===1?opening:dx
      lamp(kit,b,f,x,index===2?3.24:3.61,.82+rand()*.84,color)
    }
    // A narrow bituminous seam follows the wall. Separate paper scraps
    // and the hatches out in the traffic from the dirt under the pipes.
    const num=Math.ceil(width/(10+rand()*5))
    const step=(width-.15)/num
    for(let j=0;j<num;j++){
      const x=(j+.5-num*.5)*step
      const d=.62+rand()*.47
      paving('run'+(rand()*4|0),x,d/2,step,d,.002)
      if(rand()<.48)paving(rand()<.65?'papers':'leaves',x+rand()*3-1.5,.51+rand()*.61,.83+rand(),.68,.007,'paper')
    }
    if(rand()<.79)paving('drain',pipe,.79,1.25,.77,.005,'iron')
    if(rand()<.77)paving('rain',opening,1.06,3.97,1.68,.003,'zinc')
    if(index%2===0)paving('patch',spot,1.31,3.28,1.64,.0035)
    else if(rand()<.65)paving('hatch',dx,1.28,1.91,1.24,.005,'iron')
    b.pop()
  },'alleys')
}

// Two old marshalling courts under the viaduct, each entered from a
// different street. The pairs of wheel marks continue into the apron.
function apron(kit,uv,east) {
  kit.draw(84,b=>{
    if(east)b.push(-218.5,asphalt,-79.5)
    else b.push(-310.5,asphalt,11,Math.PI/2)
    const paving=ground(b,uv)
    const rand=rng(east?782:237)
    for(let j=0;j<5;j++){
      const x=(j-2)*4.35
      const d=2+rand()*7
      paving('patch',x+rand(),d,3+rand(),4+rand()*3,.001)
      if(j%2===0)paving('bay',x,3.19,3.8,2.36,.0042)
      if(j===1||j===3)paving('hatch',x,1.48,2.33,1.46,.0057,'iron')
      b.push(x+rand()-.5,0,12.1,Math.PI/2)
      paving('tracks',0,0,16,2.32,.0026)
      b.pop()
      if(rand()<.63)paving('rain',x,9+rand()*6,4,2.87,.0038,'zinc')
      paving('drain',x,21,1.62,1.06,.0048,'iron')
      paving(j%2?'leaves':'papers',x+.73,20+rand()*2,1.32,.64,.0068,'paper')
    }
    for(let j=0;j<2;j++)paving('run1',0,8.3+j*7,21,.42,.0022)
    b.pop()
  },'alleys')
}

export function alleys(kit) {
  const {uv,map}=transfers()
  kit.layer('alleys',{map,shadow:false,alphaTest:.38})
  const blocks=new Map()
  for(const r of kit.lots)if(r.ground){
    const id=100*r.k+r.n
    if(!blocks.has(id))blocks.set(id,[])
    blocks.get(id).push(r)
  }
  const serial={docks:0,park:0,parade:0,exchange:0,opera:0}
  for(const lots of blocks.values()){
    // Single lots include the two bridge yards, dressed separately.
    if(lots.length===1)continue
    const faces=lots.flatMap(r=>r.faces.filter(f=>f.service))
    const {district,k,n}=lots[0]
    const theme=themes[district]
    if(district==='docks' && (k===-3&&n===-1||k===-4&&n===0))apron(kit,uv,k===-3)
    const score=f=>f.width*.5-Math.abs(f.service.dx)
    faces.sort((a,b)=>score(b)-score(a))
    // Keep narrative details to one of each per block. Once the useful
    // spaces are spoken for, let the remaining walls breathe.
    const stock={gate:1,hose:1,bills:1,pots:1,lockers:1,meter:1,workshop:1}
    const fallback=Object.keys(stock)
    function take(key,w) {
      const fits=k=>stock[k]>0 && (w>=2.88||k!=='gate'&&k!=='workshop')
      if(!fits(key))key=fallback.find(fits)
      if(key)stock[key]--
      return key
    }
    const legend=district+(serial[district]++)
    faces.forEach((f,i)=>dress(kit,f,uv,theme,i,take,legend))
  }
}
