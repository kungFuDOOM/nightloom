import { Box3, CanvasTexture, DoubleSide, DynamicDrawUsage, FrontSide, Frustum, InstancedBufferAttribute, InstancedMesh, Matrix4, Vector3 } from 'three'
import { ranges } from '../ranges.js'
import { Batch, rng } from '../batch.js'
import { grid, treePits, walkY } from './map.js'

// Atlas coordinates in quarter panels. Four adjacent flags make an 8 m pour.
// Keep the kerb in the same image so the pale lip survives grazing views.
function tile(i, width = 1, height = 1, dy = 0) {
  const u = ((i%8)*256+3)/2048, v = 1-(Math.floor(i/8)*256+3+dy)/2048
  const w = (width*256-6)/2048, h = (height*256-6)/2048
  return (s,t) => [u+s*w, v-t*h]
}

export function pavingAtlas(low,crossing) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = low ? 1024 : 2048
  let g = canvas.getContext('2d',{willReadFrequently:true})
  if (low) g.scale(.5,.5)
  const random = rng(60569)
  const pick = array => array[Math.floor(random()*array.length)]
  const rect = (x,y,w,h,c) => {
    g.fillStyle = c
    g.fillRect(x,y,w,h)
  }
  const path = (p,color,width) => {
    g.beginPath()
    g.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1])
    if(width) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    } else {
      g.fillStyle = color
      g.fill()
    }
  }
  const disc = (x,y,r,c) => {
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    g.fillStyle = c
    g.fill()
  }
  function panel(i,w,h,draw,dy=0) {
    g.save()
    g.translate(i%8*256, Math.floor(i/8)*256+dy)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    draw()
    g.restore()
  }

  function fracture(x,y,dx,dy,n) {
    const p=[x,y]
    for(let i=0;i<n;i++) {
      x+=dx+(random()-.5)*17
      y+=dy+(random()-.5)*19
      p.push(x,y)
      if(i===4 && n>6) fracture(x,y,dy*.88,-dx*.48,5)
      if(random()<.2) path([x,y,x+5,y-3,x-1,y+6],'#4a414d9d')
    }
    g.translate(0,2)
    path(p,'#d9bfa87f',2.4)
    g.translate(0,-2)
    path(p,'#514551af',1.5+random()*1.4)
    path(p.slice(0,6),'#423b4da0',3.5)
  }

  function grain(w,h) {
    const ink=['#e6b59617','#ffd6ab17','#69394319','#51475c21','#4b3c5014']
    const density=w*h/256
    // Dry, overlapping strokes break the machined edges of each pour.
    for (let i=0;i<density*.22;i++) {
      const x=random()*w, y=random()*h, s=6+random()**2*94, r=random()*s*.6
      path([x,y,x+s*.34,y-r*.32,x+s,y-r*.1,x+s*.9,y+r*.79,x+s*.2,y+r,x+4,y+r*.5],pick(ink))
    }
    for(let i=0;i<density*1.6;i++){
      const x=random()*w,y=random()*h
      rect(x,y,1+random()**3*7,random()*2+.4, pick(ink))
    }
    for(let i=0;i<density*.055;i++) {
      const x=random()*w,y=random()*h,r=1+random()**3*4
      disc(x,y,r,pick(['#32273d78','#f8e6c35e','#412d3747']))
    }
    // Worn brush marks. Longer streaks sit inside loosely broken patches.
    for(let j=0;j<density*.013;j++){
      const x=random()*w,y=random()*h
      const tint=pick(['#402f452c','#ffdc9f2a','#614b542e'])
      for(let i=0;i<21;i++) {
        const l=x+random()*25, a=y+random()*56
        path([l,a,l+random()*5,a-12-random()*29,l+2+random()*5,a-1],tint)
      }
    }
  }

  // Print the dry-brush grain once. Every pour takes a different crop
  // and orientation, then receives its own cracks and drawn impressions.
  const scale=low?.5:1, paper=document.createElement('canvas')
  paper.width=1280*scale
  paper.height=384*scale
  const atlas=g
  g=paper.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  grain(1280,384)
  g=atlas
  function stone(w,h) {
    const u=Math.floor((54+(1226-w)*random())*scale),v=Math.floor((384-h)*random()*scale)
    const flipX=random()<.5, flipY=random()<.5
    g.save()
    g.translate(flipX?w:0,flipY?h:0)
    g.scale(flipX?-1:1,flipY?-1:1)
    g.drawImage(paper,u,v,w*scale,h*scale,0,0,w,h)
    g.restore()
  }

  function edging(w) {
    rect(0,227,w,29,'#534955')
    rect(0,231,w,25,'#b0a297')
    rect(0,249,w,7,'#e2c4a8')
    for(let x=0;x<w;x+=256) {
      rect(x,231,4,25,'#65505c')
      rect(x+4,231,3,25,'#e7ceb6')
      for(let i=0;i<16;i++){
        const u=x+random()*256
        path([u,227,u+random()*32,228,u+4,230+random()*14],'#66556367')
      }
    }
  }

  function flags(i,w=1024) {
    for(let x=0;x<w;x+=256) {
      rect(x,0,256,256,pick(['#949091','#8c898a','#86878a','#908e8c','#99928a','#8a888b']))
      rect(x+5,5,246,246,'#c8a8871f')
      rect(x+8,7,240,240,'#5a405116')
      rect(x,0,x?2:5,256,'#665460')
      rect(x+(x?2:5),2,2,252,'#dcc4aa')
      rect(x+256,0,x+256===w?-5:-2,256,'#594c57')
      if(random()<.35)fracture(x,random()*88+65,11,random()*20-10,7+Math.floor(random()*10))
    }
    rect(0,0,w,5,'#5c4d58')
    rect(0,5,w,2,'#cdb298')
    if(i<6) {
      const ao=g.createLinearGradient(0,4,0,89)
      ao.addColorStop(0,'#362f43a9')
      ao.addColorStop(.38,'#46374a36')
      ao.addColorStop(1,'#47354a00')
      rect(0,0,w,96,ao)
      rect(0,251,w,5,'#574a57')
    } else edging(w)
    stone(w,256)
    for(let i=0;i<w/69;i++){
      const x=random()*w, y=random()<.6?2:249,r=4+random()*18
      path([x,y,x+r,y-1,x+r*.67,y+(y===2?1:-1)*r*.4],'#4b394b67')
    }
  }

  // Cast-iron tree wells with concentric ribs, expansion joints and leaf litter.
  function grate() {
    rect(0,0,256,256,'#887d7e')
    rect(0,0,256,4,'#695864')
    rect(8,22,240,213,'#443642')
    rect(14,26,228,204,'#292430')
    for(let i=0;i<78;i++){
      const a=i*Math.PI/39
      const c=Math.cos(a),s=Math.sin(a), len=Math.min(108/Math.abs(c),96/Math.abs(s))
      const p=[128+42*c,128+42*s,128+len*c,128+len*s]
      path(p,'#69616a',5)
      path(p,'#403743',3.2)
    }
    for(const r of [43,51,77,94]){
      g.beginPath()
      g.arc(128,128,r,0,Math.PI*2)
      g.strokeStyle='#847571'
      g.lineWidth=4
      g.stroke()
      g.strokeStyle='#4e4450'
      g.lineWidth=2
      g.stroke()
    }
    rect(16,27,224,5,'#776b69')
    rect(18,223,220,4,'#8c7973')
    disc(128,128,41,'#413032')
    disc(128,128,32,'#271c29')
    for(let i=0;i<53;i++){
      const x=6+random()*232, y=17+random()*222
      path([x,y,x+2,y-6,x+6,y-2,x+7,y+2,x+4,y+1],pick(['#944937','#bd7343','#e1974c','#79423a']))
    }
    edging(256)
    stone(256,256)
  }

  function ramp() {
    rect(0,0,256,256,'#978985')
    rect(0,0,256,4,'#76616a')
    rect(2,151,252,88,'#5c4248')
    rect(4,153,248,84,'#b8784e')
    for(let y=159;y<237;y+=10)
      for(let x=11;x<249;x+=9) {
        disc(x,y,3.6,'#754341')
        disc(x-1,y-1.4,2.9,'#f5b261')
      }
    rect(126,153,3,85,'#7b4b44')
    rect(0,248,256,8,'#ccb394')
    for(let i=0;i<98;i++){
      const x=random()*256,y=151+random()*86
      path([x,y,x+random()*14,y-3,x+random()*7,y+2],'#55394058')
    }
    stone(256,256)
  }

  function chalk() {
    flags(0,512)
    g.translate(472,144)
    g.rotate(1.54)
    const line=(p,c) => {
      path(p,c,3.4)
      g.translate(1.1,-1.6)
      path(p,c,1.3)
      g.translate(-1.1,1.6)
    }
    const marks=['#f5e5cce7','#fab9bfc4','#90ded7d9']
    let n=1
    for(let i=0;i<7;i++) {
      const count=i%2?2:1
      for(let j=0;j<count;j++){
        const x=-count*31+j*62, y=i*55
        const ink=marks[(i+j)%3]
        line([x,y,x+60,y+2,x+62,y+55,x+1,y+56,x-1,y-2],ink)
        g.font='29px sans-serif'
        g.textAlign='center'
        g.fillStyle=ink
        g.fillText(String(n++),x+31+random()*4-2,y+40)
      }
    }
    line([-28,384,-24,398,-8,411,12,411,28,400,33,383],marks[0])
    for(let k=0;k<290;k++)rect(-64+random()*128,random()*409,random()*10,3,'#8d7c778f')
  }

  function service() {
    flags(9,256)
    g.translate(103,123)
    g.rotate(-.12)
    for(const [r,c] of [[58,'#594858'],[54,'#242235'],[50,'#867973'],[47,'#3a3441'],[41,'#292636'],[39,'#62545c']])disc(0,0,r,c)
    for(let i=0;i<12;i++){
      g.rotate(Math.PI/6)
      rect(-2,27,4,10,'#382e39')
      rect(-1,27,1,10,'#9f8c7c')
      if(i%3===0)disc(0,44,3,'#201c27')
    }
    path([-22,-14,-12,14,-2,-8,9,14,20,-15],'#332838',6)
    path([-21,-14,-11,14,-1,-8,10,14,21,-15],'#a39078',3)
    for(let i=0;i<60;i++)rect(random()*98-49,random()*92-46,3,2,'#77534c85')
    path([-9,-91,-9,-66,-8,-71,15,-69],'#72d9cf9a',5)
    path([71,12,112,10,103,-1,117,10,100,21],'#5bd3cbad',5)
  }

  function ironwork() {
    // Cutout rail panels span the space between the cast posts.
    for(let x=0;x<768;x+=24) {
      rect(x,0,6,177,'#2d2a40')
      rect(x+4,0,2,177,'#736374')
      rect(x-3,117,12,8,'#484452')
    }
    for(const y of [19,45,157,172]){
      rect(0,y,768,8,'#292838')
      rect(0,y,768,2,'#7e6b71')
    }
    for(let x=0;x<768;x+=192){
      for(let i=1;i<=3;i++){
        const p=[x+3,145,x+96,145-i*23,x+189,145]
        path(p,'#655669',8)
        path(p,'#302b41',5)
      }
      for(let j=0;j<4;j++)disc(x+27+48*j,36,4.8,'#b18661')
    }
  }

  // Two kinds of working sidewalk. The tiny prismatic glass discs above
  // the old basement windows have picked up pinks and violets with age.
  function cellar(glass) {
    rect(0,0,256,256,'#847a7b')
    rect(0,0,256,12,'#493e4c')
    rect(10,10,236,220,'#362c3a')
    rect(14,14,228,212,'#997865')
    for(const x of [16,130]){
      rect(x,16,110,206,'#2c2835')
      rect(x+3,19,104,200,glass?'#574e5a':'#514951')
      if(glass) {
        for(let i=0;i<5;i++)for(let j=0;j<10;j++){
          const px=x+17+19*i,py=33+j*19
          disc(px,py,8.4,'#2a2435')
          disc(px,py-1,6.55,pick(['#876088','#716795','#9889a1','#6c5484','#52878e']))
          disc(px+1,py-1.7,4.6,'#32284175')
          path([px-5,py-1,px-3,py-5,px+3,py-6,px-2,py],'#eedfcfd6')
        }
      } else {
        for(let i=0;i<9;i++)for(let j=0;j<18;j++){
          const px=x+10+i*11, py=26+j*11, d=(i+j)%2?-3:3
          path([px-3,py-d,px+3,py+d],'#242534',3.2)
          path([px-3,py-d-1,px+3,py+d-1],'#867877',1.8)
        }
        for(const y of [30,112,190]){
          const a=x===16?10:228
          rect(a,y,18,11,'#312d39')
          rect(a+4,y+1,10,3,'#ae7f62')
          rect(a+4,y+5,10,3,'#765448')
        }
        const a=x===16?94:139
        rect(a,103,22,32,'#2c2635')
        rect(a+4,108,15,21,'#875d4f')
        rect(a+7,110,10,17,'#282432')
        rect(a+5,125,13,3,'#c09678')
      }
    }
    for(let i=0;i<55;i++){
      const x=random()*238, y=random()<.5?20:218
      path([x,y,x+12,y-4,x+2,y+13],pick(['#b0633d63','#51363742','#eea4604c']))
    }
    stone(256,256)
    rect(0,251,256,5,'#625461')
  }

  const brass='#d1a567',ivory='#d6c5a9',slate='#454854',jade='#44676e'
  function inlay(n) {
    const base=['#5a4347','#b2a898','#676774','#c8ab8c'][n]
    rect(0,0,256,256,base)
    if(n===0) {
      // The hotel fan is set in two pours of red and cream terrazzo.
      rect(0,0,256,197,'#a1675e')
      for(let i=0;i<13;i++){
        const a=i*Math.PI/13,c=(i+1)*Math.PI/13,r=i%2?89:119
        path([128,173,128-r*Math.cos(a),173-r*Math.sin(a),
          128-r*Math.cos(c),173-r*Math.sin(c)],i%2?slate:brass)
      }
      disc(128,173,36,slate)
      disc(128,173,30,brass)
      rect(0,173,256,83,slate)
      for(const y of [175,187,211,236])rect(0,y,256,4,brass)
      for(let x=0;x<256;x+=32)path([x,223,x+16,215,x+32,223,x+16,237],ivory)
    } else if(n===1) {
      // A cut-stone compass rose, with the short points in bluestone.
      for(const [r,color] of [[111,slate],[103,ivory],[97,jade],[88,ivory]])
        disc(128,128,r,color)
      g.save()
      g.translate(128,128)
      for(let i=0;i<8;i++){
        const h=i%2?-74:-99
        path([0,0,-17,-38,0,h],i%2?jade:slate)
        path([0,0,17,-38,0,h],i%2?'#7a8a88':brass)
        g.rotate(Math.PI/4)
      }
      disc(0,0,17,slate)
      disc(0,0,12,ivory)
      g.restore()
      for(let x=0;x<256;x+=11){
        rect(x,0,1,256,'#46394649')
        rect(0,x,256,1,'#46394649')
      }
    } else if(n===2) {
      // Angled cuts in dark granite slip into polished blue-green stone.
      rect(0,0,256,256,'#4a5360')
      for(let x=-256;x<256;x+=64) {
        path([x,256,x+34,256,x+290,0,x+256,0],jade)
        path([x+9,256,x+265,0],'#abbea9',4)
      }
      path([0,0,256,0,128,128],'#798987')
      path([0,9,128,137,256,9],brass,4)
      path([0,256,128,128,256,256],'#2e414b')
      for(let y=135;y<230;y+=13)rect(128-(y-135),y,2*(y-135),4,'#7f9493')
    } else {
      // A little field of pale glazed scales below the garden entrances.
      for(let y=0;y<296;y+=30)for(let x=y%60?-32:0;x<290;x+=64) {
        disc(x,y,38,'#735854')
        disc(x,y,36,ivory)
        disc(x,y,31,pick([jade,'#639385','#56877c','#588489']))
        disc(x,y,19,'#85afa0')
        disc(x,y,11,ivory)
      }
    }
    for(let i=0;i<850;i++) {
      const x=random()*256,y=random()*256
      path([x,y,x+random()*5,y-2,x-1,y+3],pick(['#fff1d044','#453e514a']))
    }
    rect(0,0,256,13,'#2f2a3daa')
    rect(0,247,256,9,slate)
    rect(0,244,256,3,brass)
    stone(256,256)
  }

  function border(n) {
    rect(0,0,512,50,[slate,'#973f43',slate,'#344253',jade][n])
    const edge=n===1?brass:ivory
    for(let i=0;i<512;i+=32) {
      if(n===0){
        rect(i+1,6,29,38,pick(['#735045','#946855','#895b50','#6d504b']))
        rect(i+3,7,25,3,'#bb8a68')
      } else if(n===1)path([i,36,i+16,13,i+32,36],brass,3)
      else if(n===2)path([i,25,i+16,10,i+32,25,i+16,40],ivory)
      else if(n===3)path([i,41,i+17,8,i+24,8,i+7,41],'#688882')
      else{
        disc(i,24,12,ivory)
        disc(i,24,7,'#749e89')
      }
    }
    rect(0,5,512,2,edge)
    rect(0,42,512,3,edge)
    stone(512,50)
  }

  // Old utility trenches and damp granite cool the cleaner pours. A few
  // nicks at the high side of a seam carry the last reflected light.
  function wear() {
    for(const i of [3,17,42])panel(i,256,256,()=>{
      const x=43+random()*97,h=i===42?225:249
      const p=[x,0,x+71,0,x+70,67,x+73,69,x+69,h,x-2,h,x+1,171,x-2,168]
      path(p,'#4d414bbb')
      path(p,'#413744c9',3)
      path([x+74,2,x+71,h,x+22,h],'#ccb4999b',3)
      for(let j=0;j<132;j++){
        const u=x+random()*67,y=random()*h
        path([u,y,u+5,y-2,u+random()*6,y+8],pick(['#dfa8835a','#30223a88','#ccb3a339']))
      }
      for(let j=0;j<9;j++){
        const y=random()*h
        path([x-1,y,x+7,y+12,x-7,y+7],'#533d4c')
      }
    })
    for(const i of [26,31,36])panel(i,256,256,()=>{
      const x=11+random()*67,w=93+random()*75
      path([x,223,x+6,210,x+40,209,x+47,197,x+95,194,x+118,205,
        x+w-8,208,x+w,226],'#49425787')
      for(let j=0;j<26;j++){
        const u=x+random()*(w-23),v=201+random()*21
        path([u,v,u+4,v-2,u+random()*32,v],pick(['#e3c1a980','#7488a99e']))
      }
      if(i===31){
        rect(28,233,218,18,'#d4943cce')
        for(let j=0;j<43;j++){
          const u=30+random()*197
          rect(u,231+random()*16,3+random()*20,1+random()*7,'#7266708e')
        }
      }
    })
  }

  function impressions() {
    // A wet pour retains a few paw marks, fading as the dog steps away.
    panel(9,256,256,()=>{
      for(let i=0;i<6;i++) {
        g.save()
        g.translate(39+i*33,191-i*21+(i%2?9:-8))
        g.rotate(i%2?1.03:.8)
        g.globalAlpha=.77-.074*i
        for(const [dy,c] of [[1.65,'#dcc6aa'],[0,'#57434b']]) {
          path([-4,dy+3,-2,dy,1,dy-1,4,dy+4,2,dy+6,-3,dy+6],c)
          for(let j=0;j<4;j++)disc(j*3.1-4.6,dy+(j===0||j===3?-1.5:-4.1),1.3,c)
        }
        g.restore()
      }
    })
    // A contractor's recessed date stamp in the corner of the flag.
    panel(38,256,256,()=>{
      g.translate(35,197)
      g.rotate(.038)
      for(const [v,c] of [[1.6,'#dec59e97'],[0,'#54414cbb']]) {
        path([0,v,45,v,45,v+15,0,v+15,0,v],c,1.25)
        g.fillStyle=c
        g.font='bold 12px monospace'
        g.fillText('1987',8,v+12)
      }
    })
    // One heel twists in a wet patch, leaving a fan of tread marks.
    panel(30,256,256,()=>{
      for(const [x,y,a] of [[57,32,-.26],[117,111,-.03],[166,185,.41]]) {
        g.save()
        g.translate(x,y)
        g.rotate(a)
        for(let i=0;i<7;i++) {
          const r=5.3-Math.abs(2.5-i)*.47, v=2.3*i
          path([-r,v,0,v+1.9,r,v],'#4b3c526d',1.6)
        }
        for(let i=0;i<4;i++)rect(-3.4,21+i*2,7.7,1.45,'#5944546b')
        g.restore()
      }
    })
    panel(60,512,256,()=>{
      g.translate(224,44)
      g.rotate(.23)
      path([7,21,2,37,5,54,4,57],'#8bcaaeae',3.8)
      path([2,39,-12,30,-10,40,3,47],'#98d2b0ad',2.9)
      for(let i=0;i<6;i++){
        path([0,1,-8,-8,-9,-16,-4,-21,4,-20,8,-12,0,0],'#fac1bba4',3.5)
        g.rotate(Math.PI/3)
      }
      disc(0,0,6.6,'#f4d998ce')
      for(let i=0;i<44;i++)rect(random()*46-24,random()*63-27,7,2,'#79707985')
    })
  }

  for(let i=0;i<12;i++) if(i%6!==5)panel(i*4,1024,256,()=>flags(i))
  panel(48,256,256,grate)
  panel(49,256,256,ramp)
  panel(50,256,256,()=>{
    rect(0,0,256,256,'#918785')
    g.beginPath()
    g.arc(0,0,240,0,Math.PI/2)
    g.strokeStyle='#60575c'
    g.lineWidth=28
    g.stroke()
    g.strokeStyle='#b09e94'
    g.lineWidth=22
    g.stroke()
    for(let j=1;j<4;j++) {
      const c=Math.cos(j*Math.PI/8),s=Math.sin(j*Math.PI/8)
      path([c*19,s*19,c*254,s*254],'#59495b90',2)
    }
    stone(256,256)
  })
  panel(51,256,256,()=>{
    rect(0,0,256,256,'#908380')
    rect(0,251,256,5,'#544857')
    rect(0,0,4,256,'#635665')
    rect(4,0,2,256,'#cabaad')
    stone(256,256)
  })
  panel(52,1024,64,()=>{
    rect(0,0,1024,64,'#887979')
    rect(0,43,1024,21,'#594958')
    for(let x=0;x<1024;x+=256) {
      rect(x,0,4,64,'#413547')
      rect(x+4,0,4,53,'#cab09d')
    }
    stone(1024,64)
  })
  panel(52,768,192,ironwork,64)
  panel(55,256,192,()=>{
    rect(0,0,256,192,'#473949')
    for(let j=0;j<6;j++){
      for(let x=j%2?-33:0;x<256;x+=64) {
        rect(x+1,j*32+1,62,30,pick(['#736369','#7f6c64','#675c63','#71656b']))
        rect(x+3,j*32+1,58,3,'#a2887e')
      }
    }
    for(let i=0;i<160;i++)rect(random()*256,0,random()*7,random()*119,'#643c482f')
    const water=g.createLinearGradient(0,85,0,157)
    water.addColorStop(0,'#342e4200')
    water.addColorStop(1,'#242d3eee')
    rect(0,83,256,112,water)
    stone(256,192)
  },64)
  panel(56,1024,256,()=>{
    rect(0,0,1024,256,'#514650')
    for(let y=0;y<256;y+=16)
      for(let x=y%32?-19:0;x<1024;x+=38) {
        rect(x+1,y+1,37,15,pick(['#845c5b','#785757','#986a5e','#865d57','#896362']))
        rect(x+2,y+1,35,1,'#cca389')
      }
    stone(1024,256)
  })
  panel(60,512,256,chalk)
  panel(62,256,256,service)
  panel(63,256,256,()=>{
    flags(0,256)
    // A surveyor's broken paint lines and a small number stencil.
    g.translate(137,153)
    g.rotate(-.49)
    for(let x=-17;x<20;x+=27){
      path([x,119,x,72,x-3,29,x-3,1,x-15,14,x-3,1,x+10,15],'#ed794bba',5)
      path([x-3,-36,x-4,-59,x-6,-94],'#f68455a3',4)
    }
    g.fillStyle='#f7794ebf'
    g.font='bold 20px monospace'
    g.fillText('6"',-12,-8)
    for(let i=0;i<145;i++)rect(-24+random()*44,random()*191-96,random()*8,1,'#74656fc9')
  })
  // The last strip in each bank holds the district-specific finishes.
  panel(20,256,256,()=>cellar(false))
  panel(21,256,256,()=>cellar(true))
  for(const [i,p] of [22,23,44,45].entries())panel(p,256,256,()=>inlay(i))
  for(let i=0;i<5;i++)panel(46,512,50,()=>border(i),i*51)
  wear()
  impressions()
  if(crossing)panel(55,256,192,()=>{
    // Gradual silting below high tide. Drainage stains cling to the joints
    // while chipped granite, barnacles and salt pick up the evening sun.
    for(let j=0;j<6;j++)for(let i=j%2?-32:0;i<256;i+=64) {
      const y=32*j
      path([i+1,y,i+8,y,i+3,y+18+random()*31],pick(['#49334289','#4f555989','#8041268e']))
      path([i+59,y+1,i+63,y,i+62,y+28],'#352e4284')
      for(let m=0;m<16;m++) {
        const x=i+random()*60,v=y+random()*27
        path([x,v,x+random()*9,v-2,x+2,v+random()*5],pick(['#dfb4973e','#452e473a','#b169594a']))
      }
      path([i+19,y+1,i+28,y,i+22,y+3,i+20,y+9],'#3d2c3984')
    }
    for(let i=0;i<256;i+=2) {
      const wet=119+5*Math.sin(.123*i)+3*Math.cos(.29*i)+random()*7
      rect(i,wet,2,72,'#263d43ac')
      rect(i,wet+random()*3,2,3+random()*12,'#6b7b5479')
    }
    for(let i=0;i<130;i++) {
      const x=random()*256,y=128+random()*22
      disc(x,y,random()*1.9+.4,'#20283eba')
      disc(x,y-.65,random()*1.4+.3,'#d5c39e8c')
    }
  },64)
  paper.width=paper.height=1
  const texture = new CanvasTexture(canvas)
  texture.name='Flagstones, corner plates and river ironwork'
  texture.anisotropy=low ? 2 : 4
  return texture
}

