import { Vector3 } from 'three'
import { clamp, face, chest, blend, pi } from './pattern.js'
import { skin, hair, boots, ink, brass, cloth, trim, lining } from './wardrobe.js'
import { texel } from './print.js'

function frames(b) {
  const arm=0x4b2839, glint=0xf1d2bc
  for (const s of [-1,1]) {
    const v=(x,y,z)=>[s*x,1.627+y,z]
    const path=[v(.008,.013,.132),v(.034,.018,.13),v(.065,.014,.104),
      v(.061,-.012,.108),v(.053,-.02,.116),v(.028,-.021,.13),
      v(.015,-.015,.134),v(.008,.013,.132)]
    b.ribbon(ink,face,path.slice(0,3),[0,.0028,0],4)
    b.ribbon(arm,face,path.slice(2,5),[s*.0017,0,.0014],4)
    b.ribbon(arm,face,path.slice(4,7),[0,.00175,0],4)
    b.ribbon(ink,face,path.slice(6),[s*.002,0,.0007],4)
    b.ribbon(ink,face,[path[2],v(.077,.009,.084),v(.089,.009,.023)],[0,.0024,0],4)
    b.patch(glint,face,[v(.023,.012,.135),v(.037,.013,.131),v(.017,-.006,.135)],null,1,5,.21)
  }
  b.ribbon(ink,face,[[-.011,1.631,.135],[0,1.635,.137],[.011,1.631,.135]],[0,.0022,0],4)
}

function crop(b,style) {
  const swept=style==='swept', fade=style==='fade', n=b.near?(style==='part'?12:18):8
  const rows=[
    [1.556,.076,.077,.018,0,.61],[1.578,.088,.107,.011,0,.72],
    [1.616,.093,.113,.013,0,.91],[1.662,.095,.116,.016,0,.83],
    [1.709,.092,.112,.016,0,.99],[1.75,.067,.085,.016,-.004,1.19],
    [1.769,.027,.026,.018,-.006,1.22]]
  if(fade){
    rows[4]=[1.727,.094,.109,.015]
    rows[5]=[1.759,.079,.089,.013,0,1.2]
    rows[6]=[1.767,.064,.074,.017,0,1.08]
    rows.push([1.776,.039,.045,.015,0,1.17],[1.779,.009,.012,.017,0,1.13])
  }
  b.loft(hair,face,n,rows,{bottom:false,tile:'hair',shape(p,i,s,c,a){
    const t=Math.max(0,c)
    if(i<3){
      p.y+=[.121,.102,.076][i]*t**.47+[.041,.025,.013][i]*s*s+.006*s+.003*Math.cos(6*a+i)
      p.z+=[.027,.017,.012][i]*t
    }else if(i===3){p.y+=.044*t;p.z+=.009*t}
    if(i>3&&fade){
      p.y+=.0037*Math.sin(7*a+i*.48)+.006*c-.003*s
      p.shade*=.94+.119*Math.cos(5*a+i*1.17)
    }
    p.shade*=.97+.14*Math.cos(8*a+i)
  }})
  if(!b.near||!swept)return
  b.loft(hair,face,14,[
    [1.694,.068,.047,.071,-.005,.71],[1.721,.092,.082,.063,.002],
    [1.761,.087,.102,.038,.014,1.22],[1.792,.047,.062,.024,.035,1.39],
    [1.8,.018,.022,.019,.04,1.23]
  ],{tile:'hair',shape(p,i,s,c){
    p.y-=s*.017+(1-c)*.019
    if(i===0)p.y-=.021*Math.max(-s,0)
  }})
  for(const s of [-1,1]){
    b.patch(hair,face,[[.076*s,1.695,.076],[.083*s,1.629,.066],[.091*s,1.689,.042]])
    b.patch(0xa57962,face,[[.08*s,1.697,.071],[.087*s,1.651,.06],[.086*s,1.69,.061]],null,.68)
  }
}

