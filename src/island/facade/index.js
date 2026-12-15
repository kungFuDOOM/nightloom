// Island buildings in the city's own facade language. Each building is
// handed to the generators the old city's uptown is drawn with: the shells
// (walls with lit rooms, the folded parapets), the masonry (piers, string
// courses, attic storeys, service doors), the residents (air conditioners,
// flower boxes, balconies and loggias) and the market (shopfronts with lit
// rooms behind the glass, signs, canopies, doors); the tallest towers take
// the city's high roofs as crowns. Roof furniture, fire escapes and stoops
// are the street dressing's, not drawn here. Which lot type and which
// district a building is drawn as comes from its family, age, height and
// part of the island, so the island's neighbourhoods read differently.
import {shells,paints} from '../../world/uptown/shells.js'
import {masonry} from '../../world/uptown/masonry.js'
import {residents} from '../../world/uptown/residents.js'
import {shopLights,trades} from './shoplights.js'
import {islandKit,REACH,LOW} from './kit.js'
import {turned,lot} from './lots.js'
import {blankly} from './blank.js'
import {signs} from './signs.js'
import {trim} from './trim.js'
import {crown,crowned} from './crowns.js'
import {terraces} from './terraces.js'
import {curtain} from './curtain.js'
import {entrances} from './entrances.js'
import {base as plinth} from './base.js'
import {oriels} from './oriels.js'
import {quoins} from './quoins.js'
import {Layer} from '../build.js'
import {WALKUP,PREWAR,SETBACK,MODERN,SUPERTALL,LOFT,CIVIC,HOUSING} from '../classify.js'

// Bands of the island (see the index): 0 Financial District, 1 Tribeca and
// SoHo, 2 Village and Lower East Side, 3 Chelsea to Gramercy, 4 Midtown,
// 5 Upper East and West Side, 6 Harlem, 7 Washington Heights and Inwood.
// The city's districts set trim colours, shopfront styles and roof uses:
// docks (warehouses, warm brick), opera (masonry banks and halls), parade
// (hotels, theatres, painted corner houses), exchange (steel and glass),
// park (pale stone apartments).
export function district(type,family,band,id) {
  const pick = (...list) => list[id%list.length]
  // Downtown, two in three stone office towers keep the banks' and
  // halls' warm lit foyers rather than the steel and glass ones.
  if (type === 'office' && band === 0 && id%3 !== 0) return 'opera'
  if (type === 'glass' || type === 'office') return family === MODERN && band >= 5 && id%3 === 0 ? 'park' : 'exchange'
  if (type === 'mill') return band === 4 && id%3 === 0 ? 'parade' : 'docks'
  if (type === 'deco') return band === 4 || band === 0 ? pick('opera','opera','parade') : pick('opera','park')
  if (type === 'home') {
    if (band === 2 || band === 6) return pick('parade','parade','docks')
    if (band === 1) return pick('docks','parade')
    if (band === 5 || band === 7) return pick('park','park','parade')
    return pick('parade','park','docks')
  }
  // Apartment and office suites.
  if (band === 5 || band === 7) return pick('park','park','opera')
  if (band === 4 || band === 0) return pick('opera','parade','opera')
  return pick('park','opera','parade')
}

// Whether a building is drawn this way at all: sheds and kiosks keep the
// plain island block.
export {dressed} from './crowns.js'

