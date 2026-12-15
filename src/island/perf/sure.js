// A tile whose build fails is still drawn, by the far tier, and the far
// tier has no colliders: the player would pass through every building
// that stands on it. So a tile's build is asked again, once, and a tile
// that fails again is made solid from the far tier's own boxes for its
// buildings (perf/solid.js, in a worker). It stays that way, drawn far
// and solid, until the player has left it behind; coming back asks anew.
//
// A tile's state: 'loading' while its build is asked (the first time or
// again), then whatever arrived() makes of it; or 'failing' while its
// boxes are asked, then 'solid', or 'failed' if those fail too.
export const RETRIES = 1

// build(tile): a promise of the tile's data.
// boxes(tile): a promise of its far boxes, 7 numbers each.
// live(tile): whether the tile is still wanted; one let go is left alone.
// arrived(tile, data): the build came back.
// solid(tile, shapes): make these boxes the tile's colliders.
// log(text): told of every failure.
// Returns {ask(tile), failed(tile, error)}: failed is also for a build
// that came back but could not be put in the scene.
export function sure({build,boxes,live,arrived,solid,log = text => console.warn(text),retries = RETRIES}) {
  const why = error => String(error?.message ?? error).split('\n')[0]
  function ask(tile) {
    tile.state = 'loading'
    build(tile).then(data => { if (live(tile)) arrived(tile,data) },error => { if (live(tile)) failed(tile,error) })
  }
  function failed(tile,error) {
    tile.failures = (tile.failures ?? 0)+1
    if (tile.failures <= retries) {
      log('Island tile '+tile.key+' could not be built ('+why(error)+'): asked again')
      return ask(tile)
    }
    tile.state = 'failing'
    boxes(tile).then(shapes => {
      if (!live(tile)) return
      solid(tile,shapes)
      tile.state = 'solid'
      log('Island tile '+tile.key+' could not be built ('+why(error)+'): drawn far, solid from '+shapes.length/7+' far boxes')
    },again => {
      if (!live(tile)) return
      tile.state = 'failed'
      log('Island tile '+tile.key+' could not be built ('+why(error)+') and has no far boxes ('+why(again)+'): it is not solid')
    })
  }
  return {ask,failed}
}

// Whether a tile has come to rest: shown, or failed and dealt with.
export const settled = tile => tile.state === 'shown' || tile.state === 'solid' || tile.state === 'failed'
