// Compact signboards, leaded glass, glazed tile and the rows of factory lights.
const ink='#22233b', gold='#efb35e', linen='#ffe1a5'

function enamel({rect,line,poly,text},i){
  const [base,paint,edge,title]=[
    ['#be4730',linen,'#793537','TRANSFER'],
    ['#ebcc98','#923b2f','#395662','SUPPLY CO.'],
    ['#dd8c33','#2d3140','#a0503a','TOOL & DIE'],
    ['#29586b','#d2f1d8','#68a691','ICE  &  COAL']
  ][i]
  rect(base,0,0,500,88)
  rect(edge,0,0,500,6)
  rect(edge,0,82,500,6)
  for(const y of [9,76])rect(paint,12,y,476,2)
  if(i===0){
    for(const x of [10,28,46,410,428,446]){
      poly(paint,x,20,x+12,20,x+34,44,x+12,68,x,68,x+21,44)
    }
    text(edge,title,252,48,309,44,'italic 900',4)
    text(paint,title,250,44,309,44,'italic 900',3)
  }else if(i===1){
    for(const x of [42,458]){
      poly(edge,x-21,44,x,21,x+21,44,x,67)
      poly(base,x-9,44,x,34,x+9,44,x,54)
    }
    text(paint,title,250,45,342,46,'bold serif',1)
  }else if(i===2){
    text(paint,title,250,44,344,44,'900',6)
    for(const x of [0,434])for(let j=0;j<3;j++){
      const u=x+17+j*15
      poly(edge,u-14,69,u-4,69,u+15,19,u+5,19)
    }
  }else{
    for(const x of [40,460])for(let n=0;n<6;n++){
      const a=n*Math.PI/3
      line(paint,4,x,44,x+Math.cos(a)*24,44+Math.sin(a)*24)
      poly(paint,x+Math.cos(a)*19,44+Math.sin(a)*19,x+Math.cos(a+.62)*12,44+Math.sin(a+.62)*12,x+Math.cos(a-.62)*12,44+Math.sin(a-.62)*12)
    }
    text(paint,title,250,45,338,44,'bold serif')
  }
}

// Sunburst motifs in lead came. The upper row catches a narrow strip of sky.
function fanlight({rect,disc,fade,poly,line}){
  rect('#5d4645',0,0,500,88)
  for(let j=0;j<5;j++){
    const x=j*100
    rect(fade(x,7,x,84,'#803c39',gold,'#c14a30'),x+2,5,96,78)
    poly(ink,x+2,6,x+98,6,x+82,23,x+60,12,x+50,23,x+40,12,x+18,23)
    poly('#5a9891',x+3,8,x+28,8,x+10,37)
    poly('#5a9891',x+97,8,x+72,8,x+90,37)
    for(let k=0;k<7;k++){
      const a=k*Math.PI/6
      line(ink,2,x+50,80,x+50+Math.cos(a)*48,80-Math.sin(a)*66)
    }
    poly(ink,x+2,78,x+50,22,x+98,78,x+82,78,x+50,41,x+18,78)
    poly('#9ad4ac',x+13,74,x+50,28,x+87,74,x+50,38)
    disc(ink,x+50,68,17,18)
    disc(linen,x+50,68,12)
    line('#f19341',3,x+4,6,x+4,83,x+98,83)
  }
}

function faience({rect,disc,poly,line,random}){
  rect('#88917c',0,0,500,88)
  for(let j=0;j<8;j++){
    const x=31.25+j*62.5
    const fill=random()>.5?'#36616b':'#2a5157'
    rect(fill,x-30,2,60,84)
    rect('#68ae9a',x-29,3,57,4)
    line(ink,3,x-30,85,x+30,85,x+30,6)
    poly(ink,x-30,42,x,7,x+30,42,x,82)
    poly('#5cb79a',x-25,42,x,11,x+25,42,x,76)
    poly('#1c4951',x-21,42,x,17,x+21,42,x,71)
    for(let n=-1;n<=1;n++){
      disc(n===0?linen:gold,x+9*n,43+4*Math.abs(n),4,11,-n*.55)
    }
    line('#fdffe757',3,x-21,41,x,17,x+13,32)
  }
}

export function frieze(t,i){
  const {rect,disc,poly,random,fade}=t
  if(i<4)enamel(t,i)
  else if(i===4)fanlight(t)
  else if(i===5)faience(t)
  else if(i===6){
    rect('#24303a',0,0,500,88)
    for(let x=-31;x<510;x+=62.5){
      poly(gold,x,85,x+32,85,x+63,3,x+31,3)
      disc('#87514b',x+34,10,3)
    }
  }else{
    rect(ink,0,0,500,88)
    for(let x=3;x<493;x+=50){
      const col=random()<.21?'#9fc0b7':random()<.5?'#376580':'#e6a258'
      rect(fade(x,10,x+51,90,'#654849',col,col),x,5,46,78)
      poly('#b2e3ec46',x,10,x+46,7,x+9,59,x,57)
      rect('#d9bc9e',x,9,1,72)
    }
    rect(ink,0,33,500,4)
    rect('#b5a68a',0,80,500,3)
  }
  for(let j=0;j<132;j++){
    const x=500*random(), y=88*random()
    rect(j%4?'#eac48b36':'#13093943',x,y,13*random(),2*random()+.8)
  }
  rect(fade(0,0,0,88,'#15172a66','#15172a00','#f4d8ab13','#291c312a'),0,0,500,88)
}
