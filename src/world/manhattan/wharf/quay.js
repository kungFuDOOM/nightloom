import { rng } from '../../batch.js'
import { coat,lamp,ink,black,iron,steel,edge,brass,stone,granite,waterline,tar,planks,pine,
  paper,ruby,flat,pane,stroke,oval } from './kit.js'
import { stamp,plate } from './press.js'

const ash=coat(0x88777a,'stone')
const kelp=coat(0x464851,'iron',.76)
const rubber=coat(0x372e3b,'tar',.75)
const lip=coat(0xc0aaa1,'stone')
const chalk=coat(0xe8c886,'paint',.93)
const rings=coat(0xf0462e,'paint')
const flood=coat(0x5c4f5d,'stone',.73)

export function seawall(p,width,seed,quay=true){
  const n=Math.ceil(width/(quay?6.16:4.86)),step=width/n
  p.draw(Infinity,b=>{
    pane(b,0,-4.28,0,width,7.34,waterline)
    pane(b,0,-.305,0,width,.61,ash)
    pane(b,0,-.52,.03,width,.11,iron)
  })
  p.draw(131,b=>{
    const r=rng(seed)
    pane(b,0,-2.735,.028,width,1.07,kelp)
    pane(b,0,-.122,.055,width,.219,lip)
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-width*.5,y=-.46-r()*.79
      pane(b,x,y-1.37,.048,step*.94,1.56,r()>.62?flood:waterline)
      pane(b,x-step*.5,-.29,.066,.062,.53,iron)
      // Long rubber rub strips, scarred by ferries coming alongside.
      pane(b,x,-1.89,.216,.38,2.79,rubber)
      for(const side of [-1,1]){
        const u=x+side*.19
        b.quad([u,-.495,0],[u,-.495,.216],[u,-3.285,.216],[u,-3.285,0],rubber)
      }
      flat(b,x,-.495,.108,.38,.216,rubber)
      pane(b,x,-.86,.229,.34,.217,brass)
      pane(b,x-.125,-1.78,.228,.065,2.01,iron)
      if(!quay||j%3===0){
        const glow=lamp(quay?0xffc27f:0xffcfab,-1.7)
        pane(b,x+.64,-.33,.083,.55,.14,glow)
      }
    }
  })
  p.draw(45,b=>{
    const r=rng(seed)
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-width*.5
      for(let k=0;k<4;k++){
        const u=x+(.5-r())*(step-.17),a=.067+r()*.16,y=-1.2-r()*.8
        b.tri([u-a,-.64,.092],[u,y,.092],[u+a,-.64,.092],k%2?flood:kelp)
      }
      const stretch=.7+r()*.64
      pane(b,x+.87,-2.76,.099,stretch,.099,iron)
      for(let t=0;t<3;t++){
        const h=-.63-t*.89
        pane(b,x,h,.24,.085,.093,edge)
      }
      if(j%3===1){
        pane(b,x-.77,-1.82,.085,.21,2.39,lip)
        for(let p=0;p<12;p++)pane(b,x-.79,-.74-p*.19,.091,p%4?.111:.169,.067,p%4?iron:ruby)
      }
    }
  })
}

// Decks are caissons. The player never encounters a hidden space under a
// projecting slab and the abutment is continuous down past the waterline.
export function caisson(p,w,d,paint,n){
  p.solid(0,-3.975,d/2,w,7.95,d)
  p.draw(Infinity,b=>{
    const deck={...paint,ao:.96875}
    flat(b,-w/4,0,d/2,w/2,d,deck,[[0,0],[w/2,0],[w/2,d],[0,d]])
    flat(b,w/4,0,d/2,w/2,d,deck,[[w/2,0],[0,0],[0,d],[w/2,d]])
  })
  seawall(p.at(0,0,d),w,12249+n,false)
  for(const s of [-1,1])seawall(p.at(s*w/2,0,d/2,s*Math.PI/2),d,17249+n+5*s,false)
  p.draw(112,b=>{
    for(const s of [-1,1]){
      flat(b,s*(w*.5-.27),.021,d/2,.54,d,stone)
      flat(b,s*(w*.5-.58),.026,d/2,.069,d,black)
    }
    flat(b,0,.028,d-.27,w-1.08,.54,stone)
    flat(b,0,.038,d-.58,w-1.18,.069,black)
  })
  p.draw(241,b=>{
    const amber=lamp(0xffb679,-1.43)
    for(const s of [-1,1]){
      for(let z=3.5;z<d-1;z+=7)flat(b,s*(w/2-.258),.047,d-z,.162,.641,amber)
      for(let x=3.5;x<w/2-.51;x+=7)flat(b,s*(w/2-x),.05,d-.246,.721,.155,amber)
    }
  })
  p.draw(100,b=>plate(b,n,0,-1.18,d+.19,2.13,1.56), 'wharf')
}

