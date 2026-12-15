import { wall } from './paint.js'
import { cafe, drape, shade, slats, voile } from './cloth.js'
import { beam, festoon, lamp, pendant, task } from './light.js'
import { books, bottle, cabinet, door, mug, pile, pot, print, shelf, vine } from './things.js'
import { cat, profile } from './company.js'

// Twelve slices through the rooms of an old walk-up.
function firstPressing(p) {
  const { path, rect, oval, line, pen, ink } = p
  wall(p,'apricot',46,60)
  // Vinyl in a square sleeve, pinned up beside the player.
  rect('#462239ba',5,8,20,20)
  rect('#d67456',7,10,16,16)
  oval('#2f1936',15,18,7)
  oval('#f1ab6c',15,18,2.1)
  pen('#a86974',.65,'M10 18Q11 13 15 13')
  rect('#5126397a',27,10,9,10)
  lamp(p,55,38,.84,'#ffc879',48)
  cabinet(p,6,81,69)
  // Lowering the needle.
  path(ink,'M-5 90 Q-1 54 7 50 L14 45 19 48 24 55 26 69 37 75 35 78 17 74 13 65 14 78 20 91Z')
  profile(p,19,39,1.05,1,false,.28)
  path('#65304a','M5 53 Q13 44 20 52 L15 57 17 69 12 67 12 78 5 72 -1 79Z')
  pen('#cf684e',1,'M5 53 Q13 44 20 52 M24 65L26 69 33 73')
  path(ink,'M36 77 L36 74 42 74 45 75 41 75 40 77Z')
  rect('#321831',29,78,28,3.8)
  oval('#261430',44,77.2,11.5,1.9)
  oval('#e5905d',44,76.9,3,1.1)
  line('#463348',1.4,52,77,54,73,44,75)
  line('#edac77',.65,54,72,44,74)
  rect('#fff5a7',29,78,11,.8)
  rect('#e5764f',53,79,2,1)
  for (let i=0; i<7; i++) line(i%3 ? '#663046' : '#e78554',1.6,22+i*2,108,18+i*2,85)
  drape(p,false,10,'#442247',.27)
}

function siesta(p) {
  const { path, pen, line, ink, poly } = p
  wall(p,'plum',27,47)
  lamp(p,16,55,.78,'#f7b669')
  poly('#474261',-10,76,14,74,39,81,62,74,77,77,80,109,-9,108)
  path('#28304b','M-5 91L29 85 56 89 76 84V107H-5Z')
  for (let i=0; i<5; i++) line('#95738773',1.6,9*i,89,9*i-6,107)
  // Curled in a hollow in a quilt.
  path(ink,'M17 85 Q13 73 27 72 Q42 68 47 77 L49 71 53 75 60 72 59 80 Q54 88 38 87Z')
  pen('#b65849',1.2,'M18 79 Q25 66 41 73')
  pen('#875164',1.8,'M45 82 Q36 87 27 80')
  slats(p,57,8,'#f3a460')
}

function cuttingGarden(p) {
  const { rect, path, oval, line, ink } = p
  wall(p,'pine',18,43)
  door(p,9,23,11)
  rect('#27223eda',41,-10,37,128)
  shelf(p,40,31,44)
  vine(p,48,29,.95,true)
  pot(p,62,31,.86,0)
  vine(p,61,31,.83)
  shelf(p,36,65,41)
  pot(p,51,65,.73,1)
  bottle(p,64,65,.7)
  rect('#23182f',-5,94,77,16)
  bottle(p,12,95,1.46,'#2b4b4ac7')
  path('#283c3f','M11 75 Q3 69 5 66 L11 74 Q10 62 16 61 L14 70 Q15 67 22 67Z')
  for (let i=0; i<3; i++) {
    const x = 25+i*8
    rect('#1c2636be',x-3,84,6,10)
    line('#d4ca84',.7,x-2.5,91,x-2.8,84,x+3,84)
    line(ink,.65,x,88,x-1,78-i*4)
    oval('#304b43',x+1,78-i*4,3.4,1.7,-.5)
  }
  pot(p,59,98,1.05,0)
}

function supper(p) {
  const { rect, line, pen, oval, path, ink } = p
  wall(p,'ochre',22,51)
  rect('#80384e87',-6,55,84,26)
  for (let i=0;i<6;i++) rect('#ffde9d61',12*i,55,.8,24)
  for (let i=0;i<3;i++) rect('#ffdfaa57',-7,55+8*i,80,.7)
  // Hanging pans on a rail.
  rect(ink,34,18,42,1.8)
  for (let i=0; i<3; i++) {
    const x=41+i*11, y=32+i*3
    line(ink,1.3,x,18,x-1,y)
    oval(i===1 ? '#8f4350' : ink,x-1,y,5.7+i,6.3+i)
    oval('#e67a52a8',x,y+1,4+i,4.6+i)
  }
  beam(p,18,28,27,57)
  pendant(p,18,27,1.12)
  cabinet(p,-9,80,91)
  // Steam curls over enamel.
  pen('#ffedbd98',1,'M11 65 C18 59 5 57 12 50 M9 60 Q6 57 8 54')
  pen(ink,2,'M17 69 C16 59 28 58 30 69')
  path('#243047','M13 79 Q10 74 15 70 L7 65 11 65 19 68 H27 Q35 71 32 79Z')
  path('#bf4d47','M16 78 Q14 72 21 69 H27 Q32 73 30 78Z')
  rect('#ffd592',18,70,6,.9)
  mug(p,39,80)
  pot(p,56,80,.72,0)
  cafe(p,86)
}

