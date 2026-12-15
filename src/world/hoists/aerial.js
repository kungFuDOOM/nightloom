import {Batch,rng} from '../batch.js'
import {beacon,bone,both,iron,metal,oxide,rig,shade,stay,tin,wire} from './steel.js'

const green=metal(0x517276), deep=metal(0x354a56), rust=metal(0xa8503e)
const red={color:0xc54c37,kind:'paint'}, brass=metal(0xcc9765)
const lip=metal(0x7e8e87), cable={color:0x202439,kind:'tar'}
const run=Math.hypot(6.3,.6), angle=Math.atan2(.6,6.3)
const deck=19, base=-2.55

function plinth(ctx,b) {
  b.push(24.3,base,-25.6,angle)
  ctx.contact(24.3,base,-25.6,2.23,2.1,.68,angle)
  b.box(0,.039,0,2.9,.093,2.86,cable)
  b.box(0,.23,0,2.78,.35,2.75,{color:0x857171,kind:'stone'})
  b.box(0,.404,0,2.84,.066,2.81,{color:0xb7927c,kind:'stone'})
  b.box(0,.461,0,2.68,.048,2.66,iron)
  const random=rng(8782)
  for (let i=0;i<4;i++) {
    b.push(0,0,0,i*Math.PI/2)
    const face=i%2 ? 1.39 : 1.375
    for (let j=0;j<19;j++) {
      const x=(random()-.5)*2.64
      const y=random()*.19+.12
      b.tri([x,y,face+.012],[x+.008+random()*.06,.36,face+.012],[x-.025,.38,face+.012],
        j%3 ? 0x695660 : 0xa3725a)
    }
    b.pop()
  }
  // Anchor shoes with triangular webs and a nut and washer on each stud.
  for (const a of both) for (const c of both) {
    const x=1.056*a, z=1.056*c
    b.push(x,.485,z)
    b.box(0,.052,0,.48,.109,.48,shade)
    b.box(0,.135,0,.447,.058,.432,oxide)
    b.box(0,.365,0,.224,.405,.22,deep)
    b.box(0,.568,0,.25,.08,.24,rust)
    for (const s of both) {
      b.tri([0,.134,.207*s],[0,.53,.091*s],[0,.134,.09*s],rust)
      b.tri([.207*s,.134,0],[.091*s,.53,0],[.09*s,.134,0],iron)
      for (const q of both) {
        const u=s*.159, v=q*.154
        b.rod([u,.159,v],[u,.19,v],.045,shade,8)
        b.rod([u,.186,v],[u,.231,v],.029,tin,6)
      }
    }
    b.pop()
  }
  // The wide front below the first cross member houses the old feed cabinet.
  b.push(-.18,.51,.75)
  b.box(0,.13,0,1.3,.25,.64,shade)
  b.box(0,.91,0,1.34,1.37,.61,green)
  b.box(0,1.59,.024,1.42,.074,.74,iron)
  b.box(0,1.637,.024,1.43,.031,.75,lip)
  b.box(0,.92,.32,1.26,1.26,.044,shade)
  for (const s of both) {
    b.push(.308*s,.92,.343)
    b.box(0,0,0,.59,1.2,.044,s>0?lip:green)
    for (const y of [-.45,.43]) {
      b.box(s*.293,y,.032,.055,.106,.06,iron)
      b.box(s*.249,y,.039,.064,.073,.02,tin)
    }
    for (let i=0;i<5;i++) {
      b.box(.026*s,-.5+.053*i,.032,.403,.037,.027,deep)
      b.box(.026*s,-.479+.053*i,.055,.418,.018,.049,s>0?green:lip)
    }
    for (let j=0;j<14;j++) {
      const u=(random()-.5)*.56, v=.55-random()**2*1.08
      b.tri([u,v,.03],[u+.017,v-random()*.128,.03],[u+.036*random(),v+.019,.03],
        j%2 ? 0x7d4843 : 0x886059)
    }
    b.pop()
  }
  b.box(-.082,.972,.4,.066,.19,.065,deep)
  b.box(-.097,.999,.451,.033,.163,.032,tin)
  b.box(.314,1.26,.38,.255,.18,.042,iron)
  b.box(.314,1.266,.404,.199,.104,.019,shade)
  b.box(.301,1.294,.416,.141,.018,.012,0xd3bf9f)
  b.box(.24,1.082,.374,.046,.041,.028,{color:0xfc8045,glow:1.8,kind:'light'})
  for(const u of [-.49,-.41,-.33]) b.box(u,1.133,.38,.042,.186,.033,u<-.4 ? oxide : bone)
  b.pop()
  b.line([[.46,1.51,.68],[.71,1.41,.69],[.74,1,.72],[.61,.8,.72],[.49,.77,.68],
    [.38,.78,.48],[.33,1.05,.31],[.27,2.7,.08]],.042,cable,8)
  for(const x of [.02,.15,.27]) {
    b.rod([x,1.64,.432],[x,1.64,.296],.079,iron,8)
    b.line([[x,1.64,.368],[x,1.565,.127],[x,1.266,.036],[x,1.079,.133],[x,.936,.273],
      [x,.81,.238],[x,.834,.063],[x,.973,-.057],[x,2.336,.091]],.033,x>.25?brass:cable,6)
  }
  b.pop()
}

