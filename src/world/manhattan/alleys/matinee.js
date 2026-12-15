import {brass, bronze, cherry, ember, far, flat, ink, ivory, middle, oak, paint, paper,
        patch, pick, polished, post, shade, sides, slate, walnut, wire} from './materials.js'

const dial={color:0xffdeb1,glow:.72}

// A small bronze sunburst set into the paving below the cast clock.
function roseInlay(b) {
  const at=(i,r,y=.018)=>[Math.sin(i*Math.PI/8)*r,y,Math.cos(i*Math.PI/8)*r]
  const dark={kind:'stone',color:0x604c59}
  const tile={kind:'ceramic',color:0x537477}
  for (let i=0;i<16;i++) {
    b.quad(at(i,.268),at(i,.839),at(i+1,.839),at(i+1,.268),i%2?dark:tile)
    b.quad(at(i,.839),at(i,.889),at(i+1,.889),at(i+1,.839),brass)
    const end=i%2?.617:.789
    b.tri(at(i-.736,.358,.024),at(i,end,.024),at(i,.364,.024),i%2?bronze:polished)
    b.tri(at(i+.736,.358,.024),at(i,end,.024),at(i,.364,.024),i%2?brass:bronze)
  }
}

function watch(b,pass,site,random) {
  const enamel=paint(pick(random,[0x316761,0x4e5263,0x853f44]))
  const axis=2.929, wheel=(angle,r,y=.173)=>[Math.sin(angle)*r,axis+Math.cos(angle)*r,y]
  if (pass===far) {
    shade(b,0,0,.567,.41)
    b.rod([0,.015,0],[0,.146,0],.4,bronze,8,.317)
    post(b,0,0,.145,.671,.295,enamel,.185,8)
    post(b,0,0,.635,2.355,.159,enamel,.108)
    post(b,0,0,2.278,2.533,.218,brass,.356,8)
    b.rod([0,axis,-.121],[0,axis,.121],.536,enamel,16)
    b.rod([0,axis,-.139],[0,axis,.139],.494,brass,16)
    b.rod([0,axis,-.153],[0,axis,.153],.45,dial,16)
    post(b,0,0,3.403,3.709,.119,brass,.004)
    for (const s of sides) {
      b.tri([s*.381,axis-.232,.054],[s*.637,axis+.334,.054],[s*.434,axis+.119,.054],enamel)
    }
  }
  if (pass===middle) {
    roseInlay(b)
    for (let i=0;i<6;i++) {
      const t=i*Math.PI/3
      wire(b,[.154*Math.sin(t),.658,.154*Math.cos(t)],
             [.112*Math.sin(t),2.316,.112*Math.cos(t)],.012,brass)
    }
    post(b,0,0,.562,.607,.222,brass,.212,8)
    post(b,0,0,2.201,2.261,.167,brass,.17,8)
    for (const s of sides) {
      wire(b,[s*.359,axis-.213,.061],[s*.638,axis+.335,.061],.017,polished)
    }
    // Both faces read the same time from opposite approaches.
    for (const s of sides) {
      b.push(0,0,0,s===1?0:Math.PI)
      for (let i=0;i<12;i++) {
        const t=i*Math.PI/6, c=i%3?ink:bronze
        b.tri(wheel(t-.052,.408),wheel(t+.052,.408),wheel(t,i%3?.342:.295),c)
      }
      const minutes=51, hour=(5+minutes/60)*Math.PI/6
      for (const [t,r] of [[minutes*Math.PI/30,.362],[hour,.256]]) {
        b.tri(wheel(t-.48,.082,.184),wheel(t+.48,.082,.184),wheel(t,r,.184),ink)
        b.tri(wheel(t-.48,.082,.184),wheel(t+.48,.082,.184),wheel(t,-.065,.184),ink)
      }
      b.rod([0,axis,.184],[0,axis,.202],.044,cherry,6)
      b.pop()
    }
    return
  }
  if (pass!==far) {
    for (let i=0;i<60;i++) if (i%5) {
      const t=i*Math.PI/30
      b.tri(wheel(t-.014,.418),wheel(t+.014,.418),wheel(t,.391),bronze)
    }
    for (const s of sides) {
      b.rod([s*.534,axis+.184,.055],[s*.534,axis+.184,.067],.037,ember,5)
    }
  }
}

