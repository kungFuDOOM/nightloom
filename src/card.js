// The game in a frame, such as the playable card in a post on X, keeps a
// link in its top-right corner to the full site in a tab of its own. The
// build writes both into the page's first lines of script, which add the
// link to a framed page before the poster; the game never imports this.

// Whether the page is inside a frame. A parent on another origin may refuse
// to be compared: that page is framed too.
export function framed(view=globalThis){
  try{return view.top!==view.self}catch{return true}
}

const escape=text=>String(text).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')

// An open-in-a-new-tab arrow, drawn with the game's pen.
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" '+
  'stroke-linecap="round" stroke-linejoin="round"><path d="M10.4 4.3 4.4 4.6l-.3 15.3 15.4-.4.3-6"/>'+
  '<path d="m13.7 3.7 6.6-.3-.2 6.6M20.2 3.6l-8.9 8.9"/></svg>'

// A real link, not a script: a browser lets a framed page open one in a
// new tab, and a frame that may not open tabs just ignores it.
export const fullGame=origin=>`<a id="open-full" href="${escape(new URL('/',origin).href)}" target="_blank" rel="noopener" `+
  `aria-label="Open full game"><span>${arrow}<span class="label">Open full game</span></span></a>`
