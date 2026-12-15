import { Batch } from './batch.js'
import { tea } from './garden/tea.js'
import { textiles } from './garden/textiles.js'
import { planting } from './garden/flora.js'
import { glasshouse } from './garden/glasshouse.js'
import { beds } from './garden/beds.js'

export function garden(ctx) {
  const b = new Batch().push(0,-2.55,0)
  const flora = planting()
  const glass = glasshouse(ctx,b,flora)
  const paper = beds(ctx,b,flora)
  const laundry = textiles(ctx,b)
  const structure = b.indexCount
  const porcelain = tea(ctx,b)
  const garden = b.pop().build(ctx,{name:'The rooftop garden'})
  const {stems,leaves} = flora.build(ctx)

  // All casts are baked before the first tick. At altitude the slim
  // trellises and glinting glass still read behind the neighbouring roofs.
  ctx.tick((t,dt,camera) => {
    const p = camera.position
    const d = (p.x-31)**2 + (p.y+1)**2 + (p.z+2)**2
    const near = d < 95**2
    paper.visible = porcelain.visible = near
    garden.geometry.setDrawRange(0,near ? garden.geometry.index.count : structure)
    leaves.visible = stems.visible = d < 132**2
    laundry.visible = d < 166**2
    garden.visible = glass.visible = d < 215**2
  })
}
