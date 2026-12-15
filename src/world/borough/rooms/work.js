import { wall } from './paint.js'
import { cafe, drape, shade, voile } from './cloth.js'
import { beam, lamp, pendant, task } from './light.js'
import { books, bottle, cabinet, door, mug, pile, pot, print, shelf, vine } from './things.js'
import { profile } from './company.js'

// Factory floors. The services pass overhead, with apricot on one edge
// and black rivets picking out the connections on a few lengths of pipe.
function races(p,y) {
  const { rect, ink, w, random } = p
  rect('#2d153655',-9,y-1,w+18,10)
  rect(ink,-9,y,w+18,4)
  rect('#8c5551',-9,y,w+18,.9)
  rect('#281334d0',-9,y+6,w+18,1)
  const x=8+random()*21
  for(let i=x;i<w;i+=37) {
    rect(ink,i,y-2,2.8,8)
    rect('#ffb178',i,y-1,1,1)
  }
}

function stoneware(p) {
  const { rect, path, line, oval, ink, pen, at, random } = p
  wall(p,'ochre',64,38)
  rect('#542339cc',82,1,62,112)
  // Forms on drying racks.
  for (let i=0; i<4; i++) {
    const y=31+i*22
    for (let j=0;j<4;j++) at(91+j*11,y,.66+random()*.38,()=>{
      path(i%2 ? '#bd634b' : '#d08759','M-4 0 Q-8 -6 -4 -9 L-4 -13 H4 V-9 Q8 -6 4 0Z')
      oval(ink,-.5,-13,4,1)
      line('#ffbc727d',1,-4,-8,-4,-5)
    })
    shelf(p,78,y,62)
  }
  races(p,4)
  beam(p,53,20,35,66)
  pendant(p,53,20,1.07,0)
  // At the wheel, elbows braced.
  path(ink,'M6 104L6 72Q8 56 31 44L37 42 48 49 55 63 63 70 55 72 39 65 37 79 52 92 58 107Z')
  profile(p,45,40,.97,1,false,.53)
  path('#35605e','M23 48L34 43 41 46Q30 62 43 73L36 83 28 71 27 58 14 64Z')
  pen('#e78c63',1.1,'M22 48L35 43 M49 52L55 63 63 70')
  rect(ink,53,78,30,3)
  rect(ink,62,81,11,29)
  oval('#bd634c',67,77,12,1.5)
  path('#9a4141','M63 77 Q59 70 64 67V63 H71V67Q76 70 72 77Z')
  oval(ink,67,63,4,.8)
  path(ink,'M29 59L35 56 43 70 60 68 65 66 65 70 43 75 38 74Z')
  rect('#201831',-9,86,25,24)
  bottle(p,5,86,1.13)
}

function boltRoom(p) {
  const { rect, line, oval, ink, at, fade, random } = p
  wall(p,'plum',91,32)
  door(p,76,39,17,'#f8b96a')
  rect('#1e1b38',12,-6,4,112)
  line(ink,1.4,11,47,72,47)
  for(let i=0;i<8;i++) {
    const color=['#a74452','#37616a','#844360','#cb7450'][i%4]
    at(i*11+2,106,1,()=>{
      const top=-31-random()*30
      rect(fade(-5,0,5,0,ink,color,ink),-5,top,10,-top+2)
      oval(color,0,top,5,1.6)
      oval(ink,0,top,1.6,.86)
      line('#fbbf8983',.8,-4,top+2,-4,top+9)
      if(i%2) rect('#fbe0ae90',-3.4,top+16,6,6)
    },false,i<5?-.06:.14)
  }
  races(p,7)
  pendant(p,54,30,1.27,3)
  pendant(p,97,21,.7,3)
  drape(p,true,26,'#633250',.71)
}

function boiler(p) {
  const { rect, oval, line, path, ink, pen, fade } = p
  wall(p,'mint',49,33)
  rect('#25404fbb',59,23,75,95)
  for (let i=0; i<3; i++) {
    const x=4+16*i
    rect(fade(x,0,x+13,0,ink,'#76616a','#283546'),x,-5,13,115)
    rect('#201b37',x-1,27+7*i,15,4)
    rect('#9f6f5d',x,27+7*i,13,1)
  }
  rect('#1e192f',70,29,43,39)
  oval('#426368',91,49,17)
  for (let i=0;i<5;i++) p.at(91,49,1,()=>{
    path(ink,'M0 0Q-1 -18 8 -13Q14 -7 0 2Z')
  },false,i*Math.PI*.4)
  oval('#a15c4c',91,49,3.5)
  for(let i=0;i<5;i++) rect('#2118319c',71,34+6*i,40,.73)
  rect('#bafcd9',57,14,40,2.4)
  p.glow('#bdffe0ae',74,17,22)
  races(p,3)
  profile(p,50,47,.79,5)
  path(ink,'M41 90V57L50 51 58 54 64 68 69 67 72 71 60 73 57 69 58 100 40 102Z')
  pen('#e39655',1,'M40 62L56 63 60 69')
  line('#efaf66',.95,45,45,57,45)
  line(ink,2.5,-9,76,144,76)
  for(let i=0;i<6;i++) rect(ink,5+i*25,77,1.7,34)
}

function drawingOffice(p) {
  const { ink, rect, path, line, poly, pen } = p
  wall(p,'bone',66,61)
  rect('#382841a6',18,18,43,36)
  rect('#e1af89',20,19,38,32)
  for (let i=0;i<3;i++) rect('#c6785d',26+i*9,23,6,24)
  line('#6d5d65',1,23,35,58,35)
  pendant(p,41,24,.87)
  pendant(p,102,31,1.13)
  // Two people leaning over a model.
  path(ink,'M-9 106L-2 72 11 48 28 43 37 55 43 70 61 77 59 80 39 76 29 68 23 85 20 107Z')
  profile(p,33,40,.94,0,false,.32)
  path('#7a4153','M2 70L13 49 26 43 31 50 22 60 17 81 -6 84Z')
  path('#43203a','M78 107L85 60 92 51 112 57 130 106Z')
  profile(p,91,46,.94,2,true,.29)
  pen('#cd6c51',1,'M97 54L113 56 119 77')
  poly(ink,0,82,135,80,135,88,-7,91)
  for (let i=0; i<4; i++) {
    const x=47+i*7, y=[72,65,57,68][i]
    rect('#d08861',x,y,7,82-y)
    poly('#7d4353',x,y,x+3,y-3,x+3,79,x,82)
    rect('#854351',x+4,y+3,2,.8)
  }
  task(p,100,82,1.3,true)
  pile(p,12,81,23,4)
  rect(ink,26,88,4,21)
  rect(ink,110,88,5,21)
}