export const clock={
  width:1.897,depth:1.55,back:.654,draw:watch,
  reserve(a) {
    a.box(0,.34,0,.526,.676,.526,.263)
    a.box(0,1.47,0,.282,1.664,.282,.141)
    a.box(0,2.917,0,.93,1.073,.27)
  }
}

function score(b,s) {
  b.quad([0,.924,.096],[s*.218,.926,.067],[s*.222,1.173,.013],[0,1.162,.043],paper)
  for (let i=0;i<4;i++) {
    const y=.971+.048*i, z=.092-.011*i
    b.quad([s*.027,y,z],[s*.187,y,z-.021],[s*.187,y+.007,z-.022],[s*.027,y+.007,z-.001],slate)
    for (let k=0;k<4;k++) {
      const x=.045+.037*k,v=y+.014*Math.sin(i+k)
      const t=z-.003-k*.0045
      b.tri([s*x,v,t],[s*x,v+.025,t-.003],[s*(x-.012),v+.003,t],ink)
    }
  }
}

function rug(b) {
  const thread={kind:'cloth',color:0xbe7956}
  const pile={kind:'cloth',color:0x8e344f}
  const base={kind:'cloth',color:0x53374b}
  // A gap in each side hem where the old hand-woven carpet has worn away.
  b.quad([-1.037,.009,.93],[.984,.009,.948],[1.01,.009,-.564],[-1.017,.009,-.57],base)
  for (const s of sides) {
    flat(b,s*.918,.012,.172,.083,1.354,pile)
    flat(b,s*.848,.012,.161,.024,1.246,thread)
    flat(b,s*.839,.012,.092,.013,.822,thread)
    for (let i=0;i<7;i++) {
      const z=-.365+i*.191
      b.tri([s*.876,.015,z],[s*.945,.015,z+.048],[s*.876,.015,z+.114],thread)
    }
    const z=.191+s*.623
    flat(b,0,.012,z,1.657,.046,thread)
    flat(b,0,.012,z+s*.05,1.676,.032,pile)
    for (let i=-6;i<7;i++)
      b.tri([i*.133,.012,z+s*.135],[i*.133-.05,.012,z+s*.086],[i*.133+.061,.012,z+s*.092],pile)
  }
}

// Double-pivot brass reading lamp. Its extended lip keeps light on the score.
function musicLight(b,pass) {
  if (pass===far) {
    wire(b,[0,1.206,-.123],[0,1.449,-.122],.017,brass)
    wire(b,[0,1.444,-.122],[0,1.395,.185],.017,brass)
    b.rod([-.188,1.38,.175],[.188,1.38,.175],.063,brass,7)
    b.box(0,1.335,.189,.349,.03,.082,{color:0xffcb83,glow:1.72})
  }
  if (pass===middle) {
    b.rod([0,1.214,-.119],[0,1.235,-.119],.081,bronze,7)
    b.rod([-.036,1.449,-.122],[.036,1.449,-.122],.029,polished,6)
  }
}

function rose(b) {
  const x=-.558
  b.rod([x,1.21,-.134],[x,1.349,-.134],.058,ivory,6,.041)
  wire(b,[x,1.349,-.134],[x+.061,1.56,-.158],.009,0x427153)
  b.tri([x+.027,1.421,-.137],[x+.131,1.507,-.106],[x+.08,1.414,-.167],0x638844)
  b.tri([x+.035,1.403,-.151],[x-.067,1.473,-.122],[x+.01,1.45,-.118],0x526754)
  b.sphere(x+.06,1.568,-.158,.056,.048,.048,cherry,6,3)
  b.tri([x+.025,1.532,-.118],[x+.01,1.623,-.146],[x+.099,1.581,-.103],0xf67566)
}

