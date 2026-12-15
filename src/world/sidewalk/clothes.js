import { Pattern, chest, pelvis, thigh, torso, shoulder, blend, shoulderY, elbowY, ankleY } from './pattern.js'
import { cast, cloth, jeans, lining, boots, trim, leather, sole, brass, ink, ecru } from './wardrobe.js'
import { portrait } from './portrait.js'
import { carry } from './hands.js'

// The short mac keeps its rolled scarf but uses the tailored hem.
const bodyCut=d=>d.finish==='peacoat'?'coat':d.coat

function trousers(b,d,s){
  const leg=thigh(s), x=s*d.hip, wide=d.pants==='wide'
  const narrow=d.pants==='tucked', roll=d.pants==='rolled'
  const race=d.pants==='slim'
  const silhouette=narrow?.81:wide?1.15:race?.77:1, k=silhouette*(.68+.32*d.girth)
  const hem=narrow?.19:roll?.201:wide?.094:race?.157:.125
  const rows=[
    [hem,.073,.074,.006,x,.86],
    [hem+.021,.075,.077,.004,x,1.06],
    [.235,.068,.074,0,x,.96],
    [.311,.072,.076,-.009,x],
    [.405,.078,.08,-.009,x,.98],
    [.492,.07,.072,.003,x,.86],
    [.515,.067,.074,0,x,.91],
    [.543,.077,.08,.008,x,1.07],
    [.608,.079,.083,.002,x,.94],
    [.773,.093,.104,0,x,1],
    [.905,.102,.12,-.005,x,.83],
    [.99,.105,.118,-.008,x*.96,.51],
    [1.044,.096,.104,0,x*.94,.61]]
  for(let i=0;i<rows.length;i++){
    const f=i>8?Math.min(1.1,d.girth):k
    rows[i][1]*=f
    rows[i][2]*=f
    if(race&&i<4){rows[i][1]*=.84+i*.053;rows[i][2]*=.84+i*.053}
    if(wide&&i<6){rows[i][1]+=.022*(6-i)/6;rows[i][2]+=.016*(6-i)/6}
  }
  // Taper the fabric concealed inside longer outerwear, leaving enough
  // overlap for the back leg to pull at the hem without showing a seam.
  const coat=bodyCut(d),long=coat==='wrap'||coat==='mac'||d.finish==='evening'
  if(long){
    rows[9]=[.709,.069,.075,0,x,.87]
    rows[10]=[.781,.052,.057,0,x,.58]
    rows[11]=[.816,.041,.044,0,x,.52]
    rows.length=12
  }else if(coat==='coat'){
    rows[10]=[.839,.073,.081,0,x,.77]
    rows[11]=[.917,.049,.057,0,x,.56]
    rows.length=12
  }else{
    rows[10][1]*=.87
    rows[10][2]*=.88
    rows[11][1]*=.72
    rows[11][2]*=.72
    rows[12][1]*=.69
    rows[12][2]*=.69
  }
  function fit(y){
    if(long&&y>.619)return blend(leg,pelvis,(y-.619)*3.4)
    if(coat==='coat'&&y>.779)return blend(leg,pelvis,(y-.779)*4.38)
    if(y>.855)return blend(leg,pelvis,(y-.855)/.144)
    return blend(leg+1,leg,(y-.459)/.146)
  }
  const legRows=b.loft(jeans,fit,b.near?10:6,b.near?rows:[rows[0],rows[3],rows[7],rows[9],rows[11]],{
    tile:d.pants==='tailored'?'crease':'denim',top:false,
    shape(p,i,a,c,theta){
      p.shade*=.97+.089*a*s+.07*Math.cos(theta*3)
      if(!b.near)return
      if(i===5||i===6)p.y+=(i===5?.014:-.012)*a-.009*c
      if(i===1||i===2)p.y+=(i===1?-.007:.011)*a+.008*s*c
      if(i<7){p.x+=.004*Math.sin(i*3+theta*4);p.z+=.006*Math.sin(i*2-theta*4)}
    }
  })
  if(b.near&&race){
    // Narrow side panel follows the same slightly crooked seams and
    // knee weights as the trousers beneath it.
    const j=s>0?7:2
    function stripe(i,t){
      const a=legRows[i][j],b=legRows[i][j+1]
      return [a.x+(b.x-a.x)*t+s*.002,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t]
    }
    for(let i=1;i<10;i++){
      b.patch(i===4?ecru:trim,fit,[stripe(i,.17),stripe(i,.71),stripe(i+1,.71),stripe(i+1,.17)])
    }
    b.loft(lining,leg+1,9,[
      [.128,.048,.051,0,x,.83],[.152,.05,.053,0,x],[.206,.045,.05,0,x]
    ],{top:false,bottom:false,tile:'knitBand'})
  }
  if(b.near&&roll)b.loft(lining,leg+1,10,[
    [.174,.08*k,.083*k,0,x,.76],[.179,.081*k,.085*k,0,x],
    [.224,.078*k,.084*k,0,x],[.229,.073*k,.079*k,0,x,.58]
  ],{bottom:false,top:false,shape(p,i,a,c){p.y+=.009*c*s}})
}

