import {rng} from '../../batch.js'
import {asphalt} from '../../street/map.js'
import {frontage,returnWall} from './backLot/walls.js'
import {lane} from './backLot/paving.js'

// Each frontage reads left to right when facing its wall. Three north lots,
// then two south lots. The newspaper tower and bank have their own bases.
// D = door, W = windows, P = bills, U = service, G = painted shutter,
// F = freight, M = mural, S = trade window, V = exhaust, N = bay number. Dots leave some brick showing.
const yards={
  '-2 -1': ['tug',0x236581,0xffa132,0xef4637,10,-1, ['UFDG','FSDF','WPFU','G.UFFDW','FNDUFW']],
  '-2 0':  ['wash',0x30599d,0x91f5ef,0xfb4564,13,15, ['WDWPW','MSD','UWPDW','GDU.W','W.WDWPFGU']],
  '2 -1':  ['radio',0x943247,0xffcf50,0x3fcac8,8,8, ['GPU','DSMU','WDG.F','DFUW','FFDW.VGPU']],
  '2 0':   ['bloom',0x197b70,0xff7198,0xffbf44,4,4, ['FWU','DSM','UGWDWP','PWUDWG','WD.FGNU']],
  '-2 3':  ['loaf',0xa53e2c,0xffce69,0x58b4ab,9,13, ['FPD','WPWD.WU','DSU','VUFG','F.DUPWWNG']],
  '0 3':   ['ink',0x363872,0x71cce3,0xff4c80,3,16, ['UWD','GSDMP','WD.PW',null,'UPGDFVW']],
  '2 3':   ['fruit',0x277254,0xff9934,0xf6564d,1,12, ['UDW','VSDF','WUPDG','FDUFF.N',null]]
}

export function backLot(b,list,parts,kit,ctx) {
  const key=list[0].id.split(' ').slice(2,4).join(' ')
  if(!yards[key])return
  const [name,enamel,bright,accent,display,sign,walls]=yards[key]
  const {art,storefronts}=kit
  const q={b,art,tiles:storefronts.tiles,ctx,name,enamel,bright,accent,display,sign,rand:rng(list[0].seed)}
  const faces=list.map((r,i)=>{
    const side=i<3 ? 1 : -1
    return {r,side,x:r.x,z:r.z+side*r.d/2,w:r.w,i}
  })
  function paint(x,z,yaw,draw) {
    b.push(x,asphalt,z,yaw)
    art.push(x,asphalt,z,yaw)
    draw()
    art.pop()
    b.pop()
    parts.push(b.indexCount)
  }
  for (const f of faces) {
    if(!walls[f.i])continue
    paint(f.x,f.z,f.side>0 ? 0 : Math.PI,()=>frontage(q,f,walls[f.i]))
    // Continue around each exposed party-wall return. The narrow gap
    // between the buildings and the overhanging corner both stay clear.
    for(const edge of [-1,1]) {
      const other=faces[f.i+edge]
      if(other?.side!==f.side)continue
      const d=(f.z-other.z)*f.side
      if(d<1.76)continue
      const x=f.x+edge*f.w/2
      paint(x,(other.z+f.z)/2,edge*Math.PI/2,()=>returnWall(q,d,f.i,edge))
    }
  }
  lane(q,faces,parts)
}
