import {label} from '../../herald/stone.js'
import {face,panel,lightbox,leader,cellar,meter,cable,ground,drain,repair,bills,diamond,
  stone,iron,ink,coal,brass,gilt,patina,nickel,ivory,plum,lamp,amber,ice,pair} from './common.js'

const rose=lamp(0xff6451,1.28)
const jade=iron(0x52736e)

// Alternating pink marble and black slate. A few replacements of the
// chipped slabs are darker than the originals.
function walk(b,w,x=0) {
  const n=Math.floor(w/.681), pitch=w/n
  ground(b,x,.769,w,1.544,coal,.012)
  for(let j=0;j<n;j++) {
    const u=x-w/2+(j+.5)*pitch
    for(let k=0;k<2;k++) {
      const p=(k+j)%2?0x534258:(7*j+5*k)%11===0?0x694856:0x927474
      ground(b,u,.422+k*.658,pitch-.018,.637,stone(p),.015)
    }
    if(j%8!==3)ground(b,u,1.475,pitch-.03,.057,brass,.016)
    if(j%7===3)b.tri([u-.143,.018,.204],[u+.321,.018,.345],[u+.081,.018,.092],stone(0x494153))
  }
}

function stage(s,x) {
  const {b,tile,light}=s
  panel(b,x,0,.084,2.437,3.943,ink)
  panel(b,x,.075,.097,2.166,2.734,plum)
  panel(b,x,.025,.216,2.398,.076,brass)
  label(b,'BANDSHELL',x,2.966,.124,2.137,.255,amber)
  for(const k of pair) {
    const u=x+.521*k
    face(b,u,.151,.108,.99,2.537,iron(0x923846))
    face(b,u,.28,.113,.806,.701,plum)
    face(b,u,1.211,.117,.81,1.321,plum)
    face(b,u,.139,.12,.932,.102,brass)
    for(let i=0;i<3;i++) {
      const v=u+k*(i-1)*.18
      diamond(b,v,1.874,.129,.087,.461-i*.084,gilt)
      diamond(b,v,1.874,.135,.059,.385-i*.084,i===1?amber:ink)
    }
    panel(b,u,1.018,.181,.893,.087,brass)
    const a=x+k*1.131
    face(b,a,.123,.137,.08,2.637,brass)
    const t=x+k*.968
    panel(b,t,3.368,.174,.362,.457,plum)
    diamond(b,t,3.596,.18,.131,.184,gilt)
  }
  for(let i=0;i<3;i++)face(b,x,3.337+i*.19,.141,2.441-i*.542,.082,i===1?gilt:rose)
  panel(b,x,2.767,.215,2.518,.101,brass)
  for(let j=-7;j<=7;j++)face(b,x+j*.157,2.784,.221,.059,.062,amber)
  tile('cards',3,x-.469,1.323,.153,.336,.538,.147)
  light(x,2.832,1.079,5.728,0xff8047,1.51)
}

function playbills(s,x) {
  const {b,tile}=s
  panel(b,x,.123,.081,2.251,2.756,plum)
  face(b,x,.329,.092,1.995,2.164,ink)
  for(const k of pair) {
    panel(b,x+k*1.028,.194,.129,.079,2.571,brass)
    tile('cards',1,x+k*.474,.609,.107,.87,1.716,k===1?.288:.097,k===1?0xffebd3:0xd2dacc)
  }
  panel(b,x,.456,.133,2.06,.109,jade)
  panel(b,x,2.431,.143,2.19,.188,ink)
  face(b,x,2.496,.146,1.713,.055,amber)
}