function wired(p) {
  const { rect, line, ink, poly, fade } = p
  wall(p,'jade',36,49)
  rect('#3d213ed9',46,10,31,91)
  rect('#71948980',79,-9,66,121)
  rect('#f5ecac',15,24,31,2)
  poly(fade(0,20,0,80,'#7f9f91e2','#597b7a96'),-8,-7,142,-7,141,89,-9,69)
  for(let i=-11;i<18;i++) {
    const u=i*9
    line('#25163374',.8,u,-8,u+78,110)
    line('#26122d55',.6,u,-8,u-78,110)
  }
  // Paper patch held to the mesh with a cross of tape.
  poly('#ca8258c9',87,24,114,20,121,52,91,55)
  line('#c1946e',5,85,24,119,17)
  line('#79435e',2.5,91,23,116,55)
  line('#5b374a',2,88,50,115,22)
  rect(ink,33,-7,3,119)
  rect('#3a2234',-8,81,151,3)
}

function umbrella(p) {
  const { ink, path, rect, line, poly, oval, fade, glow } = p
  wall(p,'lilac',73,41)
  rect('#261d3996',-7,-7,44,119)
  rect('#e89f8380',85,5,34,110)
  line(ink,2.1,19,46,19,76,7,107)
  line(ink,1.4,19,76,36,104)
  path(fade(15,20,56,58,'#382849','#b35c6f','#ffe9a5'),
    'M17 15Q-2 35 20 57Q37 68 56 50Z')
  line('#56345c',.84,16,15,32,52,56,50)
  poly(ink,13,45,26,30,39,42,21,56)
  oval('#fff2b7',38,32,5.8,6)
  glow('#fdd38bb0',43,30,22)
  // Tripod camera, looking across the studio.
  line(ink,1.7,56,107,72,74,87,108)
  line(ink,1.4,72,66,72,105)
  rect(ink,66,55,13,13)
  rect(ink,75,57,13,9)
  rect('#703c4b',80,57,2,9)
  rect(ink,86,56,3,11)
  rect('#31203b',68,52,7,5)
  stool(p,105,77,1.16)
  drape(p,true,14,'#332544',.78)
}

function stool(p,x,y,s=1) {
  const { at, line, oval, ink } = p
  at(x,y,s,()=>{
    line(ink,1.8,-10,30,-7,0,7,0,10,30)
    line(ink,1,-9,16,9,16)
    oval(ink,0,0,11,2.7)
    oval('#994e52',0,-1,10.5,1.32)
  })
}

function loft(p) {
  const { line, rect, ink, poly } = p
  wall(p,'glass',88,43)
  door(p,76,28,34,'#ffc374')
  rect('#293550b3',-7,-7,53,119)
  for(const x of [15,60,114]) {
    rect(ink,x,-8,5,119)
    line('#411f3a',3,x,12,x+28,57)
  }
  races(p,9)
  for(const [x,y,s] of [[22,41,1.06],[51,34,.87],[78,29,.73],[101,26,.6]]) {
    beam(p,x,y,24*s,58*s,'#a7fff0')
    pendant(p,x,y,s,0,'#c5ffe4')
  }
  poly('#18172f84',-7,91,141,82,142,110,-7,111)
}

function printWorks(p) {
  const { rect, path, oval, line, ink, fade } = p
  wall(p,'pine',91,35)
  races(p,13)
  rect('#392136b1',8,6,7,106)
  pendant(p,83,30,.94)
  pendant(p,40,24,.81)
  rect('#284153',16,57,79,49)
  // Oversized paper rolls and a thin white web running over the press.
  rect(fade(37,43,37,73,'#613752','#fbce96','#a3635c'),29,43,40,33)
  oval('#6b4659',27,59,15,16)
  oval('#d0835c',27,59,12)
  oval(ink,27,59,5)
  line('#fff4cb',1.8,37,46,63,46,77,64,105,64)
  path(ink,'M-7 105V69L3 68 16 86H75L69 52H92L96 96H143V110Z')
  rect('#446b64',74,53,16,23)
  for(let i=0;i<4;i++) oval(i===1?'#f6944b':ink,79+i%2*7,61+(i>>1)*9,1.7)
  for(let i=0;i<6;i++) {
    const y=91-i*6, x=93+i%2*5
    rect(i%3 ? '#b78669':'#d8996b',x,y,33,5)
    rect('#723949',x,y+3,22,.8)
  }
}

function highShelves(p) {
  const { rect, ink, line, path } = p
  wall(p,'cider',82,46)
  rect('#402544bf',-9,18,49,91)
  for (let i=0; i<4; i++) {
    books(p,-9,38+i*19,43,15)
    shelf(p,-8,38+i*19,49)
  }
  for (let i=0;i<9;i++) line('#552744',2,20+i*2,98-i*9,42+i*2,98-i*9)
  line(ink,3,18,110,42,0)
  line(ink,3,40,110,64,0)
  rect(ink,58,78,87,4)
  line(ink,3,53,107,68,81,85,108)
  line(ink,3,102,108,118,81,132,107)
  for(let i=0;i<5;i++) {
    const x=79+i*5
    line('#854450',4,x,79,x+7,47+i%3*5)
  }
  path('#373653','M75 64L107 62 102 78H80Z')
  pendant(p,89,23,.9,2)
  vine(p,121,20,1.3)
  rect(ink,107,18,32,3)
}