function nightMusic(p) {
  const { path, line, oval, ink, pen, poly } = p
  wall(p,'rose',33,39)
  beam(p,42,7,57,99)
  line('#692340',.8,55,-4,51,32)
  print(p,42,24,19,23)
  path(ink,'M-7 110 L-5 50 6 38 14 34 21 37 23 44 27 55 28 73 19 93 18 110Z')
  profile(p,19,28,1,3,false,.16)
  poly('#783752',10,39,18,37,22,56,11,48,5,53)
  // A double bass. Hands are silhouetted against the wall above its waist.
  path('#35182d','M31 109 Q21 100 27 84 C36 76 34 70 30 65 C30 58 37 53 41 54 L48 21 51 21 47 55 C58 58 59 68 52 72 Q49 80 57 91 Q61 103 54 109Z')
  path('#9a4343','M42 56Q31 59 34 65Q42 74 32 84Q23 95 36 108H50Q58 103 54 95Q44 78 50 71Q59 60 42 56Z')
  pen('#f19557',1.02,'M49 57Q56 61 53 67 M53 88Q59 95 56 99')
  path(ink,'M48 21L46 13 52 11 54 15 51 23 44 79 39 79Z')
  oval('#1d152c',52,11,3,2)
  for (const dx of [0,2]) line('#e49862',.45,49+dx,18,38+dx,100)
  pen(ink,1.1,'M36 82 Q39 81 36 91 M48 84Q46 88 47 93')
  path(ink,'M17 39 L34 42 43 30 45 26 50 29 48 32 36 48 22 48Z')
  line('#b25b49',1.8,46,29,49,31)
  line('#753849',.8,25,47,35,48,42,39)
  path('#29162c','M8 45 Q-1 52 7 63 L28 82 35 83 35 79 15 59 16 51Z')
  line('#ffd69c',.92,31,80,68,86)
  line(ink,1.13,31,79,67,85)
  drape(p,false,10,'#6f253d')
}

function quietBlue(p) {
  const { path, pen, rect, ink } = p
  wall(p,'lake',44,64)
  print(p,27,23,22,18,true)
  rect(ink,-7,78,89,30)
  path('#6f667c','M-2 95L5 68Q12 66 23 72L36 82 38 97Z')
  path('#9391aa','M16 95L20 76L29 77Q42 75 46 80L42 95Z')
  pen('#c3dfe6',.9,'M5 68Q12 66 23 72 M23 77L29 77Q42 75 46 80')
  path('#3f4462','M-7 91Q22 81 77 96V106H-8Z')
  task(p,58,82,.79,true)
  voile(p,-7,30,'#e6dff7')
  voile(p,48,29,'#e6c0b9')
}

function garnet(p) {
  wall(p,'plum',46,74)
  door(p,25,27,24)
  pot(p,40,99,1.27,1)
  drape(p,true,27,'#9c404c',.93)
  drape(p,false,36,'#b24d51',.72)
  festoon(p,2,19,7)
}

function lastVolume(p) {
  const { rect, path, pen, ink } = p
  wall(p,'cider',24,42)
  rect('#29182dbb',-10,12,35,102)
  for (let i=0; i<4; i++) {
    books(p,-2,30+i*19,27,15)
    shelf(p,-6,30+i*19,33)
  }
  path(ink,'M42 107L41 86 34 74 34 62 42 54 52 56 58 60 60 93 64 107Z')
  path(ink,'M43 55L45 43 50 44 52 57Z')
  profile(p,45,39,.96,2,true,-.18)
  path(ink,'M45 59Q40 51 39 46L25 32 22 24 20 24 19 31 20 35 32 53 35 63Z')
  pen('#df6c50',.9,'M39 46L25 32 22 24 M59 75L57 63 54 59')
  path('#833f4a','M46 54 L38 58 40 67 49 82 45 63Z')
  pendant(p,40,14,.72,2)
  drape(p,true,12,'#55243b')
}

function birdwatch(p) {
  const { rect, ink } = p
  wall(p,'lilac',38,74)
  rect('#342342c9',-7,82,85,31)
  shade(p,62,'#8b82a4',-2)
  cat(p,41,96,1.23)
  rect(ink,-8,96,88,11)
  pot(p,12,98,.7,2)
}

function rinsed(p) {
  const { path, line, rect, ink, poly, oval } = p
  wall(p,'ink',37,65)
  door(p,27,26,14,'#ffd278')
  rect('#1e1c38',-6,-4,29,53)
  rect('#5c425e',-8,-2,29,48)
  rect('#fcab64',16,28,.9,9)
  shelf(p,-7,87,83)
  // Wet plates and a dish cloth.
  poly(ink,-4,73,32,73,28,85,4,87)
  for (let i=0; i<5; i++) {
    oval(i%2 ? '#956572' : '#564661',2+i*4,73,4,9,.35)
    line('#f4ab68',.68,3+i*4,66,5+i*4,65,6+i*4,70)
  }
  rect('#2c2339',-9,78,41,7)
  path('#9a5256','M20 74H32L34 100L23 101Z')
  for (let i=0; i<3; i++) line('#ffad799f',.7,23+i*3,74,25+i*3,100)
  path(ink,'M41 78 Q52 75 65 78 Q60 89 48 86Z')
  bottle(p,61,76,.94)
  pendant(p,39,27,.71,3)
}

function fourHands(p) {
  const { rect, path, poly, ink, line } = p
  wall(p,'ochre',39,49)
  print(p,15,18,25,23,true)
  for (let i=0; i<2; i++) {
    const x=10+i*17
    poly('#ffe0a2',x,61,x+1,43+i*2,x+16,43+i*2,x+17,61)
    for (let j=0;j<4;j++) rect('#8e4b51',x+3,47+j*3,10,.7)
  }
  rect('#45223a',-8,60,42,22)
  rect('#2c1c30',-8,77,48,28)
  poly('#ffe6ac',-6,78,32,78,39,83,-6,82)
  for (let i=0; i<12; i++) rect(ink,i*3,78,1.4,i%4 ? 3 : 4)
  path('#492139','M63 110 L57 90 49 85 53 72 57 64 55 50 59 48 71 54 76 108Z')
  profile(p,57,43,.85,0,true,.3)
  path(ink,'M46 108 Q41 96 43 84 L32 82 19 79 18 76 27 76 40 79 40 68 47 62 56 67 64 78 67 108Z')
  profile(p,45,59,.94,4,true,.13)
  line('#cf6c4b',1,42,69,41,80,30,78)
  pendant(p,48,16,.68,1)
}

function lace(p) {
  wall(p,'jade',43,29)
  beam(p,41,19,35,58,'#f9cb80')
  pendant(p,41,19,1.25,2)
  print(p,6,29,17,18)
  pot(p,24,84,1.23,2)
  cafe(p,65)
  voile(p,53,28,'#c18e7e',.64)
}

