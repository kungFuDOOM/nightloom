import { walkY } from '../street/map.js'
import { manhattanPits } from '../manhattan/fixtures/curbs.js'
import { pi } from './pattern.js'

export const column=x=>Math.floor((x+932)/118)
export const row=z=>Math.floor((-691-z)/96)

// Across the water the blocks are longer in both directions. A separate
// row of narrow parks and promenades sits between the road and the piers.
export function islandBlocks(add){
  for(let k=0;k<16;k++)for(let j=-1;j<6;j++){
    const cx=-873+k*118,cz=j<0?-670:-739-j*96
    const g=add(k,j,true)
    function face(x,z,yaw,length){
      return {x,z,yaw,length,k,j,outer:true,borough:true,island:true,trees:[]}
    }
    g.S=face(cx,cz+36,0,94)
    g.E=face(cx+47,cz,pi*.5,72)
    g.N=face(cx,cz-36,pi,94)
    g.W=face(cx-47,cz,-pi*.5,72)
    g.skip=j<0||k===13&&(j===1||j===2)
    if(j<0)harbour(g,k,cx)
  }
  for(const [x,z] of manhattanPits())add(column(x),row(z),true).props.push({x,z,w:.921,d:.921})
}

function harbour(g,k,x){
  const a=x-46,b=x+46
  if(b>365&&a<477)return
  const z=-670.5
  g.park.push({role:k%4===2?'jog':'stroll',y:walkY,count:k%4===2?2:3+(k*773)%4,
    loop:[[a,z-1.034],[b,z-1.034],[b+1,z],[b,z+1.028],[a,z+1.028],[a-1,z]]})
  for(const u of [-471,164,584,851]){
    if(column(u)===k)g.park.push({role:'busker',x:u,y:walkY,z:-667.959,yaw:pi+.171})
  }
}