function barre(p) {
  const { path, rect, line, pen, ink, poly } = p
  wall(p,'rose',60,49)
  for (const x of [8,44,79,113]) rect('#ffd58d3d',x,16,27,95)
  line('#6a2544',2,-8,72,142,72)
  rect('#ffe077',8,14,99,1.4)
  // The reflected arms appear first in the mirrors.
  path('#92495793','M32 93 L42 68 38 55 Q30 53 26 44L30 39 36 47Q39 53 51 52L71 47 66 51 52 57 54 74 60 92Z')
  path(ink,'M21 106L29 80 25 69 23 58 14 61 3 66 9 59 22 54 27 51 30 46 34 46 35 50 40 49 50 39 57 37 53 41 44 53 34 59 37 84 34 108Z')
  profile(p,30,42,.79,1)
  path('#42203d','M85 109L88 82 75 55 65 48 56 41 54 38 60 41 69 45 80 48 89 45 103 32 109 31 103 36 91 54 90 68 107 94 112 108Z')
  profile(p,84,41,.92,4,true,-.18)
  poly('#6b3452',76,54,87,48,92,66,76,76,89,75,83,66)
  pen('#f39464',.9,'M89 45L103 32 109 31 M80 48L71 46 62 43')
  beam(p,42,15,40,43,'#fca367')
  drape(p,true,21,'#7b3457')
}

function packing(p) {
  const { rect, line, ink, poly } = p
  wall(p,'bone',33,30)
  door(p,28,37,17,'#fff9b1')
  rect(ink,74,17,72,4)
  rect(ink,112,-5,5,114)
  for(const [x,y,w,h] of [[78,56,32,25],[82,29,23,25],[50,83,46,23],[6,75,39,35],[103,66,32,42]]) {
    rect('#743346',x,y,w,h)
    poly('#4c2038',x,y,x+7,y+1,x+7,y+h,x,y+h)
    line('#eba666',.7,x,y,x+w,y+1)
    rect('#e6b06c89',x+w*.53,y,4,7)
    rect('#e3b282',x+w-9,y+h-10,6,6)
  }
  shade(p,25,'#837074',3)
  voile(p,-9,49,'#cabca1',.42)
}

function industrialBlue(p) {
  const { rect, ink, path, pen, line, oval } = p
  wall(p,'glass',49,41)
  line('#383750',12,17,110,17,29,45,29,45,-8)
  line('#588294',2,14,110,14,26,42,26,42,-8)
  for(let i=0;i<5;i++) {
    const x=25+i*22
    rect(ink,x,77,15,32)
    rect('#6d697f',x,77,15,1.3)
  }
  races(p,14)
  races(p,2)
  rect('#9be1cc',59,27,45,2)
  p.glow('#8bfff080',76,31,23)
  line(ink,1.2,49,19,54,49,57,49,60,17)
  oval(ink,55,49,5.3,6)
  pen(ink,2.3,'M55 53C55 59 61 61 57 64Q52 67 51 61')
  line('#fea55c',1,50,47,57,45)
  path('#2d3344','M86 94V61L97 53H136V102Z')
  for(let i=0;i<5;i++) rect(ink,104,61+i*2.5,16,.8)
  p.glow('#f74e3c92',99,68,6)
  oval('#f96149',99,68,1.7)
}

// Older hotels and offices. Narrow brass accents pick up the light, and
// the same sunburst turns up on a mirror, plasterwork and a chandelier.
function sunburst(p,x,y,r) {
  const { oval, line, ink } = p
  for(let i=0; i<20; i++) {
    const a=i*.1*Math.PI, u=Math.cos(a), v=Math.sin(a)
    const h=i%2 ? r*.76 : r
    line(i%2 ? '#7d3b45' : '#e7a059',1.4,x+u*r*.34,y+v*r*.34,x+u*h,y+v*h)
  }
  oval(ink+'bd',x,y,.43*r)
  oval('#c17450',x,y,.37*r)
  oval('#e9a567',x,y,.27*r)
}

function uplight(p,x,y,scale=1) {
  const { at, poly, ink, line, glow, fade } = p
  at(x,y,scale,()=>{
    poly(fade(0,-4,0,-32,'#ffd06aa2','#ffd88405'),-6,0,-18,-34,18,-34,6,0)
    glow('#ffd27595',0,-3,19)
    poly(ink,-7,-1,7,-1,2,7,0,12,-2,7)
    poly('#ff9147',-6,0,6,0,1,4,-1,4)
    poly('#fff7ad',-5,0,-9,-7,9,-7,5,0)
    line('#b76345',.7,-6,-6,0,3,6,-6)
  })
}

function goldRoom(p) {
  const { rect, path, pen, ink, oval } = p
  wall(p,'cider',54,37)
  for(let i=0;i<7;i++) rect('#74344860',6+i*5,-8,2,120)
  rect('#4d203aa3',42,-8,2,118)
  rect('#ffc67c6b',46,-8,.8,118)
  uplight(p,57,39,1.13)
  path(ink,'M-6 107L-5 81 4 79 4 68Q6 53 20 53Q38 54 39 73L42 83 48 85 49 110Z')
  path('#703449','M7 80Q2 59 18 56Q34 54 36 73L36 79 31 87 16 85Z')
  pen('#cf7053',1,'M6 69 Q6 54 21 55')
  for(let i=0; i<5; i++) oval('#431e3a',14+i%3*7,68+(i>>1)*6,1.1,1.2)
  shelf(p,46,85,48)
  rect(ink,66,87,4,23)
  bottle(p,58,85,1.12)
  drape(p,true,18,'#663040',.42)
}

function bed(p) {
  const { rect, ink, oval, path, pen } = p
  wall(p,'apricot',20,56)
  sunburst(p,56,30,15)
  rect(ink,34,57,60,53)
  rect('#764453',37,60,58,30)
  for (let i=0;i<12;i++) oval(ink,42+i%6*8,65+(i>>2)*8,.84)
  path('#dda282','M18 100L34 78 63 74 78 93 72 103Z')
  pen('#ffdda1',1,'M20 94L34 78 63 74')
  path('#e1b094','M56 98L68 80 91 83V104Z')
  path('#703046','M7 90L57 95Q80 90 92 97V110H15Z')
  lamp(p,18,49,1.11,'#ffe194',32)
  cabinet(p,-9,84,39)
  mug(p,24,84)
  voile(p,70,22,'#e0ada0',.56)
}

