import {rng} from '../../batch.js'
import {figures} from '../letter.js'
import {face,shelf,ends,stroke,apron,paint,card,mix,
  shadow,iron,zinc,brass,TRIM,HAND,PAPER} from './joinery.js'

const crate=paint(0x955b49,'wood')
const oak=paint(0xb4774d,'wood')
const endGrain=paint(0xc99764,'wood')
const straw=paint(0xe5b773,'paper')
const leaf=paint(0x54733d,'leaf')
const wrap=paint(0xa49784,'paper')
const news=paint(0xe8daba,'paper')
const tyre=paint(0x373341,'tar')
const milk=paint(0xffedce,'paper',1,.12)

function sandwich(b,q,pass) {
  // The legs straddle both planes. A string stays visible through the gap
  // below the lower rail. The tradesman's mark sits above a chalk menu.
  const w=.628,h=1.006
  const wood=paint(mix(q.front.trim,0xc58753,.49),'wood')
  const chalk=paint(0xbcc1b8,'paint',1,.186)
  const board=paint(0x293e43,'paint')
  const z=(y,s,offset)=>s*(.238-y*.225+offset)
  function tilt(x,y,width,height,side,out,c,uv) {
    const l=x-width*.5*side,r=x+width*.5*side
    const a=z(y,side,out),d=z(y+height,side,out)
    b.quad([l,y,a],[r,y,a],[r,y+height,d],[l,y+height,d],c,uv)
  }
  for(const s of [-1,1]) {
    if(pass===TRIM) {
      tilt(0,.166,w,h-.166,s,0,wood)
    } else if(pass===HAND) {
      for(const a of [-1,1]) {
        const x=a*(w*.5-.026)
        b.beam([x,.002,s*.236],[x,h+.057,s*.018],.046,.043,wood)
      }
      tilt(0,.216,w-.081,h-.256,s,.021,board)
      tilt(-.042,.28,.35,.018,s,.037,chalk)
      tilt(-.065,.326,.302,.01,s,.037,chalk)
      tilt(-.012,.369,.409,.019,s,.037,chalk)
      tilt(-.084,.429,.276,.011,s,.037,chalk)
      tilt(.182,.43,.086,.018,s,.037,straw)
      tilt(0,.509,.389,.009,s,.037,straw)
    } else if(pass===PAPER) {
      tilt(0,.554,.355,.356,s,.043,card(.16),q.front.blade)
    }
  }
  if(pass===HAND) {
    b.box(0,h+.052,0,w+.035,.061,.105,wood)
    for(const s of [-1,1]) {
      b.box(s*.182,h+.052,0,.049,.068,.113,brass)
      b.quad([s*.312,.415,-.163],[s*.312,.415,.163],
        [s*.312,.438,.163],[s*.312,.438,-.163],brass)
    }
  }
}

function rack(b,q,w,d,pass) {
  const kind=q.front.category
  const table=kind==='records'||kind==='hardware'
  const trade=kind==='hardware'
  const newsstand=kind==='deli'
  const frame=trade ? zinc : newsstand ? q.palette.rail : oak
  const side=paint(mix(q.front.trim,0x684641,.41),trade ? 'iron' : 'wood')
  if(pass===TRIM) {
    if(table) {
      for(const s of [-1,1]) b.box(s*(w*.5-.09),.328,0,.086,.648,d*.832,side)
    } else {
      b.box(0,.317,0,w-.094,.572,d-.066,side)
    }
    b.box(0,.649,0,w,.157,d,frame)
    shelf(b,0,.736,d*.5-.014,w-.039,-d*.5+.014,shadow)
    return
  }
  if(pass!==HAND) return
  const z=d*.5
  if(table) {
    // A high trestle keeps the vinyl bins dry above the gutter.
    for(const s of [-1,1]) {
      stroke(b,s*(w*.5-.13),.117,-s*(w*.5-.13),.557,-.225+s*.035,.051,frame)
      b.box(s*(w*.5-.09),.065,0,.119,.106,d*.963,trade ? iron : crate)
    }
    b.box(0,.183,0,w-.195,.054,d-.124,frame)
    if(trade) {
      for(let j=-2;j<=2;j++) {
        const x=j*.209
        b.rod([x,.206,.041],[x,.412,.041],.082,paint(covers[j+2]),5)
      }
    } else {
      for(let j=0;j<3;j++) b.box(-.42,.246+j*.069,.042,.415,.064,.296,j===2 ? oak : wrap)
    }
  } else {
    for(const s of [-1,1]) {
      b.box(s*(w*.5-.038),.38,.002,.085,.746,d+.012,crate)
      b.box(s*w*.1667,.694,.011,.02,.116,d-.022,endGrain)
    }
    if(kind==='market') {
      for(let j=0;j<4;j++) face(b,0,.055+j*.13,z-.012,w-.154,.037,crate)
    } else if(newsstand) {
      face(b,0,.102,z-.016,w-.226,.419,frame)
      face(b,0,.131,z-.005,w-.285,.363,side)
      for(let i=-2;i<=2;i++) face(b,i*.23,.403,z+.008,.143,.033,shadow)
    }
  }
  face(b,0,.663,z+.011,w-.138,.025,trade ? iron : crate)
  face(b,0,.534,z-.017,w-.127,.061,frame)
  for(const f of [-1,0,1]) {
    const x=f*w/3
    if(table||newsstand) {
      face(b,x,.626,z+.024,.095,.08,trade ? iron : brass)
    } else {
      b.box(x,.568,z+.027,.106,.196,.032,endGrain)
      face(b,x,.589,z+.05,.02,.022,iron)
    }
    face(b,x,.708,z+.05,.02,.022,iron)
  }
}

