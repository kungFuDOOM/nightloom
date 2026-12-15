import { brass,gold,copper,patina,charcoal,bronze,oyster,jade,slate,pearl,
  lit,glint,pane,signal,panel,mark } from './materials.js'

const red={color:0x89373b,kind:'paint'}
const pale={color:0xa99b96,kind:'paint'}
const dark={color:0x43363b,kind:'iron'}
const zinc={color:0x717182,kind:'zinc'}
const shadow={color:0x28263b,kind:'tar',ao:.65}

// A service bay gives the narrow side of the pavilion a human scale.
// The door and ventilators share the same recessed stone lintel, and
// a conduit under the sill leads to a separate switch cabinet.
export function access(draw,side,x,z,width,height,seed) {
  const c=seed%2?jade:red
  const u=-width*.23
  const a=width*.17,w=Math.min(width*.34,4.98)
  const bay=(at,fn)=>draw(at,b=>{
    b.push(x,0,z,side*Math.PI/2)
    fn(b)
    b.pop()
  })
  bay(162,b=>{
    panel(b,0,.32,.075,width,.64,slate)
    b.box(0,height-.39,.041,width,.39,.159,bronze)
    b.box(0,height-.17,.041,width,.13,.19,patina)
    b.box(u,1.33,.076,1.64,2.66,.152,shadow)
    panel(b,u,1.23,.175,1.31,2.43,c)
    b.box(a,1.87,.083,w,1.79,.166,zinc)
    panel(b,a,1.87,.204,w-.15,1.61,charcoal)
    if(height>5.7) {
      const t=height-2.07
      b.box(0,t,.082,width*.783,1.47,.16,dark)
      panel(b,0,t,.182,width*.743,1.31,charcoal)
      b.box(0,t+.75,.14,width*.825,.115,.33,patina)
      for(let i=-3;i<=3;i++)panel(b,i*width*.092,t,.212,width*.069,.94,i===2?lit:pane)
    }
  })
  bay(83,b=>{
    for(let i=0;i<9;i++)panel(b,a,1.17+i*.173,.238,w-.22,.062,zinc)
    b.box(a,1.87,.228,.067,1.61,.058,bronze)
    for(const s of [-1,1])b.box(u+s*.711,1.26,.168,.056,2.47,.09,pearl)
    b.box(u,2.71,.137,2.02,.172,.33,patina)
    b.box(u,2.59,.212,.62,.081,.114,lit)
    panel(b,u,1.87,.191,.55,.65,slate)
    panel(b,u,1.87,.212,.49,.59,pane)
    panel(b,u,.184,.199,1.16,.257,bronze)
    const cabinet=width*.425
    b.box(cabinet,1.46,.101,.57,.97,.211,dark)
    panel(b,cabinet,1.47,.219,.483,.877,zinc)
    panel(b,cabinet,1.68,.24,.302,.126,brass)
    mark(b,u+.84,.392,cabinet,.392,.16,.079,copper)
    mark(b,cabinet,.392,cabinet,1,.164,.083,copper)
    mark(b,u+.84,.365,u+.84,2.682,.171,.073,copper)
    if(height>5.7) {
      const t=height-2.07
      for(let i=-4;i<=4;i++) {
        const x=(i-.5)*width*.092
        if(i>-4)b.box(x,t,.185,.081,1.34,.127,brass)
      }
      for(let i=-2;i<=2;i++)panel(b,0,t+i*.216,.22,width*.77,.055,bronze)
      if(height>8){
        const x=width*.439
        for(const s of [-1,1])b.box(x+s*.301,(height+2.75)*.5,.141,.047,height-2.59,.142,zinc)
        for(let i=0;i<19;i++)b.box(x,2.99+(height-3.1)*i/18,.199,.66,.043,.067,zinc)
      }
    }
    for(let i=0;i<4;i++){
      const pos=-width*.4+i*width*.25
      mark(b,pos,.68,pos,height-.58,.122,.061,bronze)
    }
  })
  bay(39,b=>{
    const cabinet=width*.425
    b.box(u+.47,.98,.22,.183,.069,.125,brass)
    panel(b,u,1.29,.206,.39,.215,pale)
    for(let i=0;i<3;i++)panel(b,u,1.33-.048*i,.214,.297-.034*i,.021,red)
    for(let j=0;j<3;j++)panel(b,u-.15+j*.15,1.87,.232,.023,.59,charcoal)
    for(let i=0;i<6;i++)panel(b,cabinet,1.56-.063*i,.239,.302,.031,slate)
    panel(b,cabinet+.12,1.797,.247,.043,.046,signal)
    panel(b,cabinet+.06,1.797,.247,.043,.046,glint)
    for(const i of [-2,-1,0,1,2])panel(b,u+.84,.594+i*.044,.216,.082,.016,i%2?gold:bronze)
    for(const s of [-1,1]){
      mark(b,u+s*.64,.251,u+s*.51,.33,.204,.021,copper,.091)
      mark(b,u+s*.61,.433,u+s*.528,.395,.209,.022,oyster,.012)
    }
    b.quad([u-.94,.023,1.01],[u+.94,.023,1.01],[u+.94,.023,.21],[u-.94,.023,.21],slate)
    for(let i=0;i<12;i++){
      const x=u-.85+i*.15
      b.quad([x,.03,.94],[x+.055,.03,.94],[x+.055,.03,.31],[x,.03,.31],charcoal)
    }
  })
}

// Weathering ledges at the foot of the upper tower. A few broken slivers
// of polished metal stay in silhouette as seen from the far bank.
export function seam(p,m) {
  const finish=m.type==='glass'?{color:0x9ae4db,kind:'zinc',glow:-1.34}:
    {color:0xffbd7b,kind:'zinc',glow:-1.26}
  for(const f of m.faces){
    if(f.width<15||f.nz<.7)continue
    const h=Math.min(30,(m.top-m.base)*.55)
    const x=f.width*.5-.66
    p.face(f,Infinity,b=>{
      panel(b,x,m.top-h*.5,.225,.34,h,finish)
      panel(b,x-f.width*.24,m.top-.472,.227,f.width*.472,.365,finish)
      panel(b,-x,m.top-h*.11,.23,.286,h*.22,finish)
    })
  }
}
