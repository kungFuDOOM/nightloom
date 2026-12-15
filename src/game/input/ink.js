// Separate pen shapes for the solid marks and the lighter, broken outlines.
const marks = {
  gauge: '<path d="M2 17A10 10 0 0 1 22 16.4l-3.2.2A6.9 6.9 0 0 0 5.1 17zm8.6-.2 6-8.3-3 9.3a1.8 1.8 0 0 1-3-1Z"/>',
  grip: '<path d="M1 7C2 25 15 24 19 7 14 19 5 23 1 7ZM21 0c-.5 3.7-1 4-5 5 3.6.3 4.1.5 4.3 4.6.9-3.8 1.6-4 4.7-4.7-3-.4-3.8-1.1-4-4.9ZM2 13q4 14 14 5Q6 29 2 13Z"/>',
  jump: '<path d="m3 13 8.7-11.5 9.1 11.2-8.6-6.2zM10.8 9l2.7.1-1.3 13-.9-9.3zm-4.1 4.2 1.3-1.4.2 6.4zm9.5-1.6 1.4 1.7-1.8 6.1z"/>',
  dive: '<path d="m3 10.4 9 5.3 9-5.7-8.9 10.2zm2.2-6 6.7 3.8 7.4-4-7.2 8.7z"/>',
  pause: '<path d="m6 4 4.4-.5L9 20.6l-4 .5zm8-1 4.6-.3-1 17-4.3.4z"/>',
  play: '<path d="M5 2.3 21.6 12 4.1 22.5z"/>',
  sound: '<path d="m1 9 5.3-.4L12 3.7l-.7 16.6-5.6-4.7-4.8-.2z"/><path class="line" d="M15 8.6q4 3.5-.3 7.2m3.6-10.5q7 6.9-.2 13"/>',
  muted: '<path d="m1 9 5.3-.4L12 3.7l-.7 16.6-5.6-4.7-4.8-.2z"/><path class="line" d="m15.6 9.2 6.5 6m-.2-6.4-6.8 6.9"/>',
  sun: '<path d="M5 15a7 7 0 0 1 14 0zM1 17l22-.5-.2 2-22-.3zm5 4.2 11.6-.7-1 1.9z"/><path class="line" d="m12 5 .2-3M6 7 4 4m14 3 2.5-3M3 11l-2.1-1m20.2 1 2-1"/>',
  moon: '<path d="M21 15A10 10 0 0 1 9 2C-.5 4-.5 18 8.1 21c5.5 2 11-.6 12.9-6Zm-3-14q0 4-5 4 4 1 4 5 1-4 5-4-4-1-4-5Z"/>',
  full: '<path class="line" d="m3 9 .5-5.6L9 3m6 .5h6l-.4 6M3 15l.3 5.8L9 21m6 0 5.7-.5L21 15"/>',
  exit: '<path class="line" d="m3 9 6-.3L9.4 3m6 0v6l5.6.3M3 15l5.7.3L9 21m6 0v-5.7l6-.3"/>',
  reset: '<path d="M4 10A9.2 9.2 0 0 1 21 8.7c4 13-15 18-18 5.1 6.5 11 18.4 4 15-4.4-2.2-5.7-10-4.7-11.8.8l3.9 1-8.4 1.4L1 4z"/>',
  trophy: '<path d="M6 2.6 18.3 2l-.6 5.2c3.9-1.7 4.8 2.9-.9 5.3-1 1.6-2.2 2.7-3.6 3.2l.3 2.8 3.3.4.3 2.6-10.5.3.2-2.8 3.5-.4.1-2.8C8.9 15.1 7.7 14 6.8 12.3 1.3 10.1 1.9 5.3 5.8 7.2zm-.1 6.7C4.6 8.3 4 9.2 6 10.4zm12 .2-.1 1.2c1.8-1.1 1.5-2.1.1-1.2z"/>',
  // The camera assist: a camera marked A, and struck through when off.
  auto: '<path class="line" d="M3.2 7.6 14.2 7.2l.3 9.8-11.3.2ZM14.6 10.9 20.8 8l-.2 8.4-5.8-2.8"/><path class="line" style="stroke-width:1.6" d="M6.5 14.5 8.8 9.6l2.3 4.9M7.4 12.9h2.8"/>',
  manual: '<path class="line" d="M3.2 7.6 14.2 7.2l.3 9.8-11.3.2ZM14.6 10.9 20.8 8l-.2 8.4-5.8-2.8M3 2.8l18 18.4"/><path class="line" style="stroke-width:1.6" d="M6.5 14.5 8.8 9.6l2.3 4.9M7.4 12.9h2.8"/>',
  pulse: '<path class="line" d="M8.2 3.4 16 3.2l-.3 17.6-7.4-.2ZM3.6 8.2l-.3 7.6M20.6 8l-.2 7.8"/>',
  still: '<path class="line" d="M8.2 3.4 16 3.2l-.3 17.6-7.4-.2ZM3 2.8l18 18.4"/>'
}
// The author's line at the foot of the pause menu and the race card, with
// the game's source beside it.
export const credit = '<small class="credit">'+
  '<a href="https://x.com/earthtojake" target="_blank" rel="noopener">Made by @earthtojake</a>'+
  '<span class="dot" aria-hidden="true">·</span>'+
  '<a href="https://github.com/earthtojake/swingverse" target="_blank" rel="noopener">Code on GitHub</a></small>'

export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">'+marks[name]+'</svg>'

export const ring = `<svg class="rim" aria-hidden="true" viewBox="0 0 80 80">
  <path d="M41 3C19 2 4 19 4 40 3 59 20 77 39 77 62 77 76 59 76.5 39 77 19 61 4 41 3Z" fill="#140f28" fill-opacity=".52"/>
  <path d="M20 10C3 23 0 46 11 61 33 91 74 71 75 43 77 23 64 8 45 4 72 6 84 35 73 57 60 82 26 84 10 62-1 46 2 22 20 10ZM7 34Q14 1 49 5C32 1 10 10 7 34ZM38 72c16 1 27-8 31-18-5 14-20 21-31 18Z"/>
</svg>`
