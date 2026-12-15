import {cherry, gold, iron, lamp, local, margin, plate, roundel, shell, soot, strip, tin, wine} from './metal.js'

// Bent strokes in a six by ten cabinet. Elbows share a mitre, so that
// there are no hot knots in the tubing at oblique angles.
const type={
  A:[[0,0,2.5,10,3.5,10,6,0],[1,3.6,5,3.6]],
  E:[[6,10,0,10,0,0,6,0],[0,5.4,4.5,5.4]],
  H:[[0,10,0,0],[6,10,6,0],[0,5.2,6,5.2]],
  I:[[1,10,5,10],[3,10,3,0],[1,0,5,0]],
  K:[[0,10,0,0],[5.9,10,0,3.5],[2.3,6,6,0]],
  L:[[0,10,0,0,6,0]],
  O:[[0,2,0,8,1,9.5,2.1,10,3.9,10,5,9.5,6,8,6,2,5,.5,3.9,0,2.1,0,1,.5,0,2]],
  P:[[0,0,0,10,4.3,10,5.7,9,6,7.5,5.7,6,4.3,5,0,5]],
  R:[[0,0,0,10,4.3,10,5.7,9,6,7.5,5.7,6,4.3,5,0,5],[2.5,5,6,0]],
  T:[[0,10,6,10],[3,10,3,0]],
  8:[[1.5,5.2,.4,6.5,.4,8.5,1.5,10,4.5,10,5.6,8.5,5.6,6.5,4.5,5.2,1.5,5.2,0,4,0,1.4,1.5,0,4.5,0,6,1.4,6,4,4.5,5.2]]
}

function bend(b,pts,x,y,z,w,h,line,ink){
  let l,r,dx=0,dy=0
  for(let i=0;i<pts.length;i+=2) {
    const u=x+(pts[i]/6-.5)*w,v=y+(pts[i+1]/10-.5)*h
    let a=dx,c=dy
    if(i+2<pts.length) {
      a=(pts[i+2]-pts[i])*w/6
      c=(pts[i+3]-pts[i+1])*h/10
      const k=Math.hypot(a,c)
      a/=k
      c/=k
    }
    const factor=.5*line/Math.max(.53,1+dx*a+dy*c)
    const rx=factor*(c+dy),ry=-factor*(a+dx)
    const L=[u-rx,v-ry,z],R=[u+rx,v+ry,z]
    if(l)b.quad(r,R,L,l,ink)
    l=L
    r=R
    dx=a
    dy=c
  }
}

function text(b,word,w,h,z,stroke,ink,down=false) {
  const pitch=(down?h:w)/word.length
  for(let j=0;j<word.length;j++) {
    const parts=type[word[j]]
    if(!parts)continue
    const u=(j-(word.length-1)*.5)*pitch
    for(const pts of parts) {
      bend(b,pts,down?0:u,down?-u:0,z,down?w:pitch*.663,down?pitch*.736:h,stroke,ink)
    }
  }
}