function lattice(b,solid) {
  // Shallow folds at the shoulders, a tighter weave above the feedline.
  const levels=[-1.51,.52,2.76,4.95,7.03,9.08,11.06,12.93,14.63,16.22,17.61,18.84]
  const radius=[1.055,.965,.873,.78,.686,.612,.553,.5,.446,.395,.359,.333]
  for (let k=0;k<4;k++) {
    b.push(0,0,0,Math.PI/2*k)
    for(let i=1;i<levels.length;i++) {
      const y=levels[i-1], t=levels[i], r=radius[i-1], q=radius[i]
      const w=i<5 ? .156 : i<8 ? .127 : .108, tab=i<5 ? .178 : .124
      const color=i>=9?red:i>=7?bone:green
      b.beam([r,y-.028,r],[q,t+.028,q],w,w,color,[0,0,1])
      b.beam([r+.012,y,r+w*.49],[q+.012,t,q+w*.49],w,.021,i<7 ? lip : oxide,[0,0,1])
      b.box(0,t,q,2*q+.057,.105,.093,i>=9?rust:deep)
      if (i!==1) {
        b.beam([-r,y,r],[q,t,q],.062,.064,i>=8?oxide:deep,[0,0,1])
        b.beam([r,y,r-.036],[-q,t,q-.036],.056,.043,i%3?iron:green,[0,0,1])
      }
      for (const s of both) {
        const x=s*q, z=q+w*.58+.011
        b.quad([x-s*tab*1.4,t+.068,z],[x+s*w*.49,t+.068,z],
          [x+s*w*.49,t-tab*1.4,z],[x-s*tab*.63,t-tab*1.08,z],i>7?rust:deep)
        for (const [dx,dy] of [[0,-.13],[-.097,.005]]) {
          b.rod([x+s*dx,t+dy,z],[x+s*dx,t+dy,z+.029],.03,i%4 ? lip : brass,6)
        }
      }
    }
    b.pop()
  }
  // Coax, bolted intermediate spreaders, narrow fixed access ladder.
  for (const x of [.02,.15,.27]) {
    b.rod([x,-.22,.09],[x,19.8,.09],x<.2 ? .039 : .051,x<.2 ? cable : brass,6)
  }
  for (const s of both) b.box(s*.23,8.73,-.303,.043,20.47,.056,s<0?lip:deep)
  for(let j=0;j<65;j++) b.box(0,-1.2+j*.307,-.303,.488,.033,.044,j%7 ? iron : oxide)
  for (let j=1;j<levels.length;j++) {
    b.box(0,levels[j],0,.127,.064,radius[j]*2,deep)
    b.box(.133,levels[j],.167,.44,.083,.059,tin)
  }
  // Below the first tie the four feet stand apart. Walkers on the plinth
  // can get between them, right up to the cabinet and access ladder.
  const stop={grip:false,roof:false}
  const tie=levels[1]-.0525, shoe=base+1.093
  for(const s of both) for(const q of both) {
    solid(1.056*s,base+.567,1.056*q,.48,.164,.48,stop)
    solid(1.056*s,base+.871,1.056*q,.25,.444,.24,stop)
    const u=(radius[0]+radius[1])*.5
    solid(u*s,(tie+shoe)*.5,u*q,.197,tie-shoe,.197,stop)
  }
  solid(-.18,base+1.335,.774,1.36,1.654,.714,stop)
  solid(0,(tie+levels[0])*.5,-.303,.502,tie-levels[0],.056,stop)
  solid(.154,(tie+base+.788)*.5,.105,.341,tie-base-.788,.175,stop)
  for(const [i,j] of [[1,3],[3,6],[6,9],[9,11]]) {
    const w=radius[i]+radius[j]+.14
    const low=i===1 ? tie : levels[i]
    solid(0,(low+levels[j])*.5,0,w,levels[j]-low,w,stop)
  }
}