function shoes(b,d,s){
  const leg=thigh(s), foot=leg+2, x=s*d.hip
  const high=d.pants==='tucked', formal=d.pants==='tailored', boot=high||formal
  const n=b.near?12:6, top=high?.297:.176
  function crease(p,i,a,c){
    p.x+=.01*s*c+.005*s
    p.y+=Math.max(0,c-.74)*.026
    p.shade*=1+.075*a*s
  }
  if(b.near)b.loft(sole,foot,n,[
    [.003,.057,.137,.066,x,.69],[.009,.064,.142,.067,x,.91],
    [boot?.027:.037,.064,.143,.067,x,1.12]
  ],{top:false,shape:crease})
  b.loft(d.pants==='slim'?trim:boots,foot,n,b.near?[
    [boot?.024:.033,.064,.143,.067,x,.78],
    [.054,.064,.138,.065,x],
    [.079,.062,.127,.061,x,1.12],
    [.097,.057,.094,.032,x],
    [.132,.054,.07,.003,x],
    [.151,.055,.067,.002,x,.84]
  ]:[[.003,.065,.14,.066,x,.83],[.078,.063,.124,.056,x],[.161,.052,.057,.002,x]],{
    top:false,shape:crease,tile:boot?undefined:'laces'
  })
  if(!b.near)return
  if(high||!boot){
    const k=high?.066:.055
    b.loft(boots,y=>blend(foot,leg+1,(y-ankleY)/.081),10,[
      [.091,.051,.069,0,x,.88],[.129,.055,.07,0,x],
      [top-.017,k,k+.012,0,x],[top-.012,k+.006,k+.016,0,x,1.27],[top,k+.006,k+.015,0,x,.79]
    ],{bottom:false})
    b.patch(high?brass:lining,foot,[
      [x+s*.064,.074,.081],[x+s*.057,.059,-.019],[x+s*.059,.113,-.009]
    ])
  }
  for(let i=0;i<3;i++){
    const y=.126-i*.009, z=.078+i*.021
    b.patch(boot?0x251f2d:ecru,foot,[[x-.021,y,z],[x+.031,y+.004,z-.003],[x+.031,y-.001,z+.005],[x-.019,y-.005,z+.008]])
  }
}

