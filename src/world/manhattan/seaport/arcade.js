import {rng} from '../../batch.js'
import {bay,gold,grade,iron,lamp,local,plate,red,roundel,sage,shell,soot,strip,tin} from './metal.js'
import {pennants,stall} from './trade.js'
import {monitor} from './works.js'

// The fish arcade sits under the long roof of a former customs shed.
// Five open bays, with cast iron on all four sides. Spandrel plates and
// clocks stop well above the van clearance through the centre.
const half=10.5, span=46, bays=5, high=12, rise=4.27
const loc=i=>span*(i/bays-.5)
const shutter={kind:'paint',color:0x3b7677}
const gilt={kind:'zinc',color:0xe8b876}
const plaster={kind:'stone',color:0xd68b69}
const celadon={kind:'glass',color:0xbde3c5,glow:-.83}
const ink={kind:'paint',color:0x39344a}

function vault(b,end,near) {
  const start=high-rise-1.36
  const pt=(i,d,z)=>[Math.cos(i*Math.PI/18)*(half-d),start+Math.sin(i*Math.PI/18)*(rise-d),z]
  for(let i=0;i<18;i++){
    if(!near){
      const a=pt(i,0,0),c=pt(i+1,0,0)
      b.quad(a,[a[0],high-.41,0],[c[0],high-.41,0],c,i%2?bay:shutter)
      b.quad(pt(i,.24,.17),pt(i,-.29,.17),pt(i+1,-.29,.17),pt(i+1,.24,.17),end?gilt:iron)
      b.quad(pt(i,.24,.17),pt(i+1,.24,.17),pt(i+1,.24,-.173),pt(i,.24,-.173),iron)
    }else{
      b.quad(pt(i,.157,.196),pt(i,-.136,.196),pt(i+1,-.136,.196),pt(i+1,.157,.196),bay)
      const [x,y]=pt(i,-.31,.198)
      if(i>0){
        plate(b,x,(y+high-.81)*.5,.217,.074,high-y-.81,iron)
        plate(b,x,y-.36,.238,.122,.101,gold)
        if(i%2===0) {
          const [u,v]=pt(i+1,-.48,.217)
          strip(b,x,high-.92,u,v,.231,.085,end?gilt:iron)
        }
      }
    }
  }
}

// Surviving enamel herring either side of the clock, picked out in the
// gold of the straps. The tail forks around a patch of green paint.
function fish(b,s){
  const at=(x,y)=>[s*(3.93+x),10.66+y,.833]
  const nose=at(1.86,.085),flank=at(.1,-.055),tail=at(-1.45,-.11)
  b.tri(at(-1.35,-.126),at(-2.19,.416),at(-2.03,-.115),gilt)
  b.tri(at(-1.35,-.126),at(-2.03,-.115),at(-2.28,-.539),gold)
  for(const [a,c,paint] of [
    [tail,at(-.1,.532),tin],[at(-.1,.532),at(.985,.504),gilt],[at(.985,.504),nose,shell],
    [nose,at(.674,-.479),celadon],[at(.674,-.479),at(-.27,-.416),gold],[at(-.27,-.416),tail,plaster]
  ])b.tri(a,c,flank,paint)
  roundel(b,s*4.98,10.83,.875,.101,0,ink,6)
}

function dial(b,front){
  roundel(b,0,10.94,.868,1.576,0,{...shell,glow:front?-.87:-.59},22)
  roundel(b,0,10.94,.9,1.69,1.506,gold,22)
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6,s=Math.sin(a),c=Math.cos(a),l=i%3?1.21:1.04
    strip(b,s*l,10.94+c*l,s*1.36,10.94+c*1.36,.933,i%3?.091:.137,ink)
  }
  strip(b,0,10.94,.057,10.08,.982,.134,ink)
  strip(b,0,10.94,-.88,11.71,.978,.1,ink)
  roundel(b,0,10.94,1.026,.134,0,red,8)
}

function clock(b){
  for(const s of [-1,1]) {
    fish(b,s)
    b.box(s*4.63,10.67,.4,.096,.44,.83,iron)
  }
  b.rod([0,10.94,-.286],[0,10.94,1.608],1.741,iron,24)
  b.push(0,0,.779)
  dial(b,true)
  b.pop()
  b.push(0,0,.398,Math.PI)
  dial(b,false)
  b.pop()
}

