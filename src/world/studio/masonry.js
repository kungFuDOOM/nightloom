import { Matrix4 } from 'three'
import { panel } from './surfaces.js'

const iron = color => ({kind:'iron', color})
const zinc = color => ({kind:'zinc', color})
const dark = iron(0x302336), edge = zinc(0xd8b897), cable = iron(0x352c40)

export function crown(b, random) {
  b.push(8, 0, 5.525)
  b.box(0, 3.437, 0, 6.69, .075, 3.44, dark)
  b.box(0, 3.504, 0, 6.76, .085, 3.51, iron(0x80545a))
  b.box(0, 3.582, 0, 6.87, .093, 3.62, zinc(0x746877))
  b.box(0, 3.636, 0, 6.88, .028, 3.63, zinc(0xb58f7b))
  for (const s of [-1, 1]) {
    b.box(0, 3.542, s*1.813, 6.86, .031, .029, iron(0x453344))
    b.box(s*3.438, 3.542, 0, .029, .031, 3.612, iron(0x453344))
    for (let i = -3; i <= 3; i++) {
      const x = i*1.045 + .103
      b.box(x, 3.598, s*1.701, .038, .127, .25, zinc(0x948387))
      b.box(x-.015, 3.6, s*1.828, .009, .12, .008, zinc(0xceb299))
    }
    for (const z of [-1.172, -.126, .92]) {
      b.box(3.326*s, 3.598, z, .25, .127, .038, zinc(0x9f847b))
    }
  }
  // Tar paper with irregularly patched laps on the walkable top.
  b.box(0, 3.65, 0, 6.47, .019, 3.19, {kind:'tar', color:0x453947})
  for (let i = 0; i < 4; i++) {
    const z = (i-1.5)*.776
    b.box(0, 3.664, z, 6.31, .012, .763, {kind:'tar', color:[.363 + random()*.04, .32, .347 + random()*.034]})
    for (let j = 0; j < 5; j++) {
      const x = (random()-.5)*5.91, w = .075 + random()*.42
      b.box(x, 3.671, z-.37, w, .007, .017, iron(0x857376), .022*random())
    }
  }
  b.box(-2.13, 3.679, .22, 1.38, .019, .56, {kind:'tar', color:0x4c424b}, -.08)
  b.box(-2.19, 3.689, .23, 1.13, .011, .48, {kind:'tar', color:0x635456}, -.042)
  b.pop()
}

function eyelid(b) {
  // An old folded rain hood, with gussets and a porcelain cage lamp below it.
  b.box(0, 2.86, .054, 1.71, .106, .124, {kind:'stone', color:0x7f6062})
  b.beam([-.815,2.752,.311], [.815,2.752,.311], .628, .045, zinc(0x667677), [0,1,.234])
  b.box(0, 2.645, .629, 1.66, .103, .043, iron(0x484153))
  b.box(.02, 2.632, .657, 1.613, .012, .017, zinc(0xa88b77))
  for (const s of [-1,1]) {
    const x = .662*s
    b.beam([x,2.314,.035], [x,2.69,.502], .032, .031, iron(0x44354a))
    b.box(x, 2.394, .051, .061, .271, .04, iron(0x473d4a))
    b.rod([x,2.447,.074], [x,2.447,.091], .019, edge, 6)
    b.beam([s*.804,2.851,.002], [s*.804,2.69,.637], .035, .041, zinc(0xa99085))
  }
  b.box(0, 2.54, .084, .531, .19, .15, dark)
  b.box(0, 2.536, .15, .45, .136, .099, {kind:'light', color:0xffc279, glow:1.65})
  for (let i = -2; i <= 2; i++) b.box(i*.08, 2.532, .209, .009, .174, .018, iron(0x6f4341))
  b.box(0, 2.62, .17, .497, .018, .112, zinc(0x68515d))
}

function latch(b) {
  b.box(.39, 1.104, .148, .118, .312, .023, zinc(0x987661))
  b.box(.39, 1.104, .159, .095, .286, .017, zinc(0x655052))
  b.rod([.39,1.163,.169], [.39,1.163,.185], .033, edge)
  b.box(.39, 1.16, .188, .008, .022, .007, dark)
  b.rod([.39,1.048,.166], [.39,1.048,.204], .036, zinc(0xc08963))
  b.line([[.39,1.048,.2],[.39,1.048,.241],[.233,1.04,.24],[.223,1.044,.216]], .017, edge)
  for (const x of [.361,.42]) for (const y of [.989,1.224]) b.rod([x,y,.165], [x,y,.17], .006, dark)
}

function switchBox(b, p) {
  b.box(0, 1.24, .104, .591, .754, .196, dark)
  b.box(.007, 1.23, .19, .583, .734, .065, iron(0x62747d))
  b.box(.007, 1.235, .225, .535, .673, .024, iron(0x7b8481))
  b.box(-.255, 1.226, .239, .02, .668, .03, zinc(0xa58670))
  b.box(0, 1.614, .14, .643, .03, .264, zinc(0x968487))
  for (let i = 0; i < 3; i++) b.box(-.104, .99 + .037*i, .24, .17, .015, .027, iron(0x364054))
  b.box(.231, 1.245, .252, .061, .108, .047, dark)
  b.rod([.232,1.25,.268], [.232,1.25,.287], .019, edge, 7)
  p.push(new Matrix4().makeRotationZ(.144).setPosition(-.046,1.365,.243))
  panel(p, 'tag', 0, 0, 0, .416, .222)
  p.pop()
  p.push(new Matrix4().makeRotationZ(-.24).setPosition(.11,1.11,.248))
  panel(p, 'decal', 0, 0, 0, .15, .121)
  p.pop()
  for (const x of [-.136,.046]) {
    b.rod([x,.1,.109], [x,.909,.109], .037, zinc(0x645964))
    b.rod([x,.081,.109], [x,.225,.109], .06, dark)
    b.rod([x,.844,.109], [x,.916,.109], .054, iron(0x544657))
    b.box(x, .107, .07, .165, .197, .213, {kind:'tar', color:0x42384a})
  }
  b.rod([-.095,1.62,.109], [-.095,3.402,.109], .041, zinc(0x6f5a62))
  for (const y of [1.674, 2.592, 3.16]) {
    b.rod([-.095,y-.031,.109], [-.095,y+.031,.109], .061, zinc(0x997765))
    b.box(-.095, y, .042, .145, .083, .08, dark)
  }
}

