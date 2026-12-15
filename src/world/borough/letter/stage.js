import {ink,pine,paper,pearl,rose,sky,gold,plum,rect,stroke,oval,cut,turn,label,fade,plane,leaf,glow} from './ink.js'

// These shallow interiors are painted with four planes of value. Keep the
// high contrast on the displays. The glass carries a second, cooler skyline.
const paint = [
  ['#49304a','#c36b48','#ffc171','#89434c'],
  ['#342742','#94404b','#f58060','#9d4255'],
  ['#282b47','#6d4d56','#e3a872','#744652'],
  ['#233447','#396477','#9fceba','#635162'],
  ['#192b47','#3a5268','#a0a1b6','#565474'],
  ['#372538','#b85b3c','#ff9a47','#914532'],
  ['#252641','#5c4364','#d68f8c','#62456b'],
  ['#252839','#524753','#a88866','#524154']
]

export function room(c,r,i,scheme) {
  const [beam,shade,warm,floor]=paint[scheme]
  const depth=14+r()*18, y=22+r()*15
  rect(c,fade(c,0,y,7,113,shade,warm,shade),0,0,160,140)
  plane(c,fade(c,0,0,121,0,beam,shade,beam),0,0,160,0,145,y,depth,y)
  plane(c,beam,0,0,depth,y,depth,111,0,127)
  plane(c,fade(c,145,24,155,81,beam,shade),145,y,160,0,160,124,145,111)
  plane(c,fade(c,0,111,0,140,floor,beam),0,123,depth,111,145,111,160,123,160,140,0,140)
  rect(c,shade,depth,y,145-depth,2)
  if (i%3) for(let x=depth+6;x<144;x+=21) stroke(c,'#452e5040',.8,x,y,x,110)
  const lightX=i%2 ? 49 : 105
  glow(c,lightX,y+28,67,warm+'8b')
}

export function pendant(c,x,y,s=1,shade=ink) {
  stroke(c,ink,1,x,-3,x,y)
  turn(c,x,y,0,s)
  glow(c,0,4,24,'#ffd1719e')
  oval(c,pearl,0,2,3.4,3.5)
  if(shade) {
    cut(c,shade,'M-11 1 Q-9 -5 -3 -6 V-10 H3 V-6 Q10 -4 11 1')
    cut(c,'#ee9568','M-10 0 Q-8 -4 -4 -5 L-5 -3Z')
    oval(c,gold,0,1,11,1.2)
    oval(c,pearl,0,1.7,8,.96)
  }
  c.restore()
}

export function tube(c,x,y,w,col=pearl) {
  const x2=x+w
  rect(c,ink,x-1,y-3,w+2,3)
  rect(c,col,x,y,w,2)
  rect(c,col+'40',x-1,y-1,w+2,5)
  stroke(c,'#ffffff8f',.55,x+2,y+2,x2-4,y+2)
}

export function paintings(c,r,x,y,w,h,n=2) {
  const set=Math.floor(r()*6)
  for(let j=0;j<n;j++) {
    const u=x+(w/n)*j,t=w/n-4,motif=(j+set)%6
    turn(c,u+t*.5,y+h*.5,(r()-.5)*.064,t/22,h/25)
    rect(c,'#291d3c85',-9,-10,22,25)
    rect(c,motif===2?'#8e5339':ink,-11,-12.5,22,25)
    rect(c,'#facd94b3',-10,-11.5,20,.65)
    rect(c,[sky,gold,paper,'#cf6957','#df9b72','#99737a'][motif],-9,-10.5,18,21)
    if(motif===0) {
      // A gaff sail and its reflection.
      rect(c,pine,-9,4,18,6)
      plane(c,paper,-7,2,1,-9,1,2)
      plane(c,rose,2,-5,7,2,2,2)
      stroke(c,ink,1.65,-7,3,7,3)
      stroke(c,paper,.9,-3,7,4,6)
    } else if(motif===1) {
      oval(c,plum,0,-3,5,6)
      oval(c,ink,0,-6,5.5)
      plane(c,pine,-8,9,-6,4,-2,2,6,3,8,9)
      rect(c,paper,-4,4,9,1.6)
    } else if(motif===2) {
      leaf(c,pine,0,9,6,18,-5)
      leaf(c,pine,0,9,5,11,7)
      oval(c,rose,2,-3,4)
      oval(c,gold,1,-5,2)
    } else if(motif===3) {
      oval(c,paper,0,-4,5)
      plane(c,plum,-7,9,-5,-3,0,2,4,-6,7,9)
      rect(c,sky,-6,6,12,1.6)
    } else if(motif===4) {
      for(let k=0;k<4;k++) rect(c,k%2 ? ink : pine,-8+k*4,8-(k*9%16),3.7,1+(k*9%16))
      stroke(c,rose,1.7,-8,3,7,-1)
      oval(c,paper,-4,-6,2.6)
    } else {
      oval(c,gold,-3,-4,4)
      oval(c,paper,3,1,3.6)
      plane(c,pine,-7,1,2,-7,-2,1,7,-1,1,9)
    }
    c.restore()
  }
}

export function desk(c,x,y,w,h=50,wood='#6c3646',edge=gold) {
  plane(c,'#f5c19c',x-1,y+1,x+4,y-2,x+w-4,y-2,x+w+1,y+1)
  rect(c,fade(c,0,y,3,y+h*.88,ink,wood,ink),x,y+1,w,h)
  for(let u=x+7;u<x+w;u+=8) rect(c,'#241c3e72',u,y+6,1,h-6)
  rect(c,edge,x-1,y,w+2,2.1)
  rect(c,'#fff3dd9c',x+4,y+.33,w*.35,.8)
  rect(c,ink,x-1,y+2.1,w+2,2.25)
}

