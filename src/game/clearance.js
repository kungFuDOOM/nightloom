import {Vector3,MathUtils} from 'three'

const {clamp,smoothstep}=MathUtils
const {sin,cos,min,max,abs,exp}=Math
const widths=[0,.25,-.25,.49,-.49,.77,-.77]
const heights=[0,.23,-.23,.46,-.46,.6,-.6]

// Clearance is a correction to the drawn eye, never to the input angles.
// Work in the camera's right/up plane even if the boom has gone vertical.
export function clearance(camera, motor){
  const shift=new Vector3(),offset=new Vector3(),last=new Vector3()
  const axis=new Vector3(),up=new Vector3(),right=new Vector3(),near=new Vector3()
  const focus=new Vector3(),dir=new Vector3(),end=new Vector3(),track=new Vector3()
  const pick=new Vector3(),best=new Vector3(),face=new Vector3()
  const {cast,action}=motor

  // Sample above the head so the side of a step, duct or moving car
  // doesn't pull the camera off a runner. Only start early for masonry
  // directly behind the lens. Leave the opposite wall a clear shoulder.
  function lean(p,chest,sy,cy,arm,dt){
    if(!dt)offset.set(0,0,0)
    near.copy(p)
    near.y+=2.33
    function pressure(x,z){
      const dot=sy*x+cy*z
      const scale=smoothstep(dot,-.5,-.02)
      if(!scale)return 0
      end.set(near.x+x*2.25,near.y,near.z+z*2.25)
      const span=cast(near,end,.1,false)+.1
      return scale*(1-smoothstep(span,.42,.995+1.05*smoothstep(dot,.22,.83)))
    }
    const dx=pressure(-1,0)-pressure(1,0)
    const dz=pressure(0,-1)-pressure(0,1)
    const strength=smoothstep(-dx*sy-dz*cy,.18,.82)
    near.set(dx,0,dz).clampLength(0,1).multiplyScalar(.26+.17*strength)
    shift.lerp(near,dt?1-exp(-dt*(near.lengthSq()>shift.lengthSq()?26:10)):1)
    if(action.mode==='swim'||shift.lengthSq()<=1e-6)return
    const span=cast(chest,end.copy(chest).add(shift),.164)
    const gap=cast(chest,end.copy(chest).addScaledVector(shift,2.45),.24,false)
    const limit=max(0,min(span,gap-.23,(arm-.54)*.5))
    end.copy(chest).add(shift)
    chest.lerp(end,min(1,limit/shift.length()))
  }

  function place(p,goal,sy,cy,angle,length,arm,dt,surface,reframe,steady){
    const minimum=min(length,.99+.48*smoothstep(angle,0,1.15))
    const instant=dt===0
    const tipped=arm<1.8&&angle>1.26&&reframe>.1
    const located=camera.position
    const swim=action.mode==='swim'
    const head=swim?action.immersion+.28:1.78
    const seat=swim?clamp(surface-.107-p.y,.55,1.87):1.08
    const field=Math.tan(camera.fov*Math.PI/360)
    function bodyGap(pt){
      const y=max(0,pt.y-p.y-head,p.y+.52-pt.y)
      return Math.hypot(pt.x-p.x,y,pt.z-p.z)
    }
    function margin(){
      return max(abs(track.dot(right))/camera.aspect,abs(track.dot(up)))
    }
    if(arm<minimum+.86||offset.lengthSq()>1e-6){
      axis.set(sy*cos(angle),sin(angle),cy*cos(angle))
      right.set(cy,0,-sy)
      up.crossVectors(axis,right)
      focus.copy(p)
      focus.y+=seat
      // Retain the offset while passing a corner, releasing it smoothly
      // only along a clear line of sight.
      offset.multiplyScalar(exp(-dt*12))
      if(offset.lengthSq()<.00001)offset.set(0,0,0)
      else {
        end.copy(goal).add(offset)
        if(cast(focus,end,.09)>=focus.distanceTo(end)-.002&&
          cast(located,end,.085)>=located.distanceTo(end)-.002)goal.copy(end)
        else offset.set(0,0,0)
      }
      track.subVectors(goal,focus)
      const depth=track.dot(axis)
      if(depth<minimum-.005||margin()>max(.26,field*.83)*depth){
        // A clear centre ray can still place the eye inside a hood.
        // Find free space in the visible part of the frame, preferring
        // the previous side of a post over jumping to the other side.
        // A low ceiling still needs the full choice of close-up angles.
        const steep=action.mode==='ground'&&arm<.73&&angle>.85
        const overhead=steep&&cast(focus,end.copy(focus).setY(focus.y+minimum),.09)>=minimum-.001

        // Under a ledge the rendered pitch can trail the boom as the
        // eye changes sides. Keep the chest above the lower frame edge.
        const limit=tipped?angle-reframe+Math.atan(field*.72):0
        const reach=max(minimum,min(depth,arm,2.1))
        const vert=min(.6,field*.79)
        const span=min(.81,vert*camera.aspect)
        // When squeezed under a ledge, prefer the open shoulder. A wall
        // tight to the eye can hide nearly half the screen.
        let outside=0
        if(!instant&&arm<1.15&&angle>.85&&(action.mode==='air'||action.mode==='swing')&&
          Math.hypot(action.velocity.x,action.velocity.z)>8){
          const l=cast(focus,end.copy(focus).addScaledVector(right,-.7),.12,false)
          const r=cast(focus,end.copy(focus).addScaledVector(right,.7),.12,false)
          outside=r-l
        }
        let score=Infinity
        for(const u of widths)for(const v of heights){
          const x=u*span/.77,y=v*vert/.6
          dir.copy(axis).addScaledVector(right,x).addScaledVector(up,y)
          end.copy(focus).addScaledVector(dir,reach)
          const range=cast(focus,end,overhead?.09:.065)/dir.length()
          const open=range<reach-.001?range-.01:reach
          if(open<.16)continue
          pick.copy(focus).addScaledVector(dir,open)
          if(pick.y<surface)continue
          const travel=instant?0:located.distanceTo(pick)
          const cross=travel>.001&&cast(located,pick,.042)+.001<travel
          const wall=2*max(0,abs(outside)*.25-outside*x)
          let crop=0
          // A narrow beam can block the vertical probe while leaving
          // room to frame the head on either side.
          if(overhead||steep&&pick.y>p.y+1.9){
            track.subVectors(pick,focus)
            track.y-=.53
            crop=2*max(0,margin()-field*track.dot(axis)*.85)
          }
          if(limit){
            const back=(pick.x-p.x)*sy+(pick.z-p.z)*cy
            crop+=8*max(0,(pick.y-p.y-1.25)*cos(limit)-back*sin(limit))+15*max(0,.59-bodyGap(pick))
          }
          const cost=crop+wall+1.4*(reach-open)+(cross?1.65:0)+6*max(0,.73-bodyGap(pick))+
            .48*pick.distanceTo(goal)+travel+.36*(abs(x)+abs(y))
          if(cost<score){
            best.copy(pick)
            score=cost
          }
        }
        if(score<Infinity){
          offset.add(best).sub(goal)
          goal.copy(best)
        }
      }

      // Limit the eye's travel relative to the body on the way out.
      // Inward motion may need the entire available step in one tick.
      if(!instant&&arm<1.46){
        near.addVectors(last,p)
        const delta=near.distanceTo(goal)
        const release=goal.distanceTo(p)>near.distanceTo(p)-.4
        if((release||delta>.64)&&delta>.27&&delta<2.65){
          if(!swim)focus.y=p.y+1.09
          for(let k=0;k<5;k++){
            end.lerpVectors(near,goal,(k+(5-k)*.27/delta)/5)
            // When the way up is blocked, slide out from under the lip
            // one probe diameter lower. Ease out of the offset once clear.
            const slide=action.mode==='ground'&&end.y>located.y&&cast(located,end,.035)<located.distanceTo(end)-.001
            if(slide)end.y=located.y-.07
            track.subVectors(end,focus)
            const depth=track.dot(axis)
            if(end.y<surface||depth<.45||margin()>depth*field*.84||bodyGap(end)<(slide?.73:.64))continue
            if(cast(focus,end,.054)<track.length()-.001||
              cast(located,end,.035)<located.distanceTo(end)-.001)continue
            if(slide)offset.add(end).sub(goal)
            goal.copy(end)
            break
          }
        }
      }
    }
    // At a railing or storefront the ray from the camera pivot can clear
    // a post while the lower ray to the jacket does not. Step around it
    // only if the eye can make that trip in the current frame.
    near.addVectors(p,last)
    // At walking speed a distant stair rail can brush the coat for one
    // frame. Keep the eye steady across successive posts.
    if(swim?arm<3:instant||arm<5||action.mode!=='ground'||goal.distanceToSquared(near)>.25){
      focus.copy(p);focus.y+=1.1
      const abrupt=!instant&&near.distanceToSquared(goal)>1.2**2
      const view=abrupt&&tipped?angle-reframe:angle
      axis.set(sy*cos(view),sin(view),cy*cos(view))
      right.set(cy,0,-sy)
      up.crossVectors(axis,right)
      track.subVectors(goal,focus)
      const obscured=cast(focus,goal,.046)+.003<track.length()
      const clipped=!instant&&arm<3&&margin()>field*.9*track.dot(axis)
      const airborne=!instant&&action.mode==='air'&&arm<3.1&&goal.distanceToSquared(near)>.12
      // At speed the head can slip behind the landing one tick after
      // the jacket clears. Check a point just ahead of the shoulders.
      let masked=false
      if(airborne){
        face.set(p.x+.19*sin(motor.yaw),p.y+1.51,p.z+.19*cos(motor.yaw))
        track.subVectors(goal,face)
        masked=(obscured||margin()>field*.82*track.dot(axis))&&cast(face,goal,.062)+.002<track.length()
      }
      if(obscured||abrupt||clipped||masked){
        function visible(point,radius,frame){
          track.subVectors(pick,point)
          return margin()<=field*frame*track.dot(axis)&&cast(point,pick,radius)>=track.length()-.002
        }
        function reachable(){
          return pick.y>=surface&&bodyGap(pick)>=.692&&
            (instant||cast(located,pick,.053)>=located.distanceTo(pick)-.001)
        }
        let score=Infinity
        for(let i=0;!instant&&obscured&&i<8;i++){
          const a=i*.25*Math.PI
          dir.copy(up).multiplyScalar(cos(a)).addScaledVector(right,sin(a))
          for(let n=.045;n<=min(score,.51);n+=.108){
            pick.copy(goal).addScaledVector(dir,n)
            const delta=pick.distanceTo(near)
            if(delta>.83||!visible(focus,.062,.67)||!reachable())continue
            const cost=n+.52*delta
            if(cost<score){
              best.copy(pick)
              score=cost
            }
            break
          }
        }
        // Work perpendicular to a rapidly retracting arm so that the
        // detour stays in reach as the eye clears the obstacle.
        if(score===Infinity){
          const depth=instant?0:end.subVectors(near,goal).dot(axis)
          const retracting=depth>.24&&end.dot(up)<0&&!abrupt&&!clipped
          // If the jacket is hidden or the arm retracts suddenly, try
          // both sides of the image plane. A step back along the boom
          // can leave space to round a cable without losing the face.
          for(let i=0;i<(masked||obscured||abrupt?36:12);i++){
            const a=i*Math.PI/6
            dir.copy(up).multiplyScalar(cos(a)).addScaledVector(right,sin(a))
            if(retracting)dir.addScaledVector(axis,-end.dot(dir)/depth).normalize()
            if(i>=12)dir.addScaledVector(axis,i<24?-.67:abrupt?1.1:.5).normalize()
            for(let n=.03;n<min(score,1.2);n+=.03){
              pick.copy(goal).addScaledVector(dir,n)
              const delta=instant?0:pick.distanceTo(near)
              if(delta>1.18)continue
              const clear=visible(focus,.046,.82)
              const readable=masked&&visible(face,.085,.8)
              if(!readable&&(!clear||!obscured&&masked))continue
              if(!clear){
                track.subVectors(pick,focus)
                if(margin()>field*.83*track.dot(axis))continue
              }
              if(!reachable())continue
              const cost=n+.25*delta+(clear?0:.72)+(masked&&!readable?1.45:0)
              if(cost<score){
                best.copy(pick)
                score=cost
              }
              if(clear&&(!masked||readable))break
            }
          }
        }
        if(score<Infinity)goal.copy(best)
      }
    }
    // A fast swing can carry the shoulders under a landing a few frames
    // before the boom gets there. Spend the remaining step on lowering
    // the lens, keeping the jacket inside the upper edge of the frame.
    if(!instant && (action.mode==='swing'||action.mode==='air') &&
      angle>.5 && angle<1.3 && arm<5 && goal.y>p.y+1.9 &&
      Math.hypot(action.velocity.x,action.velocity.z)>14){
      focus.copy(p);focus.y+=1.1
      end.copy(focus);end.y+=.58
      const room=cast(focus,end,.22,false)
      if(room<.57){
        near.addVectors(p,last)
        const span=Math.hypot(goal.x-near.x,goal.z-near.z)
        const down=Math.sqrt(max(0,1.15**2-span**2))
        const depth=(goal.x-p.x)*sy+(goal.z-p.z)*cy
        const floor=depth*Math.tan(angle-Math.atan(field*.9))
        pick.copy(goal)
        pick.y=max(goal.y-.58,focus.y+max(room+.1,floor),near.y-down)
        axis.set(sy*cos(angle),sin(angle),cy*cos(angle))
        right.set(cy,0,-sy)
        up.crossVectors(axis,right)
        track.subVectors(pick,focus)
        if(pick.y<goal.y && span<=1.15 && bodyGap(pick)>.72 && margin()<field*.92*track.dot(axis) &&
          cast(focus,pick,.055)>=track.length()-.001 && cast(located,pick,.1)>=located.distanceTo(pick)-.001)
          goal.copy(pick)
      }
    }
    // A forecast can graze the cable before the eye needs to retract.
    // Ease that move in the rider's frame while the orbit is steady.
    if(action.support?.y&&dt){
      focus.copy(p);focus.y+=1.1
      const change=near.distanceTo(goal)
      if(steady&&change>dt*14){
        near.lerp(goal,dt*14/change)
        if(cast(focus,near,.066)+.001>=focus.distanceTo(near))goal.copy(near)
      }
      // A moving hanger can overtake the previous eye in one tick.
      const room=cast(focus,goal,.055)
      if(room+.001<goal.distanceTo(focus))goal.lerp(focus,1-room/goal.distanceTo(focus))
    }
    last.subVectors(goal,p)
  }
  return {lean,place}
}
