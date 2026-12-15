import { createScene, durations, lengths, starts, song } from './sound/scene.js'

async function decode(ctx,url,seconds) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Audio unavailable ('+response.status+')')
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
  // Decoders without gapless MP3 support leave the encoder/decoder delay.
  const delay = buffer.duration-seconds>.022 ? 1105/48000 : 0
  return {buffer,delay}
}

async function load(ctx) {
  const [music,city] = await Promise.all([
    decode(ctx,new URL('../generated/sound/rooftops.mp3',import.meta.url),lengths.music),
    decode(ctx,new URL('../generated/sound/crossings.mp3',import.meta.url),lengths.city),
  ])
  return {music,city}
}

// One Sound switch for the score and everything else, on unless turned off
// in this browser. A browser that turned either off when they were two
// switches ('swing-music') starts with it off.
const key = 'swing-sound', older = 'swing-music'
const score = new Set(['music','lift','drive'])
function stored(on) {
  try {
    if (on === undefined) return localStorage.getItem(key) !== 'off' && localStorage.getItem(older) !== 'off'
    localStorage.removeItem(older)
    if (on) localStorage.removeItem(key)
    else localStorage.setItem(key,'off')
  } catch { /* Storage unavailable. This page only. */ }
  return true
}

// Call start, toggle or set synchronously inside a user gesture. Before then
// there is no AudioContext, sound download or per-frame audio work.
export function createSound() {
  const cue = createScene()
  const playing = new Map()
  const heard = stored()
  // Two levels, the score and the rest, always switched together.
  const on = { music:heard, effects:heard }
  let ctx, master, mix, bank, loading, last, generation=0
  let enabled = false, audible = false
  function stop() {
    if (!audible) return
    audible = false
    const end = ctx.currentTime+.075
    master.gain.setTargetAtTime(0,ctx.currentTime,.011)
    for (const {source} of playing.values()) source.stop(end)
    playing.clear()
    const fading = master
    setTimeout(()=>fading.disconnect(),130)
  }
  function start() {
    if (!on.music && !on.effects) {
      if (enabled) {
        enabled = false
        stop()
        setTimeout(()=>{ if (!enabled) ctx.suspend() },160)
      }
      return enabled
    }
    if (!globalThis.AudioContext || enabled && ctx.state === 'running') return enabled
    ctx ??= new AudioContext({latencyHint:'interactive'})
    enabled = true
    // Without a user gesture the context stays suspended until the next one.
    ctx.resume().catch(() => {})
    loading ??= load(ctx).then(data=>{
      bank = data
    }).catch(error=>{
      loading = null
      enabled = false
      ctx.suspend()
      console.warn('Could not load sound',error)
    })
    return enabled
  }
  // The Sound switch: everything on or off.
  function set(value) {
    on.music = on.effects = value
    stored(value)
    if (audible) for (const part in mix) mix[part].level.gain.setTargetAtTime(+value,ctx.currentTime,.011)
    return start()
  }
  function toggle() {
    return set(!on.effects)
  }
  // A sound made on the spot, such as the checkpoint bell: play(context, output).
  function effect(play) {
    if (audible && on.effects && ctx.state === 'running') play(ctx,mix.effects.level)
  }

  function submit(id,name,at,rate,loop,left,right) {
    const now = ctx.currentTime
    let voice = playing.get(id)
    if (!voice) {
      const music = name==='music', {level,pair} = mix[score.has(name)?'music':'effects']
      const {buffer,delay} = music?bank.music:bank.city
      const start = starts[name]+delay
      const duration = music?song:durations[name]
      // An overdub joins the score where the audio clock has it: the game's
      // clock falls behind whenever frames are dropped. Eight bars divide the song.
      const lead = playing.get('music')
      if (lead && (name==='lift' || name==='drive')) at = (lead.at+now-lead.began)%duration
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = rate
      const gain = ctx.createGain()
      gain.gain.value = left
      source.connect(gain)
      let other
      if (music) gain.connect(level)
      else {
        other = ctx.createGain()
        other.gain.value = right
        gain.connect(pair,0,0)
        source.connect(other).connect(pair,0,1)
      }
      if (loop) {
        source.loopStart = start
        source.loopEnd = start+duration
        source.loop = true
        source.start(now,start+at)
      } else {
        if (at<.05) at=0
        source.start(now,start+at)
        source.stop(now+(duration-at)/rate)
      }
      voice = {source,gain,other,left,right,rate,at,began:now}
      playing.set(id,voice)
    } else {
      if (Math.abs(voice.left-left)>.0004) {
        voice.gain.gain.setTargetAtTime(left,now,.016)
        voice.left = left
      }
      if (voice.other && Math.abs(voice.right-right)>.0004) {
        voice.other.gain.setTargetAtTime(right,now,.016)
        voice.right = right
      }
      if (Math.abs(voice.rate-rate)>.0002) {
        voice.source.playbackRate.setTargetAtTime(rate,now,.026)
        voice.rate = rate
      }
    }
    voice.tick = generation
  }

  function update(state) {
    if (!enabled || !bank) return
    if (state.paused || document.hidden) { stop(); return }
    const now = ctx.currentTime
    if (audible && (state.t<last || state.t-last>.55)) stop()
    if (!audible) {
      master = ctx.createGain()
      master.gain.value = 0
      master.gain.setTargetAtTime(1,now,.068)
      master.connect(ctx.destination)
      mix = {}
      for (const part in on) {
        const level = ctx.createGain(), pair = ctx.createChannelMerger(2)
        level.gain.value = +on[part]
        level.connect(master)
        pair.connect(level)
        mix[part] = {level,pair}
      }
      audible = true
    }
    last = state.t
    generation++
    cue(state,submit)
    for (const [id,voice] of playing) {
      if (voice.tick!==generation) {
        if (voice.source.loop) voice.source.stop()
        playing.delete(id)
      }
    }
  }
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop() })
  return { start, toggle, set, effect, update, get enabled(){return enabled},
    get on(){return on.effects} }
}
