import { Box3, Vector3 } from 'three'
import { Batch } from '../batch.js'
import { yardPaint } from './yard/paint.js'
import { coldStore, dispatch } from './yard/store.js'
import { crane, wagons } from './yard/freight.js'
import { forecourt } from './yard/ground.js'

// The track sunk into the asphalt predates the elevated passenger line.
// The last two freight wagons are still used as overflow storage.
export function yard(ctx) {
  const x=-562, y=-19.2, z=-2
  const base=new Batch(), trim=new Batch(), paint=new Batch(), atlas=yardPaint()
  const site={base,trim,paint,atlas,
    solid:(a,b,c,w,h,d,options)=>ctx.solid(x+a,y+b,z+c,w,h,d,options),
    edge:(a,b,c,w,h,d)=>ctx.box(x+a,y+b,z+c,w,h,d)
  }
  // Park the produce truck with its tail against bay five.
  const trucks=ctx.parkedTrucks??=[]
  trucks.push({x:-544,z:1.4,yaw:Math.PI,paint:0xad3941})
  const parked={tag:'parked',grip:false}
  ctx.solid(-544,y+1.52,2.28,2.2,3.04,4.66,parked)
  ctx.solid(-544,y+1.185,-.9625,2.05,2.37,1.825,parked)
  forecourt(site)
  coldStore(site)
  dispatch(site)
  wagons(site)
  crane(site)
  for(const [a,c,rx,rz] of [[-2.68,-7.697,8.42,2.27],[11.159,-7.697,7.71,2.21],[8.774,-20.186,5.67,.95],[8.774,-3.476,5.67,.95],[-16.61,4.83,3.96,.83],[-2.7,4,3.61,.89]])
    ctx.contact?.(x+a,y+.048,z+c,rx,rz,.54)
  ctx.light?.(x, y+5.97,z+6.35,8.3,0xffbb78,.86)
  ctx.light?.(x+5.984,y+12.22,z-5.827,13.8,0xf0c093,1.08)
  function place(batch,name,map) {
    const mesh=batch.build(ctx,{name:'West Slip • '+name,map})
    mesh.position.set(x,y,z)
    const {position,surface}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++) {
      const h=Math.max(0,position.getY(i))
      surface.setZ(i,surface.getZ(i)*(.78+.22*Math.min(1,h/8)))
    }
    return mesh
  }
  place(base,'exchange')
  const fixtures=place(trim,'fixtures')
  const lettering=place(paint,'hand lettering',atlas.map)
  const box=new Box3(new Vector3(x-28,y,z-27),new Vector3(x+28,y+48,z+27))
  ctx.tick((_t,_dt,camera)=>{
    const d=box.distanceToPoint(camera.position)
    fixtures.visible=d<119
    lettering.visible=d<251
  })
}
