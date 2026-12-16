// Separate pen shapes for the solid marks and the lighter, broken outlines.
// NIGHTLOOM's own marks: hard-edged, geometric shapes in the HUD's ink.
const marks = {
  gauge: '<path d="M2 18a10 10 0 0 1 20 0h-3.6a6.4 6.4 0 0 0-12.8 0z"/><path d="m10.6 17.2 6.8-8.4-4 9.6z"/>',
  grip: '<path d="m17 1.5 5.5 5.5-5.5 5.5L11.5 7z"/><path class="line" style="stroke-width:3" d="M14.2 9.8 5 19"/><path d="M1.5 18.5 5.5 22.5 8 20l-4-4z"/>',
  jump: '<path d="m12 2 9 9h-5.6L12 7.6 8.6 11H3z"/><path d="m12 11 9 9h-5.6L12 16.6 8.6 20H3z"/>',
  dive: '<path d="m12 22-9-9h5.6l3.4 3.4 3.4-3.4H21z"/><path d="m12 13-9-9h5.6L12 7.4 15.4 4H21z"/>',
  pause: '<path d="M5 3h5v18H5zm9 0h5v18h-5z"/>',
  play: '<path d="M6 3l15 9-15 9z"/>',
  sound: '<path d="M2 8.5h4.5L12 4v16l-5.5-4.5H2z"/><path class="line" d="M15.5 8.6a4.8 4.8 0 0 1 0 6.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
  muted: '<path d="M2 8.5h4.5L12 4v16l-5.5-4.5H2z"/><path class="line" d="m15.5 9 6 6m0-6-6 6"/>',
  sun: '<path d="m12 6.5 1.6 3.9 3.9 1.6-3.9 1.6-1.6 3.9-1.6-3.9-3.9-1.6 3.9-1.6z"/><path class="line" d="M12 1.5v2.6M12 19.9v2.6M1.5 12h2.6M19.9 12h2.6M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>',
  moon: '<path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15z"/><path d="m17 2 .9 2.1L20 5l-2.1.9L17 8l-.9-2.1L14 5l2.1-.9z"/>',
  full: '<path class="line" d="M3 9V3h6m6 0h6v6M3 15v6h6m12-6v6h-6"/>',
  exit: '<path class="line" d="M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6"/>',
  reset: '<path class="line" style="stroke-width:2.6" d="M19.5 13A7.5 7.5 0 1 1 16 6.2"/><path d="M21.5 2.5v8h-8z"/>',
  trophy: '<path d="M7 3h10v6.5a5 5 0 0 1-10 0zm3.5 12h3v3.5H17V21H7v-2.5h3.5z"/><path class="line" d="M7 5.5H3.5V7A3.5 3.5 0 0 0 7 10.5M17 5.5h3.5V7a3.5 3.5 0 0 1-3.5 3.5"/>',
  // The camera assist: a camera marked A, and struck through when off.
  auto: '<path class="line" d="M3 7h11v10H3zm11 4 7-3.5v9L14 13"/><path class="line" style="stroke-width:1.6" d="m6.2 14.6 2.3-5 2.3 5M7 12.9h3"/>',
  manual: '<path class="line" d="M3 7h11v10H3zm11 4 7-3.5v9L14 13M3 3l18 18"/><path class="line" style="stroke-width:1.6" d="m6.2 14.6 2.3-5 2.3 5M7 12.9h3"/>',
  pulse: '<path class="line" d="M8 3h8v18H8zM4 8v8M20 8v8"/>',
  still: '<path class="line" d="M8 3h8v18H8zM3 3l18 18"/>'
}
// The author's line at the foot of the pause menu and the race card, with
// the game's source beside it.
export const credit = '<small class="credit">'+
  '<span>NIGHTLOOM</span>'+
  '<span class="dot" aria-hidden="true">·</span>'+
  '<a href="https://github.com/earthtojake/2.5d" target="_blank" rel="noopener">Based on 2.5d by Jake Fitzgerald (earthtojake), MIT</a></small>'

export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">'+marks[name]+'</svg>'

// The frame of a touch button: a thin amber thread around a dark well.
export const ring = `<svg class="rim" aria-hidden="true" viewBox="0 0 80 80">
  <rect x="7" y="7" width="66" height="66" rx="10" fill="#0c0b12" fill-opacity=".72" stroke="#c9924a" stroke-width="1.25"/>
  <rect x="12" y="12" width="56" height="56" rx="6" fill="none" stroke="#c9924a" stroke-width=".7" opacity=".4"/>
</svg>`
