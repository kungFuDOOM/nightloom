import {brass,bronze,ink,pearl,teal,ruby,sides,panel,frame,marque,pin,fan,handles,bill} from './joinery.js'

const cobalt={kind:'glass',color:0x225175,glow:.59}
const coral={kind:'paint',color:0xed4649,glow:.84}

function booth(b,label,x) {
  // The cashier occupies the centre lights of the old industrial sash.
  // The two side windows retain its verticals and patterned transom.
  panel(b,x,.739,5.077,2.039,.102,cobalt)
  for(const side of sides) {
    const u=x+side*1.797
    fan(b,u,.862,.111,.716,1.703,5,brass)
    panel(b,u,1.559,1.313,.834,.121,teal)
    if(side<0)marque(b,u,1.623,1.166,.711,.144,label,'prices')
    else {
      frame(b,u,1.623,1.166,.711,[[0,.123],[.023,.144,brass],[.043,.124,bronze]])
      // A cast brass clipper under sail inside the gilt line.
      b.tri([u-.43,1.878,.147],[u-.068,1.879,.147],[u-.068,2.208,.147],brass)
      b.tri([u-.025,1.878,.147],[u+.399,1.878,.147],[u-.025,2.278,.147],pearl)
      b.quad([u-.306,1.751,.147],[u+.36,1.751,.147],[u+.455,1.838,.147],[u-.465,1.838,.147],coral)
    }
    for(const v of [1.063,2.503])
      b.box(x+side*v,1.758,.122,.053,2.06,.099,bronze)
  }
  frame(b,x,.694,2.068,2.119,[[0,.04],[0,.167,teal],[.038,.214,bronze],
    [.077,.221,brass],[.126,.168,ink]])
  panel(b,x,.81,1.853,1.88,.17,teal)
  label('booth',x,1.116,1.814,1.205,.179,.83)
  marque(b,x,2.293,1.883,.384,.221,label,'tickets',1.19)
  for(const s of sides) {
    b.box(x+s*.698,1.679,.184,.041,1.228,.074,brass)
    for(let j=0;j<5;j++)pin(b,x+s*.977,1.182+.286*j,.219,.033)
  }
  // Bronze speaking grille with a perforated insert and a slotted tray.
  b.rod([x,1.659,.16],[x,1.659,.212],.183,brass,20,.17)
  b.rod([x,1.659,.21],[x,1.659,.221],.143,ink,20,.143)
  for(let i=-3;i<=3;i++) {
    const w=Math.sqrt(.146**2-(i*.034)**2)
    b.rod([x-w,1.66+i*.034,.225],[x+w,1.66+i*.034,.225],.009,bronze,4,.009,false)
  }
  panel(b,x,1.041,.579,.196,.194,ink)
  b.box(x,1.055,.201,1.938,.07,.194,bronze)
  panel(b,x,1.047,1.866,.022,.3,brass)
  for(let i=0;i<4;i++) {
    const u=x-.069+i*.013,y=1.094+i*.005
    b.box(u,y,.24,.154,.005,.093,i%2?brass:ruby)
  }
  label('stub',x-.02,1.112,.151,.002,.29,.93,.055)
  for(let j=0;j<4;j++)panel(b,x,.884+j*.031,1.679,.012,.176,bronze)
}

function backstage(b,label,x) {
  // Cast and crew use the older double door, behind the roof of the stop.
  const y=2.136
  marque(b,x,y,1.443,.329,.116,label,'stage',1.08)
  for(const s of sides) {
    const u=x+s*.342
    frame(b,u,.657,.548,1.434,[[0,.08],[.036,.15,bronze],[.067,.133,teal]])
    panel(b,u,.71,.435,1.316,.135,{kind:'glass',color:s<0?0xcf513e:0xf29d57,glow:.75})
    b.box(u,1.382,.146,.026,1.359,.03,ink)
    for(const i of [1,2,3])b.box(u,.709+i*.329,.145,.427,.026,.027,ink)
    b.box(x+s*1.011,1.968,.073,.131,.736,.146,teal)
    panel(b,x+s*1.011,1.659,.068,.608,.148,coral)
  }
  handles(b,x,1.043,.165,.126)
  bill(b,label,x+1.889,.603,1.182,1.483,'ballet')
}

export function clipper(b,label) {
  const pitch=(22.9-.75)/4
  backstage(b,label,pitch*.5)
  booth(b,label,1.5*pitch)
  // A rack of practice costumes behind the other bay, by the bus shelter.
  const x=-pitch*.5
  panel(b,x,.739,5.077,2.039,.103,{kind:'glass',color:0xc27d71,glow:.44})
  panel(b,x,2.527,5.07,.035,.109,ink)
  for(let j=0;j<6;j++) {
    const u=x-1.922+j*.737,h=1.731+(j%3)*.044
    const jacket=j===1||j===4||j===5
    const cloth=j===2?coral:jacket?ink:ruby
    panel(b,u,2.228,.022,.32,.113,ink)
    b.tri([u-.207,h+.417,.116],[u+.207,h+.417,.116],[u,2.371,.116],ink)
    b.quad([u-.144,h,.124],[u+.121,h,.124],[u+.192,h+.424,.124],[u-.201,h+.424,.124],cloth)
    if(jacket) {
      for(const s of sides) {
        const v=u+s*.272,w=u+s*.167
        b.quad([v-.043,h-.139,.122],[v+.038,h-.139,.122],
          [w+.03,h+.426,.122],[w-.034,h+.426,.122],ink)
      }
      b.tri([u,h+.108,.126],[u+.089,h+.437,.126],[u-.088,h+.437,.126],j===4?brass:teal)
      b.quad([u-.203,h-.209,.123],[u+.187,h-.154,.123],[u+.119,h+.011,.123],[u-.144,h+.011,.123],ink)
    } else {
      const hem=i=>[u+i*.118,h-(j===2?.634:.411)+Math.abs(i)*.038,.125+(i%2?.009:0)]
      const waist=i=>[u+i*.039,h+.04,.126]
      for(let i=-3;i<3;i++)b.quad(hem(i),hem(i+1),waist(i+1),waist(i),i%2?ruby:coral)
      panel(b,u,h+.038,.26,.029,.129,brass)
    }
  }
  for(let i=-2;i<=2;i++)b.box(x+i*1.019,1.754,.124,.056,2.04,.08,ink)
  b.box(x,1.21,.141,5.056,.094,.071,teal)
}
