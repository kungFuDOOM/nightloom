import {ground,sides,pi,iron,stone,zinc,lamp,ink,brass,gilt,filament,warning,roof,
  face,pier,cap,course,cornice,label} from './stone.js'

const wine=stone(0x67394a), clay=stone(0xa65542), terra=stone(0xc27954)
const lead=iron(0x39354d), copper=zinc(0xc58974), rust=iron(0x82403b)
const fire=lamp(0xff794a,1.58), flash=lamp(0xffce9a,.9)
const pitch=4.013, base=ground+8.86, top=base+56*pitch
const rectangle=(x,w,d)=>[[x-w/2,d/2],[x+w/2,d/2],[x+w/2,-d/2],[x-w/2,-d/2]]

function edition(b,x,y,z,k) {
  face(b,x,y,z,.48,.704,0xeddebf)
  label(b,'ASH TIMES',x,y+.61,z+.006,.411,.054,ink)
  face(b,x,y+.572,z+.008,.426,.025,ink)
  const col=k===1?0x4d7880:wine
  face(b,x-.062,y+.307,z+.008,.297,.241,col)
  const widths=[.102,.224,.138,.087,.163,.128,.149]
  for(let i=0;i<7;i++) {
    const u=x-.185+i*.04,h=widths[(i+k)%7]
    face(b,u,y+.31,z+.014,.041,h,0x392e47)
    face(b,u+.014,y+.316,z+.021,.012,h*.772,0xc49c76)
  }
  for(let i=0;i<10;i++) {
    face(b,x+.161,y+.312+i*.024,z+.011,.101,.011,lead)
    for(let j=-1;j<=1;j++)face(b,x+j*.149,y+.041+i*.024,z+.011,.125,.011,lead)
  }
}

function lobby(s,main) {
  const {b,part,tiles,art,detail}=s
  const y=ground+.025
  const width=main?3.66:3.143
  face(b,0,y,.077,width,3.672,lead)
  for(const a of sides) {
    const x=a*(width/2-.245)
    pier(b,x,y,y+3.024,.319,.329,lead,wine)
    for(let k=-1;k<=1;k++)face(b,x+k*.088,y+.171,.358,.037,2.527,copper)
    if(main) {
      face(art,a*.718,y+.017,.138,1.416,2.838,lamp(0xdcadb1,.64),tiles.doors[a>0?0:2])
      face(art,a*.718,y+2.405,.169,1.198,.331,brass,tiles.bands[5])
    }
    else face(art,a*.972,y+.162,.123,.489,2.643,0x908194,tiles.sashes[3])
  }
  if(!main)face(art,0,y,.125,1.527,2.855,0xbda192,tiles.doors[7])
  const h=y+2.938
  const span=main?7.201:4.082, z=main?1.309:.992
  b.box(0,h+.078,z*.5,span,.156,z,lead)
  b.box(0,h+.41,z*.47,span-.314,.545,z*.936,rust)
  b.box(0,h+.69,z*.5,span-.105,.089,z,lead)
  part(0,h+.344,z*.5,span,.71,z)
  for(const a of sides) {
    const x=a*(span/2-.649)
    for(let j=-1;j<=1;j++)pier(b,x,h+.371+.118*j,h+.438+.118*j,
      1.35+j*.173,z+.059,copper,lead,z-.151,true)
  }
  if(main)label(b,'ASH TIMES',0,h+.232,z-.039,4.111,.36,filament)
  else face(art,0,h+.222,z-.039,1.624,.362,brass,tiles.bands[7])
  detail(g=>{
    for(const a of sides) {
      const x=a*(span/2-.506)
      g.beam([x,h+.703,z-.119],[x,h+1.57,.071],.038,.053,lead)
      if(main)for(const k of sides)g.box(a*.718+k*.167,y+1.193,.17,.036,.464,.062,brass)
    }
    for(let j=-5;j<=5;j++)g.box(j*span*.087,h-.023,z*.703,.123,.047,.141,filament)
    for(let j=-1;j<=1;j++) {
      const x=j*.49
      face(g,x,h+.07,z+.028,.304,.044,brass)
      face(g,x,h+.676,z+.028,.304,.044,gilt)
    }
    g.box(0,y+.014,.226,width,.052,.434,lead)
  })
}