function spreaders(b) {
  // A pair of outriggers hold the two long stays clear of the ladder.
  for (const s of both) {
    const a=[.786,18.8,s*.837], elbow=[.562,7.063,s*1.459], foot=[1.048,-1.489,s*1.056]
    b.beam([.662,7.029,s*.643],elbow,.103,.079,deep)
    b.beam([.77,5.89,s*.741],elbow,.061,.061,rust)
    b.rod([elbow[0],6.97,elbow[2]],[elbow[0],7.168,elbow[2]],.089,oxide,6)
    stay(b,a,elbow,.016,.036)
    stay(b,elbow,foot,.014,.023)
    b.rod([1.023,-1.102,s*1.074],[1.007,-.789,s*1.09],.036,tin,6)
    b.box(1.044,-1.163,s*1.065,.196,.127,.202,lip)
  }
}

function crossarm(b,solid) {
  const tip=run+.7
  b.box(0,18.875,0,2.02,.25,1.87,deep)
  b.box(0,18.968,0,2.12,.064,1.99,lip)
  solid(0,18.875,0,2.12,.25,1.99)
  b.box(-run,18.812,0,1.4,.246,1.425,rust)
  b.box(-run,18.968,0,1.415,.064,1.45,tin)
  solid(-run,18.8,0,1.4,.4,1.45)
  b.box(-run/2,18.905,0,run,.16,.69,deep)
  solid(-run/2,18.828,0,run-1.1,.314,.82,{grip:false})
  for (const s of both) {
    const z=.323*s
    b.box(-tip/2,18.876,z,tip,.139,.106,red)
    b.box(-tip/2,18.973,z,tip,.052,.113,bone)
    const knee=u=>[u,17.44-u*.168,z]
    b.beam(knee(-run),knee(0),.11,.129,oxide)
    for (let i=0;i<6;i++) {
      const u=-run+run*i/6, v=u+run/6
      b.beam(knee(u),[u,18.795,z],.073,.076,rust)
      b.beam(knee(u),[v,18.795,z],.066,.057,i%2 ? deep : green)
      if (s>0) b.box(u,18.804,0,.094,.097,.83,iron)
      const h=knee(u)[1]
      b.box(u,h,z,.183,.147,.142,oxide)
      b.rod([u,h,.391*s],[u,h,.424*s],.047,tin,6)
      b.rod([u,18.859,.379*s],[u,18.859,.416*s],.029,iron,6)
    }
    b.box(-run,18.693,.712*s,1.4,.188,.079,red)
    for(let i=0;i<5;i++) {
      const x=-run-.655+i*.28
      b.quad([x,18.607,.757*s],[x+.119,18.607,.757*s],
        [x+.251,18.778,.757*s],[x+.13,18.778,.757*s],bone)
    }
    for(const x of [-tip+.08,-run+.62]) {
      b.box(x,18.805,.643*s,.088,.347,.116,iron)
      b.rod([x,18.987,.642*s],[x,19.052,.642*s],.047,shade,6)
    }
    // Tension rods leave a clear band along the back of the walkway.
    b.rod([-.13,21.36,s*.164],[-run+1.13,18.951,s*.468],.027,wire,6)
    b.rod([-run+1.58,19.18,s*.444],[-run+1.16,18.965,s*.459],.05,tin,6)
    b.box(-run+1.13,18.928,s*.39,.174,.186,.226,oxide)
    b.beam([.22,17.31,z],[1,18.781,.81*s],.123,.131,red)
    b.box(.855,19.409,.824*s,.068,.862,.069,red)
    b.box(-.525,19.409,.824*s,.068,.862,.069,red)
    for (const y of [19.419,19.811]) b.box(.165,y,.824*s,1.46,.046,.054,rust)
  }
  // Grated treads and thin service light just under the leading edge.
  for (let i=0;i<38;i++) b.box(-1.094-i*.119,18.99,0,.082,.019,.541,i%7 ? green : tin)
  for (let i=0;i<10;i++) b.box(-run-.535+i*.12,18.995,0,.067,.02,1.179,lip)
  for(const q of both) {
    b.box(-run,19.004,.607*q,1.28,.03,.057,oxide)
    b.box(-run+.602*q,18.977,0,.051,.088,1.161,iron)
  }
  b.box(-tip,18.695,0,.073,.298,1.468,oxide)
  b.box(-tip-.044,18.713,0,.041,.141,.825,shade)
  b.box(-tip-.073,18.703,0,.023,.071,.692,{kind:'light',color:0xffba69,glow:1.84})
  stay(b,[0,18.364,.403],[-run,18.506,.392],.026,.597,cable)
  b.box(-run,18.519,.392,.221,.301,.24,shade)
}

