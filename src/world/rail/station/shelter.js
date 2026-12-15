import { both, ink, iron, light, north, panel, paper, steel, top } from '../yard/surfaces.js'

const brass=iron(0xcf9360), porcelain=iron(0xffdfaa), glass=light(0xffe4ac,-1.41)
const white=light(0xfff4dc,-1.08)

// The new pavilion carries a butterfly roof in two sheets of enamel.
// The old elevated station has retained its copper barrel and scallops.
export function shelter({base,trim,paint,atlas,solid,edge,frame,id,line}) {
  const cream=id?iron(0xecbd8c):iron(0xc78d54)
  const steel=id?iron(0x729797):iron(0x547172)
  const roof=id?iron(0x81bdb4):iron(0x506e6c)
  const profile=id?[[4.572,5.17],[5.492,4.931],[6.381,4.711],[7.112,4.929],[7.92,5.19]]
    :[[4.572,4.703],[5.112,5.083],[6.307,5.23],[7.329,5.083],[7.92,4.755]]
  for(let i=0;i<profile.length-1;i++) {
    const [z0,y0]=profile[i],[z1,y1]=profile[i+1]
    const z=(z0+z1)*.5, y=(y0+y1)*.5, color=i%2?roof:steel
    base.quad([-22,y0,z0],[-22,y1,z1],[22,y1,z1],[22,y0,z0],color)
    base.quad([-22,y0-.146,z0],[22,y0-.146,z0],[22,y1-.146,z1],[-22,y1-.146,z1],id?porcelain:iron(0x8d6b59))
    solid(0,y-.073,z,44,.185,z1-z0,{tag:'canopy'})
    for(const sign of both) {
      const x=22*sign
      base.quad([x,y0,z0],[x,y1,z1],[x,y1-.146,z1],[x,y0-.146,z0],cream)
    }
    for(let j=-11;j<=11;j++) {
      const x=j*1.995
      trim.quad([x-.032,y0+.026,z0],[x-.032,y1+.026,z1],[x+.032,y1+.026,z1],[x+.032,y0+.026,z0],frame)
    }
  }
  for(const j of [0,profile.length-1]) {
    const [z,y]=profile[j]
    base.box(0,y-.09,z,44.11,.228,.067,frame)
    trim.box(0,y-.024,z,44.14,.048,.095,cream)
    if(!id)for(let i=0;i<44;i++) {
      const x=i-22
      trim.quad([x,y-.195,z],[x+1,y-.195,z],[x+.789,y-.337,z],[x+.211,y-.337,z],frame)
    }
    edge(0,y-(id?.09:.16),z,44,.192+(id?0:.093),.077)
  }
  for(const x of [-20,-12,-4,4,12.65,20]) {
    const h=id?4.796:4.912
    base.box(x,h/2,7.095,.182,h,.204,frame)
    solid(x,h/2,7.095,.182,h,.204,{tag:'column'})
    trim.box(x,.183,7.095,.316,.361,.319,ink)
    trim.box(x,.361,7.095,.325,.038,.333,brass)
    trim.box(x,3.593,7.095,.239,.262,.242,cream)
    trim.box(x,3.47,7.095,.262,.052,.267,frame)
    top(trim,x,.018,7.071,.776,.89,{color:0x51434b,kind:'stone'})
    for(let i=1;i<profile.length;i++) {
      const [a,y]=profile[i-1],[b,h]=profile[i]
      trim.beam([x,y-.164,a],[x,h-.164,b],.141,.129,frame)
    }
    trim.beam([x,3.72,7.095],[x,4.715,5.288],.109,.108,frame)
    edge(x,3.97,6.663,.136,.54,.957)
    edge(x,4.468,5.741,.136,.514,.917)
    for(const d of both)trim.beam([x,3.792,7.074],[x+d*.84,h-.077,7.074],.093,.095,frame)
  }
  for(let i=-2;i<=2;i++) {
    const x=i*8
    trim.box(x,4.454,5.595,2.75,.082,.342,frame)
    trim.box(x,4.385,5.595,2.65,.065,.248,glass)
  }
  // Information boards hang at the back, clear of the exit path.
  for(const x of [-16,0,16]) {
    base.box(x,2.036,7.276,4.46,1.03,.127,frame)
    panel(paint,x,2.06,7.201,4.398,.812,paper,atlas.name[id],north)
    panel(paint,x,2.06,7.352,4.398,.812,paper,atlas.name[id])
    trim.box(x,1.624,7.193,4.36,.045,.061,brass)
    trim.box(x,2.493,7.247,4.562,.084,.244,cream)
    edge(x,2.036,7.276,4.46,1.03,.144)
    for(const d of both) {
      trim.box(x+d*1.933,1.23,7.323,.088,2.46,.088,frame)
      edge(x+d*1.933,.779,7.323,.088,1.558,.088)
    }
  }
  for(const x of [-16,0,16]) {
    base.box(x,3.692,6.311,3.066,.796,.123,ink)
    for(const d of both) {
      panel(paint,x,3.692,6.311+d*.065,2.97,.775,white,atlas.direction[line],d>0?0:north)
      trim.box(x+d*1.078,4.362,6.311,.04,.846,.037,frame)
    }
    edge(x,3.692,6.311,3.066,.796,.125)
  }
}

function bench({trim,frame,id,edge},x,l) {
  const wood={kind:'wood',color:id?0xb87650:0xac5a39}
  trim.box(x,.424,6.837,l,.12,.542,wood)
  trim.box(x,.767,7.074,l,.6,.094,wood)
  for(const y of [.583,.764,.955])trim.box(x,y,7.014,l,.03,.021,ink)
  for(const d of both) {
    const a=x+d*(l*.5-.231)
    trim.box(a,.21,6.865,.151,.42,.413,frame)
    trim.box(a,.597,6.86,.063,.3,.383,brass)
  }
  top(trim,x,.011,6.929,l+.086,.909,{color:0x584449,kind:'stone'})
  edge(x,.245,6.837,l,.49,.544)
  edge(x,.736,7.075,l,.614,.119)
}

export function fixtures(site) {
  const {trim,edge,id,paint,atlas,frame}=site
  const boards=[atlas.playbill,atlas.route,atlas.night]
  for(const [i,x] of [-8,6.317,22.66].entries()) {
    trim.box(x,1.393,7.169,1.354,2.16,.149,ink)
    trim.box(x,2.473,7.161,1.478,.083,.273,brass)
    panel(paint,x,1.396,7.084,1.296,1.941,white,boards[id?2-i:i],north)
    panel(paint,x,1.396,7.25,1.292,1.97,paper,boards[id?i:2-i])
    trim.box(x,.205,7.169,.651,.413,.117,frame)
    edge(x,1.393,7.169,1.365,2.162,.193)
    edge(x,.181,7.169,.651,.361,.117)
  }
  for(const x of [-16,0,16])bench(site,x,2.876)
  for(const x of [-28,31]) {
    trim.box(x,1.271,7.423,3.24,1.814,.112,ink)
    panel(paint,x,1.271,7.36,3.116,1.711,paper,atlas.art,north)
    panel(paint,x,1.271,7.48,3.116,1.711,paper,atlas.art)
    edge(x,1.271,7.423,3.24,1.814,.119)
  }
  for(const x of [-24,25]) {
    trim.box(x,.521,7.038,.497,1.042,.494,steel)
    trim.box(x,1.026,7.034,.521,.083,.531,ink)
    panel(paint,x,.501,6.782,.312,.938,paper,atlas.lamps,north)
    top(trim,x,1.071,7.036,.33,.294,ink)
    edge(x,.536,7.037,.507,1.072,.519)
  }
}
