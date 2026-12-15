import {air,batten,brass,chalk,coat,deck,door,drum,iron,lead,ledges,mould,orient,pane,patina,pier,plane,rails,shade,sides,sill,solid,wall} from './craft.js'

const red=coat(0xa2544c,'brick'), biscuit=coat(0xcc9672,'stone')
const buff=coat(0xb98064,'stone'), pale=coat(0xf1ce9d,'ceramic')
const tile=coat(0x448486,'ceramic'), bronze=coat(0x34515b,'iron')
const slate=coat(0x416271,'zinc'), trim=coat(0x77a197,'zinc')
const start=-7.5, count=12, row=3.24, eave=start+row*count
const ridge=eave+4.6

// High fanlights bring daylight over the changing cubicles into the baths.
// The voussoirs and a single keystone pick up the blade sign's blue tile.
function thermal(d,x,w) {
  const {b}=d,r=w*.399,y=-11.2
  pane(d,x,-13.82,2*r,2.65,'steel',.083)
  sill(b,x,-13.82,r*2+.54,.232,biscuit)
  for(const s of [-1,1])pier(b,x+s*(r+.12),-13.83,.235,2.69,.21,tile)
  const p=(j,R,z)=>[x+R*Math.cos(j*Math.PI/12),y+R*Math.sin(j*Math.PI/12),z]
  for(let j=0;j<12;j++) {
    const key=j===5||j===6
    const z=key?.287:.21,R=r+(key?.38:.24)
    b.tri([x,y,.082],p(j,r,.082),p(j+1,r,.082),j%3===0?bronze:tile)
    b.quad(p(j,r,z),p(j,R,z),p(j+1,R,z),p(j+1,r,z),key?pale:j%3===0?buff:biscuit)
    b.quad(p(j,r,z),p(j+1,r,z),p(j+1,r,.07),p(j,r,.07),bronze)
    if(!(j%2))b.tri([x,y-.064,.094],p(j-.052,r,.094),p(j+.052,r,.094),iron)
  }
  b.box(x,y,.132,2*r+.21,.132,.249,bronze)
  for(const k of [-1,1])plane(b,x+k*r*.5,-13.81,.063,2.61,.123,bronze)
}

// A row of cast oriels belongs to the shaft. The sloping returns are
// themselves glazed. The same painted panel repeats under the dormer.
function oriel(d,x,pitch,near,block) {
  const {b}=d,w=pitch*.56,a=w*.5,l=pitch*.41
  const z=.942,high=start+row*10,h=high-start
  plane(b,x,start,w,h,z,bronze)
  block(x,start,z*.48,w+.64,h,z*.96,{grip:false})
  for(const s of [-1,1]) {
    const left=x+s*(s>0?a:l),right=x+s*(s>0?l:a)
    const v=s>0?z:0,u=z-v
    b.quad([left,start,v],[right,start,u],[right,high,u],[left,high,v],patina)
    for(let i=0;i<10;i++) {
      const y=start+i*row+.62
      plane(b,x+s*(a-.052),y-.57,.078,row-.05,z+.042,patina)
      const inset=.074*(right-left),q=.074*(u-v)
      const pick=d.rand()
      const state=pick<.092?'bright':pick<.41?'soft':'dark'
      const {style,uv}=d.kit.atlas.pane('home',state,d.seed++,s<0)
      d.kit.glass.quad([left+inset,y,v+q+.049],[right-inset,y,u-q+.049],
        [right-inset,y+2.23,u-q+.049],[left+inset,y+2.23,v+q+.049],style,uv)
      pane(d,x+s*w*.222,y,w*.412,2.23,'home',z+.057,state)
    }
  }
  for(let i=0;i<10;i++) {
    const y=start+i*row
    const p=(s,j)=>[x+s*l,j,0]
    const f=(s,j)=>[x+s*a,j,z]
    b.quad(p(-1,y),p(1,y),f(1,y-.06),f(-1,y-.06),shade)
    sill(b,x,y+.58,w+.09,1.039,trim,patina,.108)
    if(i===0)continue
    plane(b,x,y-.196,w-.33,.548,z+.029,patina)
  }
  b.box(x,high,.506,w+.52,.263,1.121,bronze)
  b.box(x,high+.16,.52,w+.64,.086,1.167,trim)
  near(b=>{
    for(let i=0;i<10;i++) {
      const y=start+i*row
      plane(b,x,y+.068,w*.65,.155,z+.079,bronze)
      b.quad([x-.202,y+.12,z+.105],[x,y-.072,z+.105],
        [x+.202,y+.12,z+.105],[x,y+.309,z+.105],brass)
    }
    rails(b,x,high+.185,1.02,w+.4,.736,bronze,.36)
  })
}

