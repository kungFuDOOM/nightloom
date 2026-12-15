// Paint and stickers the car wash missed.
function shape(c, curve, style, width, ink) {
  const path = new Path2D(curve)
  if (width) { c.lineWidth = width; c.strokeStyle = ink; c.stroke(path) }
  if (style) { c.fillStyle = style; c.fill(path) }
}

function bubble(c, index) {
  const [x, size, accent, fill] = [
    [5.4, 1, '#ff7488', '#bfb3d4'], [-5.5, .83, '#f7cf5e', '#84ccd1'],
    [0, 1, '', ''], [-5.6, 1.2, '#90e7b4', '#8995d5'],
    [0, 1, '', ''], [4.5, .78, '#eca75a', '#ec9588']
  ][index]
  if (!size || !accent) return
  c.save()
  c.translate(x, 1.24)
  c.transform(size, -.03 * size, -.15, -size, 0, 0)
  c.lineJoin = 'round'
  const letters = index === 3 || index === 1 ? [
    'M-1 .15 Q-1.04-.21-.8-.51 L-.27-.61 Q-.19-.59-.22-.38 L-.58-.31 -.55-.22 C-.02-.5 -.13.44-.62.37 Q-.97.33-.8.12 L-.57.04 Q-.73-.06-1 .15',
    'M-.28-.13 C-.31-.76.64-.73.33.08 C.24.58-.54.5-.28-.13 M-.09.06 L.07-.22 -.01.09Z',
    'M.28.32 Q.38.14.39-.15 L.39-.48 Q.43-.71.65-.47 L.72-.33 .94-.55 Q1.14-.7 1.06-.37 L.99.13 Q.97.35.77.24 L.75.02 .68.11 .61.02 Q.58.42.28.32'
  ] : [
    'M-1.37.18 L-1.33-.19 Q-1.39-.53-.94-.48 L-.57-.48 Q-.44-.43-.6-.34 L-.77-.21 Q-.54-.3-.55-.07 L-.84.03 L-.7.32 Q-1.26.47-1.13-.01Z',
    'M-.88.1 Q-1.08-.33-.67-.35 Q-.33-.78-.16-.41 Q.06-.26-.32-.14 L-.07.01 Q.23.27-.33.33 L-.66.36 Q-.83.38-.81.28 L-.53.03 -.82.17Z',
    'M-.34.19 L-.04-.42 Q.24-.67.15-.02 L.37-.39 Q.41-.72.71-.53 L.51.18 Q.52.41-.06.26 L.03.02 Q-.27.55-.34.19',
    'M.43.26 Q.4.14.61-.05 L.49-.32 Q.49-.68 1.06-.53 Q1.62-.55 1.14-.13 Q1.6-.19 1.17.23 Q.62.6.43.26 M.72-.05 L.9.02 .71.16Z'
  ]
  for (const path of letters) shape(c, path, accent, .20, accent)
  c.translate(-.01, -.025)
  for (const path of letters) shape(c, path, '#28233c', .135, '#28233c')
  c.translate(-.02, -.025)
  const band = c.createLinearGradient(0, -.25, 0, .43)
  band.addColorStop(0, fill); band.addColorStop(1, '#4b5674')
  for (const path of letters) shape(c, path, band, .05, '#1b243b')
  shape(c, 'M-.94-.29 Q-.91-.4-.8-.41 M.57-.26 L.63-.43 M-.4-.39 L-.31-.41', null, .024, '#ffffffcf')
  shape(c, 'M1.02-.67L1.16-.48L1.36-.62L1.31-.46L1.54-.47L1.26-.35', null, .041, accent)
  shape(c, 'M-1.45-.16L-1.56-.26L-1.58-.1L-1.78-.01L-1.62.03L-1.69.14L-1.49.09', accent)
  c.restore()
}

export function graffiti(c, index) {
  c.save()
  c.lineJoin = c.lineCap = 'round'
  c.globalAlpha = .84
  bubble(c, index)
  for (let n = 0; n < 2; n++) {
    c.save()
    const x = n ? 2.9 - index * .8 : index % 2 ? -8.71 : 8.75
    c.translate(x, n ? 1.08 : 2.75)
    c.transform(.7, n ? .18 : -.31, .32, -.68, 0, 0)
    const color = n ? '#20172c' : index % 2 ? '#f8ede1' : '#eb5362'
    shape(c, 'M-.32-.24Q-.14-.28-.02-.24 M-.24-.12 Q.01-.27-.08-.13 L-.31.09 Q-.42.29-.09.19 L.17.16 M-.22-.06L.07.06 M-.06-.05 Q.03-.27.02.1 Q0-.17.12-.14L.07.07 M.23-.21L.12.04L.29-.14L.27.06 M-.09.21Q.18.23.34.14 M.3-.25L.33-.34 M.34-.2L.42-.25', null, .022, color)
    c.restore()
  }
  c.restore()
}
