import { panel, course, pilaster } from './relief.js'

const metal=(color,glow=0)=>({kind:'zinc',color,glow})
const iron=metal(0x302a41), black=metal(0x29384e), zinc=metal(0x978f93)
const oil=metal(0x374b59), pewter=metal(0x808696), nickel=metal(0xc6b6b8)
const jade=metal(0x386d70), verdigris=metal(0x5e9288), blue=metal(0x52728b)
const copper=metal(0xa55246), rose=metal(0xbd7268), bronze=metal(0x844453)
const gold=metal(0xcf9152), brass=metal(0xe1af74)
const signal=metal(0xf9b966,-1.23), opal=metal(0x8ed8d2,-1.09)
const sides=[-1,1]

// Behind these fins the curtain wall is cut out for a maintenance floor.
// Keep long intakes off the openings to the sky bridges and off setbacks.
function plenum(kit,f,j,h,plate,trim,light) {
  const {base,rise}=f.grid,w=f.width
  const y=base+j*rise-h*.5
  if(y<f.foot+1||y+h>f.r.top-.45)return
  if(f.portal&&y<f.portal.top+(f.portal.open?27:5)&&y+h>f.portal.base-1)return
  kit.face(f,397,b=>{
    panel(b,0,y,.201,w-.12,h,plate)
    course(b,0,w-.07,y+h-.18,.18,.254,trim,trim)
    panel(b,0,y,.246,w-.094,.146,trim)
    panel(b,0,y+.278,.237,w-.52,h-.736,iron)
    for(const side of sides)panel(b,side*w*.31,y+h-.36,.242,w*.341,.079,light)
  })
  kit.face(f,178,b=>{
    const n=Math.max(2,Math.round((h-.76)/.28)), pitch=(h-.74)/n
    for(let k=0;k<n;k++)panel(b,0,y+.284+pitch*k,.256,w-.67,pitch*.424,plate)
    for(let k=1;k<f.grid.cols;k++)panel(b,k*f.grid.pitch-w*.5,y+.211,.271,.101,h-.46,trim)
  })
}

// Pink castings run over the corners of the press building. The crown's
// green metal reappears in the thin upturned lip on each parapet.
function press(kit,f) {
  const {grid:g,r,width}=f
  const lo=f.foot+.318, top=r.top
  kit.face(f,412,b=>{
    for(const side of sides){
      const u=side*(width*.5-.673)
      pilaster(b,u,lo,top-.423,1.062,.211,rose,bronze,.18)
      panel(b,u,lo+.12,.241,.172,top-lo-1.084,nickel)
      const x=side*(width*.5-2*g.pitch)
      if(!f.portal||Math.abs(x-f.portal.x)>5){
        pilaster(b,x,lo+.07,top-.351,.382,.226,bronze,iron,.098)
        panel(b,x,top-Math.min(12,(top-lo)*.6),.244,.144,Math.min(12,(top-lo)*.6)-.55,signal)
      }
    }
    panel(b,0,top-.986,.177,width-.18,.543,jade)
    course(b,0,width-.06,top-.729,.191,.24,verdigris,pewter)
  })
  if(g.rows>21){
    plenum(kit,f,7,1.96,bronze,rose,signal)
    plenum(kit,f,g.rows-6,1.96,bronze,rose,signal)
  }
}

// Teal fan lights under the saucer. The narrow outer ribs change width
// at the mullions, leaving a broad quiet field for the opposite skyline.
function conservatory(kit,f) {
  const {grid:g,r,width}=f
  const count=Math.floor(g.cols*.337)
  const base=f.foot+.38, top=r.top-.345
  kit.face(f,402,b=>{
    for(const s of sides) {
      const x=(width*.5-.406)*s
      pilaster(b,x,base,top,.784,.217,verdigris,jade,.096)
      panel(b,x,base+.2,.231,.126,top-base-.281,nickel)
      for(let j=1;j<=count;j++){
        const a=(width*.5-j*g.pitch)*s
        const y=top-(count+1-j)*Math.min(10.464,(top-base)/(count+1))
        b.tri([a-.312,top,.216],[a,y,.219],[a+.314,top,.216],nickel)
        b.tri([a-.117,top,.244],[a,y+1.532,.247],[a+.111,top,.245],jade)
        const x2=a+g.pitch*s
        b.quad([a-.139,top-3.088,.171],[a+.139,top-3.088,.171],
          [x2+.139,top-.04,.171],[x2-.139,top-.04,.171],opal)
      }
    }
    panel(b,0,top-.41,.233,width-.19,.275,verdigris)
  })
  plenum(kit,f,Math.floor(g.rows*.316),2.37,jade,verdigris,opal)
}

