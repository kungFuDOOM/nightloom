// Local coordinates in metres. Bows face +X. The same plans supply both
// meshes and the motion system so every flight ends at its actual landing.
import { ferryLines, tugLines, lifeRing } from '../boats.js'

const milk = 0xffeaca, slate = 0x434058, dark = 0x1d2642, blue = 0x2e7591
const glass = {kind:'glass', color:0x334769}
const sun = (color=0xffbd74,glow=1.13) => ({kind:'light',color,glow})

export const bridges = [[9.93,8.54,2.68],[6.8,5.87,3.13],[2.9,7.59,2.73],[2.9,7.95,2.73]]
export const sticks = [[6.13,8.58],[3.15,5.94],[2.5,10.53],[2.5,10.89]]
export const fenders = [[-16.66,2.3,5.19],[-12.84,2.3,5.4],[9.52,2.368,5.26],[12.6,2.507,4.875]]
export const rafts = [-8.62,1.42,4.29]

// [foot, bottom, landing, top, centre, clear width]. Leave space for a
// cylinder to turn at each end, even on the small tender drawn at 80%.
export const stairs = [
  [[-18.76,2.3,-14.05,5.445,3.56,1.65],[-18.76,2.3,-14.05,5.445,-3.56,1.65],
   [-15.44,5.445,-10.68,8.585,-1.66,1.44]],
  [[-16.29,2.525,-10.85,6,3.78,1.59],[-16.29,2.525,-10.85,6,-3.78,1.59]],
  [[-5.83,2.222,-1.09,5.29,4.025,1.37],[-5.83,2.222,-1.09,5.29,-4.025,1.37]]
]
export const seats = [
  [[-16.52,5.445,2.27,Math.PI],[-11.48,5.445,2.17,-Math.PI/2]],
  [[-1.07,6,-4.17,0],[-1.07,6,4.17,Math.PI]]
]

