// The island's walls at the old city's depth of colour. Measured against
// the old streets, Midtown's walls are paler and greyer at every level of
// light, in shade as in sun: its pale stone and buff brick, lit by an
// orange sun and a blue sky, fall toward grey where the old city's red
// brick stays red. The walls' colour is pushed away from its own grey by
// a fixed amount after the light is summed, glass left as it is, so
// both lit and shaded masonry carry the old city's saturation.

// How far from grey (1 leaves the walls as they are).
export const CHROMA = 1.2

// After dark, further: the old city's night is a deep, saturated blue, and
// the island's taller night walls fall toward grey-blue without it (and
// fill more of a night view than the old city's, which shows sky and river).
export const NIGHT_CHROMA = 1.9

export const chromaGlsl = (amount,dark = amount) => /* glsl */`
  {
    float grey=gray(lit);
    float push=mix(${amount.toFixed(3)},${dark.toFixed(3)},night);
    lit=max(vec3(0.),grey+(lit-grey)*mix(1.,push,strength*(1.-glass)));
  }
`

// The finish to put ahead of the walls' own (a capture build can try
// another amount, ?ichroma=, or another after dark, ?inight=).
export function wallFinish(amount = CHROMA,dark = NIGHT_CHROMA) {
  if (typeof __CAPTURE__ !== 'undefined' && __CAPTURE__ && typeof location !== 'undefined') {
    const q = new URLSearchParams(location.search)
    if (q.has('ichroma')) dark = amount = +q.get('ichroma')
    if (q.has('inight')) dark = +q.get('inight')
  }
  return (amount !== 1 || dark !== 1) && amount > 0 ? chromaGlsl(amount,dark) : ''
}