// The smaller apartments over the avenue. Late rehearsals and homework.
function wetPaint(p) {
  const { line, rect, path, ink, poly, oval, pen } = p
  wall(p,'plum',37,55)
  rect('#35203c85',-4,-4,29,109)
  line('#2f1736',1.6,40,105,54,24,63,107)
  line('#452038',1.8,55,46,69,101)
  poly('#31162d',44,33,63,36,60,73,38,71)
  poly('#ffd883',45,35,63,37,59,71,39,69)
  poly('#f17658',44,40,61,38,60,57,41,59)
  oval('#6e2949',51,48,6,7)
  poly('#342042',47,50,41,67,59,70,57,60)
  rect('#4e243a',36,71,28,2.5)
  // Gesturing at the canvas before touching it.
  path(ink,'M-1 105Q-1 76 7 59L6 49 11 44 18 40 22 46 23 66 28 63 35 56 37 59 28 74 20 73 20 84 27 108Z')
  profile(p,20,35,.96,4,false,.23)
  path('#743456','M18 47 L12 54 12 66 4 84 17 83 19 63 22 51Z')
  pen('#d95a51',.9,'M17 40L24 45 24 67 28 64 32 56')
  line('#431835',.92,32,60,45,55)
  oval(ink,36,58,2.2,1.8)
  line('#df5846',1,44,55,46,54)
  pendant(p,48,16,.81,0)
  rect('#231b32',-10,88,31,23)
  for (let i=0; i<4; i++) line(ink,.9,9+i,89,1+i*5,77)
}

function afterClass(p) {
  const { rect, path, line, oval, poly, ink } = p
  wall(p,'ink',39,61)
  door(p,40,26,16)
  // A corkboard, with a handbill tacked up over the notes.
  rect('#301731',-2,12,33,26)
  rect('#844448',1,14,28,22)
  poly('#cf8663',13,24,28,22,29,26,14,28)
  rect('#f6c17f',5,16,11,12)
  rect('#4a3c61',6,19,9,6)
  oval('#ea7063',11,22,2)
  line('#edb66c',.7,26,23,26,30,21,32)
  task(p,50,88,1.3,true)
  // One hand writing and one holding down the page.
  path(ink,'M-7 98L-6 72 3 63 11 60 18 69 17 77 27 81 24 86 8 82 5 77 3 98Z')
  profile(p,15,59,.93,3,false,.53)
  path('#315061','M-4 71Q4 59 10 62L14 68 10 75 9 67 5 79 -7 82Z')
  line('#421931',1,24,75,30,85)
  rect('#201430',-7,86,90,29)
  poly('#c87950',9,87,34,83,42,86,31,88)
  pile(p,50,86,19,5)
  mug(p,40,86,'#475661')
  voile(p,-9,18,'#95597a',.42)
}

function danceBreak(p) {
  const { path, pen, ink, rect } = p
  wall(p,'orchid',30,42)
  rect('#ff945d94',17,-6,33,119)
  rect('#fcbb713f',3,-6,8,113)
  // One hand up, caught in a stripe of light.
  path(ink,'M13 110L20 86 30 72 31 61 24 56 19 42 12 25 17 16 19 17 17 26 25 37 32 47 38 47 43 52 53 59 63 52 67 46 69 52 54 66 42 61 40 71 53 95 57 106Z')
  profile(p,38,40,.91,0,false,-.34)
  path('#913451','M32 48L37 54 43 51 44 66 42 72Q58 88 69 90Q45 109 5 99L29 71 27 55Z')
  path('#d95055','M29 62L39 71 20 78 34 72 29 86 10 96 33 99 24 101 6 99Z')
  pen('#f59066',.9,'M17 26L25 37 32 47 M43 51L52 59 62 52 M41 73Q58 88 69 90')
  festoon(p,-6,16,8)
  drape(p,false,8,'#682445',.7)
}

function glassRiver(p) {
  const { rect, oval, path, line, poly, fade, ink, glow } = p
  wall(p,'glass',39,58)
  rect('#17233c',13,34,60,65)
  rect(fade(22,38,34,84,'#84ddd7','#4191a5','#344072'),15,39,57,42)
  glow('#a8f7db80',48,39,29)
  rect('#ceffda',22,37,37,1.5)
  path('#243645','M30 83Q36 71 27 62Q35 62 36 76Q47 68 38 50Q49 57 42 80Q55 71 52 60Q57 74 51 83Z')
  path('#4d7281','M16 78L24 76 29 80 40 78 45 76 48 76 54 78 62 74 75 76V84H16Z')
  oval('#29475c',59,77,4,2.5)
  oval('#368082',47,79,2,1.3)
  for(let i=0;i<5;i++) oval('#a0eae4',60+i%2,69-i*5,.7+i%2*.46)
  for (let i=0; i<3; i++) {
    const x = [26,42,54][i], y = [53,46,61][i]
    oval('#c74d51',x,y,3.7,1.8)
    poly('#d76a4e',x+2,y,x+6,y-3,x+6,y+2)
    oval('#fec368',x-1,y-1,.8)
    line('#d5eeeb99',.6,x-5,y-3,x-5,y-5)
  }
  rect(ink,9,82,68,25)
  cat(p,12,92,1.6)
  slats(p,17,-6,'#6b7294')
}

function marginalia(p) {
  const { rect } = p
  wall(p,'cider',34,76)
  books(p,-4,93,71,18)
  cabinet(p,-8,94,81)
  rect('#36122d',41,75,2,19)
  slats(p,75,6,'#ffc885')
}

function blanket(p) {
  const { path, line, rect, ink } = p
  wall(p,'lilac',20,52)
  lamp(p,12,45,1.02,'#feb398',67)
  print(p,37,16,22,30)
  path(ink,'M8 103L6 78Q6 71 13 71L26 75 32 59Q43 54 55 60L61 81 66 85 66 105Z')
  path('#713652','M12 79L28 82 33 61Q47 57 51 64L58 91 31 96 12 89Z')
  // Large checks fall off the arm of the chair.
  path('#cc795f','M26 80L45 84 42 101 28 99 21 86Z')
  for (let i=0;i<3;i++) {
    line('#683653b7',2.4,25+i*8,82+i,27+i*6,101)
    line('#4c3256ae',1.1,23,83+i*6,44,87+i*6)
  }
  rect('#b2726875',52,88,10,2)
  voile(p,60,17,'#a6889a')
}

