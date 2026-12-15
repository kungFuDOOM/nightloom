// A canvas that draws nothing. The city's atlases are painted on the page;
// a tile builder only needs where each picture sits on the sheet, which the
// atlas code works out the same whatever the canvas does. Running that code
// against this canvas gives the same coordinates for a fraction of the cost,
// in a worker or in a test.

const gradient = {addColorStop() {}}
const metrics = {width:80,actualBoundingBoxAscent:58,actualBoundingBoxDescent:4,actualBoundingBoxLeft:0,actualBoundingBoxRight:80}

function context(canvas) {
  const target = {canvas,measureText:() => metrics,createLinearGradient:() => gradient,createRadialGradient:() => gradient,
    createConicGradient:() => gradient,createPattern:() => null,getImageData:(x,y,w,h) => ({width:w,height:h,data:new Uint8ClampedArray(4*w*h)}),
    createImageData:(w,h) => ({width:w,height:h,data:new Uint8ClampedArray(4*w*h)}),isPointInPath:() => false,getTransform:() => ({a:1,b:0,c:0,d:1,e:0,f:0})}
  return new Proxy(target,{
    get(t,key) { return key in t ? t[key] : typeof key === 'string' ? noop : undefined },
    set(t,key,value) { t[key] = value; return true }
  })
}
function noop() {}

export function blankCanvas(width = 300,height = 150) {
  const canvas = {width,height,style:{},getContext() { return this.ctx ??= context(this) },
    addEventListener() {},removeEventListener() {},toDataURL:() => '',convertToBlob:async () => null,transferToImageBitmap:() => null}
  return canvas
}

class Path {
  addPath() {} moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {} arc() {} arcTo() {} ellipse() {} rect() {} roundRect() {} closePath() {}
}

// Run fn with document.createElement('canvas') making blank canvases.
export function blankly(fn) {
  const had = Object.hasOwn(globalThis,'document'), document = globalThis.document
  const hadPath = Object.hasOwn(globalThis,'Path2D'), path = globalThis.Path2D
  globalThis.document = {createElement:tag => {
    if (String(tag).toLowerCase() !== 'canvas') throw new Error('No '+tag+' element here')
    return blankCanvas()
  }}
  if (!path) globalThis.Path2D = Path
  try { return fn() } finally {
    if (had) globalThis.document = document
    else delete globalThis.document
    if (!hadPath) delete globalThis.Path2D
    else globalThis.Path2D = path
  }
}