export function billboard(p,m,word,w,h){
  const {x,top}=m,z=m.z+m.d/2-1.9
  const lark=word==='LARK'
  const frame=lark?wine:{kind:'paint',color:0x254458}
  const letters=lark?{color:0xff4271,kind:'light',glow:1.16}:
    {color:0xffb572,kind:'light',glow:1.14}
  const legs=[-w*.404,0,w*.404]
  const y=top+1.73+h*.5, line=h*.092
  m.mural=false
  margin(m,x,z-1.75,w+.8,5.7)
  p.solid(x,y,z,w,h,.53)
  for(const u of legs)p.solid(x+u,top+.87,z-.23,.28,1.74,.28,{grip:false})
  local(p,x,y,z,0,Infinity,b=>{
    b.box(0,0,0,w,h,.53,frame)
    text(b,word,w*.943,h*.657,.69,line,letters)
    for(const u of legs)plate(b,u,(-h-1.73)*.5,-.23,.33,1.73,iron)
    plate(b,0,-h*.43,.66,w-.38,.17,lark?cherry:gold)
  })
  local(p,x,y,z,0,190,b=>{
    for(const u of legs) {
      b.box(u,-1.03,-.4,.23,h+1.8,.26,iron)
      b.beam([u,-h*.5-1.68,-4.2],[u,h*.35,-.47],.13,.16,iron)
      b.box(u,-h*.5-1.65,-2.29,.28,.16,4.18,iron)
    }
    for(const s of [-1,1])b.box(0,s*(h*.5-.08),.071,w+.18,.19,1.02,lark?tin:gold)
    b.box(0,-h*.5-1.06,-1.17,w-.4,.14,1.66,iron)
    plate(b,0,h*.424,.424,w-.64,.072,lark?gold:tin)
    // The projecting white return is a real edge, seen from the ends.
    text(b,word,w*.943,h*.657,.52,line*1.34,lark?0xc04c5c:0xbd744f)
  })
  p.solid(x,y-h*.5-1.06,z-1.17,w-.4,.14,1.66,{grip:false})
  local(p,x,y,z,0,70,b=>{
    text(b,word,w*.943,h*.657,.74,line*.29,lark?{...lamp,glow:1.3}:lamp)
    const n=Math.round(w/1.88)
    for(let j=0;j<=n;j++){
      const u=(j/n-.5)*(w-.17)
      b.box(u,0,-.35,.084,h-.27,.16,iron)
      if(j%3===1)b.box(u,-h*.35,-.47,.63,.44,.22,soot)
    }
    for(const v of [-.5,-.06,.4])b.box(0,h*v,-.48,w-.15,.072,.09,tin)
    // Power leads along the service walk, with a little slack.
    for(let j=0;j<2;j++){
      let from=[legs[j],-.3*h,-.56]
      for(let i=1;i<=6;i++){
        const to=[legs[j]+(legs[j+1]-legs[j])*i/6,-.3*h-.61*Math.sin(i*Math.PI/6),-.56]
        strip(b,from[0],from[1],to[0],to[1],-.56,.046,soot)
        from=to
      }
    }
  })
}

// Applied to the central masonry stair shaft. The arch of little bulbs
// runs on after the hotel name, all the way up to the lantern.
export function hotel(p,m) {
  const x=m.x, z=m.z+m.d*.5
  const w=m.w*.81, h=Math.min(38,m.top+8), y=m.top-h*.5-4.4
  const ink={color:0xffae70,kind:'light',glow:1.26}
  m.faces[0].face=false
  m.mural=false
  m.trim=false
  p.solid(x,y,z+.42,w,h,.84)
  local(p,x,y,z,0,Infinity,b=>{
    b.box(0,0,.42,w,h,.84,wine)
    text(b,'HOTEL',w*.56,h*.93,1.26,.63,ink,true)
    plate(b,-w*.47,0,1.28,.31,h-.11,cherry)
    plate(b,0,h*.49,1.29,w+.96,.54,cherry)
    plate(b,0,-h*.49,1.29,w+.96,.54,cherry)
  })
  local(p,x,y,z,0,190,b=>{
    text(b,'HOTEL',w*.56,h*.93,1.1,.978,0xb95b51,true)
    for(const s of [-1,1]){
      b.box(w*s*.496,0,.55,.18,h,.97,iron)
      b.box(0,h*.5*s,.648,w+.71,.28,1.3,gold)
      plate(b,w*.44*s,0,.97,.15,h-.8,gold)
    }
    roundel(b,0,h*.5+1.79,.32,1.49,0,soot)
    roundel(b,0,h*.5+1.79,.55,1.39,1.18,gold)
    for(let i=0;i<8;i++) {
      const a=i*Math.PI*.25,s=Math.sin(a),c=Math.cos(a)
      strip(b,s*.2,h*.5+1.79+c*.2,s*(i%2?.64:1.12),h*.5+1.79+c*(i%2?.64:1.12),.63,.15,ink)
    }
    // Ribs of pilasters below the cabinet down to the entrance.
    const base=-14.14-y,rise=-h*.5-base
    for(const k of [-1,0,1])b.box(k*.92,base+rise*.5,.11,.34,rise,.32,shell)
  })
  local(p,x,y,z,0,70,b=>{
    text(b,'HOTEL',w*.56,h*.93,1.32,.19,lamp,true)
    for(let i=0;i<38;i++)plate(b,w*.44,h*.93*(i/37-.5),1.07,.15,.195,i===9||i===11?soot:lamp)
  })
}