function slides(p) {
  const { rect, line, path, poly, fade, ink, glow, oval } = p
  wall(p,'lake',47,47)
  rect('#242342',14,20,73,52)
  rect(fade(21,24,60,62,'#e5ab86','#f6d5a3','#a96477'),17,24,57,45)
  // An old vacation slide, just out of focus.
  oval('#ee795c',52,37,7)
  poly('#815476',17,55,31,42,41,50,53,45,70,58,71,70,17,69)
  poly('#362c51',17,59,30,57,44,62,68,56,71,70,17,69)
  rect('#fbab76ad',37,58,16,.8)
  line('#ffebb7',.5,46,60,57,60)
  glow('#ffedb039',42,41,46)
  path(ink,'M7 108L8 86Q10 73 20 72Q33 71 40 78L48 90 50 107Z')
  oval(ink,27,69,6.6,7.4)
  path('#402549','M5 83L38 81 42 107H5Z')
  drape(p,false,15,'#513c62',.79)
}

function fixie(p) {
  const { rect, line, oval, pen, ink } = p
  wall(p,'bone',41,36)
  p.at(34,41,.89,()=>{
    for (const x of [-21,21]) {
      pen(ink,2,'M'+x+' -13 A13 13 0 1 0 '+x+' 13 A13 13 0 1 0 '+x+' -13')
      oval(ink,x,0,1.7)
      for (let i=0;i<4;i++) {
        const u = 13*Math.cos(Math.PI*i/4), v = 13*Math.sin(Math.PI*i/4)
        line('#702e417b',.55,x-u,-v,x+u,v)
      }
    }
    line('#9d373c',2,-21,0,-8,-16,12,-17,-3,1,-21,0)
    line('#f4b463',1,-30,-4,-27,-2)
    line('#f4b463',1,31,3,28,3)
    line(ink,1.9,-3,1,-9,-20,-6,-21,-13,-21)
    line(ink,1.8,21,0,15,-8,11,-22,15,-24,20,-24,19,-19)
    oval(ink,-3,1,3)
    line(ink,1.1,-3,0,-1,5,2,5)
    line('#fb955a',.8,-8,-17,11,-18)
  },false,-.2)
  shelf(p,-6,87,81)
  rect(ink,46,73,14,15)
  for (let i=0;i<5;i++) line(i%2 ? '#6c5361' : '#d6976c',2.5,48+i*2,79,44+i*4,62-i%2*6)
  pile(p,9,87,23,3)
}

function snapshots(p) {
  const { line, rect, oval, ink } = p
  wall(p,'pine',47,62)
  line(ink,.82,-8,14,17,24,40,26,78,17)
  for (let i=0; i<5; i++) {
    p.at(8+i*13,[22,25,26,26,22][i],.85,()=>{
      rect('#e1aa82',-5,0,10,13)
      rect(i%2 ? '#65375b' : '#3d4858',-4,1,8,9)
      oval('#e48458',1,5,1.8)
      rect(ink,-.5,-2,1.6,5)
    },false,[-.16,.1,-.25,.13,.1][i])
  }
  lamp(p,44,61,.85,'#ffe69f',28)
  cabinet(p,-5,84,81)
  pot(p,18,84,.8,0)
  pile(p,51,84,16,4)
  drape(p,true,10,'#25606e')
}

function washingDay(p) {
  const { line, path, ink, rect, poly } = p
  wall(p,'ink',27,54)
  door(p,18,33,10)
  rect('#46204984',-7,48,14,50)
  line(ink,.9,-8,20,30,29,76,25)
  path('#622947','M-7 21L8 25 19 30 14 44 9 42 14 66 -6 64Z')
  path('#364064','M37 29L47 27 52 32 45 72 40 70 41 53 36 70 31 68Z')
  poly('#e29170',53,28,69,24,71,61,57,60)
  for (let i=0; i<3; i++) rect('#8a4b5977',53,33+i*4,22,2)
  for (const x of [7,36,46,56,63]) line('#311a36',1.6,x,x===7?21:25,x+1,31)
  rect('#28203f',-5,89,79,18)
  for (const [x,y,color] of [[29,88,'#77374a'],[31,82,'#bb6157'],[25,76,'#3c3f5f']]) {
    rect(color,x,y,30,5)
    line('#ef935aa0',.85,x,y,x+30,y+.6)
  }
}

function sprouting(p) {
  wall(p,'apricot',32,54)
  pot(p,46,70,1.4,1)
  pot(p,17,71,.95,0)
  shelf(p,-8,70,86)
  cafe(p,68)
  shade(p,15,'#eb9c67',1.7)
}

function homeStudio(p) {
  const { path, oval, rect, poly, pen, line, fade, glow, ink } = p
  wall(p,'lake',41,59)
  rect('#472552ad',3,6,31,28)
  for (let i=0;i<4;i++) rect('#39234c',6+i*7,6,3,28)
  rect(ink,41,39,34,25)
  rect(fade(43,40,69,63,'#8ce4ea','#5671aa'),43,41,28,21)
  rect('#20213c',42,63,6,11)
  for (let i=0; i<4; i++) {
    line('#38446c',1,44,45+i*4,69,45+i*4)
    rect(i%2 ? '#fd6866' : '#ffd18e',45+i*4,43+i*4,9,2)
  }
  glow('#8cdceabc',43,56,30)
  rect(ink,16,78,59,28)
  // A keyboard and boom microphone.
  poly('#b5a7be',22,73,69,73,72,78,19,79)
  for (let i=0;i<13;i++) rect(ink,24+i*3.5,73,1.5,i%4===0?5:3)
  line(ink,1,59,72,56,31,33,53,33,57)
  oval(ink,33,58,1.9,4.4)
  path(ink,'M-7 106 L-5 76 Q5 60 16 60 L24 65 26 71 39 73 38 77 16 76 21 105Z')
  profile(p,19,55,1.05,2,false,.16)
  oval('#714661',17,55,3.1,4,.1)
  pen('#f2906b',1.05,'M14 54Q14 42 23 47M18 58Q26 64 17 81')
  line('#78b9cf',.8,26,70,37,72,41,74)
  oval('#ff406a',48,85,1.2)
  glow('#ec346675',48,85,5)
}