// A street piano rolled into the stage-door recess for the matinee.
function keys(b,pass,site,random) {
  const lacquer=paint(pick(random,[0x914753,0x3a7681,0x4d485f,0x854836]))
  const dark=paint(0x443145)
  musicLight(b,pass)
  if (pass===far) {
    shade(b,0,-.163,1.726,.795)
    b.box(0,.612,-.218,1.542,1.155,.381,lacquer)
    b.box(0,1.19,-.218,1.609,.059,.422,dark)
    b.box(0,.666,.137,1.532,.093,.353,dark)
    b.box(0,.727,.157,1.369,.034,.264,ivory)
    for (const s of sides) {
      b.box(.731*s,.751,.142,.09,.114,.334,lacquer)
      b.box(.71*s,.338,.227,.067,.612,.071,lacquer)
      b.box(.71*s,.074,-.012,.092,.083,.581,dark)
    }
    b.box(0,.856,.039,1.53,.108,.174,lacquer)
    shade(b,0,.613,.856,.339)
    b.box(0,.438,.615,.866,.076,.319,dark)
    for (const s of sides) b.box(.36*s,.21,.613,.062,.403,.262,oak)
  }
  if (pass===middle) {
    for (const s of sides) {
      patch(b,s*.317,.372,-.02,.58,.388,dark)
      patch(b,s*.317,.372,-.014,.532,.327,lacquer)
      b.box(.693*s,.073,.197,.11,.077,.138,brass)
      b.box(.711*s,.585,.219,.098,.046,.096,brass)
      b.box(.365*s,.371,.612,.076,.073,.281,walnut)
    }
    rug(b)
    b.box(0,.914,.055,.619,.041,.11,walnut)
    patch(b,0,1.173,.002,1.563,.016,brass)
    patch(b,0,.678,.319,1.496,.013,brass)
    patch(b,0,.849,.132,.267,.042,polished)
    for (let i=0;i<51;i++) {
      const x=(i-25)*.02633
      flat(b,x,.75,.161,.004,.254,dark)
      if (i%7===1 || i%7===4) continue
      flat(b,x,.778,.11,.016,.158,ink)
      patch(b,x,.761,.189,.016,.034,ink)
      for (const s of sides) {
        const k=x+s*.008
        b.quad([k,.744,.036],[k,.744,.189],[k,.778,.189],[k,.778,.036],ink)
      }
    }
  }
  if (pass!==far && pass!==middle) {
    for (const s of sides) {
      score(b,s)
      for (let i=0;i<5;i++) {
        const x=s*(.368+i*.067),h=.087+.05*Math.sin(i*.97)
        patch(b,x,1.03,-.022,.013,h*1.22,brass)
        b.tri([x-.022,1.043,-.021],[x,1.034+h,-.021],[x+.022,1.043,-.021],polished)
      }
    }
    for (let i=-1;i<=1;i++) {
      b.beam([i*.078,.094,-.039],[i*.083,.059,.103],.043,.019,brass)
    }
    // A pass slipped under the lid and a rose left after the encore.
    b.box(.476,1.169,.011,.144,.056,.008,paper)
    patch(b,.464,1.164,.019,.082,.018,cherry)
    rose(b)
  }
}

export const piano={
  width:2.12,depth:1.55,back:.58,draw:keys,lit:[0,1.242,.235],
  reserve(a,s) {
    a.box(0,.608,-.218,1.536,1.22,.383)
    a.box(0,.367,.137,1.513,.735,.347)
    a.box(0,.239,.615,.858,.475,.315)
    if (s.seed%3) a.perform(0,.62,Math.PI,.476)
  }
}

function lamps(b,pass,{seed}) {
  // Ribbed porcelain shade and copper gooseneck, tied into the wall.
  if (pass===far) {
    wire(b,[0,2.939,-.038],[0,2.939,.421],.037,bronze)
    wire(b,[0,2.939,.421],[0,2.784,.513],.037,bronze)
    post(b,0,.513,2.658,2.798,.244,brass,.048,9)
    b.rod([0,2.624,.513],[0,2.658,.513],.225,ember,9)
  }
  if (pass===middle) {
    b.box(0,2.853,.124,.24,.41,.289,ink)
    b.box(0,2.85,.293,.16,.324,.054,bronze)
    wire(b,[0,2.659,.293],[0,2.917,.406],.014,brass)
    b.sphere(0,2.612,.513,.086,.107,.086,seed%3?ember:dial,6,4)
  }
}

export const sconce={width:.89,depth:.82,wall:true,attach:.39,draw:lamps,lit:[0,2.49,.593]}
