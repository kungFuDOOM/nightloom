// Anonymous load funnel and failure counts. Each page reports the stages it
// reaches and any failure as a tally: no session, browser or network ID, no
// user agent, only a coarse device class and GPU family.
export const stages=['page','scene','world','frame','input','failed']
export const families=['apple','adreno','mali','powervr','xclipse','intel','nvidia','amd','software','other','none']
export const devices=['phone','tablet','desktop']
export const times=['5','10','20','40','80','more']

export function family(gl){
  if(!gl)return 'none'
  let name=''
  try{
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    name=String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).toLowerCase()
  }catch{/* A lost context has no name. */}
  for(const [key,test] of [['software',/swiftshader|llvmpipe|softpipe|software|basic render/],['apple',/apple/],
    ['adreno',/adreno/],['mali',/mali|immortalis/],['powervr',/powervr/],['xclipse',/xclipse/],
    ['nvidia',/nvidia|geforce|quadro|tegra/],['amd',/amd|radeon/],['intel',/intel/]])if(test.test(name))return key
  return 'other'
}

// Thirty-two bits tell two messages apart in a tally. The text that follows
// is cut to 80 printable characters, with every address reduced to a file
// name and any query or fragment removed.
export function describe(error){
  let text=String(error?.message??error??'unknown')
  text=text.replace(/\b(?:https?|blob|file|data):[^\s'")]+/g,url=>{
    try{return new URL(url).pathname.split('/').pop()||'url'}catch{return 'url'}
  }).replace(/[?#][^\s'")]*/g,'').replace(/[^\x21-\x7e]+/g,' ').trim()||'unknown'
  let hash=0x811c9dc5
  for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),0x01000193)
  return (hash>>>0).toString(16).padStart(8,'0')+' '+text.slice(0,80)
}

// Stages before the first frame wait in a queue, so a visit that loads
// normally costs two requests: one at the first frame, one at the first
// input. A failure goes out at once, and a page left while loading sends
// what it reached as it is hidden.
export function tally({send,allowed=()=>true,device='desktop',now=()=>performance.now()}){
  const reached=new Set(),seen=new Set()
  const urgent=new Set(['frame','input','failed'])
  let gpu='none',queue=[],pending=false
  function flush(){
    pending=false
    const events=queue
    queue=[]
    if(events.length&&allowed())send({version:1,device,gpu,events})
  }
  function add(kind,detail,soon){
    // A request holds at most six events. A full queue goes out first.
    if(queue.length>=6)flush()
    queue.push([kind,detail])
    if(soon&&!pending){
      pending=true
      queueMicrotask(flush)
    }
  }
  return {
    // The GPU family is known once the renderer exists.
    gpu(gl){gpu=family(gl)},
    stage(name){
      if(reached.has(name)||!stages.includes(name))return
      reached.add(name)
      add('stage',name,urgent.has(name))
      if(name==='frame'){
        const seconds=now()/1000
        add('time',times.find(limit=>seconds<Number(limit))??'more',true)
      }
    },
    lost(){add('lost',reached.has('frame')?'play':'load',true)},
    error(error){
      const detail=describe(error)
      if(seen.has(detail)||seen.size>=4)return
      seen.add(detail)
      add('error',detail,true)
    },
    flush
  }
}

export function vitals(){
  const current=!!__PLAY_ORIGIN__&&location.origin===__PLAY_ORIGIN__
  const coarse=matchMedia('(pointer:coarse)').matches
  const report=tally({
    device:!coarse?'desktop':Math.min(screen.width,screen.height)<600?'phone':'tablet',
    allowed:()=>current&&!navigator.webdriver,
    send(data){
      fetch('/vitals',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data),keepalive:true,credentials:'omit',referrerPolicy:'origin'})
        .catch(()=>{})
    }
  })
  addEventListener('error',e=>report.error(e.error??e.message))
  addEventListener('unhandledrejection',e=>report.error(e.reason))
  addEventListener('pagehide',report.flush)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)report.flush()})
  return report
}
