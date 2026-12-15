import { brass,gold,copper,patina,charcoal,bronze,oyster,jade,slate,pearl,
  lit,glint,pane,clockface,signs,panel,mark } from './materials.js'
import { cast,medallion } from './seals.js'
import { picture,title,frieze } from './print.js'

const pi=Math.PI
const seal={color:0xeac28c,kind:'zinc',glow:-.61}
const display={color:0xffecd5,kind:'glass',glow:-.78}
const dusk={color:0xd6c6de,kind:'glass',glow:-.59}
const tint={color:0x7192a9,kind:'glass',glow:-.43}
const blueGlass={color:0x2a4859,kind:'glass',glow:-.25}
const umberGlass={color:0x7a4d55,kind:'glass',glow:-.46}
const paper={color:0xf5ce9a,kind:'paper',glow:-.71}
const moon={color:0x87d1de,kind:'glass',glow:-1.14}
const moss={color:0x53988c,kind:'glass',glow:-.83}
const family={
  0:[6,5,5,6], 2:[2,3,5,2], 3:[3,7,2,5], 4:[5,6,7,5], 5:[3,2,6,3],
  8:[5,7,6,5],11:[5,6,5,5],13:[7,6,3,7],
  9:[7,6,2,3],12:[3,2,7,3],14:[5,3,6,5],17:[7,5,6,7]
}

function crop(uv,left,right) {
  const min=uv[0][0],width=uv[1][0]-min,low=uv[0][1],high=uv[2][1]
  const a=min+left*width,b=min+right*width
  return [[a,low],[b,low],[b,high],[a,high]]
}

// Elevations and mullions share the same cut list. Some leases have a
// single uninterrupted room behind a whole run of windows.
export function shops(q) {
  const {id,w,gate,pier,shop}=q
  const run=(w-gate)*.5-1.5*pier-.14
  const count=Math.max(1,Math.round(run/(shop?3.69:3.21))), pitch=run/count
  const mid=(gate+w-pier)*.25
  const windows=[]
  for(const side of [-1,1]) {
    const center=side*mid
    for(let i=0;i<count;i++){
      const index=(side===1?i:2+count-i-1)%4
      const x=center+(i+.5-count/2)*pitch
      const mode=family[id]?.[index]??1
      let print=picture(mode),light=display
      if(mode===1) {
        const facing=side===(id%2?1:-1)
        const from=.05+i/count*.9,to=from+.9/count
        print=crop(print,facing?from:1-from,facing?to:1-to)
        light=facing?dusk:tint
      } else if(side<0) {
        print=crop(print,.99,.01)
        light=dusk
      }
      windows.push({mode,x,print,light,width:pitch,side,i})
    }
  }
  return {run,count,pitch,mid,windows}
}

function fascia(q) {
  const {type,shop,gate,w,lintel,depth}=q
  const box=type==='case',slope=type==='awning'
  const h=shop?.54:.78
  const width=shop?Math.min(w-1.36,5.68):gate+.51
  const z=(box?1.05:depth)+.093
  const y=lintel+(box?.128:slope?-.095:.18)
  return {h,width,z,y}
}

export function panes(b,q) {
  const {gate,id,lintel,sill,top,pier,shop,rise,cases}=q
  const door=Math.min(3.04,gate-pier-.12),doorTop=lintel-.25
  panel(b,0,(rise+doorTop)/2,.21,door,doorTop-rise,shop?tint:dusk,picture(1))
  for(const {x,width,light,print} of cases.windows){
    const h=lintel-sill-.18
    panel(b,x,sill+h/2,.195,width-.05,h,light,print)
  }
  const sign=fascia(q)
  panel(b,0,sign.y,sign.z,sign.width,sign.h,signs,title(id))
  if(!shop) {
    if(id===1||id===16)medallion(b,q,picture(0),clockface)
    else if(id===7)medallion(b,q,picture(4),seal)
    for(const s of [-1,1]){
      for(let j=0;j<2;j++){
        const x=cases.mid*s+(j-.5)*cases.run*.5
        panel(b,x,top-.83,.37,cases.run*.5,.52,signs,frieze(id))
      }
    }
  }
  if(q.clock)for(const s of [-1,1]) {
    b.push(q.clock+s*.104,2.82,1.08,s*pi/2)
    panel(b,0,0,0,.77,.77,clockface,picture(0))
    b.pop()
  }
}