export function note(c,x,y,w,h,title,bg=paper,col=ink,radians=0) {
  turn(c,x,y,radians)
  rect(c,'#1d153c77',1,1.3,w,h)
  rect(c,bg,0,0,w,h)
  if(title) label(c,col,title,w*.5,h*.32,w*.82,h*.31)
  for(let j=0;j<3;j++) rect(c,col,w*.15,h*(.59+j*.105),w*(j===2 ? .4 : .71),h*.032)
  rect(c,'#fff2bca6',w*.34,-.7,w*.31,1.45)
  c.restore()
}

export function mug(c,x,y,s=1,col=paper) {
  turn(c,x,y,0,s)
  cut(c,col,'M2 -5 Q7 -6 6 -3 Q5 -1 3 -1',1)
  plane(c,col,-4,-6,4,-6,3,0,-3,0)
  rect(c,'#4e244e66',-3,-5,1.4,4)
  oval(c,plum,0,-6,3.6,.8)
  c.restore()
}

export function bottle(c,x,y,h,w,col) {
  rect(c,ink,x-w*.3,y-h,w*.6,h*.13)
  rect(c,col,x-w*.2,y-h*.9,w*.4,h*.28)
  rect(c,col,x-w*.5,y-h*.7,w,h*.7)
  rect(c,'#fff6d8c4',x-w*.45,y-h*.48,w*.89,h*.24)
  rect(c,'#fff3cf8f',x+w*.15,y-h*.68,w*.16,h*.5)
  rect(c,'#11163455',x-w*.39,y-h*.7,w*.23,h*.7)
}

export function bottles(c,r,x,y,w,count=13) {
  for(let j=0;j<count;j++) bottle(c,x+(j+.45)*w/count,y,7+r()*9,w/count*.76,
    [pine,'#673046','#3b2943','#824133','#36576c'][Math.floor(r()*5)])
  rect(c,ink,x-1,y,w+2,2.7)
  rect(c,'#ffdfb5',x-1,y,w*.6,.65)
}

export function counterLight(c,x,y,s=1) {
  turn(c,x,y,0,s)
  rect(c,'#332539',-1,-22,2,22)
  oval(c,ink,0,-.5,6,1.3)
  glow(c,0,-18,23,'#ffbd64bd')
  plane(c,fade(c,-10,-18,13,-29,paper,'#ffbf63','#d45e41'),-11,-18,-7,-30,6,-30,10,-18)
  rect(c,pearl,-10.5,-18,20,.8)
  c.restore()
}

export function plant(c,r,x,y,s=1,jug='#ad593c',flower=false) {
  turn(c,x,y,0,s)
  for(let j=0;j<12;j++) {
    const lean=r()*28-14, reach=10+r()*19
    const col=[pine,'#57714f','#395556','#a59648','#7f9663','#2b3839'][j%6]
    leaf(c,col,0,-5,2+r()*4,reach,lean)
    if (flower && j%2) {
      oval(c,j%3 ? rose : paper,lean,-5-reach,2.7,2.4)
      oval(c,gold,lean,-6-reach,1.2)
    }
  }
  plane(c,jug,-9,-10,8,-10,6,0,-7,0)
  rect(c,ink,-9,-10,18,1.7)
  plane(c,'#ffdfbd61',-6,-8,-1,-8,-2,0,-5,0)
  c.restore()
}

export function reflection(c,r,i,w=160,h=140) {
  const tint=['#6682ba','#ab678e','#9e9ad8','#6b9abf','#be6d6c'][i%5]
  c.save()
  c.scale(w/160,h/140)
  rect(c,fade(c,0,0,0,140,'#392644a0',tint+'27','#2a1b4641'),0,0,160,140)
  const left=r()*58-27
  const top=11+r()*25
  c.globalAlpha=.13
  plane(c,'#302952',left,top,left+75,top-10,left+75,97,left,105)
  for(let j=0;j<5;j++) {
    const x=left+5+j*14
    for(let k=0;k<4;k++) {
      const y=top+5-j*1.7+15*k
      if(r()>.35) rect(c,r()<.16 ? paper : tint,x,y,6,9)
    }
  }
  c.globalAlpha=1
  const glint=27+r()*129
  plane(c,'#f7d8e315',glint,-1,glint+38,-1,glint-53,141,glint-68,141)
  plane(c,'#f7d8e423',glint+40,-1,glint+42,-1,glint-48,141,glint-52,141)
  rect(c,fade(c,0,0,0,140,'#18163191','#9680ac00','#1832530b','#14132d61'),0,0,160,140)
  rect(c,fade(c,0,0,160,0,'#18173291','#241c3600','#23193200','#34203958'),0,0,160,140)
  const bank=i%2===0 ? 0 : 148
  for(let j=0;j<5;j++) rect(c,'#efbea12a',bank+r()*13,r()*114,.5+r(),8+r()*17)
  const hx=r()*90+24,hy=35+r()*61
  for(let j=0;j<3;j++) stroke(c,'#ffe9c630',.55,hx+j*2,hy,hx+j*2+7-r()*4,hy-5+r()*3)
  c.restore()
}
