import {DynamicDrawUsage,ShapeUtils,Vector2} from 'three'
import {Batch} from '../../batch.js'
import {attachment} from '../../attach.js'
import {afterHours,session} from '../../../sound/scene.js'

// Shadow play behind the ground-glass sash. Each drawing is cut in the
// same coordinates as the piano. Depth runs from the soundboard up to
// the back of the velvet. Its stroke joins stay hidden by the overlaps.
const base={kind:'cloth',color:0x281634,glow:.81}
const trim={kind:'cloth',color:0x481939,glow:.88}
const foil={kind:'zinc',color:0xffb057,glow:.95}
const dusk={kind:'iron',color:0x60203a,glow:.83}
const {sin,cos,PI,min}=Math
const pulse=(a,d)=>Math.exp(-(a*a)/(d*d))
const loop=session
const cycle=t=>t-loop*Math.round(t/loop)

function musicians(b) {
  const parts=[]
  let vertices=0
  function part(bone,layer) {
    parts.push({bone,start:vertices})
    return (points,paint=base,relief=0)=>{
      const outline=[]
      for(let i=0;i<points.length;i+=2)outline.push(new Vector2(points[i],points[i+1]))
      const at=outline.map(p=>[122.096+layer*.002+relief*.001,p.y,p.x])
      for(const [a,c,d] of ShapeUtils.triangulateShape(outline,[])){
        b.tri(at[a],at[d],at[c],paint)
        vertices+=3
      }
    }
  }
  const casework=part('case',0)
  casework([35,59.8,56,59.8,56,54.8,116,54.8,117,63,114,66,114,80,108,80,108,66,
    58,66,58,80,52,80,52,65,35,65])
  casework([55,31.4,111,41.35,120,53.5,119,55.8,111,55,103,51.9,56,33.1])
  casework([63,55,72.5,37,74,38,65,55])
  casework([61,34,108,43.4,111,46,98,45.7],dusk,1)
  casework([56,31.1,109,40.5,111,41.8,55,32.4],foil,1)
  casework([55,61.4,115,61.4,114,63.4,55,62.2],trim,1)
  casework([38,58.9,56,58.9,56,60.4,38,60.4],foil,1)
  for(let i=1;i<12;i++){
    const x=38+i*1.43
    if(i%5!==0)casework([x,58.9,x+.62,58.9,x+.6,59.83,x-.24,59.83],trim,1.42)
  }
  // The pianist's dress and the heel that stays on the sustain pedal.
  part('bench',0)([20,69,23,62,34,62,47,69,52,79,47,79,42,74,35,70])
  let draw=part('keys',1)
  draw([22,68,22,61,24,54,26,50,30,48,31,43,35,43,35,49,38,52,36,58,35,64,39,69,31,70])
  draw([24,57,28,51,30,52,28,58,27,56],trim,1)
  draw=part('head',2)
  draw([25,35,28,31,32,30,37,31,40,34,41,39,43,41,41,42,41,43,40,43.7,41,44.4,
    39.9,46,36,46,33,45,28,46,25,43,22,43,19,41,18,38,19,35,22,34])
  draw([20,34,23,32,26,33,28,35,24,37,21,37],trim,1)
  draw([37,33,39,34,40.5,39,39,38],dusk,1)
  draw([31,40,32,41,32.5,44,31,45.5,30,44],foil,1)
  draw([41,38,43,37.5,40.5,39.8])
  // Both hands have a separate return stroke. Leave a narrow rim of
  // backlight between them on the way up.
  for(let i=0;i<2;i++){
    draw=part('arm'+i,2+i)
    draw([30,51,33,50,35,51,41,56,40,59,37,59,32,56,30,54])
    draw=part('wrist'+i,3+i)
    draw([38.5,56,47,55,50,55,53,56,55,58,54,59,51,57.9,50,59,47,58,41,59.6,38,59])
    if(i===1)draw([45,55.1,46,55,46.5,58,45.4,58.3],foil,1)
  }
  // The tenor leans into the last note, knees taking the weight under
  // the music stand. The crook, keywork, bow and flared bell move as one.
  draw=part('coat',0)
  draw([132,82,133,48,135,39,137,36,137,31,144,31,146,36,151,39,153,44,152,62,
    155,70,151,69,151,82,145,82,142,69,138,82])
  draw([138,35,143,38,137,46,138,40,134,39],trim,1)
  draw([146,36,149,40,145,47,147,41,144,41],dusk,1)
  draw([140,40,141,46,140,54,139,52,139,45],trim,1)
  draw=part('reed',1)
  draw([132,22,139,19,145,22,147,26,145,34,141,37,139,35,133,35,132,32,131,31,132,30,
    130,29,132,26])
  draw([126,24,131,23,133,17,137,16,140,17,145,16,148,19,148,23,153,25,151,26,
    144,26,135,25,128,26])
  draw([131,22,146,21,148,23,137,23],trim,1)
  draw([134,26.5,139,26,137,27.8,134,28],dusk,1)
  draw=part('horn',2)
  draw([134,31.4,128,31.5,126,34,129,38,131,58,129,61,126,61,124,59,125,52,
    128,47,117,48,118,50,120,53,121,60,124,65,129,66,133,64,135,59,131,37,128,34,
    129,33,134,33])
  draw([118,48.7,127,47.7,125,49,119,50],foil,1)
  draw([121,53,122,54,123,59,125,63,123,62],dusk,1)
  draw([126,64,130,63,133,61,132,63,129,64.6],foil,1)
  draw([132,41,134,51,133,47],foil,1)
  for(let i=0;i<6;i++){
    const x=130.72+.33*i,y=43.5+i*2.38
    draw([x-1.3,y,x-.4,y-.44,x+.45,y,x+.38,y+.64,x-.9,y+.91],foil,1)
  }
  draw=part('elbow',3)
  draw([134,39,129,39,126,43,128,46,130,45,131,42,136,42])
  draw([147,39,150,40,151,45,149,57,144,58,136,55,130,53,130,48,135,48,
    144,51,146,41])
  draw([143,52,146,52.5,145,56,143,56],trim,1)
  draw([136,48,137.6,48.6,136.4,54.2,135,53.9],foil,1)
  return parts
}