// Follow the different tilt of each hat. A small turned-under edge of
// hair follows the nape, while the forehead disappears under the brim.
function nape(b,style){
  b.loft(hair,face,b.near?18:8,[
    [1.55,.078,.076,.021,0,.61],[1.575,.091,.109,.015,0,.89],
    [1.619,.092,.111,.015],[1.646,.087,.105,.014,0,.71]
  ],{top:false,tile:'hair',shape(p,i,s,c,a){
    const edge=style==='felt'?1.648+.019*c-.018*s:
      style==='cap'?1.639+.026*c+.008*s:1.64+.024*c+.007*s
    const h=.057*(1-Math.max(0,c))+.004*Math.sin(a*7)
    p.y=edge+[-h,-h*.63,.002,.039][i]
    p.shade*=1+.18*Math.cos(7*a+i)
  }})
}

// A swept lock follows its own centre line. Parallel sections through
// the scalp would pinch where a wave turns across the brow or under the ear.
function lock(b,path,tone=hair,n=7){
  if(b.near){
    // Add one cubic sample between guides. Interpolating the thickness
    // with the centre line keeps the curl tapered on both turns.
    const knots=[]
    for(let i=0;i<path.length-1;i++){
      const a=path[Math.max(0,i-1)],p=path[i],q=path[i+1],d=path[Math.min(i+2,path.length-1)]
      knots.push(p,Array.from({length:5},(_,j)=>
        (9*((p[j]??p[3])+(q[j]??q[3]))-(a[j]??a[3])-(d[j]??d[3]))/16))
    }
    path=knots.concat([path.at(-1)])
    n=Math.min(n,8)
  }
  const points=path.map(([x,y,z])=>new Vector3(x,y,z))
  const centre=new Vector3(0,1.641,.017)
  const frame=points.map((p,i)=>{
    const tangent=new Vector3().subVectors(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]).normalize()
    const side=new Vector3().crossVectors(tangent,new Vector3().subVectors(p,centre)).normalize()
    const out=new Vector3().crossVectors(side,tangent)
    return {side,out}
  })
  b.loft(tone,face,b.near?n:4,points.map((_,i)=>[i,1]),{
    top:false,bottom:false,tile:tone===hair?'hair':'knitBand',shape(p,i,s,c,a){
      const {side,out}=frame[i],[,,,w,h=w]=path[i]
      p.copy(points[i]).addScaledVector(side,w*s).addScaledVector(out,h*c)
      p.shade=.912+.176*c+.094*Math.cos(a*4+i*.62)
    }
  })
}

function pins(b,x,y,z,s=1){
  for(let i=0;i<3;i++){
    const h=y+i*.011
    b.ribbon(brass,face,[[x,h,z],[x-s*.014,h+.003,z-.028],[x-s*.022,h+.008,z-.041]],[0,.0017,.0012],5)
  }
}

