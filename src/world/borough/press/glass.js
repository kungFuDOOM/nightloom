import { both, pi, light, copper, dark, ink, gilding, bronze, tile, panel, arch, ring, stroke, sidewalk } from './site.js'
import { door } from './courts.js'

const stone = {color:0xdab188,kind:'stone'}
const carving = {color:0xb67a55,kind:'stone'}
const lead = {color:0x28283b,kind:'iron'}
const blue = {color:0x326487,glow:-.74}
const gold = {color:0xfda348,glow:-1.22}
const garnet = {color:0xb64652,glow:-.92}
const ivory = {color:0xffd290,glow:-1.02}
const ocean = {color:0x599aab,glow:-1}
const petal = [blue, garnet, ocean, blue, gold, blue, ocean, garnet]

// The bevelled stones outside the glass catch the sun even in an alley.
// The glass itself is broken into color by the dark lead of the came.
export function lancet(b, x, bottom, span, h, type = 0, detail = true) {
  const r = span/2, lip = Math.min(.22,r*.179)
  const y = bottom+h-r
  arch(b,x,y,.067,r,h-r,lead,0,7)
  const fill = type===0 ? ocean : type===1 ? garnet : type===2 ? blue : gold
  arch(b,x,y,.132,r-lip*1.73,h-r-lip,fill,0,7)
  arch(b,x,y,.19,r+.127,h-r+.16,stone,lip*1.45,7)
  b.box(x,bottom-.093,.121,span+.54,.29,.356,carving)
  if (!detail) return
  const width = r*.572
  for (const s of both) {
    panel(b,x+s*width*.97,y-(h-r)*.5,.216,.07,h-r-.115,lead)
    for (let j = 0; j < 3; j++) {
      const dy = (j+.52)*(h-r)/3, u = x+s*(r-.13)*.33
      const c = type===2 ? garnet : iota(type+j)
      panel(b,u,y-dy,.167,width*.71,(h-r)*.265,c)
    }
  }
  for (let j = 0; j < 3; j++) panel(b,x,y-j*(h-r)/3,.207,(r-lip)*2,.096,lead)
  panel(b,x,y-h*.41,.225,.085,(h-r)*.96,lead)
  ring(b,x,y+r*.3,.237,r*.35,gold,0,7)
}

function iota(i) {
  return [garnet,blue,ocean,gold,blue][i%5]
}

function rose(b, r, stage) {
  const pt = (a,k,z) => [k*r*Math.cos(a),k*r*Math.sin(a),z]
  const count = 12
  if (stage===0) {
    ring(b,0,0,.12,r,lead,0,24)
    ring(b,0,0,.27,r*1.086,stone,r*.125,24)
    for (let i = 0; i < count; i++) {
      const a = (i+.5)*2*pi/count, da = .213
      b.quad(pt(a,.116,.243),pt(a-da,.586,.243),pt(a,.942,.243),pt(a+da,.586,.243),
        petal[i%8])
    }
  } else if (stage===1) {
    ring(b,0,0,.365,r*.965,carving,r*.045,36)
    ring(b,0,0,.371,r*.462,stone,r*.035,24)
    for (let i = 0; i < count; i++) {
      const a = (i+.5)*2*pi/count, da = .141
      const [x,y] = pt(a,.744,.296)
      ring(b,x,y,.324,r*.163,i%2 ? gold:blue,0,9)
      ring(b,x,y,.381,r*.188,stone,r*.033,9)
      const [u,v] = pt(a+pi/12,.86,.39)
      ring(b,u,v,.356,r*.073,i%2 ? garnet:ocean,0,7)
      b.quad(pt(a,.16,.31),pt(a-da,.349,.31),pt(a,.583,.31),pt(a+da,.349,.31),
        i%3===0 ? ivory:petal[(i+3)%8])
    }
    ring(b,0,0,.456,r*.24,stone,r*.038)
    ring(b,0,0,.465,r*.184,garnet,0)
    ring(b,0,0,.509,r*.1,ivory,0,8)
  } else {
    for (let i = 0; i < count; i++) {
      const a = i*2*pi/count
      const [x,y] = pt(a,.52)
      for (const s of both) {
        const [u,v] = pt(a+s*.138,.743)
        stroke(b,x,y,u,v,.447,.091,stone)
      }
      const [u,v] = pt(a,.24)
      stroke(b,x,y,u,v,.451,r*.0275,carving)
      const [k,l] = pt(a+.257,.743)
      ring(b,k,l,.449,.079*r,i%2?garnet:ocean,0,6)
      const [a0,b0] = pt(a,.95), [a1,b1] = pt(a,1.133)
      stroke(b,a0,b0,a1,b1,.361,.192,carving)
    }
  }
}