// Deeper rooms behind arched windows.
function chaise(p) {
  const { path, pen, oval, line, ink, poly } = p
  wall(p,'apricot',23,40)
  for (const [x,y] of [[39,22],[53,24],[50,39]]) {
    oval('#482035bc',x,y,6,6.7)
    oval('#a76a61',x,y,4.5,5.3)
    oval('#63273d',x,y-1,2.3,3)
    oval('#63273d',x,y+3,3.4,1.3)
  }
  pen(ink,1.3,'M2 110 Q-2 25 23 31')
  beam(p,22,35,25,48)
  p.glow('#ffeb967e',22,35,15)
  oval('#fff7b9',22,35,5,5.4)
  oval('#fffddc',24,34,2.1,2.7)
  p.rect(ink,21,29,3,1)
  path('#48243b','M-5 108L3 81Q11 74 24 80L43 76Q50 52 56 50Q67 47 65 62L57 100Z')
  path('#8f3546','M1 85Q8 78 22 81L47 78Q59 41 62 60L55 85Q31 93 1 85Z')
  poly('#c3785a',28,78,33,66,49,68,47,78)
  line('#ffb46f9a',.9,31,74,33,66,42,67)
  for (const x of [13,22,34,41]) oval('#48203c',x,86,1.3,1.1)
  drape(p,false,10,'#633555',.69)
}

function cutOnBias(p) {
  const { path, pen, oval, line, rect, ink, fade } = p
  wall(p,'cider',42,42)
  rect('#78364669',-8,18,19,90)
  line('#e998734f',.8,7,21,7,83)
  line(ink,1.7,38,103,38,61)
  oval(ink,38,17,2)
  line(ink,1,38,17,38,31)
  path('#71334a','M35 22H41L42 27 50 31 45 45 42 52 49 69 27 71 31 51 26 32 34 27Z')
  path(fade(23,28,57,96,'#3e3454','#375564','#26304a'),
    'M26 31 L43 42 47 36 44 51 Q58 75 57 93 L26 95 19 91 Q23 64 31 51Z')
  path('#4e897a','M31 53Q27 69 21 89L32 92 29 88 32 74 37 90 38 65 42 87 51 91 44 55Z')
  line('#ffc679',.82,28,35,42,45,47,38)
  pen('#ffb56f',1.22,'M31 50Q37 54 44 50Q51 52 49 62L50 74')
  for (let i=0;i<6;i++) line(ink,.6,49,55+i*3,50,55+i*3)
  for (let i=0; i<5; i++) line(i%2 ? '#723349' : '#39223d',5,i*5,109,i*5-14,61+i%3*6)
  pendant(p,16,27,.6,3)
}

function onTheLine(p) {
  const { path, line, rect, ink, pen } = p
  wall(p,'ink',27,65)
  door(p,22,33,14,'#ffe991')
  rect('#321934b8',36,30,8,13)
  // One hand cupped around the receiver.
  path(ink,'M7 108 L13 79 11 59 23 47 27 39 34 43 34 48 45 57 41 38 46 38 53 61 48 68 39 64 39 86 45 107Z')
  profile(p,31,35,1.28,5)
  path('#403659','M17 54 L27 46 27 51 38 52 35 67 18 73 21 62 15 74Z')
  path(ink,'M41 39L37 36 35 31 37 30 41 33 44 32 46 38 44 40Z')
  line('#fc965b',.8,46,38,53,61,48,68)
  pen('#dc7f65',.85,'M33 28Q38 30 37 34 M14 57L24 48')
  line('#161528',2.3,36,30,38,42)
  voile(p,48,31,'#736684',.71)
  voile(p,-8,19,'#674770',.69)
}

function songbird(p) {
  const { path, pen, rect, line, ink } = p
  wall(p,'ochre',23,29)
  pen(ink,.9,'M25 -8V17 Q22 12 27 11 Q30 11 27 16')
  pen(ink,1.1,'M10 46L11 31Q12 17 25 17Q38 17 39 31L40 46Z')
  for (let i=-2;i<=2;i++) {
    const x=25+5*i
    line('#42203ba1',.56,x,46,x,27,25+i*3,19)
  }
  rect('#2b1832',9,46,32,3)
  rect(ink,10,30,30,.68)
  rect('#fdb26b',12,47,19,.5)
  rect(ink,15,40,19,1)
  path('#832c41','M30 32Q28 36 27 38Q25 41 22 39L15 43 22 36Q25 35 26 32L28 31Z')
  path(ink,'M29 32L32 33 29 34Z')
  pot(p,56,90,1.94,0)
  shelf(p,-8,91,84)
  bottle(p,30,90)
  bottle(p,19,91,.68)
  drape(p,true,13,'#784153',.51)
}

function peaSilk(p) {
  const { rect, line } = p
  wall(p,'jade',34,51)
  door(p,14,39,22,'#ffe0a3')
  print(p,44,34,18,24,true)
  rect('#2522357d',-7,69,83,10)
  line('#eab07195',1,-8,68,78,68)
  voile(p,-9,48,'#b3c69d',.8)
  voile(p,41,39,'#829380',.82)
}

function pantry(p) {
  const { line, path, rect, oval, ink } = p
  wall(p,'pine',34,45)
  rect('#25233ac4',23,4,54,39)
  for (let i=0;i<7;i++) bottle(p,26+i*6,39,.84+i%2*.32,i%2?'#693645':'#31535b')
  shelf(p,17,39,63)
  for (const x of [5,14]) {
    line(ink,.6,x,-5,x,28)
    path('#243c3f','M'+x+' 23q-5 5 -4 16l3 -6 1 8 5 -3 -1 -9Z')
    line('#ae8556',.8,x,26,x,35)
  }
  cabinet(p,-5,83,84)
  path('#3c354f','M8 80Q-1 59 18 58L17 48 30 48 30 61Q44 65 37 82Z')
  path('#629b89','M10 81Q6 64 20 59V50H28V62Q38 63 35 81Z')
  path('#39475e','M10 71Q17 66 36 69L35 74 11 73Z')
  oval('#d7d69e',19,63,4,1.6,-.44)
  pot(p,52,83,.7,2)
  voile(p,58,20,'#a29882',.41)
}