function swept(b,d){
  const style=d.style
  if(style==='professor'){
    crop(b,style)
    if(!b.near)return
    lock(b,[
      [-.091,1.64,.053,.006],[-.087,1.687,.073,.018],
      [-.066,1.722,.083,.032,.024],[-.016,1.751,.064,.048,.031],
      [.039,1.756,.03,.048,.022],[.081,1.721,-.004,.024,.014],
      [.09,1.684,-.016,.006]
    ])
    lock(b,[
      [.091,1.662,.059,.004],[.081,1.713,.069,.022,.012],
      [.056,1.733,.084,.029,.021],[.019,1.726,.111,.014,.009],
      [-.006,1.701,.134,.001]
    ])
    return
  }
  if(style==='crest'){
    crop(b,style)
    lock(b,[
      [.087,1.651,.065,.006],[.074,1.708,.093,.029,.015],
      [.026,1.755,.092,.062,.039],[-.039,1.765,.063,.072,.035],
      [-.076,1.73,.024,.04,.027],[-.09,1.671,-.003,.007]
    ],hair,10)
    if(b.near)lock(b,[
      [.069,1.735,.063,.006],[.043,1.732,.111,.026],
      [-.017,1.722,.133,.017,.014],[-.039,1.703,.138,.013,.007],[-.03,1.679,.137,.001]
    ])
    return
  }
  if(style==='roll'){
    crop(b,style)
    lock(b,[
      [-.087,1.632,.052,.008],[-.085,1.704,.073,.029,.023],
      [-.054,1.741,.082,.052,.036],[-.006,1.737,.101,.051,.037],
      [.038,1.713,.111,.042,.031],[.082,1.724,.081,.043,.046],
      [.085,1.761,.014,.048,.055],[.042,1.786,-.043,.054,.051],
      [-.024,1.763,-.051,.048,.034],[-.056,1.73,-.022,.018]
    ],hair,10)
    // A second wave doubles back over a low roll at the nape.
    lock(b,[
      [.088,1.67,.028,.012],[.093,1.658,-.038,.026,.031],
      [.062,1.615,-.078,.043,.045],[.006,1.588,-.091,.057,.049],
      [-.054,1.596,-.083,.053,.047],[-.085,1.631,-.051,.041,.026],
      [-.088,1.684,-.024,.031,.021],[-.082,1.709,.003,.011]
    ],hair,10)
    if(!b.near)return
    lock(b,[
      [.084,1.677,.039,.013],[.091,1.697,-.026,.046,.026],
      [.061,1.662,-.093,.04,.024],[-.011,1.642,-.109,.041,.025],
      [-.08,1.664,-.067,.034,.028],[-.098,1.697,-.019,.038,.028],
      [-.098,1.689,.051,.026,.022],[-.082,1.644,.069,.012,.012],[-.09,1.612,.059,.002]
    ])
    lock(b,[
      [.086,1.746,.078,.013],[.085,1.696,.096,.02,.014],
      [.09,1.656,.082,.014,.013],[.087,1.636,.061,.011,.01],[.092,1.625,.049,.001]
    ])
    pins(b,.101,1.624,-.074)
    return
  }
  // Soft, low chignon with a tortoiseshell pin.
  crop(b,style)
  lock(b,[
    [-.086,1.677,.023,.009],[-.091,1.666,-.043,.026,.021],
    [-.057,1.618,-.095,.037,.042],[.015,1.605,-.108,.056,.052],
    [.071,1.612,-.085,.044,.038],[.096,1.643,-.037,.033,.026],[.086,1.691,.011,.009]
  ],hair,10)
  if(!b.near)return
  lock(b,[
    [.074,1.62,-.086,.004],[.044,1.651,-.104,.036,.028],
    [-.024,1.644,-.107,.032,.036],[-.057,1.614,-.115,.026,.021],[-.041,1.58,-.144,.003]
  ])
  b.ribbon(0xd59653,face,[[-.107,1.577,-.091],[.007,1.636,-.12],[.092,1.71,-.076]],[.0022,-.002,.0023],5)
  b.oval(brass,face,.095,1.713,-.074,.009,.009,.009,7,3,{kind:5})
}

function beret(b){
  nape(b,'beanie')
  if(b.near)lock(b,[
    [-.083,1.638,.067,.005],[-.056,1.674,.108,.023,.014],
    [.007,1.677,.124,.019,.014],[.074,1.662,.085,.022,.017],[.089,1.628,.064,.003]
  ])
  lock(b,[
    [.085,1.661,.049,.01],[.097,1.624,-.014,.033,.021],
    [.066,1.568,-.062,.041,.032],[.007,1.561,-.081,.044,.031],
    [-.067,1.576,-.064,.043,.036],[-.09,1.607,-.006,.037,.029],[-.089,1.644,.046,.011]
  ],hair,9)
  if(b.near){
    lock(b,[
      [-.017,1.643,-.068,.017],[-.06,1.656,-.081,.038,.024],
      [-.102,1.623,-.078,.032,.041],[-.104,1.573,-.077,.03,.039],
      [-.074,1.554,-.081,.03,.023],[-.046,1.58,-.088,.018,.01],[-.048,1.594,-.091,.002]
    ])
    for(const s of [-1,1])lock(b,[
      [.051*s,1.696,.081,.019],[.079*s,1.664,.08,.024,.016],
      [.087*s,1.622,.069,.011,.009],[.083*s,1.604,.057,.002]
    ])
  }
  function tilt(p,i,s,c){p.y+=.041*c-.026*s}
  b.loft(trim,face,b.near?20:8,[
    [1.639,.099,.113,.018,0,.72],[1.661,.108,.126,.016,0,.97],
    [1.697,.133,.149,.007,.019,1.08],[1.735,.138,.148,-.002,.032,1.17],
    [1.77,.102,.108,-.011,.03,1.08],[1.792,.056,.061,-.018,.028,1.19],
    [1.795,.013,.017,-.015,.022]
  ],{tile:'knitBand',bottom:false,shape(p,i,s,c,a){
    if(i<3)tilt(p,i,s,c)
    else p.y+=(.041*c-.026*s)*(6-i)/4+.004*Math.sin(5*a+i)
    p.shade*=1+.067*Math.sin(4*a+i)
  }})
  if(!b.near)return
  b.loft(ink,face,18,[
    [1.636,.099,.117,.018,0,.68],[1.65,.107,.126,.017]
  ],{top:false,bottom:false,shape:tilt})
  b.oval(trim,face,.022,1.805,-.021,.008,.018,.008,7,3)
  b.oval(brass,face,-.11,1.697,-.022,.012,.016,.016,7,3,{kind:5})
  const q=[-.113,1.696,-.022]
  for(let j=0;j<3;j++){
    const p=[-.119,1.741+.019*j,-.114+j*.026]
    b.patch(lining,face,[q,[-.123,1.73+.009*j,-.073+j*.013],p],null,.97,5)
    b.ribbon(brass,face,[q,p],[0,.0013,.0012],5)
  }
}

