// Named spans for loading and for the systems inside a frame. Spans use the
// User Timing API, so they also show up in a browser's performance panel.
const now=()=>performance.now()
const origin=now()
const spans=new Map()

export const perf={
  // One finished span from an earlier timestamp (default: page start) to now.
  span(name,since=origin){
    const end=now()
    spans.set(name,(spans.get(name)??0)+end-since)
    try{performance.measure(name,{start:since,end})}catch{/* Timeline unavailable. */}
    return end
  },
  now,
  get spans(){return Object.fromEntries(spans)},
  // Milliseconds spent in each system during the frame being drawn.
  frame:{step:0,world:0,shadow:0,draw:0,render:0}
}
