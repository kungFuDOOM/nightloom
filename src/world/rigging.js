import { Batch, rng } from './batch.js'
import { hardware } from './rigging/hardware.js'
import { strings } from './rigging/strings.js'

export function rigging(ctx) {
  const b = new Batch()
  const spans = hardware(ctx, b)
  const steel = b.build(ctx, { name: 'Rooftop aerials · coax, cleats & steel' })
  const {sockets, bulbs, cable, glow} = strings(ctx, spans, rng(6432))
  // From the next block the glass and brass are less than a pixel wide.
  // Keep the cord and the warm points visible farther out.
  ctx.tick((_,dt,camera) => {
    const {x,y,z} = camera.position
    const d2=(x-14)**2 + (y-3)**2 + (z-16)**2
    sockets.visible = bulbs.visible = d2 < 90**2
    cable.visible = glow.visible = d2 < 164**2
    steel.visible = d2 < 185**2
  })
}