function kerchief(b,d){
  crop(b,'kerchief')
  const silk=d.coat==='mac'
  const tone=silk?lining:trim,s=silk?1:-1
  b.loft(tone,face,b.near?16:8,[
    [1.629,.097,.117,.014,0,.74],[1.656,.103,.129,.011],
    [1.702,.111,.127,-.001,0,1.09],[1.753,.097,.118,-.008],
    [1.783,.063,.071,-.024,s*.013,1.23],[1.794,.024,.029,-.027,s*.012]
  ],{bottom:false,tile:silk?'knitBand':'quilt',shape(p,i,a,c){
    if(i<4)p.y+=(.049-.009*i)*c+.016*a*s
    p.x+=s*.005*c
  }})
  if(!b.near)return
  b.oval(tone,face,s*.058,1.633,-.093,.037,.033,.039,8,4)
  for(const a of [-1,1]){
    lock(b,[
      [s*.063,1.639,-.092,.021,.012],[s*(.061+.033*a),1.584,-.097,.037,.009],
      [s*(.058+.039*a),1.541,-.111,.023,.011],[s*(.067+.041*a),1.481-.029*a,-.097,.002,.002]
    ],tone,6)
  }
  b.ribbon(trim,face,[[-.078,1.665-.013*s,.092],[-.046,1.684-.01*s,.134],
    [0,1.685,.143],[.047,1.681+.01*s,.128],[.078,1.664+.013*s,.091]],[0,.003,.001])
}

function driver(b,d){
  nape(b,'cap')
  const tone=d.finish==='vest'?trim:cloth
  b.loft(tone,face,b.near?18:8,[
    [1.643,.099,.114,.015,0,.72],[1.65,.113,.155,.031],
    [1.699,.122,.147,.019,0,1.13],[1.743,.094,.105,-.01,0,1.16],
    [1.762,.04,.044,-.031]
  ],{bottom:false,tile:'knitBand',shape(p,i,s,c){
    p.y+=.014*s+c*(i<2?.023:-.011)
  }})
  if(!b.near)return
  b.loft(boots,face,16,[
    [1.648,.093,.07,.122,0,.67],[1.656,.096,.074,.122]
  ],{shape(p,i,s,c){p.y+=.012*s+.022*(1-c*.5)}})
  b.oval(trim,face,0,1.766,-.027,.012,.009,.014,6,3)
}

function wool(b,style) {
  const turn=style==='watch', high=style==='pompom'
  const tone=high?cloth:trim
  b.loft(tone,face,b.near?16:8,[
    [1.643,.095,.109,.019,0,.72],[1.684,.106,.126,.014],
    [1.764,.101,.11,-.005,-.005],[1.803,.079,.084,-.028,-.017,1.12],
    [1.82,.047,.05,-.061,-.024,.94],[1.821,.018,.03,-.08,-.037]
  ],{tile:'knitBand',shape(p,i,s,c){
    p.y+=.007*s+(i<2?.022*c:.009*c)
    if(turn&&i>1){
      p.y-=.017*(i-1)
      p.z+=.015*(i-1)
      p.x+=.007*(i-1)
    }
  }})
  if(!b.near)return
  b.loft(trim,face,18,[
    [1.64,.096,.114,.016,0,.68],[1.644,.106,.125,.014],
    [1.687,.112,.128,.015],[1.694,.103,.121,.014,0,1.13]
  ],{tile:'knitBand',top:false,bottom:false,shape(p,i,s,c){p.y+=.007*s+.024*c}})
  if(turn)return
  const size=high?.046:.031
  b.oval(cloth,face,-.031,1.822,-.071,size,size,size,8,4,{
    tile:'knitBand',shape(p,i,s,c,a){p.y+=.004*Math.sin(5*a+i)}
  })
  b.patch(0xffdaaa,face,[[-.055,1.673,.128],[-.024,1.674,.141],[-.024,1.702,.141],[-.055,1.701,.128]])
  b.patch(ink,face,[[-.052,1.683,.131],[-.036,1.696,.139],[-.029,1.68,.141]])
}

