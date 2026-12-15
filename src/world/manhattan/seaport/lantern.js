import {bay,cherry,gold,iron,lamp,local,margin,plate,sage,shell,soot,tin} from './metal.js'

// The observatory has an iron walk, four brass sights on the
// compass points and a copper hood. It can still be landed on.
export function lantern(p,m,outer=4.82,paint=sage){
  const {x,z,top}=m
  margin(m,x,z,outer*2+2,outer*2+2)
  function solid(a,b,r){
    p.solid(x,top+.5*(a+b),z,2*r,b-a,2*r,{r})
  }
  solid(0,2.29,outer)
  solid(2.29,8.18,outer*.67)
  solid(8.18,8.54,outer*.82)
  // Follow the slope of the twelve copper panels in short, climbable
  // courses. The toe meets a course before the centre of the foot does.
  const eave=8.44, cap=12.13, courses=19
  for(let i=0;i<courses;i++){
    const a=8.54+(cap-8.54)*i/courses,b=8.54+(cap-8.54)*(i+1)/courses
    const radius=outer*(.81-.635*(b-eave)/(cap-eave))
    solid(a,b,radius*.982-.135)
  }
  p.solid(x,top+14.44,z,.216,4.72,.216)
  local(p,x,top,z,0,Infinity,b=>{
    const drum=(a,c,r,f,ink)=>b.rod([0,a,0],[0,c,0],outer*r,ink,12,outer*f)
    drum(.01,2.3,1,1,paint)
    drum(2.3,eave,.67,.67,iron)
    drum(eave,cap,.81,.175,paint)
    b.box(0,14.422,0,.23,4.73,.23,gold)
  })
  local(p,x,top,z,0,214,b=>{
    const r=outer*.67
    b.rod([0,8.18,0],[0,8.54,0],outer*.838,gold,12)
    b.rod([0,1.82,0],[0,2.31,0],outer*1.019,iron,12)
    for(let i=0;i<12;i++){
      b.push(0,0,0,(i+.5)*Math.PI/6)
      plate(b,0,5.53,r*.97+.058,r*.478,4.31,{kind:'glass',color:i%4===0?0xd57861:0xfdda92,glow:i%4===0?-.71:-1.07})
      b.box(r*.252,5.17,r*.97+.077,.146,6.034,.184,i%3?tin:gold)
      plate(b,0,6.382,r*.97+.134,r*.513,.115,iron)
      b.beam([r*.302,8.56,r*1.19],[r*.064,12.08,r*.28],.127,.108,bay)
      b.pop()
    }
    b.rod([0,12,0],[0,12.79,0],.65,gold,10,.51)
    b.box(0,16.79,0,.27,.387,.27,cherry)
    // A cut brass sloop turns on a collar just below the lamp.
    b.push(0,14.07,0,-.31)
    b.rod([0,-.23,0],[0,.31,0],.29,gold,8)
    b.box(0,0,0,3.74,.137,.146,gold)
    b.quad([-1.38,.33,0],[1.61,.41,0],[1.04,.05,0],[-1.13,.05,0],gold)
    b.tri([-.149,.43,0],[-.149,2.01,0],[-1.21,.43,0],gold)
    b.tri([.149,.48,0],[.149,1.79,0],[1.179,.48,0],shell)
    b.tri([1.7,-.23,0],[2.127,0,0],[1.7,.23,0],gold)
    b.pop()
  })
  local(p,x,top,z,0,68,b=>{
    for(let i=0;i<12;i++) {
      b.push(0,0,0,i*Math.PI/6)
      const u=outer*.94
      b.box(0,2.85,u,.087,1.102,.092,i%3?iron:gold)
      b.beam([0,3.381,u],[u*.5,3.381,u*Math.cos(Math.PI/6)],.098,.098,iron)
      if(i%3===0){
        b.box(0,3.517,u,.279,.267,.304,gold)
        b.box(0,3.671,u,.212,.054,.217,lamp)
      }
      b.pop()
    }
  })
}

// Two projecting edges flank each of the big mill fronts. The
// limestone inset stops above the awning band, leaving the shops clear.
export function piers(p,f,paint=shell,cap=sage){
  const {width:w,top:y}=f
  const base=f.m.ground?-13.29:f.base+.29
  const h=y-base
  f.art=true
  f.m.mural=false
  p.face(f,Infinity,b=>{
    for(const s of [-1,1])plate(b,s*(w*.5-.68),base+h*.5,.27,.91,h-.142,paint)
    plate(b,0,y-.52,.39,w+.554,.71,cap)
  })
  p.face(f,190,b=>{
    for(const s of [-1,1]){
      const u=s*(w*.5-.68)
      b.box(u,base+h*.5,.116,.91,h,.269,paint)
      b.box(u,base+h*.5,.314,.271,h,.094,cap)
      b.box(u,y-.657,.33,1.56,1.44,.673,cap)
      b.box(u,y-.167,.344,1.81,.333,.731,paint)
      b.box(u,base+.34,.198,1.159,.764,.49,paint)
      b.box(u,base+.78,.179,1.38,.193,.527,cap)
      plate(b,u,y-.784,.712,.512,.433,gold)
    }
    b.box(0,y-.663,.152,w+.346,.14,.756,cap)
    b.box(0,y-.956,.091,w+.311,.14,.585,iron)
  })
  p.face(f,78,b=>{
    const n=Math.round((w-3.5)/.77)
    for(let i=0;i<n;i++) {
      const x=(w-3.5)*((i+.5)/n-.5)
      plate(b,x,y-.493,.437,.296,.233,shell)
    }
    for(const s of [-1,1]){
      const u=s*(w*.5-.68)
      for(let v=base+1.9;v<y-1.7;v+=1.1)plate(b,u,v,.377,.842,.024,soot)
    }
  })
}
