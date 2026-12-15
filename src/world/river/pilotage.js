// Distance along the Sound, followed by the encroachment of each shore.
// Opposing bends leave a long open reach at the two outer bridge piers.
const north = [
  [964,0,0],[1055,28,9],[1129,36,16],[1236,17,10],[1315,9,32],[1420,23,18],
  [1540,19,32],[1700,24,119],[1830,32,156],[1970,114,135],[2090,183,67],
  [2250,253,17],[2360,246,11],[2590,176,39],[2710,87,77],[2920,28,101],
  [3080,42,53],[3280,68,28],[3440,53,121],[3650,33,204],[3940,145,147],
  [4300,268,25],[4590,237,17],[4930,69,43],[5190,32,194],[5510,105,291],
  [5800,206,196],[6180,315,126],[6400,299,249],[6670,297,347]
]
const south = [
  [964,0,0],[1045,9,31],[1150,37,49],[1240,20,19],[1365,9,15],[1460,27,29],
  [1550,73,17],[1700,181,28],[1790,214,48],[1920,190,23],[2050,83,38],
  [2240,34,159],[2380,22,227],[2570,7,240],[2780,33,162],[3040,120,20],
  [3320,203,26],[3520,136,16],[3780,64,45],[3940,12,105],[4360,28,236],
  [4670,60,320],[4810,110,234],[5030,56,155],[5400,31,144],[5770,152,208],
  [5920,289,157],[6300,317,117],[6450,164,399],[6670,160,456]
]

// Cubic interpolation keeps the shoreline broken at the hand-drawn
// stations while giving the helmsman a continuous course between them.
export function banks(x) {
  const stations=x>0?north:south
  const distance=Math.abs(x)
  if(distance<964) return [0,0]
  const last=stations.length-1
  if(distance>=stations[last][0]) return stations[last].slice(1)
  let end=1
  while (distance>stations[end][0]) end++
  const a=stations[Math.max(0,end-2)], b=stations[end-1]
  const c=stations[end], d=stations[Math.min(last,end+1)]
  const span=c[0]-b[0], t=(distance-b[0])/span
  const line=i=>{
    const from=end===1?0:(c[i]-a[i])/(c[0]-a[0])
    const to=(d[i]-b[i])/(d[0]-b[0])
    return b[i]+(c[i]-b[i])*t*t*(3-2*t)+span*t*(1-t)*(from*(1-t)-to*t)
  }
  return [line(1),line(2)]
}

// Keep the real navigation lanes straight well past both playable ends.
// All further hulls and their wakes follow the narrowing bends.
export function passage(x,z) {
  const f=Math.min(1,Math.max(0,(Math.abs(x)-1510)/162))
  if(!f) return z
  const [a,b]=banks(x)
  const along=(z+662)/527
  return z+(b-(a+b)*along)*f*f*(3-2*f)
}