function copies(s,x,k) {
  const {b,tiles,art,detail,part}=s
  const y=ground+.297, p=k?rust:copper
  b.box(x,ground+.168,.496,.376,.326,.392,ink)
  b.box(x,y+.371,.49,.592,.748,.66,p)
  part(x,ground+.53,.493,.592,1.072,.656,{grip:false})
  face(b,x,y+.091,.844,.478,.529,lead)
  face(art,x,y+.145,.876,.387,.426,0xf8dfc5,tiles.cards[3])
  detail(g=>{
    g.box(x,y+.704,.518,.625,.08,.775,p)
    face(g,x,y+.036,.873,.313,.032,brass)
    face(g,x,y+.66,.917,.432,.04,gilt)
    for(let j=-2;j<=2;j++)face(g,x+j*.071,y+.196,.89,.053,.307,0xd7beaa)
    face(g,x,y+.504,.902,.344,.027,lead)
  })
}

// The press plant still has its delivery doors in the alley and a glass
// display case for the first edition on each side of the central entry.
function hall(s,front,door,seed,n) {
  const {b,w,art,tiles,wash,window,detail}=s
  const main=door&&front&&n===3
  wash(ground,base,clay,2)
  const step=w/n
  for(let k=0;k<n;k++) {
    const x=step*(k-(n-1)/2)
    const entry=door&&Math.abs(x)<step*.51
    if(entry)lobby(s,main)
    else if(front) {
      const shop=main?k===0?3:12:[12,10,7,10,4][(k+(seed%3))%5]
      face(art,x,ground+.536,.068,step-.665,2.754,lamp(0xffe2cd,.87),tiles.glass[shop])
      face(art,x,ground+3.34,.068,step-.665,.419,brass,tiles.bands[5])
      pier(b,x,ground+.28,ground+.55,step-.456,.269,terra,wine,0,true)
      detail(g=>{
        for(const j of sides) {
          pier(g,x+j*step*.197,ground+.54,ground+3.31,.094,.164,brass,lead,.066)
          const u=x+j*step*.247
          face(g,u,ground+1.071,.126,.027,.72,brass)
        }
      })
    } else {
      face(art,x,ground+.103,.087,step-.62,3.236,0xf2c8bd,tiles.grilles[4+k%4])
      face(art,x,ground+3.357,.116,step-.623,.478,0xe0c4b4,tiles.bands[7])
    }
    window(x,ground+4.18,.113,step-.733,3.813,'steel',k%3?'soft':'bright',seed+k)
    if(k) {
      pier(b,x-step/2,ground,base,.589,.357,terra,wine)
      face(b,x-step/2,ground+.283,.378,.212,7.962,lead)
    }
  }
  if(main) {
    for(let j=0;j<2;j++)copies(s,-w*.382+j*.757,j)
    detail(g=>{
      const x=w/3
      pier(g,x,ground+1.064,ground+2.143,2.911,.23,ink,copper,.067,true)
      face(g,x,ground+1.119,.249,2.832,.861,rust)
      g.box(x,ground+2.063,.274,2.86,.065,.152,flash)
      for(let j=0;j<3;j++) {
        const u=x+.746*(j-1)
        edition(g,u,ground+1.212,.278,j)
      }
    })
  }
}