function lampshades(p) {
  const { rect, oval, path, ink, line } = p
  wall(p,'plum',27,61)
  rect('#4223476e',-6,-6,23,112)
  for (const [x,y,s] of [[38,16,.55],[13,32,.86],[57,44,.68],[28,65,1.1]]) pendant(p,x,y,s,1)
  // Two pottery forms on a dark sideboard.
  rect(ink,-9,96,86,15)
  path('#351835','M43 97 Q37 89 42 81 L42 73 H49 V81 Q52 91 49 97Z')
  oval('#ce7351',43,83,.8,2.4)
  line('#77364a',.6,44,77,48,77)
  bottle(p,59,96,1.1)
}

function geranium(p) {
  const { rect, ink } = p
  wall(p,'rose',38,32)
  slats(p,53,-12,'#ca8b79')
  pot(p,44,98,1.55,2,'#ca5b43')
  pot(p,20,99,.86,0)
  rect(ink,-6,98,85,12)
}

function eveningExtra(p) {
  const { poly, line, path, ink, oval } = p
  wall(p,'apricot',45,62)
  lamp(p,51,31,1.18,'#ffdd88',68)
  path('#43233c','M4 105 L4 73Q4 60 14 60L23 65 34 84 48 85 50 108Z')
  profile(p,17,60,1.09,2,false,.28)
  poly(ink,4,106,4,75,15,66,30,78,26,84,20,86,24,105)
  // The broadsheet buckles between the two hands.
  poly('#945760',19,78,35,70,54,58,50,82,35,91,21,95)
  poly('#e9a76f',19,78,36,69,36,91,21,95)
  line('#542643',1.8,22,80,34,74,51,64)
  for(let i=0;i<4;i++) {
    line('#783e56',.65,24,85+i*2,34,81+i*2)
    line('#ef976c',.6,38,77+i*2,49,70+i*2)
  }
  path(ink,'M10 90L20 81 25 80 26 85 21 86 15 96Z')
  oval('#f6d392',22,60,.8)
  oval('#29172e',51,72,1.7,2.5)
  drape(p,false,12,'#532235')
}

function oneMoreStory(p) {
  wall(p,'ink',49,83)
  door(p,31,24,24,'#ffac67')
  cabinet(p,-6,90,85)
  pile(p,39,90,21,6)
  lamp(p,18,68,.61,'#ffcd7e',36)
  shade(p,51,'#bc7890',1.3)
}

function caseClock(p) {
  const { rect, path, line, oval, ink } = p
  wall(p,'cider',22,25)
  path('#3a1630','M30 110V51L25 44V21Q25 12 35 10L41 4 48 10Q58 12 58 21V44L53 51V110Z')
  rect('#a05541',32,45,19,53)
  rect(ink,34,48,15,51)
  line('#ffb36a',1.2,41,48,37,85)
  oval('#dd8749',37,83,4.5,5)
  oval('#ffcf77',38,81,2,2.5)
  oval('#e38a5d',41.5,29,12)
  oval('#ffe096',41.5,29,10)
  line(ink,1.4,35,26,41,29,44,20)
  for (let i=0;i<4;i++) oval(ink,41.5+Math.cos(i*Math.PI*.5)*9,29+Math.sin(i*Math.PI*.5)*9,.8)
  rect('#ffbb6e',25,43,33,.9)
  pot(p,20,99,1.25,1)
  drape(p,false,18,'#883148')
}

function eauDeFleurs(p) {
  const { rect, oval, fade, pen } = p
  wall(p,'rose',16,41)
  oval('#542237',30,44,26,35)
  oval(fade(7,25,42,70,'#9e5f6b','#fbaf74','#7d4561'),30,44,24,33)
  pen('#ffcf82',1.2,'M7 43 Q7 12 29 10')
  lamp(p,14,37,.86,'#ffb887',52)
  cabinet(p,-7,82,87)
  for (let i=0;i<4;i++) {
    const x=25+i*9, h=[8,13,6,10][i]
    rect(i%2?'#b4474c':'#4c3950',x,82-h,7,h)
    rect('#442137',x+2,79-h,3,4)
    rect('#fff0a9',x+.5,82-h,.85,3)
    rect('#ffe38c',x+2,79-h,2,.92)
  }
  voile(p,48,31,'#f8aba1')
}

// The wider bays in the postwar walk-ups have a vertical bar too. Group
// the action off-centre so both halves read through the frame.
function slowFan(p) {
  const { rect, poly, path, oval, ink, line } = p
  wall(p,'ochre',64,59)
  for (const x of [3,17,31,45,59,73]) rect('#72314c16',x,-5,5,115)
  print(p,48,29,29,21,true)
  path(ink,'M-6 105L-6 73Q2 67 10 67L16 61 57 64 68 75 85 76 84 108Z')
  path('#693147','M10 73L13 63 57 65 64 76 49 83 17 82Z')
  poly('#d68162',35,80,42,69,56,72,52,85)
  rect('#4d203b',17,87,47,3)
  // Three wooden blades in perspective.
  rect(ink,32,-6,2,29)
  oval(ink,33,24,7,4)
  poly(ink,33,24,1,22,-3,18,1,16,32,21)
  poly(ink,33,24,65,18,77,20,72,23,33,25)
  poly(ink,32,24,25,32,29,34,38,33,37,24)
  line('#ffa664',.92,2,16,22,19)
  line(ink,.62,39,26,39,38)
  oval(ink,39,38,1)
  lamp(p,79,60,.77,'#ffe7a1',50)
}

