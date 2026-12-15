// The island's race, in one place, in the shape of course.js: the same
// names, read the same way. Distances are metres, in the island's frame
// (x up the island, z toward the East River, the summit tower at the
// origin). This file has no imports: the game and the Worker's
// leaderboard both read it.
//
// The movement's own version, as in course.js.
export const physics = '2.6'
// The key of this course's leaderboard and of its best times kept in the
// browser: its own, apart from the other city's course.
export const version = 'manhattan-4-p2.6'
export const title = 'Island Run'

// The race starts on the plate at the very top of the summit tower's
// antenna, as the other city's does on its tower: the clock runs from the
// moment you leave it until you enter the last sphere. You stand on it
// facing the first sphere (the island's own start turns you to it).
export const start = {x:.85,y:519.1,z:4.3,r:16}

// The checkpoints, in order: x, y, z, radius, then a kind. Every one is a
// sphere about as wide as a street, entered from any side, with a little
// grace past the shell (margin). The last one ends the run.
//
// The first sphere hangs half way down the summit tower, on the side
// facing Times Square, in the plain fall off the plate: step forward off
// it and let go, and you drop into it. From there the big swing launches
// you over the rooftops to the middle of Broadway at 37th, up Broadway
// past 41st to Times Square, low under the signs, and up its north end at
// Duffy Square in the right-hand lane, for the turn right along 48th
// Street to Sixth Avenue. Down Sixth, then a sphere in 43rd Street on the
// line of the slit between the low office block on 42nd and the tower
// beside it: dive from it over the plaza, through the slit (over the
// tower's base, under the block's roof) and across 42nd to the next, over
// the park's north lawn, low across the park to its corner on Sixth at
// 40th, and down Sixth past 39th to Herald Square. Then the run home
// down Broadway's diagonal: low past 31st and 29th, back up by 27th, then
// past 26th a step off the line onto a low roof between Broadway and
// Fifth, where the sphere sits on the roof, and a drop over the roofs
// beyond into the finish low over Madison Square Park.
// After the first, every sphere but that one keeps below the rooftops, no
// higher than 70 m over the street, and hangs in the middle of a street,
// a slit or over open ground; past the launch, none is more than a long
// block and a half from the last, a corner round a block, or the one
// straight run down Sixth.
const S = 'sphere'
export const rings = [
  [35,280,-43,13,S],
  [288,60,-332,13,S], [627,64,-431,13,S], [861,12,-490,13,S], [1084,40,-510,13,S],
  [1169,60,-226,13,S], [772,40,-139.6,13,S], [640,25,-139.6,13,S], [575,15,-220,13,S], [445,50,-226,13,S],
  [210,66,-226,13,S], [16,64,-226,13,S], [-194,38,-143,13,S], [-352,37,-84,13,S], [-509,50,-24,13,S],
  [-645,55.5,46,13,S], [-790,8,135,13,S]
]

// Each leg's name must fit the timer's label, about 90 px of its type.
export const legs = [['The Drop',0],['Broadway',2],['Times Square',4],['48th Street',5],['The Slit',7],
  ['Bryant Park',9],['Herald Square',11],['The Diagonal',15],['Madison Sq',rings.length-1]]
  .map(([name,end])=>({name,end}))

// What the course test's two pilots should take, in seconds: a newcomer
// holding on the whole way, and a practised line.
// The practised line sets the expert's floor (its 213.0 s, a second under
// for margin) and its top is 80/65 of that floor. On this course the
// newcomer flies too close to the practised line for the old 95/65 to
// 140/65 of the floor, so its window is set from its own time (264.7 s)
// with the relative width the last course's windows had around its own
// newcomer (312 to 460 s about 331.3 s): 312/331.3 to 460/331.3 of it.
export const windows = {novice:[249,368],expert:[212,261]}

// How far outside the painted edge a pass still counts.
export const margin = 3
// The server's floors for a genuine run, as in course.js: far beyond what
// the movement can do, from the course alone.
export const topSpeed = 200
export const pace = 150

const flat = (a,b)=>Math.hypot(b[0]-a[0],b[2]-a[2])
// The gallery as a point on the way, with its edge as its radius.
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

// From the gallery through every checkpoint.
export const length = rings.reduce((sum,ring,i)=>sum+flat(before(i),ring),0)

// Leaderboard floor for each split, in hundredths of a second: the time from
// the one before (or the gallery's edge), at top speed, edge to edge.
export const fastest = rings.map((ring,i)=>
  Math.floor(100*Math.max(0,flat(before(i),ring)-ring[3]-before(i)[3]-2*margin)/topSpeed))
export const fastestRun = Math.floor(fastest.reduce((sum,leg)=>sum+leg,0)*topSpeed/pace)
