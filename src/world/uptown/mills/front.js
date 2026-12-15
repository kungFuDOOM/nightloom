import { panel, pilaster } from '../relief.js'

export const iron=color=>({kind:'iron',color})
export const stone=color=>({kind:'stone',color})
export const brick=color=>({kind:'brick',color})
export const ink=iron(0x282136), alloy=iron(0x504457), zinc=iron(0x917677)
export const green=iron(0x34565c), mint=iron(0x6c9587), brass=iron(0xbc8055)
export const pearl=stone(0xe1b486), buff=stone(0xbd835f)
export const basalt=stone(0x48313d), ash=stone(0x82585c)
export const leftRight=[-1,1]

// Recut openings on the original structural grid. Partition the wall into
// rectangular runs so the same occupied rooms, glass and moving reflections
// continue behind the new masonry. Each cell belongs to exactly one run.
function layOut(kit,f,cells,pitch,rise) {
  const {cols,rows,width,base}=f
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++) {
    const a=cells[j][i]
    if(!a)continue
    let right=i+1, end=j+1
    while(right<cols && cells[j][right]===a)right++
    above:while(end<rows) {
      for(let k=i;k<right;k++)if(cells[end][k]!==a)break above
      end++
    }
    for(let k=j;k<end;k++)cells[k].fill(null,i,right)
    const u=(i+right)*pitch*.5-width*.5
    kit.wall({...f, x:f.x+f.nz*u,z:f.z-f.nx*u,seed:f.seed+757*i+89*j,
      width:(right-i)*pitch,base:base+j*rise,top:base+end*rise,
      cols:(right-i)*(a.panes||1),rows:Math.ceil((end-j)/(a.levels||1)),
      kind:a.kind||'brick',color:a.color,type:a.type||'mill',blank:!a.fill,
      xFill:a.fill||.5,yFill:a.height||f.yFill,coat:[1,1,1,a.silver||0]})
  }
}

export function elevation(kit,f,parts) {
  const {width:w,base,top,cols:n,rows:m}=f
  const pitch=w/n,rise=(top-base)/m
  const x=i=>pitch*i-w*.5, y=j=>base+rise*j
  const cells=Array.from({length:m},()=>Array(n))
  const layers=new Map()
  function work(range,fn,art=false) {
    const key=art?-range:range
    if(!layers.has(key))layers.set(key,[])
    layers.get(key).push(fn)
  }
  function set(pattern,i=0,end=n,j=0,stop=m) {
    for(let k=j;k<stop;k++)cells[k].fill(pattern,i,end)
  }
  function print(part,u,v,d,width,height,paint,range=246,flip=false) {
    work(range,b=>{
      const a=u-width*.5,c=u+width*.5
      const uv=parts[part]
      b.quad([a,v,d],[c,v,d],[c,v+height,d],[a,v+height,d],paint,
        flip?[uv[1],uv[0],uv[3],uv[2]]:uv)
    },true)
  }
  function course(v,h,d,mat,rim=mat,u=0,width=w-.06,range=368) {
    work(range,b=>{
      const a=u-width*.5,c=u+width*.5
      panel(b,u,v,d,width,h,mat)
      b.quad([a,v,0],[c,v,0],[c,v,d],[a,v,d],basalt)
      b.quad([a,v+h,d],[c,v+h,d],[c,v+h,0],[a,v+h,0],rim)
    })
  }
  function pier(u,v,h,width,d,face,side=basalt,bevel=.05) {
    work(380,b=>pilaster(b,u,v,v+h,width,d,face,side,bevel))
  }
  function raise(){
    layOut(kit,f,cells,pitch,rise)
    for(const [key,line] of layers) {
      kit.face(f,Math.abs(key),b=>{for(const fn of line)fn(b)},key<0?'ironwork':undefined)
    }
  }
  return {f,w,n,m,base,top,pitch,rise,x,y,work,set,print,course,pier,raise}
}

// Roll of zinc at the roof, brick corbel table and a bevelled stone
// water table at the dividing line with the stores at street level.
export function cap(q,face,lip,frieze) {
  const {base,top,w,course,work}=q
  course(base+.035,.191,.189,face,lip)
  course(top-.298,.192,.197,face,lip)
  if(frieze)course(top-.602,.269,.157,frieze,face)
  work(219,b=>{
    panel(b,0,base+.244,.155,w-.105,.093,lip)
    panel(b,0,top-.104,.212,w-.084,.089,lip)
  })
}

// A rainwater leader in a recess between two services. Half-round face
// with its highlight on the sunny side, collars fastened into the courses.
export function leader(q,u,start,stop) {
  const {work,rise}=q
  work(248,b=>{
    pilaster(b,u,start,stop,.245,.13,ink,basalt,.029)
    pilaster(b,u,start,stop,.158,.191,alloy,alloy,.036)
    panel(b,u+.038,start,.194,.031,stop-start,zinc)
  })
  work(112,b=>{
    for(let v=start+.46;v<stop-.2;v+=rise) {
      panel(b,u,v,.202,.269,.128,ink)
      panel(b,u,v+.083,.208,.253,.039,brass)
    }
  })
}

