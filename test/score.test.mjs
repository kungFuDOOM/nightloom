import test from 'node:test'
import assert from 'node:assert/strict'
import {bar,song,session,drive,durations,starts,lengths,guard,createScene} from '../src/sound/scene.js'

const rate=48000

test('the score loops on a bar line, and eight bars of overdub divide it',()=>{
  // Half-time at 144: a bar is 80000 samples, so every cut falls on a whole one.
  assert.equal(Math.round(bar*rate),80000)
  assert.equal(Math.round(song*rate),128*80000)
  assert.equal(durations.lift,drive)
  assert.equal(Math.round(drive*rate),8*80000)
  assert(Math.abs(lengths.music-song-2*guard)<1e-9)
  for(const t of [0,bar,37.3,song-1e-3,song,song+bar/2,5*song+121.9]){
    const heard={}
    const cue=createScene()
    cue({t,x:0,y:60,z:0,mode:'air',age:1,speed:40,peak:1},(id,name,at)=>{heard[id]=at})
    assert(heard.music>=0&&heard.music<song)
    // Both overdubs sit at the same place in the bar as the score, wherever the loop is.
    for(const id of ['lift','drive']){
      const apart=(heard[id]-heard.music)/bar
      assert(Math.abs(apart-Math.round(apart))<1e-9,id+' is '+apart+' bars from the score at '+t)
    }
  }
})

test('every bass note is one the checkpoint bells can ring over',async()=>{
  const {phrases}=await import('../scripts/sound/score.mjs')
  assert.equal(phrases.length*8*bar,song)
  // The bells climb D E F# A B from 293.66 Hz.
  const bells=new Set([0,2,4,7,9].map(n=>(62+n)%12))
  for(const [kind,bars] of phrases){
    assert.equal(bars.length,8,kind)
    for(const hits of bars)for(const [position,pitch,length] of hits){
      assert(bells.has(pitch%12),'MIDI '+pitch+' is outside the bells')
      assert(position>=0&&position+length<=16.5,'A note runs far into the next bar')
      // The third beat is the snare's.
      assert(position!==8)
    }
  }
  // The loop closes on one held note and opens on a rest, so the cut is in silence.
  assert.deepEqual(phrases.at(-1)[1].at(-1),[[0,30,12.75]])
  assert(phrases[0][1][0][0][0]>0)
})

test('the overdubs are eight bars long and leave headroom',async()=>{
  const {lift,drive:drums}=await import('../scripts/sound/score.mjs')
  for(const take of [lift(),drums()]){
    assert.equal(take.length,8*80000)
    let peak=0
    for(const v of take){
      assert(Number.isFinite(v))
      peak=Math.max(peak,Math.abs(v))
    }
    assert(peak>.2&&peak<.87,'Peak '+peak)
  }
  // The hands of the drive fall on the second and fourth beats, not on the snare's third.
  const take=drums(), level=beat=>{
    let sum=0
    const from=Math.round(beat*bar/4*rate)
    for(let i=from;i<from+2400;i++)sum+=take[i]**2
    return Math.sqrt(sum/2400)
  }
  for(const b of [0,1,2,4,5,6])assert(level(4*b+1)>4*level(4*b+2)&&level(4*b+3)>4*level(4*b+2),'bar '+b)
})

test('the score makes way for the quartet, which keeps its own time',()=>{
  assert.equal(session,48)
  const level=(x,y,z)=>{
    let music=null,room=0
    createScene()({t:10,x,y,z},(id,name,at,rate,loop,l)=>{
      if(id==='music')music=l
      if(name.startsWith('fm')||name.startsWith('room'))room++
    })
    return {music,room}
  }
  // High over the city, clear of the trains, and then on the roof where they play.
  const above=level(0,300,0), roof=level(102.2,25,134.85)
  assert(Math.abs(above.music-.62)<1e-9&&!above.room)
  assert(roof.room>0&&roof.music<.1*above.music+1e-9&&roof.music>0)
})

// A stand-in for the browser's audio graph that records what is started and when.
function fakeAudio(){
  const started=[]
  const param=()=>({value:0,setTargetAtTime(){}})
  const node=extra=>({connect:to=>to,disconnect(){},...extra})
  class AudioContext{
    currentTime=5
    destination=node()
    resume(){return Promise.resolve()}
    suspend(){return Promise.resolve()}
    decodeAudioData(file){return Promise.resolve({duration:0,stereo:file.byteLength===2})}
    createGain(){return node({gain:param()})}
    createChannelMerger(){return node()}
    createBufferSource(){
      const ctx=this
      return node({playbackRate:param(),stop(){},start(when,offset){
        started.push({when,offset,loop:this.loop,loopStart:this.loopStart,music:this.buffer.stereo,now:ctx.currentTime})
      }})
    }
  }
  return {AudioContext,started}
}

test('the drums join the score where the audio clock has it',async()=>{
  const {AudioContext,started}=fakeAudio()
  const before={AudioContext:globalThis.AudioContext,document:globalThis.document,fetch:globalThis.fetch}
  globalThis.AudioContext=AudioContext
  globalThis.document={hidden:false,addEventListener(){}}
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(String(url).includes('rooftops')?2:1)})
  let ctx
  globalThis.AudioContext=class extends AudioContext{constructor(){super();ctx=this}}
  try{
    const {createSound}=await import('../src/sound.js')
    const sound=createSound()
    assert.equal(sound.start(),true)
    await new Promise(done=>setTimeout(done,10))
    // The game's clock loses a little on every frame, as it does when frames are dropped.
    let t=300
    const frame=peak=>{
      t+=.047
      ctx.currentTime+=.05
      sound.update({t,x:0,y:60,z:0,mode:'air',age:1,speed:40,peak})
    }
    for(let i=0;i<400;i++)frame(0)
    const voice=start=>started.find(s=>s.loop&&!s.music&&Math.abs(s.loopStart-start)<1e-9)
    const music=started.find(s=>s.music), lift=voice(starts.lift)
    assert(music&&lift&&!voice(starts.drive))
    assert.equal(lift.when,music.when)
    for(let i=0;i<40;i++)frame(1)
    const drums=voice(starts.drive)
    assert(drums&&drums.when>music.when+19)
    const score=music.offset-starts.music+drums.when-music.when
    const apart=(drums.offset-starts.drive-score)/bar
    assert(Math.abs(apart-Math.round(apart))<1e-9,'The drums came in '+apart+' bars from the score')
    // The game's own clock had drifted by more than a beat by then.
    const drift=(t-300-(ctx.currentTime-5))/bar
    assert(Math.abs(drift-Math.round(drift))>.15)
    sound.toggle()
  }finally{
    Object.assign(globalThis,before)
  }
})
