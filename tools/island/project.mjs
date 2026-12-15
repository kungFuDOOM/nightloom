// A local metric frame for the island: east and north on the plane that
// touches the earth at the origin (WGS 84), then turned so the street grid
// runs along the axes. Over the island's 21 km this is within centimetres
// of true distances.
//
// x runs up the avenues (uptown), z across them toward the East River, y up.
// With y up this is the game's own right-handed frame.
const A = 6378137, F = 1/298.257223563, E2 = F*(2-F)
const rad = d => d*Math.PI/180

function ecef(lon,lat) {
  const p = rad(lat), l = rad(lon), s = Math.sin(p), n = A/Math.sqrt(1-E2*s*s)
  return [n*Math.cos(p)*Math.cos(l),n*Math.cos(p)*Math.sin(l),n*(1-E2)*s]
}

// East and north in metres from (lon0,lat0).
export function tangent(lon0,lat0) {
  const o = ecef(lon0,lat0), p = rad(lat0), l = rad(lon0)
  const east = [-Math.sin(l),Math.cos(l),0]
  const north = [-Math.sin(p)*Math.cos(l),-Math.sin(p)*Math.sin(l),Math.cos(p)]
  return (lon,lat) => {
    const q = ecef(lon,lat), d = [q[0]-o[0],q[1]-o[1],q[2]-o[2]]
    return [d[0]*east[0]+d[1]*east[1]+d[2]*east[2],d[0]*north[0]+d[1]*north[1]+d[2]*north[2]]
  }
}

// bearing: the avenues' direction in radians east of true north. shift:
// metres subtracted after turning, to put a chosen point at the origin.
export function frame(lon0,lat0,bearing,shift=[0,0]) {
  const plane = tangent(lon0,lat0), s = Math.sin(bearing), c = Math.cos(bearing)
  return (lon,lat) => {
    const [e,n] = plane(lon,lat)
    return [e*s+n*c-shift[0],e*c-n*s-shift[1]]
  }
}

// The grid's bearing, from the direction of every footprint edge on the
// east-north plane, folded into a right angle and weighted by length. The
// returned angle (radians, in [0,pi/2)) is the peak of that histogram.
export function gridBearing(rings) {
  const bins = new Float64Array(900)
  for (const ring of rings) {
    for (let i = 0, n = ring.length, j = n-2; i < n; j = i, i += 2) {
      const de = ring[i]-ring[j], dn = ring[i+1]-ring[j+1]
      const len = Math.hypot(de,dn)
      if (len < 2) continue
      let bearing = Math.atan2(de,dn)*180/Math.PI
      bearing = ((bearing%90)+90)%90
      bins[Math.floor(bearing*10)%900] += len
    }
  }
  // Smooth over a degree each way, wrapping round the right angle.
  let best = 0, at = 0
  for (let k = 0; k < 900; k++) {
    let sum = 0
    for (let d = -10; d <= 10; d++) sum += bins[(k+d+900)%900]*(1-Math.abs(d)/11)
    if (sum > best) { best = sum; at = k }
  }
  return (at+.5)/10*Math.PI/180
}
