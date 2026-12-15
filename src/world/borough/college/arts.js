import { rng } from '../../batch.js'
import { bronze, copper, gilt, iron, pad, panel, rib, ribbon, shade, shell, sill, slate, stone, strip } from './masonry.js'

const beech={kind:'wood',color:0xaa7750}
const raw={kind:'wood',color:0xb58258}
const paper={kind:'paper',color:0xdec895}
const prop={tag:'prop',grip:false,roof:false}
const palette=[0xe99a38,0x993941,0xad613e,0xf2dbab,0x46738c,0x247574]

// Plein-air studies left to dry. The skyline, folded metal sculpture or
// broad shapes of the tree canopies are the subjects of these little panels.
function painting(b,y,z,subject,seed) {
  const random=rng(seed)
  const sky=[0xe39076,0x6b8788,0xc39479][subject]
  panel(b,0,y,z,1.034,.727,{color:sky,kind:'paint'})
  if (subject===0) {
    b.rod([.252,y+.13,z],[.252,y+.13,z+.019],.113,{color:0xffd590,kind:'paint'},11)
    for (const h of [.12,.28]) strip(b,-.452,y+h,.419,y+h+.02,z+.023,.015,0xecab7c)
    for (let j=0;j<2;j++) for (let i=0;i<13;i++) {
      const x=-.474+.079*i, h=random()*(j?.21:.36)+.16+(i===4&&!j?.21:0)
      panel(b,x,y-.36+h*.5,z+.027+.015*j,.082,h,j?0x503852:0x95636e)
      if (!j) strip(b,x-.04,y-.36+h,x-.04,y-.29+h,z+.037,.014,0x674054)
      else for(let n=0;n<3;n++) if(random()<.5) panel(b,x-.019,y-.33+.05*n,z+.05,.036,.019,0xf5b764)
    }
  } else if (subject===1) {
    panel(b,0,y-.24,z+.03,1.01,.233,0x55505e)
    strip(b,-.17,y-.255,.208,y-.21,z+.045,.047,0xc39066)
    for (let i=0;i<6;i++) {
      const t=Math.PI*(.23+i*.126)
      b.tri([.09,y-.21,z+.064],[-.11,y-.05,z+.064],[Math.cos(t)*.44,y+Math.sin(t)*.61-.24,z+.064],
        i%2?0xe89e51:0x833f49)
    }
  } else {
    strip(b,-.49,y-.218,.47,y-.17,z+.018,.2,0x695c51)
    for (const i of [-1,0,1]) {
      const ox=i*.305
      strip(b,ox,y-.32,ox+.02,y+.19,z+.032,.026,0x5a4349)
      for (let j=0;j<15;j++) {
        const x=ox+(random()-.5)*.254, h=y+.088+random()*.31-.157
        strip(b,x-.067,h-.036,x+.036,h+.034,z+.041+j*.003,.078,j%3===0?0xd88634:j%2?0x8e3c43:0xad4937)
      }
    }
  }
}

