const pi = Math.PI
const limestone = { color:0xc79778, kind:'stone' }
const ivory = { color:0xe1bb8a, kind:'stone' }
const shadow = { color:0x764557, kind:'stone' }
const rust = { color:0x744448, kind:'iron' }
const copper = { color:0x467776, kind:'iron' }
const verdigris = { color:0x71a098, kind:'zinc' }
const blue = { color:0x354558, kind:'iron' }
const gold = { color:0xe9ae5b, kind:'zinc' }
const brass = { color:0xab724d, kind:'iron' }
const grate = { color:0x432f43, kind:'iron' }
// Radius and elevation, shared by the standing seams and walking surface.
const panels = [[5.06,31.47], [4.61,31.96], [4.35,32.45], [3.97,33.14],
  [3.18,34.04], [2.32,34.67], [2.18,34.92]]

// A narrow radial grille closes each opening. Through it you can see the
// glowing lamp house at the core and, in passing, a sliver of sky.
function tracery(b) {
  const start = [0,29.57,-.22]
  for (let j = -2; j <= 2; j++) {
    const angle = j * pi / 6
    b.beam(start,[Math.sin(angle)*1.08,29.57+Math.cos(angle)*1.08,-.22],.057,.065,grate,[0,0,1])
    b.box(j*.382,28.76,-.22,.047,1.68,.067, grate)
  }
  b.box(0,29.57,-.19, 2.12,.092,.11, brass)
  b.box(0,28.34,-.19, 2.12,.083,.11, grate)
  b.rod([0,29.57,-.24],[0,29.57,-.13],.23,blue,12)
  b.rod([0,29.57,-.14],[0,29.57,-.066],.17,gold,10)
  b.rod([0,29.57,-.075],[0,29.57,-.031],.116,{color:0xffb766,glow:-1.45},12,.089)
}

function arch(b) {
  const steps = 10
  function point(i, radius, depth) {
    return [radius * Math.cos(i * pi / steps), 29.59 + radius * Math.sin(i * pi / steps), depth]
  }
  for (let i = 0; i < steps; i++) {
    const a = (r, z) => point(i, r, z), c = (r, z) => point(i+1, r, z)
    const ai = a(1.03, .08), ci = c(1.03, .08)
    const ao = a(1.32, .08), co = c(1.32, .08)
    b.quad(ai, ao, co, ci, [limestone, ivory, limestone][i % 3])
    b.quad(ai, ci, c(1.03, -.62), a(1.03, -.62), shadow)
    b.quad(ao, a(1.32,-.12), c(1.32,-.12), co, shadow)
    b.quad(a(1.31,-.06), [ao[0],31.1,-.06], [co[0],31.1,-.06], c(1.31,-.06), limestone)
    b.quad(a(1.03,-.62), c(1.03,-.62), [ci[0],31.1,-.62], [ai[0],31.1,-.62], shadow)
  }
  b.box(0,30.84,0, .34,.56,.42, ivory)
  for (const s of [-1,1]) {
    b.box(s*1.54,29.42,-.36, 1.05,3.25,.5, limestone)
    b.box(s*1.33,28.68,-.26, .53,1.84,.61, ivory)
    b.box(s*1.33,29.51,-.23, .78,.23,.83, limestone)
    b.box(s*1.33,28.06,-.18, .79,.24,.92, shadow)
    b.box(s*1.33,28.61,.072, .2,1.48,.12, limestone)
  }
  tracery(b)
}

function lantern(b) {
  b.rod([0,27.44,0], [0,31.23,0], 1.43, blue, 8)
  for (let i = 0; i < 8; i++) {
    b.push(0,0,0, (i+.5) * pi / 4)
    b.box(0,29.23,1.41, .96,2.63,.14, rust)
    for (const x of [-.19,.19]) {
      b.box(x,29.2,1.49, .24,2.25,.12, {color: i === 3 ? 0xffc272 : 0xfc905c, glow:i === 3 ? 1.16 : .68})
    }
    b.box(0,29.92,1.54, .90,.19,.15, blue)
    b.push(0,0,4.52)
    arch(b)
    b.pop()
    b.pop()
  }
  b.rod([0,27.42,0],[0,27.91,0], 5.29, shadow, 8, 5.11)
  b.rod([0,27.73,0],[0,28.03,0], 5.26, ivory, 8, 4.94)
  b.rod([0,30.99,0],[0,31.27,0], 4.99, rust, 8, 5.35)
  b.rod([0,31.26,0],[0,31.47,0], 5.35, verdigris, 8, 5.04)
  b.rod([0,31.24,0],[0,31.47,0], 5.38, blue, 32, 5.39)
  b.rod([0,31.43,0],[0,31.51,0], 5.43, brass, 32, 5.38)
}