function brocade(p) {
  wall(p,'rose',52,58)
  lamp(p,54,56,1.32,'#ffd798')
  voile(p,37,21,'#e9a36e')
  drape(p,false,53,'#af4650',.53)
  drape(p,true,38,'#a74854',.5)
  p.path('#63213de0','M-9 -6H99L83 8Q53 30 20 20L-5 13Z')
  p.pen('#ffc684b6',1.3,'M83 8Q53 30 20 20L-5 13')
}

function mirror(p) {
  const { ink, rect, path, line, poly } = p
  wall(p,'plum',59,32)
  rect('#5e2b42',45,12,31,86)
  rect('#dc946b',47,14,27,81)
  rect('#653f5b',49,16,23,79)
  poly('#efa3847d',49,21,72,16,72,67,49,84)
  // A jacket being fastened.
  path('#50304a','M50 95L50 60 53 52 65 49 71 59 72 95Z')
  profile(p,61,44,.75,5,true)
  line('#d8a471',1,56,54,61,64,67,55)
  path(ink,'M12 109L13 81 8 67 13 46 25 39 36 44 37 58 45 65 40 72 37 106Z')
  profile(p,27,33,1.08,5,false,.18)
  poly('#b77669',31,42,37,45,35,63,32,58,28,44)
  poly('#573553',25,42,29,42,33,64,31,64,19,51)
  line('#e69d6e',1.1,20,46,27,50,23,52,33,64)
  line('#543750',6,18,52,18,67,35,65)
  line(ink,1.3,33,74,35,100)
  uplight(p,8,25,.78)
  voile(p,73,24,'#b0797a')
}

function decanters(p) {
  const { rect, oval, path, line, ink, fade } = p
  wall(p,'pine',24,52)
  for (const x of [19,54]) {
    rect('#522b3c98',x,-7,2,80)
    rect('#ffcb7566',x+3,-5,1,58)
  }
  rect('#321a36',-8,77,104,34)
  for(const [x,y,c] of [[11,76,'#583345'],[27,76,'#aa5c46'],[48,76,'#314048']]) {
    const h=x===27 ? 31 : 22
    p.at(x,y,h/25,()=>{
      path(fade(-5,0,6,0,ink,c,ink),'M-6 0V-11L-2 -16V-21H2V-16L6 -11V0Z')
      oval('#ebaa6a',0,-22,2.7,3.2)
      line('#ffd47a',.77,-4,-3,-4,-11,-1,-15)
      rect('#ffce8357',-3,-13,6,10)
    })
  }
  lamp(p,65,40,.98,'#f7ac5b',38)
  cafe(p,84)
  drape(p,false,10,'#633a54',.62)
}

function dressingRoom(p) {
  const { line, path, pen, ink, oval } = p
  wall(p,'orchid',56,46)
  line(ink,2,18,24,93,24)
  pen(ink,1.1,'M56 23 Q62 17 62 25L59 29 39 37H79L59 29')
  // A beaded evening dress.
  path('#33243f','M42 35L48 34 54 45 66 46 71 35 75 36 69 50 66 61 77 98Q65 103 42 98L53 61 50 50Z')
  path('#774560','M48 42L58 50 72 42 60 58 51 53Z')
  for(let i=0;i<6;i++) {
    line('#b26970',.7,54+2*i,62,48+4*i,98)
    oval('#ffb577',51+3*i,51+Math.sin(i*.72)*4,.95,1.35)
  }
  sunburst(p,19,41,14)
  pot(p,23,88,.85,2)
  cabinet(p,-10,88,51)
  voile(p,-6,19,'#894763')
}

function blackout(p) {
  wall(p,'jade',58,35)
  pot(p,49,100,2.2,1)
  voile(p,-12,47,'#b7bd9e',.89)
  voile(p,36,62,'#d7cab1',.76)
  drape(p,true,18,'#594955',.71)
}

function checkedIn(p) {
  const { rect, pen, oval, ink, path, poly } = p
  wall(p,'bone',20,52)
  door(p,32,31,15)
  lamp(p,20,43,.89,'#ffe099')
  cabinet(p,-7,74,50)
  // Worn suitcase, brass corners, luggage tag, soft hat.
  pen(ink,2,'M55 69L55 62 65 62 65 69')
  rect(ink,38,68,43,34)
  rect('#8c3942',41,70,38,31)
  for(const x of [47,69]) {
    rect('#422033',x,68,4,34)
    rect('#ebaf69',x,73,4,4)
    rect('#fdb977',x+1,72,1,3)
  }
  poly('#e0a763',59,70,62,69,66,79,61,81)
  oval('#2c1935',21,72,15,3)
  path('#6a3a51','M11 71L13 63 Q16 61 19 63 Q26 61 28 63L30 71Z')
  rect(ink,12,68,18,2)
  rect('#49203bab',-7,5,98,5)
  rect('#e2936d',-7,9,99,.9)
}

function transom(p) {
  const { rect, ink, line, pen, oval } = p
  wall(p,'rose',25,51)
  // Tall French doors.
  for(let i=0; i<2; i++) {
    const x=13+i*28
    rect('#583046',x,34,26,81)
    rect('#d9906d',x+2,37,22,73)
    for(let j=0; j<4; j++) rect('#642c4393',x,49+j*15,26,1.15)
    rect('#6e344996',x+12,36,1.2,74)
  }
  pen(ink,1.84,'M13 33Q29 -2 50 15Q60 18 67 33Z')
  for(const x of [23,40,57]) line(ink,1.1,40,32,x,x===40?12:20)
  oval('#ffc77e',40,33,3)
  lamp(p,20,60,.76,'#ffdf8c',59)
  drape(p,true,31,'#983d50',.56)
}

