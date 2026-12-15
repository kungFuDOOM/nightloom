// The East River crossings and the harbour pieces, from ../water. They are
// longer than any tile and lead out over the water, so they stand whole
// from the start: their decks, towers and cables join the game's fixed
// solids (ramps keep their slope) and each crossing switches between its
// full model and its far blocks by the camera's distance on its own.
import {harbour} from '../water/index.js'

export const crossings = {
  id:'east-river-crossings',
  name:'East River crossings',
  // A land tile at the Brooklyn Bridge's Manhattan approach.
  at:[-4420,900],
  suppress:false,
  // The painted rivers replace the island's own water.
  build(api) {
    const {sea,land} = harbour(api.ctx,{water:false,tier:api.far,build:api.build,collide:api.collide})
    return {sea,land}
  }
}