function lightningRod(b) {
  b.rod([0,34.74,0],[0,35.04,0], 2.27, blue, 16, 2.27)
  b.rod([0,35.02,0],[0,35.15,0], 2.24, copper, 16,2.12)
  b.rod([0,35.12,0],[0,35.19,0], .84, brass,16)
  b.rod([0,35.17,0],[0,35.39,0], .63, blue,16,.41)
  // A compass rose inlaid in the copper at the highest landing.
  for (let i = 0; i < 16; ++i) {
    b.push(0,0,0, i * pi/8)
    const hub = [0,35.185,.79], tip = [0,35.185,i % 2 ? 1.52 : 2.01]
    b.tri(hub,[-.14,35.185,.96],tip, i % 4 ? verdigris : gold)
    b.tri(hub,tip,[.14,35.185,.96], i % 4 ? blue : brass)
    if (!(i % 4)) {
      b.beam([0,35.16,.49],[0,36.01,.135], .077,.096, brass)
      b.box(0,35.255,.5, .17,.13,.19, copper)
    }
    b.pop()
  }
  b.rod([0,35.34,0],[0,35.96,0], .28, copper,16,.19)
  b.rod([0,35.9,0],[0,36.1,0], .37, gold,14,.23)
  b.sphere(0,36.23,0, .34,.39,.34, gold, 16,10)
  b.rod([0,36.15,0],[0,36.27,0], .36, brass,16)
  b.rod([0,36.46,0],[0,38.04,0], .11, blue, 8, .045)
  for (let i = 0; i < 3; ++i)
    b.rod([0,36.57+i*.13,0],[0,36.64+i*.13,0], .15, brass, 8)
  b.sphere(0,37.99,0, .091,.127,.091, {color:0xff8e5b,glow:1.4},8,4)
}

function canopy(b) {
  // Each standing seam follows the shoulder, then runs straight up the hip.
  const tin = [0x447775,0x499185,0x41807f,0x487a7e,0x38867f]
  const count = 16
  const p = (theta, j, offset=0) =>
    [(panels[j][0]+offset)*Math.sin(theta),panels[j][1],(panels[j][0]+offset)*Math.cos(theta)]
  for (let i = 0; i < count; i++) {
    const t = i * 2*pi/count, u = (i+1)*2*pi/count
    for (let j = 1; j < panels.length; j++) {
      const shade = j === 1 ? copper : {color:tin[(i + Math.floor(i/2) + Math.floor(j/4)) % tin.length],kind:'iron'}
      b.quad(p(t,j-1),p(u,j-1),p(u,j),p(t,j), shade)
      if (j < 6) {
        const s = p(t,j,.043), e = p(u,j,.043)
        b.beam(s,e, .084,.066, j === 3 ? blue : copper)
      }
      const width = .021
      b.quad(p(t-width,j-1,.12), p(t+width,j-1,.12), p(t+width,j,.12), p(t-width,j,.12), i%4 ? verdigris : gold)
      b.quad(p(t-width,j-1),p(t-width,j-1,.12),p(t-width,j,.12),p(t-width,j), blue)
      b.quad(p(t+width,j-1,.12),p(t+width,j-1),p(t+width,j),p(t+width,j,.12), copper)
    }
    b.push(0,0,0,t)
    b.box(0,31.38,5.09, .31,.43,.49, i%2 ? copper : verdigris)
    b.pop()
  }
  lightningRod(b)
}

function pinnacle(b) {
  b.box(0,27.37,0, 1.6,1.32,1.6, limestone)
  b.box(0,27.82,0, 1.83,.22,1.83, ivory)
  b.box(0,28.42,0, 1.32,1.17,1.32, shadow)
  for (let i = 0; i < 4; ++i) {
    b.push(0,0,0, i * pi/2)
    b.box(0,28.48,.69, .52,1.33,.28, limestone)
    b.box(0,28.56,.83, .16,.92,.11, gold)
    b.box(0,28.85,.87, .38,.13,.14, brass)
    b.box(0,29.18,.78, .27,.22,.19, verdigris)
    b.beam([.74,29.13,.74],[.08,30.07,.08],.077,.088, brass)
    b.pop()
  }
  b.box(0,29.08,0, 1.59,.24,1.59, copper)
  b.push(0,0,0, pi / 4)
  b.rod([0,29.18,0],[0,30.09,0], 1.08, verdigris, 4, .23)
  b.pop()
  b.sphere(0,30.17,0, .21,.24,.21, gold, 8,4)
  b.rod([0,30.2,0],[0,32.28,0], .081, blue, 6, .024)
  b.rod([0,30.53,0],[0,30.65,0], .132, brass, 8)
}

export function crown(b) {
  lantern(b)
  canopy(b)
  for (const x of [-5.97,5.97]) for (const z of [-5.97,5.97]) {
    b.push(x,0,z)
    pinnacle(b)
    b.pop()
  }
}

export function domeSteps(ctx,x,z) {
  // Follow the convex roof in steps smaller than a single stride. Inset
  // each riser so a round foot is supported at the centre of contact.
  for (let i=1; i<panels.length; i++) {
    const [r,y] = panels[i-1], [to,top] = panels[i]
    const n = Math.ceil((top-y)/.225), h = (top-y)/n
    for (let j=0;j<n;j++) {
      const f = (j+.5)/n
      ctx.disc(x,y+(j+.5)*h,z,r+(to-r)*f-.26,h)
    }
  }
}