function cap(b,d){
  const sailor=d.finish==='deck',baker=d.coat==='apron'
  b.loft(cloth,face,b.near?16:8,[
    [1.639,.099,.119,.018,0,.71],[1.706,.099,.119,.018],
    [1.762,.079,.096,.016],[1.789,.036,.042,.021,0,1.16]
  ],{bottom:false,shape(p,i,s,c){
    p.y+=(i<2?.026:.012)*c+.008*s
    if(i>0&&sailor){p.z+=.021*c;p.x+=.018*s;p.y+=.014*c}
    if(i>0&&baker){p.z+=.014*c;p.x+=.023*s}
  }})
  const n=b.near?13:4
  function visor(j,r){
    const a=(j/n-.5)*2.2
    return [.099*Math.sin(a)*(1+.25*r),1.668-.016*Math.abs(Math.sin(a))-.012*r,.021+(.111+(sailor?.051:.075)*r)*Math.cos(a)]
  }
  for(let i=0;i<n;i++){
    b.patch(cloth,face,[visor(i,1),visor(i+1,1),visor(i+1,0),visor(i,0)])
    if(b.near){
      const a=visor(i,1),c=visor(i+1,1)
      b.patch(trim,face,[[a[0],a[1]-.006,a[2]],[c[0],c[1]-.006,c[2]],c,a])
    }
  }
  if(!b.near)return
  if(sailor||baker){
    b.loft(sailor?boots:lining,face,18,[
      [1.643,.106,.124,.017,0,.78],[1.676,.117,.136,.017]
    ],{top:false,bottom:false,shape(p,i,s,c){p.y+=.026*c+.008*s}})
    b.oval(brass,face,0,1.689,.154,.014,.014,.006,6,3,{kind:5})
    return
  }
  b.oval(trim,face,0,1.794,.022,.014,.01,.015,6,3)
  b.patch(lining,face,[[0,1.685,.14],[.022,1.709,.137],[0,1.728,.139],[-.022,1.709,.137]])
  b.patch(trim,face,[[-.009,1.709,.142],[.007,1.699,.144],[.013,1.712,.142]])
}

function felt(b,d){
  const porkpie=d.finish==='slim'
  const n=b.near?20:8
  function crown(p,i,s,c){
    p.x+=.015*(p.y-1.66)*5-.009*c
    p.y+=porkpie?-.009*c+.022*s:.019*c-.018*s
  }
  b.loft(cloth,face,n,[
    [1.648,.093,.112,.017,0,.61],[1.687,.104,.123,.017],
    [1.764,.096,.114,.007],[1.791,.084,.092,0,0,1.14],
    [1.779,.047,.06,.004,0,.71]
  ],{bottom:false,shape:crown})
  b.loft(cloth,face,n,[
    [1.648,.143,.17,.019,0,.71],[1.657,.149,.176,.019],
    [1.66,.098,.122,.017]
  ],{top:false,shape(p,i,s,c){
    crown(p,i,s,c)
    if(porkpie&&i<2){p.x*=.868;p.z*=.886;p.y+=.019}
    else p.y+=i===2?0:.019*s*s-.021*Math.max(0,c)
  }})
  if(!b.near)return
  b.loft(trim,face,n,[
    [1.665,.104,.127,.017,0,.81],[1.693,.107,.127,.017]
  ],{bottom:false,top:false,shape:crown})
  b.patch(brass,face,[[-.077,1.698,.112],[-.053,1.698,.133],[-.053,1.718,.129],[-.079,1.712,.11]])
}

