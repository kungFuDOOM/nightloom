import { guitar } from './guitar.js'
import { shoulder, wristY, luggage, chest, torso } from './pattern.js'
import { brass, boots, ink, skin, trim, leather, lining, ecru } from './wardrobe.js'

// The arm points down in the dress pose. The raised grip already points
// forward so the wrist can move independently while a cup stays level.
function relaxedHand(b,d,s,carry){
  const x=s*d.shoulder, j=shoulder(s)+2, y=wristY
  const loose=d.coat!=='track'
  b.loft(skin,j,b.near?8:5,[
    [y-.112,.025,.031,.007,x-s*.009,.67],
    [y-.093,.028,.041,.001,x-s*.003,.84],
    [y-.055,.027,.045,.002,x],
    [y+.029,.027,.034,0,x,.66]
  ])
  if(!b.near)return
  b.oval(skin,j,x-s*.026,y-.056,.032,.017,.041,.019,6,3)
  for(let k=0;k<4;k++){
    const z=(k-1.5)*.019, dy=!loose?.014:carry?.04:.056-.015*Math.abs(1.4-k)
    b.loft(skin,j,5,[
      [y-.101-dy,.008,.008,z+.007,x-s*(loose?carry?.044:.032:.052),.73],
      [y-.097-dy*.5,.013,.011,z+.005,x-s*.016],
      [y-.089,.012,.011,z,x,.95]
    ],{top:false})
  }
}

function strapGrip(b,d,s){
  const j=shoulder(s)+2,x=s*d.shoulder,y=wristY
  b.loft(skin,j,b.near?8:5,[
    [y-.098,.029,.022,-.006,x+.019*s,.79],
    [y-.066,.042,.026,-.002,x+.016*s],
    [y-.034,.039,.024,0,x+.01*s],
    [y+.019,.026,.027,0,x,.77]
  ])
  if(!b.near)return
  b.oval(skin,j,x+.014*s,y-.094,-.016,.034,.017,.017,7,4,{
    shape(p,i,a,c){p.y-=a*s*.009;p.z-=a*s*.005}
  })
  for(let i=0;i<4;i++){
    const t=y-.045-.015*i
    b.oval(skin,j,x+.045*s,t,-.009,.034,.01,.015,7,4,{
      shape(p,i,a,c){p.z-=a*s*.024;p.y+=a*s*.003;p.shade*=1+.19*c}
    })
  }
}

function frettingHand(b,d){
  const j=shoulder(1)+2,x=d.shoulder,y=wristY
  b.loft(skin,j,b.near?8:5,[
    [y-.013,.023,.028,.004,x,.81],[y+.017,.031,.026,-.012,x],
    [y+.048,.046,.019,-.02,x]
  ])
  if(!b.near)return
  b.oval(skin,j,x-.017,y+.077,-.022,.017,.047,.016,7,4)
  for(let i=0;i<4;i++){
    const h=y+.098-.006*i,u=x+(i-1.5)*.021
    b.loft(skin,j,6,[
      [y+.021,.011,.014,.008,u,.77],[y+.036,.013,.016,.039,u+.004],
      [h-.014,.012,.013,.057,u+.001],[h,.009,.009,.043,u-.012]
    ])
  }
}