export function stairsAt(p,width=6.6){
  const run=.72
  // Each tread is a solid that exactly matches the artwork. Last shelf
  // sits 15cm above the waterline, broad enough for a dry landing.
  for(let j=0;j<10;j++){
    const z=j*run,d=j===9?1.69:run,y=-(j+1)*.3
    p.solid(0,(y-7.95)*.5,z+d*.5,width,7.95+y,d)
    if(j<9)for(const s of [-1,1])p.prop(s*(width/2-.27),y+.547,z+run*.5,.077,1.094,run)
  }
  p.draw(Infinity,b=>{
    pane(b,0,-5.475,8.17,width,4.95,kelp)
    flat(b,0,-3,7.325,width,1.69,iron)
    b.quad([-width/2,-3.01,6.48],[width/2,-3.01,6.48],[width/2,-.31,0],[-width/2,-.31,0],ash)
    for(const s of [-1,1]){
      const x=s*width/2
      b.quad([x,-7.95,0],[x,-.3,0],[x,-3,7.2],[x,-7.95,7.2],waterline)
      b.quad([x,-7.95,7.2],[x,-3,7.2],[x,-3,8.17],[x,-7.95,8.17],waterline)
    }
  })
  p.draw(315,b=>{
    for(let j=0;j<9;j++){
      const z=j*run,y=-(j+1)*.3
      flat(b,0,y,z+run*.5,width,run,j<7?ash:iron)
      pane(b,0,y-.15,z+run,width,.3,granite)
    }
  })
  p.draw(109,b=>{
    const orange=lamp(0xffc282,-1.13)
    for(let j=0;j<10;j++){
      const z=j*run,d=j===9?1.69:run,y=-(j+1)*.3
      flat(b,0,y+.018,z+d-.073,width,.103,j%3===0?chalk:lip)
      for(const s of [-1,1]){
        b.push(s*width/2,0,z+d/2,s*Math.PI/2)
        pane(b,0,(y-3.62)*.5,.026,d,3.62+y,j<7?ash:iron)
        b.pop()
        flat(b,s*(width/2-.26),y+.021,z+(d-.15)*.5,.27,d-.15,iron)
        if(j<9&&j%2===0){
          const x=s*(width/2-.73)
          pane(b,x,y-.133,z+d+.028,.65,.139,ink)
          pane(b,x,y-.133,z+d+.036,.562,.078,orange)
        }
      }
    }
    for(const s of [-1,1]){
      const x=s*(width/2-.27)
      b.beam([x,.924,.071],[x,-1.706,6.383],.096,.082,brass)
      stroke(b,[x,.519,.071],[x,-2.111,6.383],.063,iron)
      for(let j=0;j<=8;j+=2){
        const z=j*run+.36
        b.box(x,.208-j*.3,z,.081,1.046,.082,iron)
        b.box(x,-.249-j*.3,z,.194,.094,.21,steel)
      }
    }
  })
  p.draw(49,b=>{
    const r=rng(79842)
    for(let j=0;j<10;j++){
      const z=j*run,d=j===9?1.69:run,y=-(j+1)*.3
      for(let i=0;i<4;i++){
        const x=(r()-.5)*(width-1)
        b.tri([x,y+.021,z+d-.02],[x+.11,y+.021,z+d-.04],[x+.035,y+.021,z+d-.19],j%2?ash:flood)
      }
    }
  })
}

