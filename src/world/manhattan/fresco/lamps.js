import {pens} from './pens.js'
import {letter} from './plates.js'

const signs={
  coral:['#431c32','#a73243','#ff604f','#ffbea1',0xa54245,0xf2a264],
  sway: ['#202140','#4c3375','#df3e83','#ffbad3',0x363056,0xdb4d79],
  alto: ['#183046','#295b73','#2abcbf','#b7fff4',0x265164,0xcaa86f],
  rio:  ['#482238','#971f3b','#ff7335','#ffed88',0x78353d,0xff833a],
  valse:['#152744','#225960','#35bab3','#c5ffce',0x225852,0x6acdb1],
  luna: ['#202046','#493a6a','#8091ed','#eeeaff',0x4b4363,0x88b6ff]
}

// One line of neon travels down a stack of separate glass tiles.
// In the club marquees it follows the shadow of the enamel letter.
function cabinet(key){
  return (c,w,h)=>{
    const [ground,bloom,gas,light]=signs[key]
    const {path,daub,ring,star,slab,line,wash,write}=pens(c)
    slab(wash(0,0,w,h,bloom,ground,ground),0,0,w,h)
    ring(gas,3,3,w-6,h-6,1.1)
    if(key==='coral'){
      path(ground,'M10 18L17 8L26 10L28 5L39 6L47 17L29 30')
      line(gas,2,'M13 16L27 28L19 10M28 27V7M28 26L37 9M28 28L44 14')
      daub(light,28,25,3.2)
    } else if(key==='sway'){
      line(light,2,'M8 11Q29 26 48 10M8 18Q29 33 48 17')
      path(gas,'M29 23L42 7L30 9L20 26')
    } else if(key==='alto'){
      line(gas,3,'M9 25H46M12 20H42M17 15H39')
      star(light,28,14,12,.66)
    } else if(key==='rio'){
      daub(light,28,18,11)
      for(let i=0;i<5;i++)slab(bloom,14,14+i*3.37,29,1.5)
    } else if(key==='valse'){
      for(let i=0;i<6;i++){
        const t=i*Math.PI/3
        daub(gas,28+8*Math.cos(t),17+7*Math.sin(t),5.25,2.48,t)
      }
      daub(light,28,17,4)
    } else {
      daub(light,24,17,12)
      daub(bloom,28,14,10)
      star(light,33,15,9,.72)
    }
    const n=key.length,pitch=(h-42)/n
    for(let i=0;i<n;i++){
      const y=31+(i+.5)*pitch,ch=key[i].toUpperCase()
      const a=ch==='I'?10:Math.min(pitch*.79,25)
      const args=[ch,28-a*.5,y-.339*pitch,a,.668*pitch]
      write(bloom,...args,6.2)
      write(gas,...args,3.19)
      write(light,...args,1.43)
    }
    line(gas,2,'M9 '+(h-9)+'H47')
    for(let i=0;i<3;i++)daub(light,19+i*9,h-8.5,1.62)
  }
}
export const coral=cabinet('coral'),sway=cabinet('sway'),alto=cabinet('alto')
export const rio=cabinet('rio'),valse=cabinet('valse'),luna=cabinet('luna')

