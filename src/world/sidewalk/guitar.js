import { chest, luggage, tau } from './pattern.js'
import { brass, ecru, ink, leather } from './wardrobe.js'

const spruce=0xe49a52, mahogany=0x84403b, rosewood=0x472636

// In the instrument's frame the strings follow X, from the bridge
// on the near bout to the tuning pegs. The body has a solid bent side.
export function guitar(b){
  const n=b.near?18:8
  const edge=[[-.255,0],[-.249,.068],[-.225,.123],[-.193,.154],[-.154,.172],[-.117,.176],
    [-.077,.17],[-.043,.155],[-.009,.132],[.018,.111],[.053,.102],[.082,.106],
    [.123,.127],[.157,.133],[.194,.121],[.222,.097],[.241,.063],[.251,.036],[.253,0]]
  const at=(i,s,w,z)=>{
    const [x,y]=edge[Math.round(18*i/n)]
    return [w*x,w*s*y,z]
  }
  for(const s of [-1,1]){
    for(let j=0;j<n;j++){
      const a=(w,z)=>at(j,s,w,z),c=(w,z)=>at(j+1,s,w,z)
      function rim(dye,w,z,t,v){
        b.patch(dye,luggage,[a(w,z),c(w,z),c(t,v),a(t,v)])
      }
      b.patch(spruce,luggage,[a(.966,.054),c(.966,.054),[0,0,.054]])
      b.patch(mahogany,luggage,[a(.971,-.048),[0,0,-.048],c(.971,-.048)])
      if(b.near){
        rim(ecru,.966,.054,.983,.054)
        rim(ink,.983,.054,1,.048)
        rim(mahogany,1,.048,1,-.041)
        rim(rosewood,1,-.041,.971,-.048)
      }else rim(mahogany,.966,.054,.971,-.048)
    }
  }
  function panel(tone,x1,x2,w,z,kind){
    b.patch(tone,luggage,[[x1,-w,z],[x2,-w,z],[x2,w,z],[x1,w,z]],null,1,kind)
  }
  function disc(x,y,r,z,color,n){
    const p=i=>[x+r*Math.sin(tau*i/n),y+r*Math.cos(tau*i/n),z]
    for(let i=0;i<n;i++)b.patch(color,luggage,[[x,y,z],p(i),p(i+1)])
  }
  disc(.024,0,.062,.055,ink,b.near?20:8)
  panel(rosewood,.104,.676,.032,.061)
  panel(mahogany,.676,.796,.039,.057)
  if(!b.near)return
  // A sunburst spruce top. Broken grain follows the length of the
  // instrument. Small triangles of marquetry ring the sound hole.
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const h=s*(.071+.007*i),x=-.218+.005*i+.004*Math.sin(i*3.84)
      const right=i<4?.184-.004*i:-.033+.022*Math.cos(i*2.11)
      b.patch(i%3?0xefb061:0xcc7d48,luggage,[[x,h,.0546],[right,h+.001,.0546],
        [x+.021,h+s*(.002+i%2*.001),.0546]],null,.906+.114*Math.sin(i*6.109))
    }
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20
    function at(d,r){
      return [.024+r*Math.sin(a+d),r*Math.cos(a+d),.0557]
    }
    b.patch(i%2?mahogany:ecru,luggage,[at(-.153,.062),at(.153,.062),at(0,.073)])
  }
  disc(.024,0,.058,.056,brass,20)
  disc(.024,0,.052,.057,rosewood,20)
  disc(.024,0,.048,.058,ink,20)
  panel(rosewood,-.126,-.09,.073,.057)
  panel(ecru,-.106,-.097,.037,.059)
  for(const s of [-1,1]){
    const y=s*.032
    b.patch(mahogany,luggage,[[.212,y,.061],[.674,y,.061],[.674,y,.029],[.233,y,-.023]])
    b.patch(rosewood,luggage,[[.676,y,.057],[.796,s*.039,.057],[.796,s*.038,.035],[.676,y,.031]])
  }
  panel(mahogany,.252,.674,.032,.027)
  for(let j=0;j<14;j++){
    const x=.133+j*.023+.00122*j*j
    panel(j===13?ecru:brass,x,x+.002,.032,.063,5)
    if(j%3===1)disc(x-.014,.009,.003,.064,ecru,6)
  }
  for(let j=0;j<6;j++){
    const y=(j-2.5)*.008
    b.ribbon(j<3?0xf8c393:ecru,luggage,[[-.099,y,.067],[.668,y*.79,.066]],[0,.00064,0],5)
    disc(-.117,y,.00296,.058,ecru,5)
    const s=j<3?-1:1,x=.697+(j%3)*.036
    b.patch(brass,luggage,[[x-.009,s*.036,.049],[x+.009,s*.036,.049],
      [x+.011,s*.056,.049],[x-.011,s*.056,.049]],null,1,5)
  }
  const guard=[[-.062,-.073],[-.033,-.061],[.023,-.079],[.072,-.061],[.099,-.039],
    [.16,-.086],[.146,-.117],[.084,-.11],[.012,-.094],[-.038,-.104]]
  for(let i=0;i<guard.length;i++){
    const a=guard[i],c=guard[(i+1)%guard.length]
    b.patch(i%2?mahogany:0x753337,luggage,[[.072,-.091,.0555],[...a,.0555],[...c,.0555]])
    b.ribbon(i%2?0xc37146:rosewood,luggage,[[...a,.0562],[...c,.0562]],[.001,.001,0])
  }
  for(let j=0;j<4;j++){
    const x=.017*j+.063
    b.patch(0xd49663,luggage,[[x,-.091,.056],[x+.016,-.075,.056],[x+.004,-.094,.056]],null,.88)
  }
  b.ribbon(leather,chest,[[.129,1.174,.205],[.139,1.366,.17],[.148,1.445,.088],
    [.111,1.471,-.037],[.081,1.41,-.128],[-.126,1.195,-.153],[-.216,1.105,-.062],
    [-.319,1.013,.088],[-.378,.977,.172]],[.018,0,0])
}