// Both sides meet at the ridge. Include the thin overhang at the eaves
// when measuring the run of each plane.
export function nave(q, x, width, near, far, y, rise, wall, big) {
  const z = (near+far)/2, d = far-near, r = width/2, roof = big?copper:tile
  const peak = y+rise, run = r+.28, stepHeight = big ? 1.04 : .87
  const masonry = {color:wall,kind:'brick'}
  q.draw(Infinity,b => {
    for (const s of both) {
      const slope = x+s*run
      b.quad([slope,y,near-.25],[slope,y,far+.25],[x,peak,far+.25],[x,peak,near-.25],roof)
      const v = z+s*d/2
      b.tri([x-r,y,v],[x+r,y,v],[x,peak,v],masonry)
    }
  })
  for (const s of both) {
    q.solid(x+s*run/2,y,z,d+.5,rise,run,{slope:-s*rise/run,yaw:pi/2})
  }
  const roseAt = big ? 5.7 : .48, radius = r*.395
  threshold(q,x,near,big,roseAt,radius)
  q.draw(225,b => {
    b.push(x,roseAt,near,pi)
    rose(b,radius,0)
    b.pop()
  })
  q.draw(144,b => {
    b.push(x,0,near,pi)
    b.push(0,roseAt,0)
    rose(b,radius,1)
    b.pop()
    const floor = sidewalk+.99
    for (const s of both) {
      const u = s*r*.718
      lancet(b,u,big?-4.74:-7.33,r*.225,big?16.62:11.35,2)
      b.box(s*(r-.57),(y+sidewalk)/2,.15,1.18,y-sidewalk,.63,masonry)
      b.box(s*(r-.57),y-.38,.26,1.48,.67,.82,stone)
      b.beam([s*(r+.31),y,.24],[0,peak+.21,.24],.57,.83,stone,[0,0,1])
    }
    b.box(0,y-.21,.19,width+.36,.55,.68,stone)
    b.box(0,big?-6.52:-8.52,.19,width+.36,.48,.55,stone)
    for (let j = -1; j <= 1; j++) {
      const u = j * (big ? 7.31:4.88)
      const k = (big ? 1:.724) * (j ? .83:1)
      const spring = floor + 4.97*k
      const foot = sidewalk + stepHeight
      const radius = 3.17*k
      arch(b,u,spring,.166,radius,spring-foot,ink)
      arch(b,u,spring,.325,radius+.22,spring-foot,stone,.359)
      arch(b,u,spring,.403,radius-.26,spring-foot,carving,.173)
      door(b,u,foot,.297,radius*1.46,4.23*k,0x602f32)
      const fan = radius*.773
      arch(b,u,spring,.488,fan,0,j?blue:garnet)
      for (let i = 1; i < 7; ++i) {
        stroke(b,u,spring,u+fan*Math.cos(i*pi/7),spring+fan*Math.sin(i*pi/7),.534,.074,stone)
      }
      panel(b,u,spring,.546,fan*2,.118,bronze)
    }
    b.pop()
    const n = Math.max(6,Math.round(d/4.6))
    b.box(x,peak,z,.378,.364,d+.79,bronze)
    for (const s of both) {
      for (let i = 0; i <= n; i++) {
        const v = near+d*i/n
        b.beam([x,peak+.043,v],[x+s*(r+.34),y+.09,v],.21,.159,0x344548)
      }
      b.push(x+s*r,0,z,s*pi/2)
      for (let i = 0; i < n; i++) {
        const v = (i+.5-n*.5)*d/n
        const low = big ? 8.23 : -11.64
        if (big && (s===1 ? i>=n-3 : i<3)) continue
        if (!big && s===1) continue
        lancet(b,v,low,2.19,y-low-1.12,i%4,false)
        const u = v+d/n*.45
        b.box(u,(low+y)/2,.132,.38,y-low,.64,masonry)
        if (!big) b.box(u,low-3.81,.18,.52,7.62,.7,masonry)
      }
      b.pop()
    }
    b.push(x,0,far)
    for (const s of both) b.beam([s*(r+.19),y,.24],[0,peak,.24],.376,.57,stone,[0,0,1])
    b.box(0,y-.23,.17,width,.63,.54,stone)
    if (!big) {
      for (let j = -2; j <= 2; j++) lancet(b,j*4,-12,2.25,17.5,2,false)
      door(b,0,sidewalk,.09,2.71,3.74)
    }
    b.pop()
  })
  const hall = big ? 22 : 15
  const riser = stepHeight/6, tread = .356, landing = 1.78
  q.draw(Infinity,b=>{
    for (let j=0; j<6; j++) {
      const reach=landing+(5-j)*tread
      b.box(x,sidewalk+riser*(j+.5),near-reach*.5,hall,riser,reach,carving)
    }
  })
  // The outermost tread projects past the curb. The low end is reachable
  // from the road, and the slope carries the foot onto the level platform.
  const edge = landing+5*tread, back = landing-.5*tread-.215
  const low = .39*riser, high = stepHeight+.072
  q.solid(x,sidewalk+(high+low-stepHeight)*.5,near-(edge+back)*.5,hall,stepHeight,edge-back,
    {tag:'threshold',grip:false,slope:(high-low)/(edge-back)})
  q.solid(x,sidewalk+stepHeight*.5,near-back*.5,hall,stepHeight,back,{tag:'threshold',grip:false})
  q.draw(66,b => {
    b.push(x,roseAt,near,pi)
    rose(b,radius,2)
    b.pop()
    b.push(x,0,near,pi)
    for (const s of both) {
      for (const t of [4,10.6]) {
        const u = s*t*(big?1:.68)
        b.box(u,sidewalk+2.17,1.44,.35,2.34,.35,bronze)
        b.box(u,sidewalk+3.71,1.44,.53,.82,.53,light)
        b.box(u,sidewalk+4.14,1.44,.7,.1,.7,dark)
        b.rod([u,sidewalk+4.18,1.44],[u,sidewalk+4.61,1.44],.451,dark,4,0)
        for (const k of both) b.box(u+k*.245,sidewalk+3.74,1.71,.074,.847,.091,dark)
      }
    }
    for (let i = -5; i <= 5; i++) {
      const u = i*(big?2.31:1.53)
      const h = (rise*.767)*(1-Math.abs(i)*.147)
      const ww = big?1.35:.87
      arch(b,u,y+h-.19,.081,ww*.5,h-1.22,dark)
      arch(b,u,y+h-.19,.124,ww*.5+.103,h-1.22,carving,.147)
    }
    b.pop()
  })
}