export function easel(p,x,y,z,yaw,subject) {
  const seed=p.seed+Math.floor(x*762+z*451)
  p.solid(x,y+.895,z,1.15,1.79,.86,{...prop,yaw})
  p.contact(x,y,z,.91,.62,.54,yaw)
  p.draw(84,b=>{
    b.push(x,y,z,yaw)
    for (const q of [-1,1]) {
      b.beam([q*.535,.035,.25],[q*.123,1.83,0],.077,.076,beech)
      b.beam([q*.45,.067,-.55],[0,1.26,-.08],.062,.068,raw)
    }
    b.box(0,1.16,-.03,.125,1.97,.083,raw)
    b.box(0,.889,.158,1.34,.084,.27,beech)
    b.box(0,1.333,.162,1.09,.791,.075,paper)
    b.box(0,1.82,.081,.39,.156,.162,raw)
    panel(b,0,1.33,.215,1.03,.73,{color:subject===1?0x586971:0xc7805a,kind:'cloth'})
    b.pop()
  })
  p.draw(39,b=>{
    b.push(x,y,z,yaw)
    painting(b,1.33,.23,subject,seed)
    b.box(0,.697,.098,.48,.061,.105,iron)
    for (const x of [-.41,0,.41]) b.rod([x,.887,.237],[x,.887,.32],.029,bronze,5)
    b.rod([0,1.814,.13],[0,1.814,.235],.054,iron,8)
    for (const u of [-.39,.39]) {
      b.box(u,1.705,.205,.091,.092,.062,iron)
      b.box(u,1.773,.199,.048,.063,.046,bronze)
    }
    // Paint waiting on the ledge, one brush still wet.
    for (let i=0;i<6;i++) {
      const u=.047*i-.396
      const c=palette[i]
      b.box(u,.944,.264,.039,.025,.081,{kind:'paint',color:c},-.23+i*.047)
      panel(b,u,.887-i*.004,.301,.014,.05+i*.006,c)
    }
    b.rod([.05,.951,.261],[.49,.954,.26],.012,beech,5)
    b.rod([.49,.953,.261],[.556,.954,.26],.017,bronze,5)
    b.rod([.556,.953,.261],[.62,.954,.26],.023,0x375d75,5,.009)
    const random=rng(seed)
    for (let i=0;i<26;i++) {
      const u=.51*random()-.66,v=.32*random()+.15
      pad(b,u,.022+random()*.004,v,.009+random()*.047,.018,palette[i%6])
    }
    b.pop()
  })
}

// Treated plywood laid across folding trestles. Sketch rolls are tied in
// pairs, the coffee tin is used for brushes and one blue drawing left open.
export function table(p,x,y,z,yaw,lamp=false) {
  p.solid(x,y+.42,z,2.87,.84,1.14,{...prop,yaw})
  p.contact(x,y,z,2.14,1.07,.61,yaw)
  if (lamp) p.light(x-.61*Math.cos(yaw)-.279*Math.sin(yaw),y+1.51,
    z+.61*Math.sin(yaw)-.279*Math.cos(yaw),7.3,0xffa04d,1.52)
  p.draw(85,b=>{
    b.push(x,y,z,yaw)
    for (const d of [-1,1]) {
      const u=d*1.01
      for (const s of [-1,1]) b.beam([u,.04,.49*s],[u,.81,-.2*s],.089,.107,beech)
      b.box(u,.51,0,.13,.09,.69,raw)
    }
    b.box(0,.845,0,2.87,.118,1.14,beech)
    b.box(-.63,.94,0,1.21,.09,.84,paper,.085)
    b.box(-.61,1.004,0,1.18,.042,.8,{kind:'paper',color:0x285275},.07)
    for (const v of [0,.213]) b.rod([.39,.995,v],[1.29,.995,v+.021],.089,paper,8)
    b.rod([.55,.888,-.342],[.55,1.099,-.342],.121,{color:0x914047,kind:'paint'},8)
    if (lamp) {
      b.rod([.14,.9,-.39],[.14,.98,-.39],.157,iron,8,.137)
      b.rod([.14,.97,-.39],[.36,1.54,-.42],.046,copper,6)
      b.rod([.36,1.54,-.42],[-.41,1.85,-.34],.047,copper,6)
      b.rod([-.42,1.85,-.34],[-.576,1.62,-.32],.096,copper,10,.227)
      b.rod([-.572,1.629,-.32],[-.609,1.567,-.319],.214,ribbon,10,.193)
    }
    b.pop()
  })
  p.draw(39,b=>{
    b.push(x,y,z,yaw)
    for (const v of [0,.213]) {
      for (const d of [.535,1.104]) b.rod([d,.995,v+.014],[d+.034,.995,v+.015],.095,0xb9643d,6)
      b.rod([1.29,.995,v+.021],[1.305,.995,v+.021],.062,shade,6)
    }
    for (let i=0;i<8;i++) {
      const xp=.447+.026*i, handle=[.501+i*.014,1.03,-.34]
      const tip=[xp+(i-3)*.028,1.33+.09*Math.sin(i*1.12),-.32+.08*Math.cos(i*2.1)]
      b.rod(handle,tip,.012,i%2?beech:iron,5)
      b.rod(tip,[tip[0]+(tip[0]-.55)*.176,tip[1]+.077,tip[2]],.021,palette[i%6],5,.009)
    }
    b.rod([.55,1.101,-.342],[.55,1.115,-.342],.129,bronze,8)
    if (lamp) {
      for (const u of [[.14,.98,-.39],[.36,1.54,-.42],[-.41,1.85,-.34]]) {
        b.rod([u[0],u[1],u[2]-.083],[u[0],u[1],u[2]+.081],.064,bronze,7)
      }
      b.beam([.087,1.021,-.4],[.265,1.502,-.419],.019,.023,iron)
      b.beam([.265,1.502,-.419],[-.41,1.791,-.34],.019,.023,iron)
      b.rod([-.546,1.658,-.321],[-.574,1.62,-.32],.214,bronze,9,.233)
      b.rod([.165,.926,-.468],[.153,.927,-.569],.013,iron,5)
      b.rod([.153,.927,-.569],[.188,.05,-.606],.014,iron,5)
      b.box(.19,.04,-.591,.336,.072,.164,iron,-.132)
    }
    b.push(-.61,1.044,0,.07)
    for (let i=0;i<8;i++) pad(b,0,0,-.281+.081*i,1.041,.005,paper)
    for (let i=0;i<10;i++) pad(b,-.487+.11*i,.003,0,.005,.63,paper)
    for (let i=0;i<4;i++) {
      const x=-.367+.207*i
      pad(b,x,.012,0,.01,.422,paper)
      pad(b,x+.073,.015,.164,.057,.121,paper)
      pad(b,x+.068,.017,-.111,.082,.087,paper)
    }
    b.pop()
    b.pop()
  })
}