const produce=[
  [0xbf3734,0xdf5143,0x912d42], // apples
  [0xfaa334,0xffc64a,0xe47634], // citrus
  [0x839a3b,0x9faa44,0x708044], // pears
  [0x6f4056,0x835066,0x643550], // plums
]

function harvest(b,r,w) {
  const first=Math.floor(r()*4)
  for(let tray=-1;tray<=1;tray++) {
    const x=tray*w/3
    const family=produce[(first+tray+1)%4]
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
      const u=x+(i-1)*.144+(r()-.5)*.028
      const z=(j-1)*.162+(r()-.5)*.032
      const radius=.079+r()*.014
      const height=.092+r()*.057
      const color=family[Math.floor(r()*3)]
      const y=.738+(2-j)*.046
      // Faceted top and five shoulders. The opening in the underside is
      // hidden by the pitched tray, including from down at a child's height.
      const m=paint(color,'leaf',1,.32)
      const tip=[u+.008,y+height,z-.012]
      const ring=(a,f)=>[u+radius*Math.cos(a)*f,y+height*.61,z+radius*Math.sin(a)*f]
      for(let n=0;n<5;n++) {
        const a=n*1.256637, c=(n+1)*1.256637
        const v=ring(c,.878), t=ring(a,.878)
        b.tri(v,t,tip,m)
        b.quad([u+radius*.677*Math.cos(c),y-.025,z+radius*.677*Math.sin(c)],
          [u+radius*.677*Math.cos(a),y-.025,z+radius*.677*Math.sin(a)],t,v,m)
      }
      if((i+j)%3===0) {
        b.tri(tip,[u+.03,y+height+.039,z+.033],[u+.096,y+height+.053,z+.017],leaf)
      }
    }
    const l=x-.246, right=x+.246
    b.quad([l,.748,.283],[right,.748,.283],[right,.87,-.27],[l,.87,-.27],paint(family[2]))
    face(b,x,.732,-.267,.49,.138,oak)
  }
}

// Slip-in enamel price tiles. The grocer sets the full-sized dollar
// amount and the small raised cents independently.
function tickets(b,q,pass,w,d) {
  const r=rng(q.seed^0x7631)
  const z=d*.5+.065
  for(const side of [-1,1]) {
    const x=side*w/3-.038
    const price=side<0 ? 1 : 2+Math.floor(2*r())
    const cents=[2,4,6,7,9][Math.floor(r()*5)]
    if(pass===HAND) {
      face(b,x,.531,z,.245,.169,side<0 ? milk : straw)
      face(b,x,.544,z+.011,.219,.144,paint(0x402b39,'ceramic'))
      face(b,x+.047,.573,z+.023,.096,.01,straw)
      face(b,x,.691,z+.02,.033,.043,iron)
    } else {
      const glaze=card(.61)
      face(b,x-.056,.549,z+.026,.097,.136,glaze,figures[price])
      face(b,x+.023,.596,z+.025,.052,.082,glaze,figures[cents])
      face(b,x+.075,.596,z+.025,.052,.082,glaze,figures[9])
    }
  }
}

