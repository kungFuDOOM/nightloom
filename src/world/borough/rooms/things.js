// Low relief. A book left leaning against the next, an interruption in
// a row of plates, an edge of light on one jar in the shadow of another.
const binding = ['#412342','#995258','#b86c56','#2c3447','#383453','#74415a','#465d60']

export function books(p,x,y,w,h=14) {
  const { rect, poly, random, ink } = p
  rect('#2815334f',x,y-h*.86,w,h)
  for (let a=x; a<x+w-1;) {
    const b = 1.7+random()*2.9
    const top = y-h*(.61+random()*.48)
    const color = binding[(binding.length*random())|0]
    if (a>x+w-6) {
      poly(color,a,y,a-3,top,a,top-1,a+3,y)
      break
    }
    rect(color,a,top,b-.45,y-top)
    rect(ink+'9a',a,top,.72,y-top)
    if (random()<.58) rect('#ffce9289',a+.5,top+2,b-.9,.8+random()*2)
    a+=b
  }
  rect('#2c183a69',x,y-h*.16,w,h*.16)
}

export function pile(p,x,y,w,n=4) {
  const { rect, random, ink } = p
  let v = y
  for (let i=0; i<n; i++) {
    const top = 1.55+random()*2
    const u = x+(random()-.5)*4
    rect(i%2 ? '#923f4b' : ink,u,v-top,w,top)
    rect(i===n-1 ? '#ecd49a' : '#cb8a6182',u+2,v-top+.5,w-2,top-1)
    v-=top
  }
}

export function shelf(p,x,y,w) {
  const { rect, poly, ink } = p
  poly('#1f113068',x+1,y,x+w,y,x+w-3,y+7,x+4,y+5)
  rect(ink,x,y,w,2.4)
  rect('#f8ad6f8f',x+.5,y-.5,w*.78,.7)
}

export function cabinet(p,x,y,w) {
  const { rect, fade, ink, low } = p
  rect(fade(x,y,x+2,y+22,ink,low,ink),x,y,w,43)
  shelf(p,x-1,y,w+2)
  for (let i=0; i<3; i++) {
    rect(ink,x+1,y+2+i*9,w-2,1)
    rect('#f9ad6cae',x+w*.39,y+6+i*9,w*.22,.8)
  }
}

// One little untitled print. Either a bit of coast or an abstract.
export function print(p,x,y,w,h,sea=false) {
  const { rect, poly, oval, high, low, light, ink } = p
  rect('#2c123448',x-2,y+1,w+3,h+2)
  rect('#381d36b5',x,y,w,h)
  rect(light+'9d',x+1,y+1,w-2,h-2)
  rect(sea ? high : low,x+2,y+2,w-4,h-4)
  oval(sea ? light : '#e87357',x+w*.6,y+h*.4,Math.min(w,h)*.17)
  if (sea) {
    poly(low,x+2,y+h*.46,x+w*.58,y+h*.68,x+w-2,y+h*.52,x+w-2,y+h-2,x+2,y+h-2)
    rect(light+'80',x+3,y+h*.72,w*.45,.75)
  } else {
    poly(ink+'9a',x+w*.2,y+h-2,x+w*.3,y+h*.5,x+w*.7,y+h*.32,x+w*.6,y+h-2)
  }
  rect('#ffdeae76',x,y+h-1,w*.65,.8)
}

export function door(p,x,width,top=20,light='#ffbb73') {
  const { rect, poly, fade, ink, mid } = p
  rect('#27163595',x-4,top-4,width+8,110-top)
  rect(fade(x,top,x+4,106,mid,light,'#fe9b64'),x,top,width,110-top)
  poly(ink+'db',x,top,x+width*.32,top+4,x+width*.32,105,x,107)
  rect(ink+'83',x+width*.77,top+13,width*.23,86-top)
  rect('#fff7c1',x+width-.8,top,width*.03,75)
  rect('#3c213638',x+width*.32,top+12,width*.45,.85)
}