const stone = {kind:'stone',color:0xffffff}
const paint = {kind:'paint',color:0xffffff}
const lip = tile(52,4,.25)
const outside = tile(50)
const cut = tile(49)
const plain = tile(51)
const well = tile(48)
const brick = tile(56,4)
const balusters = tile(52,3,.75,64)
const seawall = tile(55,1,.75,64)
const squares = tile(60,2)
const access = tile(62)
const survey = tile(63)
const hatch = tile(20)
const prisms = tile(21)
const districts = {
  docks:    {tone:[.99,.86,.78],entrance:hatch,trim:0},
  parade:   {tone:[1,.924,.89],entrance:tile(22),trim:1},
  opera:    {tone:[.895,.934,.952],entrance:tile(23),trim:2},
  exchange: {tone:[.79,.936,.96],entrance:tile(44),trim:3},
  park:     {tone:[1,.98,.876],entrance:tile(45),trim:4}
}
const borders = Array.from({length:5},(_,n)=>tile(46,2,50/256,n*51))

// Door centres in each pavement's local coordinates.
const entrances = {
  '3/-1/W':15,'4/-1/E':0,'3/0/S':14.5,'4/2/W':-14.5,'3/3/S':0,
  '-4/4/E':0,'-3/4/S':0,'-2/4/N':15,'-2/4/S':-20.5,'-2/5/N':0,'-4/6/E':0,'-3/7/E':-14.5,'-2/7/N':-20.5,
  '-1/4/E':-19.5,'0/4/S':0,'1/4/N':0,'1/4/S':0,'1/4/W':0,'1/4/E':0,
  '-1/5/E':-15,'0/5/E':-19.5,'1/5/E':0,'-1/6/S':14,
  '2/4/E':0,'4/4/S':-15,'2/5/N':0,'3/5/N':.5,'4/5/S':0,'2/6/S':0,'2/7/N':-15.5,
  // The paired halls and three facing entrances around the college green.
  '7/8/S':[-17.6,17.6],'6/9/E':0,'8/9/W':-1.87,'7/10/N':0,
  // Exchange lobbies on the avenues and the smaller gallery entrances.
  '-1/8/E':15,'0/8/E':12.5,'0/8/S':6,'1/8/E':-1.5,'-1/9/N':-8.3,
  '1/9/W':[-13.44,13.58],'0/10/W':4.2,'2/12/E':[-14.5,12.42],'4/12/W':-1.87,
  '-1/9/E':0,'1/8/N':-1,'1/8/W':1.5,'0/10/N':0
}
const forecourts={
  '-2/5/N':[6.5],'3/5/N':[2.5],'1/4/N':[4],
  '-1/9/E':[8.775,'lark'],'1/8/N':[5.715,'leaf'],'1/8/W':[5.315,'leaf'],'0/10/N':[7.65,'sun']
}

