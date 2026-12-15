import {ink,sides,flat,panel,stroke,disc,casing,iron,brass,glint,pitch} from '../../borough/attic/common.js'

const jade=ink(0x34706c,'paint')
const oxide=ink(0xb0593b,'paint')
const chalk=ink(0xe7d099,'paint')
const blue=ink(0x365068,'paint')

// The scoring triangles point down the lane. A few discs from the
// unfinished game sit on the worn paint beyond the scoring line.
function score(b) {
  for (const side of sides) {
    stroke(b,[0,.047,3.12],[side*.97,.047,5.91],.086,0,0,chalk)
    flat(b,side*.973,.047,6.166,.085,.51,chalk)
  }
  for (let i=1;i<=3;i++) flat(b,0,.047,3.12+i*.93,.646*i,.079,chalk)
  flat(b,0,.047,4.98,.071,1.86,chalk)
  flat(b,0,.047,6.414,2.024,.08,chalk)
  flat(b,0,.047,1.192,2.216,.095,chalk)
}

// Painted directly on the mill roof, in the same service clearance as
// the summer pavilion. No platform or lip under a runner's foot.
export function shuffleboard(b,r,j,range) {
  if (range===Infinity) return flat(b,0,.018,0,j.w,j.d,blue)
  if (range===240) {
    for (const s of sides) {
      flat(b,s*5.03,.032,0,.196,17.32,oxide)
      flat(b,0,.032,s*8.56,9.867,.197,oxide)
    }
  }
  for (let k=-1;k<=1;k++) {
    b.push(k*3.19,0,0)
    if (range===240) {
      flat(b,0,.03,0,2.76,16.36,jade)
      for (const s of sides) {
        flat(b,0,.039,7.316*s,2.314,1.78,oxide)
        flat(b,1.136*s,.043,0,.091,16.24,chalk)
        b.push(0,0,0,s>0?0:Math.PI)
        score(b)
        b.pop()
      }
    } else if (range===135) {
      for (const s of sides) {
        flat(b,0,.045,s*8.102,2.183,.092,chalk)
        flat(b,1.501*s,.042,0,.072,16.23,iron)
      }
    } else if (range===68 && !k) {
      for (const [x,z,c] of [[.29,5.61,iron],[.51,4.77,oxide],[-.58,5.74,oxide],
        [-.31,6.19,iron],[.66,6.35,iron],[-.093,4.27,oxide]]) {
        disc(b,x,.056,z,.132,pitch)
        b.rod([x,.041,z],[x,.075,z],.106,c,6)
        disc(b,x,.08,z,.041,glint,6)
      }
    }
    b.pop()
  }
}

const glass=ink(0x709394,'glass')
const lead=ink(0x385359,'zinc')
const amber={kind:'glass',color:0xfda75b,glow:-1.12}

// The reading rooms take their light through leaded clerestories.
// Keep the same flat steel cap and walkable envelope as a plant room.
export function clerestory(b,r,j,range) {
  const {w,d,h}=j
  if (range===Infinity) return casing(b,0,0,0,w,h+.033,d,lead,glass)
  if (range===135) {
    flat(b,0,.039,0,w+.52,d+.52,r.shade)
    casing(b,0,0,0,w+.136,.235,d+.136,iron)
  }
  for (let i=0;i<4;i++) {
    const a=i%2?d:w, z=(i%2?w:d)*.5, n=Math.round(a/.86)
    b.push(0,0,0,i*Math.PI*.5)
    if (range===240) {
      panel(b,0,h*.52,z+.02,a-.2,h-.61,(i+j.seed)%3?amber:glass)
      panel(b,0,h-.106,z+.05,a+.114,.092,brass)
      for (let k=1;k<n;k++) panel(b,(k/n-.5)*a,h*.52,z+.04,.102,h-.45,lead)
    } else if (range===135) {
      panel(b,0,h*.681,z+.06,a-.15,.076,lead)
      panel(b,0,.267,z+.047,a-.129,.081,brass)
      flat(b,0,h+.082,z-.026,a+.147,.194,lead)
    } else if (range===68) {
      for (let k=0;k<n;k++) {
        const x=(k/n-.5)*a, u=(k+.5)/n*a-a*.5
        for (const t of sides) stroke(b,[u,h-.283,z+.053],
          [u+t*a*.425/n,h*.685,z+.053],.052,0,0,brass)
        if (k) panel(b,x,h*.512,z+.066,.034,h-.554,brass)
      }
    }
    b.pop()
  }
  if (range===240) {
    for (const s of sides) flat(b,s*w*.251,h+.05,0,w*.166,d-.18,amber)
    for (let i=1;i<6;i++) flat(b,w*(i/6-.5),h+.06,0,.094,d,lead)
    flat(b,0,h+.07,0,w,.092,lead)
  }
}