function bob(b,d) {
  const wave=d.style==='wave',shag=d.style==='shag'
  if(b.near&&(wave||shag))crop(b,'part')
  const n=b.near?28:8
  const h=shag?-.083:wave?d.finish==='sash'?.094:.052:0
  b.loft(hair,face,n,[
    [1.499-h,.112,.111,-.012,-.011,.72],[1.547-h,.128,.128,-.002,-.008,.86],
    [1.644,.115,.128,.005,-.003,.9],[1.719,.101,.121,.009,-.001,1.19],
    [1.773,.069,.081,.011,.008,1.29],[1.787,.012,.017,.02,.008,1.23]
  ],{tile:'hair',bottom:false,shape(p,i,s,c,a){
    const part=clamp((c-.26+s*.15)*2.27)
    if(i<3){
      p.y+=(1.671-p.y)*part+.016*s+.009*Math.sin(4*a)
      p.x+=s*.007*Math.cos(i*1.5+a*5)
      p.z+=.023*part-.028*Math.max(0,-c)
    }else p.y+=s*.009
    if(shag&&i<3){p.x+=.017*s;p.z-=.013*c;p.y+=.021*Math.cos(5*a)}
    if(wave&&i<2){
      p.x+=.015*Math.sin(a*2+i)+.018*s
      p.y+=.028*s+.012*Math.sin(4*a+i)
    }
    p.shade*=.91+.21*Math.sin(a*9+.5*i)
  }})
  if(!b.near)return
  if(shag||wave){
    const u=wave?-1:1
    lock(b,[
      [-.082*u,1.629,.052,.005],[-.071*u,1.673,.092,.026,.012],
      [-.023*u,1.689,.118,.028,.019],[.021*u,1.713,.116,.029,.018],[.062*u,1.72,.078,.009]
    ])
    lock(b,[
      [.081*u,1.664,.062,.004],[.069*u,1.723,.088,.024,.015],
      [.011*u,1.753,.085,.042,.021],[-.049*u,1.71,.119,.031,.019],
      [-.089*u,1.66,.091,.019,.012],[-.104*u,1.626,.058,.003]
    ])
  }
  for(const k of [-1,1]){
    b.loft(hair,face,7,[
      [1.49-h+.021*k,.004,.005,.068,k*.079,.74],
      [1.535-h+.021*k,.017,.023,.072,k*.096],
      [1.617,.019,.038,.078,k*.088,.83],
      [1.664,.021,.034,.088,k*.075,1.08],
      [1.703,.029,.031,.102,k*.061,1.12],
      [1.755,.031,.035,.075,.012+k*.026,1.24]
    ],{tile:'hair',bottom:false,top:false})
  }
}

function curls(b,d) {
  const style=d.style
  const low=style==='ringlets'
  const wide=style==='cloud', high=style==='knots'
  const y=high?1.803:wide?1.737:low?1.652:d.finish==='mountain'?1.728:1.681,z=high?-.042:wide?-.04:low?-.034:-.118
  const x=high?-.023:0,k=low?.128:wide?.159:high?.107:.076
  b.oval(hair,face,x,y,z,k,k*(wide?1.02:.86),k,b.near?16:8,b.near?7:4,{
    tile:'hair',shape(p,i,s,c,a){
      if(wide)p.y+=Math.max(0,c)*.031
      p.x+=.007*Math.sin(3*a+i)
      p.z+=.007*Math.cos(6*a+i)
      p.shade*=1.03+.31*Math.sin(a*6+2*i)
    }})
  if(!b.near)return
  const locks=wide?18:low?16:10
  for(let i=0;i<locks;i++){
    const a=2*pi*i/locks,s=Math.sin(a),c=Math.cos(a)
    const r=k*(.29+.083*Math.sin(i*12.9))
    b.oval(hair,face,x+s*k*.82,y+Math.sin(i*4.271)*k*.29+(wide?.035*c:low?.05*c:0),z+c*k*.81,
      r,r*1.3,r,6,3,{tile:'hair'})
  }
  if(!wide&&!low){
    b.ribbon(trim,face,[[-.081,1.707,-.064],[-.012,1.741,-.107],[.062,1.721,-.06]],[0,.008,.006])
  }
}

