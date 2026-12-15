import { aged, bolt, cedar, green, ink, iron, putty, red, tar, uv, wood, zinc } from './timber.js'

// Blocks laid flat on felt pads to spread the weight on the roof.
export function foot(t,ctx,x,z) {
  const { b,pick } = t
  b.box(x,.019,z,.42,.038,.316,tar)
  b.box(x,.123,z,.356,.174,.217,{color:pick([0x756566,0x7d6861,0x896a63]),kind:'stone'})
  for (const s of [-1,1]) {
    for (const d of [-1,1]) {
      b.box(x+.08*s,.126,z+.109*d,.107,.103,.008,0x362b35)
      b.box(x+.08*s,.076,z+.112*d,.107,.012,.011,0x907267)
    }
  }
  ctx.contact(x,0,z,.46,.36,.58)
}

function keeperDoor(t,ctx) {
  const { b,push,pop,plank,cladding,sign } = t
  push(-12.422,0,20.76,0)
  b.box(0,1.408,.048,1.196,2.14,.097,wood(0x392837))
  cladding(-.489,.489,.445,1.568,-.029,green,7,true)
  // Small amber panes in an old salvaged sash.
  b.box(0,1.956,-.028,.92,.797,.033,ink)
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const x = i*.274, y = 1.967+j*.211
    const shade = [0x856265,0xa67c69,0x917371,0xbd8f72,0xc48169,0xb9624e,0x96675a,0x906467,0x6b5560][4+i*3+j]
    b.box(x,y,-.051,.258,.196,.026,{color:shade,kind:'glass',glow:-.43})
    b.box(x,y+.083,-.066,.249,.012,.009,0x753c3d)
  }
  for (let i = 0; i < 4; i++) {
    b.box((i-1.5)*.274,1.967,-.077,.032,.659,.05,wood(0xe3bb88))
    b.box(0,1.967+(i-1.5)*.211,-.07,.845,.031,.047,wood(0xe3bb88))
  }
  for (const side of [-1,1]) {
    plank(side*.461,1.398,-.045,.106,2.024,.085,green)
    plank(side*.591,1.417,-.016,.119,2.19,.154,putty)
  }
  for (const y of [.489,1.551,2.346]) plank(0,y,-.06,.826,.154,.085,green)
  plank(0,2.503,-.036,1.398,.129,.167,putty)
  plank(0,.368,-.043,1.291,.082,.13,aged)
  sign(.005,1.018,-.056,.748,.748,uv(8,520,496,496))
  // Strap hinges, a sliding keeper and black pull.
  for (const y of [.517,1.548,2.336]) {
    b.box(.409,y,-.118,.34,.06,.032,iron(0x5a4042))
    b.rod([.53,y-.056,-.125],[.53,y+.056,-.125],.022,ink,6)
    for (const x of [.264,.452]) b.box(x,y,-.141,.02,.021,.018,bolt)
  }
  b.box(-.493,1.35,-.105,.216,.077,.036,ink)
  b.rod([-.574,1.35,-.13],[-.409,1.35,-.13],.021,zinc(0xa78367),6)
  b.line([[-.449,1.236,-.09],[-.449,1.207,-.173],[-.449,1.073,-.173],[-.449,1.051,-.09]],.017,ink,6)
  // A worn half-step with the ends of the runners visible.
  for (const s of [-1,1]) b.box(s*.419,.081,-.33,.137,.161,.522,wood(0x614034))
  t.shelf(-.594,.592,.212,-.598,-.043,3,.064,aged)
  pop()
  ctx.solid(-12.422,.1,20.442,1.195,.2,.575,{tag:'loft',grip:false})
  ctx.contact(-12.422,0,20.474,.94,.518,.56)
}

function trap(t,x) {
  const { b,plank,pick } = t
  // A cut arch with a dark reveal, modelled through the thickness of the trim.
  const y = 2.344, r = .155, z = 20.755
  const face = wood(pick(putty))
  for (const s of [-1,1]) {
    plank(x+s*.197,2.354,z+.057,.078,.451,.113,putty)
  }
  const n = 7, top = 2.586
  function point(i) {
    const angle = Math.PI*i/n
    return [x+r*Math.cos(angle),y+r*Math.sin(angle),z]
  }
  for (let i = 0; i < n; i++) {
    const a = point(i), d = point(i+1)
    b.quad(a,d,[d[0],top,z],[a[0],top,z],face)
    b.quad(d,a,[a[0],a[1],z+.115],[d[0],d[1],z+.115],wood(0x724743))
  }
  b.box(x,2.532,20.744,.061,.048,.018,wood(0xe0a55f))
  b.box(x,2.532,20.731,.015,.014,.009,ink)
}