function districtName(k,j) {
  if(j>7)return k<-2?'parade':k>4?'opera':'exchange'
  if(j<4||Math.abs(k)>4)return k<0?'docks':'park'
  return k<=-2?'opera':k>=2?'exchange':'parade'
}

function pavement(k,j,face,outer) {
  const random=rng(37891+k*243847+j*5423+face.charCodeAt(0)*17)
  const id=k+'/'+j+'/'+face
  const entry=entrances[id],site=Array.isArray(entry)?entry[0]:entry
  const [plaza,motif]=forecourts[id]??[0]
  const area=motif==='lark'?'parade':motif==='sun'?'park':districtName(k,j)
  const district=outer?districts[area]:null
  const run=site!==undefined||outer && random()<(area==='docks' ? .19 : .38)
  const band=run?borders[district.trim]:null
  const feature=site!==undefined?district.entrance:
    random()<(outer && area==='docks' ? .66 : .2)?(random()<.6?hatch:prisms):null
  return {band,feature,site:site??(random()<.5?-16:16),second:entry?.[1],tone:district?.tone??[1,1,1],plaza,motif}
}

function quad(b,x0,x1,z0,z1,t,style=stone,span=1,start=0) {
  const end=start+span
  b.quad([x0,0,z1],[x1,0,z1],[x1,0,z0],[x0,0,z0],style,
    [t(start,1),t(end,1),t(end,0),t(start,0)])
}