function wing(s,n,rows,seed,outer) {
  const {b,w,panel,detail}=s
  const high=base+rows*pitch, step=w/n
  panel(0,0,w,base,high,n,rows,2,[1.01,.91,.87],seed)
  for(let j=0;j<=n;j++) {
    const edge=j===0||j===n
    const x=edge?(j?1:-1)*(w/2-.265):step*(j-n/2)
    const reach=edge?.287:.211
    pier(b,x,base,high,edge?.53:.443,reach,edge?terra:clay,wine)
    if(edge||!(j%2)) {
      pier(b,x,base+.4,high-.3,.163,reach+.123,terra,wine,reach-.036,true)
      face(b,x,high-6.374,reach+.155,.071,5.714,flash)
    }
  }
  for(const k of [6,19,31,rows-2]) {
    const y=base+k*pitch
    if(k>=rows)continue
    pier(b,0,y-.764,y+.102,w,.457,wine,lead,0,true)
    face(b,0,y-.623,.47,w,.378,terra)
    if(outer) {
      face(b,0,y-.093,.485,w,.053,copper)
      detail(g=>{
        for(let j=0;j<n;j++) {
          const x=(j+.5-n*.5)*step
          for(const a of sides) face(g,x+a*.461,y-.587,.501,.123,.284,brass)
        }
      })
    }
  }
  // The stair windows in the end bays tip out by a few degrees. Keep the
  // long runs intact on the other side of each offset fire stair.
  if(outer)for(const [floor,j] of [[7,3],[11,0],[12,0],[15,4],[24,4],[29,1],[33,1],[36,3]]) {
    const x=step*(j-(n-1)/2),y=base+pitch*floor
    const u=x-.728,v=x+.728
    b.quad([u,y+1.484,.286],[v,y+1.484,.286],[v,y+2.201,.041],[u,y+2.201,.041],iron(0x5c6078))
    b.quad([u,y+1.484,.041],[v,y+1.484,.041],[v,y+1.484,.286],[u,y+1.484,.286],ink)
    face(b,x,y+1.431,.298,1.493,.083,copper)
    detail(g=>{
      g.tri([u,y+1.484,.041],[u,y+1.484,.286],[u,y+2.201,.041],ink)
      g.tri([v,y+1.484,.286],[v,y+1.484,.041],[v,y+2.201,.041],ink)
      g.quad([u,y+1.608,.259],[x,y+1.671,.243],[x,y+1.721,.222],[u,y+1.947,.142],zinc(0xc09892))
    })
  }
}

// Type cases in the old newsroom gave the copper balcony its spacing.
function gallery(s,y,span) {
  const {b,part,detail}=s
  b.box(0,y-.164,.741,span,.316,1.437,lead)
  part(0,y-.164,.741,span,.316,1.437)
  part(0,y+.49,1.384,span,.981,.157,{grip:false,tag:'parapet'})
  for(const v of [.337,.982])b.box(0,y+v,1.383,span+.074,.103,.112,copper)
  for(let j=-3;j<=3;j++)b.box(j*(span-.051)/6,y+.508,1.377,.082,1.021,.084,ink)
  for(const a of sides) {
    b.box(a*(span/2-.053),y+.48,.79,.094,.977,1.25,lead)
    b.beam([a*(span/2-.051),y-.216,1.324],[a*(span/2-.051),y-1.633,.141],.178,.136,terra)
  }
  detail(g=>{
    for(let j=-3;j<3;j++) {
      const x=j*(span-.051)/6,end=(j+1)*(span-.051)/6
      g.beam([x,y+.38,1.364],[end,y+.928,1.364],.037,.043,brass)
    }
    const x=span*.242
    g.box(x,y+.481,1.169,1.54,.38,.51,lead)
    for(let j=-4;j<=4;j++)face(g,x+j*.164,y+.317,1.441,.095,.341,rust)
    for(const u of sides)g.box(x+u*.643,y+.738,1.146,.091,.252,.466,brass)
  })
}