function landing(t,ctx) {
  const { b,plank,shelf } = t
  const c = -9.9
  b.box(c,2.355,21.175,3.38,.602,.068,wood(0x251f30,.46))
  for (let i = -3; i <= 3; i++) {
    const x = c+i*.47
    trap(t,x)
    b.box(x+.23,2.364,21.018,.045,.478,.351,wood(0x613f39,.77))
    if (i === 1 || i === -3) {
      // Quietly closed bob wires between two open entries.
      b.rod([x-.18,2.316,20.901],[x+.18,2.316,20.901],.012,bolt,6)
      for (let j=-2; j<=2; j++) {
        b.rod([x+j*.058,2.159,20.942],[x+j*.058,2.426,20.885],.009,iron(0x997c61),5,.009,false)
      }
    }
  }
  plank(c,2.638,20.779,3.475,.114,.133,red)
  plank(c,2.565,20.697,3.47,.043,.068,putty)
  shelf(-11.679,-8.126,2.14,19.967,21.145,6,.059,putty)
  plank(c,2.06,19.998,3.576,.097,.082,green)
  for (const x of [-11.397,-10.366,-9.341,-8.305]) {
    b.box(x,2.02,20.429,.082,.125,.849,wood(0x86493a))
    b.beam([x,1.548,20.797],[x,2.021,20.157],.077,.087,wood(0x955342))
    b.box(x,2.057,19.949,.025,.026,.018,bolt)
  }
  // Keep the opening over the keeper's step clear up to the shelf joists.
  ctx.box(c,2.049,20.408,3.57,.188,.93)
}

function nestWindows(t) {
  const { b,plank,cladding,screen,sign } = t
  cladding(-11.659,-8.198,.353,.81,20.839,cedar,3)
  cladding(-11.659,-8.198,1.859,2.124,20.839,cedar,2)
  for (const x of [-10.864,-8.897]) {
    b.box(x,1.326,21.418,1.016,1.095,.054,wood(0x2c1e28,.6))
    for (let i=0; i<4; i++) {
      b.box(x,.85+i*.323,21.21,1.018,.042,.478,wood(0x825041,.75))
    }
    for (const u of [-.479,.012,.477]) {
      b.box(x+u,1.335,21.179,.041,1.067,.52,wood(0x734636,.88))
    }
    screen(x-.498,x+.498,.843,1.84,20.883)
    for (const offset of [-.52,.52]) plank(x+offset,1.331,20.804,.096,1.099,.104,green)
    for (const y of [.825,1.841]) plank(x,y,20.791,1.131,.091,.16,green)
    plank(x,1.351,20.85,.997,.057,.067,green)
  }
  for (const x of [-11.508,-8.246]) plank(x,1.316,20.855,.209,1.163,.087,cedar)
  cladding(-10.33,-9.428,.799,1.896,20.873,cedar,6)
  // Keeper's slate and the ledge for the stub of chalk.
  b.box(-9.89,1.295,20.77,.688,.55,.096,wood(0x463441))
  sign(-9.89,1.295,20.71,.663,.527,uv(530,534,468,372))
  for (const x of [-10.238,-9.542]) plank(x,1.295,20.73,.042,.588,.088,aged)
  for (const y of [1.021,1.571]) plank(-9.89,y,20.726,.709,.046,.102,aged)
  b.box(-9.89,1.013,20.648,.537,.052,.111,wood(0x97593d))
  b.rod([-9.767,1.051,20.629],[-9.655,1.051,20.642],.013,0xf8e8d2,6)
}

export function house(t,ctx) {
  const { b,push,pop,plank,cladding,pick } = t
  for (const x of [-13.056,-10.597,-8.395]) for (const z of [21.055,23.427]) {
    foot(t,ctx,x,z)
  }
  b.box(-10.71,.272,22.254,5.249,.142,2.869,wood(0x543332))
  plank(-10.71,.285,20.802,5.312,.176,.094,aged)
  for (const x of [-13.245,-11.688,-8.167]) {
    plank(x,1.511,20.879,.142,2.478,.205,aged)
  }
  for (const x of [-13.123,-11.663]) plank(x,1.502,20.825,.169,2.486,.068,cedar)
  cladding(-13.258,-11.612,2.518,2.728,20.836,cedar,1)
  push(-13.268,0,22.25,Math.PI/2)
  cladding(-1.406,1.407,.333,2.739,0,cedar,15)
  for (const x of [-1.333,0,1.344]) plank(x,1.518,-.041,.119,2.441,.107,aged)
  pop()
  push(-8.152,0,22.25,-Math.PI/2)
  cladding(-1.406,1.409,.333,2.739,0,aged,15)
  pop()
  push(-10.71,0,23.65,Math.PI)
  cladding(-2.61,2.606,.338,2.706,0,cedar,15)
  for (const x of [-2.523,-.884,.844,2.524]) plank(x,1.528,-.034,.131,2.473,.102,aged)
  for (let i=0; i<3; i++) {
    const x = -1.699+i*1.687
    b.beam([x-.747,.42,-.079],[x+.75,2.561,-.079],.127,.087,wood(pick(aged)),[0,0,1])
  }
  pop()
  keeperDoor(t,ctx)
  nestWindows(t)
  landing(t,ctx)
  ctx.box(-10.71,1.371,22.219,5.232,2.742,2.957)
  ctx.contact(-10.71,0,22.21,3.89,2.093,.59)
}
