import {createQuality,createGovernor,resolution,modes} from './quality.js'
import {createHud} from './hud.js'

// The page's side of live quality: the saved Graphics choice, the lighter
// tier after a lost context or a killed load, and the governor and HUD for
// the frame loop.
const modeKey='swing-quality',lostKey='swing-lost',loadKey='swing-loading'

// The crash guard. A phone that runs out of memory kills the tab outright:
// no lost context, no error, often an automatic reload into the same crash.
// So every load leaves a mark in this browser, removed once the game has run
// stably or when the page is closed or left. A recent mark at the next load
// means that load was killed, and this one opens lighter, one step per kill:
//   step 1  the light tier, and High falls back to Auto, the saved choice too;
//   step 2  for a load killed on the light tier: Low, saved as the Graphics
//           choice, and fewer pixels than the light tier draws.
// Step 2 is the end of the ladder. A load killed there opens at step 2 again:
// nothing lighter is left, and the page stays playable wherever it can be.
export const guard={
  // An older mark is a page that was left loading, not a crash.
  recent:10*60e3,
  // Tiles keep arriving after the first frame, and memory peaks there: on a
  // throttled phone profile Manhattan's graphics memory still grows for about
  // 13 s after it. A killed load dies in that stretch; 20 s leaves a margin.
  stable:20e3,
  // Step 2's pixel budget, as a share of the light tier's: a 0.8 step down
  // in the render scale.
  shrink:.64
}

function stored(store,key,value){
  try{
    if(value===undefined)return store().getItem(key)
    if(value===null)store().removeItem(key)
    else store().setItem(key,value)
  }catch{/* Storage unavailable. */}
  return null
}
const local=()=>localStorage,session=()=>sessionStorage

// The step this load takes: 0 without a recent mark, else one past the
// killed load's, at most 2.
function stepAfter(mark,now){
  try{
    const {at,step}=JSON.parse(mark)
    if(!(now-at>=0&&now-at<guard.recent))return 0
    return Math.min(2,(Number(step)||0)+1)
  }catch{return 0}
}

// capPhoneHigh: on a touch device, High draws no more pixels and no more
// samples than the light tier. Off by default.
export function graphics(params,proof,{capPhoneHigh=false}={}){
  const now=Date.now()
  // A capture build never guards: its tools pick every setting themselves.
  const step=proof?0:stepAfter(stored(local,loadKey),now)
  const coarse=matchMedia('(pointer:coarse)').matches
  // ?quality=auto|high|low overrides the saved pause-menu choice for one visit.
  let mode=[params.get('quality'),proof?null:stored(local,modeKey)].find(m=>modes.includes(m))??'auto'
  if(step>=1&&mode==='high'){
    mode='auto'
    if(stored(local,modeKey)==='high')stored(local,modeKey,null)
  }
  if(step>=2){
    mode='low'
    stored(local,modeKey,'low')
  }
  // A page that lost its graphics context reloads on the lighter tier:
  // smaller atlases and shadow maps and fewer pixels, whatever the device.
  const recovering=!proof&&(stored(session,lostKey)==='1'||step>0)
  const low=proof?params.has('low'):
    coarse||navigator.deviceMemory<=4||mode==='low'||recovering
  // In the capture build ?level=0..3 pins one quality level and ?effort=0..2
  // one main-thread effort, for measurements.
  const pin=proof&&params.has('level')?Number(params.get('level')):undefined
  const hold=proof&&params.has('effort')?Number(params.get('effort')):undefined
  const light=createQuality({tier:'low'})
  const limit=proof?undefined:
    step>=2?{most:light.budget.most*guard.shrink,samples:light.samples}:
    capPhoneHigh&&coarse?{most:light.budget.most,samples:light.samples}:undefined
  const quality=createQuality({tier:low?'low':'high',mode,pin,hold,limit})

  // The mark for this load. A load already as light as step 1 counts as one,
  // so a kill there goes straight to step 2.
  const mark=JSON.stringify({at:now,step:step||(low&&mode!=='high'?1:0)})
  let settled=proof,shown=false,timer=0
  const clear=()=>{if(stored(local,loadKey)===mark)stored(local,loadKey,null)}
  if(!proof){
    stored(local,loadKey,mark)
    // A page closed, reloaded or left was not killed.
    addEventListener('pagehide',()=>{clearTimeout(timer);clear()})
    // Back from the page cache before it had settled: still on watch.
    addEventListener('pageshow',e=>{
      if(!e.persisted||settled)return
      stored(local,loadKey,mark)
      if(shown)timer=setTimeout(steady,guard.stable)
    })
  }
  function steady(){settled=true;clear()}

  return {
    quality,low,recovering,step,
    // Drawing-buffer pixels per CSS pixel at full scale.
    nominal(w,h){return resolution(quality,w,h,devicePixelRatio).nominal},
    // The first frame is up: the load counts as safe once it has run on for
    // guard.stable.
    ready(){
      if(settled||shown)return
      shown=true
      timer=setTimeout(steady,guard.stable)
    },
    // The pause menu's Graphics button: Auto, High, Low, and round again.
    cycle(){
      const next=modes[(modes.indexOf(quality.mode)+1)%modes.length]
      quality.setMode(next)
      stored(local,modeKey,next==='auto'?null:next)
    },
    lost(){stored(session,lostKey,'1')},
    // The frame loop's part. resized() is called whenever the buffers must
    // change size: a new scale, level or mode.
    pace(renderer,resized){
      const governor=createGovernor(quality)
      const hud=params.has('hud')?createHud(quality,renderer,governor):null
      quality.on(resized)
      return {
        // The drawing-buffer size for a canvas of w by h CSS pixels.
        size(w,h){
          const {nominal,lowest}=resolution(quality,w,h,devicePixelRatio)
          governor.fit(lowest)
          governor.reset()
          const f=nominal*quality.scale
          return [w*f,h*f]
        },
        reset:governor.reset,
        // Once per drawn frame: seconds since the last one, main-thread
        // milliseconds spent on it, and the frame's timestamp.
        frame(seconds,cpu,now){
          if(governor.frame(seconds,cpu))resized()
          hud?.frame(seconds,now)
        }
      }
    }
  }
}