export function portrait(b,d,index) {
  const near=b.near
  b.loft(skin,y=>blend(chest,face,(y-1.495)/.055),near?10:6,[
    [1.412,.068,.069,0,0,.68],[1.509,.053,.06,.01,0,.79],[1.586,.054,.06,.025,0,.55]
  ],{top:false,bottom:false})
  const r=d.head
  b.origin={x:0,y:1.55*(1-r),z:0,sx:r,sy:r,sz:r}
  const jaw=(d.lip?.92:1.09)*(index%3?.99:.94)
  const rows=[
    [1.51,.026*jaw,.029,.063,0,.61],
    [1.522,.047*jaw,.056,.048,0,.82],
    [1.554,.064*jaw,.079,.033],
    [1.586,.076,.096,.017],
    [1.599,.08,.098,.017],
    [1.615,.082,.097,.016],
    [1.641,.083,.099,.015],
    [1.649,.084,.103,.016],
    [1.684,.084,.102,.016],
    [1.719,.078,.088,.014],
    [1.743,.059,.072,.013],
    [1.758,.023,.032,.014]]
  if(near){
    // Upper and lower lip lines are a separate pair of sections. The
    // lower jaw can open without pulling on the nose or the cheek.
    rows.splice(3,0,[1.5605,.068*jaw,.084,.029],[1.5636,.069*jaw,.086,.028])
  }
  b.loft(0xffffff,face,near?24:8,near?rows:[rows[0],rows[2],rows[5],rows[8],rows[11]],{
    tile:index,kind:11,glow:.06,
    uv:(p,u)=>texel(index,clamp((u-.5)*2+.5),clamp((p.y-1.506)/.27)),
    shape(p,i,s,c){
      if(!near)return
      if(i===3||i===4){
        p.z+=.007*Math.max(0,c)
        return
      }
      if(i>4)i-=2
      if(Math.abs(s)<.02&&c>0) {
        p.z+=[0,0,.005,.028,.022,.012,.009,.004,0,0,0,0][i]
        if(i===3)p.y+=.004
      } else if(c>.7){
        p.z+=i===5||i===6?-.001:.006
        if(i===3&&c>.95)p.x*=.71
      }
      if(i===2&&d.beard)p.y-=.004
    }
  })
  if(near)for(const s of [-1,1]) {
    b.oval(skin,face,s*.081,1.608,.014,.016,.032,.023,7,4)
    b.patch(0x793746,face,[[s*.093,1.589,.018],[s*.098,1.617,.012],[s*.089,1.629,.028]])
    if(d.hoops){
      const path=[]
      for(let j=0;j<=10;j++){
        const a=j*pi/5
        path.push([s*(.092+.018*Math.sin(a)),1.556+.027*Math.cos(a),.02-.008*Math.sin(a)])
      }
      for(let j=1;j<path.length;j++){
        const c=Math.cos((j-.5)*pi/5),h=Math.sin((j-.5)*pi/5)
        b.ribbon(brass,face,[path[j-1],path[j]],[s*h*.0025,c*.0025,0],5)
      }
    }
  }
  const style=d.style
  if(style==='wave'||style==='bob'||style==='shag')bob(b,d)
  else if(style==='roll'||style==='professor'||style==='chignon'||style==='crest')swept(b,d)
  else if(style==='beret')beret(b)
  else if(style==='kerchief')kerchief(b,d)
  else if(style==='flat')driver(b,d)
  else {
    const woolly=style==='beanie'||style==='watch'||style==='pompom'
    if(style==='cap'||style==='felt'||woolly)nape(b,style)
    else crop(b,style)
    if(style==='cap')cap(b,d)
    if(style==='felt')felt(b,d)
    if(woolly)wool(b,style)
    if(style==='cloud'||style==='knots'||style==='bun'||style==='ringlets')curls(b,d)
  }
  if(d.coat==='track'){
    b.loft(trim,face,near?18:8,[
      [1.644,.094,.113,.019,0,.81],[1.676,.101,.123,.019,0,1.16]
    ],{tile:'knitBand',bottom:false,top:false,shape(p,i,s,c){p.y+=.026*c-.008*s}})
    if(near)for(const s of [-1,1]){
      b.oval(0xf3dec5,face,s*.094,1.608,.028,.012,.014,.014,7,3,{kind:4})
      b.oval(ink,face,s*.104,1.609,.029,.003,.007,.007,5,2,{kind:4})
    }
  }
  if(near&&d.specs)frames(b)
  b.origin=null
}