function corbel(b,u,end) {
  b.box(u,.74,0,.878,1.48,.817,plaster)
  b.box(u,1.469,0,1.02,.187,.972,gilt)
  b.box(u,5.993,0,.823,.232,.827,gold)
  b.box(u,6.209,0,.956,.226,.982,bay)
  plate(b,u,3.705,.305,.314,4.106,iron)
  for(const s of [-1,1]){
    plate(b,u+s*.229,3.69,.346,.066,4.131,tin)
    if(!end||s<0)b.beam([u,high-5,.07],[u,high-1.11,s*2.413],.179,.24,bay)
  }
}

// A ship's compass inlaid in the old loading floor, worn almost flat at
// one side by wheels. Terracotta and black granite, with brass edging.
function mosaic(b,z){
  const p=(i,r,y=.018)=>[Math.sin(i*Math.PI/16)*r,y,z-Math.cos(i*Math.PI/16)*r]
  const brass={kind:'zinc',color:0xb88d65}
  const rose={kind:'stone',color:0xaa6451}
  const buff={kind:'stone',color:0xcaa080}
  for(let i=0;i<32;i++){
    b.tri([0,.012,z],p(i,2.153,.012),p(i+1,2.153,.012),i%2?rose:buff)
    b.quad(p(i,1.914),p(i,2.147),p(i+1,2.147),p(i+1,1.914),i%4?ink:brass)
    b.quad(p(i,1.643),p(i,1.698),p(i+1,1.698),p(i+1,1.643),brass)
    if(i%4===0){
      const point=p(i,i%8===0?1.615:1.21,.022)
      b.tri([0,.022,z],p(i-2,.516,.022),point,bay)
      b.tri([0,.022,z],p(i+2,.516,.022),point,brass)
    }
  }
}

// Pairs of trench drains mark the broad auction lane. Small bright
// patches by the grilles catch light through the open ends of the shed.
function floor(b) {
  const random=rng(3187)
  mosaic(b,19.44)
  for(const s of [-1,1]) {
    const u=s*4.21
    for(let i=0;i<4;i++) {
      const z=(i-2)*11.6
      const band=(l,r,a,c,h,paint)=>b.quad([u+l,h,a],[u+l,h,c],[u+r,h,c],[u+r,h,a],paint)
      band(-.215,.212,z,z+11.51,.016,tin)
      band(-.129,.126,z+.051,z+11.47,.021,soot)
      for(let j=0;j<5;j++){
        const c=z+j*2.3+.7
        band(-.176,.173,c,c+.096,.029,iron)
        band(-s*.424,-s*.371,c,c+1.43+random()*.48,.016,random()>.28?gilt:plaster)
        if(random()<.32)continue
        const a=u+s*.241,d=.61+random()*.937
        const p=[a,.013,c],q=[a+s*d,.013,c+.18],r=[a+s*d*1.14,.013,c-.042]
        const paint={kind:'glass',color:random()>.54?0x746676:0x646377}
        b.quad(p,[a,.013,c+.47],q,r,paint)
        b.tri(p,r,[a+s*d*.48,.013,c-.22],paint)
        b.tri([a+s*.09,.019,c],[a+s*.15,.019,c+.051],[a+s*d*.92,.019,c+.142],tin)
      }
      for(let j=0;j<24;j++){
        const c=z+.16+j*.482
        band(-.131,.131,c,c+.063,.026,tin)
      }
    }
    for(let i=0;i<=bays;i++){
      const u=half*s,v=loc(i)
      b.quad([u-.62,.018,v-.558],[u-.6,.018,v+.55],[u+.577,.018,v+.52],[u+.569,.018,v-.561],ink)
      for(let j=0;j<5;j++){
        const l=u+random()*2.4-1.2,r=v+random()*1.6-.85
        b.tri([l,.023,r],[l+.044,.023,r+.085],[l+random()*.146,.024,r+.134],j%2?shell:gold)
      }
    }
  }
}

