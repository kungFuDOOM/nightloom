import {rng} from '../../batch.js'

const bronze={color:0x8f5e5e,kind:'iron'}
const tin={color:0xaba0a3,kind:'zinc'}
const lead={color:0x464357,kind:'iron'}
const plank={color:0xb37960,kind:'wood'}
const concrete={color:0xc7977d,kind:'stone'}
const light={color:0xffba8e,glow:1.47}

export function decks({ctx,b,tall,medium,close}){
  const random=rng(5369)
  function rail(x,y,z,w,side){
    b.push(x,y,z,side*Math.PI/2)
    b.box(0,.12,0,w,.24,.23,bronze)
    b.pop()
    medium.push(()=>{
      b.push(x,y,z,side*Math.PI/2)
      b.box(0,.71,0,w,.068,.08,tin)
      b.box(0,.4,0,w,.035,.039,lead)
      const n=Math.ceil(w/2.19)
      for(let i=0;i<=n;i++)
        b.rod([(i/n-.5)*w,.21,0],[(i/n-.5)*w,.71,0],.04,lead,4,.04,false)
      b.pop()
    })
  }
  function garden(x,y,z,w,side){
    b.push(x,y,z,side*Math.PI/2)
    b.box(0,.31,0,w,.55,.91,concrete)
    b.box(0,.32,.46,w,.24,.08,bronze)
    b.box(0,.58,0,w-.15,.08,.76,lead)
    b.pop()
    medium.push(()=>{
      b.push(x,y,z,side*Math.PI/2)
      const shade={kind:'leaf',color:0x436652}
      let a,bay,c,h
      const n=Math.ceil(w/.47)
      for(let j=0;j<=n;j++){
        const px=(j/n-.5)*(w-.16)
        const leaf=.91+.25*random()
        const u=[px,.54,-.39],v=[px,leaf,.08-random()*.26],t=[px,leaf-.11,.34],r=[px,.54,.38]
        if(j){
          b.quad(a,bay,v,u,shade)
          b.quad(bay,c,t,v,{color:random()>.4?0x6f905c:0x507357,kind:'leaf'})
          b.quad(c,h,r,t,shade)
        }
        a=u;bay=v;c=t;h=r
      }
      b.pop()
    })
    close.push(()=>{
      b.push(x,y,z,side*Math.PI/2)
      for(let i=-w*.5+.29;i<w*.5-.18;i+=.53){
        const h=random()*.25+.22
        const shade=random()<.5?0x426452:0x39545a

        // Angular leaf clusters sit around the surface of the clipped hedge.
        for(let k=0;k<7;k++){
          const theta=random()*6.28, ax=Math.sin(theta), az=Math.cos(theta)
          const v=random()*.96, d=Math.sqrt(1-v*v)
          const px=i+ax*d*.3,py=.73+h*(v+.1),pz=az*d*.3
          const len=.17+random()*.13
          const p=[px,py-.03,pz], q=[px+ax*len,py+.035+random()*.16,pz+az*len]
          const mid=(a,dy)=>[px+az*a+ax*len*.54,py+dy,pz-ax*a+az*len*.54]
          const color=random()<.09?0xc67d59:random()<.5?0x78996f:0x587968
          const r=mid(.094,.065), t=mid(-.059,.09)
          b.quad(p,t,q,r,{color,kind:'leaf'})
          b.quad(p,r,q,t,{color:shade,kind:'leaf'})
        }
      }
      b.pop()
    })
    ctx.box(x,y+.38,z,side%2?.91:w,.76,side%2?w:.91)
  }
  function bench(x,y,z,side){
    b.push(x,y,z,side*Math.PI/2)
    for(const dx of [-1.25,1.25]) b.box(dx,.25,0,.19,.4,.62,lead)
    for(let i=-1;i<=1;i++)b.box(0,.49,i*.23,3.4,.12,.21,plank)
    b.pop()
    ctx.box(x,y+.26,z,side%2?.65:3.4,.52,side%2?3.4:.65)
  }

  // Twin cradles for the window washers. Their lifting rails project out
  // past the edge of the slab. The car itself is parked on the lower roof.
  function davit(x,y,z){
    b.box(x,y+.12,z,.7,.21,.93,lead)
    b.box(x,y+.8,z,.17,1.5,.18,bronze)
    b.box(x,y+1.53,z-1.16,.14,.16,3.75,tin)
    b.beam([x,y+.49,z],[x,y+1.53,z-1.96],.11,.12,lead)
    b.box(x,y+1.34,z+.55,.39,.52,.55,lead)
    b.box(x,y+1.48,z-2.97,.21,.23,.24,bronze)
    ctx.box(x,y+.8,z,.4,1.6,.4)
  }

  if(tall){
    // The exchange shoulders are open for landing and rooftop transfers.
    for(const [x,y,z,w,d] of [[166.3,169.9,130.75,17,8.5],[162.9,184.7,157.95,20.4,11.9],[162.9,203.2,143.5,17,17]]){
      for(const side of [-1,1]){
        rail(x+side*(w/2-.18),y,z,d-.36,1)
        rail(x,y,z+side*(d/2-.18),w-.36,0)
      }
    }
    for(const x of [158.95,163.25]) {
      davit(x,203.2,137)
      b.rod([x,204.72,134.02],[x,170.32,134.02],.02,lead,4,.02,false)
    }
    b.box(161.1,170.17,134.02,5,.32,1.24,lead)
    b.box(161.1,170.42,133.42,4.91,.26,.07,tin)
    rail(161.1,170.32,133.42,4.91,0)
    ctx.box(161.1,170.24,134.02,5,.68,1.24)
    // On the antenna deck, the access hatch sits behind two guide rails.
    b.box(160,208.8,146,1.7,.26,2.27,lead)
    b.box(160,208.98,146,1.46,.13,2.1,tin)
    for(const dx of [-.65,.65]){
      b.box(160+dx,209.07,146,.09,.07,2.1,bronze)
      b.box(160+dx,209.0,144.6,.08,.64,.11,lead)
    }
    for(const z of [141,144,147]){
      b.box(162.9,208.715,z,8.95,.035,.084,lead)
    }
  }else{
    rail(171.75,79.6,81,21.4,1)
    rail(184.2,79.6,91.66,25,0)
    rail(173.5,79.6,70.37,3.5,0)
    rail(200.21,92.8,79.2,21.32,1)
    rail(187.8,92.8,68.57,24.8,0)
    rail(175.36,92.8,71,5,1)
    rail(173.58,106.0,84.6,21.28,1)
    rail(186,106.0,95.23,24.89,0)
    rail(198.42,106.0,92.6,5.17,1)
    rail(176,106.0,73.96,5.1,0)
    for(const s of [-1,1]){
      rail(188.7+s*9.73,119.2,80.1,19.48,1)
      rail(188.7,119.2,80.1+s*9.73,19.48,0)
    }
    garden(172.38,79.6,86.1,6.2,1)
    garden(188,79.6,91,4.7,0)
    garden(179.5,92.8,69.2,6.9,2)
    garden(195.4,92.8,69.2,5.2,2)
    garden(174.36,106.0,80,7.4,1)
    garden(177.5,106.0,94.59,6.9,0)
    garden(187.7,119.2,71.03,5.85,2)
    garden(179.68,119.2,86.6,5.2,1)
    bench(189,92.8,70,2)
    bench(175,106.0,87,1)
    bench(181,119.2,86,1)
    bench(187.7,119.2,72.3,0)
    for(const x of [181,185]){
      b.box(x,120.78,76,.11,3.13,.11,bronze)
      b.box(x,120.78,80,.11,3.13,.11,bronze)
      b.box(x,122.35,78,.21,.18,4.53,bronze)
      b.box(x,122.24,78,.11,.06,3.84,light)
      for(const z of [76,80])ctx.box(x,120.78,z,.12,3.13,.12)
    }
    for(let z=75.62;z<80.5;z+=.39)b.box(183,122.47,z,4.75,.16,.25,plank)
    ctx.solid(183,122.47,78,4.75,.16,5,{grip:false,tag:'platform'})
  }
}