function newsroom(s,seed) {
  const {b,w,panel,detail}=s
  const flank=w*.173, center=w-2*flank, fine=[.826,.882,.973]
  for(const a of sides) {
    const x=a*(w-flank)/2
    panel(x,0,flank,base,top,1,56,3,fine,seed+a*13)
    const u=a*(w/2-.432)
    pier(b,u,base,top,.87,.217,clay,wine)
    pier(b,u,base+.191,top-.17,.269,.301,terra,wine,.211,true)
    const v=a*center/2
    pier(b,v,base,top,.592,.271,terra,wine)
    face(b,v,base+.45,.302,.111,top-base-.746,copper)
  }
  const band=base+6*pitch
  panel(0,0,center,base,band,3,6,3,fine,seed)
  panel(0,0,center,band,top-3*pitch,3,47,3,fine,seed+90)
  panel(0,0,center,top-3*pitch,top,3,3,0,[.881,.732,.84],seed)
  for(const a of sides) {
    const x=a*center/6
    pier(b,x,base,top,.291,.253,copper,lead)
    face(b,x,top-22.191,.299,.109,21.82,fire)
  }
  const fascia=top-3*pitch
  for(const [y,h] of [[band,.83],[base+19*pitch,.688],[base+31*pitch,.581],[fascia,2.524]]) {
    pier(b,0,y-h,y,w+.064,.622,lead,wine,0,true)
    face(b,0,y-h+.065,.647,w+.065,.109,copper)
    face(b,0,y-.078,.647,w+.065,.077,brass)
  }
  label(b,'ASH TIMES',0,fascia-1.897,.689,w*.846,1.284,filament)
  gallery(s,base+31*pitch,center+.916)
  gallery(s,base+6*pitch,center-.534)
  for(const a of sides) {
    const x=a*(w*.5-.469)
    for(const k of [6,19,31,53]) {
      const y=base+k*pitch
      for(const j of [-1,0,1]) {
        const u=x+j*.281
        const h=j===0?3.826:2.651
        b.quad([u-.121,y,.439],[u+.121,y,.439],[u+.068,y+h,.322],[u-.068,y+h,.322],j?copper:brass)
        b.tri([u+.119,y-.911,.467],[u-.118,y-.911,.467],[u,y-h*.817-.761,.319],wine)
      }
    }
  }
  detail(g=>{
    for(let j=1;j<56;j++) {
      const y=base+j*pitch-.747
      face(g,0,y,.176,center,.065,lead)
      face(g,0,y+.373,.176,center,.042,brass)
    }
  })
}

// Exposed corners on the press tower are capped by a raking copper
// shoulder. The upper machine room has louvers under the same flashing.
function shoulder(q,x,w,d,high,a) {
  const {b,solid}=q
  const plan=rectangle(x,w,d), inside=rectangle(x-a*(w-1.51)/2,1.51,d-4.78)
  cornice(b,plan,high,[[-.925,0],[-.782,.482,wine],[-.181,.482,terra],
    [0,.577,brass],[.156,0,lead]])
  cap(b,plan,high,roof,x)
  const baseRoof=rectangle(x-a*.459,w-.918,d-2.426)
  const rise=9.128
  course(b,baseRoof,high,inside,high+rise,[rust,lead,rust,lead])
  cap(b,inside,high+rise,copper,x-a*(w-1.51)/2)
  for(let j=0;j<4;j++) {
    const f=(j+.5)/4, span=(w-.918)*(1-f)+1.51*f
    solid(x-a*(w-span)*.5,high+rise*f,0,span,rise/4,d-2.426-f*2.354)
  }
  for(let j=-3;j<=3;j++) {
    const u=j*(d-2.426)/6, v=j*(d-4.78)/6
    b.beam([x+a*(w/2-.918),high+.158,u],[x-a*(w/2-1.51),high+rise+.11,v],.161,.171,j%3?copper:brass)
  }
  q.wall(x+a*(w/2-.918),0,a*pi/2,d-2.426,({b,detail,part})=>{
    for(const j of sides) {
      const u=j*(d-2.426)/4
      const y=high+3.128
      b.box(u,y,-1.818,3.862,3.69,2.114,lead)
      part(u,y,-1.818,3.862,3.69,2.114)
      b.box(u,y+1.852,-1.782,4.104,.186,2.312,terra)
      face(b,u,y-1.398,-.731,3.44,2.79,ink)
      for(let k=0;k<10;k++)face(b,u,y-1.19+k*.26,-.692,3.414,.105,copper)
      for(const s of sides)face(b,u+s*1.603,y-1.276,-.658,.082,2.624,terra)
      detail(g=>{
        g.box(u,y-1.198,-.686,3.631,.092,.177,brass)
        g.box(u,y+.117,-.649,.084,2.72,.129,lead)
      })
    }
  })
}

