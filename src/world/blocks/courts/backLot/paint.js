// Broad brush silhouettes rather than logos. A second shadow colour is
// printed slightly off register and a few bricks show through at the foot.
export function mural({b,name,bright,enamel,accent,rand},x,y,width) {
  const ink=0x24213b,cream=0xffebbc
  const s=Math.min(width/4.27,1.041)
  const point=(u,v,z)=>[x+s*u,y+s*v,.089+.007*z]
  const brush=color=>({kind:'paint',color,glow:.204})
  function quad(z,c,a,d,e,f,g,h,i,j) {
    b.quad(point(a,d,z),point(e,f,z),point(g,h,z),point(i,j,z),brush(c))
  }
  function line(z,c,u,v,r,t,w) {
    const k=w*.5/Math.hypot(t-v,r-u),l=(t-v)*k,h=(u-r)*k
    quad(z,c,u+l,v+h,r+l,t+h,r-l,t-h,u-l,v-h)
  }
  function oval(z,c,u,v,w,h=w,n=13) {
    const a=i=>point(u+w*Math.cos(i*Math.PI*2/n),v+h*Math.sin(i*Math.PI*2/n),z)
    for(let i=1;i<n-1;i++)b.tri(a(0),a(i),a(i+1),brush(c))
  }
  function kite(z,c,u,v,w,h) {
    quad(z,c,u-w,v,u,v-h,u+w,v,u,v+h)
  }
  quad(0,ink,-1.95,-.92,1.83,-1.27,2,.82,-1.78,1.31)
  quad(1,enamel,-1.98,-.813,1.871,-1.145,1.994,.905,-1.815,1.43)
  for(let i=0;i<7;i++) {
    const v=i*.252-.88
    line(2,i%3 ? enamel : accent,-2.08,v,1.99,v+.22,.05+rand()*.11)
  }
  for(const a of [-1,1]) {
    kite(3,cream,a*1.58,.61*a,.145,.263)
    kite(3,bright,a*1.78,.82*a,.061,.112)
  }
  if(name==='tug') {
    oval(3,bright,-.32,.43,.966)
    // Tugboat with an angled funnel and a wake of broken whitecaps.
    quad(4,ink,-1.19,-.774,.883,-.774,1.531,.059,-1.465,-.235)
    line(5,accent,-1.355,-.292,1.414,-.016,.137)
    line(5,cream,-.752,-.105,-.752,.731,.316)
    line(6,accent,-.752,.504,-.752,.731,.328)
    line(5,cream,.122,-.096,.122,.541,1.061)
    line(6,ink,.131,.557,.131,.657,1.308)
    for(let i=0;i<3;i++)line(6,ink,i*.295-.178,.142,i*.295-.178,.441,.186)
    for(let k=0;k<6;k++)line(7,k%2 ? bright : cream,-1.68+.48*k,-.803,-1+.48*k,-.676,.088)
    for(let k=0;k<3;k++)oval(6,cream,-.813-k*.263,.948+k*.119,.092+k*.045,.083,7)
  } else if(name==='wash') {
    quad(3,ink,-1,-1.228,.913,-1.11,.842,1.11,-1.165,.95)
    quad(4,cream,-.904,-1.082,1.018,-.99,.918,1.252,-1.072,1.133)
    oval(5,ink,0,-.176,.731)
    oval(6,bright,0,-.176,.585)
    oval(7,enamel,.041,-.142,.418)
    line(5,accent,-.791,.836,-.119,.871,.188)
    for(let k=0;k<3;k++)oval(5,ink,.223+k*.223,.871,.076,.076,7)
    for(const [u,v,r] of [[-.25,-.272,.242],[.192,-.459,.175],[1.105,.13,.263],[1.316,.537,.143],[-1.219,.711,.122]]) {
      oval(8,cream,u,v,r,r,10)
      oval(9,bright,u+.025,v-.02,r*.65,r*.61,8)
    }
  } else if(name==='radio') {
    line(3,cream,.305,.367,1.09,1.513,.081)
    oval(4,bright,1.101,1.493,.112,.112,7)
    line(4,ink,-1.307,-.202,1.264,-.109,1.536)
    line(5,bright,-1.2,-.117,1.324,-.031,1.444)
    oval(6,ink,-.521,-.121,.59)
    oval(7,accent,-.521,-.121,.451)
    for(let k=0;k<6;k++)line(8,ink,-.829,.216-k*.132,-.228,.229-k*.132,.051)
    line(6,ink,.279,.225,1.144,.26,.316)
    line(7,cream,.391,.226,1.114,.258,.048)
    line(8,accent,.675,.119,.699,.339,.063)
    for(let k=0;k<2;k++)oval(6,ink,.482+k*.478,-.327,.202,.202,9)
    for(let k=0;k<3;k++)line(7,cream,-1.05+k*.14,.743,-1.328+k*.371,1.282,.101)
  } else if(name==='bloom') {
    for(let k=0;k<3;k++) {
      const a=k-1,v=.644-.375*a*a,u=a*.852
      line(3,cream,.072,-1.32,u,v,.091)
      for(let i=0;i<6;i++) {
        const t=i*Math.PI/3
        oval(4+k,k===1 ? bright : accent,u+.294*Math.cos(t),v+.294*Math.sin(t),.22,.22,7)
      }
      oval(7,cream,u,v,.192,.192,9)
    }
    quad(8,cream,-.133,-1.466,.239,-1.379,.706,-.421,-.688,-.293)
    line(9,accent,-.527,-.591,.559,-.788,.148)
    line(10,ink,-.289,-1.041,.33,-1.124,.071)
  } else if(name==='loaf') {
    oval(3,ink,0,-.27,1.39,.689,17)
    oval(4,bright,.057,-.183,1.347,.636,17)
    for(let i=0;i<4;i++) {
      const u=i*.476-.849,v=(i===0 || i===3) ? .265 : .411
      quad(5,enamel,u,-.164,u+.124,-.008,u+.431,v,u+.132,v)
    }
    for(let i=0;i<3;i++) {
      const a=i*.34-.374,v=i===1 ? .682 : .53
      line(6,cream,a,v,a+.084,v+.292,.082)
      line(6,cream,a+.084,v+.292,a-.087,v+.684,.075)
    }
    for(let i=0;i<17;i++) {
      const u=i*.096-.861,v=-.58+rand()*.171
      line(6,cream,u,v,u+.021+rand()*.038,v+.032,.033)
    }
  } else if(name==='ink') {
    for(let i=0;i<3;i++) {
      const a=i*.182
      quad(i+3,[bright,accent,cream][i],-1.49+a,-1.087+a*.37,.667+a,-1.31+a*.37,1.014+a,.761+a,-1.13+a,1.04+a)
    }
    line(6,ink,-.691,.886,1.11,.652,.346)
    line(7,bright,-.658,.914,.709,.726,.076)
    oval(6,accent,-.383,.04,.412,.412)
    for(let i=0;i<7;i++) {
      const a=.442-.193*i
      line(6,ink,.144,a,.999-i*.021,a-.119,.083)
    }
    line(6,ink,-.894,-.554,-.119,-.649,.103)
  } else {
    oval(3,ink,0,-.178,1.084)
    oval(4,cream,.059,-.102,1.056)
    oval(5,bright,.059,-.102,.932)
    for(let i=0;i<8;i++) {
      const t=i*Math.PI*.25
      line(6,cream,.059,-.102,.059+.93*Math.cos(t),-.102+.93*Math.sin(t),.063)
      oval(7,accent,.059+.628*Math.cos(t+.31),-.102+.628*Math.sin(t+.31),.074,.106,6)
    }
    quad(7,ink,.026,.969,.609,.958,1.12,1.424,.556,1.436)
    line(8,cream,.072,1.012,.869,1.321,.045)
  }
  for(let i=0;i<14;i++) {
    const u=rand()*3-1.67,v=rand()*.55-1.079
    line(11+i%2,i%2 ? 0x9f5a56 : ink,u,v,u+.047+rand()*.311,v+.043,.012+rand()*.047)
  }
}