function radio(p) {
  const { oval, line, rect, poly, path, ink, glow } = p
  wall(p,'mint',59,31)
  // Two small pennants on the back wall.
  for (const [x,y,col] of [[4,12,'#553054'],[30,16,'#c05c50']]) {
    poly(col,x,y,x+21,y+4,x,y+11)
    line('#d69a6c',1,x+3,y+1,x+3,y+10)
    oval('#edd381',x+9,y+5,1.8)
  }
  // A desk fan. Its cord crosses the row of paperback spines.
  poly(ink,14,86,24,69,31,70,39,86)
  oval(ink,26,86,15,2)
  oval(ink,26,58,19)
  oval('#5c8680',26,58,17)
  for (let i=0;i<3;i++) p.at(26,58,1,()=>{
    path('#2e3447','M-1 0Q-4 -16 6 -15Q15 -11 2 1Z')
  },false,i*2*Math.PI/3)
  for (let i=0;i<8;i++) {
    const u=18*Math.cos(i*Math.PI/8), v=18*Math.sin(i*Math.PI/8)
    line('#221933aa',.72,26-u,58-v,26+u,58+v)
  }
  oval(ink,26,58,4.5)
  oval('#ea8c5a',26,58,2.8)
  rect(ink,57,66,37,22)
  rect('#745560',61,69,28,6)
  line('#f7ae68',1,64,72,84,72)
  oval('#ffa152',76,72,1.6)
  glow('#ffb243ac',76,72,5)
  for (let i=0;i<7;i++) rect('#645769',61+i*2,78,.8,6)
  oval('#ab735d',84,81,3)
  shelf(p,-7,88,111)
  books(p,17,104,67,12)
  p.pen('#2b1931',.85,'M26 87Q39 111 70 98')
  voile(p,-12,23,'#72afb3')
}

function sauce(p) {
  const { path, ink, rect, line, pen, oval } = p
  wall(p,'cider',52,58)
  door(p,7,30,15)
  rect('#67243a99',50,-5,48,12)
  rect('#32203b95',67,-4,28,57)
  rect('#daa05c',70,34,1,7)
  beam(p,52,25,23,56)
  pendant(p,52,25,.94,3)
  path(ink,'M-2 91L6 55Q8 48 19 49L23 37 28 40 27 47 37 59 43 58 55 50 57 54 43 66 29 67 36 88Z')
  profile(p,24,38,1.05,1,false,.38)
  path('#a44e50','M16 47L26 55 31 53 30 68 37 78 6 79 7 53 18 68 23 62Z')
  line(ink,1.5,54,46,61,71)
  oval(ink,55,52,2.4,3)
  cabinet(p,-7,79,114)
  rect('#21172f',47,67,28,12)
  rect(ink,43,68,36,2.5)
  rect('#be5552',52,72,19,6)
  line('#ffe392',1,48,68,62,68)
  pen('#ffe399a0',1.3,'M63 64Q68 61 64 55Q62 51 67 48 M69 64Q75 60 69 55')
  bottle(p,84,79,1.35,'#43504a')
  shade(p,9,'#b87462')
}

function mobile(p) {
  const { rect, line, ink, oval, poly } = p
  wall(p,'bone',62,36)
  rect('#251d3aca',-10,21,47,98)
  for (let i=0; i<4; i++) {
    books(p,-5,41+i*19,41,15)
    shelf(p,-7,41+i*19,47)
  }
  // Folded paper birds.
  line(ink,.65,63,-5,63,15)
  line(ink,.8,42,13,84,17)
  for (const [x,y,c] of [[47,37,'#aa3143'],[65,30,'#373557'],[79,42,'#318582']]) {
    line('#361c39bb',.6,x,13+(x-42)*.1,x,y)
    poly(c,x-7,y-4,x-1,y,x+5,y-5,x+4,y,x+8,y-1,x+1,y+4,x-2,y+2)
    line('#ffc577',.6,x-1,y,x+1,y+3)
  }
  lamp(p,68,61,.82,'#fff180',52)
  pile(p,46,99,23,4)
  oval(ink,77,91,5,6)
  rect(ink,72,81,4,9)
  drape(p,true,9,'#69213e',.73)
}

function logOff(p) {
  const { rect, line, poly, ink, glow, fade } = p
  wall(p,'lake',22,73)
  rect('#352345bd',16,2,53,36)
  rect('#5f5384',18,4,49,32)
  poly('#a48ba6',18,24,29,16,41,33,56,19,67,28,67,36,18,36)
  poly('#4c3d66',26,36,53,18,61,31,67,26,67,36)
  line('#e2ad87',1.4,42,10,47,10)
  rect(ink,8,50,38,23)
  rect(fade(22,51,30,72,'#97e2ed','#4998c8'),10,52,34,19)
  rect('#e0ffef',18,56,16,10)
  for(let i=0; i<3; i++) line('#3d629b',.83,21,59+i*2,31,59+i*2)
  rect(ink,24,72,4,9)
  rect(ink,18,80,16,1)
  glow('#97edfd80',26,60,25)
  task(p,73,82,1.14,true)
  cabinet(p,-7,82,118)
  mug(p,13,81,'#594965')
  pile(p,47,83,17,3)
  voile(p,73,30,'#682858',.74)
}

function gathering(p) {
  const { path, oval, rect, ink, line, poly } = p
  wall(p,'rose',52,44)
  for(let x=0;x<90;x+=10) rect('#41233c22',x,-8,2.5,113)
  print(p,9,20,19,22,true)
  print(p,72,24,13,16)
  beam(p,50,26,40,56)
  pendant(p,50,26,1.22,1)
  // Two neighbours and a small toast.
  path(ink,'M-6 94L-2 63 11 59 22 67 30 69 34 65 37 68 30 75 21 72 16 84Z')
  profile(p,16,55,.86,0,false,.2)
  path('#3f203e','M62 83L64 68 70 60 78 58 91 69 96 96Z')
  profile(p,71,54,1.04,2,true,.23)
  path('#2e1834','M77 68L68 68 52 64 50 67 65 75 78 75Z')
  for (const x of [36,51]) {
    poly('#a6424e',x-3,59,x+3,59,x+1.5,63,x-2,63)
    line(ink,.7,x,63,x,69)
    line('#fff5bd',.75,x-3,57,x+3,57)
  }
  oval(ink,45,83,50,5)
  rect('#352039',7,83,76,25)
  oval('#bc664c',44,79,11,2.5)
  bottle(p,26,82,1.02)
  bottle(p,64,82,.82)
  drape(p,true,12,'#9c4d51')
}