// Footlights set into the wall on the way to the stage entrance.
// The handbills have been pasted across the boarded-up ticket booths.
function aisle(s,pitch,sign) {
  const {b,w}=s
  const count=Math.round(w/pitch)
  for(let i=0;i<count;i++) {
    const x=(i-(count-1)/2)*pitch
    if(i===sign)stage(s,x)
    else if(Math.abs(i-sign)===1)playbills(s,x)
    else {
      panel(b,x,.16,.079,2.103,2.412,jade)
      face(b,x,.705,.093,1.942,1.684,ink)
      if(i%3===1) {
        for(let j=0;j<11;j++)face(b,x,.755+j*.139,.123,1.812,.076,patina)
      } else {
        for(let j=0;j<5;j++)face(b,x-.756+.377*j,.782,.109,.353,1.56,iron(j%2?0x7e5149:0x996959))
        // Handbills on these boards follow their own reveal.
        b.push(0,0,.097)
        for(let j=-1;j<=1;j++) {
          const u=x+j*.547,y=1.024+.115*((i+j)%3)
          s.tile('cards',j===1?1:3,u,y,.129,.518,.975,.072)
          b.tri([u-.229,y,.038],[u+.143,y+.087,.038],[u-.25,y+.229,.038],ivory)
        }
        b.pop()
      }
      panel(b,x,.586,.162,2.204,.146,brass)
      diamond(b,x,.378,.096,.126,.128,amber)
    }
    if(i!==sign) {
      const v=x+.5*pitch
      if(i<count-1) {
        for(const k of pair)face(b,v+.186*k,.13,.122,.04,3.988,brass)
        diamond(b,v,3.883,.193,.087,.31,gilt)
      }
    }
  }
  walk(b,w-.218)
}

// Veneers on the tailor's shop fronts end at the sidewalk level.
// Continue the foundation and each threshold down to the yard.
function footing({b,w}) {
  panel(b,0,0,.104,w,.163,stone(0x443748))
  panel(b,0,0,.226,2.146,.15,stone(0x988174))
  drain(b,-1.318,1.197,1.41)
  for(const k of pair) {
    ground(b,k*w*.24,1.214,w*.422,.051,stone(0x766869))
    for(let j=1;j<=4;j++)ground(b,k*j*w*.098,.692,.034,1.021,ink,.013)
  }
}

// A single brightly labelled record hung on the shutter opposite the
// radio shop. A short arc of highlights catches its concentric grooves.
function bandbox(s) {
  const {b,tile,top}=s
  const x=-3.761
  panel(b,x,0,.087,5.679,3.638,patina)
  panel(b,x,.121,.103,5.511,3.398,coal)
  tile('signs',19,x,2.816,.131,5.236,.564,.922)
  tile('doors',4,x-1.844,.125,.123,1.408,2.578,.288)
  tile('grilles',0,x+.831,.157,.123,3.412,2.577,.173,0xecd5ef)
  // An orange and white ribbon painted across the steel slats curls
  // under the record and returns as a row of flickering sound levels.
  const ribbon=(i,h)=>{
    const t=i/14
    return [x-.822+t*3.305,.747+.473*Math.sin(t*5.824+2.576)+h,.129]
  }
  for(let i=0;i<14;i++) {
    for(const [low,high,p] of [[0,.148,iron(0xe47744)],[.179,.264,ivory]]) {
      b.quad(ribbon(i,low),ribbon(i+1,low),ribbon(i+1,high),ribbon(i,high),p)
    }
  }
  for(let i=0;i<8;i++) {
    const u=x-.778+.129*i,h=.527+.364*Math.sin(i*1.863)
    face(b,u,1.763-h/2,.131,.072,h,i%3===0?gilt:patina)
  }
  for(const k of pair) {
    panel(b,x+k*2.679,.261,.177,.167,3.174,brass)
    face(b,x+k*2.679,1.129,.182,.068,2.035,rose)
  }
  lightbox(s,x-1.836,2.676,1.31,rose,0xff5343)
  const u=x+1.034
  b.rod([u,1.896,.135],[u,1.896,.164],.759,ink,20)
  for(let j=0;j<5;j++) {
    const r=.71-j*.082
    const edge=(k,d)=>[u+Math.cos(k*Math.PI/10)*d,1.896+Math.sin(k*Math.PI/10)*d,.17]
    for(let i=0;i<20;i++)b.quad(edge(i,r-.048),edge(i,r),edge(i+1,r),edge(i+1,r-.048),iron(0x44334d))
    for(let i=0;i<4;i++) {
      const p=(k,d)=>[u+Math.cos(k*.171+.738)*d,1.896+Math.sin(k*.171+.738)*d,.19]
      b.quad(p(i,r-.036),p(i,r),p(i+1,r),p(i+1,r-.036),nickel)
    }
  }
  b.rod([u,1.896,.186],[u,1.896,.19],.254,rose,12)
  b.rod([u,1.896,.191],[u,1.896,.195],.071,ink,8)
  leader(b,-.46,top-.393)
  bills(s,1.274,1.311,4,271)
  meter(b,3.308)
  cable(b,3.192,3.871,6.348,.827)
  cable(b,3.192,4.052,6.108,.573)
  for(const v of [1.37,5.283])cellar(s,v,.266,2.403,3)
  drain(b,-.46,.731,1.442)
  repair(b,-1.137,2.966,7.61,1.753,689)
}

