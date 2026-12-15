// Lift painted marks and projected shadows just off their support.
// The main camera can use reversed Z. A positive bias then brings the
// mark towards the eye. Light-space passes use their own depth state.
export function surfaceOffset(ctx,factor=.6,units=2) {
  const sign=ctx.renderer?.capabilities?.reversedDepthBuffer ? 1 : -1
  return {polygonOffset:true,polygonOffsetFactor:factor*sign,polygonOffsetUnits:units*sign}
}