const covers=[0x467671,0xd98254,0xbf3b38,0x4d5073,0xd2af70,0x9991a8,0x6f4145]
function browse(b,q,r,w,pass) {
  const lp=q.front.category==='records'
  const n=lp ? 5 : 7, pitch=(w-.187)/n
  for(let i=0;i<n;i++) {
    const x=(i-(n-1)*.5)*pitch
    const width=pitch*.92
    for(let j=0;j<3;j++) {
      const z=.19-j*.173
      const h=(lp ? .317 : .23)+r()*.066+j*.067
      const u=x+(r()-.5)*.034
      const color=covers[Math.floor(r()*covers.length)]
      const s=paint(color,'paper',1,.098)
      if(pass===HAND) {
        face(b,u,.735,z,width,h,s)
        shelf(b,u,.735+h,z,width,z-.045,news)
        ends(b,u,.735,z,width,h,z-.045,crate)
        if(j===0) {
          if(lp&&i%2===1) {
            b.rod([u,.735+h*.52,z+.005],[u,.735+h*.52,z+.021],.099,tyre,9)
            face(b,u,.734+h*.52-.031,z+.033,.06,.06,straw)
          } else if(i!==0&&i!==3) {
            face(b,u,.731+h*.78,z+.016,width*.83,.022,news)
            face(b,u,.731+h*.623,z+.016,width*.69,.012,news)
            face(b,u,.731+h*.24,z+.016,width*.46,.074,oak)
          }
        }
      } else if(pass===PAPER&&j===0&&(i===0||i===3)) {
        face(b,u,.738,z+.018,width,h,card(.215,0xe9dbc8),i===0 ? q.front.poster : q.front.blade)
      }
    }
  }
}

function blooms(b,r,w,pass) {
  const pots=4
  if(pass===TRIM) {
    b.box(0,.187,0,w-.06,.278,.515,crate)
    b.box(0,.333,0,w,.061,.566,oak)
  }
  if(pass!==HAND) return
  for(let i=0;i<pots;i++) {
    const x=w*((i+.5)/pots-.5)
    const z=i%2 ? .057 : -.087
    const h=.63+r()*.116
    const col=i===0 ? 0xffb536 : i===1 ? 0xcc4848 : i===2 ? 0xe589ac : 0xe0b3a0
    b.rod([x,.351,z],[x,h,z],.113,i%2 ? zinc : brass,6,.174,false)
    b.rod([x,h-.026,z],[x,h+.009,z],.184,iron,6,.184,false)
    const green=paint(i===0 ? 0x6d7d47 : 0x3b6246,'leaf')
    const petal=paint(col,'leaf',1,.258)
    for(let j=0;j<8;j++) {
      const t=j*.785+r()*.4
      const dx=Math.cos(t),dz=Math.sin(t)
      const radius=r()*.12+.094
      const u=x+dx*radius, v=z+dz*radius, y=h+.095+r()*.299
      b.tri([x,h-.125,z],[u,y,v],[x+dx*.145-dz*.105,h+.085,z+dz*.145+dx*.105],green)
      b.tri([x,h-.08,z],[u,y,v],[x+dx*.279,h+.112,z+dz*.29],leaf)
      const a=[u-.059,y-.012,v+.01], c=[u+.059,y+.015,v+.014]
      b.tri(a,c,[u,y+.082,v],petal)
      b.tri(a,[u+.034,y-.068,v],c,paint(mix(col,0xaf4242,.327),'leaf',1,.28))
      b.tri([u,y,v-.061],[u,y,v+.064],[u-.034,y+.051,v],petal)
      if(j%2) face(b,u,y-.009,v+.026,.023,.036,straw)
    }
  }
  face(b,0,.167,.271,.309,.172,milk)
  face(b,0,.195,.285,.217,.022,iron)
  face(b,0,.253,.285,.121,.043,crate)
}

function wheel(b,x) {
  const y=.342
  const m=13
  let u=1,v=0
  for(let j=1;j<=m;j++) {
    const a=j*Math.PI*2/m
    const c=Math.cos(a),s=Math.sin(a)
    const point=(u,v,r,z)=>[x+u*r,y+v*r,z]
    b.quad(point(u,v,.301,.014),point(u,v,.341,.014),
      point(c,s,.341,.014),point(c,s,.301,.014),tyre)
    b.quad(point(c,s,.341,.014),point(u,v,.341,.014),
      point(u,v,.341,-.027),point(c,s,.341,-.027),tyre)
    if(j%2!==0) stroke(b,x,y,x+.31*c,y+.31*s,-.009,.008,zinc)
    if(j<=6) stroke(b,x+.304*u,y+.304*v,x+.304*c,y+.304*s,.025,.015,zinc)
    u=c; v=s
  }
  face(b,x,y-.033,.033,.064,.066,zinc)
}