function deckPlan(index,b,solids) {
  const small = index===3, work = index>=2
  const accent = index===3 ? 0x77cace : work ? 0xff8c2f : index ? 0xcedeeb : milk
  function add(x,y,z,w,h,d,grip=true,yaw=0,slope=0) {
    solids?.push({x,y,z,w,h,d,grip,yaw,slope})
  }
  // Extents in x and height of top surface. Sloped solids rise along
  // their own local +Z, so turn that axis into our fore-and-aft direction.
  function box(a,c,y,z,d,h,grip=true,rise=0) {
    if (rise) add((a+c)/2,y-h/2,z,d,h,c-a,grip,Math.PI/2,rise/(c-a))
    else add((a+c)/2,y-h/2,z,c-a,h,d,grip)
  }
  function shelf(a,c,y,z,d,h,color) {
    box(a,c,y,z,d,h)
    b?.box((a+c)/2,y-h/2,z,c-a,h,d,color)
  }
  function tube(a,c,r,color) { b?.rod(a,c,r,color,5,r,false) }
  function rail(x,z,u,v,y,rise=0,color=accent,height=.98) {
    const len=Math.hypot(u-x,v-z), n=Math.ceil(len/1.9)
    add((x+u)/2,y+height/2+rise/2,(z+v)/2,.09,height,len,false,Math.atan2(u-x,v-z),rise/len)
    if (!b) return
    const top=y+height-.042
    for (let i=0;i<=n;i++) {
      const xx=x+(u-x)*i/n, zz=z+(v-z)*i/n, yy=y+rise*i/n
      tube([xx,yy-.04,zz],[xx,yy+height-.027,zz],.043,color)
    }
    tube([x,top,z],[u,top+rise,v],.054,color)
    tube([x,y+height*.49,z],[u,y+rise+height*.49,v],.027,color)
  }

  // Match the deck planes. Below the overhanging rub rail the hull draws
  // in at both ends, then again where it meets the water.
  if (index!==1) {
    const sections = work?tugLines:ferryLines
    for (let i=1; i<sections.length; i++) {
      const [a,w,y]=sections[i-1], [c,d,h]=sections[i]
      const n = Math.ceil(Math.abs(w-d)/.6) || 1
      for(let j=0;j<n;j++){
        const t=(j+.5)/n
        box(a+(c-a)*j/n,a+(c-a)*(j+1)/n,y+t*(h-y),0,2*(w+(d-w)*t)-.16,.62,true,(h-y)/n)
      }
      const m = Math.ceil(Math.abs(w-d)/1.18) || 1
      for(let j=0;j<m;j++){
        const u=a+(c-a)*j/m,v=a+(c-a)*(j+1)/m,beam=w+(d-w)*(j+.5)/m
        const top=y+(h-y)*(j+.5)/m-.466
        box(u*.961,v*.961,top,0,beam*1.84,h-1.25,false,(h-y)/m)
        box(u*.933,v*.933,1.12,0,beam*1.675,1.94,false)
      }
    }
  }

  const [cx,cy,cz]=bridges[index], [mx,my]=sticks[index]
  box(cx-2.58,cx+2.35,cy+2.62,0,cz*2+.12,2.62)
  box(cx-2.915,cx+2.995,cy+2.97,0,cz*2+.58,.41)
  box(mx-.44,mx+.06,my+4.84,0,.24,4.85)
  box(mx-1.18,mx-.25,my+1.23,0,.15,1.35,false)
  if (!index) {
    box(-13.28,13.55,4.92,0,9.18,2.7)
    box(-13.87,14.14,5.445,0,10.26,.57)
    box(-9.9,12.5,8.04,0,7.53,2.68)
    box(-10.49,13.09,8.585,0,8.58,.59)
    shelf(-19.315,-13.87,5.445,0,5.44,.35,milk)
    shelf(-10.68,-10.49,8.585,-1.66,1.48,.35,milk)
    box(-5.18,-.46,8.985,0,4.63,.44)
    box(-4.58,-1.46,11.46,0,3.11,2.56)
    box(-4.94,-2.28,13.08,0,3.17,1.81)
    rail(-19.12,-2.66,-19.12,2.66,5.445)
    rail(-20.05,-3.81,-20.05,3.81,2.3,0,slate)
    rail(13.976,-4.922,13.976,4.922,5.445)
    rail(12.96,-4.18,12.96,4.18,8.585)
    for(const s of [-1,1]){
      shelf(-14.03,-13.87,5.445,3.8*s,2.16,.35,milk)
      rail(-19.12,2.66*s,-14.07,2.66*s,5.445)
      rail(-20.05,3.81*s,-18.4,4.78*s,2.3,0,slate)
      rail(-18.4,4.78*s,-13.4,4.78*s,2.3,0,slate)
      // Low promenade rails leave room to vault under the roof returns.
      rail(-14,4.72*s,-10.974,4.914*s,5.445)
      rail(-10.974,4.914*s,13.976,4.922*s,5.445,0,accent,.685)
      rail(-10.34,4.15*s,12.96,4.15*s,8.585)
      rail(14.73,4.09*s,17.87,2.91*s,2.625,.245)
      rail(17.87,2.91*s,20.66,.24*s,2.87,.66)
      rail(-10.36,4.15*s,-10.36,s>0?-.92:-2.4,8.585)
      for (const x of [-18.99,-14.13]) {
        const z = (x < -16 ? 2.61 : 2.65)*s
        b?.box(x,3.71,z,.16,3,.18,slate)
        add(x,3.71,z,.16,3,.18,false)
      }
      lifeSaver(b,-12.34,5.99,4.84*s)
      for (const [x,y,z] of fenders)
        b?.rod([x*.946,.45,(z*.849+.158)*s],[x,y+.103,(z+.094)*s],.29,dark,6)
      box(14.575,15.625,3.262,2.786*s,.46,.626,false,.082)
      for (const x of rafts) raft(x,8.995,3.29*s)
      b?.box(13.77,4.75,4.45*s,.49,.31,.61,sun())
    }
  } else if (index===1) {
    box(-17.665,16.205,2.525,0,10.17,.63)
    // Twin catamaran hulls and the projecting bows.
    for (const s of [-1,1]) {
      box(-16.69,14,2,3.5*s,2.87,3)
      box(-17.36,-16.69,1.97,3.5*s,2.36,.69,false)
      box(14,16.2,2.32,3.5*s,2,3,false,.09)
      box(16.2,17.33,2.395,3.5*s,.89,3,false,.05)
      box(17.33,18.18,2.43,3.5*s,.48,1.07,false,.03)
    }
    shelf(-14.79,-10.42,5.62,0,5.74,3.12,blue)
    shelf(-13.12,-10.82,6,0,5.74,.44,milk)
    shelf(-10.82,9.94,6,0,10.02,.44,milk)
    shelf(-10.42,9.94,5.6,0,9.74,3.18,0xf2e6d5)
    shelf(-11.32,-4.35,7.54,0,4.44,1.55,slate)
    shelf(-11.54,-4.12,7.87,0,4.67,.4,0xe8783c)
    // The sloping, full-width windscreen can be run up from the bow.
    box(10.103,15.51,4.25,0,9.73,.81,true,-3.5)
    for (let i=0;i<4;i++){
      const x=9.94+5.57*i/5, y=6-.7*(i+1)
      box(x,x+5.57/5,y,0,9.65,y-2.46,false)
    }
    b?.quad([15.51,2.5,4.87],[15.51,2.5,-4.87],[9.94,6,-4.87],[9.94,6,4.87],glass)
    rail(-17.48,-4.82,-17.48,4.82,2.525,0,slate)
    rail(-13.02,-2.8,-13.02,2.8,6)
    for (const s of [-1,1]){
      const z=4.87*s
      b?.tri([9.94,2.5,z],[15.51,2.5,z],[9.94,6,z],milk)
      b?.quad([-8.25,2.54,z*1.004],[2.15,2.54,z*1.004],[3.86,5.54,z*1.004],[-6.56,5.54,z*1.004],blue)
      b?.quad([-10.4,3.58,z*1.008],[13.49,3.58,z*1.008],[10.8,5.31,z*1.008],[-10.4,5.31,z*1.008],dark)
      for(let i=0;i<12;i++){
        const tint = (i+s)%4===0 ? glass : sun(i%3?0xffd39b:0xffad77,.82+((i+4*s+9)%5)*.14)
        b?.box(-9.35+1.73*i,4.39,4.92*s,1.41,1.26,.068,tint)
      }
      rail(-17.48,4.82*s,-10.6,4.82*s,2.525,0,slate)
      rail(-13.02,2.8*s,-10.87,2.8*s,6)
      rail(-10.78,4.8*s,9.79,4.8*s,6)
      lifeSaver(b,-8.3,6.52,4.91*s)
      for (const x of [-6.17,-3.95]) raft(x,6.43,4.18*s)
    }
  } else {
    box(-6.105,6.805,5.02,0,6.42,2.88)
    box(-6.325,7.065,5.29,0,6.62,.36)
    box(-.655,5.575,cy-.28,0,5.39,cy-5.39)
    box(-1.085,5.925,cy+.005,0,6.62,.41)
    box(-10.41,-8.59,4.23,0,3.38,2.02)
    box(-7.914,-7.52,3.369,-2.63,.79,1.22,false)
    if (!small) box(-13.271,-12.19,2.71,.825,.49,.594,false)
    // The tender's steep crane arm has a few narrow horizontal footholds.
    if (small) for (let i=0;i<7;i++) {
      const x=-11.96+4.69*i/7
      box(x-.08,x+.75,8.17-6.08*i/7,0,.48,1.03)
    }
    rail(6.92,-4.56,6.92,4.56,5.29)
    rail(-6.18,-3.24,-6.18,3.24,5.29)
    rail(-13.38,-2.73,-13.38,2.73,2.105,0,slate)
    for (const s of [-1,1]){
      shelf(-1.06,7.065,5.29,3.98*s,1.34,.36,accent)
      rail(-6.18,3.24*s,-1.1,3.24*s,5.29)
      rail(-1.04,4.56*s,6.92,4.56*s,5.29)
      rail(-.91,3.23*s,5.76,3.23*s,cy+.005)
      rail(-13.38,2.73*s,-11.87,4.21*s,2.105,.04,slate)
      rail(-11.87,4.21*s,-6,4.58*s,2.145,.07,slate)
      // Open scuppers below the projecting bridge wings. No barrier
      // here, as the tender has barely one person of headroom below.
      rail(7.62,4.55*s,8.23,4.52*s,3.22,.08,slate)
      rail(8.23,4.52*s,12.66,2.28*s,3.3,.77,slate)
      lifeSaver(b,-4.49,5.84,3.36*s)
      box(-10.59,-8.41,4.53,1.75*s,.52,2.32)
      box(9.72,11.08,4.32,3.98*s,1.24,3.18)
      box(11.33,12.72,4.5,3*s,1.22,3.02)
      box(8.404,9.45,4.012,2.361*s,.463,.604,false,.182)
      const z = (small ? .96:2.1)*s, peak=small ? 8.91 : 10.56
      const h=(peak-5.29)/4
      for(let j=0;j<4;j++){
        const r=j===0 ? .91 : .855
        solids?.push({x:-3.32-.372*(j+.5),y:5.29+h*(j+.5),z,r,w:2*r,h,d:2*r})
      }
    }
    box(12.68,14.39,4.51,0,3.26,4.52)
  }
  function raft(x,y,z) {
    b?.rod([x-.95,y,z],[x+.95,y,z],.42,milk,9)
    box(x-.95,x+.95,y+.42,z,.84,.84,false)
  }
  for (const [a,y,c,t,z,w] of stairs[Math.min(index,2)]) {
    // Stop the sloped support one tread before the landing. A descending
    // foot starts following the ramp when the heel clears the flat deck.
    box(a,c-.195,(y+t)/2,z,w,.24,false,t-y)
    b?.beam([a,y-.16,z],[c,t-.16,z],w,.193,slate)
    for (const s of [-1,1]) {
      const along=z+s*w/2
      // One rail on the evening ferry also guards the top of the well.
      rail(a,along,c,along,y,t-y,work?accent:slate)
    }
  }
  for (const [x,y,z,yaw] of seats[index]??[]) {
    add(x,y+.235,z,2.23,.47,.5,false,yaw)
    add(x-.217*Math.sin(yaw),y+.69,z-.217*Math.cos(yaw),2.23,.44,.074,false,yaw)
    b?.box(x,y+.41,z,2.2,.1,.5,0x824b3b,yaw)
  }
}

function lifeSaver(b,x,y,z) { if (b) lifeRing(b,x,y,z) }
export function buildRig(b,index) { deckPlan(index,b,null) }
export function shipShapes(index) {
  const shapes=[]
  deckPlan(index,null,shapes)
  return shapes
}