function jacket(b,d){
  const coat=bodyCut(d),cut=d.finish,pea=cut==='peacoat'
  const down=coat==='quilt',sporty=coat==='varsity',race=coat==='track'
  const over=coat==='wrap'||coat==='mac',work=coat==='apron',tailored=coat==='coat'
  const swing=cut==='swing',sailor=cut==='sailor',gown=cut==='evening'
  const long=over||gown, loose=swing||sailor
  const width=down?.038:tailored?.023:sporty?.021:over?.012:.002
  const k=d.girth,r=d.depth
  const hem=pea?.865:gown?.716:swing?.662:over?.698:sailor?.829:tailored?.837:
    cut==='cropped'?.953:down?.893:work?.922:.938
  const w=width+.186*k, depth=.135*r+.8*width
  const ease=swing?.066:gown?.061:over?.041:sailor?.032:0
  const base=Math.max(w-.004,.205*k)+ease
  const hemZ=depth+(long?.063:sailor?.036:.014)
  const waist=pea?1.027:loose?.956:long?.819:down?.998:tailored?.925:.986
  const rows=[
    [hem,base-.005,hemZ-.002,-.011,0,.77],
    [hem+.013,base+.001,hemZ,-.009,0,.98],
    [long?.853:hem+.049,long?w+ease*.513:base-.006,long?depth+.032:depth+.022,-.01,0,1.04],
    [long?.946:hem+.094,w+ease*.27,depth+.009,-.006,0,.97],
    [1.085,w*(.203+.797*waist),.118*r+width,-.005,0,.89],
    [1.135,w*waist,.114*r+width,-.001,0,.98],
    [1.215,.161*k+width,.12*r+width,.003,0,1],
    [1.319,.177*k+width,.138*r+width,.008],
    [1.375,.192*k+width,.13*r+width,.003],
    [1.414,d.shoulder+.011+width*.561,.11*r+width,.001,0,1.12],
    [1.452,d.shoulder*.815,.094*r+width,-.004,0,1.09],
    [1.487,.086,.074,.003,0,.96]
  ]
  function seam(y,x) {
    if(y<.942)return blend(pelvis,thigh(x>0?1:-1),(.942-y)*Math.min(2.74,Math.abs(x)*23.1))
    return torso(y)
  }
  function fold(p,i,s,c,a){
    const edge=long||sailor
    const flare=edge?Math.max(0,1.05-p.y)*3.65:0
    const pleat=Math.cos(5*a+.511*s+p.y*1.87)*Math.cos(3*a)
    p.y+=s*(edge?.012:.007)+(.003+.008*flare)*Math.sin(3*a+p.y*4)
    p.y+=flare*(.014*c+.019*(cut==='sash'?-s:0))
    p.y-=.013*s*s*Math.max(0,1-Math.abs(1.427-p.y)*15)
    p.x+=.004*Math.sin(2*a+17*p.y)+flare*s*.013*pleat
    p.z+=.004*Math.cos(5*a+13*p.y)+flare*c*(.011+.017*pleat)
    p.shade*=.972+.059*Math.sin(6*a+7*p.y)+.041*Math.sin(4*a+13*p.y)+.105*pleat*flare
    if(sporty&&p.y>1.411)p.x*=.959
  }
  const tile=over||tailored?'mac':down?'quilt':sporty||race?'varsity':
    cut==='cable'||cut==='rib'?'knitBand':'knit'
  const bodice=b.loft(cloth,seam,b.near?16:8,b.near?rows:[rows[0],rows[2],rows[5],rows[7],rows[9],rows[11]],{
    tile,shape:fold,facing:b.near,bottom:!b.near||!long
  })
  if(!b.near)return
  // The facing, storm flap and hem sit on the same sections as the
  // outer shell. Follow the grain as far as the vent at the back.
  function on(row,j,h=.004){
    const i=Math.floor(row),m=Math.floor(j)+16,f=j-Math.floor(j),t=row-i
    const a=bodice[i],c=bodice[Math.min(11,i+1)]
    const v=(r,k)=>r[m%16][k]*(1-f)+r[(m+1)%16][k]*f
    const key=k=>(1-t)*v(a,k)+t*v(c,k)
    const tilt=(j-8)*Math.PI/8
    const point=[key('x')+h*Math.sin(tilt),key('y'),key('z')+h*Math.cos(tilt)]
    const normal=r=>r[m%16].normal.clone().lerp(r[(m+1)%16].normal,f)
    point.normal=normal(a).lerp(normal(c),t).normalize()
    return point
  }
  function strip(dye,path,shade=1) {
    for(let i=1;i<path.length;i++){
      const [a,c]=path[i-1],[u,v]=path[i]
      b.patch(dye,seam,[a,c,v,u],null,shade)
    }
  }
  if(over&&cut!=='cape'||tailored||cut==='vest'||cut==='elbow'){
    const shawl=gown,knit=cut==='vest'||cut==='elbow'
    for(const s of [-1,1]){
      const v=(i,j,dz)=>on(i,8+j*s,dz)
      const shirt=knit?lining:gown?trim:lining
      const inside=[.04,.276,.58,.813,.751,1.06]
      const outside=shawl?[.06,.686,1.066,1.44,1.561,1.45]:
        knit?[.089,.396,.752,.951,1.003,1.42]:
        [.087,.676,1.134,1.44,1.294,1.381]
      const tab=knit?trim:cloth
      strip(shirt,inside.map((j,i)=>[v(i+6,0,.006),v(i+6,j,.009)]))
      strip(tab,inside.map((j,i)=>[v(i+6,j,.021),v(i+6,(j+outside[i])*.5,.025)]),1.23)
      strip(tab,inside.map((j,i)=>[v(i+6,(j+outside[i])*.5,.025),v(i+6,outside[i],.011)]),1.07)
      if(!knit&&!shawl){
        b.patch(cloth,torso,[v(8.373,.68,.029),v(8.895,1.788,.019),v(10.071,1.147,.031)],null,1.26)
        b.patch(ink,torso,[v(8.455,.66,.027),v(8.76,1.542,.019),v(8.526,.761,.031)],null,.73)
      }
      if(pea){
        // Slanted welt pockets on the boxier coat.
        const welt=(a,c,h)=>[[2.4,.56],[3,.44],[4,.15],[4.61,0]].map(([i,j])=>[v(i,a+j,h),v(i,c+j,h)])
        strip(ink,welt(1.54,1.71,.006),.85)
        strip(cloth,welt(1.71,2.02,.011),1.32)
      }
      const double=pea||cut==='double'||cut==='trench'||gown
      if(!knit&&(double||s>0)){
        const fasten=pea?.852:double?.681:.354
        for(const i of [3,4,5,6]){
          if((pea&&i===5)||(i===4&&over&&!swing))continue
          const [x,y,z]=v(i,fasten,.006)
          const edge=i=>{
            const a=i*Math.PI/3
            return [x+.009*Math.cos(a),y+.009*Math.sin(a),z-s*.002*Math.cos(a)]
          }
          for(let i=0;i<6;i++){
            b.patch(double?brass:boots,seam,[[x,y,z+.004],edge(i),edge(i+1)],null,i<3?1.08:.69,5)
          }
        }
      }
    }
  }
  if(long){
    // Fold the hem inwards. A single cap stretched across both moving
    // thighs would pull its far corner through the cloth on long steps.
    for(let j=0;j<16;j++){
      const inside=q=>{
        const p=on(0,q,-.027)
        p[1]+=.011
        return p
      }
      strip(cloth,[[on(0,j,0),on(0,j+1,0)],[inside(j),inside(j+1)]],.64)
    }
  }
  if(long||tailored){
    const back=pea||cut==='trench'||sailor||swing||cut==='double'
    if(back){
      for(let j=-3;j<3;j++){
        const flap=q=>7+.212*Math.abs(q)
        const color=sailor?trim:cloth
        strip(color,[
          [on(flap(j),j,.013),on(flap(j+1),j+1,.013)],
          [on(8,j,.016),on(8,j+1,.016)],
          [on(9,j,.011),on(9,j+1,.011)],
          [on(10,j,.009),on(10,j+1,.009)]
        ],sailor?.95:1.12)
        strip(sailor?lining:cloth,[
          [on(flap(j)-.08,j,.013),on(flap(j+1)-.08,j+1,.013)],
          [on(flap(j),j,.017),on(flap(j+1),j+1,.017)]
        ],sailor?1.08:.71)
      }
    }
    if(gown){
      // A folded satin V on the back of the evening coat.
      for(const s of [-1,1]){
        const stripAt=(j,w,h)=>[0,.64,1.06,1.44,1.7].map((q,i)=>[
          on(6+i,(q+j)*s,h),on(6+i,(q+j+w)*s,h)
        ])
        strip(trim,stripAt(0,.33,.009),.96)
        strip(lining,stripAt(.33,.075,.011),.87)
      }
      b.patch(brass,seam,[on(5.35,0,.01),on(6,-.18,.014),on(6.28,0,.019),on(6,.18,.014)],null,1,5)
    }
    // A pair of near-parallel edges breaks into a kick pleat below the belt.
    for(const side of [-1,1]){
      const pleat=[]
      for(let i=0;i<=5;i++){
        const j=side*(.052+.324*Math.max(0,3-i)/3)
        pleat.push([on(i,j,.006),on(i,j+.062,.006)])
      }
      strip(cloth,pleat,side>0?1.292:.67)
    }
    if(gown||cut==='sash'||sailor)for(let j=0;j<16;j++){
      strip(gown?trim:cloth,[[on(.45,j),on(.45,j+1)],[on(1,j),on(1,j+1)]],1.12)
    }
  }
  if(cut==='deck'||cut==='mountain'){
    for(let j=0;j<16;j++){
      const across=q=>7.33+.515*Math.cos(q*Math.PI*.36)
      strip(cut==='deck'?trim:lining,[
        [on(across(j),j),on(across(j+1),j+1)],[on(8,j),on(8,j+1)],
        [on(9,j),on(9,j+1)],[on(10,j),on(10,j+1)]
      ],cut==='deck'?1:.69)
    }
  }
  if(race){
    const point=(i,j,t)=>{
      const a=bodice[i][j],c=bodice[i+1][j]
      return [a.x+(c.x-a.x)*t,a.y+(c.y-a.y)*t,a.z+(c.z-a.z)*t+.004]
    }
    for(const s of [-1,1]){
      const row=(j,t)=>point(6+j,8+j*s,t)
      for(let j=0;j<3;j++){
        b.patch(trim,torso,[row(j,.15),row(j+1,.15),row(j+1,.78),row(j,.78)])
        b.patch(lining,torso,[row(j,.81),row(j+1,.81),row(j+1,.969),row(j,.969)])
      }
    }
    b.ribbon(ink,torso,Array.from({length:11},(_,i)=>point(i,8,.13)),[.005,0,0])
    b.patch(brass,chest,[[.002,1.331,depth+.02],[.011,1.35,depth+.018],[0,1.36,depth+.015],[-.008,1.337,depth+.018]],null,1,5)
  }
  if(sporty){
    b.patch(lining,chest,[[.052,1.292,depth+.01],[.113,1.31,depth-.006],[.112,1.372,depth-.017],[.048,1.369,depth+.008]])
    b.patch(trim,chest,[[.061,1.305,depth+.011],[.103,1.344,depth-.001],[.08,1.36,depth+.006]])
    b.patch(brass,chest,[[-.016,1.322,depth+.027],[.018,1.33,depth+.027],[.011,1.36,depth+.021]],null,1,5)
  }
  if(over&&!swing){
    const a=w*.89, v=.12*r+width
    b.loft(coat==='wrap'?trim:cloth,torso,16,[
      [1.065,a+.011,v+.01,0,0,.57],[1.07,a+.011,v+.01],[1.106,a,v+.007]
    ],{top:false,bottom:false,shape(p,i,s){p.y+=.012*s}})
    b.patch(brass,torso,[[.036,1.073,v+.013],[.084,1.074,v],[.085,1.104,v],[.037,1.102,v+.013]],null,.86,5)
  }
  if(work){
    for(let i=3;i<10;i++){
      const r=rows[i],u=rows[i+1],v=r[2]+r[3]+.021,t=u[2]+u[3]+.021
      const x=i===9?.087:.121
      b.patch(lining,torso,[[-.124,r[0],v],[.124,r[0],v],[x,u[0],t],[-x,u[0],t]])
    }
    b.patch(0xffffff,torso,[[-.13,.823,.192],[.13,.823,.192],[.104,1.367,.206],[-.104,1.367,.206]],'apron')
    for(const s of [-1,1])b.ribbon(leather,chest,[[s*.101,1.347,.206],[s*.11,1.431,.12],[s*.083,1.48,.039]],[.014,0,0])
  }
  return on
}

