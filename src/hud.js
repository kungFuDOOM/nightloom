import {perf} from './perf.js'

// A frame-time readout for testing, shown with ?hud in the address.
export function createHud(quality,renderer,governor){
  const panel=document.createElement('pre')
  panel.id='frame-hud'
  panel.setAttribute('aria-hidden','true')
  panel.style.cssText='position:fixed;left:8px;top:8px;z-index:5;margin:0;padding:6px 8px;pointer-events:none;'+
    'font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#ffedcf;background:#18152fcc;white-space:pre'
  document.body.append(panel)
  const size=120,times=new Float32Array(size),sorted=new Float32Array(size)
  const sums={step:0,world:0,shadow:0,draw:0,render:0}
  let at=0,filled=0,frames=0,shown=0
  const ms=value=>value.toFixed(1).padStart(5)
  return {
    // seconds since the previous drawn frame
    frame(seconds,now){
      times[at]=seconds*1000
      at=(at+1)%size
      filled=Math.min(size,filled+1)
      frames++
      for(const key in sums)sums[key]+=perf.frame[key]
      if(now-shown<250)return
      shown=now
      sorted.set(times)
      const list=sorted.subarray(0,filled).sort()
      let total=0
      for(const value of list)total+=value
      const {width,height}=renderer.domElement,{render}=renderer.info
      const cpu=key=>ms(sums[key]/frames)
      // Narrow enough for a phone held upright.
      panel.textContent=
        `${(1000*filled/total).toFixed(0).padStart(3)} fps ${ms(total/filled)} ms  p95 ${ms(list[Math.floor(filled*.95)])}  max ${ms(list[filled-1])}\n`+
        `cpu${ms((sums.step+sums.render)/frames)}  step${cpu('step')} world${cpu('world')}\n`+
        `     shadow${cpu('shadow')}  draw${cpu('draw')}\n`+
        `${quality.mode} ${quality.name} ×${quality.scale.toFixed(2)} ${width}×${height} msaa ${quality.samples}\n`+
        `${render.calls} draws ${(render.triangles/1000).toFixed(0)}k tris  best ${governor.peak.toFixed(0)} fps`
      for(const key in sums)sums[key]=0
      frames=0
    }
  }
}