// Alternating voussoirs, with an intrados deep enough to see the joints
// on the walk up the steps. Narrow accents are brass and worn limestone.
function tunnel(b,x,y,foot,r) {
  const count = 15
  for (let i=0;i<count;i++) {
    const a=(i+.028)*pi/count, c=(i+.972)*pi/count
    const center = i===7
    const inner = r-.24-(center ? .114 : 0)
    const outer = r+.331+(center ? .284 : 0)
    const face = center ? .675 : .525
    const stone = {color:[0xc19c79,0xcba784,0xd8b98c,0xb18b6a][i%4],kind:'stone'}
    const pos = (u,k,v)=>[x+k*Math.cos(u),y+k*Math.sin(u),v]
    b.quad(pos(a,inner,face),pos(a,outer,face),pos(c,outer,face),pos(c,inner,face),stone)
    b.quad(pos(a,inner,.147),pos(a,inner,face),pos(c,inner,face),pos(c,inner,.147),carving)
    b.quad(pos(a,outer,.147),pos(c,outer,.147),pos(c,outer,face),pos(a,outer,face),stone)
  }
  for (const s of both) {
    const u=x+s*r
    b.box(u,(y+foot)/2,.292,.389,y-foot,.441,carving)
    b.box(u,foot+.409,.311,.576,.817,.544,stone)
    b.box(u,y-.156,.302,.763,.31,.618,stone)
    b.box(u,y-.471,.331,.586,.27,.527,gilding)
    panel(b,u,(y+foot)/2,.538,.078,y-foot-1.81,stone)
  }
}

