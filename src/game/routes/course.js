// The race, in one place. Distances are metres. This file has no imports:
// the game and the Worker's leaderboard both read it.
//
// The movement's own version (PHYSICS_VERSION in motor.js), copied here so
// the Worker needs nothing from the game. A test keeps the two in step.
// Retuning the movement bumps this, and only this: the leaderboard and best
// times carry over, and every board row records the physics it was set on.
export const physics = '2.6'
// The key of the leaderboard and of the best times kept in the browser. It
// changes only when the course itself changes so that old times can no
// longer be compared, and a fresh board is wanted. It still reads "p2.5"
// from when it was made from the physics version; it no longer follows it,
// so every board and stored best stays where it is.
export const version = 'loop-15-p2.5'
export const title = 'Summit Run'

// The race starts on the summit roof: the clock runs from the moment you
// leave it, by any way off, until you enter the last sphere.
export const start = {x:94,y:460,z:294,r:16}

// The checkpoints, in order: x, y, z, radius, then a kind. Every one is a
// sphere of one size, about as wide as a street: entered from any side, it counts when the body comes
// inside it, with a little grace past the shell (margin). The last one ends
// the run.
// The first hangs half way down the summit tower, over the avenue
// on the left of a leap toward the river, and the second sits where that
// avenue meets the water. One hangs low over the river, at the bottom of a
// swing off the air tram's cable. The next is back on the waterside street,
// at the foot of the avenue the loop goes up.
// Then up the west side and, a block on, in through the tallest towers,
// each sphere high (70 m over the street) or low in the street by turns:
// high past the tower on the first corner, low at the next crossing, high
// a block down and two avenues on, beside the summit's neighbours, low
// where the next street meets the avenue to the bridge, high down that
// avenue and out
// onto the bridge. Then five for the bridge: beside the deck on the left,
// clear of the near tower, two low by the water in the middle of the span (each
// reaching from under the deck's edge out past it, the first on the left,
// so that a drop off the side or a swing underneath both pass through), over
// the deck again before the far tower, and the last on the deck where the
// bridge comes down on the far bank.
const S = 'sphere'
export const rings = [
  [53,220,240,13,S], [53,1,-120,13,S],
  [253,-4,-207,13,S], [463,1,-120,13,S],
  [463,31,132,13,S], [463,31,306,13,S],
  [299,51,405,13,S], [135,-2,405,13,S], [-29,51,331,13,S],
  [-193,-2,257,13,S], [-193,51,109,13,S],
  [-193,31,-42,13,S],
  [-120,30,-190,13,S], [43,-7,-329,13,S], [139,-7,-350,13,S], [219,42,-464,13,S],
  [444,15,-685,13,S]
]

export const legs = [['The Drop',1],['The Water',3],['West Side',5],['Downtown',11],['The Bridge',rings.length-1]]
  .map(([name,end])=>({name,end}))

export const windows = {novice:[60,90],expert:[40,50]}

// How far outside the painted edge a pass still counts.
export const margin = 3
// The server's floors for a genuine run. They exist to refuse nonsense, never
// a fast player, so they sit far beyond what the movement can do (it caps
// speed in the air at 114 m/s, and a long swing from a dive adds a little).
// They come from the course alone, never from `physics`: a retuned movement
// keeps them for as long as its top speed stays far below this one.
// No run crosses the clear gap from one checkpoint's edge to the next, taken
// flat, faster than this...
export const topSpeed = 200
// ...and no whole run averages more than this over all of those gaps.
export const pace = 150

const flat = (a,b)=>Math.hypot(b[0]-a[0],b[2]-a[2])
// The summit as a point on the way, with the roof's edge as its radius.
const from = [start.x,start.y,start.z,start.r]
const before = i=>i ? rings[i-1] : from

// The way through each checkpoint: along the street it stands across, taken
// as the nearer of the two street directions to the way in and the way out.
export function facing(i) {
  const a = before(i), b = rings[i], c = rings[Math.min(rings.length-1,i+1)]
  let x = 0, z = 0
  for (const [p,q] of [[a,b],[b,c]]) {
    const d = flat(p,q)
    if (d) { x += (q[0]-p[0])/d; z += (q[2]-p[2])/d }
  }
  return Math.abs(x) > Math.abs(z) ? [Math.sign(x),0] : [0,Math.sign(z) || 1]
}

// From the summit through every column.
export const length = rings.reduce((sum,ring,i)=>sum+flat(before(i),ring),0)

// Leaderboard floor for each split, in hundredths of a second: the time from
// the one before (or the roof's edge), at top speed, edge to edge.
export const fastest = rings.map((ring,i)=>
  Math.floor(100*Math.max(0,flat(before(i),ring)-ring[3]-before(i)[3]-2*margin)/topSpeed))
export const fastestRun = Math.floor(fastest.reduce((sum,leg)=>sum+leg,0)*topSpeed/pace)
