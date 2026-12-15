// Collision parity over the island: what is drawn against what the player
// collides with, tile by tile, in both directions.
//
//   node tools/island/hits/run.mjs [--tiles all|i,j;i,j...] [--jobs N] [--out file.json] [--per m2]
//
// Prints square metres by category, by owner and by facing: drawn surfaces
// with no collider within half a metre ("uncovered"), and collider faces
// with nothing drawn within half a metre ("phantom"), as shares of all that
// is drawn and all that collides, and the worst places. See measure.mjs for
// the method and check.mjs for what counts.
import {fork} from 'node:child_process'
import {writeFileSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {cpus} from 'node:os'

const arg = (name,fallback) => { const k = process.argv.indexOf('--'+name); return k > 0 ? process.argv[k+1] : fallback }
if (process.argv.includes('--help')) {
  console.log(readFileSync(fileURLToPath(import.meta.url),'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n'))
  process.exit(0)
}

// A worker: checks the tiles it is sent, one message each.
if (process.env.HITS_WORKER) {
  const {island} = await import('./gather.mjs')
  const {checkTile} = await import('./check.mjs')
  const isle = island()
  const per = +process.env.HITS_PER || 1
  process.on('message',({i,j}) => {
    let r = null
    try { r = checkTile(isle,i,j,[],{per}) } catch (e) { r = {i,j,error:String(e.stack || e)} }
    if (r && !r.error) {
      // Keep the worst places only.
      r.places = r.places.filter(p => p.area >= 4).sort((a,b) => b.area-a.area).slice(0,60)
      delete r.colliders
    }
    process.send(r ?? {i,j,missing:true})
  })
  process.send({ready:true})
} else {
  const {island} = await import('./gather.mjs')
  const which = arg('tiles','all')
  // Every tile of the data, and the cells off it the crossings and harbour reach.
  const tiles = which === 'all' ? (isle => [...isle.tiles.map(e => [e.i,e.j]),...isle.open])(island())
    : which.split(';').map(s => s.split(',').map(Number))
  const jobs = Math.max(1,Math.min(tiles.length,+arg('jobs',Math.max(1,Math.min(6,cpus().length-1)))))
  const out = arg('out',null)
  const began = Date.now()
  const queue = tiles.slice(), results = []
  await Promise.all(Array.from({length:jobs},() => new Promise(resolve => {
    const w = fork(fileURLToPath(import.meta.url),process.argv.slice(2),{env:{...process.env,HITS_WORKER:'1',HITS_PER:arg('per','1')}})
    const next = () => {
      const t = queue.shift()
      if (!t) { w.kill(); resolve(); return }
      w.send({i:t[0],j:t[1]})
    }
    w.on('message',m => {
      if (!m.ready) {
        results.push(m)
        if (m.error) console.error('tile',m.i,m.j,m.error)
        if (results.length%25 === 0) console.error(`${results.length}/${tiles.length} tiles, ${((Date.now()-began)/1000).toFixed(0)} s`)
      }
      next()
    })
    w.on('exit',code => { if (code) console.error('worker exited',code); resolve() })
  })))
  const report = summarise(results)
  report.seconds = (Date.now()-began)/1000
  if (out) writeFileSync(out,JSON.stringify({report,tiles:results}))
  print(report)
}

// Owners into the categories the report counts by.
export function category(owner) {
  if (/^water:(Brooklyn|Manhattan|Williamsburg|Queensboro) Bridge/.test(owner)) return 'bridge'
  if (/^water:(Piers|Park piers)/.test(owner)) return 'pier'
  if (/^water:Far shores/.test(owner)) return 'far shore'
  if (owner.startsWith('water:')) return 'harbour'
  if (owner.startsWith('landmark:')) return 'landmark'
  if (owner.startsWith('park:') || /^dress:(park-|bow-bridge|promenade|stairs|fountain|rock|shrub)/.test(owner)) return 'park'
  if (owner.startsWith('dress:')) return 'prop'
  return 'building'
}

function summarise(results) {
  const total = {}, byCat = {}, byOwner = {}
  for (const r of results) if (r.tally) for (const [key,area] of Object.entries(r.tally)) {
    const [kind,owner,face] = key.split('|')
    const cat = category(owner)
    total[kind] = (total[kind] ?? 0)+area
    const c = byCat[cat] ??= {}
    c[kind+'|'+face] = (c[kind+'|'+face] ?? 0)+area
    c[kind] = (c[kind] ?? 0)+area
    const o = byOwner[owner] ??= {}
    o[kind] = (o[kind] ?? 0)+area
  }
  const places = results.flatMap(r => r.places ?? []).sort((a,b) => b.area-a.area)
  return {tiles:results.length,errors:results.filter(r => r.error).length,total,byCat,byOwner,worst:places.slice(0,80)}
}

export function print(report) {
  const m2 = v => v == null ? '-' : v >= 1e6 ? (v/1e6).toFixed(2)+'M' : v >= 1e3 ? (v/1e3).toFixed(1)+'k' : v.toFixed(0)
  const pct = (a,b) => b ? (100*(a ?? 0)/b).toFixed(1)+'%' : '-'
  const cell = (a,b) => (m2(a)+' '+pct(a,b)).padStart(14)
  console.log(`tiles ${report.tiles} (errors ${report.errors}), ${report.seconds?.toFixed(0)} s; square metres`)
  console.log('category       drawn  uncovered>.5m        >1m   colliders  phantom>.5m         >1m')
  const row = (name,c,f = '') => {
    const d = c['drawn'+f], k = c['collider'+f]
    if (!d && !k) return
    console.log(name.padEnd(12),m2(d).padStart(7),cell(c['uncovered'+f],d),cell(c['uncovered2'+f],d),m2(k).padStart(10),
      cell(c['phantom'+f],k),cell(c['phantom2'+f],k))
  }
  for (const [cat,c] of Object.entries(report.byCat).sort()) {
    row(cat,c)
    for (const face of ['top','side','under','slant','cable']) row('  '+face,c,'|'+face)
  }
  console.log('\nowners with the most mismatch (m2: uncovered of drawn / phantom of colliders):')
  const owners = Object.entries(report.byOwner).map(([o,v]) => [o,v,(v.uncovered ?? 0)+(v.phantom ?? 0)]).sort((a,b) => b[2]-a[2])
  for (const [o,v] of owners.slice(0,40)) console.log('  '+o.padEnd(40),m2(v.uncovered),'of',m2(v.drawn),'/',m2(v.phantom),'of',m2(v.collider))
  console.log('\nworst places (4 m cells):')
  for (const p of report.worst.slice(0,30)) console.log('  '+p.kind.padEnd(10),p.owner.padEnd(32),`${p.x},${p.y.toFixed(0)},${p.z}`.padEnd(18),m2(p.area))
}