function threshold(q,x,z,big,roseAt,radius) {
  const span = big?1:.68, height = big?1.04:.87
  const stoneY = sidewalk+height
  q.contact(x,z-1.656,span*16.46,4.27,.461)
  if (big) for (const s of both) q.lamp(x+s*5.851,sidewalk+3.58,z-2.11,6.85,0xffb96d,.846)
  q.draw(105,b => {
    b.push(x,0,z,pi)
    for (let j=-1; j<=1; j++) {
      const k=(big?1:.724)*(j ? .83 : 1)
      const u = j*(big?7.31:4.88)
      tunnel(b,u,sidewalk+.99+4.97*k,stoneY,3.17*k)
      for (const s of both) {
        const dx = u+s*1.087*k
        panel(b,dx,stoneY+k*3,.624,k*1.787,k*1.47,{color:0xa36445,glow:-.84})
        panel(b,dx,stoneY+k*3,.645,.057,k*1.51,bronze)
        panel(b,dx,stoneY+k*3,.651,k*1.753,.085,bronze)
      }
    }
    const belt = big ? -6.64 : -8.604
    for (let i = -14; i<=14; i++) {
      const u=i*(big ? .966 : .645)
      b.box(u,belt-.325,.109,.346,.365,.524,carving)
      panel(b,u,belt-.33,.421,.146,.217,stone)
    }
    const n=36
    for (let j=0; j<n; j++) {
      const a=(j+.035)*pi*2/n, c=(j+.965)*pi*2/n
      const point=(angle,r,z)=>[radius*r*Math.cos(angle),roseAt+radius*r*Math.sin(angle),z]
      const r=.986, outer=j%3===2?1.157:1.105
      const color = j%3===2?stone:carving
      const z=j%3===2 ? .487 : .42
      b.quad(point(a,r,z),point(a,outer,z),point(c,outer,z),point(c,r,z),color)
      b.quad(point(a,outer,.079),point(c,outer,.079),point(c,outer,z),point(a,outer,z),color)
    }
    for (const s of both) {
      const u = s*(big?10.63:7.13)
      b.beam([u,stoneY+.932,1.434],[u,sidewalk+1.08,3.445],.053,.089,bronze)
      b.box(u,sidewalk+.602,3.445,.072,1.146,.076,dark)
      b.box(u,sidewalk+1.069,3.445,.126,.189,.138,gilding)
      const t = s*(big?12.618:8.755)
      b.box(t,sidewalk+2.34,.153,2.48*span,2.726,.259,dark)
      panel(b,t,sidewalk+2.343,.325,2.21*span,2.43,0x553643)
      b.box(t,sidewalk+3.731,.134,2.631*span,.195,.494,stone)
      b.box(t,sidewalk+3.582,.306,1.32*span,.072,.269,light)
    }
    b.pop()
  })
  q.draw(46,b=>{
    b.push(x,sidewalk,z,pi)
    for (const s of both) {
      const t = s*(big?12.618:8.755)
      const u = t+.32*span
      panel(b,t-.324*span,2.644,.349,1.021*span,1.33,0xc9ab89)
      panel(b,t+.471*span,2.718,.352,.812*span,1.02,0x547473)
      panel(b,t+.226*span,1.758,.377,.89*span,.635,0xdfb081)
      ring(b,u,2.857,.372,.212*span,0xca964f,0,8)
      for (let j=0;j<7;j++) {
        const w=span*(j%3===0 ? .735 : .543)
        panel(b,t-.324*span,3.02-.119*j,.396,w,.051,j===0?0x864644:0x64545b)
      }
      for (let j=0;j<3;j++) panel(b,t+.189*span,1.944-j*.144,.391,.544*span,.047,ink)
      b.box(t,1.092,.202,2.491*span,.114,.366,bronze)
      for (const u of [4,10.6]) {
        const a = s*u*span
        b.box(a,1.297,1.44,.486,.211,.51,dark)
        for(let k=0;k<3;k++) b.box(a,3.456+k*.231,1.44,.55,.048,.55,dark)
      }
    }
    b.pop()
  })
}