export function access(b, p, ctx) {
  const cx = 2.126
  b.push(cx)
  p.push(cx)
  b.box(0, .069, .152, 1.397, .14, .476, {kind:'stone', color:0x988081})
  b.box(.031, .126, .397, 1.277, .021, .03, zinc(0xc8a886))
  b.box(0, 1.244, .04, 1.216, 2.362, .172, iron(0x202638))
  b.box(0, 1.238, .081, 1.019, 2.159, .113, iron(0x353445))
  panel(p, 'door', 0, 1.238, .14, 1.018, 2.158, {kind:'paint', color:0xffffff})
  for (const s of [-1,1]) {
    b.box(.559*s, 1.269, .118, .085, 2.273, .119, iron(0x566263))
    b.box(.535*s, 1.269, .173, .014, 2.27, .017, zinc(0x8b827a))
    b.box(.314*s, 1.666, .156, .045, .823, .04, iron(0x46505b))
  }
  for (const y of [1.266,2.063]) b.box(0, y, .157, .663, .041, .048, iron(0x5f6c6b))
  b.box(0, 2.357, .118, 1.208, .086, .119, iron(0x677271))
  panel(p, 'glass', 0, 1.665, .149, .592, .761, {kind:'glass', color:0xffedca, glow:1.17})
  b.box(0, 1.558, .174, .61, .023, .034, iron(0x643e41))
  b.box(0, 1.664, .175, .022, .802, .034, iron(0x643e41))
  b.box(0, .336, .144, .981, .297, .016, zinc(0x736668))
  b.box(0, .479, .151, .963, .016, .009, zinc(0xa59589))
  for (const y of [.366, 1.067, 2.002]) {
    b.rod([-.517,y,.179], [-.517,y+.135,.179], .021, zinc(0x695651))
    b.box(-.481, y+.063, .151, .069, .103, .017, zinc(0x887165))
  }
  b.box(-.023, .164, .149, .971, .011, .016, {kind:'light', color:0xffb454, glow:1.24})
  latch(b)
  eyelid(b)
  p.pop()
  b.pop()
  b.push(.621)
  p.push(.621)
  switchBox(b, p)
  b.pop()
  p.pop()
  b.line([[.686,1.615,.099],[.686,1.958,.099],[.759,2.041,.096],[1.183,2.041,.096],
    [1.256,2.124,.089],[1.256,2.591,.074],[1.352,2.658,.074],[2.125,2.658,.074]], .019, iron(0x664453))
  b.line([[.723,3.403,.113],[.722,3.212,.117],[.804,3.138,.117],[.999,3.094,.122],
    [1.554,3.049,.144],[2.241,3.073,.115],[2.903,3.179,.095],[3.051,3.256,.091],[3.051,3.413,.092]], .014, cable)
  ctx.contact(4.518, 0, 5.972, .72, 1.028, .51)
  ctx.box(4.462, 2.612, 5.976, .796, .47, 1.562, 'camera')
}

function grill(b, w, h) {
  b.box(0, 0, .032, w+.08, h+.08, .07, dark)
  for (let i = 0; i < 9; i++) {
    const y = h*(i-3.7)/9
    b.beam([-w/2, y, .106], [w/2, y, .106], .101, .018, iron(0x645361), [0,1,.66])
    b.box(0,y-.029,.151,w,.01,.012,iron(0x342638))
  }
  for (const s of [-1,1]) {
    b.box((w/2+.009)*s, 0, .092, .044, h+.092, .143, iron(0x706364))
    b.box(0, s*(h/2+.009), .091, w, .042, .147, iron(0x82655c))
  }
}

export function rear(b) {
  b.push(.852, 2.672)
  grill(b, .862, .526)
  b.pop()
  b.push(5.557, 2.735)
  grill(b, .611, .421)
  b.pop()
  // A leader head and drain line, including the two elbows around a cornice.
  const x = 1.863
  b.box(x, 3.292, .144, .371, .361, .261, iron(0x714d4d))
  b.box(x, 3.366, .181, .416, .043, .284, zinc(0xc18571))
  b.box(x, 3.183, .163, .361, .045, .25, zinc(0x93675e))
  b.rod([x,2.96,.141], [x,3.151,.141], .083, iron(0x88534d), 8, .177)
  b.rod([x,.234,.136], [x,3.001,.136], .071, zinc(0x674652), 10)
  b.line([[x,.324,.136],[x,.205,.136],[x,.104,.302],[x,.104,.39]], .078, iron(0x664754), 10)
  b.rod([x,.104,.385], [x,.104,.395], .061, dark)
  for (const y of [.352, 1.638, 2.924]) {
    b.rod([x,y-.034,.136], [x,y+.032,.136], .083, zinc(0xaa7562), 10)
    b.box(x, y, .046, .283, .061, .088, iron(0x68424d))
  }
}

export function lights(ctx) {
  ctx.light(4.12, 1.88, 5.976, 3.2, 0xff9b56, 1.05)
  ctx.light(11.786, 1.343, 6.598, 1.994, 0xff9a5e, 1.14)
}
