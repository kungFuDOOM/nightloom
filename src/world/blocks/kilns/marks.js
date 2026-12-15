import {CanvasTexture} from 'three'
import {rng} from '../../batch.js'

// Painted right on the brick, including breaks where mortar shows through.
export function marks(low=false) {
  const canvas=document.createElement('canvas')
  const scale=low?.5:1
  canvas.width=1024*scale
  canvas.height=1536*scale
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  const random=rng(57182), uv={}
  function slot(id,x,y,w,h,draw) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw()
    c.restore()
    const l=(x+1)/1024,r=(x+w-1)/1024,t=1-(y+1)/1536,b=1-(y+h-1)/1536
    uv[id]=[[l,b],[r,b],[r,t],[l,t]]
  }
  function rect(color,...xy) { c.fillStyle=color; c.fillRect(...xy) }
  function shape(color,d) { c.fillStyle=color; c.fill(new Path2D(d)) }
  function text(color,s,x,y,w,h,font='bold 96px sans-serif') {
    c.save()
    c.font=font
    c.translate(x,y+h)
    const m=c.measureText(s)
    c.scale(w/m.width,h/m.actualBoundingBoxAscent)
    c.fillStyle=color
    c.fillText(s,0,0)
    c.restore()
  }
  const shell='#efcba5', rose='#b9746d', plum='#594154', jade='#556777'
  slot('power',12,12,576,628,()=>{
    rect(rose,0,0,576,628)
    rect(plum,6,8,565,610)
    rect('#975959',12,13,550,599)
    rect(shell,18,19,538,9)
    rect(shell,18,34,538,3)
    rect(shell,18,592,538,10)
    rect(jade,18,430,538,154)
    // A weathervane and a fork of lightning on the old substation seal.
    shape(shell,'M29 155 L102 132 V145 H178 V98 L159 75 L214 98 V145 H376 V94 L428 74 L404 100 V145 H464 L453 123 L544 155 L453 187 L464 165 H107 V181 Z')
    for (const [r,col] of [[109,shell],[102,jade],[92,plum],[85,rose]]) {
      c.fillStyle=col
      c.beginPath()
      c.arc(287,152,r,0,2*Math.PI)
      c.fill()
    }
    shape(plum,'M307 50 L218 174 H277 L245 253 L362 119 H308 L349 50 Z')
    shape(shell,'M293 50 L210 163 H271 L245 240 L349 129 H288 L342 50 Z')
    text(plum,'VANE',34,286,532,135)
    text(shell,'VANE',27,277,523,135)
    text(shell,'P O W E R',31,450,508,82)
    text(shell,'B R O O K L Y N    •    N. Y.',87,547,404,25)
    c.globalCompositeOperation='destination-out'
    for (let y=1;y<628;y+=7) {
      rect('#0003',0,y,576,.95)
      for(let x=0;x<576;x+=17) {
        const a=x+random()*8
        rect(random()<.08?'#0008':'#0002',a,y,12,2+random()*4)
        if(random()<.16)rect('#000',a,y+random()*5,1+random()*8,2)
      }
    }
    for (let i=0;i<210;i++) {
      const x=random()*576,y=random()*628
      rect('#0006',x,y,random()*3,random()*75)
      for(let j=0;j<11;j++)rect('#000b',x+random()*22,y+random()*32,random()*12,random()*4)
    }
  })
  slot('station',16,660,568,72,()=>text('#d6b89c','G E N E R A T I N G    S T A T I O N',5,4,556,63))
  slot('hotel',16,756,566,103,()=>{
    text('#f9bf81','A D E L I A',10,7,542,90,'96px serif')
    text('#fff5cf','A D E L I A',13,4,542,90,'96px serif')
  })
  slot('staff',18,884,302,88,()=>{
    rect('#cda876',1,2,300,84)
    rect('#784355',5,7,291,74)
    text('#ffe4cd','EMPLOYEES',14,13,270,31)
    text('#ffe4cd','O  N  L  Y',67,52,172,20)
  })
  slot('office',343,881,234,76,()=>{
    rect(jade,1,1,232,74)
    text(shell,'O F F I C E',7,12,219,51)
  })
  for (let i=0;i<4;i++)
    slot('bay'+i,614+202*(i%2),714+151*(i>>1),184,128,()=>{
      text('#efc99c','0'+(i+1),7,6,167,115)
      for(let y=0;y<126;y+=11)rect('#4930473f',0,y,180,2)
    })
  slot('blade',612,12,135,676,()=>{
    for (const [i,s] of [...'HOTEL'].entries()) {
      text('#ec613b',s,14,16+i*133,112,112)
      text('#ffb18a',s,10,12+i*133,112,112)
      text('#ffe4ba',s,10,12+i*133,108,109)
    }
  })
  // Serrated palmette carved into the stone at the lantern and portal.
  slot('fan',777,12,217,288,()=>{
    rect(plum,1,1,215,286)
    for (const i of [-1,1]) {
      c.save()
      c.translate(109,0)
      c.scale(i,1)
      shape(jade,'M0 285 V54 L26 85 V114 L61 90 V138 L95 113 V223 L68 196 L33 172 Z')
      shape(shell,'M0 286 L5 174 L35 103 L20 85 L0 126 Z M10 286 L46 106 L80 80 L65 130 L59 119 Z M16 286 L89 138 L110 122 V179 L88 169 Z M19 286 L83 199 L108 207 V221 L83 217 Z M0 104 L14 77 L0 18 Z')
      c.restore()
    }
    rect(shell,28,271,161,10)
  })
  slot('cafe',768,326,240,149,()=>{
    text('#ffe1b1','C A F É',4,14,232,103,'italic 96px serif')
    rect('#ef8666',5,130,225,6)
  })
  // Amber lobby light behind etched glass. One unbroken room spans the doors.
  slot('lobby',765,493,250,201,()=>{
    const room=c.createLinearGradient(0,0,0,201)
    for(const [s,col] of [[0,'#7a405b'],[.25,'#ec956e'],[.61,'#ffc582'],[.91,'#9f5164'],[1,'#713d59']])
      room.addColorStop(s,col)
    rect(room,0,0,250,201)
    for(let x=20;x<250;x+=42) {
      rect('#7d38587f',x,0,4,172)
      rect('#fcc29577',x,15,1.5,157)
      rect('#68365266',x+4,0,32,30)
    }
    rect('#70294e83',0,3,250,13)
    for(let x=41;x<250;x+=83) {
      rect('#5d2b47',x,0,1,49)
      rect('#9c4952',x-7,43,15,5)
      rect('#ffdf99',x-11,48,23,11)
      rect('#fff1b9',x-7,59,15,7)
      rect('#fff1b9',x-3,66,7,5)
    }
    rect('#723853',58,131,131,47)
    rect('#421f40',56,129,135,5)
    rect('#ffb077',59,134,125,2)
    rect('#a46161',96,119,12,11)
    rect('#ffda98',150,109,3,20)
    shape('#ffecb0','M142 111 L144 97 H159 L161 111Z')
    for(const x of [16,199]){
      c.save()
      c.translate(x,141)
      shape('#51314e','M13 42 L9 3 H21 L16 44 Z M15 0 Q-8 -67 -12 -21 Q4 -30 15 0 M16 1 Q20 -51 44 -49 Q23 -29 16 1 M16 1 Q8 -74 18 -63 Q20 -56 16 1 M15 1 Q-5 -38 -13 -5 Q0 -17 15 1 M15 1 Q41 -36 44 -8 Q31 -20 15 1')
      c.restore()
    }
    shape('#ffd3983f','M-5 133 L52 0 H84 L5 182 H-5 Z M109 201 L214 0 H223 L117 201 Z M130 201 L240 0 H250 L250 74 L190 201Z')
    rect('#fff0bda6',0,85,250,2)
    rect('#fff0bda6',0,117,250,2)
    for(let x=25;x<250;x+=50) {
      c.save()
      c.translate(x,100)
      shape('#ffedbbc7','M-7 0 L0 -17 L7 0 L0 18Z')
      text('#a46062','A',-4,-5,8,11,'96px serif')
      c.restore()
    }
  })
  slot('pica',12,1037,588,224,()=>{
    // Sign painter's pattern. The stroke has a copper channel, cherry enamel
    // and milk glass, and is silhouette cut so the sky can show through.
    const line=new Path2D(
      'M36 92 C7 32 185 -2 204 47 C221 91 126 134 84 122 M130 56 L55 199 '+
      'M106 161 Q186 151 225 103 L190 156 Q177 184 267 129 M244 68 L251 57 '+
      'M332 120 C370 57 260 111 266 153 Q285 190 400 117 '+
      'M470 120 C458 62 343 139 385 161 Q407 174 493 95 L460 145 Q444 181 558 111 '+
      'M137 201 C245 179 394 196 530 167')
    c.lineCap='round'
    c.lineJoin='round'
    for(const [offset,w,col] of [[5,35,'#412f47'],[2,30,'#ae4745'],[0,24,'#d75940'],[0,14,'#ff9971'],[-2,7,'#ffefbf']]) {
      c.save()
      c.translate(offset,offset)
      c.strokeStyle=col
      c.lineWidth=w
      c.stroke(line)
      c.restore()
    }
  })
  slot('shutter',621,1039,185,216,()=>{
    const steel=c.createLinearGradient(0,0,0,216)
    for(const [s,ink] of [[0,'#3e3148'],[.21,'#918598'],[.8,'#786f87'],[1,'#56415a']])
      steel.addColorStop(s,ink)
    rect(steel,0,0,185,216)
    for(let i=0;i<18;i++){
      rect('#34213c87',0,12*i,185,2)
      rect('#b2c7c953',0,12*i+3,185,1)
    }
    for(let i=0;i<320;i++) {
      const x=random()*185,y=random()*216
      rect(i%2?'#4930464d':'#eeb89642',x,y,1+random()*12,.5+random()*1.5)
      if(i%4===0)rect('#76404e42',x,y,random()*2,random()*21)
    }
  })
  slot('rail',831,1040,179,207,()=>{
    for(let x=0;x<180;x+=18)rect('#292c42',x,9,6,192)
    rect('#46354b',0,0,179,14)
    rect('#ad8866',0,3,179,4)
    rect('#252741',0,27,179,7)
    rect('#22223d',0,183,179,24)
    rect('#7f847d',0,183,179,3)
    for(let x=12;x<180;x+=36)rect('#484760',x,94,18,17)
  })
  slot('print',648,1288,356,78,()=>{
    text('#ffe1ab','P I C A   •   P R I N T   S H O P',8,10,338,44)
    rect('#bb8268',9,63,338,6)
  })
  slot('slats',648,1384,356,141,()=>{
    rect('#28253e',0,0,356,141)
    for(let y=4;y<140;y+=14) {
      rect('#394b5d',0,y,356,8)
      rect('#667377',0,y,356,3)
      rect('#a78674',random()*300,y,42,1.5)
    }
    rect('#251f32',4,0,8,141)
    rect('#251f32',340,0,7,141)
    rect('#684f5a',183,0,7,141)
  })
  for(let k=0;k<2;k++) slot('shop'+k,11+313*k,1280,297,239,()=>{
    const g=c.createLinearGradient(10,0,0,239)
    for(const [s,col] of [[0,'#462b49'],[.31,k?'#f6ac65':'#ef9674'],[.65,k?'#b67169':'#f2b27c'],[1,'#421e3a']])
      g.addColorStop(s,col)
    rect(g,0,0,297,239)
    for(let i=0;i<3;i++) {
      const y=85+i*32,base=7+143*k
      for(let j=0;j<11;j++){
        const x=j*12+base,h=random()*14+7
        rect(['#914953','#c27863','#452643','#572748','#edb976'][Math.floor(random()*5)],x,y-h,10,h)
        rect('#ffdd9d77',x,y-6,10,3)
      }
      rect('#492440',base-3,y,143,5)
      rect('#ffb974',base,y+4,139,2)
    }
    for(const x of [66+k*32,217]) {
      rect(plum,x,0,3,40)
      shape('#fae29a','M'+(x-17)+' 57 l8 -16 h22 l7 16Z')
      rect('#fff7bc',x-8,57,19,4)
    }
    rect('#5a3446',0,178,297,61)
    rect('#663045',0,175,297,7)
    rect('#fbb578',0,180,297,4)
    if(k) {
      for(let i=0;i<6;i++) {
        const x=15+i*25, y=162-random()*22
        rect('#402344',x,y,17,176-y)
        rect('#402344',x+5,y-13,8,15)
        rect('#ffc690',x+2,y+4,12,9)
      }
    }else{
      rect('#422540',164,106,117,67)
      rect('#c46a58',170,131,103,37)
      for(let i=0;i<2;i++) {
        rect('#f7ab65',184+i*54,126,20,25)
        rect('#482945',181+i*54,126,26,6)
        rect('#ffb885',178+i*54,156,35,9)
      }
    }
    shape('#ffeed431','M41 0 H91 L5 218 H-20Z M122 0 H136 L24 240 H14Z M250 0 H292 L165 240 H127Z')
    for(const x of [0,142,287])rect('#372238',x,0,10,239)
    rect('#312036',0,0,296,8)
    rect('#38243f',0,44,297,7)
  })
  const map=new CanvasTexture(canvas)
  map.anisotropy=low?2:4
  return {map,...uv}
}