function held(b,d,s){
  const hand=shoulder(s)+2, x=s*d.shoulder, y=wristY
  b.loft(skin,hand,b.near?8:5,[
    [y-.032,.022,.055,.039,x,.72],[y-.012,.027,.072,.047,x],
    [y+.021,.026,.075,.048,x],[y+.046,.015,.046,.061,x]
  ])
  const drink=d.prop==='coffee'
  const u=x-.049*s
  if(drink){
    // Round heel of the palm stays inside the cuff even at full tilt.
    if(b.near)b.oval(skin,hand,x,y,.007,.031,.036,.034,7,3)
    b.loft(ecru,hand,b.near?12:7,[
      [y-.048,.036,.036,.092,u,.69],[y+.088,.049,.049,.092,u]
    ],{top:false})
    b.loft(ink,hand,b.near?12:7,[
      [y+.082,.052,.052,.092,u],[y+.096,.053,.053,.092,u],[y+.104,.046,.046,.092,u]
    ],{bottom:false})
    if(b.near) {
      b.loft(trim,hand,12,[
        [y-.016,.042,.042,.092,u,.83],[y+.055,.048,.048,.092,u]
      ],{top:false,bottom:false})
      b.patch(lining,hand,[[u,y+.005,.139],[u+.019,y+.019,.135],[u,y+.038,.141],[u-.019,y+.018,.135]])
    }
  }
  if(!b.near)return
  b.oval(skin,hand,u+s*.022,y+.023,.037,.017,.029,.038,6,3)
  const z=drink?.135:d.prop==='paper'?.097:.084
  for(let i=0;i<4;i++){
    const q=i-1.5
    b.oval(skin,hand,x-s*(.017-.002*q*q),y-.013+.016*i,z-(drink?.014:.008),
      .034-.001*q*q,.01,.016,7,4,{shape(p,j,a,c){p.y+=.005*a*s;p.z-=s*a*.014}})
  }
  if(d.prop==='ticket'){
    for(const s of [1,-1]){
      const x0=u+s*.008
      const z0=.093+s*.003
      const sheet=(color,a,v,w,h,z)=>{
        const point=(m,n)=>[x0+m+n*.147*s,y+n,z+n*.18]
        b.patch(color,hand,[point(a,v),point(a+w,v),point(a+w,v+h),point(a,v+h)])
      }
      sheet(s>0?0xeb7e55:ecru,-.041,-.037,.082,.18,z0)
      sheet(trim,-.041,.119,.082,.022,z0+.001)
      for(let j=0;j<3;j++)sheet(ink,-.033,.066+j*.012,.061-j*.008,.005,z0+.001)
      sheet(ink,-.031,-.026,.067,.004,z0+.001)
    }
  }
  if(d.prop==='phone'){
    b.loft(ink,hand,8,[
      [y-.037,.043,.012,.058,u],[y+.121,.044,.012,.109,u]
    ],{kind:4})
    const c=u-.035,r=u+.035
    b.patch(0xefffff,hand,[[r,y-.021,.048],[c,y-.021,.048],[c,y+.108,.089],[r,y+.108,.089]],'phone',1,8,1.18)
    b.patch(trim,hand,[[c,y-.03,.075],[r,y-.03,.075],[r,y+.116,.125],[c,y+.116,.125]])
    b.oval(ink,hand,u-.021,y+.086,.119,.008,.008,.009,6,3)
  }
}

function bouquet(b,x,y) {
  // Folded brown paper, leaf edges and a loose bunch of dahlias.
  b.loft(0xdeac70,luggage,b.near?9:5,[
    [y-.037,.043,.048,.061,x+.025,.73],[y+.127,.047,.056,.121,x+.063],
    [y+.217,.094,.096,.166,x+.091,1.18]
  ],{bottom:false,top:false,shape(p,i,s,c,a){if(i===2)p.y+=.018*Math.sin(4*a)+.021*c}})
  for(let j=0;j<6;j++){
    const u=4.61*j,s=Math.sin(u),c=Math.cos(u)
    const w=x+.102+s*.066,h=y+.258+.034*Math.sin(j*7.16),d=.216+c*.059
    const color=[0xf88e51,0xd13c49,0xf4bc39,0xec436d,0xf24735,0xffe7bb][j]
    if(!b.near){
      b.patch(color,luggage,[[w-.037,h-.049,d-.046],[w+.023,h-.027,d-.028],
        [w+.038,h+.029,d+.024],[w-.039,h+.043,d]])
      continue
    }
    b.ribbon(0x415543,luggage,[[x+.054,y+.098,.103],[w,h,d]],[.005,0,.002])
    b.patch(j%2?0x6e8c47:0x335e4a,luggage,[[w-.037*s,h-.085,d-.051*c],
      [w-.013*c,h-.032,d+.023*s],[w+.063*s,h+.042,d+.061*c],
      [w+.024*c,h,d-.021*s]])
    const edge=(a,r,z)=>[w+Math.cos(a)*r,h+Math.sin(a)*r*.713+z,d+Math.sin(a)*r*.695-z]
    for(let i=0;i<7;i++){
      const a=i*.898, r=.043+.009*Math.sin(4.72*i+u)
      b.patch(color,luggage,[[w,h-.01,d],edge(a-.646,.021,.003),edge(a,r,.017),edge(a+.62,.024,.004)])
    }
    b.oval(0xffce67,luggage,w,h+.01,d-.002,.015,.013,.016,5,3)
  }
}