export function guard(p,w,style=0){
  if(w<.45)return
  const side=style===1?pine:ink, cap=style===2?planks:brass
  const n=Math.max(1,Math.round(w/(style===1?2.6:3.18)))
  p.prop(0,.535,0,w,1.07,.145)
  p.draw(Infinity,b=>{
    pane(b,0,1,0,w,.127,side)
    pane(b,0,.093,0,w,.186,iron)
  })
  p.draw(118,b=>{
    b.box(0,1.03,0,w,.083,.154,cap)
    b.box(0,.155,0,w,.105,.106,side)
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*(w-.126)
      stroke(b,[x,0,0],[x,1.04,0],.113,side)
    }
  })
  p.draw(61,b=>{
    const step=(w-.126)/n
    for(let i=0;i<n;i++){
      const x=(i/n-.5)*(w-.126)+step/2
      if(style===2){
        for(const s of [-1,1]){
          const u=s*(step*.5-.047)
          b.quad([x-u,.173,0],[x-u,.24,0],[x+u,.997,0],[x+u,.93,0],side)
        }
      }else{
        const m=Math.max(2,Math.ceil(step/.279))
        for(let j=1;j<m;j++)pane(b,x+step*(j/m-.5),.517,0,.041,.715,side)
        if(style){
          for(const s of [-1,1]){
            const x0=x+s*.28
            b.tri([x,.239,.016],[x0,.57,.016],[x,.914,.016],s>0?iron:side)
          }
          pane(b,x,.585,.022,.089,.162,cap)
        }
      }
    }
    b.box(0,.86,0,w,.047,.052,side)
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*(w-.126)
      pane(b,x,.102,.071,.197,.193,iron)
    }
  })
}

export function ringBuoy(p){
  p.prop(0,.87,0,1.03,1.74,.18)
  p.draw(105,b=>{
    b.box(0,.94,0,.134,1.88,.144,iron)
    b.box(0,1.2,0,1.02,1.26,.105,ruby)
    b.box(0,1.79,0,1.07,.081,.31,edge)
    pane(b,0,1.16,.072,.915,1.04,ink)
    for(let i=0;i<16;i++){
      const t=(i+.5)*Math.PI/8, u=t+Math.PI/8
      const v=(a,r)=>[r*Math.cos(a),1.24+r*Math.sin(a),.224]
      const m=i%4===1?paper:rings
      b.quad(v(t,.255),v(t,.421),v(u,.421),v(u,.255),m)
      b.quad(v(t,.421),[...v(t,.422).slice(0,2),.081],[...v(u,.422).slice(0,2),.081],v(u,.421),ruby)
    }
  })
  p.draw(44,b=>stamp(b,19,0,.708,.093,.72,.179),'wharf')
}

export function bollard(p,tall=false){
  const h=tall?1.13:.51
  p.prop(0,h/2,0,.43,h,.43,{r:.215,camera:tall})
  p.draw(95,b=>{
    b.rod([0,0,0],[0,h,0],.255,ink,7,.18)
    b.rod([0,h-.13,0],[0,h+.013,0],.268,tall?chalk:iron,7)
  })
  p.draw(43,b=>{
    flat(b,0,.019,0,.68,.68,shade)
    b.box(0,.054,0,.53,.105,.53,iron)
    if(tall)b.rod([0,h-.34,0],[0,h-.23,0],.203,brass,7,.202,false)
    else b.box(0,.252,0,.71,.098,.121,ink)
  })
}

const shade=coat(0x4e4454,'tar',.73)
export function pierLights(p,w,d,n,c){
  const h=n===22||n===4?7.4:n%2?5.41:4.97
  const lit=lamp(c,1.98)
  const x=w/2-1.45
  for(const s of [-1,1]){
    const a=p.at(s*x,0,d-1.52)
    a.solid(0,h/2,0,.28,h,.28,{r:.14,grip:true})
    a.draw(Infinity,b=>{
      stroke(b,[0,0,0],[0,h,0],.23,ink)
      pane(b,0,h-.28,0,.53,.72,{...lit,ao:.375})
    })
    a.draw(158,b=>{
      b.rod([0,0,0],[0,h-.57,0],.178,iron,6,.132,false)
      b.rod([0,0,0],[0,1.32,0],.324,pine,6,.218)
      b.rod([0,h-.83,0],[0,h-.59,0],.19,brass,6,.43)
      b.rod([0,h-.607,0],[0,h+.069,0],.306,lit,6,.304,false)
      b.rod([0,h+.079,0],[0,h+.32,0],.471,ink,6,.14)
      b.box(0,h+.33,0,.17,.21,.17,brass)
    })
    a.draw(58,b=>{
      oval(b,0,.024,0,1.13,1.13,shade)
      for(const i of [-1,1])for(const j of [-1,1])b.box(i*.27,h-.23,j*.27,.054,.79,.054,ink)
      b.rod([0,1.22,0],[0,1.35,0],.27,brass,7)
      pane(b,0,.72,.29,.16,.26,steel)
    })
  }
  p.draw(Infinity,b=>pane(b,0,-.29,d+.144,3.08,.28,lit))
  p.light(x,h-.68,d-1.52,h*1.59,c,.97)
}
