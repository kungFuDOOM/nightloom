// Site coordinates are ground-floor parcel centers. The old lofts still
// have their painted side walls, newer signs face the train or an avenue.
const rooftop = [
  [-298,-16,'+x'],
  [271.5,425.5,'-z'],
  [.5,279,'-z'],
  [237.5,90,'-x']
]
const blade = [
  [-52,306.5,'+x','ROLL'],
  [-152,309,'+z','Coda'],
  [12,368,'+x','HOTEL'],
  [-216,-97,'-z','CRAB'],
  [-152,503.5,'-z','JAZZ'],
  [-215.5,164,'+x','BIKES'],
  [258,294,'-z','OPTIC'],
  [340,12,'+z','FLORIST']
]
const wall = [
  [-214.5,16,'+x'],
  [-300,133,'+x'],
  [-234,238.5,'-x'],
  [-300.5,-68,'+z'],
  [242.5,-15,'-x'],
  [-317.5,384.5,'+z']
]
const poster = [
  [-214.5,384,'+x'],
  [-7,430,'-z']
]

export function locate(lots) {
  function facades(sites) {
    return sites.map(([x,z,dir])=>lots.find(r=>r.ground&&r.x===x&&r.z===z)?.faces.find(f=>f.dir===dir))
  }
  const sites={rooftop:facades(rooftop),blade:facades(blade),wall:facades(wall),poster:facades(poster)}
  for (const f of sites.rooftop) if (f && f.r.free && !f.r.low) f.r.board=f.dir
  for (const f of [...sites.wall,...sites.poster]) if (f) f.blank=true
  sites.blade.forEach((f,i)=>{ if(f) f.tenant=blade[i][3] })
  return sites
}