// Five dissimilar folded copper sails pivot round a cast hub. The casting
// is fixed, but the silhouette changes as one walks through the passage.
export function sculpture(p,x,z) {
  const y=-19.06
  p.solid(x,y+.37,z,3.34,.74,3.34,{r:1.67})
  p.solid(x,y+2.47,z,2.41,3.46,2.41,{r:1.205})
  p.contact(x,y+.078,z,2.84,2.84,.47)
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    shell(b,0,0,8,[[1.84,0,shade],[1.84,.26,stone],[1.59,.37,stone],[1.59,.67,sill],[1.62,.79,sill],[0,.79]])
    b.rod([0,.72,0],[0,2.51,0],.49,bronze,8,.29)
    for (let i=0;i<5;i++) {
      const h=i===2?6.87:3.81+Math.sin(i*1.67)
      b.push(0,0,0,i*2.513)
      const a=[-.08,1.34,-.22], c=[-.54,3.05,.6], d=[.37,h,1.88], e=[.69,2.45,.39],f=[.03,3.16,1.04]
      const top=i%2?copper:bronze
      b.tri(a,c,f,top)
      b.tri(c,d,f,i%2?rib:gilt)
      b.tri(d,e,f,top)
      b.tri(e,a,f,shade)
      b.tri(d,e,a,i%2?slate:bronze)
      b.tri(a,c,d,top)
      b.pop()
    }
    b.pop()
  })
  p.draw(86,b=>{
    b.push(x,y,z)
    b.rod([0,1.3,0],[0,1.51,0],.54,gilt,12)
    for (let i=0;i<5;i++) {
      const h=i===2?6.87:3.81+Math.sin(i*1.67)
      b.push(0,0,0,i*2.513)
      b.beam([-.54,3.05,.6],[.37,h,1.88],.071,.073,i%2?rib:gilt)
      b.rod([0,1.59,.231],[0,2.76,.662],.085,bronze,6)
      b.pop()
    }
    b.box(0,.431,1.525,.8,.28,.076,bronze)
    for (let i=0;i<4;i++) panel(b,0,.487-i*.04,1.581,i===0?.37:.53,.013,iron)
    b.pop()
  })
}
