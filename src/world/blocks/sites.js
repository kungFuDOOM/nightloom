import {additions} from './zoning.js'
import {rng} from '../batch.js'

// Lots along the avenues share party walls. The shorter cross-street rows
// give way to open courts, machine shops and loading yards near the water.
export function parcels() {
  const plans = new Map()
  function block(k,n) {
    const x0 = -16+k*82, x1 = x0+56
    const z0 = n === -1 ? -110 : -29+n*74, z1 = z0+(n === -1 ? 55 : 54)
    const list = []
    const seed = (k+13)*77413+(n+7)*49157
    plans.set([k,n].join(','),list)
    return function lot(id, use, color, top, left, right, far, front, details = {}) {
      // Four cardinal flags, from the point of view of a viewer in the street.
      const x = (left+right)/2, z = (far+front)/2
      const dist = Math.hypot(x-9,z)
      const r = {
        id, use, color, top, x,z, dist,
        w:right-left, d:front-far,
        seed:seed+list.length*5431, near:dist<83,
        street:{'-x':left-x0<1,'+x':x1-right<1,'-z':far-z0<1,'+z':z1-front<1},
        ...details
      }
      additions(r,k,n,list.length)
      // Leave the diagonal flyover clear of the chimneys and the roofline.
      if (left+far < -219 && right+front > -285) {
        r.low = true
        r.tower = null
        r.tank = r.stack = false
        r.top = Math.min(r.top,-2.5)
      }
      list.push(r)
    }
  }

  // Canal piers. Keep the view from the near parapet low and long.
  let put = block(0,-1)
  put('Blue hoist','yard',0x8c6d74,-8.8, -16,8.5,-78,-55,{low:true, dock:'+z'})
  put('Electric wire','mill',0x755165,-6.7, 12,40,-74,-55.5,{low:true, dock:'+z'})
  put('Foundry row','mill',0x92625b,-5.7,-16,2,-110,-82,{tank:true})
  put('Twine','yard',0x916968,-10.7, 2.2,23,-110,-90,{low:true,wall:'-z',mark:10})
  put('Dry stores','yard',0xa07860,-7.6, 23.1,40,-109,-83,{low:true})

  put = block(-1,-1)
  put('Baths','mill',0x9b5852,-5.8,-64,-42,-83,-55,{escape:'+z',blade:'+x',lamp:4,retail:'+x',awning:10})
  put('Pine crate','yard',0x734455,-10.7,-98,-75,-76,-55,{dock:'+z'})
  put('Cooperage','yard',0xb68562,-8.6,-98,-70,-110,-84)
  put('Wick','mill',0x81515a,-6.4,-65,-42,-110,-85,{stack:true,wall:'+x',mark:7})
  put('Coal sheds','yard',0x665367,-13,-75,-64,-72,-56,{low:true})

  put = block(1,-1)
  put('Old ferry','mill',0x8c555b,-3.7,66,85,-79,-55,{wall:'-x',mark:3})
  put('Launch','yard',0x806d79,-7.8,85.2,101,-75,-55)
  put('Launderers','mill',0xb57b60,1.6,101.3,122,-85,-55,{stack:true,wall:'+z',mark:8})
  put('Ice works','mill',0x94626d,0.6,66,89,-110,-82,{tank:true})
  put('Alterations','home',0xaf806c,-4.5,92,103,-110,-88)
  put('Lace','mill',0x865063,-0.8,103.2,122,-110,-91)

  // Along the south avenue. A row of deep tenements with an offset shop.
  put = block(-1,0)
  put('The dye works','mill',0x975758,4.4,-64,-42,-29,-10.2,{
    wall:'+x',mark:1,tank:true, dock:'+x',parapet:'step'
  })
  put('Little pool','home',0xad7959,-5.25,-63,-43.4,-10.1,0.5,{
    blade:'+x',lamp:0,retail:'+x',awning:0
  })
  put('The sparrows','home',0x974c46,0.1,-63.4,-42,0.6,13.8,{
    escape:'+x',stoop:'+x',bonnet:'arch'
  })
  put('January','home',0x855660,5.5,-61.5,-42,13.9,25,{
    retail:'+x', awning:1, parapet:'crown',bonnet:'hood'
  })
  put('Carbon','mill',0x72505f,-4.7,-98,-73,-29,-5)
  put('Wide awake','yard',0x715963,6.1,-94,-68,-1,16.5,{
    board:'+x',poster:0,retail:'-x',awning:20
  })
  put('Barley','mill',0x935a52,-2.9,-98,-70,16.7,25,{escape:'+z'})

  // Garden side. A light ceramic corner and two red brick rental houses.
  put = block(1,0)
  put('Alhambra','deco',0xcda285,5.8,66,85.5,-29,-11.6,{
    blade:'-x',lamp:1,retail:'-x',awning:2,parapet:'sun'
  })
  put('Marlowe','home',0x865259,1.65,66,84,-11.5,4.8,{
    escape:'-x',stoop:'-x',bonnet:'arch'
  })
  put('Page','home',0x994d43,-2.1,66.4,82.2,4.9,14.6,{
    retail:'-x',awning:3,blade:'-x',lamp:2
  })
  put('Upstairs','home',0xb28365,0.45,66,83.7,14.7,25,{
    escape:'-x',retail:'-x',awning:4,bonnet:'hood'
  })
  put('Dyehouse','mill',0x765566,8.15,85.7,105.5,-29,-10,{
    wall:'+z',mark:2,stack:true
  })
  put('Paper rolls','mill',0x9d685c,4.2,106,122,-29,-7.2)
  put('Pantry','mill',0xa46954,-2.3,85,106.2,15.4,25,{escape:'+z'})
  put('Machine parts','yard',0x715766,4.65,110,122,-4,25,{tank:true})

  // East across the narrow street. Recessed court draws the eye from
  // two smaller houses to the broad sign wall behind.
  put = block(0,1)
  put('The copper bay','home',0x954c46,1.7,-16,-4,45,66,{
    stoop:'-z',escape:'-z',bonnet:'arch',parapet:'crown'
  })
  put('Night owl','home',0xbe977a,-2.6,-3.9,8,45.3,64,{
    blade:'-z',lamp:5,retail:'-z',awning:5,bonnet:'hood'
  })
  put('Walk-in','yard',0x6e5962,-12.8,8.1,21.4,50,63.4,{low:true,dock:'-z'})
  put('Turner','mill',0x885058,0.25,21.6,40,45,64.3,{
    escape:'-z',retail:'-z',awning:6,blade:'+x',lamp:3,parapet:'step'
  })
  put('Citrus','mill',0x9a6056,5.4,-4.1,25,80.3,99,{
    wall:'-z',mark:0,tank:true
  })
  put('Copley','home',0xa87261,-0.4,-16,-4.3,74,99,{escape:'-x'})
  put('Glass studio','deco',0xad7c6b,2.65,25.2,40,74.1,99)

  // The clock faces a small paved square. Keep the lower part of the
  // tower itself legible in three-quarter view from the roofs.
  put = block(-1,1)
  put('Small hours','home',0x984f50,-4.2,-98,-82,45,63,{escape:'-z',court:'+x'})
  put('Keep time','mill',0x896254,-1.15,-98,-82,64,83.2,{stack:true})
  put('Clock cafe','home',0x89595c,-7.4,-53,-42,45,60.5,{retail:'-z',awning:7,court:'-x'})
  put('Town hall','deco',0xb88e70,-3.35,-53,-42,70.3,87)
  put('Horse car','yard',0x695268,-9.8,-97,-56,86.6,99)

  put = block(1,1)
  put('Glazing','mill',0x975860,-1,66,88,45,66,{escape:'-z'})
  put('Gusset','mill',0x795662,7.6,91,122,45,67.9,{
    wall:'-z',mark:4,stack:true
  })
  put('Side B','mill',0x7c4d50,13.9,66,89.4,74,99,{board:'-x',poster:1})
  put('Hot rods','yard',0xa16e65,-7.6,89.6,103,82,99)
  put('Sullivan','home',0x906154,3.8,103.2,122,76,99,{tank:true,retail:'+z',awning:21})

  // Across the service lanes the eaves rise, then break for the towers.
  put = block(-1,2)
  put('Bandshell','deco',0xb58065,9.3,-98,-78.6,119,144,{board:'-z',poster:2})
  put('The tailor','mill',0x804855,11.9,-75,-57,119,143,{wall:'-z',mark:5})
  put('Bandbox','home',0xaf8568,-1.2,-56.9,-42,119,144,{escape:'+x'})
  put('Ballroom','deco',0xaf7770,24,-98,-74,150,173,{tank:true})
  put('The Arbour','home',0x92565c,7.3,-73.9,-61,152,173)
  put('Shortwave','mill',0xb37557,13.4,-60.9,-42,150,173,{blade:'+x',lamp:6,retail:'+x',awning:8})

  put = block(1,2)
  put('Outpost','deco',0xb48d83,12,66,94.2,119,139,{board:'-z',poster:3})
  put('Flour','mill',0x884550,18.7,96,122,119,145,{wall:'-z',mark:6,tank:true})
  put('Grove hotel','home',0x9f624d,28.3,66,88,145,173,{
    blade:'-x',lamp:7,retail:'-x',awning:9,parapet:'crown'
  })
  put('Marble','deco',0xc09779,41.5,93,122,148,173,{parapet:'sun'})

  put = block(-1,3)
  put('Sable','mill',0x914755,14.6,-98,-77.5,193,217,{tank:true})
  put('Sable annex','mill',0x835663,1.9,-77.4,-65,193,217)
  put('Split peak','deco',0xba866c,53.8,-64.9,-42,193,219,{parapet:'sun'})
  put('Ward','home',0xa07068,13.6,-98,-82,225,247)
  put('High note','deco',0x976053,50.7,-79.5,-53.1,221,247,{
    tank:true,parapet:'crown',belfry:true
  })
  put('Mezzanine','home',0x8e544a,25.3,-53,-42,228,247,{wall:'+x',mark:9})

  for (const [k,n] of [[-2,-1],[-2,0],[2,-1],[2,0],[-2,3],[0,3],[2,3]]) {
    put = block(k,n)
    const random=rng(209+37*n+173*k), between=(a,b)=>a+(b-a)*random()
    const choose = a=>a[Math.floor(a.length*random())]
    const z0=n===-1?-110:-29+n*74, z1=z0+(n===-1?55:54)
    const x0=-16+82*k
    const xSplit=x0+between(17,34), alley=between(2,6)
    for (const rear of [false,true]) {
      const cuts= rear?[x0,xSplit,x0+56]:[x0,x0+between(11,19),x0+between(32,42),x0+56]
      for (let j=1;j<cuts.length;j++) {
        const use=choose(n<0?['yard','mill','mill']:['home','home','mill','mill','deco'])
        const depth=between(18,27)-alley/2
        const color=choose([0xa06e62,0x8b615c,0x754556,0x8e5162,0x7a535a,0xb28870,0x96534b])
        const top = (n===-1?-4:0) + between(-5,n===3?38:15)+(rear?2:0)
        const tank = random()<.17, stack = !tank && use==='mill' && random()<.2
        put('Back lot '+k+' '+n+' '+j+(rear?' south':' north'), use, color, top, cuts[j-1]+(j===1?0:.14),cuts[j],
          rear?z1-depth:z0,rear?z1:z0+depth,{tank,stack})
      }
    }
  }
  return plans
}

