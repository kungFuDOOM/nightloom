// Get Updates: a player may leave an email address to hear when the author
// makes something new. Built in only when the build sets SIGNUP=on (see
// vite.config.js), and then offered in two places, under the pause menu's
// options and under the race's results card, and never asked for otherwise.
// The address goes in one request, to the address the build names, and
// nowhere else: not into play counts, the leaderboard or any log.

// Kept once the address is on the list, so nothing asks again.
export const joinedKey = 'swing-signup'
// The anonymous browser ID the play counts use (see stats.js), sent along
// when the browser has one. Never made here.
const visitorKey = 'swing-browser'
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/
export const longest = 254

export const words = {
  label:'Get Updates',
  small:'No spam. Only news about new things I make.',
  join:'Join',
  joined:'You’re on the list',
  invalid:'That email doesn’t look right',
  busy:'Too many tries, wait a minute',
  failed:'Couldn’t sign you up, try again'
}

// The address to send, trimmed and in lower case, or null when it is
// plainly not one: one @, something before it, a dot inside the part after
// it, no spaces or control characters, at most 254 characters.
export function address(text) {
  if (typeof text !== 'string') return null
  const email = text.trim().toLowerCase()
  if (!email || email.length > longest || /[\s\x00-\x1f\x7f-\x9f]/.test(email)) return null
  const parts = email.split('@')
  if (parts.length !== 2) return null
  const [local,domain] = parts
  return local && /^[^.]+(\.[^.]+)+$/.test(domain) ? email : null
}

function stored(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
export function joined(read=stored) {
  return read(joinedKey) === 'joined'
}
export function remember(write=(key,value)=>{ try { localStorage.setItem(key,value) } catch { /* This page only. */ } }) {
  write(joinedKey,'joined')
}
// The play counts' browser ID while it lasts, or null.
export function player(read=stored,now=Date.now()) {
  try {
    const v = JSON.parse(read(visitorKey))
    return typeof v?.id === 'string' && uuid.test(v.id) && Number.isFinite(v.expires) && v.expires > now ? v.id : null
  } catch { return null }
}

// The request: the address, where it was entered, the play ID when there
// is one, and the field people never see.
export function message(email,source,hp,id=player()) {
  return {email,source,...id ? {player_id:id} : {},hp}
}

// Sends one address. Returns 'joined', 'invalid', 'busy' or 'failed'.
export async function send(email,source,hp,{url=__SIGNUP_URL__,post=fetch,id}={}) {
  const control = new AbortController()
  const timer = setTimeout(()=>control.abort(),15000)
  try {
    const response = await post(url,{method:'POST',mode:'cors',credentials:'omit',
      headers:{'Content-Type':'application/json'},body:JSON.stringify(message(email,source,hp,id)),signal:control.signal})
    const data = await response.json().catch(()=>null)
    if (response.status === 200 && data?.ok === true) return 'joined'
    if (response.status === 400 && data?.error === 'invalid_email') return 'invalid'
    return response.status === 429 ? 'busy' : 'failed'
  } catch {
    return 'failed'
  } finally {
    clearTimeout(timer)
  }
}

// The block: a separator, the label, a field with Join, the small print and
// a line for the answer; once the address is on the list, the label and a
// line saying so, in the same room. `source` says where it is, 'menu' or
// 'results'. Escape in the field leaves it and goes no further, so it never
// closes the menu or the card; the game's own keys already ignore typing in
// a field.
export function form(source,{post}={}) {
  const node = document.createElement('form')
  node.className = 'signup'
  node.noValidate = true
  const id = 'signup-'+source
  node.innerHTML = `
    <label for="${id}">${words.label}</label>
    <div class="join">
      <input id="${id}" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off"
             autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="${longest}" placeholder="Email address">
      <input class="hp" name="hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button type="submit">${words.join}</button>
    </div>
    <small>${words.small}</small>
    <span class="said" role="status"></span>
    <div class="done" role="status" hidden>${words.joined}</div>`
  const field = node.elements.email, trap = node.elements.hp, button = node.querySelector('button')
  const said = node.querySelector('.said'), done = node.querySelector('.done')
  const parts = [node.querySelector('.join'),node.querySelector('small')]
  const tell = (text,tone='')=>{
    said.textContent = text
    said.className = 'said '+tone
  }
  node.addEventListener('submit',async e=>{
    e.preventDefault()
    if (button.disabled) return
    const email = address(field.value)
    if (!email) {
      tell(words.invalid,'bad')
      field.focus()
      return
    }
    button.disabled = true
    node.classList.add('busy')
    tell('')
    const answer = await send(email,source,trap.value,{post})
    button.disabled = false
    node.classList.remove('busy')
    if (answer === 'joined') {
      remember()
      field.value = ''
      paint()
    } else tell(words[answer],'bad')
  })
  field.addEventListener('input',()=>{ if (said.classList.contains('bad')) tell('') })
  field.addEventListener('keydown',e=>{
    if (e.key !== 'Escape') return
    e.preventDefault()
    e.stopPropagation()
    field.blur()
  })
  // The field, or that the address is on the list. `fresh` clears the last answer.
  function paint(fresh=false) {
    const on = joined()
    node.classList.toggle('joined',on)
    for (const part of parts) part.hidden = on
    done.hidden = !on
    if (fresh || on) tell('')
  }
  paint()
  return {node,field,paint}
}