function kerb(b, a,c, h=0,k=0) {
  const len=(c-a)/8
  b.quad([a,h-.019,4],[c,k-.019,4],[c,k,3.97],[a,h,3.97],stone,
    [lip(0,.09),lip(len,.09),lip(len,0),lip(0,0)])
  b.quad([a,-.2,4],[c,-.2,4],[c,k-.019,4],[a,h-.019,4],stone,
    [lip(0,1),lip(len,1),lip(len,0),lip(0,0)])
}

function straight(b,a,c) {
  const count=Math.ceil((c-a)/8)
  for(let i=0;i<count;i++)kerb(b,a+i*(c-a)/count,a+(i+1)*(c-a)/count)
}

function apron(b,center) {
  const l=center-.83,r=center+.83,h=-.125
  kerb(b,center-1.25,l,0,h)
  kerb(b,l,r,h,h)
  kerb(b,r,center+1.25,h)
}

// The flared sides start at pavement level. Two crossings share a quarter
// circle of raised granite, leaving the corner clear for the signal pole.
function crossing(b,center,style) {
  const a=center-1.25, l=center-.83, r=center+.83, c=center+1.25
  const h=-.125, t=.59, z=2+1.97*t
  b.quad([l,h*t,z],[r,h*t,z],[r,0,2],[l,0,2],stone,
    [cut(0,t),cut(1,t),cut(1,0),cut(0,0)])
  b.quad([l,h,3.97],[r,h,3.97],[r,h*t,z],[l,h*t,z],style,
    [cut(0,1),cut(1,1),cut(1,t),cut(0,t)])
  b.quad([a,0,3.97],[l,h,3.97],[l,0,2],[a,0,2],stone,
    [plain(0,1),plain(.21,1),plain(.21,0),plain(0,0)])
  b.quad([r,h,3.97],[c,0,3.97],[c,0,2],[r,0,2],stone,
    [plain(.79,1),plain(1,1),plain(1,0),plain(.79,0)])
}

function corner(b,x) {
  quad(b,x,x+2,0,2,plain)
  const p=(s,r,y)=>[x+2+Math.sin(s)*r,y,2+Math.cos(s)*r]
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/8,c=(i+1)*Math.PI/8
    b.tri([x+2,0,2],p(a,1.97,0),p(c,1.97,0),stone,
      [outside(0,0),outside(Math.sin(a),Math.cos(a)),outside(Math.sin(c),Math.cos(c))])
  }

  // From the roof only the tops read. Append the thin faces last so
  // distant blocks can keep their pavement without processing the sides.
  const top=b.indexCount
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/8,c=(i+1)*Math.PI/8
    b.quad(p(a,2,-.019),p(c,2,-.019),p(c,1.97,0),p(a,1.97,0),stone,
      [lip(0,.09),lip(.1,.09),lip(.1,0),lip(0,0)])
    b.quad(p(a,2,-.2),p(c,2,-.2),p(c,2,-.019),p(a,2,-.019),stone,
      [lip(0,1),lip(.1,1),lip(.1,0),lip(0,0)])
  }
  return top
}

function pour(b,random,x0,x1,z,outer=false,trees=[],chalk=false,finish=null) {
  const [red,green,blue]=finish?.tone??[1,1,1]
  const band=!outer&&!chalk&&finish?.band
  const feature=!outer&&!chalk&&finish?.feature
  const end=z+(outer?1.97:band?1.67:2)
  function run(a,c) {
    const count=Math.ceil((c-a)/8.2)
    const stamp = chalk ? squares : random()<.39 ? (outer?access:survey) : null
    const at=Math.floor(random()*count)
    // Shift the pour seams off a doorway, never shift the doorway.
    const seam=j=>{
      const x=a+(c-a)*j/count
      if(!feature || Math.abs(x-finish.site)>=3)return x
      return finish.site+(x<finish.site?-3:3)
    }
    for(let j=0;j<count;j++) {
      const l=seam(j),r=seam(j+1)
      const t=tile((Math.floor(random()*5)+(outer?6:0))*4,4)
      const n=Math.max(1,Math.min(4,Math.round((r-l)/2)))
      const start=Math.floor(random()*(5-n))*.25
      // Keep the stamped year on the curb course legible.
      const span=n*.25, mirror=random()<.5&&!outer
      const tint=.915+random()*.085
      const style={kind:'stone',color:[tint*red,tint*green,(.48+.52*tint)*blue]}
      if(band)quad(b,l,r,end,z+2,band,{kind:'ceramic',color:0xd6cfc6})
      if(feature&&l<=finish.site&&r>finish.site) {
        const metal=feature===prisms||feature===hatch
        const w=metal?1.01:1.31
        const x=finish.site
        quad(b,l,x-w,z,end,t,style,.25*Math.max(1,Math.round((x-w-l)/2)))
        quad(b,x-w,x+w,z,end,feature,{kind:metal?'iron':'ceramic',color:0xffffff})
        const other=.25*Math.max(1,Math.round((r-x-w)/2))
        quad(b,x+w,r,z,end,t,style,other,1-other)
      } else if(stamp && j===at && n>2) {
        const k=stamp===squares?2:1
        const mark=l+(r-l)*k/n
        quad(b,l,mark,z,end,stamp,style)
        quad(b,mark,r,z,end,t,style,(n-k)/4,start)
      } else {
        quad(b,l,r,z,end,t,style,mirror?-span:span,mirror?start+span:start)
      }
    }
  }
  let a=x0
  for(const u of trees) {
    run(a,u-1)
    quad(b,u-1,u+1,z,z+(outer?1.97:2),well,{kind:'iron',color:0xffffff})
    a=u+1
  }
  run(a,x1)
}

// A handful of entrances carry their terrazzo clear to the curb. The
// theatre, hotel and tower have different door widths and paving returns.
function forecourt(b,random,h,paving,trees) {
  const {plaza,site,feature,band}=paving
  const west=site-plaza,east=site+plaza
  const sides={tone:paving.tone}
  pour(b,random,-h,west,0,false,[],false,sides)
  pour(b,random,east,h,0,false,[],false,sides)
  pour(b,random,-h+.5,west,2,true,trees.filter(x=>x<west),false,sides)
  pour(b,random,east,h-.5,2,true,trees.filter(x=>x>east),false,sides)
  const edge=tile(24,2)
  const slab=tile(0,2)
  const radial={kind:'ceramic',color:0xe1bf97}
  const field=paving.motif==='leaf'?0xb0bbc4:paving.motif==='sun'?0xe4dfc5:0xe1c7cd
  quad(b,site-1.87,site+1.87,0,3.74,feature,{kind:'ceramic',color:0xffffff})
  for(const d of [-1,1]) {
    const a=site+d*1.87,u=site+d*(plaza-.29),v=site+d*plaza
    for(let i=0;i<2;i++)quad(b,Math.min(a,u),Math.max(a,u),1.87*i,1.87*(i+1),slab,
      {kind:'stone',color:field},Math.min(1,Math.abs(a-u)*.25))
    const l=Math.min(u,v),r=Math.max(u,v)
    b.quad([l,0,3.74],[r,0,3.74],[r,0,0],[l,0,0],radial,
      [band(0,0),band(0,1),band(1,1),band(1,0)])
  }
  const blocks=Math.ceil(plaza*.5)
  for(let i=0;i<blocks;i++){
    const a=west+i*2*plaza/blocks,c=west+(i+1)*2*plaza/blocks
    b.quad([a,0,3.97],[c,0,3.97],[c,0,3.74],[a,0,3.74],stone,
      [edge(0,1),edge(1,1),edge(1,.885),edge(0,.885)])
  }
}


// Matching brass and stone silhouettes either side of the entrance mat.
// Each motif uses a clipped pair of enamel colours on a warm background.
function devices(b,{site,plaza,motif}) {
  const chip=tile(23)(.627,.282),uv=[chip,chip,chip]
  const gold=0xffc378, dark=0x3b3a58, shell=0xfff1c8, copper=0x4d9b8b
  for(const side of [-1,1]) {
    const center=site+side*(plaza+1.58)*.5
    const scale=Math.min(1.22,(plaza-2.16)*.34)
    const vertex=([x,z],layer)=>[center+side*x*scale,.01+layer*.005,1.87+z*scale]
    function piece(a,c,d,color,layer=0) {
      const area=(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])
      const f=side*area<0
      b.tri(vertex(a,layer),vertex(f?c:d,layer),vertex(f?d:c,layer),{kind:'ceramic',color},uv)
    }
    const point=(angle,r)=>[r*Math.sin(angle),r*Math.cos(angle)]
    if(motif==='leaf') {
      // Two halves of a folded palmette, echoing the Exchange finials.
      for(const d of [-1,1]) {
        for(let i=0;i<4;i++) {
          const h=.87-i*.34, w=[.57,.81,.72,.5][i]
          const inner=[.03*d,h],tip=[w*d,h-.58]
          piece(inner,tip,[.28*d,h-.13],i%2?dark:copper)
          piece(inner,tip,[.05*d,h-.249],d===1?gold:0x85c9aa)
        }
      }
      piece([0,.91],[-.19,-.53],[0,-.99],dark,1)
      piece([0,.91],[.19,-.53],[0,-.99],copper,1)
      continue
    }
    const lark=motif==='lark'
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12,d=a+Math.PI/12
      const p=point(a,lark?.714:.51),q=point(d,lark?.714:.51)
      piece([0,0],p,q,i%2?gold:0xe59c59)
      if(!lark) {
        const tip=point((a+d)/2,i%2?.801:1)
        piece(p,q,tip,i%2?copper:dark)
      }
      if(!lark)piece([0,0],point(a,.28),point(d,.28),shell,1)
    }
    if(lark) {
      // Paired birds bank inward over the lights of the theatre.
      const red=0x862f42
      piece([-.69,-.129],[-.421,-.19],[-.32,-.063],dark,1)
      piece([-.45,-.12],[-.04,.07],[.87,-.21],dark,1)
      piece([-.28,-.071],[.53,-.74],[.17,-.117],red,2)
      piece([-.09,-.057],[.88,-.56],[.24,-.059],dark,3)
      piece([.01,.024],[.82,-.142],[.65,.16],red,2)
      piece([-.34,.025],[.28,.027],[-.27,.58],dark,3)
      piece([-.5,.71],[.57,.71],[.76,.802],red)
    }
  }
}

