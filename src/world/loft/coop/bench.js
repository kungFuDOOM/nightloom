import { aged, bolt, cedar, ink, iron, putty, wood, zinc } from './timber.js'

function scoop({ b }) {
  const rust = iron(0x94483e)
  b.rod([0,0,0],[0,.22,0],.092,rust,10,.105)
  for (const y of [.011,.024,.201,.222]) {
    b.rod([0,y,0],[0,y+.011,0],.096+y*.065,zinc(0xb59f8e),10)
  }
  b.rod([0,.225,0],[0,.23,0],.096,iron(0x553237),10)
  b.rod([0,.228,0],[0,.242,0],.083,0xd28c48,8,.037)
  b.line([[-.087,.186,0],[-.17,.186,0],[-.165,.065,0],[-.087,.065,0]],.012,ink,6)
}

function scatter(t) {
  const { b,random,pick } = t
  const seeds = [0xd7a156,0x9f603c,0x673432,0xecc988,0xc48143]
  for (let i = 0; i < 116; i++) {
    const x = i<62 ? -7.451 + random()**1.4 * 1.504 :
      (i%2 ? -6.226 : -6.864)+(random()-.5)*.21
    const z = i<62 ? 19.216+random()*.462 : 19.393+(random()-.5)*.193
    const color = pick(seeds)
    const a = random()*Math.PI, w = .007+random()*.003, y = .781
    const u = w*Math.cos(a), v = w*Math.sin(a)
    const p = [x+u,y,z+v], q = [x-v*.68,y,z+u*.68], r = [x-u,y,z-v], s = [x+v*.68,y,z-u*.68]
    const g = [x+u*.14,y+w*.83,z+v*.14]
    b.tri(g,q,p,color)
    b.tri(g,r,q,color)
    b.tri(g,s,r,color)
    b.tri(g,p,s,color)
  }
}

export function bench(t,ctx) {
  const { b,push,pop,plank,shelf,pick } = t
  const x0 = -7.868, x1 = -5.728
  shelf(x0,x1,.78,19.113,19.896,4,.065,putty)
  for (const x of [-7.693,-5.893]) {
    b.box(x,.653,19.519,.136,.129,.773,wood(0x784335))
    for (const s of [-1,1]) {
      b.beam([x,.005,19.519+s*.36],[x,.664,19.519+s*.236],.098,.116,wood(pick(aged)))
      b.box(x,.625,19.519+s*.387,.024,.031,.018,bolt)
      b.box(x,.749,19.519+s*.265,.023,.083,.142,iron(0x806562))
    }
    b.box(x,.217,19.519,.133,.096,.734,wood(0xad754d))
    ctx.contact(x,0,19.521,.457,.582,.64)
  }
  plank(-6.797,.641,19.276,1.791,.132,.062,aged)
  b.box(-6.798,.192,19.511,1.796,.107,.113,wood(0x77483d))
  for (const s of [-1,1]) {
    b.beam([-6.801+.861*s,.214,19.265],[-6.801+.495*s,.657,19.265],.063,.084,wood(0x795445),[0,0,1])
  }
  push(-7.573,.78,19.586,-.5)
  scoop(t)
  pop()
  ctx.contact(-7.572,.78,19.585,.202,.195,.64)
  scatter(t)
  ctx.solid(-6.798,.39,19.502,2.14,.78,.783,{tag:'loft',grip:false})
  ctx.contact(-6.798,0,19.508,1.464,.609,.47)
}