// The tile's kit. Draw each building with draw(), then finish().
// A fresh kit a tile: the shops it places remember their neighbours, and a
// tile must come out the same whichever tiles a worker built before it.
export function facades({low = false,walls,tiers}) {
  const kit = islandKit({low,walls,tiers})
  const reach = low ? LOW : REACH
  let serial = 0
  return {
    kit,
    // tiers: [{rings,edges,top}] from the street up, in the island frame;
    // st: the building's style (style.js); street: the street level.
    // ground: only the street floor (the signs, the shopfronts and the
    // doors) of a building the block engine draws (blocks.js).
    draw(b,st,band,tiers,street,{ground: groundOnly = false} = {}) {
      const frame = turned(tiers[0].rings[0],st.yaw)
      kit.frame = frame
      const type = st.type
      const near = district(type,b.family,band,b.id >>> 3)
      const lots = []
      let base = street-.08
      tiers.forEach((t,k) => {
        const last = k === tiers.length-1
        const r = lot({ring:frame.local(t.rings[0]),edges:t.edges?.[0],covers:k === 0 ? b.covers : null,gaps:k === 0 ? b.gaps : null,base,top:t.top,ground:k === 0,type,
          district:near,color:st.wall,key:(b.id >>> 5)%1000003+11,seed:(b.id >>> 2)%999983+7057*k,free:last,serial:serial++,coat:st.coat,kind:st.kind})
        // Roof fittings need a roof close to its bounding box.
        if (last && st.fill < .78) r.low = true
        r.skin = st.skin
        r.lift = st.lift
        r.party = st.party
        // A trading building's ground floor: shops all along its streets.
        r.trade = k === 0 && trades(b)
        if (lots.length) lots.at(-1).upper = r
        lots.push(r)
        base = t.top
      })
      kit.lots = lots
      const top = lots.at(-1)
      // Downtown, a trading tower keeps shops all along its streets but
      // for its front door, a lit lobby on its widest street face.
      const ground = lots[0]
      if (band === 0 && ground.trade && (type === 'office' || type === 'glass')) {
        const door = ground.faces.filter(f => f.street && !f.blank && f.width >= 8 && f.gap <= 14 && !f.tenant)
          .sort((a,b) => b.width-a.width)[0]
        if (door) {
          ground.downtown = true
          door.lobby = true
        }
      }
      if (groundOnly) {
        for (const r of lots) r.palette = paints(r)
        blankly(() => {
          signs(kit,lots,street,band)
          shopLights(kit)
          entrances(kit)
        })
        return {lots,crowned:false}
      }
      blankly(() => {
        signs(kit,lots,street,band)
        shells(kit)
        plinth(kit,street)
        oriels(kit,street)
        // The string courses and attic bands carry the storeys' lines
        // as far as the piers do, so a block keeps its lines when its
        // middle-distance detail goes.
        kit.far = range => range >= 200 && range < 380 ? 400 : range
        masonry(kit)
        kit.far = 1
        trim(kit,street)
        quoins(kit,street)
        curtain(kit,street)
        // No fire escapes: the city hangs them only on free walk-up and
        // loft lots, so those are shown to it as built over for this step.
        const free = lots.map(r => r.free)
        for (const r of lots) if (r.type === 'home' || r.type === 'mill') r.free = false
        residents(kit)
        lots.forEach((r,k) => r.free = free[k])
        // The market's shopfronts, and where their lit bays are.
        shopLights(kit)
        entrances(kit)
        terraces(kit,lots)
        if (crowned(top,street)) crown(kit,top)
      })
      return {lots,crowned:crowned(top,street)}
    },
    // The coarse drawing joins the tile's trim; the rest become layers
    // shown within their reach.
    finish(solid) {
      const layers = []
      const names = new Set([...kit.batches.keys(),...kit.layers.keys()])
      for (const name of names) {
        const b = kit.batches.get(name)
        const geometry = b?.indexCount ? b.geometry() : null
        if (name === 'coarse') {
          if (geometry) into(solid,geometry)
          const direct = kit.layers.get(name)
          if (direct) append(solid,direct)
          continue
        }
        if (name === 'market' || name === 'posters') {
          if (!geometry) continue
          geometry.computeBoundingSphere()
          layers.push({name,geometry,reach:name === 'market' ? reach.mid : reach.signs,shadow:false})
          continue
        }
        const layer = kit.layers.get(name) ?? new Layer()
        if (geometry) into(layer,geometry)
        const g = layer.geometry()
        if (g) layers.push({name:'fine',geometry:g,reach:reach[name] ?? reach.near,shadow:false})
      }
      return {layers,solids:kit.solids,markers:kit.markers,lights:kit.lights}
    }
  }
}

// Append one island layer to another.
function append(layer,from) {
  const n = from.n, base = layer.n
  layer.grow(n,from.ni)
  layer.pos.set(from.pos.subarray(0,3*n),3*base)
  layer.nrm.set(from.nrm.subarray(0,3*n),3*base)
  layer.col.set(from.col.subarray(0,3*n),3*base)
  layer.srf.set(from.srf.subarray(0,3*n),3*base)
  layer.uv.set(from.uv.subarray(0,2*n),2*base)
  for (let i = 0; i < from.ni; i++) layer.idx[layer.ni+i] = from.idx[i]+base
  layer.ni += from.ni
  layer.n += n
}

// Append a Batch geometry to an island Layer.
export function into(layer,g) {
  const p = g.attributes.position.array, nr = g.attributes.normal.array, c = g.attributes.color.array
  const s = g.attributes.surface.array, uv = g.attributes.uv.array, index = g.index.array
  const n = p.length/3, base = layer.n
  layer.grow(n,index.length)
  layer.pos.set(p,3*base)
  layer.uv.set(uv,2*base)
  layer.srf.set(s,3*base)
  for (let i = 0; i < 3*n; i++) {
    layer.nrm[3*base+i] = Math.round(nr[i]/32767*127)
    layer.col[3*base+i] = Math.round(Math.min(1,c[i])*255)
  }
  for (let i = 0; i < index.length; i++) layer.idx[layer.ni+i] = index[i]+base
  layer.ni += index.length
  layer.n += n
}