// The dark side of a room full of plants catches just a little violet.
// A different silhouette for the pointy, broad-leaved and flowering pots.
export function pot(p,x,y,s=1,kind=0,clay='#933e43') {
  const { at, path, pen, poly, line, rect, oval, ink, fade } = p
  at(x,y,s,()=>{
    if (kind===0) {
      path('#1b2534','M-3 -8 Q-8 -16 -12 -21 Q-4 -19 -3 -15 Q-6 -26 -3 -32 L1 -16 Q3 -24 10 -24 Q6 -19 4 -15 Q8 -18 13 -16 L3 -8Z')
      path('#476051','M-2 -9 Q-3 -21 0 -24 L2 -13 L6 -18 L1 -9Z')
      line('#d7905e',.6,-3,-30,-1,-21)
    } else if (kind===1) {
      pen(ink,.9,'M-2 -9Q-4 -23 -14 -24 M0 -7 Q-1 -28 8 -33 M2 -9 Q7 -20 12 -17 M1 -9 Q2 -24 -5 -27')
      path('#192438','M-7 -23 Q-21 -32 -20 -20 L-14 -22 L-18 -18 Q-8 -17 -7 -23 M3 -28 Q7 -39 17 -35 L13 -31 L17 -32 Q12 -23 3 -28 M1 -21 Q3 -31 -10 -30 L-9 -26 L-14 -30 Q-14 -22 1 -21 M3 -13 Q12 -23 18 -14 L14 -15 L17 -10 Q6 -8 3 -13')
      path('#426452','M-1 -21 Q-8 -22 -9 -29Z M4 -29 Q9 -27 14 -32Z M4 -13Q8 -16 13 -14Z')
      line('#e1875d',.6,4,-30,10,-35,15,-35)
    } else {
      path('#334447','M-1 -7Q-8 -17 -10 -13 Q-8 -12 0 -11 Q6 -23 8 -19 L3 -12Z')
      for (let i=0; i<4; i++) {
        const u = -7+i*4.5, v = [-21,-25,-19,-23][i]
        line(ink,.75,i-1,-8,u*.6,-15,u,v)
        oval(i%2 ? '#ac304c' : '#d04f49',u,v,3,2.55)
        oval('#ffaf63',u-.6,v-.8,1.5,1.2)
      }
    }
    poly(fade(-6,0,6,0,ink,clay,ink),-7,-9,7,-9,5,0,-5,0)
    rect(ink,-7,-10,14,2.5)
    rect('#ffbf7982',-6,-9.8,8,.8)
    poly('#321633b7',-7,-7,7,-7,6,-6,-5,-5)
  })
}

export function vine(p,x,y,s=1,mirror=false) {
  const { at, path, oval, pen, ink } = p
  at(x,y,s,()=>{
    pen(ink,.85,'M-12 -4 Q3 -8 0 5 T2 26 L0 31 M3 -3 Q9 -2 9 7 L11 18')
    path('#223341','M-14 1 Q-24 -6 -11 -13 L-13 -7 Q-1 -17 1 -9L-5 -6Q7 -12 8 2Z')
    for (let i=0; i<7; i++) {
      const u = i%2 ? 1.7 : -2
      oval(i%2 ? '#243245' : '#304c48',u+(i>3?2:0),i*4.3,2.15,4,u*.46)
      if (i<4) oval('#213443',u+9,2+i*4.4,2,3.2,-u*.37)
    }
  },mirror)
}

export function bottle(p,x,y,s=1,color='#223147') {
  const { at, path, rect, line } = p
  at(x,y,s,()=>{
    path(color,'M-3 0V-8Q-3 -10 -1 -11L-1 -17H1V-11Q3 -10 3 -8V0Z')
    rect('#fda36a8f',-2.8,-6,4,4)
    line('#ffe7b8a6',.8,-2,-7,-1.5,-9,-.5,-10)
  })
}

export function mug(p,x,y,color='#853e56') {
  const { rect, pen, oval, ink } = p
  pen(color,1.1,'M'+(x+2)+' '+(y-5)+'q4 -1 3 2t-3 2')
  rect(color,x-3,y-6,6,6)
  oval(ink,x,y-6,3,.6)
  rect('#ffc989a6',x-2.7,y-5.7,3,.5)
}