function cycle(b,q,pass) {
  const enamel=paint(q.motif>.5 ? 0x4f9b91 : 0xce6244,'paint')
  if(pass===HAND) {
    wheel(b,-.516)
    wheel(b,.516)
    // Seat stays, chain stays and sloping top tube.
    const bar=(x1,y1,x2,y2,thick,c)=>stroke(b,x1,y1,x2,y2,.045,thick,c)
    bar(-.516,.342,-.127,.732,.029,enamel)
    bar(-.516,.342,-.054,.268,.038,enamel)
    bar(-.518,.343,-.049,.226,.023,iron)
    bar(-.052,.271,-.16,.805,.04,enamel)
    bar(-.052,.271,.298,.709,.05,enamel)
    bar(-.136,.714,.319,.748,.042,enamel)
    bar(.279,.836,.516,.342,.034,enamel)
    b.box(-.178,.823,0,.239,.054,.134,tyre)
    b.box(-.081,.291,.058,.134,.135,.072,iron)
    b.box(.036,.225,.142,.09,.043,.135,zinc)
    b.box(.345,.856,0,.149,.032,.041,zinc)
    b.box(.423,.868,0,.033,.043,.465,iron)
    b.box(.434,.874,.215,.151,.045,.046,tyre)
    b.box(.434,.874,-.215,.151,.045,.046,tyre)
    stroke(b,-.12,.299,-.26,.036,.132,.027,iron)
    stroke(b,.396,.871,.492,.728,.075,.009,zinc)
    stroke(b,.492,.728,.421,.554,.075,.009,zinc)
    face(b,-.244,.803,.071,.046,.038,paint(0xd94a34,'paint',1,.5))
    face(b,.036,.221,.215,.069,.015,straw)
  } else if(pass===TRIM) {
    b.box(-.629,.241,-.083,.051,.47,.051,iron)
    b.box(-.629,.448,-.032,.061,.062,.192,zinc)
  }
}

function tins(b,q,pass) {
  if(pass===HAND) {
    for(let i=0;i<4;i++) {
      const x=i<3 ? (i-1)*.396 : -.396
      const y=i<3 ? .742 : 1.024
      b.rod([x,y,.067],[x,y+.27,.067],.146,zinc,7)
      b.rod([x,y+.039,.067],[x,y+.201,.067],.155,
        paint([0xb14134,0x587971,0xc48942,0x3b5063][i]),7,.155,false)
      face(b,x,y+.086,.235,.123,.084,news)
      face(b,x,y+.122,.246,.081,.013,iron)
    }
    b.rod([.588,.791,-.142],[.51,1.663,-.173],.031,oak,5)
    b.box(.51,1.683,-.173,.261,.068,.065,crate)
  }
}

// The masthead, photo block, double rules and two tight columns are hand
// placed on top of a tied stack. Exposed folds drift by a few millimetres.
function papers(b,r,x,y,z,q,pass) {
  b.push(x,y,z,(r()-.5)*.3)
  if(pass===PAPER) {
    shelf(b,-.006,.212,.152,.376,-.153,card(.16),q.front.news)
    b.pop()
    return
  }
  b.box(0,.096,0,.379,.192,.302,wrap)
  b.box(0,.181,0,.389,.034,.312,news)
  for(let j=0;j<4;j++) face(b,.003,.025+j*.038,.159,.367,.012,milk)
  shelf(b,.012,.222,.161,.018,-.161,straw)
  face(b,.012,0,.172,.019,.219,straw)
  b.pop()
}

export function display(b,q,pass) {
  if(pass!==TRIM&&pass!==HAND&&pass!==PAPER) return
  const {x,z,w,d,board}=q.goods
  const r=rng(q.seed^0xac589)
  const kind=q.front.category
  b.push(x,0,z,board ? q.hand*.346 : (r()-.5)*.062)
  if(pass===TRIM) {
    if(kind==='cycles') {
      for(const sign of [-1,1]) apron(b,sign*.516,.093,.352,-.081)
      apron(b,-.258,.161,.123,.098)
    } else if(kind==='records'||kind==='hardware') {
      for(const sign of [-1,1]) apron(b,sign*(w*.5-.086),d*.5+.031,.256,-d*.5-.013)
    } else apron(b,0,d*.5+.086,w+.098,-d*.5-.018)
  }
  if(board) sandwich(b,q,pass)
  else if(kind==='florist') blooms(b,r,w,pass)
  else if(kind==='cycles') cycle(b,q,pass)
  else {
    rack(b,q,w,d,pass)
    if(kind==='market'&&pass!==TRIM) {
      if(pass===HAND) harvest(b,r,w)
      tickets(b,q,pass,w,d)
    }
    if(kind==='hardware') tins(b,q,pass)
    if(kind==='books'||kind==='records') browse(b,q,r,w,pass)
    if(kind==='deli'&&pass!==TRIM) {
      for(let i=0;i<3;i++) papers(b,r,(i-1)*.469,.747,.055-r()*.141,q,pass)
      papers(b,r,-.449,.963,-.032,q,pass)
    }
  }
  b.pop()
}