const lampStart=-410,lampStep=28
// Measured landing widths, in shore order. Keep the mouths clear all
// the way from the water's edge to the two-way path.
const landings=[[-676,-638],[-375,-281],[-34,4],[184,220],[502,558],[746,774]]
const ladders=[-871,-757,-561,-422,-204,-111,59,141,299,415,614,831,922]
const gaps=[...landings,...ladders.map(x=>[x-.71,x+.71])].sort((a,b)=>a[0]-b[0])
const quaySeats={'-342':-388,'-319':-261,'-301':-253,'-31':-42.5,4:13.5,201:227,528:564}
function guardRuns(left,right,crossing,breaks=gaps) {
  if(!crossing)return [[left,right]]
  const runs=[]
  for(const [start,end] of breaks) {
    if(end<left||start>right)continue
    if(start>left)runs.push([left,start-.12])
    left=end+.12
  }
  if(left<right)runs.push([left,right])
  return runs
}

// Give the two cycle lanes room to merge at the crane foundations.
function lampPosition(slot,crossing) {
  const x=slot===-74||slot===122||slot===178?slot+8:slot
  if(crossing&&landings.some(([l,r])=>x>=l&&x<=r))return Infinity
  return x
}
const nearestLamp=(x,crossing)=>lampPosition(lampStart+lampStep*Math.round((x-lampStart)/lampStep),crossing)
const lampColor=x=>x<-418 ? 0xffad7d : x>442 ? 0xabe9df : 0xffd092
const seatSites=[-950,-905,-901,-877,-847,-815,-742,-697,-621,-618,-577,-516,-494,-460,-455,
  -391,-342,-319,-301,-245,-199,-132,-98,-68,-39,-31,4,17,26,69,96,154,201,244,304,321,352,397,
  478,485,492,528,597,624,656,660,725,792,808,844,881,899,902,953]

// The river walk is laid in straight runs. Each is drawn in the frame of
// the city's own quay: x along the shore, the water's edge at z -135 and
// the land toward +z; another map turns a run into its place. A run:
//   left, right       its ends along x
//   avenues           where streets reach it (crossings, kerb cuts, bollards)
//   pits              the tree pits in the walk's inner pour, by x
//   breaks            [from, to] mouths kept clear of railing and coping
//   lampStart, lampStep, lamp(slot)  the lantern at each slot (Infinity: none)
//   nearest(x)        the lantern lighting a point of the walk
//   color(x)          a lantern's glass
//   ladders, gauges   x of each
//   seats             [x, site] of each bench (the site picks its keepsakes)
//   viewers           [x, yaw] of each coin viewer
//   paved             false: only the quay wall and coping (default true)
//   band              metres of pavement behind the walk to a kerb, with
//                     bollards along it (default 0)
// riverRun: the city's own, its one run along z -129.
export function riverRun({left,right,avenues},crossing,pits=[]) {
  return {left,right,avenues,breaks:gaps,lampStart,lampStep,color:lampColor,
    pits:pits.filter(p=>p[1]===-129).map(p=>p[0]).sort((u,v)=>u-v),
    lamp:slot=>lampPosition(slot,crossing),
    nearest:x=>nearestLamp(x,crossing),
    ladders:crossing?ladders:[],
    gauges:crossing?[-680,-277,6,222,500,777]:[],
    seats:seatSites.map(site=>[crossing?quaySeats[site]??site:site,site]),
    viewers:[[-813,-.21],[-623,.31],[crossing?-276:-286,-.51],[-135,-.2],[8,.29],[238,-.32],[648,.31],[891,.2]]}
}


// Pale coping, a narrow drip groove and a dark underside. The cap stops
// at a landing, never projecting through the deck or across the steps.
function coping(b,left,right,spans,breaks) {
  const top={kind:'stone',color:0xfff5de}
  const shade={kind:'stone',color:0x544655}
  for(const [a,c] of guardRuns(left,right,true,breaks)) {
    const count=Math.ceil((c-a)/8),step=(c-a)/count
    let section=a
    for(let j=0;j<count;j++) {
      const x=a+j*step,u=x+step
      b.quad([x,0,-5],[u,0,-5],[u,-.019,-5.061],[x,-.019,-5.061],top,
        [lip(0,0),lip(1,0),lip(1,.11),lip(0,.11)])
      b.quad([u,-.212,-5.061],[x,-.212,-5.061],[x,-.019,-5.061],[u,-.019,-5.061],top,
        [lip(0,1),lip(1,1),lip(1,.12),lip(0,.12)])
      b.quad([u,-.242,-5],[x,-.242,-5],[x,-.212,-5.061],[u,-.212,-5.061],shade,
        [lip(0,1),lip(1,1),lip(1,.72),lip(0,.72)])
      if(j%6===5||j===count-1) {
        spans.push({end:b.indexCount,bounds:bounds((section+u)/2,-135.03,(u-section)/2,.08),range:184})
        section=u
      }
    }
  }
}

// A graduated tide staff is bolted beside the pier, with its lowest
// marks darkening into the splash zone.
function gauge(b,x) {
  const chip=tile(23)(.627,.282)
  const uv=[chip,chip,chip,chip]
  const line=(a,c,h,d,color,layer=0)=>{
    const z=-5.022-.009*layer
    b.quad([x+c,-h-d,z],[x+a,-h-d,z],[x+a,-h,z],[x+c,-h,z],{kind:'paint',color},uv)
  }
  line(-.142,.142,.47,3.12,0x403443)
  line(-.118,.118,.51,3.03,0xffefe1,1)
  for(let i=0;i<15;i++) {
    const y=.525+i*.2,c=i%5<2?0xae3e36:0x332e43
    line(-.11,.005,y,.093,c,2)
    line(-.11,i%5?.057:.11,y+.12,.036,c,2)
  }
  for(const y of [.484,1.46,2.46,3.45])line(.063,.099,y,.036,0x3e3443,2)
}

function promenade(ctx,b,random,run,spans) {
  const {left,right,avenues,pits,nearest,band=0}=run
  // paved: false keeps only the quay wall and its coping.
  const paved=run.paved!==false
  const section=(a,c,z,d)=>{
    const box=bounds((a+c)*.5,z,(c-a)*.5,d)
    box.min.y=ctx.crossing?-25:walkY-4
    spans.push({end:b.indexCount,bounds:box})
  }
  b.push(0,walkY,-130)
  let a=left
  if(paved) {
    for(const x of avenues) {
      for(const offset of [-12.25,12.25]) {
        const u=x+offset
        pour(b,random,a,u-1.25,2,true)
        straight(b,a,u-1.25)
        crossing(b,u,paint)
        apron(b,u)
        section(a,u+1.25,-127,1.1)
        a=u+1.25
      }
    }
    pour(b,random,a,right,2,true)
    if(band) {
      // More pavement behind the walk, band metres deep, to its own kerb.
      for(let z=4;z<4+band;z+=2)pour(b,random,a,right,z,false)
      b.push(0,0,band)
      straight(b,a,right)
      b.pop()
    } else straight(b,a,right)
    section(a,right,-127,1.1)
    pour(b,random,left,right,0,false,pits)
    section(left,right,-129,1.1)
  }
  a=left
  for(let x=left;x<right;x+=8){
    const end=Math.min(x+8,right)
    // Extra vertices only under the lanterns, retaining the brick bonds.
    const step=Math.abs(nearest(x+4)-x-4)<=4?2:8
    if(paved)for(let u=x;u<end;u+=step){
      const v=Math.min(u+step,end), span=(v-u)/8,start=(u-x)/8
      quad(b,u,v,-2,0,brick,stone,span,start)
      quad(b,u,v,-4,-2,brick,stone,span,start)
      quad(b,u,v,-5,-4,plain,stone,span,start)
    }
    b.quad([end,-4,-5],[x,-4,-5],[x,0,-5],[end,0,-5],
      stone,[seawall(0,1),seawall(1,1),seawall(1,0),seawall(0,0)])
    if(ctx.crossing)b.quad([end,-25-walkY,-5],[x,-25-walkY,-5],[x,-4,-5],[end,-4,-5],
      {kind:'stone',color:0x746883},[seawall(0,1),seawall(1,1),seawall(1,.51),seawall(0,.51)])
    if(end-a>=64||end===right) {
      section(a,end,-132.5,2.6)
      a=end
    }
  }
  if(ctx.crossing) {
    coping(b,left,right,spans,run.breaks)
    for(const x of run.gauges){
      if(x<left||x>right)continue
      gauge(b,x)
      const box=bounds(x,-135,.18,.1)
      box.min.y=walkY-3.61
      spans.push({end:b.indexCount,bounds:box,range:88})
    }
  }
  b.pop()
  if(paved)ctx.solid((left+right)*.5,walkY-.1,-130.5,right-left,.2,9,{grip:false,tag:'sidewalk'})
  if(paved&&band)ctx.solid((left+right)*.5,walkY-.1,-126+band*.5,right-left,.2,band,{grip:false,tag:'sidewalk'})
  if(ctx.crossing)ctx.solid((left+right)*.5,-22.1,-134.475,right-left,5.8,1.05,{grip:true,tag:'pier'})
}

// The run's geometry still in the quay's frame (see riverRun).
export function lamplight(geometry,{nearest,color:glass,band}) {
  const {position,normal,color,surface}=geometry.attributes
  // The promenade is the first part of the batch. Negative glow keeps
  // the brick warm after dark, without competing with the sunset.
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),z=position.getZ(i)
    if(z>-125&&!band)break
    if(normal.getY(i)<.95||z>-130)continue
    const r=(x-nearest(x))**2/14+(z+134.12)**2/13
    if(r>=1)continue
    const light=(1-r)**2,tint=glass(x)
    if(tint===0xabe9df)color.setXYZ(i,1-.43*light,1,1-.07*light)
    else color.setXYZ(i,1,1-(tint===0xffad7d?.27:.12)*light,1-.48*light)
    surface.setY(i,-.53*light)
  }
}

const iron={kind:'iron',color:0x302d43}
const blue={kind:'paint',color:0x3b525d}
const bronze={kind:'iron',color:0x947669}