function mast(q,w,d) {
  const {b,block,around}=q
  const start=rectangle(0,w,d)
  const crown=rectangle(0,w-1.67,d-.812)
  const end=rectangle(0,6.77,7.41)
  cornice(b,start,top,[[-.781,0],[-.64,.572,lead],[-.319,.572,terra],[-.191,.68,fire],
    [0,.68,copper],[.047,0,brass]])
  cap(b,start,top,roof)
  course(b,crown,top,end,top+8.783,[lead,clay])
  // Each run starts at the eave and ends at the hip. Keep the strips
  // parallel to the climb so a foot never meets a vertical step.
  const run=(d-.812-7.41)/2, hip=(w-1.67-6.77)/2, rise=8.783
  const strips=Math.ceil(hip/.23)
  block(6.77,7.41,top,top+rise)
  for(const a of sides) {
    for(let j=0;j<strips;j++) {
      const f=j/strips, g=(j+1)/strips
      // Move the shared seam slightly uphill so the steeper return
      // cannot catch a toe before the centre of the foot reaches it.
      const seam=Math.max(0,run*f-.18), depth=run-seam
      q.solid(0,top,a*(3.705+seam+depth/2),
        6.77+2*hip*g,rise*depth/run,depth,0,{slope:-a*rise/run})
      q.solid(a*(3.385+(1+f)*hip/2),top,0,
        7.41+2*seam,rise*(1-f),hip*(1-f),pi/2,{slope:-a*rise/hip})
    }
  }
  for(const a of sides) {
    for(let j=-2;j<=2;j++) {
      b.beam([a*(w-1.67)/2,top+.11,j*(d-.812)/4],[a*3.385,top+8.9,j*1.85],.174,.218,copper)
      b.beam([j*(w-1.67)/4,top+.11,a*(d-.812)/2],[j*1.683,top+8.9,a*3.705],.195,.162,j===0?fire:brass)
    }
  }
  const t=top+8.783
  around(end,({b,w,window,detail},i)=>{
    face(b,0,t,0,w,6.503,lead)
    for(let j=-1;j<=1;j++) {
      const x=j*w/3
      window(x,t+.38,.111,w/3-.53,5.944,'steel',j?'soft':'bright',951+i*7+j)
      pier(b,x-w/6+.111,t,t+6.503,.243,.24,terra,wine)
      pier(b,x,t+.213,t+.391,w/3-.134,.221,copper,lead,0,true)
    }
    for(const h of [1.092,3.179])pier(b,0,t+h,t+h+.127,w,.272,copper,lead,0,true)
    detail(g=>{
      for(let j=-2;j<=2;j++)face(g,j*.417,t+.567,.151,.211,.336,brass)
      for(let j=-1;j<=1;j++) {
        const x=j*w/3
        g.box(x,t+5.471,.273,.937,.17,.292,lead)
        g.box(x,t+5.434,.422,.829,.092,.055,filament)
      }
    })
  })
  cornice(b,end,t+6.503,[[-.419,0],[-.413,.492,wine],[-.163,.492,terra],[0,.511,fire],[.022,0,copper]])
  cap(b,end,t+6.503,roof)
  block(6.77,7.41,t,t+6.503)
  const y0=t+6.503, dy=(247-y0)/6
  const rig=rectangle(0,4.144,4.144)
  cornice(b,rig,y0+dy*2,[[-.206,-.557],[-.212,.179,lead],[-.121,.179,rust],
    [-.066,.179,fire],[0,.179,lead],[0,-.616,copper]])
  for(let i=0;i<4;i++) {
    b.push(0,0,0,i*pi/2)
    b.beam([-2.617,y0,2.617],[-.347,247,.347],.214,.184,copper)
    for(let j=0;j<6;j++) {
      const y=y0+j*dy, a=2.617-2.27*j/6, c=2.617-2.27*(j+1)/6
      const u=j%2?-1:1
      b.beam([-a*u,y,a],[c*u,y+dy,c],.082,.076,lead)
      b.beam([-a,y,a],[a,y,a],.076,.077,rust)
    }
    b.rod([-3.264,y0+.031,3.24],[-.417,246.92,.412],.024,brass,4,.019,false)
    b.box(-2.617,y0+.103,2.617,.547,.21,.574,lead)
    b.box(-2.617,y0+.238,2.617,.412,.083,.431,copper)
    b.box(-2.923,y0+.311,2.931,.196,.245,.195,warning)
    b.pop()
  }
  q.kit.detail(g=>{
    const u=.46
    for(const j of sides)g.box(j*u,y0+7.64,-.66,.062,15.28,.071,copper)
    for(let i=0;i<43;i++)g.box(0,y0+.31+i*.341,-.652,.937,.041,.063,lead)
  })
  // The four inclined mast legs are solid but the spaces between them
  // are open. Leave room to land on the platform under the cross-braces.
  for(let j=0;j<6;j++) {
    const a=2.617-2.27*(j+.5)/6
    for(const u of sides)for(const v of sides)
      q.solid(a*u,y0+(j+.5)*dy,a*v,.246,dy,.246)
  }
  b.rod([0,y0,0],[0,254.822,0],.244,brass,8,.08)
  for(const y of [236,243.7,247,251.24])b.rod([0,y,0],[0,y+.27,0],y===247?.673:.312,fire,8)
  b.sphere(0,254.79,0,.193,.21,.193,warning,6,4)
  block(.309,.309,y0,255)
}