function telegram(p) {
  const { path, ink, line, poly } = p
  wall(p,'cider',37,63)
  uplight(p,27,31,.93)
  profile(p,55,55,1.02,0,true,.38)
  path(ink,'M23 108L30 79Q44 74 49 73L56 59Q78 60 82 84L91 104Z')
  path('#7a374d','M53 63L64 61 69 73 54 86 52 77 38 81 39 76 51 73Z')
  path(ink,'M28 71L35 74 54 70 52 75 34 80 28 76Z')
  poly('#d99769',25,61,42,64,45,79,30,77)
  line('#fad394',.9,25,61,42,64,45,79)
  for(let i=0;i<4;i++) line('#834356',.62,29+i,64+i*2,39+i,66+i*2)
  path(ink,'M62 69L68 72 60 84 43 78 39 72 45 72 58 78Z')
  path(ink,'M31 82L27 76 26 72 29 71 32 72 29 73 29 75 36 80Z')
  line('#ab5356',.84,29,78,33,77)
  drape(p,false,17,'#5f2341')
}

function director(p) {
  const { rect, ink, path, oval, line, pen } = p
  wall(p,'jade',48,31)
  rect('#382747bd',-7,-9,35,122)
  for(let i=0; i<3; i++) {
    books(p,-5,26+i*20,29)
    shelf(p,-6,26+i*20,34)
  }
  path('#331834','M31 90V60Q31 46 44 47Q56 47 55 62V88Z')
  rect('#48324b',36,52,12,26)
  pendant(p,48,18,.92,2)
  // Globe on a brass meridian.
  oval('#325967',67,65,10)
  path('#6a8062','M63 56L66 58 72 58 69 63 74 66 70 67 66 73 63 65 59 60Z')
  line('#e6be77',.9,72,53,62,77,62,84)
  pen(ink,1.9,'M72 53Q87 69 62 77')
  oval(ink,62,84,6,1.8)
  pile(p,20,84,21)
  cabinet(p,-9,84,106)
}

function doNotDisturb(p) {
  const { ink, path, line, rect, oval } = p
  wall(p,'lilac',51,66)
  // Looking through a screen of long vertical flutes.
  for(let i=0;i<8;i++) {
    const x=7+i*10
    rect('#43244287',x,-7,1.4,64-i*.6)
    rect('#ffb7726a',x+1,-7,.8,63-i*.6)
    rect('#412142ab',x-1,54-i*.6,4,3)
  }
  rect('#4120429f',-8,58,102,4)
  rect('#ef8b6523',-8,58,102,1)
  cabinet(p,-8,90,101)
  lamp(p,22,70,.69,'#ffb176',29)
  path('#a13547','M47 89L52 76 70 77 76 89Z')
  path(ink,'M46 78Q46 70 61 71Q79 71 76 79L69 78 69 75 53 75 52 79Z')
  oval('#e5735a',61,83,5.5,4.1)
  oval(ink,61,83,3.5,2.9)
  p.pen(ink,1.15,'M47 77 Q37 78 42 90T38 106')
  line('#e74b53',.8,49,73,67,72)
  rect('#c69782',34,85,9,4)
  drape(p,true,11,'#52263d')
}

// The long office windows read together as a strip. Finish the ceiling
// at the same level across adjoining bays. Keep the furniture below it.
function ceiling(p,palette,x,y,light='#fcffd7') {
  wall(p,palette,x,y,112)
  const { w, rect, poly, line, glow } = p
  rect('#252038a8',-9,-8,w+18,25)
  rect('#2d1837a5',-9,16,w+18,3)
  rect(light+'7c',-9,19,w+18,1)
  rect('#1916314f',-9,88,w+18,22)
  rect('#20183261',-9,87,w+18,1.3)
  for(let i=0; i<3; i++) {
    const u=w*(i*.47+.05)
    line('#19163778',1.1,u,15,u+(u-w*.5)*.3,-6)
  }
  const a=x*.72+w*.12
  poly(light,a-23,6,a+22,6,a+17,11,a-18,11)
  glow(light+'6f',a,9,20)
}

function desk(p,x,y,w) {
  const { rect, ink } = p
  rect(ink,x,y,w,4)
  rect('#bd8461',x,y,w,1)
  for(const u of [x+6,x+w-9]) rect(ink,u,y+3,3,45)
}

function chair(p,x,y,scale=1) {
  const { at, path, rect, line, ink } = p
  at(x,y,scale,()=>{
    path(ink,'M-12 1L-14 -25Q-13 -29 -3 -29H8Q14 -28 13 -22L10 -5 16 -4 15 0Z')
    path('#3b314a','M-11 -4L-12 -26Q-4 -28 11 -26V-22L9 -12Z')
    line('#60374c',1,-10,-21,7,-21)
    rect(ink,-2,0,4,11)
    line(ink,1.5,-11,12,0,9,11,12)
  })
}

function monitor(p,x,y,s=1,on=false) {
  const { rect, at, line, ink, glow } = p
  at(x,y,s,()=>{
    rect(ink,-15,-25,30,19)
    if(on) {
      rect('#65b6cf',-13,-24,26,16)
      rect('#bedde7',-10,-21,18,11)
      for(let i=0;i<3;i++) line('#5577a4',.88,-8,-19+i*3,6-i*1.4,-19+i*3)
      glow('#93ebffa7',0,-16,22)
    } else {
      rect('#32243d',-11,-21,20,11)
      rect('#785263',-6,-18,11,.5)
    }
    rect(ink,-2,-8,4,7)
    rect(ink,-8,-1.7,16,2)
  })
}

function pinup(p) {
  const { rect, ink, path, line, poly } = p
  ceiling(p,'bone',67,61)
  rect('#603442b5',8,28,78,37)
  rect('#d6b886',11,30,72,33)
  for(let i=0;i<11;i++) {
    const u=18+i%5*13, v=34+Math.floor(i/5)*10
    rect(i%3?'#cd795c':'#9a5055',u,v,7,6)
    if(i<9) line('#965a56',.8,u+6,v+3,u+14,v+3)
  }
  profile(p,77,43,.82,1,true,.25)
  path(ink,'M62 107L67 62 54 50 46 44 50 43 56 46 69 56 72 47 82 51 87 108Z')
  poly('#48616a',69,56,74,46,82,52,75,68,78,81,64,80)
  door(p,125,34,25,'#ffe096')
  profile(p,134,56,.93,0,true)
  path('#362339','M116 107L122 68 137 61 147 67 150 108Z')
  desk(p,-7,83,186)
  chair(p,33,95,1.16)
  monitor(p,99,83,.86)
  mug(p,120,83)
}