export function arcade(p,x,z) {
  const stations=bays+1
  const top=grade+high, base=high-.79
  p.solid(x,top-.322,z,2*half+2,.916,span+2)
  monitor(p,{top:top+.137},x,z,11.9,span-8,3.74,bay)
  local(p,x,grade,z,0,Infinity,b=>{
    b.box(0,high-.39,0,2*half+2,.78,span+2,sage)
    for(const s of [-1,1]){
      b.box(s*half,high-1.344,0,.52,1.19,span+1.15,bay)
      for(let i=0;i<stations;i++){
        b.box(s*half,base*.5,loc(i),.588,base,.58,bay)
      }
    }
  })
  for(const s of [-1,1]){
    p.solid(x+s*half,top-1.348,z,.52,1.18,span+1.15)
    for(let i=0;i<stations;i++){
      p.solid(x+s*half,grade+base*.5,z+loc(i),.605,base,.62)
      p.solid(x+s*half,grade+.742,z+loc(i),.879,1.485,.819,{grip:false})
    }
  }
  for(let i=0;i<stations;i++){
    const end=i===0||i===bays
    const yaw=i===0?Math.PI:0, Z=z+loc(i)
    // Sloping contact strips follow the underside of the arched ribs.
    const spring=u=>high-rise-1.36+(rise-.24)*Math.sqrt(1-(u/(half-.24))**2)
    for(const s of [-1,1])for(const [a,c] of [[0,4.5],[4.5,7.3],[7.3,9],[9,10.21]]){
      const y0=spring(a),y1=spring(c),h=high-y0-.16
      p.solid(x+s*(a+c)/2,grade+(y0+y1+h)/2,Z,.325,h,c-a,
        {yaw:s*Math.PI/2,slope:(y1-y0)/(c-a),grip:false})
    }
    if(end)p.solid(x,grade+10.94,Z+(i?.866:-.866),2.69,3.18,1.52)
    local(p,x,grade,Z,yaw,end?210:124,b=>{
      vault(b,end,false)
      if(end)clock(b)
      b.box(0,high-.771,0,22.9,.37,.74,iron)
      b.box(0,high-.466,.83,23.33,.154,.31,end?gold:tin)
      for(const s of [-1,1])corbel(b,s*half,end)
    })
    local(p,x,grade,Z,yaw,66,b=>vault(b,end,true))
  }
  local(p,x,grade,z,0,123,b=>{
    b.box(0,high+.04,0,23.43,.12,48.29,iron)
    b.box(0,high+.117,0,22.61,.041,47.61,tin)
    for(const s of [-1,1]) {
      b.box(s*11.43,high-.52,0,.263,.21,47.78,gilt)
      b.box(s*9.4,high-.951,0,.092,.156,span+.31,tin)
      for(let j=0;j<5;j++) {
        const v=(loc(j)+loc(j+1))*.5
        b.box(s*5.62,9.602,v,.051,3.327,.041,iron)
        b.rod([s*5.62,7.587,v],[s*5.62,8.056,v],.499,bay,7,.133,false)
        b.rod([s*5.62,7.55,v],[s*5.62,7.58,v],.453,lamp,7)
        b.box(s*half,9.68,v,.43,.161,9.2,tin)
      }
    }
  })
  local(p,x,grade,z,0,61,floor)
  for(const [s,i,stock,customers] of [[-1,0,2,0],[1,1,1,1],[-1,2,0,0],[1,3,2,1],[-1,4,0,2],[1,4,0,0]]){
    const v=z+(loc(i)+loc(i+1))*.5
    stall(p,x+s*8.7,v,-s*Math.PI/2,stock)
    if(customers)p.parkLife.push({role:'line',x:p.x+x+s*7.37,z:p.z+v-.24,
      y:grade,yaw:s*Math.PI*.5,count:customers})
  }
  p.parkLife.push({role:'walk',y:grade,count:3,
    loop:[[-4.7,-18],[4.7,-18],[4.7,16],[-4.7,16]].map(([u,v])=>[p.x+x+u,p.z+z+v])})
  for(const i of [2,4])pennants(p,x-half,z+loc(i),x+half,z+loc(i),grade+6.1,1.36)
  p.light(x-8.15,grade+2.29,z+18.4,6.13,0xff995b,1.19)
  p.light(x+8.1,grade+2.33,z+9.2,5.74,0xffba76,.98)
  p.light(x+8.1,grade+2.33,z-9.2,5.96,0xffb96b,.93)
}