// The old halls are tall windows of leaded glass. Hot panes in the upper
// galleries face the cool bronze of a second, partially darkened room.
export function galleries(b,q) {
  const {lintel,top,arch,fan,gate,paint,id,cases}=q
  const {y,z,width,h}=fascia(q)
  b.box(0,y,z-.069,width+.126,h+.13,.094,brass)
  if(!arch&&!fan)return
  cast(b,q)
  const a=lintel+.43,end=top-1.15,high=end-a
  panel(b,0,(a+end)/2,.165,gate-.67,high+.16,pane)
  for(const side of [-1,1]){
    const x=side*cases.mid
    b.box(x,lintel+.09,.27,cases.run+.2,.39,.47,bronze)
    b.box(x,top-1.13,.29,cases.run+.26,.096,.34,brass)
    panel(b,x,a+high/2,.17,cases.run+.05,high+.2,charcoal)
    const n=Math.max(3,Math.round(cases.run/(arch?2.15:1.24)))
    const module=cases.run/n
    for(let i=0;i<n;i++) {
      const u=x+module*(i+.5-n*.5)
      const bright=(i+id+(side<0?0:1))%4===1
      const cool=(id===0||id===1||id===7)?side===-1:id===5||id===13
      const upper=cool?(bright?moss:blueGlass):(bright?lit:umberGlass)
      panel(b,u,a+high*.52,.192,module-.16,high*.92,upper)
      const fall=(fan?Math.abs(i-(n-1)*.5):i%2)*.27
      const base=a+high*.14
      panel(b,u,base+(high*.57-fall)*.5,.22,module-.41,high*.57-fall,bright||cool?pane:blueGlass)
      if(arch&&i) {
        b.box(u-.5*module,a+high*.5,.335,.32,high+.18,.41,q.stone)
        b.box(u-.5*module,end-.17,.374,.58,.33,.49,brass)
      } else b.box(u-.5*module,a+high*.5,.249,.128,high+.12,.16,paint)
      if(i%3===1)panel(b,u,a+high*.26,.24,.072,high*.39,brass)
    }
  }
}

export function tracery(b,q) {
  const {lintel,top,id,cases,arch}=q
  const a=lintel+.43,high=top-1.15-a
  const n=Math.max(3,Math.round(cases.run/(arch?2.15:1.24))),module=cases.run/n
  for(const side of [-1,1]){
    const x=side*cases.mid
    for(let i=0;i<n;i++){
      const u=x+module*(i+.5-n*.5)
      const y=a+high*.61
      for(const dir of [-1,1]) {
        const right=u+dir*(module*.5-.063)
        const h=arch?high*.27:high*.17
        if(arch) {
          const radius=module*.41
          for(let j=0;j<4;j++) {
            const t=j*pi/8,d=t+pi/8
            mark(b,u+dir*radius*Math.cos(t),y+h*Math.sin(t),
              u+dir*radius*Math.cos(d),y+h*Math.sin(d),.31,.089,brass)
          }
          panel(b,u+dir*.15*module,a+high*.41,.288,.051,high*.65,brass)
        } else if(id===1||id===13) {
          panel(b,u+dir*.17*module,a+high*.49,.27,.083,high*(i%2?.61:.39),id===13?pearl:brass)
        } else {
          mark(b,right,y,u,y+h,.271,.074,brass)
          if((id+i)%2===0)mark(b,right,a+high*.04,u,a+high*.21,.283,.1,copper,.036)
        }
      }
      if(i%2===1) {
        const c=id%2?gold:patina
        b.tri([u-.17,y+.17,.285],[u,y-.09,.285],[u+.17,y+.17,.285],c)
        b.tri([u-.17,y+.17,.285],[u+.17,y+.17,.285],[u,y+.33,.285],c)
      }
    }
    for(const t of [.14,.61,.88])panel(b,x,a+high*t,.32,cases.run,.082,brass)
    b.box(x,top-.633,.28,cases.run+.12,.052,.34,oyster)
  }
}