function apartments(d,i,w,near,block) {
  const {b}=d,street=i<2,n=i%2?5:4,pitch=(w-1.04)/n
  const stone=ledges(b,near)
  wall(d,w,-19.27,start,biscuit)
  wall(d,w,start,eave,red)
  mould(b,w,-14.87,[[0,0],[.08,.39,shade],[.221,.39,tile],[.34,0,pale]])
  mould(b,w,start,[[-.704,0],[-.68,.22,buff],[-.39,.22,tile],[-.274,.35,pale],
    [-.072,.35,biscuit],[0,.499,shade],[.144,.499,pale],[.162,0,biscuit]])
  for(let j=0;j<n;j++) {
    const x=(j+.5-n*.5)*pitch
    if(street)thermal(d,x,pitch)
    else {
      pane(d,x,-13.86,pitch*.71,4.42)
      sill(b,x,-13.86,pitch*.748,.27,tile)
      plane(b,x,-11.75,pitch*.73,.104,.113,bronze)
    }
    const bay=street&&(j===0||j===n-1)
    if(bay)oriel(d,x,pitch,near,block)
    for(let k=bay?10:0;k<count;k++) {
      const y=start+k*row+.61
      const state=d.rand()<.136?'bright':undefined
      for(const s of [-1,1])pane(d,x+s*.858,y,1.46,2.219,k===11||k===0?'arch':'home',.067,state)
      stone(x,y,3.479,.232,k===11||k===0?chalk:buff,biscuit)
      if(street)plane(b,x,y+2.245,3.426,.16,.062,k===11?pale:buff)
      if(k<10 && (j+5*k+i*9)%17===3)near(b=>air(b,x+.871,y+.019))
    }
  }
  for(let j=0;j<=n;j++) {
    const x=(j-n*.5)*pitch
    const end=j===0||j===n
    pier(b,x,start+.062,end?.759:.37,10*row,.174,end?buff:red,shade)
    pier(b,x,start+10*row,end?.762:.406,2*row,.196,biscuit,buff)
    b.box(x,eave-.376,.212,.587,.379,.49,biscuit)
    b.box(x,eave-.14,.226,.693,.118,.603,pale)
    if(end)continue
    pier(b,x,-14.614,.378,6.504,.219,buff)
    plane(b,x,-14.454,.158,5.988,.241,tile)
    b.box(x,-11.25,.1,.541,.253,.416,pale)
  }
  mould(b,w,start+row*10,[[-.14,0],[-.12,.239,buff],[.108,.27,biscuit],[.139,0,pale]])
  mould(b,w,eave,[[-.545,0],[-.546,.253,buff],[-.41,.289,pale],[-.41,.204,shade],
    [-.085,.204,bronze],[.026,.613,biscuit],[.189,.613,pale],[.226,.389,buff],
    [.32,.499,patina],[.369,.499,trim],[.406,-.028,bronze]])
  if(i===0)escape(d,pitch,near,block)
}

// The bottom two flights are fixed ladders. A run of drying towels marks
// the private landing halfway up, with the grille on the outside of it.
function escape(d,pitch,near,block) {
  const {b}=d,x=0,w=pitch+2.87
  for(let i=0;i<7;i++) {
    const y=start+i*row+.15
    b.box(x,y,.63,w,.115,1.31,iron)
    block(x,y-.057,.63,w,.114,1.31,{tag:'landing'})
    for(const s of [-1,1])b.beam([s*(w*.5-.2),y-.76,.06],[s*(w*.5-.2),y,1.16],.07,.092,iron)
    const u=i%2===0?-1.32:1.32
    if(i<6)for(const s of [-1,1])b.beam([u+s*.318,y,.71],[u+s*.318,y+row,.36],.049,.057,iron)
    near(b=>{
      rails(b,x,y,1.246,w,.92,iron,.51)
      for(const s of [-1,1])b.box(s*w*.5,y+.957,.65,.053,.061,1.26,iron)
      if(i<6)for(let k=1;k<10;k++) {
        const h=y+.324*k,z=.71-.035*k
        b.rod([u-.338,h,z],[u+.338,h,z],.025,lead,3,.025,false)
      }
      if(i!==2 && i!==5)return
      for(const [j,p] of [pale,i===2?tile:coat(0xdf604a,'cloth'),biscuit].entries()) {
        const a=(i===2?1:-3)+j*.748
        plane(b,a,y+.2+j*.109,.654,.816-j*.109,1.293,p)
        plane(b,a,y+.25+j*.109,.662,.067,1.309,bronze)
      }
    })
  }
}