export function theater(wall) {
  wall('Bandshell','+x',s=>aisle(s,(s.w-1.18)/8,2))
  wall('Bandshell','+z',s=>{
    const {b,w}=s, pitch=(w-1.18)/6
    for(let j=0;j<6;j++) {
      const x=(j-2.5)*pitch
      if(j===3) {
        panel(b,x,0,.112,2.153,3.215,patina)
        s.tile('doors',5,x,.054,.122,1.802,2.564,.303)
        panel(b,x,2.663,.172,2.273,.364,brass)
        label(b,'HALL',x,2.744,.177,1.438,.189,ink)
      } else {
        cellar(s,x,.344,2.057,j%4)
        bills(s,x,1.536,j%2===0?3:2,j+77)
      }
    }
    walk(b,w-.182)
  })
  wall('The tailor','-x',s=>{
    footing(s)
    s.light(0,2.756,.898,4.716,0x73cfee,.978)
  })
  wall('The tailor','+z',s=>{
    footing(s)
    cable(s.b,-4.969,4.111,7.17,.606)
    cable(s.b,5.193,4.111,7.198,.797)
  })
  wall('Ballroom','-z',s=>{
    footing(s)
    cable(s.b,-6.579,4.213,9.481,.656)
    cable(s.b,-6.579,4.106,9.731,.781)
    const {b}=s
    // The plaster sign above the westernmost basement light is long
    // gone. Small sockets and a brass rail still frame the opening.
    for(const k of pair) {
      panel(b,-9.264+k*2.117,1.216,.148,.123,2.182,patina)
      panel(b,-9.264+k*2.117,1.936,.201,.169,.643,brass)
      face(b,-9.264+k*2.117,1.998,.205,.096,.509,amber)
    }
    panel(b,-9.264,1.344,.171,4.466,.125,brass)
    s.light(-9.264,2.08,1.172,4.885,0xff9e61,1.243)
  })
  wall('Ballroom','+x',s=>{
    const {b}=s
    panel(b,10.438,0,.104,2.102,.164,stone(0x443748))
    leader(b,9.981,4.15,iron(0x765548))
    meter(b,10.415)
    s.tile('cards',3,11.013,1.371,.055,.57,1.121,.118)
  })
  wall('Shortwave','-z',footing)
  wall('Bandbox','+z',bandbox)
  wall('The Arbour','-z',s=>{
    const {b,tile,top}=s
    for(const x of [-4.214,-1.375,1.375,4.214]) {
      if(x===-1.375)tile('doors',5,x,.013,.089,1.521,2.517,.402)
      else cellar(s,x,.671,1.987,x<0?1:0)
      panel(b,x,2.643,.134,2.602,.308,patina)
      for(let j=0;j<3;j++)face(b,x-.801+.813*j,2.723,.147,.737,.14,j===1?nickel:brass)
    }
    leader(b,2.791,top-.375)
    lightbox(s,-1.375,2.575,1.568,ice,0x55abeb)
    repair(b,1.915,3.586,6.35,1.318,877)
  })
}