export function quartet(ctx) {
  const b=new Batch(),parts=musicians(b)
  const band=b.build(ctx,{name:'The late set',dynamic:true,shadow:false})
  play(ctx,band,parts)
}

// The drawings move on the stage, in time with the score.
const play=attachment('late set',(ctx,band,parts)=>{
  const positions=band.geometry.attributes.position
  positions.setUsage(DynamicDrawUsage)
  const original=positions.array.slice()
  // Only the small moving mesh stays in CPU memory. The rest of the
  // theatre shares the static street batches, including the window.
  const point=positions.array
  let last
  function turn(name,x,y,angle,dx=0,dy=0){
    const a=cos(angle),s=sin(angle)
    for(let k=0;k<parts.length;k++){
      if(parts[k].bone!==name)continue
      const end=(parts[k+1]?.start??positions.count)*3
      for(let i=parts[k].start*3;i<end;i+=3){
        const v=original[i+1]-y,u=original[i+2]-x
        point[i+2]=142.1-(a*u-s*v+x+dx-88)*(3.44/176)
        point[i+1]=-16.245-(s*u+a*v+y+dy)*(1.53/80)
      }
    }
  }
  function pose(t){
    const beat=t*PI/.75, lift=sin(beat), hold=cos(beat*.5-.63)
    let l=0,r=0,press=0,breath=0,phrase=0
    let i=0
    for(const note of afterHours){
      const age=cycle(t-note.at)
      if(note.window==='roomPiano'){
        const motion=-4.25*pulse(age+.138,.108)+1.58*pulse(age-.034,.081)
        if((i++&1)===0)l+=motion
        else r+=motion
        press+=note.touch*pulse(age-.072,.178)
      }else if(note.window){
        const duration=(note.window==='roomFall'?.93:note.window==='roomGrace'?.237:.58)/note.rate
        breath+=note.touch*pulse(age+.098,.128)
        phrase+=note.touch*pulse(age-duration*.43,duration*.64)
      }
    }
    const lean=.048*lift-.035*hold+.158*min(1,press)
    const sway=20*lean
    turn('case',0,0,0)
    turn('bench',0,0,0)
    turn('keys',29,68,lean)
    turn('head',33,44,lean+.075*sin(beat*2-.34)+.082*press,1.14*sway,press*.97+.34*lift)
    turn('arm0',31,52,.054*l,sway)
    turn('arm1',31,52,.071*r,sway-1,1.55)
    turn('wrist0',39,57,.071*l,1.24+sway,l*.487-.661)
    turn('wrist1',39,57,.066*r,sway-1,r*.49+.512)
    const bow=.03*hold+.049*sin(beat+.48)-.067*phrase+.078*breath
    turn('coat',141,60,bow)
    turn('reed',138,32,bow-.141*breath+.15*phrase,27*bow,.73*phrase)
    turn('horn',132,32,.081*phrase-.043*breath+.067*lift,26*bow,.72*phrase)
    turn('elbow',146,40,.044*lift,22*bow,.741*phrase)
    positions.needsUpdate=true
  }
  pose(0)
  band.geometry.computeBoundingSphere()
  band.geometry.boundingSphere.radius+=.24
  ctx.tick((t,dt,camera)=>{
    const p=camera.position
    const d=Math.hypot(p.x-122,p.y+17,p.z-142)
    band.visible=p.x>122 && d<64
    if(!band.visible)return
    const tick=Math.floor((t+(ctx.scoreOffset??0))*16)
    if(tick!==last)pose((last=tick)/16)
  })
})