function tableForTen(p) {
  const { rect, ink, oval } = p
  ceiling(p,'jade',111,43,'#c1fcdf')
  rect('#4430555e',32,20,77,77)
  for(let x=43;x<110;x+=10) rect('#ffa7755e',x,20,2,77)
  for (const x of [16,49,82,115,148]) chair(p,x,87,.83)
  rect(ink,33,9,1.2,23)
  rect(ink,145,9,1.2,23)
  rect(ink,22,31,138,4)
  rect('#fffec0',28,34,128,2)
  oval('#5f394c',89,82,96,7)
  rect(ink,-9,83,198,6)
  for (const x of [3,46,92,145]) chair(p,x,97,1.13)
  bottle(p,68,83,.85)
  mug(p,120,84,'#201731')
}

function lateShift(p) {
  const { rect, ink, path, line, glow } = p
  ceiling(p,'lake',100,64,'#b5d3e4')
  rect('#211635a6',-7,19,49,89)
  rect('#362340',142,19,38,90)
  task(p,124,83,1.13,true)
  desk(p,16,83,158)
  chair(p,58,96)
  profile(p,78,58,1.03,3,false,.28)
  path(ink,'M52 97L57 72 72 60 82 66 86 77 97 81 95 84 77 81 74 105Z')
  line('#7281b8',1.1,80,66,85,78,95,81)
  monitor(p,103,83,.85,true)
  pile(p,140,83,25,5)
  rect(ink,25,52,14,29)
  glow('#f25c719f',29,66,8)
  rect('#ff7359',26,65,6,1.2)
  pot(p,21,82,1.63,1)
}

function stacks(p) {
  const { rect, ink, line } = p
  ceiling(p,'cider',139,44)
  for(let i=0;i<3;i++) {
    const x=i*37-4
    rect('#382338',x,24,34,82)
    for(let j=0;j<4;j++) {
      const y=26+j*20
      rect(i===1?'#664255':'#955054',x+2,y,30,18)
      rect(ink,x+11,y+5,12,3)
      rect('#ffdf9e',x+12,y+5.7,7,1.3)
    }
  }
  door(p,120,36,25)
  rect(ink,-8,78,61,6)
  line(ink,2.3,40,109,40,73,53,61)
  pile(p,12,77,25,6)
  rect(ink,123,82,65,26)
  books(p,145,83,36,14)
}

function crossing(p) {
  const { rect, line, ink, path, poly } = p
  ceiling(p,'lilac',64,50)
  for (const x of [15,76,137]) {
    door(p,x,45,25,'#ffde91')
    rect('#48243c',x-12,23,7,4)
    rect('#ffbf62',x-10,24,3,1)
  }
  profile(p,105,38,1,4,true)
  path(ink,'M73 107L96 78 95 57 91 64 78 71 76 68 86 61 94 45 109 42 118 58 122 71 118 72 110 61 110 78 123 109 114 108 104 87 84 107Z')
  poly('#7c4361',94,46,109,42,115,55,110,56,107,71,89,75,98,57)
  line('#321b37',2,115,78,117,71,123,71,125,80)
  rect('#342340',112,76,18,13)
  rect('#e7bfd450',-8,64,197,14)
  rect('#362343',-8,81,198,2)
  for(const x of [7,64,132]) rect(ink,x,20,2,96)
}

function bullpen(p) {
  const { rect, ink } = p
  ceiling(p,'mint',82,41)
  rect('#406172c7',-9,49,196,34)
  for(const x of [19,53,105,150]) {
    monitor(p,x,58,.7)
    rect(ink,x+17,34,2,30)
  }
  rect('#384664',-8,68,202,17)
  monitor(p,157,78)
  chair(p,122,91,.89)
  monitor(p,89,75,.9,true)
  monitor(p,20,78,.96)
  desk(p,-8,79,205)
  mug(p,54,79)
  chair(p,44,99,1.15)
  rect('#25203e',95,57,1.5,43)
}

function conduit(p) {
  const { rect, line, ink, fade } = p
  ceiling(p,'glass',121,32)
  const g=fade(0,42,0,73,'#39526d','#5a8495','#21233e')
  rect(g,-9,43,198,27)
  for(let x=38;x<180;x+=59) {
    line(ink,1.6,x-4,1,x-4,74,x+3,74,x+3,3)
    rect('#c2ebd67b',x,42,1.5,10)
  }
  rect('#322238',5,8,60,42)
  rect('#61778e',7,10,57,37)
  for(let i=0;i<6;i++) rect('#282441',13,17+i*4,47,1.5)
  for(let i=0;i<3;i++) rect(ink,-8,86+i*5,195,2.7)
  rect('#f5f19e',121,33,48,1.7)
}

function conference(p) {
  const { rect, ink, path, line, poly, glow } = p
  ceiling(p,'ink',110,49,'#adb8e2')
  rect('#3d2963',83,24,74,41)
  rect('#88bcd7',85,27,70,36)
  for(let i=0;i<6;i++) {
    const h=[4,12,19,23,19,26][i]
    rect(i===5 ? '#dc745b' : '#436496',91+i*10,58-h,7,h)
  }
  glow('#9ce7ff78',120,42,48)
  path(ink,'M39 109L44 61 50 45 61 42 69 49 79 51 97 42 101 45 81 56 66 55 70 112Z')
  profile(p,56,36,.87,2,false,-.2)
  poly('#573e59',50,44,57,46,54,72,40,69)
  line('#3e3044',1.24,85,51,114,38)
  desk(p,-9,80,197)
  for (const x of [18,83,136]) chair(p,x,96,1.15)
  mug(p,109,80)
  profile(p,135,57,.92,0,true)
  path(ink,'M117 110L119 72 133 61 146 64 161 108Z')
}