export function times(q) {
  const {b,r,kit,wall,solid}=q
  const {w,d,seed}=r, c=13.058, side=(w-c)/2, depth=d-3.744
  const body=rectangle(0,c,d)
  q.block(c,d,ground,top)
  for(const a of sides) {
    const angle=a>0?0:pi
    wall(0,a*d/2,angle,c,s=>{
      hall(s,a>0,a>0,seed+23*a,3)
      newsroom(s,seed+64*a)
    })
    const x=a*(w+c)/4, rows=a<0?46:41, high=base+pitch*rows
    solid(x,(high+ground)/2,0,side,high-ground,depth)
    wall(a*w/2,0,a*pi/2,depth,s=>{
      hall(s,a<0,a<0,seed+79*a,5)
      wing(s,5,rows,seed+114*a,true)
    })
    for(const j of sides) {
      wall(x,j*depth/2,j>0?0:pi,side,s=>{
        hall(s,j>0,false,seed+j*27,2)
        wing(s,2,rows,seed+a*44+j*181,false)
      })
      wall(a*c/2,j*(depth+d)/4,a*pi/2,(d-depth)/2,s=>{
        s.wash(ground,base,wine,3)
        s.panel(0,0,s.w,base,high,1,rows,3,[.929,.803,.884],seed+163*a+j*93)
      })
    }
    wall(a*c/2,0,a*pi/2,d,s=>{
      s.panel(0,0,d,high,top,6,56-rows,3,[.914,.811,.834],seed+51*a)
      for(let j=-3;j<=3;j++)pier(b,j*(d-.47)/6,high,top,.441,.342,terra,wine)
    })
    // Above the final wing the two returns are covered by the full wall.
    cornice(b,rectangle(x,side,depth),base,[[-.58,0],[-.413,.413,wine],[-.141,.413,terra],[0,0,copper]])
    shoulder(q,x,side,depth,high,a)
    kit.cut()
  }
  cornice(b,body,base,[[-.884,0],[-.621,.491,wine],[-.153,.491,terra],[0,0,copper]])
  mast(q,c,d)
}
