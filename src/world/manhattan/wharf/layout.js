// World X, beam, length, pier, trade, lights. The lantern colours follow
// the long broken reflections, all the way down to the Battery.
export const piers = [
  [-884,22,29, 2, 'launch', 0xf5907b],
  [-810,38,52, 4, 'winter', 0x86ecff],
  [-669,26,41, 7, 'court',  0xffc978],
  [-520,49,62,11, 'market', 0xff739f],
  [-354,32,49,15, 'net',    0xffe9c9],
  [-241,17,27,17, 'launch', 0x70d7e8],
  [-141,46,60,19, 'packet', 0xff7366],
  [ -52,26,34,21, 'freight',0xffc977],
  [   2,54,65,22, 'yard',   0x6bdad6],
  [ 156,44,53,25, 'garden', 0xffd695],
  [ 294,23,41,28, 'dance',  0xffc882],
  [ 551,50,63,33, 'ferry',  0xff944f],
  [ 695,34,37,36, 'court',  0x89e9dd],
  [ 798,26,51,38, 'boat',   0xffc289],
  [ 905,32,50,40, 'grove',  0xff708f]
]

// Landings cut through the ironwork. A ten-tread water stair lets a
// swimmer step ashore anywhere between the longer working piers.
export const stairs = [-919,-851,-750,-615,-467,-402,-287,-191,-97,67,113,224,349,482,613,743,846]

// Species and planting rhythm change at the freight yards, ferry hall
// and the bridge. A separate tree pass handles each trunk and canopy.
export function wharfTrees(){
  const trees=[]
  const deck=-19.05
  for(const [start,count,hue] of [
    [-914,4,4],[-865,3,1],[-807,4,5],[-748,3,3],[-704,4,0],[-660,2,1],
    [-598,3,5],[-548,2,4],[-472,4,2],[-396,3,4],[-332,3,1],[-252,2,3],
    [-201,3,0],[-167,2,4],[49,3,1],[106,3,0],[153,4,1],[218,3,3],
    [274,3,0],[323,3,5],[495,3,5],[570,3,0],[638,3,2],[693,3,1],
    [750,2,5],[816,3,2],[887,4,3],[934,2,0]
  ]){
    for(let i=0;i<count;i++){
      const h=8+Math.abs((start*7+31*i)%47)*.116
      trees.push([start+i*8.9,-676+(i%2)*.38,h,h*.612,hue,deck])
    }
  }
  for(const [x,z,h,t] of [
    [-820,8,8,4],[-799,8,9,1],
    [144,11,8,0],[170,20,10,4],[144,31,9,1],[161,40,8,4],
    [898,10,8,2],[909,18,10,1],[898,26,11,2],[911,35,8,0]
  ]) trees.push([x,z-662,h,h*.62,t,deck])
  return trees
}