function copier(p) {
  const { rect, ink, path, line, poly, oval } = p
  ceiling(p,'jade',61,26)
  rect('#263045',129,35,54,73)
  for(let i=0;i<3;i++) {
    books(p,133,55+i*19,42,13)
    shelf(p,125,55+i*19,58)
  }
  // Copier open for the last proof.
  rect('#483551',29,61,46,44)
  rect(ink,30,57,44,7)
  rect('#a5ffd3',33,55,40,2.2)
  poly(ink,28,59,18,34,20,30,34,57)
  for(let y=70;y<=96;y+=8) rect('#221e37',33,y,38,1.5)
  for(let i=0;i<3;i++) oval(i===1?'#ed9157':ink,58+i*4,65,1.7)
  path(ink,'M83 108L84 71 86 57 101 51 113 60 120 101Z')
  profile(p,92,49,.96,1,true,.41)
  line(ink,5,99,56,94,68,76,63)
  poly('#e6ba89',63,50,78,59,75,66,59,57)
}

function waitingRoom(p) {
  const { rect, pen, ink, path, line } = p
  ceiling(p,'apricot',60,40)
  for(let i=0; i<3; i++) print(p,25+i*31,29,19,26,i===1)
  door(p,124,42,19)
  rect(ink,4,72,119,12)
  for(const x of [14,49,84]) {
    path('#6a3a4e','M'+x+' 81L'+(x+3)+' 66q0 -5 6 -5h19q5 0 4 7l-2 13Z')
    pen(ink,2,'M'+(x+2)+' 96V81h30v16')
  }
  line('#ec9d6e',1,17,61,39,61)
  pot(p,120,96,1.5,1)
  pile(p,70,81,14,2)
}

function atelier(p) {
  const { line, rect, ink, oval, poly } = p
  ceiling(p,'bone',103,53)
  rect('#312338b9',-7,29,64,62)
  for(let i=0;i<8;i++) {
    const x=(i%4)*13, y=34+Math.floor(i/4)*27
    rect(i%2 ? '#bd6859' : '#b99e80',x,y,11,20)
    oval(i%2 ? '#7e3c4b' : '#34465a',x+6,y+8,4,6)
  }
  pendant(p,126,33,1.25,0)
  line(ink,3,45,108,72,61,87,109)
  line(ink,3,101,108,127,61,144,107)
  poly(ink,42,78,63,56,149,56,125,81)
  poly('#e7b47e',46,74,64,57,144,57,122,77)
  line('#653752',1,67,69,113,60,117,73,105,70)
  line('#573151',2,119,53,106,78)
  stool(p,148,79,.95)
}

function lastCoffee(p) {
  const { rect, oval, ink, path, line } = p
  ceiling(p,'pine',93,33)
  rect('#353452',25,26,59,77)
  rect('#413055',89,23,99,28)
  for(let i=0;i<4;i++) rect('#a36b60',108+i*22,25,1.3,23)
  rect('#ffc472',89,50,83,1.5)
  rect(ink,85,73,103,35)
  // Coffee pot, filter, and a small row of cups.
  rect('#29223c',104,56,18,17)
  oval('#815056',110,68,5,4)
  rect('#201a31',101,54,16,5)
  for(let i=0;i<3;i++) mug(p,132+i*13,73,i%2 ? '#c3604d' : ink)
  path(ink,'M38 106L44 56 58 46 69 48 72 69 88 66 89 70 67 75 65 98Z')
  profile(p,61,41,1,3,false,.22)
  line('#e79465',.84,72,68,85,66)
  mug(p,92,69,'#934757')
  pot(p,10,92,1.41,0)
}

// Narrow panes of the curtain wall. These are taller than the street
// windows, so the people, furniture and fittings are drawn smaller.
function elevators(p) {
  const { rect, line, poly, fade, ink } = p
  ceiling(p,'bone',44,33)
  rect(ink,10,22,50,65)
  rect(fade(12,8,52,84,'#433451','#ac7565','#51415b'),12,24,46,61)
  rect('#332140',34,24,1.3,61)
  line('#fbc478',.8,36,24,36,85)
  poly('#ffe09033',12,72,58,34,58,54,12,83)
  rect(ink,61,48,5,10)
  poly('#fb8053',62,54,64,50,65,54)
  rect('#23182f',-8,78,98,1.5)
  pot(p,12,99,1.28,0)
}

function drafting(p) {
  const { ink, path, line, poly } = p
  ceiling(p,'mint',27,45)
  print(p,40,31,22,21,true)
  line(ink,2,4,91,20,61,32,96)
  line(ink,2,40,97,48,59,64,95)
  poly(ink,4,62,53,58,66,69,15,75)
  poly('#f6dba7',7,62,52,59,62,68,17,72)
  line('#8a5751',.9,20,68,43,63,53,65)
  path(ink,'M8 63Q3 28 19 27L21 29Q7 29 11 63Z')
  ovalLight(p,19,29)
  stool(p,66,71,.84)
}

function ovalLight(p,x,y) {
  p.oval('#ffe99b',x,y,4,2)
  p.glow('#ffe1898c',x,y,13)
}

function indoorGarden(p) {
  const { rect, line, ink } = p
  wall(p,'glass',58,25)
  rect('#202346cb',-7,4,25,104)
  rect('#bfeadf',19,1,1.6,76)
  for(let i=0; i<3; i++) {
    const x=19+i*22, y=55+i*12
    shelf(p,x-11,y,22)
    line(ink,1,x,y,x,98)
    pot(p,x,y,.82+i*.13,i%2?0:1,'#486765')
  }
  vine(p,34,65,.87)
  rect(ink,-8,94,101,19)
}

