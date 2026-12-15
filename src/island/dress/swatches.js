// The colours each kind's instances are tinted by (they multiply the
// model's own), picked by the tone of each instance. Plain data, read in
// the tile workers.
export const swatches = {
  // Street trees at the turn of the season: mostly deep greens, some
  // going gold and rust, the odd red maple.
  tree:[[.55,.95,.5],[.48,.85,.55],[.62,1,.45],[.5,.8,.62],[.72,.95,.42],[1.15,.95,.4],[1.2,.7,.38],[.6,.9,.58],[1.1,.5,.42],[.45,.75,.5]],
  lamp:[[1,1,1]],
  pool:[[1,.72,.42],[1,.78,.5],[1,.68,.4]],
  signal:[[1,1,1]],
  'park-lamp':[[1,1,1]],
  // The home map's park: its bench timbers (two paints), its drifts' two
  // greens and six blooms, and its leaf fall, each hue's litter colour
  // mixed .58 into the turf (downtown/park/ground.js).
  'garden-lamp':[[1,1,1]],'garden-lamp-tall':[[1,1,1]],'garden-bin':[[1,1,1]],
  'garden-bench':[[1,1,1],[.71,1.23,1.32]],
  bandstand:[[1,1,1]],
  // Picnic cloths: red, blue, yellow, white, violet.
  'garden-picnic':[[.91,.33,.25],[.36,.56,.82],[.96,.83,.37],[.95,.94,.89],[.71,.54,.88]],
  'garden-shrub':[[1,1,1],[.85,1.05,.9],[1.1,1,.8],[.9,.95,1.05]],
  drift:[[1,1,1],[1,1,1],[1.37,1.13,1.16]],
  'drift-bloom':[[0.91,0.416,0.541],[0.949,0.627,0.235],[0.706,0.541,0.878],[0.957,0.827,0.369],[0.91,0.333,0.247],[0.953,0.937,0.886]],
  'drift-leaves':[[1,1,1],[.92,1.04,.9],[1.08,1.02,.88]],
  litter:[[0.651,0.596,0.298],[0.612,0.502,0.275],[0.541,0.427,0.275],[0.486,0.427,0.314],[0.533,0.584,0.275],[0.443,0.525,0.29],[0.576,0.408,0.267],[0.651,0.612,0.267],[0.478,0.58,0.369],[0.49,0.412,0.322]],
  steam:[[1,1,1]],
  walk:[[1,1,1]],
  shrub:[[1,1,1],[.85,1.05,.9],[1.1,1,.8],[.9,.95,1.05]],
  bed:[[1,1,1]],
  // Tulip red, marigold, white, violet, pink.
  bloom:[[.95,.25,.3],[1,.68,.2],[.98,.96,.92],[.6,.4,.85],[1,.55,.7]],
  'park-arch':[[1,1,1],[.95,.92,.9]],promenade:[[1,1,1]],stairs:[[1,1,1]],barrier:[[1,1,1]],
  cafe:[[1,1,1],[.9,1.1,1],[1.2,.9,.8]],
  // Umbrella colours: yellow, red, blue, green.
  cart:[[1,.85,.35],[.9,.3,.25],[.3,.45,.85],[.35,.7,.45]],
  scaffold:[[1,1,1],[.9,.95,1.1],[1.05,1,.92]],
  // Plain banners: deep blue, brick red, bottle green, gold, white.
  fountain:[[1,1,1]],'bow-bridge':[[1,1,1]],
  hydrant:[[1,1,1]],bin:[[1,1,1]],rack:[[1,1,1]],bench:[[1,1,1]],shelter:[[1,1,1]],
  newsstand:[[1,1,1]],newsbox:[[1,1,1]],mailbox:[[1,1,1]],subway:[[1,1,1]],planter:[[1,1,1]],bollard:[[1,1,1]],
  // Shed paint: site green, deep blue, plain grey.
  shed:[[1,1,1],[.7,.85,1.25],[1.1,1.05,1]],
  // The island's old grey rock, some mossy.
  rock:[[1,1,1],[.92,.95,.9],[1.05,1,.98],[.85,.9,.84]],
  // The city's five escape finishes (their iron over the model's own): slate, teal, red, plum, blue-grey.
  stoop:[[1,1,1],[.9,.85,.85],[1.1,1,.92],[.8,.72,.7]],
  // Sign bands and awnings in shop colours: no words, no marks.
  shopfront:[[.85,.25,.22],[.2,.45,.4],[.95,.75,.3],[.25,.3,.55],[.95,.95,.9],[.55,.2,.35],[.3,.55,.6],[.9,.5,.25]],
  awning:[[.78,.18,.2],[.18,.42,.32],[.2,.25,.5],[.85,.6,.2],[.55,.15,.3],[.25,.5,.55],[.7,.7,.66],[.9,.42,.2]]
}

// Instances (see common.js) to the seam's groups: column-major matrices
// and the tint of each, for one kind.
export function group(kind,data,stride,extra=null) {
  const n = data.length/stride, matrices = new Float32Array(16*n), colors = new Float32Array(3*n)
  const sw = swatches[kind] ?? [[1,1,1]]
  for (let k = 0; k < n; k++) {
    const o = k*stride, m = 16*k
    const x = data[o], y = data[o+1], z = data[o+2], yaw = data[o+3], sx = data[o+4], sy = data[o+5], sz = data[o+6]
    const c = Math.cos(yaw), s = Math.sin(yaw)
    // R_y(yaw) * S: columns are the turned, scaled axes.
    matrices[m] = c*sx; matrices[m+2] = -s*sx
    matrices[m+5] = sy
    matrices[m+8] = s*sz; matrices[m+10] = c*sz
    matrices[m+12] = x; matrices[m+13] = y; matrices[m+14] = z; matrices[m+15] = 1
    // The spare bottom row carries an instance's extra numbers, if any.
    if (extra) { matrices[m+3] = extra[3*k]; matrices[m+7] = extra[3*k+1]; matrices[m+11] = extra[3*k+2] }
    if (kind === 'tree') {
      // Not a tint: the study, the hue and the light, read on the page.
      const t = data[o+7], form = Math.floor(t+1e-4), hue = Math.floor((t-form)*100+1e-3)
      const light = .9+Math.round((t-form-hue/100)*10000)/99
      colors[3*k] = form; colors[3*k+1] = hue; colors[3*k+2] = light
      continue
    }
    // The city's pavement: its tone itself (concrete.js layOut).
    if (kind === 'pavement') { colors.fill(data[o+7],3*k,3*k+3); continue }
    const tint = sw[Math.min(sw.length-1,Math.floor(data[o+7]*sw.length))]
    colors[3*k] = tint[0]; colors[3*k+1] = tint[1]; colors[3*k+2] = tint[2]
  }
  return {kind,matrices,colors}
}
