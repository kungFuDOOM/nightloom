import {offscreenCanvas} from './canvas.js'

// Builders draw their atlases on document.createElement('canvas'). A worker
// has no document: give it one that makes offscreen canvases. Imported first.
if (typeof document === 'undefined') {
  globalThis.document = {
    createElement(tag) {
      if (tag !== 'canvas') throw new Error('No ' + tag + ' element in a worker')
      return offscreenCanvas()
    }
  }
}
