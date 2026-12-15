import {rng} from '../../../batch.js'
import {coat,plane,pier,iron,chalk,lead,brass,patina} from '../../wharves/craft.js'

const black=coat(0x191930,'iron'),rust=coat(0x8e5150,'iron'),stone=coat(0x917772,'stone')
const gold=coat(0xffb854),teal=coat(0x29646a,'wood'),red=coat(0xc14537,'wood')
const linen=coat(0xf6dfb8,'cloth'),steel=coat(0x436081,'iron'),wood=coat(0xac6841,'wood')
const paper=coat(0xffb257,'glass',1.44), frost=coat(0x84eeff,'glass',1.04)
const ground=-19.2

// Origin at the left foot of each wall as seen from the alley. The doors,
// shutters and placards sit within the shallow reveal of the existing piers.
export function workshop(b,parts,kit,ctx,paint,seed) {
  const {glass,art,atlas,storefronts:{tiles}}=kit
  const {decals,uv}=paint
  const layers=[b,glass,art,decals]
  const random=rng(seed+574)
  function post(x,y,w,h,d,p) {
    pier(b,x,y,w,h,d,p)
    const l=x-w/2,r=x+w/2
    b.quad([l,y+h,d],[r,y+h,d],[r,y+h,0],[l,y+h,0],p)
    if(y>.05)b.quad([l,y,0],[r,y,0],[r,y,d],[l,y,d],p)
  }
  const stamp=(key,x,y,w,h,d=.029,glow=.075)=>plane(decals,x,y,w,h,d,{kind:'brick',glow},uv[key])
  function paving(x,y,z,w,d,p,layer=b,tile) {
    const l=x-w/2,r=x+w/2
    layer.quad([l,y,z+d],[r,y,z+d],[r,y,z],[l,y,z],p,tile)
  }

  // Salt leaching through the bottom courses. Changing the level along a
  // block leaves the high-water marks on separate generations of plaster.
  function foot(w,color) {
    const tide=coat(color,'brick'),base=coat(0x41303c,'stone')
    const h=.86+random()*.26
    pier(b,w/2,0,w-.08,h,.081,tide)
    post(w/2,h,w-.08,.047,.082,chalk)
    plane(b,w/2,.018,w-.08,.192,.087,base)
    const count=Math.ceil(w/8)
    for(let i=0;i<count;i++) {
      const x=(i+.5)*w/count,u=w/count-.12
      stamp('wash',x,.026,u,h+.19+random()*.72,.091,0)
      paving(x,.012,.088,u,.52+random()*.75,{kind:'tar'},decals,uv.pool)
      for(let j=0;j<4;j++) {
        const t=x+(u-.17)*(random()-.5),r=h+.07+random()*.43
        b.tri([t-.067,h,.084],[t+.016,h,.084],[t,r,.084],tide)
      }
    }
    // Drainage stones and a short piece of chipped kerb along the run.
    const m=Math.floor(w/1.23)
    for(let j=0;j<m;j++) {
      const a=.27+j*(w-.54)/m,l=(w-.54)/m
      paving(a+l/2,.016,.025,l-.026,.267,j%5===2?lead:stone)
    }
  }

  function downpipe(x,high,upper=x) {
    const d=.159
    const run=(a,c)=>b.rod(a,c,.064,rust,5,.064,false)
    if(x!==upper) {
      run([x,.015,d],[x,3.67,d])
      run([x,3.621,d],[upper,4.305,d])
    }
    run([upper,x===upper?.015:4.259,d],[upper,high,d])
    for(let y=.31;y<high-.25;y+=4.04) {
      const u=y<3.67?x:upper
      plane(b,u,y,.25,.109,.089,black)
      pier(b,u,y-.009,.157,.11,.228,lead)
    }
    b.rod([upper,high-.16,d],[upper,high,.086],.077,iron,6,.12)
    paving(x,.021,.144,.759,.51,black)
    for(let j=-4;j<=4;j++)paving(x+j*.075,.026,.16,.044,.468,lead)
  }

  function meter(x,y=1.38) {
    post(x,y,.581,.855,.151,iron)
    plane(b,x,y+.03,.524,.768,.159,lead)
    for(let j=0;j<6;j++)plane(b,x,y+.082+j*.055,.43,.028,.166,black)
    b.rod([x,y+.6,.158],[x,y+.6,.204],.146,black,8)
    plane(b,x,y+.55,.139,.095,.211,chalk)
    plane(b,x,y+.55,.017,.061,.219,red)
    for(const s of [-1,1])post(x+s*.139,.059,.039,y,.122,patina)
    post(x,y+.822,.038,2.976-y,.134,iron)
    plane(b,x,3.683,.158,.091,.146,brass)
  }

  function bay(x,w,state='soft',y=1,h=2.13) {
    const {style,uv}=atlas.pane('steel',state,Math.floor(random()*65535),random()<.5)
    pier(b,x,y-.09,w+.197,h+.26,.103,black)
    plane(glass,x,y,w,h,.116,style,uv)
    post(x,y-.149,w+.334,.153,.218,stone)
    post(x,y+h+.091,w+.281,.147,.157,rust)
    plane(b,x,y-.224,w+.33,.07,.107,iron)
    plane(b,x,y-.154,w+.32,.049,.223,chalk)
    if(state!=='bright') {
      for(let k=1;k<6;k++)plane(b,x+(k/6-.5)*w,y,.034,h,.133,iron)
      plane(b,x,y+.53,w,.038,.144,iron)
    }
  }

  // At a recessed party wall the front one or two bays still
  // have daylight. Continue the floor levels of the turning facade.
  function lofts(x,w,y,h,step,n) {
    for(let i=0;i<n;i++) {
      const row=y+step*i,l=x-w*.54,r=x+w*.54
      const state=i===0&&x<4?'bright':i%3===1?'dark':'soft'
      const {style,uv}=atlas.pane('steel',state,Math.floor(random()*65535),false)
      plane(glass,x,row,w,h,.057,style,uv)
      plane(b,x,row-.142,w*1.08,.142,.172,stone)
      b.quad([l,row,.172],[r,row,.172],[r,row,0],[l,row,0],chalk)
      plane(b,x,row+h,w*1.04,.101,.089,iron)
    }
  }

  function door(x,index=6) {
    plane(art,x,.087,1.431,2.671,.138,{kind:'wood',glow:.39},tiles.doors[index])
    for(const s of [-1,1])post(x+s*.77,.04,.12,2.768,.182,iron)
    post(x,2.752,1.83,.18,.232,lead)
    post(x,0,1.72,.116,.245,stone)
    plane(b,x,2.704,.631,.049,.209,paper)
  }

  function loading(x,w,key) {
    const trim=key==='07'?red:key==='03'?teal:key==='12'?wood:steel
    const h=3.35
    post(x,.026,w,.089,.246,lead)
    plane(b,x,.074,w,h,.102,black)
    for(const s of [-1,1]) {
      const u=x+s*w*.248
      plane(b,u,.16,w*.48,3.13,.115,trim)
      for(let j=0;j<7;j++)plane(b,u+(j-3)*w*.069,.176,.016,3.086,.122,iron)
      const ix=x+s*w*.49
      post(ix,.061,.154,3.41,.199,iron)
      for(let i=0;i<6;i++)plane(b,ix,.19+i*.254,.152,.14,.205,i%2?black:gold)
      for(const y of [.29,1.77,3.11]) {
        plane(b,u,y,w*.47,.128,.13,iron)
        plane(b,u,y+.078,w*.47,.046,.139,lead)
      }
      b.beam([x+s*.13,.396,.148],[x+s*(.462*w),1.776,.148],.124,.054,trim,[0,0,1])
      post(x+.17*s,1.17,.061,.409,.208,brass)
      plane(b,u,2.029,w*.378,.891,.132,black)
      for(let i=-1;i<=1;i++)plane(b,u+w*.12*i,2.107,w*.107,.73,.146,
        key==='07'||key==='12'?coat(i===s?0xffb761:0xc17f58,'glass',.89):coat(0x5997ad,'glass',.64))
    }
    post(x,3.337,w+.472,.253,.207,trim)
    post(x,3.593,w+.537,.062,.235,iron)
    plane(b,x,3.386,w*.84,.062,.215,brass)
    stamp(key,x,.646,.823,.478,.181,.188)
    for(let i=-3;i<=3;i++) {
      const u=x+i*w*.122
      b.quad([u,.017,1.042],[u+.107,.017,1.042],[u+.428,.017,.439],[u+.323,.017,.439],gold)
    }
  }

  function shutter(x,w,i) {
    plane(art,x,.069,w,3.15,.121,{kind:'iron',glow:.048},tiles.grilles[i])
    post(x,3.215,w+.28,.29,.212,lead)
    plane(b,x,3.237,w+.32,.091,.222,iron)
    for(const s of [-1,1])post(x+s*w*.5,.02,.136,3.24,.184,iron)
    post(x,.011,w+.18,.082,.223,iron)
  }

  function label(x,key,y=1.744) {
    post(x,y-.029,.778,.482,.127,black)
    stamp(key,x,y,.738,.432,.137,.184)
  }

  function lamp(x,y,cool=false) {
    const shade=cool?patina:rust
    post(x,y-.279,.37,.56,.125,black)
    post(x,y-.246,.336,.491,.184,cool?frost:paper)
    post(x,y+.221,.479,.101,.238,shade)
    for(let i=0;i<3;i++)plane(b,x,y-.224+i*.143,.346,.027,.193,shade)
  }

  // Drying line secured above a run of sashes. Weight on the line and a
  // doubled hem give the fabric different silhouettes from either end.
  function line(x,w,y,n,flags=false) {
    const p=i=>[x+w*(i/n-.5),y-.31*Math.sin(i/n*Math.PI),.186]
    for(const u of [x-w/2,x+w/2])post(u,y-.132,.136,.208,.215,iron)
    for(let i=0;i<n;i++){
      const a=p(i),c=p(i+1)
      b.rod(a,c,.022,iron,3,.022,false)
      const cloth=flags?[red,linen,steel,gold][i%4]:[linen,linen,steel,linen,red][i%5]
      if(flags) {
        const tip=[a[0]+.55*w/n,a[1]-.54-random()*.19,.213]
        b.tri(a,tip,c,cloth)
        continue
      }
      if(i===3)continue
      const h=.62+random()*.774
      const point=(j,t)=>[a[0]+(.08+j*.21)*w/n+t*.074,a[1]+(c[1]-a[1])*j/4-t*h,
        .191+.028*Math.sin(j*1.97+i+t)]
      for(let j=0;j<4;j++) {
        const hem=point(j,.862),end=point(j+1,.862)
        b.quad(hem,end,point(j+1,0),point(j,0),cloth)
        b.quad(point(j,1),point(j+1,1),end,hem,j%2?linen:patina)
      }
    }
  }

  // Thin steel bands hung from the end of the cooper's drying rack.
  // A second set inside the first still has the raw copper finish.
  function hoops(x,w,y,n) {
    post(x,y,w,.112,.18,wood)
    for(let j=0;j<n;j++) {
      const u=x+(j-(n-1)/2)*w/n,r=.361+.111*(j%2)
      post(u,y-.056,.078,.231,.222,lead)
      const arc=(i,t,z)=>[u+t*Math.sin(i*Math.PI/7),y-r+t*Math.cos(i*Math.PI/7),z]
      for(let i=0;i<14;i++) {
        b.quad(arc(i,r,.213),arc(i+1,r,.213),arc(i+1,r+.053,.213),arc(i,r+.053,.213),iron)
        b.quad(arc(i,r+.053,.213),arc(i+1,r+.053,.213),arc(i+1,r+.053,.11),arc(i,r+.053,.11),lead)
        if(j%2)b.quad(arc(i,r-.054,.195),arc(i+1,r-.054,.195),arc(i+1,r-.022,.195),arc(i,r-.022,.195),brass)
      }
    }
  }

  function steam(x,w,y) {
    for(const v of [y,y+.173]) {
      b.rod([x-w*.5,v,.13],[x+w*.5,v,.13],.063,brass,6)
    }
    for(const u of [x-w*.49,x,x+w*.49]) {
      post(u,y-.091,.126,.349,.206,rust)
      plane(b,u,y-.038,.081,.053,.21,brass)
    }
  }

  // A recessed pit plate and its dark groove. Its cover sits just
  // above grade, so a crossing from either yard stays perfectly flat.
  function drain(x,z,w) {
    paving(x,.018,z,w,.526,black)
    for(const u of [x-w/2,x+w/2])paving(u,.024,z,.042,.526,lead)
    for(const v of [z,z+.246,z+.488])paving(x,.024,v,w,.039,lead)
    const n=Math.round(w/.108)
    for(let i=0;i<n;i++)paving(x+w*((i+.5)/n-.5),.022,z,.051,.502,lead)
  }

  function wall(x,z,turn,w,color,draw) {
    const yaw=turn*Math.PI/2
    for(const layer of layers)layer.push(x,ground,z,yaw)
    const light=(u,y,cool=false)=>{
      const c=Math.cos(yaw),s=Math.sin(yaw)
      ctx.light(x+c*u+s*.68,y+ground,z-s*u+c*.68,5.94,cool?0x57e2ff:0xff8337,1.85)
    }
    if(color)foot(w,color)
    draw({bay,lofts,door,loading,shutter,stamp,meter,downpipe,line,label,lamp,light,hoops,steam,drain})
    for(const layer of layers)layer.pop()
    parts.push(b.indexCount)
    kit.panes.push(glass.indexCount)
    paint.parts.push(decals.indexCount)
  }
  return wall
}