function mansard(d) {
  const {b,r}=d
  const low=eave+.406,lip=-.028,h=ridge-low
  sides(d,(i,w)=>{
    mould(b,w,low,[[0,lip],[h-.23,-1.58,slate],[h-.26,-1.434,bronze],
      [h,-1.447,trim],[h,-1.751,patina]])
    const n=i%2?5:4,step=(w-1.04)/n
    for(let k=0;k<=n;k++) {
      const u=(k-n*.5)*step
      batten(b,[u,low,lip],[u*(1-3.2/w),ridge-.23,-1.58],.067,trim)
      if(k===n || i===0&&k===n-1 || i===1&&k===0)continue
      const x=(k+.5-n*.5)*step*.916
      const y=low+.41
      plane(b,x,y-.12,1.94,2.623,-.111,bronze)
      pane(d,x,y+.12,1.627,2.23,'arch',-.041)
      b.box(x,y+.026,-.176,2.323,.175,.494,trim)
      const crest=[x,y+3.241,.056],left=[x-1.122,y+2.442,.056],right=[x+1.122,y+2.442,.056]
      b.tri(left,right,crest,patina)
      b.tri([x-.758,y+2.55,.096],[x+.758,y+2.55,.096],[x,y+3.053,.096],bronze)
      for(const s of [-1,1]) {
        const a=x+s*.96,far=-1.019
        const p=[a,y-.1,-.111],q=[a,y+2.471,-.111],t=[a,y+2.471,far]
        if(s>0)b.tri(p,t,q,bronze)
        else b.tri(p,q,t,bronze)
        const e=s<0?left:right
        b.beam(crest,e,.089,.09,trim)
        const u=[e[0],e[1],far],v=[x,crest[1],-1.438]
        if(s>0)b.quad(crest,e,u,v,patina)
        else b.quad(e,crest,v,u,patina)
      }
    }
  })
  for(let j=0;j<4;j++) {
    const recess=.786*(j+.5)
    solid(d,0,low+h*j/4,0,r.w-recess,h/4,r.d-recess)
  }
  deck(d,ridge,r.w-3.502,r.d-3.502)
}

// The corner roof rises from an octagonal reading room, with eight
// standing seams converging on a brass pin and its lightning conductor.
function cupola(d) {
  const {b}=d,x=7.1,z=10.124,y=ridge
  const ring=[[-4.31,3.31,patina],[-.24,3.12,patina],[.098,3.22,bronze],[.18,3.399,trim],
    [.342,3.381,bronze],[.392,3.06,pale],[3.375,3.06,biscuit],[3.48,3.339,pale],
    [3.681,3.339,bronze],[3.814,3.584,trim],[4.092,3.292,patina],[4.449,3.059,slate],
    [5.25,2.81,patina],[5.922,2.359,patina],[6.484,1.71,patina],[6.915,.63,patina],
    [7.062,.629,trim],[7.137,.209,patina]]
  const point=(i,j,s=1)=>[x+s*ring[j][1]*Math.sin(Math.PI*i/4),y+ring[j][0],z+s*ring[j][1]*Math.cos(Math.PI*i/4)]
  for(let i=0;i<8;i++) {
    for(let j=1;j<ring.length;j++) {
      b.quad(point(i,j-1),point(i+1,j-1),point(i+1,j),point(i,j),ring[j][2])
      if(j>8 && j<16)batten(b,point(i,j-1,1.004),point(i,j,1.004),.067,trim,Math.PI*i/4)
    }
    const a=(i+.5)*Math.PI/4
    orient(d,x+2.829*Math.sin(a),z+2.829*Math.cos(a),a,()=>{
      pane(d,0,y+.602,1.634,2.434,'arch',.07,i%3===0?'soft':'bright')
      sill(b,0,y+.595,1.886,.224,pale)
      pier(b,-1.05,y+.369,.16,2.997,.118,buff)
    })
  }
  b.rod([x,y+7.1,z],[x,46,z],.21,brass,8,.043)
  b.sphere(x,y+7.69,z,.297,.322,.297,brass,8,4)
  drum(d,x,z,y-3.45,y+4.39,2.997)
  drum(d,x,z,y+4.39,y+5.31,2.763)
  drum(d,x,z,y+5.31,y+5.94,2.413)
  drum(d,x,z,y+5.94,y+6.39,1.987)
  drum(d,x,z,y+6.39,y+6.715,1.433)
  drum(d,x,z,y+6.715,y+7.055,.827)
  drum(d,x,z,y+7.055,46,.189)
}

