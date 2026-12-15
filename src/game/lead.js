// In a race the view can lead: left alone, it comes round to the sphere the
// race is heading for, so that forward on the stick is the way on. These are
// the rules it turns by, kept apart from the lens so they can be read and
// checked on their own.
const {abs,atan2,asin,hypot,min,max,sin,cos,PI}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const smooth=(x,a,b)=>{
  const t=clamp((x-a)/(b-a),0,1)
  return t*t*(3-2*t)
}
// The shorter way round from one yaw to another.
export const wrap=a=>atan2(sin(a),cos(a))

// After a hand leaves the view, how long the view stays where the hand put
// it, and how long the lead then takes to come back in.
export const hold=.4,ease=1.3
// By when the view is the lead's again.
export const whole=hold+ease
// The lead's share of the view, from the seconds since a hand last moved it.
export const share=rest=>smooth(rest,hold,hold+ease)

// The turn is made at the pace of a head: no faster than `most` radians a
// second, taking `quicken` to get going and to stop, and slower as it
// arrives. Inside `still` it is close enough and the view is left alone.
export const most=1.5,gain=2.4,quicken=7,still=.01
// One tick of it. `rate` is the turn's speed so far and `error` the angle
// left to go; gives the new speed. A lead with no share comes to rest.
export function pace(rate,error,dt,weight=1){
  const want=abs(error)<still?0:clamp(error*gain,-most,most)*weight
  const next=rate+clamp(want-rate,-quicken*dt,quicken*dt)
  // Never carried past the mark within a tick.
  return next*error>0&&abs(next*dt)>abs(error)?error/dt:next
}

// How long before a sphere the view starts to open toward the one after
// it, in seconds of flight, and how much of the sphere's radius the way
// through may give up for that.
export const soon=1.6,inside=.6
// The yaw that leads from a place to the mark. Coming up to it, the view
// opens toward the mark after it, but only as far as still flies through
// this one: an early look round the corner, not a way past the sphere.
// `v` is the body's velocity and `r` the mark's radius.
export function heading(from,v,mark,after,r=0){
  const x=mark.x-from.x,y=mark.y-from.y,z=mark.z-from.z
  const flat=hypot(x,z),away=hypot(flat,y)
  const yaw=atan2(-x,-z)
  if(!after||!(r>0)||away<1e-6)return yaw
  // Closing at walking pace or not at all, there is no arrival to plan for.
  const closing=(v.x*x+v.y*y+v.z*z)/away
  const seconds=away/max(closing,1e-6)
  const open=closing>4?1-smooth(seconds,.3*soon,soon):0
  if(!open)return yaw
  const cone=asin(min(1,inside*r/max(flat,1e-6)))
  const onward=wrap(atan2(-(after.x-from.x),-(after.z-from.z))-yaw)
  return yaw+clamp(onward,-cone,cone)*open
}

// A sphere is often round a corner: the straight line to it runs through
// a block, and a view that led along it would fly the player into the
// wall. Then the way on is the nearest line that is clear: down the street,
// and round the corner as it opens. `open(offset)` says whether the line
// that many radians to the left of the straight one is clear for the next
// moments of flight. The search goes out to both sides in steps of `sweep`
// as far as `widest`, takes the nearer clear side, and stays on the side it
// was on (`side`, as a sign) unless the other is clearly nearer. It then
// closes in on the edge of what is in the way, and stands off it by
// `berth`. Gives the offset to lead by: none when the line is clear, or
// when nothing is.
export const sweep=10*PI/180,widest=PI/2,berth=5*PI/180
export function detour(open,side=0){
  if(open(0))return 0
  const first=side<0?-1:1
  const reach=sign=>{
    for(let k=1;k*sweep<=widest+1e-9;k++)if(open(sign*k*sweep))return k
    return Infinity
  }
  const same=reach(first),other=reach(-first)
  if(same===Infinity&&other===Infinity)return 0
  // With no side yet the nearer wins outright.
  const sign=(side?other+2<=same:other<same)?-first:first
  // Between the last line that was blocked and the first that was clear.
  const near=sign===first?same:other
  let shut=(near-1)*sweep,clear=near*sweep
  for(let i=0;i<3;i++){
    const middle=(shut+clear)/2
    if(open(sign*middle))clear=middle
    else shut=middle
  }
  return sign*(clear+berth)
}

// The lead tilts the view as well, no more than it must: enough to hold the
// mark in a band of the picture, above its middle and well under its top,
// so the lens keeps its own play through an arc. `band` is that band, as
// shares of the half height above the middle. The swing goes where the view
// looks, so this is also what brings a flight up to a high sphere and
// down to a low one. It never looks far up, or straight down.
export const band=[.12,.62],up=-.4,down=1
// The tilt, positive down, nearest to `aim` that holds the mark there.
// `below` is how far under the eye's level the mark lies, in radians, and
// `half` the tangent of half the picture's height.
export function frame(aim,below,half){
  return clamp(clamp(aim,below+Math.atan(band[0]*half),below+Math.atan(band[1]*half)),up,down)
}

// Over or under the mark its bearing spins, and the way to it is to fall
// or to climb, not to turn: let go of the view there. `flat` is how far
// off it is across the ground and `rise` how far above or below. The
// higher or lower it is, the wider the place over it.
export const overhead=(flat,rise=0)=>smooth(flat,3+.1*abs(rise),12+.3*abs(rise))

// Outside a race there is no mark, and the view comes round behind the
// flight. Flying back toward the view is left alone: a view that chased
// that would never catch it.
export const behind=turn=>1-smooth(abs(turn),1.9,2.6)
