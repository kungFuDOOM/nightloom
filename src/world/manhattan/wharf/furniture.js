import { rng } from '../../batch.js'
import { black,ink,iron,steel,edge,brass,pine,stone,granite,planks,shade,wine,paper,coat,lamp,
  flat,pane,oval,stroke } from './kit.js'
import { stamp,mark } from './press.js'

// An old park seat. The slats rotate with the back. The rubbed strip on
// the edge catches the sun where the cast iron has lost its black paint.
export function seat(p,w=2.61,side=pine){
  p.prop(0,.256,0,w,.49,.59,{camera:false})
  p.prop(0,.7,-.25,w,.45,.096)
  p.draw(145,b=>{
    flat(b,0,.018,-.03,w+.13,.9,shade)
    b.box(0,.437,.02,w,.09,.54,planks)
    b.quad([-w/2,.48,-.24],[w/2,.48,-.24],[w/2,.93,-.34],[-w/2,.93,-.34],planks)
    for(const s of [-1,1]){
      const x=s*(w*.5-.24)
      b.quad([x-.057,0,.253],[x+.057,0,.253],[x+.072,.43,.16],[x-.072,.43,.16],side)
      b.box(x,.213,-.16,.08,.426,.089,side)
      b.box(x,.421,0,.091,.091,.59,side)
    }
  })
  p.draw(53,b=>{
    for(let j=0;j<4;j++){
      flat(b,0,.487,-.14+.103*j,w,.014,ink)
      if(j<3)pane(b,0,.565+j*.109,-.248-j*.024,w,.021,ink)
    }
    pane(b,0,.898,-.332,w,.027,brass)
    for(const s of [-1,1]){
      const x=s*(w*.5-.24)
      stroke(b,[x,.17,-.17],[x,.94,-.374],.078,side)
      stroke(b,[x,.47,.21],[x,.68,.13],.065,side)
      stroke(b,[x,.68,.13],[x,.69,-.29],.065,side)
      for(let i=0;i<4;i++)pane(b,x,.532+i*.104,-.238-i*.023,.046,.041,edge)
    }
    pane(b,-w*.19,.713,-.276,.226,.073,brass)
  })
}

export function basket(p){
  p.prop(0,.484,0,.76,.967,.76,{r:.379})
  p.draw(109,b=>{
    oval(b,0,.025,0,1.12,1.12,shade,7)
    b.rod([0,.01,0],[0,.91,0],.284,pine,8,.365)
    b.rod([0,.91,0],[0,.99,0],.391,iron,8)
    oval(b,0,1,0,.48,.48,black,8)
  })
  p.draw(49,b=>{
    for(let i=0;i<10;i++){
      b.push(0,0,0,i*Math.PI/5)
      b.quad([-.028,.126,.289],[.028,.126,.289],[.028,.87,.37],[-.028,.87,.37],ink)
      b.pop()
    }
    b.rod([0,.765,0],[0,.838,0],.373,brass,8,.383,false)
    pane(b,0,.529,.355,.25,.17,ink)
    pane(b,0,.564,.364,.16,.034,edge)
  })
}

export function lantern(p,style=0,lit=false,flag=false){
  const body=style===2?wine:style===1?pine:ink
  const h=style===2?5.84:5.28, color=[0xffcc8c,0xffd9ac,0xfda877][style]
  const glow=lamp(color,-1.95)
  p.solid(0,h/2,0,.219,h,.219,{r:.11})
  p.draw(Infinity,b=>{
    stroke(b,[0,0,0],[0,h,0],.169,body)
    stroke(b,[0,h,0],[0,h,1.43],.176,body)
    pane(b,0,h-.37,1.24,.68,.51,glow)
    b.push(0,0,1.17,Math.PI/2)
    pane(b,0,h-.37,0,.65,.51,glow)
    b.pop()
  })
  p.draw(164,b=>{
    b.rod([0,.08,0],[0,1.28,0],.24,body,6,.179)
    b.rod([0,1.2,0],[0,h+.13,0],.13,iron,6,.111,false)
    b.rod([0,1.14,0],[0,1.31,0],.229,brass,6,.169,false)
    b.rod([0,h-.12,1.17],[0,h+.205,1.17],.498,body,6,.109)
    b.rod([0,h-.63,1.17],[0,h-.115,1.17],.26,glow,6,.353)
    b.rod([0,h-.733,1.17],[0,h-.627,1.17],.14,brass,6,.324)
    b.beam([0,h-.84,0],[0,h-.07,.88],.073,.081,body)
    if(flag){
      b.box(0,3.96,0,1.78,.056,.061,brass)
      const m=style===1?wine:pine
      pane(b,-.522,3.19,.01,.64,1.53,m)
      pane(b,.522,3.19,.01,.64,1.53,m)
      for(const s of [-1,1]){
        const x=s*.522
        b.tri([x-.32,2.436,.01],[x+.32,2.436,.01],[x+.32,2.12,.01],m)
        b.tri([x-.244,3.314,.023],[x+.19,3.54,.023],[x+.055,2.656,.023],brass)
        b.tri([x-.03,3.484,.034],[x+.282,3.56,.034],[x+.03,3.234,.034],paper)
      }
    }
  })
  p.draw(55,b=>{
    flat(b,0,.016,0,.8,.81,shade)
    b.box(0,.087,0,.49,.174,.49,iron)
    for(const y of [.24,.8,h-.56,h-.45])b.rod([0,y,0],[0,y+.068,0],y<1?.24:.151,edge,6,undefined,false)
    for(const s of [-1,1]){
      b.beam([s*.238,h-.62,1.17],[s*.316,h-.049,1.17],.045,.039,ink)
      b.beam([0,h-.62,1.17+s*.238],[0,h-.049,1.17+s*.32],.045,.039,ink)
      pane(b,s*.08,1.801,.115,.041,.167,s<0?paper:brass)
    }
  })
  if(lit)p.light(0,h-1.02,1.17,8.7,color,.85)
}

