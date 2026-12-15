import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three'
import {rng} from '../batch.js'

// A survey of forty-eight metres of roofing. R is the age of the felt,
// G the depth of the rainwater, B the aluminium paint on the splices.
export function felt(ctx) {
  const r=rng(754429), side=48
  const canvas=document.createElement('canvas')
  const n=canvas.width=canvas.height=ctx.low?256:512
  const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  g.scale(n/side,n/side)
  const red=v=>'rgb('+v+',0,0)'
  g.fillStyle=red(74)
  g.fillRect(0,0,side,side)
  // Staggered joints on the long runs of felt. Dabs of pitch spill over
  // the cut ends, and the edge of the blade scuffs the last fifteen cm.
  for (let j=0;j<24;j++) {
    const z=j*2, v=71+r()*65
    let x=r()*7-7
    while (x<side) {
      const w=4+r()*10, l=v+r()*58
      g.fillStyle=red(l)
      g.fillRect(x,z+.078,w-.056,1.911)
      g.fillStyle=red(l+29)
      g.fillRect(x,z+.08,w-.07,.087)
      g.fillStyle=red(l-37)
      g.fillRect(x+.11,z+.24,.13,.7+r())
      for (let i=0;i<3;i++) {
        g.fillStyle=red(l+r()*74-34)
        g.fillRect(x+r()*.4,z+.14+r()*1.53,w*(.15+r()*.84),.065+r()*.27)
      }
      x+=w
    }
  }
  // Recoated bays, ragged brush ends and the thin bead of clear pitch
  // around a patch. Some repairs have bleached almost silver in the sun.
  const repairs=[
    [1,3,11,3,203,74],[5,5,3,3,182,17],[29,0,7,4,61,4],
    [34,1,7,1,74,21],[19,8,5,2,86,0],[16,9,4,1,64,12],
    [40,12,5,4,208,95],[14,15,14,3,158,41],[13,14,5,2,191,57],
    [4,19,7,6,82,5],[10,20,3,2,61,7],[27,22,9,5,195,53],
    [32,19,4,4,173,23],[25,25,6,2,209,78],[18,28,2,5,55,0],
    [19,30,7,3,62,8],[3,32,9,2,201,56],[9,33,5,1,215,62],
    [39,29,4,10,84,16],[41,30,6,6,67,7],[29,37,8,4,98,21],
    [10,40,10,2,70,6],[12,39,7,2,86,19],[22,44,9,3,216,75]
  ]
  for (const [x,z,w,d,v,t] of repairs) {
    g.fillStyle=red(54)
    g.fillRect(x-.13,z-.135,w+.24,d+.26)
    for (let i=0;i<d;i++) {
      g.fillStyle='rgb('+(v+r()*28-14)+',0,'+t+')'
      g.fillRect(x-r()*.1,z+i,w+r()*.11,.95)
      g.fillStyle='rgb('+(v+21)+',0,'+(t+65)+')'
      g.fillRect(x+.09,z+i+.035,w-.13,.085)
      for (let l=0;l<4;l++) {
        g.fillStyle='rgb('+(v+r()*66-33)+',0,'+(t+r()*30)+')'
        g.fillRect(x+r()*.21-.14,z+i+.11+r()*.63,w*(r()+.13),.08+r()*.16)
      }
    }
    g.fillStyle='rgb(183,0,213)'
    g.fillRect(x+.03,z,.095,d)
    g.fillRect(x+w-.115,z+.08,.1,d*r())
  }
  // Shallow scalloped basins. The drainage runs down one side of the
  // rolls, so a narrow section of the next bay is often wet as well.
  g.globalCompositeOperation='lighter'
  const basins=[
    [15,3,3,2],[35,5,6,1.4],[6,9,4,2.8],[22,10,7,2.6],
    [36,15,4,2.1],[12,17,7,2],[25,21,3,1],[43,22,3,4],
    [7,25,4,2],[16,26,3,2.1],[34,29,5,2.5],[27,34,5,1.4],
    [11,36,5,2.4],[43,37,3,1],[22,40,5,3.3],[34,43,6,1.8],[6,45,3,1]
  ]
  for (const [x,z,w,d] of basins) {
    for (let i=0;i<11;i++) {
      const u=x+(r()-.5)*w*1.21, v=z+(r()-.5)*d
      g.fillStyle='rgb(0,'+(41+r()*51)+',0)'
      g.beginPath()
      g.ellipse(u,v,w*(.13+r()*.42),d*(.12+r()*.32),(r()-.5)*.62,0,2*Math.PI)
      g.fill()
    }
    g.fillStyle='rgb(0,128,0)'
    g.fillRect(x-.69*w,z,w*1.41,.2)
  }
  // The spare channel carries a plan of the courts. Keep the four
  // channels independent even on browsers using premultiplied canvases.
  const pixels=new Uint8Array(g.getImageData(0,0,n,n).data.buffer)
  for (let i=3;i<pixels.length;i+=4) pixels[i]=0
  const plate=new DataTexture(pixels,n,n)
  plate.magFilter=LinearFilter
  plate.minFilter=LinearMipmapLinearFilter
  plate.generateMipmaps=true
  plate.wrapS=plate.wrapT=RepeatWrapping
  plate.anisotropy=2
  plate.userData.lots=0
  plate.needsUpdate=true
  plate.onUpdate=()=>{
    plate.image.data=null
    plate.onUpdate=null
  }
  return plate
}