function bag(b,d,casework) {
  const x=d.shoulder+.052, y=wristY-.107
  const w=casework?.072:.091, w1=casework?.232:.177
  const top=casework?y-.06:y-.175, base=casework?top-.31:top-.36
  const color=casework?leather:ecru
  function profile(p,i,s,c){
    p.x=x+Math.sign(s)*w*Math.abs(s)**.38
    p.z=Math.sign(c)*w1*Math.abs(c)**.38
    if(!casework)p.y+=.014*s-.012*c
  }
  b.loft(color,luggage,b.near?12:8,[
    [base,w,w1,0,x,.76],[top,w,w1,0,x]
  ],{shape:profile,top:casework})
  for(const s of [-1,1]){
    const handle=casework?.073:.096
    const xx=x+s*w*.972
    b.ribbon(leather,luggage,[
      [xx,top,handle],[x+s*.01,y,.028],[x+s*.01,y,-.028],[xx,top,-handle]
    ],[.002,0,.011])
  }
  if(d.flowers)bouquet(b,x,top)
  if(!b.near)return
  if(casework){
    for(const s of [-1,1]){
      const u=x+w*s
      b.patch(boots,luggage,[[u,top-.131,-.183],[u,top-.131,.19],[u,top-.023,.19],[u,top-.023,-.183]],null,.82)
      for(const i of [-1,1]){
        const z=i*.112
        b.patch(brass,luggage,[[u+.006*s,top-.15,z-.017],[u+.006*s,top-.15,z+.017],
          [u+.006*s,top-.093,z+.017],[u+.006*s,top-.093,z-.017]],null,1,5)
      }
    }
  }else {
    for(const s of [-1,1]) {
      const u=x+s*(w+.004)
      b.patch(0xffffff,luggage,[[u,base+.068,.124],[u,base+.068,-.11],[u,top-.037,-.11],[u,top-.037,.124]],'canvas')
    }
    if(d.flowers)return
    // A folded edition and the corner of a record sleeve.
    b.loft(leather,luggage,8,[
      [top-.119,.053,.111,.037,x],[top+.054,.056,.092,.041,x]
    ],{tile:'paper'})
    b.patch(trim,luggage,[[x-.059,top-.109,.148],[x-.056,top-.131,-.121],
      [x-.069,top+.097,-.152],[x-.057,top+.078,.093]])
  }
}

function purse(b,d) {
  const x=d.shoulder+.052,y=wristY-.17
  b.loft(leather,luggage,b.near?12:6,[
    [y-.112,.054,.113,0,x,.61],[y-.102,.063,.14,0,x],
    [y+.025,.046,.124,0,x],[y+.033,.037,.117,0,x]
  ],{shape(p,i,s,c){p.y+=.007*c}})
  for(const s of [-1,1]){
    b.ribbon(brass,luggage,[[x,y+.032,.072*s],[x,y+.075,.028*s],[x,y+.076,0]],[.005,0,.003],5)
    if(!b.near)continue
    const side=(z,h)=>[x+(.056-h*.128)*s,y+h,z]
    b.patch(trim,luggage,[side(-.114,.021),side(0,-.062),side(.116,.024)])
    b.patch(brass,luggage,[side(-.018,-.041),side(.014,-.041),side(.014,-.021),side(-.018,-.021)],null,1,5)
  }
}

function newspaper(b) {
  const y=wristY
  for(const s of [-1,1]){
    const a=[0,y-.079,.094],c=[s*.193,y-.069,.067],d=[s*.201,y+.228,.199],e=[0,y+.256,.237]
    b.patch(0xffffff,luggage,[a,c,d,e],['paper',.5,s>0?1:0],.95,11)
    if(!b.near)continue
    b.patch(ecru,luggage,[[0,a[1]+.018,.092],[s*.187,c[1]+.003,.063],
      [s*.184,d[1]+.009,.183],[0,e[1]+.004,.219]],'paper',.92,11)
    b.patch(ink,luggage,[d,[s*.147,d[1]+.009,d[2]+.01],[s*.192,d[1]-.039,.186]],null,.91,11)
  }
}