function yard(d) {
  const {b,r}=d
  sides(d,(i,w,near,block)=>{
    mould(b,w,ridge,[[-.02,0],[.164,0,bronze],[.183,.049,patina],
      [.245,.049,trim],[.251,-.228,patina],[.127,-.228,bronze],[-.02,-.179,bronze]])
    block(0,ridge,-.083,w,.235,.214,{grip:false,tag:'parapet'})
  },r.w-3.502,r.d-3.502)
  for(const z of [-9.226,6.7]) {
    b.box(-7.592,ridge+1.321,z,1.14,2.659,2.287,red)
    b.box(-7.592,ridge+2.566,z,1.335,.29,2.573,biscuit)
    for(const i of [-1,0,1]) {
      const point=h=>[-7.592,ridge+h,z+i*.726]
      b.rod(point(2.68),point(3.59),.25,buff,7,.194)
      b.rod(point(3.481),point(3.613),.238,red,7)
      b.rod(point(3.612),point(3.623),.151,iron,7)
    }
    solid(d,-7.592,ridge,z,1.194,3.445,2.336)
  }
  const x=-4.66,z=-7.378
  b.box(x,ridge+1.532,z,4.422,3.064,4.3,red)
  b.box(x,ridge+3.048,z,4.89,.282,4.68,bronze)
  b.box(x,ridge+3.221,z,4.97,.072,4.73,trim)
  solid(d,x,ridge,z,4.422,3.257,4.3)
  orient(d,x,z+2.15,0,()=>{
    door(b,.739,ridge)
    pane(d,-1.103,ridge+.883,1.11,1.521,'home')
  })
  orient(d,x+2.211,z,Math.PI/2,()=>pane(d,0,ridge+.878,2.33,1.533))
}

export function baths(d) {
  const {r}=d
  solid(d,0,-19.27,0,r.w,eave+19.676,r.d)
  sides(d,(...args)=>apartments(d,...args))
  mansard(d)
  cupola(d)
  yard(d)
  tea(d)
}

