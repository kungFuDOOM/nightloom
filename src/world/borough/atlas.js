// Shared paintings belong to one stage. Both riverbanks can set up their
// own materials and independently batch the same painted tiles.
export function atlas(ctx, paint) {
  const plates=ctx.plates??=new Map()
  if (!plates.has(paint)) plates.set(paint,paint(ctx))
  return plates.get(paint)
}
