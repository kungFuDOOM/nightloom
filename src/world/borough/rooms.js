import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { brushes, finish } from './rooms/paint.js'
import { homes } from './rooms/homes.js'
import { studios } from './rooms/work.js'

// Row 0 at the bottom. Physical aperture widths relative to a height of 100.
// Rows 0–2 fit the narrow double-hung sashes. Then apartments, converted
// mills, hotels, ribbon windows and the narrow bays of a curtain wall.
const widths = [68, 68, 68, 90, 132, 84, 175, 79]
const scenes = [...homes, ...studios]
const columns = 12, rows = widths.length
const cell = 112, margin = 4
const side = cell-2*margin

export function rooms() {
  const canvas = document.createElement('canvas')
  canvas.width = cell*columns
  canvas.height = cell*rows
  // Keep thousands of tiny path fills on the CPU, then upload once.
  // The glazing shader reads lamp strength from the painted colours.
  const c = canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const p = brushes(c)
  p.ink = '#211930'
  for (let row=0; row<rows; row++) {
    p.w = widths[row]
    for (let col=0; col<columns; col++) {
      const id = row*columns+col
      p.random = rng(16921+id*1009)
      c.save()
      c.translate(col*cell,(rows-1-row)*cell)
      c.beginPath()
      c.rect(0,0,cell,cell)
      c.clip()
      c.translate(margin,margin)
      c.scale(side/p.w,side/100)
      scenes[id](p)
      finish(p)
      c.restore()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 2
  return texture
}