// The split machine room above the open bridge has paired blue service
// runs all the way down to the loading bays. Silver clips mark the floors.
function services(kit,f){
  const {grid:g,r,width}=f
  const top=r.top-.197,base=f.foot+.117
  kit.face(f,446,b=>{
    for(const s of sides) {
      const x=(width*.5-.817)*s
      pilaster(b,x,base,top,1.53,.184,oil,black,.142)
      panel(b,x,base,.209,.781,top-base,blue)
      panel(b,x-s*.42,base,.234,.167,top-base,brass)
    }
    panel(b,0,top-.546,.205,width-.21,.461,pewter)
  })
  kit.face(f,232,b=>{
    for(const s of sides) {
      const x=(width*.5-.829)*s
      for(let j=1;j<g.rows;j++){
        const y=g.base+j*g.rise
        panel(b,x,y-.11,.249,1.384,.228,zinc)
        if(j%4===3)panel(b,x,y+.144,.251,.569,.379,opal)
      }
    }
  })
  if(g.rows>20)plenum(kit,f,g.rows-4,2.66,oil,pewter,opal)
}

// Slab edges are the primary feature here. Five dark levels then one
// ivory rail, picked out with old red warning lamps on alternating ends.
function ribbons(kit,f){
  const {grid:g,r,width}=f
  kit.face(f,391,b=>{
    for(let j=3;j<g.rows;j+=5){
      const y=g.base+j*g.rise
      course(b,0,width-.062,y-.314,.517,.217,pewter,nickel)
      panel(b,0,y-.537,.186,width-.39,.218,black)
      panel(b,(j%2?1:-1)*(width*.5-1.083),y-.115,.241,1.842,.211,signal)
    }
    panel(b,0,r.top-.756,.202,width-.129,.482,nickel)
    for(const s of sides){
      const x=s*(width*.5-.251)
      pilaster(b,x,f.foot+.194,r.top-.188,.459,.242,zinc,oil,.059)
    }
  })
  if(g.rows>15)plenum(kit,f,6,2.731,black,zinc,opal)
}

// Two wide mullions and their gold pinstripes climb to the twin aerials.
function receivers(kit,f) {
  const {grid:g,width,r}=f
  const base=f.foot+.163, top=r.top-.264
  const n=Math.max(1,Math.round(g.cols*.306))
  kit.face(f,420,b=>{
    for(const s of sides){
      const x=s*(width*.5-n*g.pitch)
      pilaster(b,x,base,top,.858,.207,rose,iron,.162)
      panel(b,x-.191,base,.239,.194,top-base,gold)
      panel(b,x+.192,base,.241,.073,top-base,nickel)
      const side=s*(width*.5-.519)
      pilaster(b,side,base,top,.916,.209,bronze,copper,.189)
      b.quad([x-.233,top-7.939,.144],[x+.233,top-7.939,.144],
        [side+.228,top,.144],[side-.22,top,.144],brass)
    }
    panel(b,0,top-.728,.226,width-.08,.495,copper)
    panel(b,0,top-.389,.256,width-.17,.103,signal)
  })
  if(g.rows>10)plenum(kit,f,Math.floor(g.rows*.65),1.784,bronze,rose,signal)
}

// A scalloped frieze on the older hotel fronts, matching the theatre
// pipes across the street. The offsets follow each lintel, even at corners.
function gallery(kit,f,cool){
  const {width,grid:g,r}=f
  const main=cool?jade:bronze,rim=cool?verdigris:rose
  const top=r.top-.357
  kit.face(f,294,b=>{
    panel(b,0,top-.812,.213,width-.206,.657,main)
    for(let j=1;j<g.cols;j++){
      const x=j*g.pitch-width*.5
      const h=g.rise*(1.13+(g.cols*.5-Math.abs(j-g.cols*.5))*.225)
      b.tri([x-.546,top,.256],[x,top-h,.242],[x+.526,top,.256],rim)
      b.tri([x-.309,top-.213,.271],[x,top-h+.693,.267],[x+.292,top-.213,.271],brass)
      panel(b,x,top-.647,.284,.166,.286,signal)
    }
    course(b,0,width-.114,top-.156,.157,.268,rim,brass)
  })
}

export function sidings(kit){
  for(const r of kit.lots){
    const id=r.k+'/'+r.n
    const steel=r.type==='glass'||r.type==='office'
    const profile=steel?{'3/3':press,'3/4':conservatory,'2/4':services,'2/5':ribbons,'1/6':receivers}[id]:null
    if(profile) {
      for(const f of r.faces)if(!f.blank)profile(kit,f)
    }else if(r.top>=144&&(id==='-1/4'||id==='0/6')){
      for(const f of r.faces)gallery(kit,f,id==='0/6')
    }
  }
}