export function arch(q,u,head,w,pale=false){
  q.print(pale?'stoneArch':'arch',u,head-w*.387,.044,w*1.25,w*.55,{kind:'brick'},302)
}

// Deep sill and brick reveals for the closest segmental windows.
export function opening(q,i,j,a,sill,shade,shutters=0) {
  const {x,y,rise,pitch,f,work,print}=q
  const u=x(i+.5),w=pitch*a.fill, h=rise*(a.height||f.yFill)
  const v=y(j+.5)-h*.5
  arch(q,u,v+h,w)
  work(161,b=>{
    const l=u-w*.5,r=u+w*.5
    b.quad([l-.114,v,.113],[l,v,0],[l,v+h-w*.29,0],[l-.114,v+h-w*.29,.113],shade)
    b.quad([r,v,0],[r+.114,v,.113],[r+.114,v+h-w*.29,.113],[r,v+h-w*.29,0],shade)
    panel(b,u,v-.22,.183,w+.357,.22,sill)
    b.quad([l-.178,v,.183],[r+.178,v,.183],[r+.178,v,0],[l-.178,v,0],buff)
  })
  if(f.nx>0)work(58,b=>{
    const l=u-w*.5-.179,r=u+w*.5+.179
    b.quad([l,v-.22,0],[r,v-.22,0],[r,v-.22,.183],[l,v-.22,.183],basalt)
    // The underside of the brick arch curves into the fanlight.
    const rim=(t,d)=>[u+(t-.5)*w*.96,v+h+w*(1.105*t*(1-t)-.35),d]
    for(let k=0;k<6;k++){
      const a=k/6,c=(k+1)/6
      b.quad(rim(a,0),rim(c,0),rim(c,.077),rim(a,.077),basalt)
    }
  })
  if(shutters) {
    for(const side of leftRight)if(side===shutters||shutters===2) {
      const sw=Math.min(pitch-w-.24,w*.456)
      print('shutter',u+side*(w*.5+sw*.5+.064),v,.139,sw,h-.31,iron(0xffe9df),178,side<0)
    }
  }
}

// Top-hung steel sash, pushed out a hand's breadth. A wedge of reflected
// sky catches the tilted pane, brightest at the upper edge of the hinge.
export function ventilator(q,i,j,a){
  const {x,y,pitch,rise,work}=q
  const strip=a.type==='office'
  const u=x(i+.5),w=pitch*a.fill*(strip?.318:.544), h=rise*(a.height||q.f.yFill)*(strip?.655:.429)
  const v=y(j+.5)-h*(strip?.661:.5), l=u-w*.5,r=u+w*.5
  work(113,b=>{
    const pane=(t,f,d=0)=>[l+t*w,v+f*h,.166-.151*f+d]
    const blue=(i+j)%3
    const glass={kind:'glass',color:[0x3c4255,0x453454,0x39374e][blue],ao:.72}
    const sky={kind:'glass',color:blue?0x5d465e:0x365268,ao:strip?.74:.89}
    b.quad(pane(0,0),pane(1,0),pane(1,1),pane(0,1),glass)
    b.quad(pane(.051,0,.003),pane(.453,0,.003),pane(.813,1,.003),pane(.364,1,.003),sky)
    b.tri(pane(.762,.67,.006),pane(.905,1,.006),pane(.856,1,.006),zinc)
    if(!strip){
      for(const t of [1/3,2/3])b.quad(pane(t-.017,0,.011),pane(t+.017,0,.011),
        pane(t+.017,1,.011),pane(t-.017,1,.011),ink)
      b.quad(pane(0,.476,.012),pane(1,.476,.012),pane(1,.52,.012),pane(0,.52,.012),ink)
    }
    b.quad([l,v-.08,.18],[r,v-.08,.18],[r,v+.018,.18],[l,v+.018,.18],ink)
    b.quad([l,v+.017,.183],[r,v+.017,.183],[r,v+.056,.171],[l,v+.056,.171],zinc)
    for(const side of leftRight) {
      const x=u+side*w*.5
      b.quad([x-.034,v,.179],[x+.034,v,.179],[x+.034,v+h,.025],[x-.034,v+h,.025],alloy)
      if(side<0)b.quad([x,v,0],[x,v,.179],[x,v+h,.025],[x,v+h,0],ink)
      else b.quad([x,v,.179],[x,v,0],[x,v+h,0],[x,v+h,.025],ink)
    }
    panel(b,u,v+h-.06,.041,w+.071,.096,alloy)
    panel(b,u,v+h+.022,.048,w+.098,.022,brass)
    panel(b,u,v-.067,.19,w*.141,.079,brass)
  })
}
