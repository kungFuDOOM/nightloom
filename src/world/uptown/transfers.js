import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// Screen prints, hardware, salt stains and weathered paving share one
// plate. Leave clear gutters around every cut, even the full-bleed ones.
const legends={
  docks:['WOOL BALES','ICE HOUSE','VARNISH','NIGHT SHIFT','BAY FIVE','WEIGH IN','MILL GOODS','TWINE'],
  park:['ROSE CLUB','SEED SWAP','DAYLILIES','FERN ROOM','HERB CART','CUT STEMS','BLOOM','SAGE','WILDFLOWER'],
  opera:['STAGE LEFT','CALL 8PM','SCENERY','LATE SET','CHORUS','PROPS','RED ROOM','STRINGS','STAGE DOOR'],
  parade:['TOWELS','NIGHT WASH','HOT PRESS','SOAP WORKS','BLUE LINEN','ROOM KEYS','ICE ONLY','FOOTLIGHT','DRY CLEAN'],
  exchange:['AIR MAIL','LAST POST','PARCELS','SAME DAY','COURIERS','DISPATCH','EXPRESS']
}

export function transfers() {
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=1024
  const c=sheet.getContext('2d'), r=rng(349192)
  const uv={}
  function tile(key,x,y,w,h,draw) {
    // Reserve the last 160 pixels for short lines of lettering.
    if(y<1024){y*=27/32;h*=27/32}
    else y-=160
    c.save()
    c.translate(x+4,y+4)
    c.scale((w-8)/256,(h-8)/192)
    c.beginPath(); c.rect(0,0,256,192); c.clip()
    draw()
    c.restore()
    const left=(x+4.5)/1024,right=(x+w-4.5)/1024
    const base=1-(y+h-4.5)/1024,top=1-(y+4.5)/1024
    uv[key]=[[left,base],[right,base],[right,top],[left,top]]
  }
  function rect(col,x,y,w,h) {
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  function path(col,d,w=0) {
    const p=new Path2D(d)
    if(w) {c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
    else {c.fillStyle=col;c.fill(p)}
  }
  function oval(col,x,y,rx,ry=rx,turn=0) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,turn,0,2*Math.PI)
    c.fillStyle=col
    c.fill()
  }
  function pose(x,y,a,draw) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    draw()
    c.restore()
  }
  function erode(count,w,h) {
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<count;i++)rect('#fff',r()*256,r()*192,r()*w+.3,r()*h+.5)
    c.globalCompositeOperation='source-over'
  }
  const dark='#292439',coal='#1d192a',amber='#ffc175',red='#e75e46',mint='#90d5b6',pink='#ef86a9',white='#ffe9bf'
  const ink=(x,y,s,col)=>pose(x,y,0,()=>{
    c.scale(s,s)
    path(col,'M0 -17 L3 -3 14 0 3 2 0 14 -3 2 -15 0 -3 -3Z')
  })
  // Five old wall paintings. Keep the colours separable from a long
  // angle. The bare parts take the actual local tint of the brick.
  const paintings={
    docks() {
      oval(red,120,87,76)
      path(mint,'M9 101 Q44 30 144 89 Q165 98 184 77 Q203 59 202 38 Q215 39 217 56 L246 44 Q232 73 218 71 Q184 164 62 134 Q22 130 9 101')
      path(dark,'M9 101 Q56 48 147 96 Q158 102 187 89 Q148 143 9 101')
      oval(white,59,89,6); oval(coal,57,88,3)
      path(white,'M100 63 Q96 10 66 42 Q98 33 100 63 M100 63 Q104 4 139 25 Q106 21 100 63')
      for(let j=0;j<3;j++)pose(12+j*13,137+j*12,0,()=>{
        path(j%2?white:mint,'M0 0 Q25 13 52 0 Q76 13 102 0 Q125 13 150 0 Q175 13 198 0',6)
      })
    },
    opera() {
      path(pink,'M167 9 A84 84 0 1 0 180 170 Q46 125 167 9')
      path(amber,'M133 22 C42 65 100 180 175 169 Q79 175 65 102 Q56 42 133 22')
      path(white,'M144 47 L222 23 V95 H215 V48 L151 64 V128 H144Z')
      oval(white,132,128,21,13,-.44);oval(white,203,95,21,13,-.44)
      for(const [x,y,s] of [[28,68,.8],[60,21,.6],[164,83,.5],[207,150,1.35],[43,147,1.3],[165,17,.55]])ink(x,y,s,amber)
    },
    park() {
      for(const [x,y] of [[38,98],[99,48],[151,117],[206,71]]) {
        path(mint,'M'+x+' '+y+'Q'+(x-12)+' 135 '+(x+7)+' 191',4)
        oval(mint,x+18,y+49,25,8,-.56)
        oval('#539d85',x-17,y+34,19,7,.56)
        for(let i=0;i<6;i++)pose(x,y,i*1.047,()=>oval(x===99?amber:x===38?pink:red,18,0,21,12))
        oval(dark,x,y,13);oval(white,x-4,y-4,4)
      }
    },
    parade() {
      for(const [x,y,size] of [[182,62,50],[66,105,62],[202,138,22],[125,28,17],[39,25,10]]) {
        oval(mint,x,y,size)
        oval('#45647d',x+1,y-2,size-5)
        oval(white,x-size*.59,y-size*.47,size*.23,size*.11,-.67)
      }
      path(white,'M62 74 Q104 74 127 44 L183 71 189 104 136 151 94 147 38 113Z')
      path(red,'M64 77 Q122 121 179 74 L186 91 Q114 136 46 105Z M59 121 Q113 158 180 105 L137 151 94 147Z')
      ink(93,42,1.17,amber);ink(191,116,.86,amber)
    },
    exchange() {
      for(let j=0;j<3;j++)rect(j===1?white:red,12,94+j*19,121-j*21,9)
      path(amber,'M28 73 L238 21 155 170 125 108 84 141 93 91Z')
      path(red,'M94 90 L232 26 125 108 84 141Z')
      path(white,'M126 108 L238 21 155 170Z')
      path(mint,'M84 141 L124 109 130 124Z')
    }
  }
  let i=0
  function patch(name,fn) {
    tile(name,i%4*256,Math.floor(i/4)*192,256,192,fn)
    i++
  }
  for(const [key,paint] of Object.entries(paintings))patch(key,()=>{
    paint()
    erode(1460,3.8,2.6)
    erode(37,32,3)
  })
  patch('gate',()=>{
    rect('#7f838c',0,0,256,192)
    for(let j=0;j<192;j+=8) {
      rect('#35384a',0,j,256,2.6)
      rect('#b1afb0',0,j+3,256,1.3)
    }
    for(let i=0;i<95;i++)rect('#2623302b',256*r(),0,r()*4,r()**3*192)
    for(let j=0;j<9;j++)path(j%2?dark:amber,'M'+j*32+' 169 l-12 20 h-16 l12 -20Z')
    for(const x of [0,244]){
      rect(coal,x,0,12,192);rect('#ada49c',x+4,0,4,192)
    }
    rect(coal,0,186,256,6)
    rect(coal,111,139,34,8);rect(white,113,138,30,3)
  })
  patch('meter',()=>{
    rect('#656778',0,0,256,192)
    for(const x of [9,89,169]) {
      rect(coal,x,15,75,165)
      rect('#a49d96',x,13,72,162)
      rect('#737780',x,17,69,156)
      oval(dark,x+34,61,31)
      oval('#424758',x+34,59,27)
      oval('#d1c8ac',x+34,56,21)
      rect(coal,x+25,50,19,8)
      for(let j=0;j<5;j++)rect(dark,x+14,131+6*j,41,3)
      rect(x===9?red:amber,x+11,99,46,18)
      rect(dark,x+16,104,28,4);rect(dark,x+23,110,24,2)
    }
  })
  patch('workshop',()=>{
    rect(dark,0,0,256,192)
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      rect(['#ffc28a','#c88069','#f8ae74','#edb183'][r()*4|0],6+50*j,5+k*62,45,57)
    }
    for(let j=-12;j<15;j++)for(const sign of [-1,1])path('#25152779','M'+j*25+' 0 l'+sign*119+' 192',1.2)
    for(const x of [23,51,129,143,151,212,221,227])rect('#412537bd',x,95+r()*78,7+12*r(),99)
    rect(coal,0,183,256,9)
    rect(dark,0,20,256,4)
  })
  patch('hose',()=>{
    rect('#776155',67,22,122,126)
    rect(amber,72,24,112,6)
    oval(coal,132,94,84,78)
    for(let j=0;j<5;j++) {
      oval(j===3?red:'#ab4a3c',126,87,78-j*10,74-j*10)
      oval(amber,126,84,76-j*10,71-j*10)
      oval(dark,126,87,75-j*10,71-j*10)
    }
    oval('#d26449',126,86,21);oval(amber,126,86,9)
    path(red,'M47 87 Q48 149 32 171',9)
    path(amber,'M39 155 L27 181',13)
  })
  patch('bills',()=>{
    for(let j=0;j<18;j++)pose(r()*214+15,r()*145+21,(r()-.5)*.49,()=>{
      const col=[red,mint,white,pink,amber][j%5]
      rect(dark,-1,-1,55,74)
      rect(col,0,0,52,70)
      if(j%2) {
        oval(dark,26,28,20)
        ink(26,28,1.21,col)
      }else{
        path(dark,'M6 46 L16 8 31 33 45 16 43 46Z')
        oval(dark,32,14,6)
      }
      rect(dark,5,51,40,7);rect(dark,7,60,26,3)
    })
    erode(450,2,3)
  })
  patch('pots',()=>{
    for(let j=0;j<6;j++){
      const x=21+42*j,h=41+70*r()
      for(let k=0;k<18;k++){
        const y=136-h*r()
        path('#45614c','M'+x+' 155 L'+(x+14-k*2)+' '+y,2.1)
        oval(['#498466','#9fc46b','#43735f',mint][k%4],x+14-k*2,y,6,16,r()-.5)
        if(k%3===2)oval(j%2?red:pink,x+16-k*2,y-6,6)
      }
      path(j%2?red:'#cc6542','M'+(x-19)+' 143 h38 l-6 45 h-26Z')
      rect(amber,x-21,143,42,6);rect(dark,x-18,149,36,4)
    }
  })
  patch('lockers',()=>{
    rect(coal,0,0,256,192)
    for(let j=0;j<3;j++)for(let k=0;k<5;k++) {
      const x=6+k*49,y=5+j*61
      rect('#a69c95',x,y,46,58)
      rect(['#548886','#8b8480','#546879','#bb664c'][r()*4|0],x+1,y+2,45,56)
      rect(coal,x+5,y+9,34,5)
      rect(white,x+6,y+29,19,10)
      rect(dark,x+8,y+33,13,2)
      oval(coal,x+35,y+34,4)
    }
  })

  // At a walking angle the joint lines and drag marks survive long after
  // the individual specks go subpixel. A few cuts break each painted bar.
  const tar='#302d3d',concrete='#68636b',scar='#b59077'
  for(let j=0;j<4;j++)tile('run'+j,j*256,576,256,128,()=>{
    for(let k=0;k<94;k++) {
      const x=k*3-10,h=72*r()**2
      rect(k%4?tar:'#403746',x,h,7,192)
    }
    rect('#534a56',0,151,256,12)
    for(let k=0;k<32;k++)rect(k%4?dark:concrete,r()*256,r()*139,1+r()*8,14*r())
    if(j%2) {
      rect(j===1?scar:concrete,0,94,256,12)
      for(let k=0;k<3;k++)rect(tar,k*98+35,90,16,27)
    }
    if(j===2){
      rect(concrete,0,73,256,47)
      for(let k=0;k<15;k++)rect(coal,k*18,73,2,47)
      rect('#908183',0,73,256,4)
    }
    erode(620,2.8,9.3)
  })
  tile('drain',0,704,256,128,()=>{
    path(tar,'M17 28 L227 20 246 141 179 153 32 159 6 93Z')
    rect(concrete,36,28,184,118)
    rect(coal,39,35,178,106)
    for(let j=0;j<16;j++){
      const x=45+j*11
      rect(concrete,x,33,6,108)
      rect('#a09891',x+4,38,1,103)
    }
    rect('#928783',39,83,177,5)
    for(let j=0;j<72;j++)oval(tar,r()*256,r()*185,r()*3.7,r()*5)
  })
  tile('rain',256,704,256,128,()=>{
    for(let j=0;j<26;j++){
      const x=r()*197+32,y=97+83*(r()-.5)
      pose(x,y,r()*.16,()=>path(j%2?'#404e54':'#3e384e','M-24 -3 l17 -18 28 3 16 10 -13 8 15 9 -48 10 -21 -4Z'))
      rect('#7196a9',x-8,y-14,10*r(),2.2)
    }
    for(let j=0;j<48;j++){
      rect(j%3?'#8195ab':scar,r()*218+19,r()*98+46,3+19*r(),r()*2.6)
    }
    erode(462,7,3)
  })
  tile('hatch',512,704,256,128,()=>{
    rect(dark,8,9,240,174)
    for(let i=0;i<2;i++){
      const x=11+i*118
      rect('#837574',x,11,115,170)
      rect('#45424d',x+3,15,110,165)
      for(let j=0;j<8;j++)for(let k=0;k<13;k++)
        path('#666376','M'+(x+8+13*j)+' '+(k*12+24)+' l7 -6',2.2)
      rect(coal,x+97-i*95,63,14,42)
      rect('#a18e79',x+102-i*95,68,4,32)
    }
    for(const x of [4,237])for(const y of [37,134])rect('#836153',x,y,16,14)
  })
  tile('patch',768,704,256,128,()=>{
    path('#37313c','M39 25 L226 24 230 113 175 116 173 166 37 164Z')
    rect('#54505e',42,32,181,74)
    rect('#54505e',42,95,124,64)
    rect('#837974',42,32,181,3)
    for(let j=0;j<5;j++) {
      const x=j*57+r()*29,y=r()*156
      path(tar,'M'+x+' '+y+'l29 23 23 2 22 -9 15 6 17 -14 47 7',3)
    }
    erode(177,8,3)
  })
  tile('damp',0,832,256,96,()=>{
    for(let j=0;j<125;j++){
      const x=256*r(),h=152*r()**2
      rect(j%5?'#564352':'#744f47',x,0,5*r(),h)
    }
    rect('#483842',0,0,256,8)
    erode(700,4,9)
  })
  tile('bay',256,832,256,96,()=>{
    rect(amber,4,14,248,10)
    for(let x=6;x<216;x+=33)path('#cea36a','M'+x+' 22 l22 135',11)
    rect(amber,29,152,217,11)
    erode(823,6.4,9.7)
  })
  tile('papers',512,832,256,96,()=>{
    for(let j=0;j<16;j++)pose(33+r()*178,49+r()*98,(r()-.5)*1.61,()=>{
      if(j%3===0) {
        rect(tar,0,0,27,52);rect(j%2?white:'#b1aaa3',2,-5,26,53)
        rect(dark,4,1,20,10);rect(concrete,5,18,9,18)
      } else rect(j%2?'#c09475':tar,0,0,12*r(),21*r())
    })
  })
  tile('leaves',768,832,256,96,()=>{
    for(let j=0;j<44;j++)pose(13+r()*222,28+r()*144,(r()-.5)*3,()=>{
      path(dark,'M-5 0 L1 -9 7 0 0 11Z')
      path([amber,'#ad763a','#927d61',red][j%4],'M-5 -3 L0 -14 6 -3 0 7Z')
    })
  })
  tile('grille',0,928,256,96,()=>{
    for(let j=0;j<5;j++){
      const y=j*38.4
      rect('#372d43',0,y+30,256,8)
      rect('#ab8674',0,y+2,256,4)
      for(let k=0;k<23;k++)rect('#292638',k*11,y+3,1.3,28)
    }
    for(const x of [2,83,169,250]){
      rect('#332d3a',x-3,0,6,192)
      rect('#8b7f74',x+2,0,2,192)
    }
  })
  tile('tracks',256,928,256,96,()=>{
    for(const y of [25,164]){
      for(let j=0;j<5;j++)rect(j===3?concrete:tar,4,y+j*2,247,1.7)
      for(let j=0;j<71;j++)path(dark,'M'+(6+j*3.4)+' '+(y-1)+'l1.8 6 -1.8 6',.9)
    }
    erode(1348,5,6)
  })
  tile('wire',512,928,512,96,()=>{
    for(const [y,h,w] of [[6,272,7],[17,155,11],[16,95,3],[14,197,4],[17,213,3]]) {
      path(coal,'M0 '+y+'Q124 '+h+' 256 '+y,w)
    }
  })
  // The worn edges of the gullies face out into the lane.
  for(let j=0;j<4;j++)uv['run'+j].reverse()
  // Stencils from the old occupants. Each yard gets its own name.
  let serial=0
  for(const [district,list] of Object.entries(legends)){
    list.forEach((word,j)=>{
      tile(district+j,112*(serial%9),1024+32*Math.floor(serial/9),112,32,()=>{
        const ink=[white,amber,mint,pink][j%4]
        c.font=(district==='opera'?'bold 100px serif':'900 100px sans-serif')
        c.textAlign='center'
        c.textBaseline='middle'
        c.save()
        c.translate(128,100)
        c.scale(228/c.measureText(word).width,1.83)
        c.fillStyle=dark;c.fillText(word,1,3)
        c.fillStyle=ink;c.fillText(word,0,0)
        c.restore()
        if(j%2)rect(ink,12,180,232,8)
        erode(163,3,7)
      })
      serial++
    })
  }
  rect('#fff',976,992,32,32)
  const map=new CanvasTexture(sheet)
  map.name='Service doors and alleys'
  return {map,uv}
}