function treeFrames(ctx,map,pits) {
  const b=new Batch()
  // A single bevel joins the frame to the painted sides of the grate.
  const sample=plain(.41,.32),uv=[sample,sample,sample,sample]
  const enamel={kind:'iron',color:0x665978},steel={kind:'paint',color:0x7094a5}
  for(let i=0;i<4;i++) {
    const w=i%2?.8:.9, d=i%2?.9:.8
    b.push(0,0,0,i*Math.PI/2)
    b.quad([-w,0,d],[w,0,d],[w-.018,.026,d-.018],[-w+.018,.026,d-.018],enamel,uv)
    b.quad([-w+.018,.026,d-.018],[w-.018,.026,d-.018],
      [w-.047,0,d-.047],[-w+.047,0,d-.047],steel,uv)
    b.pop()
  }
  const u=.063,v=.106
  b.quad([-.871,.012,.77],[.871,.012,.77],[.871,.012,-.77],[-.871,.012,-.77],
    {kind:'iron',color:0xffffff},[well(u,1-v),well(1-u,1-v),well(1-u,v),well(u,v)])
  const grate=instances(ctx,b.geometry(),ctx.material({map,side:FrontSide,alphaTest:0}),'Concrete • Iron tree wells',pits.length)
  const sites=pits.map(([x,z,dx,dz])=>({
    box:bounds(x,z,1,1),matrix:new Matrix4().makeRotationY(Math.atan2(dx,dz)).setPosition(x,walkY,z).elements
  }))
  const groups=ranges(sites,16,(box,site)=>box.union(site.box))
  return (view,eye)=>{
    for(const group of groups) {
      if(group.box.distanceToPoint(eye)>=93||!view.intersectsBox(group.box))continue
      for(let i=group.start;i<group.end;i++) {
        const site=sites[i]
        if(view.intersectsBox(site.box)&&site.box.distanceToPoint(eye)<93)grate.add(site)
      }
    }
    grate.update()
  }
}

// A few seats keep their last visitor's edition, still folded on the
// crease. Use coloured shapes for the photograph, masthead and columns.
function edition(b,x) {
  b.push(x,.493,0,.21)
  const sheet={kind:'paper',color:0xe5d6b9}
  const type={kind:'paper',color:0x564453}
  const rust={kind:'paper',color:0xa3433e}
  const print=(l,r,t,d,ink,y=.019)=>b.quad([l,y,t],[r,y,t],[r,y,d],[l,y,d],ink)
  b.box(.004,.005,-.006,.32,.009,.238,{kind:'paper',color:0xb9aba3},-.08)
  b.box(0,.013,0,.326,.008,.242,sheet)
  print(-.154,-.123,.106,.071,rust)
  print(-.116,.094,.102,.077,type)
  print(.117,.151,.102,.077,blue)
  print(-.151,.151,.066,.061,rust)
  print(-.151,-.038,.052,-.085,blue)
  print(-.143,-.088,-.029,-.079,rust,.022)
  print(-.119,-.077,.027,-.028,bronze,.022)
  for(let i=0;i<3;i++) {
    const u=-.028+i*.063
    print(u,u+.053,.05,.033,type)
    for(let r=0;r<7;r++)print(u,u+(r===6?.023:.051),.024-r*.019,.017-r*.019,bronze)
  }
  b.pop()
}

function coffee(b,x,z) {
  const ink={kind:'paper',color:0xa83e3d}
  const ivory={kind:'paper',color:0xe7d0a7}
  b.push(x,.493,z)
  b.rod([0,0,0],[0,.134,0],.033,ink,7,.048,false)
  b.rod([0,.044,0],[0,.091,0],.04,ivory,7,.046,false)
  b.rod([0,.132,0],[0,.151,0],.053,iron,7,.048)
  b.pop()
}

function scarf(b,x,c) {
  // Fold around the canted back slat and spill over the front edge.
  const route=[[.273,.606],[.278,.63],[.28,.643],[.283,.665],[.284,.68],
    [.328,.925],[.305,.95],[.23,.95],[.203,.89],
    [.11,.522],[-.16,.519],[-.242,.519],[-.266,.487],[-.278,.35],
    [-.284,.323],[-.281,.302],[-.29,.275],[-.292,.235]]
  const knit={kind:'cloth',color:c}
  const band={kind:'cloth',color:0xffc36f}
  const p=(i,d)=>[x+.036*Math.sin(.42*(i-4))+d,route[i][1],route[i][0]]
  for(let i=1;i<route.length;i++){
    const stripe=i===2||i===4||i===14||i===16
    b.quad(p(i-1,-.1),p(i-1,.1),p(i,.1),p(i,-.1),stripe?band:knit)
  }
  for(const end of [0,route.length-1])for(let i=0;i<11;i++) {
    const a=i*.018-.1,tip=p(end,a+.007)
    tip[1]-=.026+(i%3)*.008
    b.tri(p(end,a),p(end,a+.015),tip,i%2?band:knit)
  }
}

function bench(b,x,site) {
  b.push(x,0,-133.15)
  for(const s of [-1,1]){
    for(const z of [-.17,.17]){
      b.beam([.75*s,.02,z],[.75*s,.413,z*.56],.088,.088,blue)
      b.box(.75*s,.027,z,.143,.049,.151,iron)
    }
    b.box(.75*s,.403,0,.094,.09,.49,iron)
    b.beam([.75*s,.4,.17],[.75*s,.91,.33],.097,.077,blue)
    b.beam([.75*s,.47,-.144],[.75*s,.69,-.197],.055,.065,blue)
    b.box(.75*s,.694,.022,.067,.059,.475,blue)
    b.box(.75*s,.726,.021,.062,.012,.449,bronze)
  }
  const replaced=x%7===0
  const weathered=x%5===0
  for(let j=0;j<3;j++) {
    b.box(0,.455,(j-1)*.165,1.99,.075,.153,
      {color:weathered?0x8e6d68:j===1?0x905042:0xaa6951,kind:'wood'})
    b.box(0,.593+.14*j,.182+.044*j,1.99,.126,.055,
      {color:replaced&&j===2?0xdd9e6c:weathered?0x92625c:j===1?0xac7453:0x935746,kind:'wood'})
  }
  if(replaced)for(const side of [-1,1])b.box(side*.754,.87,.268,.037,.134,.065,bronze)
  if([-901,-455,-199,-31,244,660,899].includes(site))edition(b,.37)
  if([-905,-577,-301,-199,-39,26,201,478,660,725,844].includes(x))coffee(b,-.49,-.068)
  if(site===4||site===-697||site===492)scarf(b,-.351,site===492?0x216275:0xc7364c)
  b.pop()
}

function lantern(b,x,color) {
  b.push(x,0,-134.12)
  const glass={kind:'light',color,glow:1.53}
  b.rod([0,0,0],[0,.65,0],.173,blue,6,.128,false)
  b.rod([0,.64,0],[0,.74,0],.145,bronze,6,.078,false)
  b.rod([0,.735,0],[0,3.78,0],.081,iron,6,.059,false)
  b.rod([0,3.74,0],[0,3.92,0],.058,blue,6,.187,false)
  b.sphere(0,4.107,0,.239,.263,.239,glass,7,4)
  b.rod([0,4.313,0],[0,4.444,0],.158,iron,6,0,false)
  b.pop()
}

// Coin viewers face different spots on the opposite shore. The dark
// rubber eye cups sit just above the handrail, with the tread below.
function viewer(b,x,yaw) {
  const shell={kind:'zinc',color:0x81949b}
  const brass={kind:'iron',color:0xc79a62}
  const glass={kind:'glass',color:0x407585}
  const rubber={kind:'paint',color:0x241f2d}
  const lens=(s,z,y)=>[s*.073,y-z*.091,z]
  b.push(x,0,-133.97,yaw)
  b.rod([0,0,0],[0,.08,0],.268,iron,8,.244)
  b.rod([0,.08,0],[0,.182,0],.155,blue,8,.093,false)
  b.rod([0,.181,0],[0,1.132,0],.093,blue,8,.062,false)
  b.rod([0,1.13,0],[0,1.24,0],.088,brass,8,.103,false)
  b.box(0,.153,.157,.312,.067,.241,iron)
  b.box(0,.192,.157,.299,.012,.218,bronze)
  b.rod([0,1.228,0],[0,1.363,0],.098,iron,8,.185,false)
  b.sphere(0,1.478,0,.213,.225,.172,shell,10,6)
  b.rod([0,1.351,0],[0,1.373,0],.191,bronze,10,.192,false)
  b.rod([-.221,1.444,0],[.221,1.444,0],.056,brass,7)
  b.box(0,1.414,.161,.133,.126,.031,brass)
  b.box(0,1.441,.181,.069,.013,.015,rubber)
  b.rod([0,1.395,.169],[0,1.395,.201],.021,iron,7)
  for(const s of [-1,1]) {
    b.rod(lens(s,-.201,1.52),lens(s,-.095,1.52),.073,iron,7,.078,false)
    b.rod(lens(s,-.208,1.52),lens(s,-.2,1.52),.063,glass,7)
    b.rod(lens(s,.122,1.523),lens(s,.203,1.523),.052,brass,7,.044,false)
    b.rod(lens(s,.196,1.523),lens(s,.224,1.523),.045,rubber,7)
    b.rod(lens(s,.224,1.523),lens(s,.228,1.523),.025,glass,7)
    b.beam([s*.158,1.512,.021],[s*.256,1.512,.021],.039,.043,brass)
    b.beam([s*.16,1.346,.028],[s*.244,1.34,.031],.039,.043,brass)
    b.beam([s*.241,1.339,.031],[s*.258,1.523,.021],.045,.048,iron)
  }
  b.pop()
}