// Display fittings have a small but real depth against the painted stock.
// Polished metal and light are picked up by the moving camera.
export function counter(b,q) {
  const {sill,lintel,cases,id}=q
  for(const {x,width,mode,i,side} of cases.windows) {
    const y=lintel-.59
    const l=x-width*.5
    panel(b,x,lintel-.77,.227,width,.059,brass)
    b.box(l,(lintel+sill)/2,.215,.08,lintel-sill,.154,bronze)
    panel(b,x+width*.28,sill+.194,.276,.27,.142,paper)
    panel(b,x+width*.28,sill+.208,.283,.202,.013,bronze)
    panel(b,x+width*.28,sill+.18,.283,.14,.017,bronze)
    mark(b,l+.055,sill+.18,l+width*.53,sill+.52,.216,.062,railTint,.009)
    for(const s of [-1,1]) {
      const u=x+s*width*.27
      b.box(u,y+.22,.256,.15,.084,.21,bronze)
      panel(b,u,y+.195,.364,.13,.027,glint)
    }
    const ledge=sill+.079
    if(mode===1) {
      const x1=x+width*.19*side
      if((i+id)%2===0) {
        b.box(x1,ledge+.075,.257,.44,.15,.11,slate)
        b.box(x1,ledge+.38,.274,.041,.56,.039,brass)
        b.rod([x1,ledge+.54,.29],[x1,ledge+.8,.29],.365,moss,7,.236)
        b.rod([x1,ledge+.49,.29],[x1,ledge+.54,.29],.348,lit,7)
      } else {
        for(let j=0;j<4;j++)panel(b,x1+.094*j,ledge+.14+j*.028,.278,.081,.28+j*.056,j%2?oyster:copper)
      }
      panel(b,x,sill+.38,.258,width-.024,.082,bronze)
      continue
    }
    if(mode===2) {
      for(let j=0;j<3;j++) {
        const u=x+(j-1)*.44
        const h=ledge+(j===1?.57:.36)
        b.box(u,(h+ledge)/2,.252,.082,h-ledge,.08,brass)
        b.box(u,h,.26,.346,.36,.096,bronze)
        panel(b,u,h,.318,.311,.322,j===1?brass:patina)
        panel(b,u,h,.326,.283,.292,charcoal)
        const point=i=>[u+.131*Math.sin(pi*i/6),h+.131*Math.cos(pi*i/6),.337]
        for(let k=0;k<12;k++)b.tri([u,h,.337],point(k+1),point(k),paper)
        const a=j*1.11+i*.96
        mark(b,u,h,u+.099*Math.sin(a),h+.099*Math.cos(a),.346,.016,charcoal)
        mark(b,u,h,u-.064,h+.035,.346,.018,charcoal)
        panel(b,u,h-.12,.35,.022,.026,brass)
        panel(b,u,h+.12,.35,.022,.026,brass)
      }
    } else if(mode===3) {
      for(let j=0;j<3;j++){
        const h=ledge+(j===1?.21:.105)
        const u=x+(j-1)*.48
        b.box(u,(h+ledge)/2,.28,.39,h-ledge,.14,jade)
        const a=[u,h,.363],v=[u-.103,h+.146,.354]
        const t=[u+.106,h+.146,.354],c=[u,h+.19,.406]
        b.tri(a,t,c,moon)
        b.tri(a,c,v,pearl)
        b.tri(v,t,c,glint)
      }
    } else if(mode===5){
      for(let j=0;j<6;j++){
        const u=x+(j-2.5)*.13,h=.39-(j%3)*.051
        const c=[jade,bronze,copper,paper][(id+j)%4]
        b.box(u,ledge+h/2,.28,.121,h,.15,c)
        panel(b,u,ledge+h-.09,.368,.088,.036,brass)
      }
    } else if(mode===7) {
      const c=id%2?patina:oyster
      b.rod([x,ledge,.281],[x,ledge+.44,.281],.162,c,8,.25)
      b.rod([x,ledge+.44,.281],[x,ledge+.65,.281],.25,c,8,.092)
      b.rod([x,ledge+.65,.281],[x,ledge+.73,.281],.092,brass,8)
    } else {
      b.box(x,ledge+.155,.26,.38,.29,.115,pearl)
      for(let j=0;j<5;j++)panel(b,x-.042,ledge+.24-j*.041,.33,.22-(j%3)*.023,.016,bronze)
    }
  }
}

const railTint={color:0x806874,kind:'glass'}