// Tin returns are folded out of the jambs on the older hotels. The later
// dance halls have thinner strapwork and an occasional missing lamp.
function returns(b,q,metal,rim,bulb,shade) {
  const {x,y,W,H,wide,key}=q
  const a=W*.5,d=H*.5, span=Math.min(1.39,(wide-W)*.5-.096)
  for(const s of [-1,1]){
    const u=x+s*(a+.112)
    if(key==='coral'||key==='rio'){
      const rays=key==='rio'
      for(let i=0;i<5;i++){
        const pitch=rays?.275:.234
        const v=y+d-1.36+pitch*i
        const reach=(span-.078)*(rays?.97-Math.abs(i-2)*.22:1-.167*(4-i))
        const lift=rays?(i-2)*.26:-.047
        b.beam([u,v,.108],[u+s*reach,v+lift,.108],.166,.222,i%2?metal:rim,[0,0,1])
        b.beam([u,v,.23],[u+s*reach,v+lift,.23],.033,.036,i%2?rim:bulb,[0,0,1])
      }
      for(let i=0;i<3;i++){
        const v=y-d+.25+i*.27,w=(span-.067)*(.39+i*.172)
        b.box(u+s*w*.5,v,.085,w,.147,.184,i?metal:rim)
      }
    }else if(key==='luna'){
      const v=y+d-1.71
      for(let i=0;i<9;i++){
        const point=j=>[u+s*.98*Math.sin(j*Math.PI/9),v+1.55*Math.cos(j*Math.PI/9),.117]
        b.beam(point(i),point(i+1),.193,.251,i%2?metal:rim,[0,0,1])
      }
      b.rod([u+s*.568,v,-.015],[u+s*.568,v,.252],.33,metal,9)
      b.rod([u+s*.568,v,.247],[u+s*.568,v,.291],.164,bulb,9)
      b.box(u+s*.422,v-3.577,.086,.066,4.59,.211,rim)
      for(const h of [-3.53,-4.27,-5.01]){
        const r=.15
        b.beam([u+s*.337,y+h-r,.09],[u+s*.65,y+h+r,.09],.15,.195,rim,[0,0,1])
      }
    }else if(key==='sway'){
      for(let j=0;j<3;j++){
        const h=y-d+(j+1)*H*.25
        b.beam([u,h-.58,.13],[u+s*.25,h,.13],.108,.29,metal,[0,0,1])
        b.beam([u+s*.25,h,.13],[u,h+.58,.13],.108,.29,rim,[0,0,1])
        b.box(u+s*.187,h,.266,.117,.117,.069,bulb)
      }
    }else if(key==='alto'){
      const t=s===1?.37:-.29
      b.box(u+s*.129,y+t*1.5,.095,.114,H*.89,.212,rim)
      for(let i=0;i<5;i++){
        const v=y+H*t-i*.26*s
        b.box(u+s*.115,v,.181,.226,.133,.381,i%2?shade:metal)
        b.box(u+s*.126,v,.387,.127,.054,.047,bulb)
      }
    }else{
      for(let i=0;i<3;i++){
        const v=y+(i-1)*d*.77
        for(const j of [-1,1]){
          b.beam([u,v,.11],[u+s*.25,v+j*.616,.11],.104,.23,metal,[0,0,1])
          b.beam([u+s*.25,v+j*.616,.11],[u,v+j*.88,.11],.105,.23,rim,[0,0,1])
        }
        b.box(u+s*.115,v,.207,.183,.183,.101,bulb)
      }
    }
  }
}

export function neon(p,q){
  const {x,y,W,H,f,key}=q
  const [,,,,tone,lamp]=signs[key],brass={color:0xd49458,kind:'zinc'},tar={color:0x28253c,kind:'iron'}
  const enamel={color:tone,kind:'ceramic'}
  const line={color:lamp,kind:'light',glow:1.23}
  const center=f.x+x*f.nz, back=f.z-x*f.nx
  p.solid(center+f.nx*.361,y,back+f.nz*.361,W+.24,H+.45,.737,{yaw:f.yaw,tag:'building'})
  if(key==='coral'||key==='valse'||key==='sway'){
    p.light(center+f.nx*1.75,y-H*.32,back+f.nz*1.75,6.3,lamp,.56)
  }
  p.face(f,Infinity,b=>letter(b,key,x,y,.641,W,H,{kind:'glass'}),'fresco')
  p.face(f,Infinity,b=>{
    b.box(x,y,.258,W+.22,H+.33,.585,tar)
    for(const s of [-1,1]){
      const u=x+s*(W*.5+.057)
      b.box(u,y,.489,.165,H+.42,.356,enamel)
      b.box(x,y+s*(H*.5+.113),.444,W+.403,.22,.72,enamel)
      b.box(u,y,.688,.084,H-.521,.063,line)
    }
  })
  p.face(f,135,b=>{
    returns(b,q,enamel,brass,line,tar)
    for(const s of [-1,1]){
      const u=x+s*(W*.5+.146),v=y+s*(H*.5+.125)
      b.box(x,v,.831,W+.416,.088,.08,brass)
      b.box(u,y,.601,.068,H-.771,.171,brass)
      for(let i=0;i<3;i++){
        const len=W*(1-i*.17), yy=v+s*(.106+i*.102)
        b.box(x,yy,.393,len,.092,.571,i%2?brass:enamel)
      }
      for(let j=0;j<key.length;j++){
        const yy=y+(j-(key.length-1)*.5)*H*.78/key.length-H*.066
        b.box(u,yy,.38,.18,.104,.776,tar)
        b.box(u,yy,.768,.084,.067,.067,brass)
      }
    }
  })
  p.face(f,47,b=>{
    for(const s of [-1,1]){
      const u=x+s*(W*.5+.153)
      const count=Math.max(4,Math.floor((H-.992)/.46))
      for(let j=0;j<count;j++){
        const yy=y+(j-(count-1)*.5)*.46
        b.box(u,yy,.711,.068,.169,.071,j===count-6?tar:line)
      }
    }
  })
}