// Fixed tidal ladders. The clear width between the returned grab irons
// is wider than a player's shoulders. Wear is concentrated on the grips
// and the middle of each tread, leaving ochre paint on the ends.
function ladder(ctx,b,x) {
  const yellow={kind:'paint',color:0xeab057}
  const worn={kind:'zinc',color:0xaba69b}
  const rust={kind:'iron',color:0x754034}
  const wet={kind:'iron',color:0x405555}
  b.push(x,0,0)
  for(const s of [-1,1]) {
    const a=s*.56
    b.box(a,.027,-134.677,.222,.055,.25,blue)
    b.rod([a,.043,-134.677],[a,.121,-134.677],.088,bronze,7,.069,false)
    b.rod([a,.1,-134.677],[a,.79,-134.677],.047,yellow,6,.047,false)
    // A continuous return with rings exactly matching the two uprights.
    const ring=(i,j)=>{
      const theta=i*Math.PI/8,phi=j*Math.PI/3
      const r=.2315+.047*Math.cos(phi)
      return [a+.047*Math.sin(phi),.79+r*Math.sin(theta),-134.9085+r*Math.cos(theta)]
    }
    for(let i=0;i<8;i++)for(let j=0;j<6;j++) {
      const scuffed=i>=2&&i<=5&&(j===0||j===5||i===3||(x+i+j)%5===0)
      b.quad(ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j),scuffed?worn:yellow)
    }
    b.rod([a,.79,-135.14],[a,-.137,-135.14],.047,yellow,6,.047,false)
    b.rod([a,-.137,-135.14],[a,-3.889,-135.14],.047,blue,6,.042,false)
    for(const y of [-.33,-1.67,-3.01]){
      b.box(a,y,-135.024,.178,.271,.05,y< -2?wet:rust)
      b.box(a,y,-135.089,.084,.067,.164,iron)
      b.rod([a,y+.087,-135.05],[a,y+.087,-135.072],.022,worn,6)
    }
    ctx.disc(x+a,walkY+.5,-134.677,.088,1.02)
  }
  for(let i=0;i<11;i++){
    const y=-.323-i*.335
    b.box(0,y,-135.14,1.12,.06,.076,i>7?wet:i%3?yellow:bronze)
    if(i<8) {
      const center=.047*Math.sin(x+i*2),w=.22+.04*Math.sin(x*.3+i)
      const left=center-w,right=center+w
      b.quad([left,y+.033,-135.11],[right,y+.033,-135.12],
        [right+.025,y+.033,-135.182],[left-.028,y+.033,-135.182],worn)
      b.quad([left-.028,y+.033,-135.182],[right+.025,y+.033,-135.182],
        [right-.063,y-.024,-135.182],[left+.045,y-.012,-135.182],worn)
      b.tri([left-.115,y+.016,-135.182],[left-.019,y+.005,-135.182],[left-.045,y-.008,-135.182],rust)
    }
  }
  b.pop()
}

// Long rails crossing the camera plane lose depth precision. Split at
// every eighth post and keep the gold inlay continuous around the joins.
const profile=[[-.058,1.058],[.058,1.058],[.058,1.14],[.043,1.154],[-.043,1.154],[-.058,1.14]]

function fittings(ctx,b,rails,run,spans){
  const {left,right,avenues}=run
  b.push(0,walkY,0)
  const z=-134.68
  const uv=[balusters(0,1),balusters(1,1),balusters(1,0),balusters(0,0)]
  for(const [start,stop] of guardRuns(left,right,ctx.crossing,run.breaks)) {
    const count=Math.ceil((stop-start)/4)
    const step=(stop-start)/count
    ctx.box((start+stop)*.5,walkY+.575,z,stop-start,1.15,.144)
    for(let i=0;i<count;i+=8) {
      const x=start+i*step,end=Math.min(x+8*step,stop)
      for(let k=0;k<profile.length;k++) {
        const [a,h]=profile[k],[c,y]=profile[(k+1)%profile.length]
        b.quad([x,h,z+a],[end,h,z+a],[end,y,z+c],[x,y,z+c],k>1&&k<5?bronze:iron)
      }
      spans.push({end:b.indexCount,bounds:bounds((x+end)*.5,z,(end-x)*.5,.1,1.16)})
    }
    for(let i=0;i<=count;i++) {
      const x=start+i*step
      if(ctx.crossing&&(i===0||i===count)) {
        b.box(x,.589,z,.171,1.178,.17,blue)
        b.box(x,1.189,z,.21,.058,.21,bronze)
      } else b.box(x,.565,z,.108,1.13,.125,blue)
      spans.push({end:b.indexCount,bounds:bounds(x,z,.11,.11,1.23),range:178})
      if(i<count)rails.quad([x,walkY+.052,z],[x+step,walkY+.052,z],
        [x+step,walkY+1.122,z],[x,walkY+1.122,z],{kind:'iron',color:0xffffff},uv)
    }
  }
  for(const x of run.ladders) {
    if(x<left||x>right)continue
    ladder(ctx,b,x)
    const box=bounds(x,-134.9,.71,.4,1.1)
    box.min.y=walkY-3.95
    spans.push({end:b.indexCount,bounds:box,range:147})
  }
  const {lampStart:first,lampStep:step}=run
  const start=first+Math.ceil((left-first)/step)*step
  const lamps=ctx.lanterns??=[]
  for(let slot=start;slot<=right;slot+=step) {
    const x=run.lamp(slot)
    if(!Number.isFinite(x))continue
    lantern(b,x,run.color(x))
    lamps.push([x,walkY+4.107,-134.12,run.color(x)])
    spans.push({end:b.indexCount,bounds:bounds(x,-134.12,.38,.38,4.5),range:ctx.borough?395:0})
    ctx.disc(x,walkY+2.2,-134.12,.17,4.4)
    ctx.contact(x,walkY,-134.12,.58,.51,.54)
  }
  for(const [x,site] of run.seats) {
    if(x<left||x>right)continue
    bench(b,x,site)
    spans.push({end:b.indexCount,bounds:bounds(x,-133.11,1.06,.51,1),range:202})
    ctx.box(x,walkY+.455,-133.11,2,.91,.63)
    ctx.contact(x,walkY,-133.13,1.39,.57,.7)
  }
  for(const [x,yaw] of run.viewers) {
    if(x<left||x>right)continue
    viewer(b,x,yaw)
    spans.push({end:b.indexCount,bounds:bounds(x,-133.97,.38,.38,1.73),range:113})
    ctx.disc(x,walkY+.84,-133.97,.215,1.68)
    ctx.contact(x,walkY,-133.97,.51,.59,.69)
  }
  // Guard the brick walk from turning vehicles, keeping each cut clear.
  const bollard=(x,z)=>{
    b.rod([x,0,z],[x,.67,z],.146,blue,6,.117,false)
    b.rod([x,.665,z],[x,.729,z],.12,bronze,6,.12,false)
    b.rod([x,.724,z],[x,.821,z],.123,iron,6,0,false)
    spans.push({end:b.indexCount,bounds:bounds(x,z,.19,.19,.9),range:173})
    ctx.disc(x,walkY+.41,z,.143,.82)
    ctx.contact(x,walkY,z,.4,.41,.65)
  }
  for(const center of avenues) {
    for(const offset of [-8,-3,3,8])bollard(center+offset,-127.33)
  }
  // And the paving behind the walk (band) along its kerb.
  if(run.band)for(let x=left+3;x<right-1;x+=9)bollard(x,-126+run.band-.6)
  b.pop()
}

function esplanade(ctx,map,runs){
  const b=new Batch(),rails=new Batch(), spans=[]
  for(const run of runs)fittings(ctx,b,rails,run,spans)
  const guard=rails.build(ctx,{name:'Esplanade • Iron tracery',map,alphaTest:.28,shadow:false})
  const fixtures=b.build(ctx,{name:'Esplanade • Watch lights'})
  return [guard,clip(fixtures,spans)]
}

// One run of the river walk (see riverRun) as concrete() lays the city's:
// the walk in the paving atlas, the railing's tracery cut from it, and the
// fittings. Still in the quay's frame: lamplight() the walk, then turn
// all three into place. ctx takes the run's colliders as the city's does.
export function riverWalk(ctx,run,random=rng(1904)) {
  const walk=new Batch(),fixtures=new Batch(),rails=new Batch(),spans=[]
  promenade(ctx,walk,random,run,spans)
  fittings(ctx,fixtures,rails,run,spans)
  return {walk,fixtures,rails}
}

// The three materials of the river walk, as the city's are made (more:
// another map's own options, its air).
export function walkMaterials(ctx,map,more={}) {
  const make=options=>ctx.material({opacity:1,transparent:false,depthWrite:true,...options,...more})
  return {
    walk:make({name:'Concrete • Curbs and crossings',map,shadow:false,side:FrontSide,alphaTest:0}),
    rails:make({name:'Esplanade • Iron tracery',map,shadow:false,side:DoubleSide,alphaTest:.28}),
    fixtures:make({name:'Esplanade • Watch lights',side:DoubleSide,alphaTest:.42})
  }
}

function bounds(x,z,w,d,h=.13) {
  return new Box3(new Vector3(x-w,walkY-.22,z-d),new Vector3(x+w,walkY+h,z+d))
}

// Retain a single draw for disconnected visible blocks. Only touch the
// index buffer if the view has gained or lost an edge or its detail.
function clip(mesh,spans) {
  const index=mesh.geometry.index.setUsage(DynamicDrawUsage)
  const source=index.array.slice()
  let start=0
  for(const span of spans) {
    span.full=source.subarray(start,span.end)
    span.far=span.top?source.subarray(start,span.top):null
    span.indices=span.full
    start=span.end
  }
  const groups=ranges(spans,32,(box,span)=>box.union(span.bounds))
  return (view,eye)=>{
    let change=false
    for(const group of groups) {
      const active=view.intersectsBox(group.box)
      if(!active&&!group.active)continue
      group.active=active
      for(let i=group.start;i<group.end;i++) {
        const span=spans[i]
        let selected=null
        if(active&&view.intersectsBox(span.bounds)) {
          const d=span.bounds.distanceToPoint(eye)
          if(!span.range||d<span.range)selected=span.far&&d>145?span.far:span.full
        }
        if(selected!==span.indices) {
          change=true
          span.indices=selected
        }
      }
    }
    if(!change)return
    let n=0
    for(const {indices} of spans) {
      if(!indices)continue
      index.array.set(indices,n)
      n+=indices.length
    }
    mesh.visible=n>0
    mesh.geometry.setDrawRange(0,n)
    index.clearUpdateRanges()
    if(n)index.addUpdateRange(0,n)
    index.needsUpdate=true
  }
}

function edgesAndReturns(b,h,style) {
  crossing(b,-h-.75,style)
  crossing(b,h+.75,style)
  const top=corner(b,h)
  straight(b,-h+.5,h-.5)
  apron(b,-h-.75)
  apron(b,h+.75)
  // The inside edge shows through at the mouths of alleys.
  b.quad([h,-.2,0],[-h,-.2,0],[-h,0,0],[h,0,0],
    {kind:'stone',color:0x908692},[lip(0,1),lip(1,1),lip(1,0),lip(0,0)])
  return top
}

