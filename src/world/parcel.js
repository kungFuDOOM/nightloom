import * as THREE from 'three'

// Moves what a district builder made from a worker to the main thread: the
// objects, geometry, materials and textures it created, as their own fields,
// with every typed array, canvas and bitmap transferred rather than copied.
// Objects the main thread already owns (the scene, the shared uniforms) travel
// by name. Anything else a field holds must be data: a builder that keeps a
// function on an object it returns stays on the main thread.

const tags = new Map(), classes = new Map()
for (const [name, value] of Object.entries(THREE)) {
  if (typeof value === 'function' && value.prototype && !tags.has(value)) {
    tags.set(value, name)
    classes.set(name, value)
  }
}

// Bookkeeping the receiving renderer and scene assign afresh.
const skipped = new Set(['id', 'uuid', 'parent', '_onChangeCallback', 'onUploadCallback'])

export class Unsendable extends Error {}

export function packer(shared = new Map()) {
  const seen = new Map(), transfer = new Set()
  let count = 0
  function pack(value, path) {
    if (value === null || typeof value !== 'object') {
      if (typeof value === 'function') throw new Unsendable('function at ' + path)
      if (typeof value === 'symbol') throw new Unsendable('symbol at ' + path)
      return value
    }
    if (shared.has(value)) return {$shared: shared.get(value)}
    if (seen.has(value)) return {$ref: seen.get(value)}
    if (ArrayBuffer.isView(value)) {
      transfer.add(value.buffer)
      return value
    }
    if (value instanceof ArrayBuffer) {
      transfer.add(value)
      return value
    }
    if (typeof OffscreenCanvas !== 'undefined' && value instanceof OffscreenCanvas) {
      // A canvas with a context cannot move. Its picture can, as a bitmap.
      const id = count++
      seen.set(value, id)
      let bitmap = null
      try { bitmap = value.transferToImageBitmap() } catch {}
      if (!bitmap) {
        transfer.add(value)
        return {$id: id, $image: value}
      }
      transfer.add(bitmap)
      return {$id: id, $canvas: bitmap}
    }
    if (typeof ImageBitmap !== 'undefined' && value instanceof ImageBitmap) {
      const id = count++
      seen.set(value, id)
      transfer.add(value)
      return {$id: id, $image: value}
    }
    const id = count++
    seen.set(value, id)
    if (Array.isArray(value)) return {$id: id, $array: value.map((v, i) => pack(v, path + '[' + i + ']'))}
    const proto = Object.getPrototypeOf(value)
    let tag = null
    if (proto !== Object.prototype && proto !== null) {
      tag = tags.get(value.constructor)
      if (!tag || value.constructor.prototype !== proto) {
        if (value instanceof Map) return {$id: id, $map: [...value].map(([k, v], i) => [pack(k, path + '<' + i), pack(v, path + '>' + i)])}
        if (value instanceof Set) return {$id: id, $set: [...value].map((v, i) => pack(v, path + '{' + i))}
        throw new Unsendable('instance of ' + (value.constructor?.name ?? '?') + ' at ' + path)
      }
    }
    const fields = {}
    for (const key of Object.keys(value)) {
      if (tag && skipped.has(key)) continue
      fields[key] = pack(value[key], path + '.' + key)
    }
    if (!tag) return {$id: id, $object: fields}
    // Objects, geometry, materials and textures are numbered as they are made,
    // and the renderer breaks ties in draw order by those numbers.
    return typeof value.id === 'number' ? {$id: id, $class: tag, $order: value.id, fields} : {$id: id, $class: tag, fields}
  }
  return {pack, transfer: () => [...transfer]}
}

// Rebuild on the receiving side. A class instance is constructed and its
// fields assigned in place, so linked values (rotation and quaternion) stay
// linked and constructors still set up what they own.
export function unpacker(shared = new Map()) {
  const made = new Map(), pending = new Set()
  function into(target, fields) {
    for (const key in fields) {
      const field = fields[key]
      const current = target[key]
      if (field && typeof field === 'object' && field.$class && !made.has(field.$id) &&
          current && typeof current === 'object' && tags.get(current.constructor) === field.$class &&
          !(field.$class.endsWith('Texture')) && !field.$class.endsWith('Material') &&
          !field.$class.endsWith('Geometry') && !field.$class.includes('Attribute')) {
        made.set(field.$id, current)
        into(current, field.fields)
      } else target[key] = unpack(field)
    }
    return target
  }
  function unpack(value) {
    if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return value
    if ('$shared' in value) {
      if (!shared.has(value.$shared)) throw new Error('Unknown shared value ' + value.$shared)
      return shared.get(value.$shared)
    }
    if ('$ref' in value) {
      if (!made.has(value.$ref)) throw new Error('Forward reference ' + value.$ref)
      return made.get(value.$ref)
    }
    if ('$canvas' in value) {
      // Paint the bitmap back onto a canvas, so the texture uploads with the
      // same flip and alpha handling as the canvas it was drawn on.
      const bitmap = value.$canvas, canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
      canvas.getContext('2d').drawImage(bitmap, 0, 0)
      bitmap.close()
      made.set(value.$id, canvas)
      return canvas
    }
    if ('$image' in value) {
      made.set(value.$id, value.$image)
      return value.$image
    }
    if ('$array' in value) {
      const out = []
      made.set(value.$id, out)
      for (const v of value.$array) out.push(unpack(v))
      return out
    }
    if ('$map' in value) {
      const out = new Map()
      made.set(value.$id, out)
      for (const [k, v] of value.$map) out.set(unpack(k), unpack(v))
      return out
    }
    if ('$set' in value) {
      const out = new Set()
      made.set(value.$id, out)
      for (const v of value.$set) out.add(unpack(v))
      return out
    }
    if ('$object' in value) {
      const out = {}
      made.set(value.$id, out)
      for (const key in value.$object) out[key] = unpack(value.$object[key])
      return out
    }
    if (pending.delete(value.$id)) return into(made.get(value.$id), value.fields)
    const out = new (known(value.$class))()
    made.set(value.$id, out)
    return into(out, value.fields)
  }
  // Make the numbered instances first, in the order the builder made them,
  // so they draw in the same order as when built on this thread.
  unpack.prepare = parts => {
    const numbered = []
    const walk = value => {
      if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return
      if ('$order' in value) numbered.push(value)
      if ('$array' in value) value.$array.forEach(walk)
      else if ('$map' in value) value.$map.forEach(([k, v]) => { walk(k); walk(v) })
      else if ('$set' in value) value.$set.forEach(walk)
      else if ('$object' in value) Object.values(value.$object).forEach(walk)
      else if ('fields' in value) Object.values(value.fields).forEach(walk)
      else if (Array.isArray(value)) value.forEach(walk)
      else if (!('$class' in value || '$shared' in value || '$ref' in value || '$canvas' in value || '$image' in value)) Object.values(value).forEach(walk)
    }
    walk(parts)
    numbered.sort((a, b) => a.$order - b.$order)
    for (const value of numbered) {
      made.set(value.$id, new (known(value.$class))())
      pending.add(value.$id)
    }
  }
  return unpack
}

function known(tag) {
  const Class = classes.get(tag)
  if (!Class) throw new Error('Unknown class ' + tag)
  return Class
}