function collar(b,d) {
  const over=d.coat==='wrap'||d.coat==='mac', quilt=d.coat==='quilt'
  const silk=d.finish==='sailor',gown=d.finish==='evening'
  const high=over||quilt||silk||d.finish==='turtle'
  const w=silk?.113:over?.123:quilt?.137:d.coat==='coat'?.093:d.coat==='track'?.084:.109
  const rows=[
    [1.416,w*.71,w*.76,.015,0,.63],
    [1.434,w,w*.96,.011,0,.84],
    [1.462,w*1.07,w,-.001],
    [high?1.505:1.49,w*.95,w*.89,.003,0,1.14],
    [high?1.531:1.51,w*.89,w*.89,.003,0,.94],
    [high?1.533:1.511,.053,.062,.009,0,.48]
  ]
  b.loft(quilt?cloth:trim,chest,b.near?16:8,b.near?rows:[rows[1],rows[4],rows[5]],{
    tile:'knitBand',top:false,bottom:false,
    shape(p,i,s,c){p.y-=(high?.021:.004)*c+s*.009+.006*Math.cos(2*i+s);if(high)p.z+=.022*c}
  })
  if(!b.near)return
  if(silk){
    // A silk square tied to the fashionable side of the neck.
    b.oval(trim,chest,-.071,1.453,.122,.037,.029,.029,9,4,{tile:'knitBand'})
    for(const s of [-1,1]){
      const h=s>0?.079:.021
      b.loft(trim,chest,7,[
        [1.221+h,.012,.008,.182,-.041+s*.041,.81],
        [1.277+h,.037,.013,.181,-.055+s*.029],
        [1.387,.029,.013,.166,-.061+s*.014],
        [1.462,.017,.012,.121,-.071]
      ],{tile:'knitBand',top:false,bottom:false,shape(p,i,a){p.y+=.026*a*s}})
    }
    return
  }
  if(gown){
    for(const s of [-1,1]){
      b.ribbon(brass,chest,[[0,1.308,.188],[s*.045,1.382,.174],[s*.071,1.444,.112],[s*.069,1.488,.052]],[.0018,.001,0],5)
    }
    b.oval(brass,chest,0,1.308,.191,.011,.016,.009,7,4,{kind:5})
    return
  }
  if(d.finish==='cape'){
    b.loft(trim,chest,20,[
      [1.323,.249,.236,.004,0,.69],[1.336,.245,.232,.004],
      [1.349,.235,.224,.004],[1.361,.222,.218,.004],
      [1.394,.203,.199,.004,0,1.19],[1.466,.134,.165,.003]
    ],{tile:'knitBand',top:false,bottom:false,shape(p,i,s,c){
      const drape=1-i*.2
      p.y+=(.062*s*s-.013*s-.019*c-.009)*drape
      p.z+=.009*c*s*s-.063*Math.min(c,0)*drape
      if(i===1||i===2)p.dye=lining
    }})
    // A gold clasp with an enamel centre, opposite the hand.
    b.oval(brass,chest,.081,1.374,.194,.026,.026,.014,8,4,{kind:5})
    b.patch(cloth,chest,[[.069,1.374,.21],[.081,1.361,.214],[.093,1.374,.207],[.081,1.388,.205]])
    return
  }
  if(d.coat==='coat'){
    // A tucked point collar. Earlier, sharper points on the outside
    // of the roll catch the light in three-quarter view.
    for(const s of [-1,1]){
      b.patch(lining,chest,[[.015*s,1.461,.117],[.047*s,1.422,.153],[.083*s,1.486,.084]])
    }
    b.patch(trim,chest,[[0,1.431,.149],[.018,1.455,.129],[0,1.469,.124],[-.018,1.455,.129]])
    return
  }
  if(!over||d.hoops)return
  b.loft(trim,chest,10,[
    [1.19,.039,.012,.158*d.depth,-.081,.74],[1.207,.045,.012,.161*d.depth,-.074],
    [1.31,.041,.018,.174*d.depth,-.061],[1.409,.046,.022,.158*d.depth,-.062],
    [1.48,.049,.028,.097,-.044]
  ],{tile:'knitBand',top:false,shape(p,i,s){p.y+=.012*s}})
  for(let j=0;j<6;j++){
    const x=-.116+.013*j
    b.patch(trim,torso,[[x,1.2,.162*d.depth],[x+.004,1.2,.163*d.depth],[x+.001,1.148+.025*(j%2),.146*d.depth]])
  }
}

