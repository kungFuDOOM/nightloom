// Lay out the planned buildings. Setbacks of one building share its
// window modules and trim; only the uppermost slab carries the roof.
export function raise(p, plan) {
  const built = []
  for (const h of plan.houses) {
    const [type,color,accent,kind] = h.skin
    const [l,n,r,f] = h.rect
    const last = h.role !== 'tower'
    const m = p.mass(l,n,r,f,h.top,type,color,{
      accent, kind, familySeed:h.familySeed, base:h.base,
      roof:last, shop:h.role !== 'rear' && h.base === undefined, mural:h.role === 'flats'
    })
    h.mass = m
    built.push(m)
  }
  return built
}
