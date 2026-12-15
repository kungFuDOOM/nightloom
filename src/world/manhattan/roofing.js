import {ink,panel,flat,sides,mix,steel,pitch,black,disc} from '../borough/attic/common.js'

// The permanent deck already has patched felt, silver seams and water.
// Turn the stone over its edge, leaving that membrane exposed. Where
// adjoining eaves meet at one height the deeper one owns the overlap.
export function rim(b,p,m,side) {
  const trim=ink(m.cornice,'stone')
  const w=(side?m.d:m.w)*.5,d=(side?m.w:m.d)*.5
  const over=side?.195:.215,front=d+(side?.215:.195)
  const joins=[]
  function end(s) {
    for(const q of p.masses){
      if(q===m || q.top<m.top || q.top>=m.top+.63)continue
      const dx=side?side*(q.z-m.z):q.x-m.x
      if(Math.abs(s*dx-w-(side?q.d:q.w)*.5)>.001)continue
      const depth=(side?q.w:q.d)*.5
      if(q.top===m.top) {
        if(depth>d || depth===d&&q.seed<m.seed)return s*(w-over)
      }else if(depth===d)joins.push({s,drop:q.top-m.top})
    }
    return s*(w+over)
  }
  const l=end(-1),r=end(1),L=Math.max(l,-w),R=Math.min(r,w)
  b.push(m.x,m.top,m.z,-side*Math.PI*.5)
  for(const s of sides) {
    const z=s*front
    // On a small step the returning fascia covers only the upper
    // part of the joint. Keep the strip of stone showing below it.
    let a=l,c=r
    for(const j of joins) {
      const x=j.s>0?c-over:a+over
      panel(b,x,j.drop*.5-.625,z,s*2*over,j.drop,trim)
      if(j.s>0)c-=2*over
      else a+=2*over
    }
    panel(b,(a+c)/2,-.31,z,s*(c-a),.63,trim)
    if(s>0)b.quad([l,.005,z],[r,.005,z],[R,0,d],[L,0,d],trim)
    else b.quad([L,0,-d],[R,0,-d],[r,.005,z],[l,.005,z],trim)
    if((s>0?r:-l)<w)continue
    b.push(0,0,0,s*Math.PI*.5)
    panel(b,0,-.31,w+over,2*front,.63,trim)
    b.quad([-front,.005,w+over],[front,.005,w+over],[d,0,w],[-d,0,w],trim)
    b.pop()
  }
  flat(b,(l+r)/2,-.625,0,l-r,2*front,trim)
  b.pop()
}

// End the pitch and metal strips at the two edges of the elbow.
function run(b,x,z,v,tin) {
  const length=Math.abs(v-z)
  b.push(x,0,(v+z)/2,v<z?Math.PI:0)
  flat(b,0,.018,.11,.44,length-.22,pitch)
  flat(b,0,.035,.056,.224,length-.112,tin)
  for(let i=1;i*3.7<length-2.2;i++)flat(b,0,.052,i*3.7-length*.5,.337,.159,steel)
  b.pop()
}

function grille(b,x,z,width,tin) {
  flat(b,x,.048,z,width+.39,1.572,tin)
  flat(b,x,.062,z,width+.126,1.327,black)
  for(let i=-2;i<=2;i++)flat(b,x,.076,z+i*.23,width,.097,steel)
}

// The round scar and mounting pads of a tank removed years ago.
function collar(b,x,z,r,m) {
  const stain=ink(mix(m.tar,0x383042,.37),'tar')
  disc(b,x,.049,z,r,pitch,12)
  disc(b,x,.064,z,r-.183,stain,12)
  for(const s of sides)for(const j of sides)flat(b,x+s*r*.681,.079,z+j*r*.681,.407,.401,steel)
}

// Some of the old arcade lights have had individual panes replaced.
function daylight(b,x,z,width,count,trim,n) {
  const glass=ink(0x385a75,'glass')
  const depth=count*1.132
  flat(b,x,.017,z,width+.71,depth+.67,pitch)
  flat(b,x,.032,z,width+.461,depth+.394,trim)
  flat(b,x,.047,z,width+.251,depth+.194,black)
  for(let i=0;i<count;i++) {
    const v=z+(i-(count-1)*.5)*1.132
    for(const s of sides) {
      const replaced=s===1&&i===(n>>>19)%count
      flat(b,x+s*width*.25,.063,v,width*.5-.097,1.019,replaced?steel:glass)
    }
  }
}

// A short run of sacrificial pads from the stair to the inspection hatch.
function access(b,m,u,d,D,n,tin,trim) {
  const stop=D*(.49+(n>>>20&3)*.078)
  const length=stop-d-.442,steps=Math.ceil(length/1.21)
  const grey=ink(mix(m.tar,m.cornice,.47),'stone')
  for(let i=0;i<steps;i++) flat(b,u,.023,d+.44+(i+.5)*length/steps,1.115,length/steps-.092,grey)
  flat(b,u,.017,stop+.97,2.21,1.983,pitch)
  flat(b,u,.032,stop+.97,1.989,1.704,tin)
  flat(b,u,.047,stop+.97,1.78,1.51,trim)
  for(const s of sides)flat(b,u-.962,.063,stop+.97+s*.49,.302,.163,steel)
  flat(b,u+.653,.063,stop+.97,.127,.38,black)
}

export function service(b,m,n,side,hand,w,d,u,tin) {
  const W=(side?m.d:m.w)*.5,D=(side?m.w:m.d)*.5
  const x=hand*Math.min(W-2.42,w+(W-w)*(.47+(n>>>21&3)*.071))
  const z=-d+.377
  const v=(n&16?1:-1)*D*(.47+(n>>>16&3)*.091)
  const trim=ink(mix(m.cornice,0x867681,.53),'zinc')
  const variant=n>>>18&3
  if(m.type==='arc'){
    const width=Math.min(3.262,.51*(W-w)),count=3+(n>>>17&3)
    daylight(b,x,-D*.279,width,count,trim,n)
    if(n&256)daylight(b,x,D*.362,width,count,trim,n>>>1)
  } else if(m.type==='home'&&variant!==3){
    access(b,m,u,d,D,n,tin,trim)
  } else {
    const mid=(x+hand*w)*.5,l=Math.abs(x)-w
    flat(b,mid+hand*.152,.018,z,l+.136,.44,pitch)
    flat(b,mid+hand*.056,.035,z,l+.112,.224,tin)
    run(b,x,z,v,tin)
    if(variant===2 && m.type==='mill'){
      collar(b,x,v,Math.min(2.03,W-Math.abs(x)-.51),m)
    } else {
      grille(b,x,v,m.type==='stack'?1.709:1.05,trim)
      if(!variant && !(n&2)){
        run(b,x,z,-v,tin)
        grille(b,x,-v,1.09,tin)
      }
    }
  }
}