// A moving set of pavements shares the same two meshes. The distant one
// preserves the curb line all the way to the river. The near one restores
// ramp faces and returns, joint lines, ironwork and painted details.
const detailRange=235

function instances(ctx,geo,material,name,count,variant=false) {
  const mesh=new InstancedMesh(geo,material,count)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.count=0
  const matrix=mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  const attributes=[matrix]
  let tone,code
  if(variant) {
    tone=new InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage)
    code=new InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(DynamicDrawUsage)
    mesh.instanceColor=tone
    geo.setAttribute('pattern',code)
    attributes.push(tone,code)
  }
  ctx.scene.add(mesh)
  const old=[]
  let n=0,first=count
  return {
    add(item) {
      if(old[n]!==item) {
        old[n]=item
        matrix.array.set(item.matrix,16*n)
        if(variant) {
          tone.array.set(item.tone,n*3)
          code.array.set(item.pattern,n*4)
        }
        if(first>n)first=n
      }
      n++
    },
    update() {
      mesh.visible=n>0
      mesh.count=n
      if(first<n)for(const attribute of attributes) {
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(first*attribute.itemSize,(n-first)*attribute.itemSize)
        attribute.needsUpdate=true
      }
      n=0
      first=count
    }
  }
}

// Negative UVs mark individual flags in the shared form. Swap their
// atlas samples at the vertex so cellar doors, chalk and meter plates
// can appear independently of the five concrete pours on each course.
export const patterns=`
  float ratio=length(instanceMatrix[0].xz);
  // Stretch the long pour but retain the ramp width and corner radius.
  if(abs(position.x)>=27.5)wp.xz+=instanceMatrix[0].xz*((1.-ratio)/ratio)*sign(position.x)*(abs(position.x)-28.);
  bool flags=vUv.y>=2.;
  if(flags)vUv.y-=2.;
  if(vUv.x>1.) {
    vUv.x-=2.;
  } else if(pattern.x<0.) {
    // A hand-set flagstone course supplies its own surface. Collapse
    // just the stock flags, preserving the shared curbs and corner.
    if(flags)wp=instanceMatrix[3].xyz;
    pigment=color;
    if(surface.x==3. && pattern.x< -1.5)pigment*=vec3(.898,.592,.584);
  } else if(vUv.x<0.) {
    float slot=floor(-vUv.x*.5);
    float tile=slot<.5 ? pattern.x : slot<1.5 ? pattern.y : slot<2.5 ? pattern.z : floor(pattern.w*.125);
    vec2 span=vec2(slot>1.5 && slot<2.5 ? 512. : 256.,256.);
    vec2 st=vec2(-vUv.x-slot*2.-.5,vUv.y);
    vec2 origin=vec2(mod(tile,8.),floor(tile*.125))*256.;
    vUv=(origin+3.+(span-6.)*st)/2048.;
    vUv.y=1.-vUv.y;
  } else if (vUv.y>.25) {
    float page=floor(vUv.x*2.)+2.*floor((1.-vUv.y)*8.);
    float bank=page>=6.?6.:0.;
    float pick=bank+mod(page-bank+mod(pattern.w,8.),5.);
    vUv+=vec2((mod(pick,2.)-mod(page,2.))*.5,(floor(page*.5)-floor(pick*.5))*.125);
  }`

export function form() {
  const b=new Batch()
  const slot=i=>(s,t)=>[-2*i-.5-s,t]
  const random=rng(98755)
  pour(b,random,-28,-14,0)
  quad(b,-14,-10,0,2,slot(2))
  pour(b,random,-10,4,0)
  quad(b,4,6,0,2,slot(0))
  pour(b,random,6,28,0)
  pour(b,random,-27.5,-18,2,true)
  quad(b,-18,-16,2,3.97,slot(3))
  pour(b,random,-16,10,2,true)
  quad(b,10,12,2,3.97,slot(1))
  pour(b,random,12,27.5,2,true)
  const start=b.indexCount
  edgesAndReturns(b,28,paint)
  const geo=b.geometry(),uv=geo.attributes.uv
  // Mark flagstone vertices separately from the reusable edge profile.
  const end=geo.index.getX(start)
  for(let i=0;i<end;i++)uv.setY(i,uv.getY(i)+2)
  return geo
}

// A face's paving: the shared form stretched along it, its tone and the
// flags and castings it shows (pattern). Another map's face carries its
// own address ({seed, area}: no entrance, forecourt or chalk from the
// k/j table).
export function layOut(edge,box,custom) {
  const {k,j,x,z,length,yaw,cafe,works,shelter,face,address}=edge
  const random=rng(address?address.seed:11437+k*35357+j*461+face.charCodeAt(0)*93313)
  const area=address?address.area:districtName(k,j)
  const tone=edge.outer?districts[area].tone:[1,1,1]
  const value=.94+.06*random()
  const cellar=!cafe&&random()<(area==='docks'?.61:.24)
  const slot=works||random()<.13?63:cellar?random()<.55?20:21:Math.floor(random()*20)
  const cap=works||shelter||random()<.18?62:24+Math.floor(random()*20)
  const other=cap!==62&&!edge.trees.some(x=>Math.abs(x+17)<2)&&random()<.27?62:24+Math.floor(random()*20)
  const chalk=(!address&&!works&&!cafe&&!shelter&&j>7&&(k<-2||k>4)&&random()<.115)
  const pair=chalk?60:Math.floor(random()*10)*2
  const matrix=new Matrix4().makeRotationY(yaw).scale(new Vector3(length/56,1,1)).setPosition(x,walkY,z)
  return {box,matrix:matrix.elements,tone:tone.map(c=>c*value),
    pattern:[custom?(custom===paint?-1:-2):slot,cap,pair,other*8+Math.floor(random()*5)]}
}

// The distant walk: two plain courses in place of the form.
export function overview() {
  const b=new Batch()
  // Pick neutral panels so the LOD never magnifies a stain or a utility cut.
  const neutral=i=>{
    const slab=tile(i,4)
    return (s,t)=>{const [u,v]=slab(s,t);return [u+2,v]}
  }
  quad(b,-28,30,0,2,neutral(4))
  quad(b,-30,32,2,4,neutral(28))
  return b.geometry()
}

function streetForms(ctx,map,sites) {
  const material=ctx.material({map,side:FrontSide,alphaTest:0,bendDecl:'attribute vec4 pattern;',bend:patterns})
  // A face's farthest corner is less than 48 m from its block centre.
  const capacity=4*Math.ceil(2*(detailRange+48)/74)**2
  const near=instances(ctx,form(),material,'Concrete • Borough crossings',capacity,true)
  const far=instances(ctx,overview(),material,'Concrete • Distant walks',sites.length,true)
  const groups=ranges(sites,12,(box,site)=>box.union(site.box))
  return (view,eye)=>{
    for(const group of groups) {
      if(!view.intersectsBox(group.box))continue
      for(let i=group.start;i<group.end;i++) {
        const item=sites[i]
        if(!view.intersectsBox(item.box))continue
        if(item.box.distanceToPoint(eye)>=detailRange)far.add(item)
        else near.add(item)
      }
    }
    near.update()
    far.update()
  }
}

export function concrete(ctx,edges) {
  const random=rng(677)
  const map=pavingAtlas(ctx.low,ctx.crossing), b=new Batch()
  const area=grid(ctx.borough), pits=treePits(ctx.borough)
  const streetSpans=[],sites=[], run=riverRun(area,ctx.crossing,pits)
  promenade(ctx,b,rng(1904),run,streetSpans)
  const quay=bounds((area.left+area.right)*.5,-130.5,(area.right-area.left)*.5+1,4.65)
  quay.min.y=walkY-4
  quay.max.y=walkY+4.5
  for(const edge of edges) {
    const {x,z,yaw,length,trees,face,k,j,outer}=edge
    const h=length/2
    const ns=face==='N'||face==='S'
    const box=bounds(x,z,ns?h+4:4,ns?4:h+4)
    ctx.solid(x+2*Math.sin(yaw),walkY-.1,z+2*Math.cos(yaw),
      ns?length+8:4,.2,ns?4:length,{grip:false,tag:'sidewalk'})
    if(edge.borough && entrances[k+'/'+j+'/'+face]===undefined) {
      sites.push(layOut(edge,box))
      continue
    }
    b.push(x,walkY,z,yaw)
    const chalk=face==='S' && ((k===0&&j===0)||(k===1&&j===2)||(k===-2&&j===1))
    const paving=pavement(k,j,face,outer)
    if(paving.plaza)forecourt(b,random,h,paving,trees)
    else {
      if(paving.second===undefined)pour(b,random,-h,h,0,false,[],chalk,paving)
      else {
        const split=(paving.site+paving.second)*.5
        pour(b,random,-h,split,0,false,[],false,paving)
        pour(b,random,split,h,0,false,[],false,{...paving,site:paving.second})
      }
      pour(b,random,-h+.5,h-.5,2,true,trees,false,paving)
    }
    const style=random()<.46 ? {kind:'paint',color:0xe59795} : paint
    const top=ctx.borough?0:edgesAndReturns(b,h,style)
    if(ctx.borough)sites.push(layOut(edge,box,style))
    streetSpans.push({top,end:b.indexCount,bounds:box,range:ctx.borough?detailRange:0})
    if(paving.motif) {
      devices(b,paving)
      streetSpans.push({end:b.indexCount,bounds:box,range:58})
    }
    b.pop()
  }
  const walk=b.build(ctx,{name:'Concrete • Curbs and crossings',map,shadow:false,side:FrontSide,alphaTest:0})
  lamplight(walk.geometry,run)
  const showPits=treeFrames(ctx,map,pits)
  const showForms=ctx.borough?streetForms(ctx,map,sites):null
  const [guard,showQuay]=esplanade(ctx,map,[run])
  const showWalk=clip(walk,streetSpans)
  const view=new Frustum(), vp=new Matrix4()
  ctx.tick((t,dt,camera)=>{
    camera.updateWorldMatrix(true,false)
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    showWalk(view,camera.position)
    if(showForms)showForms(view,camera.position)
    showPits(view,camera.position)
    showQuay(view,camera.position)
    guard.visible=view.intersectsBox(quay)
  })
}
