import { CanvasTexture, CatmullRomCurve3, LatheGeometry, TubeGeometry, Vector2, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'

const X = 35.25, Y = -2.55, Z = 2.15, top = .76
const tau = 2 * Math.PI
const paint = color => ({kind:'paint', color})
const glaze = color => ({kind:'ceramic', color})
const gilt = {kind:'zinc', color:0xe7a55b}
const gold = {kind:'zinc', color:0xffda84, glow:.26}
const black = {kind:'iron', color:0x253047}
const teal = {kind:'paint', color:0x2b5865}
const milk = glaze(0xffecd0)
const book = [-.106, .21, -.57]
const mugs = [[-.329,-.005, 2.9], [.315,.075,-.54]]
const kettle = [-.046,-.23,-.42]
const bud = [.211,-.239]

export function tea(ctx,b) {
  const art = new Batch()
  art.push(0,Y)
  chair(ctx,b,art,X-.74,Z+.5,-1.03,0xdc5144)
  chair(ctx,b,art,X+.755,Z+.36,.8,0xc9413e)

  b.push(X,0,Z)
  art.push(X,0,Z)
  pedestal(ctx,b)
  face(art, .487, top, 256, 256, 240, 'ceramic', 44)

  b.push(0,top)
  art.push(0,top)
  sketchbook(b,art)
  for (const [i,[x,z,yaw]] of mugs.entries()) {
    b.push(x,0,z,yaw)
    teacup(b,i)
    b.pop()
  }
  b.push(kettle[0],0,kettle[1],kettle[2])
  art.push(kettle[0],0,kettle[1],kettle[2])
  teapot(b,art)
  art.pop()
  b.pop()
  b.push(bud[0],0,bud[1],-.34)
  posy(b)
  b.pop()
  b.pop().pop()
  art.pop().pop().pop()
  ctx.disc(X, Y+.45, Z, .482, .9)
  ctx.contact(X,Y,Z,.66,.64,.52)
  return art.build(ctx, {map:atlas(), name:'Cane, enamel and paper'})
}

// The round tabletop and both cane seats share one sheet with the sketches.
const uv = (x,y) => [x/1024,1-y/512]
function face(b,r,y,cx,cy,rad,kind,n) {
  const xyz = a => [r*Math.sin(a), y, r*Math.cos(a)]
  const coord = a => uv(cx+rad*Math.sin(a), cy+rad*Math.cos(a))
  for (let i=0;i<n;i++) {
    const a=i*tau/n, end=(i+1)*tau/n
    b.tri([0,y,0],xyz(a),xyz(end), {color:0xffffff,kind}, [uv(cx,cy),coord(a),coord(end)])
  }
}

function curve(b,pts,r,c,n=16,sides=6) {
  const spine = new CatmullRomCurve3(pts.map(p=>new Vector3(...p)))
  b.mesh(new TubeGeometry(spine,n,r,sides), c)
}

// Each step gives the new height, radius, and finish up to that point.
function turn(b,n,steps) {
  for (let i=1;i<steps.length;i++) {
    const [y,r] = steps[i-1], [h,s,c] = steps[i]
    b.rod([0,y,0],[0,h,0],r,c,n,s,false)
  }
}

function chair(ctx,b,art,x,z,yaw,hue) {
  const red=paint(hue), worn=paint(0xf3855b), lacquer=paint(0x8c2d35)
  b.push(x,0,z,yaw)
  art.push(x,0,z,yaw)
  for (const side of [-1,1]) {
    for (const front of [-1,1]) {
      const foot=[.19*side,0,.19*front]
      const end=[.143*side,.435,.143*front]
      b.rod(foot,end,.012,red,8,.022,false)
      b.rod(foot,[.186*side,.04,.186*front],.0135,gilt,7,.015,false)
      b.rod(foot,[.189*side,.012,.189*front],.014,black,7)
      const u=Math.sin(yaw), v=Math.cos(yaw)
      ctx.contact(x+v*foot[0]+u*foot[2],Y,z+v*foot[2]-u*foot[0],.074,.067,.6)
    }
  }
  turn(b,20,[[.218,.233],[.238,.233,lacquer],[.239,.225,red],[.218,.225,lacquer]])
  b.rod([0,.417,0],[0,.43,0],.216,paint(0x753543),24)
  turn(b,24,[[.422,.217],[.432,.226,lacquer],[.46,.226,red],[.468,.216,worn],
    [.466,.195,red],[.461,.188,lacquer],[.446,.188,black]])
  face(art,.191,.459,648,384,112,'cloth',24)

  // The two steam-bent bows meet at the crest and spring from the rear feet.
  const hoop = [[-.144,.41,.145],[-.202,.616,.155],[-.22,.789,.197],
    [-.166,.914,.244],[0,.962,.279],[.166,.914,.244],
    [.22,.789,.197],[.202,.616,.155],[.144,.41,.145]]
  curve(b,hoop,.021,red,24,8)
  curve(b,[[-.106,.448,.181],[-.081,.569,.222],[-.135,.747,.226],
    [-.095,.866,.253],[0,.902,.266],[.095,.866,.253],
    [.135,.747,.226],[.081,.569,.222],[.106,.448,.181]],.015,red,22)
  for (const s of [-1,1]) {
    curve(b,[[s*.214,.426,-.019],[s*.213,.493,.069],[s*.2,.578,.157]],.011,lacquer,6)
    b.rod([s*.194,.602,.156],[s*.201,.624,.159],.023,gilt,8,.023,false)
    b.rod([s*.175,.61,.157],[s*.224,.61,.157],.009,gold,6)
  }
  b.rod([0,.902,.267],[0,.96,.278],.018,gilt,7,.014,false)
  curve(b,[[-.162,.929,.242],[-.098,.964,.264],[-.024,.981,.278]],.003,worn,5,4)
  art.pop()
  b.pop()
  ctx.contact(x,Y,z,.422,.42,.37)
  ctx.disc(x,Y+.476,z,.277,.952)
}

function pedestal(ctx,b) {
  // Tripod casting. Each foot fans out from one rib of the fluted stem.
  for (let i=0;i<3;i++) {
    const a=.44+i*tau/3
    b.push(0,0,0,a)
    curve(b,[[0,.295,.037],[0,.197,.084],[0,.117,.235],
      [0,.086,.308],[0,.031,.339]],.029,teal,9,7)
    curve(b,[[0,.139,.06],[0,.13,.105],[0,.138,.175]],.013,black,4)
    b.rod([0,0,.339],[0,.042,.339],.042,black,8,.033)
    b.rod([0,.024,.339],[0,.04,.339],.039,gilt,8,.037,false)
    b.rod([0,.28,.055],[0,.62,.039],.009,paint(0x548580),5,.007,false)
    b.beam([0,.56,.033],[0,.699,.271],.03,.042,teal)
    b.pop()
    ctx.contact(X+.339*Math.sin(a),Y,Z+.339*Math.cos(a),.121,.121,.63)
  }
  turn(b,14,[[.086,0],[.12,.079,black],[.17,.09,teal],[.246,.074,teal],
    [.258,.079,gilt],[.278,.061,black],[.63,.041,teal],[.638,.057,gilt],
    [.658,.059,black],[.7,.156,teal]])
  b.rod([0,.686,0],[0,.708,0],.421,black,36)
  turn(b,44,[[.698,.417],[.713,.491,teal],[.731,.491,black],
    [.748,.497,gilt],[.757,.497,gold],[.762,.491,milk],[.7625,.482,milk],[.757,.48,gilt]])
}

function teacup(b,full) {
  const dye=glaze(full ? 0x267483 : 0xce4333)
  turn(b,16,[[.001,.054],[.014,.091,dye],[.018,.091,milk],[.017,.083,dye],
    [.011,.045,milk],[.01,.027,glaze(0x8c6559)],[.019,.029,teal],
    [.025,.026,dye],[.039,.047,milk],[.075,.057,dye],[.082,.058,milk],
    [.084,.059,gold],[.083,.053,milk],[.044,.044,glaze(0xeac6a4)]])
  curve(b,[[.051,.07,0],[.078,.074,0],[.083,.049,0],[.067,.035,0],[.044,.04,0]],.006,milk,9,5)
  const y=full ? .073 : .055, r=full ? .052 : .047
  b.rod([0,y-.007,0],[0,y,0],r,glaze(full ? 0x79382e : 0xb1633d),16)
  curve(b,[[-.036,y+.001,-.006],[-.024,y+.001,-.026],[-.01,y+.001,-.035]],.0017,gold,4,3)
}

function teapot(b,art) {
  const red=glaze(0xc93631), rust=glaze(0x843134)
  turn(b,24,[[.001,.066],[.014,.07,rust],[.024,.096,red]])
  const belly = new LatheGeometry([new Vector2(.096,.024),new Vector2(.112,.054),
    new Vector2(.119,.084),new Vector2(.118,.114),new Vector2(.109,.143)],12,-tau/4,tau/2)
  const coords=belly.attributes.uv
  for (let i=0;i<coords.count;i++)
    coords.setXY(i,...uv(897+226*(coords.getX(i)-.5),374-77*coords.getY(i)))
  art.mesh(belly,glaze(0xffffff))
  art.push(0,0,0,tau/2).mesh(belly,glaze(0xffffff)).pop()
  turn(b,24,[[.143,.109],[.17,.082,red],[.176,.076,gilt],[.188,.079,black],
    [.195,.08,red],[.217,.033,red],[.219,.018,gilt],[.23,.015,black],
    [.237,.025,black],[.249,.024,black],[.253,0,teal]])
  // Wide joint at the shoulder, tapering to the rolled lip of the spout.
  const lip=[-.21,.203,0]
  b.rod([-.084,.076,0],[-.145,.107,0],.042,red,10,.03,false)
  b.rod([-.13,.097,0],[-.168,.164,0],.031,red,10,.017)
  b.rod([-.159,.155,0],lip,.018,red,10,.022)
  b.rod([-.197,.191,0],lip,.02,gilt,10,.024,false)
  b.rod([-.204,.198,0],[-.212,.204,0],.016,black,10)
  curve(b,[[-.088,.323,0],[0,.342,0],[.088,.323,0]],.016,{kind:'wood',color:0xc68048},8,7)
  for (const s of [-1,1]) {
    curve(b,[[s*.106,.144,0],[s*.132,.238,0],[s*.12,.291,0],[s*.088,.322,0]],.011,black,7)
    b.rod([.097*s,.14,0],[.125*s,.14,0],.02,black,8)
    b.rod([.125*s,.14,0],[.128*s,.14,0],.009,gold,6)
    b.rod([.082*s,.325,0],[.094*s,.32,0],.017,gilt,7)
  }
  // Brush marks on the lacquer, thin as the glazing flash.
  curve(b,[[-.077,.15,.071],[-.055,.16,.074],[-.033,.164,.079]],.003,paint(0xf9845d),6,4)
  b.rod([-.014,.165,.084],[0,.166,.087],.002,gold,5)
}

function posy(b) {
  // A single poppy saved in a little sea-glass bottle.
  turn(b,10,[[.001,.043],[.014,.048,teal],[.112,.045,glaze(0x368884)],
    [.141,.021,glaze(0x60aea0)],[.173,.021,glaze(0x398885)],
    [.176,.026,glaze(0x83c8aa)],[.188,.026,teal],[.19,.018,glaze(0x9edcc4)],
    [.18,0,black]])
  b.rod([-.028,.038,.038],[-.026,.105,.038],.003,glaze(0xc1e4bf),4,.002)
  const stem={kind:'leaf',color:0x608451}
  curve(b,[[0,.18,0],[.016,.26,0],[.067,.356,0],[.074,.45,0]],.0035,stem,9,4)
  curve(b,[[.016,.256,0],[-.016,.301,0],[-.038,.3,0]],.0025,stem,6,4)
  b.sphere(-.041,.295,0,.009,.017,.01,paint(0xb59b47),6,4)
  for (const [x,y,s,d] of [[.051,.33,.074,.065],[.03,.291,-.083,-.026],[.01,.24,.097,-.041]]) {
    const p=[x,y,0], q=[x+s,y+.036,d], m=[x+s*.55,y+.048,d*.57]
    b.quad(p,[x+s*.62,y+.026,d*.52],q,m,{kind:'leaf',color:0x397164})
    b.quad(p,m,q,[x+s*.49,y+.052,d*.27],{kind:'leaf',color:0x789c58})
  }
  b.push(.074,.446,0)
  for (let i=0;i<6;i++) {
    const a=i*tau/6
    b.push(0,0,0,a)
    const h=.032-Math.cos(a)*.03+.009*(i%2)
    const c={kind:'leaf',color:[0xffa92a,0xf79a2c,0xffc342,0xffdf62,0xfac13b,0xffb82d][i]}
    const heart=[0,h*.39,.037], l=[-.038,h,.048], r=[.035,h-.004,.045]
    const tip=[.006,h+.011,.068]
    b.quad([-.005,0,0],[.005,0,0],r,heart,c)
    b.tri([-.005,0,0],heart,l,c)
    b.quad(heart,r,[.027,h+.008,.062],tip,c)
    b.quad(heart,tip,[-.014,h+.016,.066],l,c)
    b.rod([0,.013,0],[0,.029,.018],.002,gold,4,.003,false)
    b.pop()
  }
  b.sphere(0,.018,0,.017,.013,.016,paint(0x873a2d),7,4)
  b.pop()
}

function sketchbook(b,art) {
  b.push(book[0],0,book[1],book[2])
  art.push(book[0],0,book[1],book[2])
  const cover=paint(0x214958)
  b.box(0,.004,0,.392,.008,.234,cover)
  b.rod([0,.012,-.118],[0,.012,.118],.011,cover)
  for (const s of [-1,1]) {
    b.box(.096*s,.013,0,.181,.012,.225,0xd7ac83)
    b.box(.098*s,.018,0,.18,.004,.226,0xf8ddae)
    b.box(.096*s,.021,0,.181,.004,.224,0xe9c998)
    const side=[[0,.024],[.02,.032],[.077,.026],[.165,.024],[.19, s<0 ? .038 : .026]]
    for (let i=1;i<side.length;i++) {
      const [a,h]=side[i-1], [d,k]=side[i]
      const l=s>0?a:-d, r=s>0?d:-a, y=s>0?h:k, v=s>0?k:h
      const tex=x=>768+x*1242
      art.quad([l,y,.113],[r,v,.113],[r,v,-.113],[l,y,-.113],
        {color:0xfffcf1,kind:'paper'},[uv(tex(l),252),uv(tex(r),252),uv(tex(r),20),uv(tex(l),20)])
      for (const z of [-.1125,.1125])
        b.quad([l,.021,z],[r,.021,z],[r,v,z],[l,y,z],0xc39470)
    }
  }
  // A bookmark slips out of the spine and over the edge of the table.
  const ribbon={kind:'cloth',color:0xd63638}
  const tail=[[0,.108,.013],[.006,.136,.002],[.017,.224,.003],
    [.018,.273,.006],[.018,.279,-.037],[.014,.269,-.102]]
  for (let i=1;i<tail.length;i++) {
    const [x,z,y]=tail[i-1], [u,w,v]=tail[i]
    b.quad([x-.008,y,z],[x+.008,y,z],[u+.008,v,w],[u-.008,v,w],ribbon)
  }
  // Yellow drawing pencil, left across the margin.
  b.push(.115,.031,.08,.17)
  b.rod([-.065,0,0],[.063,0,0],.005,paint(0xe39325),6)
  b.rod([-.081,0,0],[-.065,0,0],.001,0xe7ba8a,6,.005)
  b.rod([-.084,0,0],[-.079,0,0],0,black,5,.002)
  b.rod([.063,0,0],[.074,0,0],.0055,gilt,7)
  b.rod([.074,0,0],[.081,0,0],.005,paint(0xc05548),7)
  b.pop()
  art.pop()
  b.pop()
}

function atlas() {
  const c=document.createElement('canvas')
  c.width=1024
  c.height=512
  const g=c.getContext('2d',{willReadFrequently:true})
  g.fillStyle='#efd0a0'
  g.fillRect(0,0,1024,512)
  const roll=rng(83819)
  const disk=(x,y,r,c,w)=>{
    g.beginPath()
    g.arc(x,y,r,0,tau)
    if (w) {
      g.lineWidth=w
      g.strokeStyle=c
      g.stroke()
    } else {
      g.fillStyle=c
      g.fill()
    }
  }
  // Weathered enamel and a double stripe, abraded along the rolled rim.
  disk(256,256,250,'#f5ddba')
  disk(256,256,233,'#32696b',6)
  disk(256,256,226,'#638880',2)
  disk(256,256,221,'#b78358',1)
  for (let i=0;i<450;i++) {
    const a=roll()*tau, r=221+roll()*24
    disk(256+Math.sin(a)*r,256+Math.cos(a)*r,roll()**4*3+.6,roll()<.8?'#ffe5bd81':'#87545551')
  }
  g.save()
  g.translate(256,256)
  g.scale(240/.487,240/.487)
  disk(.025,.094,.042,'#a6534638',.002)
  disk(.022,.096,.044,'#ac69432b',.003)
  function shade(x,z,r) {
    const grad=g.createRadialGradient(x,z,0,x,z,r)
    grad.addColorStop(0,'#3c1526d9')
    grad.addColorStop(.51,'#522136ad')
    grad.addColorStop(.79,'#6e284043')
    grad.addColorStop(1,'#6e284000')
    disk(x,z,r,grad)
  }
  for (const [x,z] of mugs) shade(x-.005,z+.012,.129)
  shade(kettle[0]-.008,kettle[1]+.013,.148)
  shade(bud[0]-.005,bud[1]+.008,.074)
  g.translate(book[0]-.003,book[1]+.002)
  g.rotate(-book[2])
  for (let i=0;i<10;i++) {
    const d=i*.0018
    g.fillStyle='#62253819'
    g.fillRect(-.194-d,-.117-d,.388+d*2,.234+d*2)
  }
  g.restore()

  // Two-colour cane woven in a broken chevron, darkened under the seat rim.
  g.save()
  g.translate(648,384)
  disk(0,0,120,'#743e37')
  g.clip()
  for (let j=-11;j<=11;j++) {
    for (let i=-10;i<=10;i++) {
      const s=Math.abs(Math.abs(j%10)-5)
      const k=Math.abs(i+40+s)%9
      g.fillStyle=k===0?'#ab5036':k===1||k===8?'#1b454b':k===2||k===7?'#457066':'#e6ad68'
      const x=14*i, y=j*12
      g.fillRect(x,y,12.7,10.8)
      g.fillStyle='#fff4bf5c'
      g.fillRect(x+1,y+.6,11,2)
      g.fillStyle='#461a242e'
      g.fillRect(x,y+8,12,2)
    }
  }
  const fade=g.createRadialGradient(0,0,73,0,0,114)
  fade.addColorStop(0,'#44153300')
  fade.addColorStop(1,'#491a307a')
  disk(0,0,117,fade)
  g.restore()

  // Two surviving gold swifts on worn red enamel.
  g.save()
  g.translate(897,335)
  const red=g.createLinearGradient(0,-38,0,39)
  red.addColorStop(0,'#c93631')
  red.addColorStop(.38,'#df4537')
  red.addColorStop(1,'#a0212c')
  g.fillStyle=red
  g.fillRect(-124,-57,248,138)
  for (const [x,y,s,a] of [[-15,4,1,-.27],[26,-6,.56,.17]]) {
    g.save()
    g.translate(x,y)
    g.rotate(a)
    g.scale(s,s)
    g.fillStyle='#ffdb91'
    g.fill(new Path2D('M-27 7L-10 1Q-12 -11 -29 -23Q-8 -17 -2 -6Q7 -18 23 -16Q7 -12 5 -3Q11 -5 15 0L10 0Q7 4 -7 4L-21 12L-15 5Z'))
    g.restore()
  }
  for (let i=0;i<45;i++) disk(roll()*81-41,roll()*37-21,roll()*1.5,'#a72a2d93')
  g.restore()
  spread(g,roll,disk)
  return new CanvasTexture(c)
}

// Quick bridge studies on the left. On the facing page the artist has gone
// back into the wash with a dark pen to pull out the flight feathers.
function spread(g,roll,disk) {
  g.save()
  g.translate(768,20)
  const ink='#252b46', blue='#4f7287', red='#cb4131', paper='#fff0c8'
  const fill=(d,c)=>{g.fillStyle=c; g.fill(new Path2D(d))}
  const pen=(d,w=2,c=ink)=>{g.lineWidth=w; g.strokeStyle=c; g.stroke(new Path2D(d))}
  g.fillStyle=paper
  g.fillRect(-246,-10,492,252)
  const fold=g.createLinearGradient(-32,0,28,0)
  fold.addColorStop(0,'#b7755d00')
  fold.addColorStop(.49,'#92594d80')
  fold.addColorStop(.51,'#77404677')
  fold.addColorStop(1,'#f0bd7900')
  g.fillStyle=fold
  g.fillRect(-32,0,60,232)
  g.lineJoin='round'

  g.save()
  g.translate(-227,12)
  fill('M10 57L103 38L90 44L204 36L188 45L204 47L199 101L24 109L12 98L24 91Z','#f5bb89')
  disk(69,74,30,'#e37045')
  for (let i=0;i<2;i++) {
    let x=14
    while (x<198) {
      const h=12+roll()**3*45, w=5+roll()*12, y=130+18*i
      g.fillStyle=i?'#343952e6':'#5c6e84b1'
      g.fillRect(x,y-h,w,h)
      if (roll()<.35) g.fillRect(x+w*.3,y-h-7,w*.5,8)
      x+=w+roll()*2
    }
  }
  pen('M9 33L201 31L204 151L12 150L14 28',1)
  pen('M5 155L192 143M19 162L165 153M86 159L205 153',3,blue)
  pen('M2 133L212 76',11,paper)
  pen('M3 131L212 74',6)
  pen('M4 135L212 78',1)
  fill('M130 126L132 17L163 12L162 122L152 126L155 39Q148 14 141 40L140 122Z',ink)
  pen('M132 110L135 22L162 17M155 120L158 39',2,red)
  pen('M15 120Q89 110 134 23M160 18Q182 61 203 68M128 20L169 13')
  for (let i=1;i<12;i++) {
    const t=i/12, x=15+148*t-29*t*t
    pen('M'+x+' '+(120-20*t-77*t*t)+'L'+x+' '+(133-x*.274),.8)
  }
  for (let i=0;i<3;i++) {
    g.save()
    g.translate(12+i*45,185+Math.sin(4*i)*13)
    g.rotate(i*.35-.5)
    fill('M0 0Q9 -7 17 -1Q22 -12 38 -13Q22 -8 18 6Q13 -2 0 0',i===2?red:ink)
    g.restore()
  }
  pen('M170 176l-3 19 7-6 3 4 6-10 2 7 6-7 6 3 4-10M159 201l46-10',1.5)
  g.restore()

  disk(143,93,65,'#e85b3f')
  disk(144,92,69,'#ca392e8a',1.5)
  fill('M120 136L143 81L193 42L177 66L202 48L182 74L211 58L187 88L213 76Q186 131 157 141Z',ink)
  fill('M93 143L29 176L45 178L32 187L52 185L49 195L123 164Z',ink)
  fill('M43 175L108 142L117 155Z',blue)
  fill('M91 139Q124 126 140 103Q154 85 177 100L184 108L205 116L186 119Q179 160 132 165L86 161Z',ink)
  fill('M77 153Q124 124 146 107Q158 90 176 103Q161 105 174 129Q165 164 98 159Z',blue)
  fill('M131 117Q154 90 174 105L168 118L175 123L163 123L166 133L156 129L151 140Z','#28726f')
  fill('M164 128Q145 160 91 155Q148 166 169 136Z','#7aa4a2')
  disk(168,108,6,paper)
  disk(169,108,4,ink)
  fill('M142 138L106 140L75 121L83 120L46 98L62 101L24 65L42 71L17 34L50 52L26 14L78 49L65 11Q113 37 128 77Z',ink)
  fill('M142 139L77 113L126 127L60 81L111 100L43 32L108 82L76 23Q127 51 142 139Z','#8aa7ae')
  fill('M136 136L97 110L120 117L78 76L119 100L96 59Q132 81 136 136Z',blue)
  pen('M148 138Q141 88 120 69M151 148Q124 135 88 100',3)
  pen('M162 133Q126 97 129 56M26 21Q28 47 60 77M22 60L36 77M18 173L95 135',1)
  pen('M39 197L72 189M25 197L29 196M93 171L109 168',2,red)
  for (let i=0;i<8;i++) pen('M'+(96+i*4)+' '+(122+i*2)+'l-2 7',1.5,paper)
  pen('M42 215L239 185',14,'#5b23332c')
  pen('M42 215L239 185',9,'#5b23333d')
  for (let i=0;i<320;i++) disk(470*roll()-235,232*roll(),roll()*1.1,'#7c4f433b')
  g.restore()
}