function sleepingIn(p) {
  const { rect, line, path, pen, ink } = p
  wall(p,'lilac',23,70)
  // A broad fabric panel stitched with a few bands of solid colour.
  rect('#39244452',17,15,56,41)
  rect('#442f53',18,14,56,2)
  rect('#ac6068',22,16,47,37)
  path('#ed9c79','M23 49Q37 19 53 40L69 28V53H22Z')
  path('#7e4c6b','M23 44L43 33Q55 28 68 43V53H22Z')
  p.oval('#ffe29d',39,25,5)
  for(let x=24; x<69; x+=4) line('#ef9d7c',.94,x,53,x-1,57)
  rect('#322030',-8,86,111,20)
  for (let i=0;i<8;i++) line(ink,1.2,8+i*10,62,8+i*10,96)
  pen(ink,2,'M-9 73Q39 54 96 70')
  path('#805669','M-5 84L3 76 44 79 48 93 -6 91Z')
  path('#b58582','M33 97L49 74Q60 71 82 79L89 91Z')
  path('#44365a','M-8 94Q29 83 64 90L97 86 97 108 -7 110Z')
  drape(p,false,15,'#74435b')
}

function birdsOfParadise(p) {
  wall(p,'pine',28,51)
  shelf(p,-8,78,54)
  pot(p,17,78,1.34,1)
  vine(p,33,77,.81,true)
  pot(p,64,101,2.43,0,'#775361')
  pendant(p,30,23,1.14,3)
  voile(p,82,27,'#476f70')
  voile(p,-9,31,'#c6b691')
}

function seamstress(p) {
  const { path, line, rect, ink, oval, pen } = p
  wall(p,'ochre',40,57)
  rect('#562f44a1',56,11,33,25)
  // Spools, some with thread trailing.
  for(let i=0; i<5; i++) {
    rect(ink,59+i*6,20,2,15)
    rect(i%2?'#a63940':'#486764',58+i*6,22+i%2*3,4,11-i%2*3)
  }
  shelf(p,54,34,37)
  task(p,80,81,1.38,true)
  path(ink,'M-6 105L4 65 17 57 27 65 27 72 39 78 34 82 20 79 15 84 19 104Z')
  profile(p,26,57,1.05,1,false,.57)
  path('#674262','M4 64L20 59 14 67 22 78 17 82 11 76 6 90 -4 85Z')
  cabinet(p,-8,81,108)
  // The long arm of a sewing machine.
  path('#281630','M34 78V65 Q35 61 41 62 L57 63 60 81H49Q54 70 46 69H40L39 75Z')
  oval('#733149',59,70,3,5)
  line(ink,.8,37,69,37,81)
  pen('#ffb461',1,'M35 66 Q35 61 41 62L52 63')
  path('#ad474a','M20 80L45 79 48 107H27L32 89Z')
  for(let x=30;x<47;x+=4) line('#4f3148a6',.78,x,81,x-2,104)
}

function landing(p) {
  const { poly, line, rect, path, ink } = p
  wall(p,'apricot',42,47)
  door(p,9,28,21)
  rect('#55243673',-7,67,110,8)
  pendant(p,20,20,.68,2)
  // Someone bringing home the groceries.
  path(ink,'M44 90L47 65 43 48 52 38 58 39 65 42 68 58 62 77 68 90Z')
  profile(p,57,34,.82,5,false,-.2)
  poly('#994d46',62,47,78,45,80,62,65,64)
  line('#543447',4,69,48,65,39)
  line('#293e39',4,75,49,76,38)
  line(ink,4,57,47,58,64,71,61)
  poly('#321936',-8,110,99,58,110,112)
  for(let i=0;i<10;i++) rect('#23162e',i*10,102-i*4.8,11,12)
  for(let i=0;i<7;i++) rect(ink,i*15,74-i*7.2,1.5,37)
  line(ink,3,-10,78,100,26)
  line('#fead73',1,-7,75,100,24)
}

function lastShow(p) {
  const { rect, path, poly, line, ink, glow, fade } = p
  wall(p,'ink',56,50)
  rect(ink,36,30,52,34)
  rect(fade(50,33,61,62,'#879cff','#d9a4cc'),39,32,47,29)
  poly('#684a8e',39,49,60,38,72,54,86,47,86,61,39,61)
  rect('#ffeda6',61,51,21,2.4)
  rect('#d65c78',69,55,13,2)
  glow('#8893ffe1',56,43,30)
  cabinet(p,36,73,67)
  rect(ink,64,68,18,5)
  rect('#ffb473',77,70,1,1)
  path('#372744','M-6 108V71Q13 58 31 61Q46 68 67 106Z')
  profile(p,23,56,1.19,0,false,-.16)
  line('#9d88d4',1,31,61,42,67,46,75)
  path(ink,'M-7 76Q12 69 38 74 L47 100 74 103 93 119 -4 119Z')
  drape(p,false,13,'#52234a',.45)
}

function fleur(p) {
  const { rect, line, oval, ink } = p
  wall(p,'pine',62,44)
  rect('#46254291',-6,-5,30,116)
  for(let i=0;i<6;i++) line('#efa8556d',.6,8+i*4,25,8+i*4,73)
  cabinet(p,-9,82,118)
  pot(p,26,82,1.28,2,'#4c5466')
  rect(ink,67,37,2,45)
  oval(ink,68,82,9,2)
  oval('#db7b53',68,57,5,9)
  oval('#562337',68,68,4,6)
  pendant(p,68,36,1.4,1)
  voile(p,-9,34,'#c6b89b',.64)
  voile(p,72,30,'#ffdcb7',.45)
}

export const homes = [
  firstPressing, siesta, cuttingGarden, supper, nightMusic, quietBlue,
  garnet, lastVolume, birdwatch, rinsed, fourHands, lace,
  wetPaint, afterClass, danceBreak, glassRiver, marginalia, blanket,
  slides, fixie, snapshots, washingDay, sprouting, homeStudio,
  chaise, cutOnBias, onTheLine, songbird, peaSilk, pantry,
  lampshades, geranium, eveningExtra, oneMoreStory, caseClock, eauDeFleurs,
  slowFan, radio, sauce, mobile, logOff, gathering,
  sleepingIn, birdsOfParadise, seamstress, landing, lastShow, fleur
]