const directions = [
  ['+z',0,1,0], ['+x',1,0,Math.PI*.5], ['-z',0,-1,Math.PI], ['-x',-1,0,-Math.PI*.5]
]

export function facades(r,block) {
  const {use,top,w,d} = r
  const home = use === 'home', mill = use === 'mill'
  const steel = mill || use === 'yard'
  const height = top+14.52
  const rows = Math.max(0,Math.round(height/(home ? 3.08 : steel ? 3.86 : 3.49)))
  const floor = height/Math.max(1,rows)
  const wh = floor * (home ? .64 : mill ? .63 : steel ? .52 : .69)
  const sills = Array.from({length:rows},(_,i)=>-14.89 + i*floor+(floor-wh)*.5)
  const random = rng(r.seed)
  const spacing = home ? 2.52+.46*random() : steel ? 4+.91*random() : 2.83
  const shape = steel ? 'steel' : r.bonnet === 'arch' ? 'arch' : 'home'
  const faces = []
  for (const [i,[dir,nx,nz,yaw]] of directions.entries()) {
    const seed = r.seed+i*54313
    const width = nx ? d : w, depth = nx ? w : d
    const street = r.street[dir]
    const cols = Math.max(2,Math.round((width-1.3)/spacing))
    const pitch = (width-(home?.8:1.18))/cols
    const ww = Math.min(pitch*(home?.49:steel?.67:.53),home?1.47:steel?3.45:1.6)
    const x = r.x+nx*depth/2, z = r.z+nz*depth/2
    // Hide the window trim only where a party wall really is shared.
    let chimney=-20
    if (!street) for(const q of block) {
      if (q===r) continue
      const dx = q.x-x, dz = q.z-z
      const gap = dx*nx+dz*nz-(nx?q.w:q.d)*.5
      const overlap = (width+(nx?q.d:q.w))*.5-Math.abs(dx*nz-dz*nx)
      if(gap>=-.01 && gap<2 && overlap>width*.58) chimney=Math.max(chimney,q.top)
    }
    const shared=chimney>-20
    const escape = dir === r.escape
    const letter = dir===r.wall ? 'wall' : dir===r.board ? 'board' : dir===r.blade ? 'blade' : undefined
    const design = letter==='wall' ? r.mark : letter==='board' ? r.poster : r.lamp
    const store = dir===r.retail ? 'retail' : dir===r.stoop ? 'stoop' : dir===r.dock ? 'dock' :
      dir===r.court ? 'entry' : !street ? null : steel ? (random()<.46?'shutter':'dock') :
      !r.retail && random()<.25 ? 'retail' : home && random()<.32 ? 'stoop' : 'entry'
    const occupied = letter!=='wall' && !shared && rows>0
    const details = occupied && (escape || (street && rows<9 && (r.near || random()<.21)))
    faces.push({r,dir,x,z,yaw,nx,nz,street,cols,ww,wh,sills,width,pitch,escape,seed,shape,
      letter,design,shared,chimney,store,occupied,details})
  }
  return faces
}
