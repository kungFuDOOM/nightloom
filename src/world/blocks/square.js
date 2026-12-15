const paving = {kind:'stone',color:0x997e7a}
const penny = {kind:'zinc',color:0xbd9368}
const basalt = {kind:'stone',color:0x545366}
const line = {kind:'stone',color:0xe1bd8a}
const black = {kind:'iron',color:0x333643}
const cinder = {kind:'iron',color:0x65515a}

// The paving under the clock is a sundial without a pin. The tower casts it.
function disk(b) {
  const n=48
  const point=(radius,j)=>[radius*Math.sin(Math.PI*2*j/n),.032,radius*Math.cos(Math.PI*2*j/n)]
  function band(a,r,p) {
    for(let j=0;j<n;j++) b.quad(point(a,j),point(r,j),point(r,j+1),point(a,j+1),p)
  }
  band(3.75,3.95,basalt)
  band(3.64,3.75,line)
  band(3.41,3.64,paving)
  band(3.05,3.41,basalt)
  band(2.97,3.05,penny)
  for(let j=0;j<n;j++) {
    const length=j%12===0?2.88:j%6===0?2.39:1.86
    if(j%3===0) {
      b.tri(point(.5,j),point(length,j),point(1.02,j+1.5),j%6===0?line:penny)
      b.tri(point(.5,j),point(1.02,j-1.5),point(length,j),basalt)
    }
    b.tri([0,.032,0],point(.47,j),point(.47,j+1),penny)
    if(j%4===0) {
      const p=point(3.238,j)
      b.box(p[0],.046,p[2],.15,.034,.251,line,j*Math.PI/24)
    }
  }
}

function bench(b) {
  for(const s of [-1,1]) {
    b.box(s*1.01,.218,0,.29,.436,.713,basalt)
    b.box(s*1.01,.061,0,.344,.12,.78,paving)
    b.beam([s*1.1,.336,-.21],[s*1.1,1.055,-.394],.076,.072,black)
    b.rod([s*1.17,.669,-.28],[s*1.17,.66,.24],.042,black,5)
    b.rod([s*1.17,.661,.24],[s*1.17,.372,.25],.037,black,5)
  }
  const plank={kind:'wood',color:0x85524c}
  for(let i=-2;i<=2;i++) b.box(0,.431,i*.126,2.55,.077,.104,plank)
  for(let i=0;i<3;i++) b.box(0,.718+.141*i,-.239-.031*i,2.51,.125,.055,plank)
}

// Pairs of brass globes flank the municipal entrance. They read against
// the lower dark corners of the stone even from the elevated tracks.
function lantern(b) {
  b.rod([0,0,0],[0,.52,0],.268,black,8,.211)
  b.rod([0,.52,0],[0,2.76,0],.123,cinder,8,.079)
  for(const [y,r] of [[.577,.189],[.654,.145],[2.69,.171],[2.87,.233]])
    b.rod([0,y,0],[0,y+.09,0],r,penny,8,r*.74)
  for(const s of [-1,1]) {
    b.beam([0,2.48,0],[s*.41,2.94,0],.075,.076,black)
    b.rod([s*.41,2.87,0],[s*.41,3,0],.108,black,7,.172)
    b.sphere(s*.41,3.14,0,.219,.248,.219,{kind:'glass',glow:1.62,color:0xffcc83},9,5)
  }
}

export function square(ctx,b) {
  const x=-67.5,y=-19.05,z=50.85
  b.push(x,y,z)
  b.box(0,-.112,.65,26.97,.224,13,paving)
  ctx.solid(x,y-.112,z+.65,26.97,.224,13,{grip:false,tag:'paving'})
  for(const s of [-1,1]) {
    for(let j=0;j<3;j++) {
      b.box(s*(5.84+j*.264),.001,.65,.132,.027,12.97,j===1?line:basalt)
      b.box(s*(12.1+j*.198),.001,.65,.124,.027,12.97,basalt)
    }
    for(const end of [-1,1]) {
      const a=s*9.14,d=end*3.78+.58
      b.push(a,.023,d,end>0?Math.PI:0)
      bench(b)
      b.pop()
      ctx.solid(x+a,y+.29,z+d,2.56,.57,.76,{grip:false})
      const px=s*5.103,pz=end*4.33+.64
      b.push(px,0,pz)
      lantern(b)
      b.pop()
      ctx.disc(x+px,y+1.66,z+pz,.192,3.32)
      ctx.light(x+px,y+3.06,z+pz,5.76,0xffb66e,.82)
    }
    b.box(0,.001,s*4.61,8.74,.027,.14,basalt)
    b.box(0,.001,s*4.83,9.14,.027,.075,penny)
  }
  disk(b)
  b.pop()
}
