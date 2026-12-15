import { ink, blue, ivory, brass, red, bulb, metal, paint,
         plate, strip, stroke, wire, patch } from './paint.js'

// A pair of warping bitts on a welded shoe.
export function bitts(b,x,y,z,color=blue) {
  b.push(x,y,z)
  patch(b,-.07,.016,0,.765,.415,0x503e49)
  b.box(0,.072,0,1.08,.136,.47,metal(color))
  for(const s of [-1,1]){
    const p=.278*s
    b.rod([p,.092,0],[p,.546,0],.162,metal(ink),7,.136)
    b.rod([p,.501,0],[p,.592,0],.19,metal(color),7)
    strip(b,p,.599,0,.204,.032,brass)
  }
  b.pop()
}

export function coil(b,x,y,z,r=.47) {
  b.push(x,y,z,.23)
  patch(b,0,.013,0,r*1.14,r*.934,0x543f4d)
  for(let j=0;j<10;j++) {
    const p=(i,v,h)=>[v*r*Math.cos(i*Math.PI*.2),h,v*r*.83*Math.sin(i*Math.PI*.2)]
    b.quad(p(j,1,.077),p(j+1,1,.077),p(j+1,1,.016),p(j,1,.016),0x81534b)
    for(let k=0;k<4;k++) {
      const a=1-.163*k, c=a-.163
      b.quad(p(j,a,.077),p(j,c,.077),p(j+1,c,.077),p(j+1,a,.077),k%2?0xd1935e:0xab6c4c)
    }
  }
  wire(b,[r,.04,.05],[r*1.46,.052,.26],.035,brass)
  wire(b,[r*1.46,.052,.26],[r*1.81,.049,.23],.035,brass)
  b.pop()
}

export function kiosk(b,x,y,z,w=1.04) {
  b.push(x,y,z)
  b.box(0,0,0,w+.12,1.02,.115,metal(blue))
  plate(b,0,0,.069,w,.91,0xe9c897)
  plate(b,0,.366,.081,w,.158,0xaf483d)
  for(let i=0;i<5;i++){
    const px=w*(-.383+i*.186), q=.06*i-.096
    plate(b,px,.367,.096,w*.112,.041,ivory)
    plate(b,px,q,.099,.064,.071,ink)
    if(i<4)stroke(b,px,q,px+w*.186,q+.06,.094,.039,0x287c86)
    for(let j=0;j<3;j++)
      plate(b,px,-.211-.078*j,.086,w*(i+j===2 ? .081 : .133),.027,i===0?red:0x725369)
  }
  b.tri([-w*.49,-.443,.106],[-w*.25,-.445,.106],[-w*.49,-.266,.106],0xffe1b8)
  b.pop()
}

export function light(b,x,y,z) {
  b.box(x,y,z+.063,.59,.173,.181,metal(blue))
  b.box(x,y-.06,z+.12,.451,.091,.171,bulb(0xffcb79,1.68))
  for(const s of [-1,1]) {
    const u=x+s*.153
    b.box(u,y-.063,z+.199,.031,.136,.031,ink)
  }
}

export function tideMarks(b,rand,x,y,z,w,h,color) {
  for (let i=0;i<16;i++) {
    const u=x+(rand()-.5)*w, v=y+(rand()-.5)*h, len=(.014+rand()*.054)*w
    b.tri([u,v,z],[u+.09*len,v+rand()*.07,z],[u+len,v-.03,z],i%3?color:0xbe7f64)
  }
}

// A flare of cloth tucked under the lashings of a white raft canister.
export function canister(b,x,y,z,s,workColor) {
  b.push(x,y,z,s<0?Math.PI:0)
  strip(b,0,-.384,0,2,.84,0x68596a)
  for(const j of [-1,1]){
    const q=j*.58
    b.box(q,-.34,0,.169,.232,.765,ink)
    wire(b,[q-.059,0,0],[q+.059,0,0],.439,blue,9)
    b.box(q,.018,.426,.171,.11,.041,brass)
    const end=.964*j
    b.rod([.946*j,0,0],[end,0,0],.265,metal(0xb59e83),8)
    b.rod([end,0,0],[.979*j,0,0],.213,ivory,8)
  }
  plate(b,0,.017,.428,.66,.153,workColor)
  plate(b,-.06,.011,.438,.397,.034,ivory)
  plate(b,.21,.011,.438,.092,.051,ivory)
  b.pop()
}
