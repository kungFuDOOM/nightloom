import {V} from './atelier.js'

// Read the posed rubber lip and finger pads, including any remaining arc from
// the incoming motion. In each pair the left side comes first.
export function wallContacts({bones,bind}) {
  const sockets=[]
  const id=name=>bones.findIndex(b=>b.name===name)
  for(const side of [1,-1]) {
    const key=side>0 ? '_l' : '_r'
    const toe=id('ball'+key)
    const point=V().setFromMatrixPosition(bind[id('foot'+key)])
      .add(V(-side*.007,-.078,.218)).applyMatrix4(bind[toe].clone().invert())
    sockets.push({point,bone:bones[toe]})
  }
  for(const side of [1,-1]) {
    const bone=bones[id(side>0 ? 'middle_02_l' : 'middle_02_r')]
    sockets.push({bone,point:V(.025,.009,0).multiplyScalar(side)})
  }
  const points=sockets.map(()=>V())
  return ()=>{
    for(let i=0;i<4;i++)points[i].copy(sockets[i].point).applyMatrix4(sockets[i].bone.matrixWorld)
    return points
  }
}
