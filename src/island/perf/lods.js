// A distance for one graphics setting: a number (the same for both), or
// {high, low}. Within `keep` metres the light setting's is never shorter
// than the full one's: the near ring is drawn alike on both settings, and
// only past it is the light one lighter. A setting without a distance has
// none (undefined).
export function reachOf(at,low,keep = 0) {
  if (typeof at !== 'object' || at === null) return at
  if (!low) return at.high
  return at.low === undefined ? undefined : Math.max(at.low,Math.min(at.high ?? 0,keep))
}
// The lighter models a kind of dressing brings for distance, read for one
// graphics setting: `lods` (a list) or `lod` (one, or a list), each
// {from, geometry}. `from` is the distance in metres the model takes over
// at, a number or {high, low} (read by reachOf, with `keep`); a setting
// without a distance keeps the model before it. `geometry` is a geometry
// or a function returning one. Returns [{from, geometry}], nearest first.
export function lodsOf(kind,low,keep = 0) {
  const list = kind.lods ?? (kind.lod ? [kind.lod].flat() : [])
  return list.map(l => ({from:reachOf(l.from,low,keep),geometry:l.geometry}))
    .filter(l => l.from > 0 && l.geometry)
    .map(l => ({from:l.from,geometry:typeof l.geometry === 'function' ? l.geometry() : l.geometry}))
    .sort((a,b) => a.from-b.from)
}