function sleeves(b,d,s,on) {
  const arm=shoulder(s),x=s*d.shoulder,cut=d.finish
  const sporty=d.coat==='varsity', down=d.coat==='quilt',work=d.coat==='apron'
  const race=d.coat==='track',dress=cut==='evening',sailor=cut==='sailor'
  const knit=d.coat==='jumper',balloon=down||sporty||dress
  const k=d.sleeve*(down?1.104:race?.84:dress?.925:sporty?.971:.892)
  const tone=cut==='vest'||sporty&&cut!=='raglan'?lining:cloth
  const rows=[
    [.808,.046,.049,.001,x,.72],[.83,.051,.052,.001,x],
    [.858,.051,.054,0,x,.79],[.869,.063,.066,.001,x,1.07],
    [.914,.065,.07,.002,x],[.975,.061,.07,.003,x,1.02],
    [1.021,.06,.07,0,x,.98],[1.055,.061,.072,-.005,x,.86],
    [1.076,.068,.077,-.006,x,1.06],[elbowY,.069,.079,-.006,x],
    [1.113,.065,.074,-.003,x,.89],[1.127,.069,.079,-.001,x,.99],
    [1.177,.065,.073,.002,x,.94],[1.25,.071,.084,.001,x,1.01],
    [1.324,.076,.092,-.002,x,1.07],[1.363,.078,.095,-.002,x*.993,1.1],
    [1.396,.076,.094,-.002,x*.97,1.13],[1.422,.065,.083,-.001,x*.927,1.14],
    [1.444,.05,.069,0,x*.812,1.11],[1.454,.03,.047,-.003,x*.67,1.06]]
  rows.forEach((r,i)=>{
    const ease=i>2&&i<8&&balloon?1+.196*Math.sin((8-i)*.301):1
    const cap=i>=13&&sailor?.932:1
    r[1]*=k*ease*cap
    r[2]*=k*ease*cap
  })
  function seam(y,px){
    // Turn the head of the sleeve into the sloping shoulder, leaving
    // the fabric at the armpit free to follow a lifted elbow.
    if(y>1.305){
      const inside=Math.max(0,d.shoulder-Math.abs(px))
      return blend(arm,chest,(y-1.305)*(6.87+inside*128))
    }
    return blend(arm+1,arm,(y-1.016)/.144)
  }
  const n=b.near?14:5
  b.loft(tone,seam,n,b.near?rows:[rows[0],rows[4],rows[9],rows[14],rows[17]],{
    tile:down?'quilt':work||cut==='rib'?'knitBand':'sleeve',top:false,bottom:false,
    shape(p,i,a,c,theta){
      const out=a*s
      p.shade*=.905+.139*out+.05*Math.sin(4*theta+i*1.07)
      if(!b.near)return
      if(i>=14){
        const t=(i-14)/5, u=Math.sin(t*Math.PI*.5),w=1-Math.cos(t*Math.PI*.5)
        const edge=on(8.467+1.797*out,8+s*(4-2.061*c),-.012)
        const into=Math.max(0,-out)
        // Round the sleeve over the actual armhole on a quarter ellipse.
        // The cloth tucks inside the torso at the armpit. Match normals
        // along the visible portion of the seam.
        const start=x+rows[14][1]*a
        const height=Math.max(1.351,edge[1])
        p.x=start+(edge[0]-s*.11*into-start)*w
        p.y=1.324+(height-1.324)*u
        p.z=(rows[14][2]*c-.002)*(1-w)+edge[2]*w+.012*c*Math.sin(t*Math.PI)
        p.fit={normal:edge.normal,weight:t*t}
        p.shade+=(1.067-p.shade)*t*t
      }
      // The sleeve bunches diagonally. The round back of the elbow is
      // full while the inside folds up into two small triangular pleats.
      if(i>=6&&i<=12){
        p.y+=.01*c+.005*out
        const a=i===11||i===8?1:i===10||i===7?-.78:0
        const fold=a*(.5+.5*Math.sin(theta*2+i*.93))
        p.shade*=1+.122*fold
        p.x+=.004*fold*s
        p.z+=.003*fold
        // The suede patch is part of the sleeve itself, so the outer
        // edge stays sewn down through the tightest bend.
        if(cut==='elbow'||cut==='raglan'){
          const patch=.854*(-c)+.521*out-.665-.028*(i-9)**2
          if(patch>0)p.dye=cut==='elbow'?leather:trim
          if(Math.abs(patch)<.19)p.shade*=.84
        }
      }
      if(i===3||i===4||i===6){
        p.y-=.012*out+.005*c*s
        const w=.006*Math.sin(theta*4+.76*i)
        p.x+=w*a
        p.z+=w*c
      }
    }
  })
  if(!b.near)return
  if(race){
    b.loft(trim,arm,10,[
      [1.235,.073*k,.079*k,0,x],[1.279,.074*k,.086*k,0,x]
    ],{bottom:false,top:false,shape(p,i,a,c){p.y+=.042*c}})
    if(s<0){
      b.loft(ink,arm+1,10,[
        [.827,.052,.057,0,x],[.868,.054,.057,0,x]
      ],{top:false,bottom:false})
      b.oval(0x82c0c4,arm+1,x-.052,.846,.004,.009,.019,.022,7,3,{kind:4,glow:.47})
      return
    }
  }
  if((sporty&&cut!=='raglan')||work){
    b.loft(trim,arm,n,[
      [1.227,.081*k,.091*k,0,x,.79],[1.232,.081*k,.091*k,0,x],
      [1.277,.081*k,.094*k,0,x]
    ],{tile:'knitBand',top:false,bottom:false})
  }
  const w=(dress?.077:sailor?.071:.055)*k
  const dye=sporty||race||dress?trim:work||cut==='vest'?lining:cloth
  b.loft(dye,arm+1,n,[
    [.802,w,w+.009,0,x,.68],[.811,w+.004,w+.011,0,x,1.08],
    [.86,w+.003,w+.011,0,x],[.866,w+.005,w+.013,0,x,1.13]
  ],{tile:knit||balloon?'knitBand':'sleeve',bottom:false,shape(p,i,a,c){
    p.y+=.004*c+.005*s*a
    if(dress||sailor){
      p.x+=s*.004
      if(i>1)p.y+=(dress?.042:.019)-.014*c
    }
  }})
  if(!sporty&&!race&&!work&&!down&&!knit&&!dress){
    const a=x+s*(w+.005+(sailor?.005:0))
    b.patch(cut==='peacoat'?boots:trim,arm+1,[[a-s*.011,.81,-.042],[a,.815,-.01],[a,.858,-.01],[a-s*.011,.853,-.042]])
    for(let j=0;j<2;j++){
      const y=.821+.024*j,u=a+s*.001
      b.patch(brass,arm+1,[[u,y-.006,-.014],[u,y,-.005],[u,y+.007,-.014],[u,y,-.021]],null,.91,5)
    }
  }
}

export function tailor(index,near){
  const b=new Pattern(near),d=cast[index]
  const on=jacket(b,d)
  for(const s of [-1,1]){
    trousers(b,d,s)
    shoes(b,d,s)
    sleeves(b,d,s,on)
  }
  collar(b,d)
  portrait(b,d,d.portrait??index)
  carry(b,d)
  return b.finish()
}
