import {merchandise} from './displays.js'
import {foyer} from './foyer.js'
import {specialty} from './specialty.js'

const ink='#19152e', gloom='#291632', milk='#ffefbe'

function studio(g,i) {
  const {oval,path,box,stroke,shape,type,grad,glare,random,at}=g
  const cold=[0,4,9,11,16,18,19,21,23].includes(i)
  const wall=cold?'#457787':'#a24950'
  const strip=cold?'#83f5e0':'#ffb264'

  function lamp(x,y) {
    stroke(ink,2,x,0,x,y+4)
    oval(ink,x,y,4,9)
    path(gloom,`M${x-25} ${y+17}q2 -20 25 -20t25 20`)
    oval(milk,x,y+16,23,3.1)
    shape('#ffc25b24',x-21,y+17,x+21,y+17,x+70,y+119,x-68,y+119)
    glare(x,y+21,49,'#ffa84abb')
    box('#fff8df',x-11,y+15,24,2)
  }

  function leafPot(x,y,r) {
    at(x,y,0,()=>{
      g.c.scale(r,r)
      for(let j=0;j<11;j++) {
        const a=random()*1.96-.98, h=55+random()*47
        at(random()*16-8,-15,a,()=>{
          const green=['#498474','#272642','#34666a','#323255'][j%4]
          stroke('#17213b',2,0,0,0,-h+2)
          path(green,`M0 ${-h}q22 20 2 43q-14 -21 -2 -43`)
          stroke(j%3?'#7cb286':'#e5955d',1.3,2,-h+7,2,-h+25)
        })
      }
      shape(gloom,-23,-29,23,-29,17,0,-14,0)
      shape('#7c4542',7,-28,23,-28,17,-3,14,-3)
      box('#e49068',-23,-31,46,3)
      box('#352033',-23,-29,48,4)
      stroke('#f1c58b',1.4,-20,-23,-16,-3)
    })
  }

  function record(x,y,size,j) {
    at(x,y,-.09+random()*.16,()=>{
      const iris=['#b03656','#da6552','#70b49b','#e9a762','#576b90'][j%5]
      g.c.scale(size/60,size/60)
      box('#190f26',-34,-34,67,67)
      box(iris,-30,-30,60,60)
      if(j%2) {
        for(let k=0;k<8;k++)shape(k%2?gloom:milk,-28+k*6,-11,-21+k*6,-14,-10+k*5,19,-16+k*5,19)
      } else {
        oval(gloom,2,2,21)
        oval(iris,-7,0,13)
        oval(milk,0,-3,7)
      }
      type(gloom,['MOTION','EAST','STOP','HEAT','LUSH'][j%5],0,-25,46,6)
      box(milk,-19,24,38,1.4)
      box('#c58a6a',-31,31,54,1)
    })
  }

  function base() {
    box(grad(0,0,0,213,ink,wall,wall,gloom),0,0,408,220)
    shape('#2b1d35cf',0,0,408,0,361,58,68,58)
    for(let k=0;k<8;k++) {
      const x=-18+k*65, r=76+k*37
      shape(ink,x,0,x+20,0,r+9,58,r,58)
      if(k%2===1)shape(strip+'b3',x+14,15,x+27,15,r+16,41,r+6,41)
    }
    const offset=13*random()
    for(let x=offset;x<408;x+=53) {
      box(random()<.5?'#26173942':'#ffde9823',x,56,37,136)
      box('#251d3636',x+37,60,3,123)
    }
    box('#17112b7b',0,61,408,3)
    box('#efceae85',72,62,156,1.2)
    box(ink,0,175,408,45)
    shape('#774d5a',0,212,78,175,359,175,408,204,408,220,0,220)
    box('#30152cc7',0,176,408,9)
  }
  return {lamp,leafPot,record,base,strip}
}

function rink(g) {
  const {box,shape,path,stroke,oval,grad,random,glare,type,at}=g
  box(grad(0,0,0,205,'#25102e','#522755','#e3577d','#863968','#321d40'),0,0,408,220)
  for(let j=0;j<7;j++) {
    const x=j*74-18,y=25+random()*44
    stroke(ink,3,x,0,x,y)
    oval(ink,x,y,13)
    oval('#9affdd',x,y+7,10,5)
    shape('#77ddde45',x-8,y+6,x+9,y+6,x-19,164,x-109,164)
    glare(x,y+10,38,'#42fbe8b5')
    stroke('#e15579',3,x-69,0,x-10,24,x+32,0)
  }
  for(let j=0;j<39;j++) {
    const x=random()*408,y=84+random()*20
    box(j%4===0?'#7af8ea':'#ffc28e',x,y,5,2)
    box(gloom+'83',x+3,106,7,21)
  }
  for(const y of [117,125,156])box(y===125?ink:'#6ffadf',0,y,408,3)
  for(let j=0;j<38;j++) {
    const x=random()*408,y=135+random()*74
    stroke(j%2?'#ff80be99':'#82dcecb7',1.7,x,y,x-17,y+1,x-36,y)
  }
  // A skater pushes off, the rear boot lifted just off the floor.
  path(ink,'M239 159L251 133L239 101L231 88L214 92L205 114L165 129L162 138L203 133L219 120L224 132L187 156L160 149L155 161L191 172L239 145L232 159Z')
  path('#dd3865','M211 94L229 72L248 76L272 113L240 121L226 102L216 122L195 130L191 120Z')
  path(ink,'M248 76L275 86L288 49L294 50L289 90L271 101L245 91Z')
  oval(ink,229,63,13,18,-.38)
  path(ink,'M220 66Q189 64 207 45Q217 26 236 47L241 58Z')
  stroke('#99ffe2',2,231,45,220,41,206,49,205,57,213,65)
  stroke('#ffb466',2,248,78,274,88,285,55)
  shape('#98ead9',226,84,258,103,266,112,218,95)
  stroke('#d34264',6,233,161,248,160,255,164)
  stroke('#d34264',6,155,151,152,164)
  for(const [x,y] of [[233,168],[250,169],[147,152],[148,164]]) {
    oval('#5c2349',x,y,4.6)
    oval('#ffe598',x,y,2)
  }
  path('#31163080','M150 166L188 170L296 158L320 163L209 177Z')
  at(87,83,-.12,()=>{
    type('#fff0b6','FRIDAY',0,0,86,15,'italic bold')
    type('#a6ffe4','DISCO',0,21,93,21,'italic bold')
    stroke('#ffc1c4',2,-51,36,38,36)
  })
}

