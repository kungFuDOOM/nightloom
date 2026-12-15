import assert from 'node:assert/strict'
import { block, ground } from '../src/world/heights/plan.js'
import { line, bents } from '../src/world/el/plan.js'

// The raised park in the inland quarter: a body dropped onto its walks,
// including over the streets that pass beneath, stops on the terrace.
const deck=-13.8
const walks=[
  [422,1333,'the mall'],
  [422,1398,'the fountain walk'],
  [525,1367,'the east walk above a cross street'],
  [319,1441,'the west walk above a cross street'],
  [480,1572,'the south walk']
]

export async function checkInland(page){
  for(const [x,z,name] of walks){
    const path=await page.evaluate(position=>window.study.draw({
      reset:true,position,view:{yaw:0},input:{locked:true},steps:75,sound:true
    }).sound.map(({x,y,z,mode})=>({x,y,z,mode})),[x,deck+3,z])
    const end=path.at(-1)
    assert(end.mode==='ground'&&Math.abs(end.y-deck)<.35,
      `Fell through the park terrace at ${name}: ${end.mode} at ${end.y.toFixed(2)} m`)
  }
  await checkHeights(page)
  await checkEl(page)
  // The streets under the park: a body standing tall under the soffit falls
  // to the road (or a passing car), in the tunnels and at their mouths.
  for(const [x,z] of [[330,1367],[500,1441],[420,1515],[381,1350],[463,1500],[313,1441],[381,1304]]){
    const end=await drop(page,[x,-17,z],60)
    assert(end.mode==='ground'&&end.y<-17.1,
      `Caught under the park at ${x}, ${z}: ${end.mode} at ${end.y.toFixed(2)} m`)
  }
  // The landing roof at the foot of the canyon is clear from edge to edge.
  for(const [x,z] of [[258,1626],[240,1610],[276,1644],[258,1606]]){
    const end=await drop(page,[x,216,z])
    assert(end.mode==='ground'&&Math.abs(end.y-212)<.4,
      `Did not land on the finish roof at ${x}, ${z}: ${end.mode} at ${end.y.toFixed(2)} m`)
  }
}

async function drop(page,position,steps=90){
  return (await page.evaluate(([position,steps])=>window.study.draw({
    reset:true,position,view:{yaw:0},input:{locked:true},steps,sound:true
  }).sound.map(({y,mode})=>({y,mode})),[position,steps])).at(-1)
}

// The inland elevated line: its deck holds a body dropped onto it, and
// between the columns nothing below the girders stops one falling through.
async function checkEl(page){
  for(const x of [-300,150,600]){
    const end=await drop(page,[x,line.deck+3,line.z+.5])
    assert(end.mode==='ground'&&end.y>line.deck-.3&&end.y<line.deck+4.2,
      `Did not stand on the elevated deck at ${x}: ${end.mode} at ${end.y.toFixed(2)} m`)
  }
  for(const i of [10,30,44]){
    const x=(bents[i]+bents[i+1])/2
    for(const dz of [0,-4.5,4.5]){
      const end=await drop(page,[x,line.under-1.5,line.z+dz],100)
      assert(end.mode==='ground'&&end.y<-12,
        `Caught under the elevated deck at ${x.toFixed(1)}, ${dz}: ${end.mode} at ${end.y.toFixed(2)} m`)
    }
  }
}

// The row houses: a body dropped onto a roof stands on it, never inside
// the house, and one dropped into a back garden reaches the lawn.
async function checkHeights(page){
  const drops=[]
  for(const [k,n] of [[-6,17],[-3,20],[-2,22],[-5,19],[-1,19]]){
    const plan=block(k,n), x0=82*k-16, z0=74*n-29
    const house=plan.houses.find(h=>h.role==='house'&&h.rect[2]-h.rect[0]>5)
    const [l,a,r,f]=house.rect
    drops.push([x0+(l+r)/2,house.top+3,z0+(a+f)/2,house.top,`a roof in ${k},${n}`])
    const [yl,yn,yr,yf]=plan.yards[0]
    drops.push([x0+(yl+yr)/2+1.3,ground+3,z0+(yn+yf)/2+1.1,ground,`a garden in ${k},${n}`])
  }
  for(const [x,y,z,top,name] of drops){
    const end=(await page.evaluate(position=>window.study.draw({
      reset:true,position,view:{yaw:0},input:{locked:true},steps:90,sound:true
    }).sound.map(({y,mode})=>({y,mode})),[x,y,z])).at(-1)
    assert(end.mode==='ground'&&end.y>top-.4&&end.y<top+5,
      `Did not stand on ${name}: ${end.mode} at ${end.y.toFixed(2)} m, expected ${top.toFixed(2)}`)
  }
}