// A cafe set on the old drying roof. Its valance stitches into the
// headhouse flashing. The forward two poles land on paver shoes.
function tea(d) {
  const {b}=d,x=.61,y=ridge,z=-7.321
  const wood=coat(0x9a6b58,'wood'),rim=coat(0xc79a71,'wood'),linen=coat(0xefd5ae,'cloth')
  const awning=coat(0xcc6040,'cloth'),rust=coat(0xb56547,'ceramic')
  const l=-2.462,r=3.688,a=z-1.998,t=z+1.998
  const p=(u,v)=>[u,y+2.983-.102*(u-l),v]
  for(const v of [a,t]) {
    b.rod([r,y,v],[r,y+2.427,v],.056,bronze,6)
    b.box(r,y+.115,v,.29,.23,.289,shade)
    b.beam(p(l,v),p(r,v),.063,.067,bronze)
    solid(d,r,y,v,.126,2.423,.126,{tag:'pole',grip:false})
  }
  b.box(r,y+2.29,z,.127,.097,4.164,bronze)
  b.box(l+.064,y+2.989,z,.216,.09,4.134,trim)
  for(let j=0;j<12;j++) {
    const q=a+j*(t-a)/12,h=a+(j+1)*(t-a)/12
    const paint=j%2?linen:awning
    b.quad(p(r,h),p(r,q),p(l,q),p(l,h),paint)
    b.quad(p(l,h),p(l,q),p(r,q),p(r,h),paint)
    const m=[r,y+2.146,h],n=[r,y+2.146,q]
    b.quad(m,n,p(r,q),p(r,h),paint)
    b.tri(m,[r,y+2.069,(h+q)*.5],n,paint)
  }
  // Sloped canopy is high enough for the player to walk under.
  for(let j=0;j<3;j++) {
    const u=l+(j+.5)*(r-l)/3
    solid(d,u,p(u,z)[1]-.074,z,(r-l)/3,.092,t-a,{tag:'canopy'})
  }
  b.box(x,y+.031,z,6.156,.068,4.574,wood)
  d.kit.detail(b=>{
    for(let j=0;j<16;j++) {
      const v=t+.229-j*.286
      b.quad([l,y+.081,v+.139],[r,y+.081,v+.139],
        [r,y+.081,v-.139],[l,y+.081,v-.139],j%5===2?rim:wood)
    }
  })
  solid(d,x,y,z,6.164,.081,4.574,{tag:'landing',grip:false})
  d.kit.detail(b=>{
    const circle=(h,R,p,n=10)=>b.rod([x,y+h,z],[x,y+h+.069,z],R,p,n)
    circle(.074,.346,bronze)
    b.rod([x,y+.104,z],[x,y+.86,z],.173,bronze,7,.077,false)
    circle(.832,.736,rim,12)
    circle(.874,.701,wood,12)
    // Little enamel cups and a folded broadsheet.
    for(const side of [-1,1]) {
      const u=x+side*.411
      b.rod([u,y+.937,z+.091],[u,y+1.087,z+.091],.073,side===1?linen:rust,6,.092)
      b.rod([u,y+1.087,z+.091],[u,y+1.093,z+.091],.068,shade,6)
      const dir=side>0?-Math.PI*.454:Math.PI*.524
      const X=x+side*1.109,Z=z-side*.237
      b.push(X,y+.083,Z,dir)
      for(const j of [-1,1]) {
        b.beam([j*.25,.024,.292],[j*.25,.943,-.312],.041,.048,bronze)
        b.beam([j*.25,.024,-.295],[j*.25,.496,.229],.039,.047,bronze)
      }
      b.box(0,.457,0,.559,.058,.469,side>0?tile:rim)
      for(const k of [0,1])b.box(0,.759+k*.138,-.213-k*.089,.563,.113,.037,rim)
      b.pop()
    }
    b.box(x,y+.955,z-.234,.384,.023,.277,linen,.323)
    b.box(x-.053,y+.969,z-.24,.167,.007,.237,coat(0x727184,'paper'),.323)
  })
  solid(d,x,y+.081,z,1.173,.862,1.173,{r:.673,tag:'table',grip:false})
  for(const side of [-1,1]) {
    const dir=side>0?-Math.PI*.454:Math.PI*.524
    solid(d,x+side*1.109,y+.085,z-side*.237,.53,.798,.54,{yaw:dir,tag:'chair',grip:false})
  }

  // The ivy in each trough falls over its edge towards the river.
  const leaf=[0x325552,0x4d7852,0xa6a638,0x974352,0xda6742].map(c=>coat(c,'leaf'))
  for(const [u,v,yaw,id] of [[1.693,t+.76,0,1],[4.217,a+.226,1.57,3],
    [-6.101,3.783,1.57,1],[5.038,5.457,0,3]]) {
    b.push(u,y,v,yaw)
    b.box(0,.279,0,1.747,.527,.691,rust)
    b.box(0,.527,0,1.828,.114,.772,buff)
    b.box(0,.588,0,1.675,.029,.638,shade)
    b.pop()
    solid(d,u,y,v,1.776,.686,.698,{yaw,grip:false,tag:'planter'})
    d.kit.detail(b=>{
      b.push(u,y,v,yaw)
      for(let j=0;j<5;j++) {
        const p=-.638+.324*j,h=.783+Math.sin(j*3.642+id)*.065
        for(let k=0;k<7;k++) {
          const t=j*2.079+k*.86+id*.55,s=Math.sin(t),c=Math.cos(t)
          const stem=[p,.575,0],tip=[p+s*.312,h+.116+Math.sin(k*44)*.119,c*.411]
          const l=[p+s*.115+c*.091,h,c*.18-s*.119],r=[p+s*.115-c*.091,h,c*.18+s*.119]
          const tint=leaf[k%4===1?id+(j%2):k%3]
          b.quad(stem,l,tip,r,tint)
          b.quad(r,tip,l,stem,tint)
        }
        if(j%2===1) {
          b.rod([p,.612,.099],[p,.774,.409],.022,leaf[0],3,.023,false)
          b.rod([p,.774,.409],[p,.389,.498],.022,leaf[0],3,.019,false)
          for(let i=0;i<5;i++) {
            const s=i%2?1:-1,z=.41+i*.019,q=.697-i*.085
            const a=[p,q+.071,z],c=[p-.171*s,q-.041,z],e=[p-.128*s,q-.149,z+.047]
            const u=[p-.021*s,q-.066,z+.056]
            b.quad(a,c,e,u,leaf[i%3])
            b.quad(u,e,c,a,leaf[i%3])
          }
        }
      }
      b.pop()
    })
  }
}