function rucksack(b,d) {
  const z=-.135*d.depth-.104
  b.loft(leather,chest,b.near?12:6,[
    [.997,.111,.061,z,0,.67],[1.037,.153,.089,z,0,.88],
    [1.297,.159,.111,z],[1.393,.139,.079,z+.007,0,1.18],[1.43,.08,.044,z+.023]
  ],{shape(p,i,s,c){
    p.z+=i>2?.026:0
    p.x+=s*.014*c*c
  }})
  if(!b.near)return
  b.ribbon(boots,chest,[[-.041,1.421,z],[-.026,1.465,z+.008],[.024,1.465,z+.014],[.043,1.421,z]],[.009,.003,.001])
  for(const s of [-1,1]){
    b.ribbon(boots,chest,[[s*.11,1.027,z-.067],[s*.137,1.082,z-.073],
      [s*.141,1.269,z-.077],[s*.117,1.367,z-.039]],[.006,0,.003])
    const strap=[[s*.141,1.104,-.231],[s*(.19*d.girth+.027),1.171,-.057],
      [s*(.18*d.girth+.014),1.204,.08],[s*(.155*d.girth+.011),1.272,.131*d.depth],
      [s*.129,1.338,.169*d.depth],[s*.128,1.389,.158*d.depth],
      [s*.116,1.439,.133*d.depth],[s*.113,1.46,.056],[s*.114,1.464,-.05],
      [s*.128,1.422,-.142*d.depth],[s*.084,1.382,z+.028]]
    b.ribbon(leather,torso,strap,[.023,0,0])
    for(const dir of [-1,1]){
      const seam=strap.slice(3,8).map(([x,y,z])=>[x+.019*dir,y+.002,z+.002])
      b.ribbon(boots,torso,seam,[.00145,0,0])
    }
    b.patch(brass,chest,[[s*.119,1.328,.168*d.depth],[s*.161,1.328,.168*d.depth],[s*.149,1.35,.174*d.depth],[s*.108,1.35,.174*d.depth]],null,1,4)
  }
  b.loft(trim,chest,10,[
    [1.038,.111,.039,z-.069,0,.77],[1.068,.133,.053,z-.082],[1.222,.108,.055,z-.088]
  ],{tile:'denim',shape(p,i,s,c){p.z-=c*.02}})
  b.ribbon(ink,chest,[[-.096,1.22,z-.117],[0,1.234,z-.135],[.103,1.218,z-.117]],[0,.007,0])
  b.patch(brass,chest,[[.082,1.214,z-.127],[.096,1.215,z-.123],[.093,1.177,z-.132],[.081,1.179,z-.136]],null,1,4)
  // The embroidered sundown badge wraps over the top seam.
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const point=(u,v)=>[(1-u)*.073,[1.253,1.297,1.351][v],
      z-[.112,.116,.078][v]+.011*Math.abs(1-u)]
    b.patch(0xffffff,chest,[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],
      ['pack',i*.5,.5+i*.5,j*.45,.45+.55*j])
  }
  b.patch(ecru,chest,[[.049,1.117,z-.132],[-.049,1.11,z-.132],[-.045,1.143,z-.132],[.047,1.148,z-.132]])
  b.patch(ink,chest,[[.019,1.131,z-.134],[-.039,1.124,z-.134],[-.021,1.138,z-.134]])
  b.oval(brass,chest,-.071,1.201,z-.124,.014,.014,.012,7,3,{kind:5})
  b.ribbon(boots,chest,[[.088,1.356,z-.074],[.024,1.401,z-.045],
    [-.067,1.388,z-.044],[-.091,1.37,z-.059]],[0,.008,.003])
}

export function carry(b,d){
  const load=d.prop, hanging=load==='tote'||load==='case'||load==='clutch'
  const grip=load==='coffee'?(d.cupSide??1):load==='phone'||load==='ticket'?1:0
  for(const s of [-1,1]){
    if(load==='guitar'&&s>0)frettingHand(b,d)
    else if(load==='pack'&&s===(d.hip>.09?1:-1))strapGrip(b,d,s)
    else if(load==='paper'||s===grip)held(b,d,s)
    else relaxedHand(b,d,s,s===1&&hanging)
  }
  if(load==='clutch')purse(b,d)
  else if(hanging)bag(b,d,load==='case')
  if(load==='guitar')guitar(b)
  if(load==='pack')rucksack(b,d)
  if(load==='paper')newspaper(b)
}
