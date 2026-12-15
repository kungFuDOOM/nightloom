// Midtown's landmarks, each drawn as itself in place of the plain block the
// footprint data gives it, and their entries for the island's registry.
import {empire} from './empire.js'
import {chrysler} from './chrysler.js'
import {park432} from './park432.js'
import {rockefeller} from './rockefeller.js'
import {grand} from './grand.js'
import {madison} from './madison.js'
import {madisonSquare} from './msq.js'
import {hudson} from './hudson.js'
import {times,timesPlaza} from './times.js'
import {highline} from './highline.js'
import {vanderbilt1,crystal6,library5} from './bryant.js'
import {blade57,tallest57,cascade57,diagrid57,hotel59} from './west57.js'
import {rods8,arena33,marquee6} from './west.js'
import {dakota72,remo75,spiral89,museumFront5,divine112} from './uptown.js'
import {ripple8,exchange11} from './lower.js'
import {cathedral5,bronze375,green390,stilts601,riverSlab1} from './east.js'
import {fifthSouth,fifthNorth} from './fifth.js'

export const midtown = [empire,chrysler,park432,rockefeller,grand,madison,madisonSquare,hudson,times,...highline,vanderbilt1,crystal6,library5,cathedral5,bronze375,green390,stilts601,riverSlab1,blade57,tallest57,cascade57,diagrid57,hotel59,rods8,arena33,marquee6,timesPlaza,dakota72,remo75,spiral89,museumFront5,divine112,ripple8,exchange11,fifthSouth,fifthNorth]

// A landmark as the registry takes it: the data buildings it stands for,
// its near walls (the island's lit rooms) and trim, its far silhouette,
// colliders as [x,y,z,w,h,d,yaw,r] and the start, if it has one.
export function entry(e) {
  return {
    id:e.key,name:e.name,at:e.at ?? e.center,bins:e.bins.map(Number),suppress:!e.adds,
    build(api) {
      const r = e.build()
      // Light it throws into the air and onto passers-by, after dark.
      if (e.lights && api?.ctx) e.lights(api.ctx)
      return {
        near:[{geometry:r.near.walls,material:'walls'},{geometry:r.near.trim,material:'trim'},
          {geometry:r.near.detail,material:'trim'},
          {geometry:r.near.plate,material:e.plateLook,shadow:false},
          {geometry:r.near.screens,material:e.screenLook,shadow:false},...r.near.extra ?? []].filter(i => i.isObject3D || i.geometry),
        far:r.far ? [{geometry:r.far,material:'trim',shadow:false}] : [],
        colliders:r.shapes.map(s => [s.x,s.y,s.z,s.w,s.h,s.d,s.yaw || 0,s.r || 0]),
        ...e.start ? {start:e.start} : {}
      }
    }
  }
}

export const entries = midtown.map(entry)