function club(g) {
  const {box,stroke,oval,shape,path,grad,glare,random}=g
  box(grad(74,131,321,98,'#621d37','#eb4c51','#ffb662','#a7393f'),0,0,408,220)
  for(let x=-4;x<440;x+=26) {
    const k=.28+random()*.5
    shape('#43162c70',x,0,x+19,0,x+16,175,x+4,175)
    box('#ffd67743',x+13,0,k*4,163)
  }
  path(ink,'M0 0H408V36Q376 58 305 13Q202 77 109 16Q29 60 0 31Z')
  for(const x of [70,175,320]) {
    box(ink,x-10,24,20,24)
    oval('#fff2a7',x,48,9,3)
    shape('#ffe0824f',x-8,48,x+8,48,x+50,174,x-63,174)
    glare(x,53,46,'#ffc34892')
  }
  // Piano lid and splayed legs. A single highlight follows the lid hinge.
  path(ink,'M59 121H221L199 148L184 154L176 187H170L169 151L103 148L94 187H87L89 145L66 141Z M60 118L64 79L195 115L197 123Z')
  shape('#74293d',62,124,216,124,196,131,83,133)
  stroke('#f3b37a',2,65,80,187,112)
  box('#ffe2a1',182,123,45,3)
  path(gloom,'M236 126L252 108L244 95L247 82Q255 77 263 85L267 102L284 108Q297 135 282 154L245 154L229 185H219L225 145L244 139L241 123L231 134L202 126L208 122Z')
  oval(ink,253,87,13,15,-.23)
  path(ink,'M238 86Q239 61 265 69Q284 78 264 98L255 88Z')
  stroke('#ffbb7a',2,245,71,261,68,270,76,269,86)
  box(ink,255,154,40,7)
  box(ink,273,156,6,24)
  stroke(ink,3,333,181,333,105,320,93)
  oval(ink,321,93,6,9,-.4)
  box(gloom,0,176,408,14)
  box('#ea9069',0,181,408,2)
  for(const x of [20,119,263,390]) {
    oval(ink,x,211,39,22)
    oval(ink,x+2,191,13,17,-.24)
    oval('#ea9069',x+5,175,6,1.4,.22)
  }
}

// The window receives a broken reflection of cornices across the street.
// Thin mineral deposits work into the upper corners, clear below.
function plate(g,i) {
  const {box,shape,stroke,drag,grad,random}=g
  const reflected=grad(0,0,0,220,'#7098cd70','#777ac538','#5a54971c')
  const height=47+random()*52
  shape(reflected,0,0,203,0,200,height,151,height+5,141,height+10,140,154,0,169)
  shape('#628cbc40',404,0,411,220,329,210,326,125,272,108,271,53,343,63,347,0)
  for(let j=0;j<12;j++) {
    const x=(j<6?10:283)+19*(j%6)
    if(random()<.6)shape('#fecda74e',x,78,x+13,79,x+12,92,x+1,90)
  }
  for(const u of [67+random()*106,337+random()*79]) {
    const w=13+random()*34
    shape('#cee3fc23',u,0,u+w,0,u-72,200,u-126,200)
    shape('#f1ddcf46',u-8,0,u-5,0,u-91,145)
    for(let j=0;j<14;j++) {
      const x=u+random()*15,y=24+random()*55
      stroke(j%2?'#d6eefe24':'#2b294c1e',random()*2,x-y*.54,y,x-y*.54-9,y+17)
    }
  }
  box(grad(0,0,0,220,'#090d26d4','#2a1c3311','#230d2800','#1d102123','#120c2fab'),0,0,408,220)
  if(i<12 && i!==10||i===16||i===19) {
    box(ink,0,31,408,6)
    box('#bea097',12,36,338,1)
    for(let x=78;x<400;x+=124)box(ink,x,1,5,32)
  }
  box(ink,0,0,408,7)
  box(ink,0,212,408,8)
  for(const x of [1,400]) {
    box(ink,x,0,7,220)
    box('#d7b286bf',x+5,15,1,188)
  }
  box('#fcc8a9ad',14,211,375,1.4)
  drag(4,0,400,19,42,'#fed99830')
  drag(6,198,400,20,30)
}

export function windowArt(g,i) {
  const room=studio(g,i)
  if(i>=24) {
    specialty(g,i)
    g.c.scale(328/408,1)
  } else if(i===0)rink(g)
  else if(i===1)club(g)
  else {
    room.base()
    if(i<12)merchandise(g,room,i)
    else foyer(g,room,i)
  }
  if(i!==15&&i!==17)plate(g,i)
}