// Tufts lean out from a dense bank of upright leaves. Papery seed
// heads and last season's dry blades hold their colour in the shade.
export function grasses(b,x,y,z,w,d,seed,n=34){
  const r=rng(seed)
  const colors=[coat(0x525d42,'leaf'),coat(0x877040,'leaf'),coat(0xa18b61,'leaf'),
    coat(0x515d4a,'leaf'),coat(0xce9564,'leaf'),coat(0x734557,'leaf')]
  for(let k=0;k<n;k++){
    const u=x+w*(r()-.5),v=z+d*(r()-.5),a=r()*Math.PI*2,h=.18+.61*r()
    const dx=Math.sin(a),dz=Math.cos(a),q=.25*r()+.02
    const hue=colors[Math.floor(r()*colors.length)]
    const t=u+dx*q,l=v+dz*q
    b.tri([u+.092*dz,y,v-.092*dx],[u-.092*dz,y,v+.092*dx],[t,y+h,l],hue)
    if(k%4===0)b.tri([t-.04,y+h*.81,l-.035],[t+.03,y+h*.81,l+.03],[t+.074,y+h+.087,l],k%8?paper:brass)
  }
}

export function bed(p,w,d,seed){
  p.solid(0,.293,0,w,.585,d,{grip:false,camera:false})
  p.draw(143,b=>{
    flat(b,0,.023,0,w+.31,d+.31,shade)
    b.box(0,.264,0,w-.16,.528,d-.16,granite)
    b.box(0,.548,0,w,.11,d,stone)
    flat(b,0,.613,0,w-.34,d-.34,black)
    const leaf=coat(0x616748,'leaf')
    for(let i=0;i<8;i++){
      const x=(i/8-.5)*w
      b.tri([x,.62,-.154],[x+w*.072,.997,.083],[x+w*.124,.62,-.14],leaf)
    }
  })
  p.draw(65,b=>grasses(b,0,.59,0,w-.34,d-.31,seed,Math.round(w*22)))
}

export function grate(p,seed){
  p.draw(93,b=>{
    flat(b,0,.021,0,2.42,2.18,iron)
    flat(b,0,.033,0,2.28,2.05,shade)
    for(let s of [-1,1])flat(b,s*.585,.038,0,.077,2.04,steel)
  })
  p.draw(52,b=>{
    for(const d of [-.674,.674])mark(b,31,0,.045,d,2.22,.63,coat(0x9c9fa5,'iron'))
  },'wharf')
  p.draw(44,b=>{
    const r=rng(seed)
    for(let j=0;j<26;j++){
      const x=(r()-.5)*3.6,z=(r()-.5)*3.46
      b.tri([x,.061,z],[x+.061,.065,z+.064],[x+.138,.066,z-.034],j%3?brass:wine)
    }
  })
}

export function routeMap(p,n){
  p.prop(0,1.13,0,1.79,2.26,.264)
  p.draw(129,b=>{
    flat(b,0,.029,0,2.09,.51,shade)
    for(const x of [-.812,.812])b.box(x,1.141,0,.12,2.28,.18,pine)
    b.box(0,1.61,0,1.61,1.125,.183,ink)
    b.box(0,2.226,0,1.93,.11,.49,brass)
    pane(b,0,2.083,.11,1.42,.082,lamp(0xffdc98,-1.31))
  })
  p.draw(67,b=>{
    stamp(b,n%2?17:16,0,1.621,.106,1.31,.73)
    b.push(0,0,0,Math.PI)
    stamp(b,n%2?16:17,0,1.621,.106,1.31,.73)
    b.pop()
  },'wharf')
}