function dessert(p) {
  const { oval, rect, ink, path } = p
  wall(p,'plum',40,45)
  for(const [x,y,s] of [[9,22,.8],[32,36,1.07],[62,29,.82]]) pendant(p,x,y,s,2)
  oval('#422439',42,76,44,4)
  rect(ink,11,78,55,31)
  bottle(p,50,76,1.23,'#513452')
  bottle(p,60,76,.84)
  path(ink,'M0 108L4 64Q11 60 19 65L22 92H38L38 106Z')
  oval('#bb5d4c',34,72,6,3)
  rect('#ffe89b',31,68,7,1.4)
}

function library(p) {
  const { rect, ink, path, line } = p
  ceiling(p,'cider',20,51)
  rect('#311f33c9',45,21,39,80)
  for(let i=0;i<4;i++) {
    const y=38+i*15
    books(p,46,y,37,12)
    shelf(p,43,y,43)
  }
  lamp(p,31,50,.71,'#ffcd82',37)
  desk(p,5,76,67)
  profile(p,17,60,.74,5,false,.32)
  path(ink,'M-6 110L2 70 14 62 20 69 29 73 28 77 15 76 25 86 28 108Z')
  line('#d58362',.7,20,69,29,73)
  pile(p,44,76,16,3)
}

function lunch(p) {
  const { rect, line, ink, oval } = p
  ceiling(p,'jade',45,41,'#d0fff1')
  rect('#4a647496',-6,22,29,61)
  line('#24203a',1,13,0,13,34)
  line('#24203a',1,64,0,64,34)
  rect(ink,9,32,61,3)
  rect('#f9f3b5',10,35,58,1)
  oval('#b88773',38,66,35,2.7)
  rect(ink,0,67,79,3.7)
  rect(ink,35,70,4,21)
  rect(ink,29,91,16,1.6)
  mug(p,43,65)
  chair(p,13,82,.78)
  chair(p,62,84,.87)
}

function bronze(p) {
  const { path, rect, pen, fade, ink } = p
  wall(p,'apricot',29,40)
  rect('#32203b7e',55,-8,34,118)
  for(const x of [20,61]) {
    ovalLight(p,x,9)
    beam(p,x,8,19,72)
  }
  // Bronze mobile in the vestibule.
  path(fade(24,0,49,0,ink,'#7a4250',ink),
    'M32 67 C79 38 6 51 30 18 C17 46 82 29 37 67Z')
  pen('#f69c5d',1.2,'M29 24C37 41 79 32 37 67')
  rect('#35233c',22,67,31,27)
  rect(ink,22,67,9,27)
  rect('#fdb96f',23,67,27,1.2)
  rect('#321d38',-9,92,103,22)
}

function fluting(p) {
  const { rect, ink, line } = p
  wall(p,'jade',61,35)
  for(let i=0;i<6;i++) {
    rect(ink,3+i*11,-5,3,111)
    rect('#af9961',6+i*11,-5,1.3,95)
  }
  rect('#28153487',-9,49,109,58)
  rect('#dcc68e',-9,46,109,.96)
  line(ink,2,-9,73,102,73)
  uplight(p,47,38,.87)
}

function skylineSuite(p) {
  const { path, rect, ink, poly } = p
  wall(p,'bone',23,51)
  path(ink,'M-7 97V71 Q2 63 22 65L51 70Q71 74 71 90V98Z')
  path('#513454','M-3 80L4 67 24 66 69 77 62 90 7 92Z')
  poly('#ae5f60',12,78,16,69,30,71,25,82)
  rect(ink,-6,95,103,22)
  pot(p,62,96,1.93,1)
  voile(p,49,39,'#a28681',.45)
  voile(p,-8,32,'#dbb896',.84)
}

function progressReport(p) {
  const { path, rect, ink, line } = p
  ceiling(p,'lilac',60,51)
  door(p,43,33,24,'#e9b079')
  rect('#60465a8d',0,24,31,51)
  profile(p,45,41,.87,2,false,.1)
  path(ink,'M28 95L33 66 26 55 35 48 44 44 52 49 57 57 50 41 54 38 64 61 57 65 50 57 57 101 47 101 40 73 37 96Z')
  path('#443359','M36 49L43 46 45 68 31 71 33 54Z')
  line(ink,1.8,49,37,51,45)
  line('#f4845b',.8,54,40,63,60,59,63)
  rect('#b3ced522',-9,58,108,21)
  rect(ink,-7,82,103,1.2)
  rect('#231637',-9,93,109,15)
}

function prism(p) {
  const { rect, poly, ink, path, oval } = p
  wall(p,'lake',58,42)
  ovalLight(p,40,14)
  beam(p,40,15,27,54,'#ecd8f2')
  rect(ink,18,26,47,33)
  rect('#de866c',20,28,43,29)
  poly('#b03d59',20,57,33,31,41,57)
  poly('#39375c',29,57,49,35,62,56)
  oval('#fedc87',49,35,5)
  path('#241e36','M2 97L6 72Q21 65 31 71L32 82 52 85 57 93Z')
  path('#503361','M5 76Q17 67 28 73V81L12 83Z')
  rect(ink,-8,91,106,22)
}

function afterHours(p) {
  const { rect, ink } = p
  ceiling(p,'mint',30,54,'#d2f8ec')
  rect('#3f3f55',-8,24,64,23)
  for (const x of [12,34]) rect('#ba8f69',x,26,.86,17)
  rect('#fcf3c9',-7,46,64,1.75)
  rect(ink,-8,64,103,21)
  cabinet(p,-7,67,54)
  bottle(p,15,65,.88)
  mug(p,33,65)
  pot(p,64,65,.67,0)
  stool(p,50,70,.86)
  stool(p,19,77,.97)
}

export const studios = [
  stoneware, boltRoom, boiler, drawingOffice, wired, umbrella,
  loft, printWorks, highShelves, barre, packing, industrialBlue,
  goldRoom, bed, brocade, mirror, decanters, dressingRoom,
  blackout, checkedIn, transom, telegram, director, doNotDisturb,
  pinup, tableForTen, lateShift, stacks, crossing, bullpen,
  conduit, conference, copier, waitingRoom, atelier, lastCoffee,
  elevators, drafting, indoorGarden, dessert, library, lunch,
  bronze, fluting, skylineSuite, progressReport, prism, afterHours
]
