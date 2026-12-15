import {FrontSide} from 'three'
import {paint} from './yards/paint.js'
import {gantry} from './yards/gantry.js'
import {freight} from './yards/freight.js'
import {court} from './yards/court.js'

// The yards follow the old right of way. Local x points down the span to
// the river, z across the roadbed and y is measured up from the asphalt.
function yard(kit,station) {
  const t=Math.SQRT1_2, yaw=Math.PI/4, floor=-19.2
  const x0=-70-station*t,z0=-182+station*t
  const pos=(x,y,z)=>[x0+(x+z)*t,floor+y,z0+(z-x)*t]
  function draw(range,fn,painted=false) {
    kit.draw(range,b=>{
      b.push(x0,floor,z0,yaw)
      fn(b)
      b.pop()
    },painted?'yardpaint':'solid')
  }
  return {
    draw,
    solid(x,y,z,w,h,d,angle=0,stand=true,tag=stand?'building':'prop') {
      kit.ctx.solid(...pos(x,y,z),w,h,d,{yaw:yaw+angle,grip:stand&&tag==='building',roof:stand,tag})
    },
    shade(x,z,w,d,alpha=.53,angle=0,y=0) {
      kit.ctx.contact(...pos(x,y,z),w,d,alpha,yaw+angle)
    },
    light(x,y,z,r,c,a) { kit.ctx.light(...pos(x,y,z),r,c,a) }
  }
}

export function yards(kit) {
  kit.layer('yardpaint',{map:paint(),side:FrontSide,shadow:true,alphaTest:.43})
  const quay=yard(kit,244)
  gantry(quay)
  freight(quay)
  court(yard(kit,345))
}