function crown(b,lights,solid) {
  function turn(y0,y1,r,style,r1=r) {
    b.rod([0,y0,0],[0,y1,0],r,style,12,r1)
  }
  turn(deck,19.32,.416,shade)
  turn(19.29,19.58,.379,red,.262)
  turn(19.5,21.69,.221,bone,.181)
  turn(21.61,22.64,.169,red,.126)
  turn(22.61,23.54,.107,tin)
  for (const y of [19.79,21.33,21.58,22.52]) turn(y,y+.098,y>22 ? .184 : .272,y<21.56 ? oxide : iron)
  turn(22.66,22.76,.196,shade)
  for (let j=0;j<4;j++) {
    b.push(0,0,0,j*Math.PI*.5+.78)
    b.box(.268,20.947,0,.307,.134,.178,oxide)
    b.box(.41,20.543,0,.136,1.135,.201,red)
    b.box(.498,20.611,0,.063,1,.122,bone)
    b.box(.342,20.056,0,.193,.113,.171,iron)
    b.box(.18,23.649,0,.027,.29,.026,oxide)
    for(const y of [20.232,20.942]) b.rod([.524,y,0],[.545,y,0],.037,rust,6)
    b.pop()
  }
  for (let i=0;i<3;i++) {
    b.push(0,0,0,.2+i*Math.PI*2/3)
    b.box(.457,21.95,0,.727,.061,.069,tin)
    b.box(.811,21.943,0,.047,1.18,.047,iron)
    b.box(.811,22.498,0,.062,.172,.062,red)
    b.pop()
  }
  // Counterpoise on the short side, with twin porcelain insulators.
  for (const s of both) {
    b.beam([.501,18.787,.61*s],[1.887,18.962,.314*s],.098,.125,iron)
    b.beam([.29,17.984,.325*s],[1.806,18.941,.314*s],.078,.102,rust)
    for (let i=0;i<4;i++) {
      const y=19.034+.075*i
      b.rod([1.79,y,.31*s],[1.79,y+.067,.31*s],.115,bone,8,.069)
    }
    b.rod([1.79,18.841,.31*s],[1.79,20.645,.31*s],.032,tin,6)
    stay(b,[.2,21.36,.127*s],[1.79,19.309,.31*s],.019,0,wire)
  }
  solid(0,21.359,0,.506,4.718,.506,{grip:false})
  beacon(b,lights,0,23.642,0,.166)
}

export function aerial(ctx,lights) {
  const b=new Batch()
  plinth(ctx,b)
  const solid=rig(ctx,b,24.3,-25.6,angle,'aerial')
  lights.push(24.3,0,-25.6,angle)
  solid(0,-2.308,0,2.84,.484,2.81,{grip:false})
  lattice(b,solid)
  spreaders(b)
  crossarm(b,solid)
  crown(b,lights,solid)
  lights.pop()
  b.pop()
  b.build(ctx,{name:'Relay tower'})
}
