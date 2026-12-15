// The canvas a district that may build in a worker draws its atlases on, on
// either thread. It is kept in memory rather than on the GPU: a worker would
// otherwise wait on the busy main thread to set up its GPU context, and the
// atlases come out the same on both paths.
export function offscreenCanvas(width = 300, height = 150) {
  const canvas = new OffscreenCanvas(width, height), get = canvas.getContext.bind(canvas)
  canvas.getContext = (type, options) => get(type, type === '2d' ? {willReadFrequently: true, ...options} : options)
  return canvas
}
