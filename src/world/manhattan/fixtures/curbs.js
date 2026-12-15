import { rng } from '../../batch.js'

export const walk = -19.05
export const lensY = 5.57
export const stopKs = [1,4,7,9,14]
const axes = [[0,1],[1,0],[0,-1],[-1,0]]
const nearBridge = (x,z) => z>=-927 && Math.abs(x+z+252)<35

// Each intersection belongs to the block immediately inland and to its
// right. Two corner posts carry all four arms, each over its receiving lane.
function crossings(k,n,place) {
  if (!k || n>=5 && (k<2 || k>14)) return
  for (const row of n===5?[5,6]:[n]) {
    for (const s of [-1,1]) {
      // No land for a fourth approach on the quay.
      const heads=[]
      if (!(row===2 && (k===13 && s<0 || k===14 && s>0)))
        heads.push({dx:-s,dz:0,reach:-6.2,y:lensY})
      if (row || s===1)
        heads.push({dx:0,dz:-s,reach:9.5,y:lensY+.29})
      place({type:'post',i:k,j:row,s,heads,x:-12+7.85*s,z:84-96*(row-n)+7.85*s,yaw:0})
    }
  }
}

// Locations use block coordinates. +Z points over the kerb, +X runs along
// the pavement. Stagger lanterns between tree stands and change the cadence
// at each corner. Keep a through route behind all of the kerbside furniture.
export function curbs(k,n,place) {
  crossings(k,n,place)
  const ox=-920+k*118, oz=-775-n*96
  const seed=26039+k*7853+n*678911
  const harbour=n<2, theatre=!harbour && k>=10
  const trees=harbour?.106:k<5?.54:theatre?.43:.245
  const corner=rng(seed)
  const papers=corner()<(harbour?.22:theatre?.21:.135) ? Math.floor(corner()*4) : -1
  const shelter=stopKs.includes(k)
  for (let i=0;i<4;i++) {
    if (k===13 && (n===1 && i===2 || n===2 && i===0)) continue
    const [dx,dz]=axes[i], yaw=Math.atan2(dx,dz)
    const random=rng(seed+923+i*3561)
    const edge=dx?36:47
    function item(type,u,v,data={}) {
      const x=47+dx*(47+v)+dz*u, z=36+dz*(36+v)-dx*u
      const wx=ox+x, wz=oz+z
      if (nearBridge(wx,wz) && (type==='pit' || type==='lamp' && wz< -770)) return
      place({type,x,z,dx,dz,yaw,seed:seed+i*4739+Math.round(u*117),...data})
    }
    if (shelter && n===4 && !i) item('shelter',0,3.7)
    if (random()<trees) {
      const row=dx?[-27,-9,9,27]:[-36,-18,0,18,36]
      const start=random()<.12?1:0, end=row.length-(random()<.08?1:0)
      for (let j=start;j<end;j++) {
        if (shelter && n===4 && !i && !row[j]) continue
        item('pit',row[j]+random()*1.3-.65,3.92)
      }
    }
    const hand=(k+n)%2?1:-1
    const accent=harbour?0:theatre?2:1
    const soft=random()<.21
    for (const u of dx?[-18,18]:[-27,9*hand,27]) {
      const h=(harbour?6.73:theatre?7.35:8.1)+random()*.28
      const reach=harbour?2.22:theatre?2.62:3.04
      item('lamp',u+random()*.9-.45,4.22,{
        accent,h,reach,light:soft?0xcbe1ff:theatre?0xffc38d:0xffd38d,
        band:theatre && random()<.26 || !n && !i && shelter && Math.abs(u)<11
      })
    }
    const center=dx?0:-9*hand
    const use=random()
    if (i===papers) item('stand',center,3.96,{accent})
    else if (use<.27) item('bench',center,4.09,{accent})
    else if (use<.395) item('rack',center,4.08,{bike:random()<.71})
    else if (use<.53) item('press',center+1,4.24)
    const side=random()<.5?-1:1
    const end=edge-5.45
    if (random()<.78) item((k+n+i)%2?'hydrant':'bin',side*end,4.24)
    if (random()<.32) item('press',-side*end,4.16)
    item('cover',side*(dx?13.1:22)+random()*3.9,2.03+random()*.52)
    if (n===0 && !i && shelter)
      place({type:'shelter',x:47,z:92.3,dx:0,dz:-1,yaw:Math.PI,seed})
  }
}

function visit(f) {
  for (let n=0;n<6;n++) for (let k=0;k<16;k++)
    curbs(k,n,p=>f(p,p.x-920+118*k,p.z-775-96*n))
}

export function manhattanPits() {
  const list=[]
  visit(({type,dx,dz},x,z)=>{
    if(type==='pit') list.push([x,z,dx,dz,walk])
  })
  return list
}

// The same offsets drive both the solid model and the shared moving light
// layer, including its coloured reflections in the road.
export function islandEmit(lights,phase) {
  visit((p,x,z)=>{
    if (p.type==='lamp') {
      lights.lamp(x+p.reach*p.dx,walk+p.h,z+p.reach*p.dz,p.light)
    } else if (p.type==='post') {
      const sx=-932+118*p.i, sz=-691-96*p.j
      for (const {dx,dz,reach,y} of p.heads)
        lights.signal(x+dz*reach+dx*.15,walk+y,z-dx*reach+dz*.15,
          dx,dz,sx,sz,phase(sx,sz,!!dz))
    }
  })
}
