import { glass, stripe, patch, ink, windowTint } from './sheet.js'

// Small gestures in the cool interior, painted into the curved glass. No
// features on the faces. The hats, cuffs and shoulders carry the pose.
const rearSeat = Array(4).fill([-4,0])
const occupied = Array(4).fill([1,-4])
const riders = [Array(4).fill([1,-9]),Array(4).fill([1,-10])]
const keepsake = (u,v)=>[1-v,-5]
const ticket = ()=>[0,-6]
const sticker = ()=>[0,-7]
const postcard = ()=>[0,-8]
const coffee = ()=>[0,-11]
const pine = ()=>[0,-12]

export function profile(b,at,i,u,v,pose,cab=false,van=false) {
  const x = i===6 ? 1-u : u
  const rx=van ? .028 : cab ? .054 : .0106, ry=van ? .127 : cab ? .202 : .078
  const sign = (i===6 ? -1 : 1)*(pose==='turned' ? -1 : 1)
  const hair = glass(cab ? 0x141928 : 0x19243b)
  const coat = glass(pose==='turned' ? 0x5d3645 : cab ? 0x1d2338 : 0x373452)
  const lift = cab ? .014 : .009
  const lean = pose==='reading' ? .31 : pose==='driver' ? .14 : .02
  const uv = pose==='driver'||pose==='standing' ? occupied :
    cab ? rearSeat : riders[(i===2 && pose!=='reading') ? 1 : 0]
  const p=(a,h,d)=>at(x+sign*rx*(a-lean*h),v+ry*h,lift+d)
  const stroke=(color,a,z,h,l,r,k,d=0)=>{
    const q=[p(a,h,d),p(z,h,d),p(r,k,d),p(l,k,d)]
    if (sign<0)q.reverse()
    b.quad(...q,color,uv)
  }
  const sill=(.061-v)/ry
  stroke(coat,-2.15,1.93,sill,-1.48,1.71,-1.56)
  stroke(coat,-1.48,1.71,-1.56,-.41,.83,-1.116)
  stroke(hair,-.328,.496,-1.117,-.267,.621,-.688)
  stroke(hair,-.64,.21,-.888,-.892,.91,-.206)
  stroke(hair,-.892,.91,-.206,-.832,.968,.422)
  stroke(hair,-.832,.968,.422,-.526,.628,.91)
  stroke(hair,-.526,.628,.91,-.127,.293,1.031)
  stroke(hair,-1.039,-.764,-.282,-.867,-.73,.11)
  if (pose==='driver') stroke(hair,-1.39,.742,.265,-.821,.769,.449,.001)
  if (pose==='turned') stroke(hair,.49,1.261,.43,.711,1.034,.963,.001)
  if (pose==='standing') {
    stroke(coat,.73,1.483,-1.52,1.967,2.55,-.714)
    stroke(coat,1.967,2.55,-.714,1.412,1.832,1.293)
    stroke(hair,1.412,1.832,1.293,1.204,1.577,1.78)
    stroke(hair,1.1,1.59,1.745,1.22,1.813,2.068)
  }
  if (pose==='reading') {
    // One cuff on a folded broadsheet, tilted up into the window light.
    stroke(glass(0x6c576f),-2.13,-1.67,-2.035,-2.14,-1.82,-1.133,.003)
    stroke(glass(0x97809a),-2.29,-1.45,-1.404,-2.816,-1.895,-.483,.005)
    stroke(glass(0xc69688),-2.674,-1.818,-.703,-2.791,-1.867,-.522,.007)
    stroke(glass(0x573e51),-1.98,-1.486,-1.307,-2.071,-1.512,-1.006,.009)
  }
  if (pose==='seated') {
    stroke(glass(0x51364e),-.597,.61,-1.15,-.544,.769,-.855,.004)
    stroke(glass(0x83627b),-.192,.292,-.388,-.231,.296,.151,.003)
    stroke(glass(0x6f5364),-.146,-.008,.141,.05,.203,.963,.003)
  }
  if (pose==='reading'||pose==='turned')
    stroke(glass(0x8e5666),-.684,.127,-1.365,-.336,.832,-1.105,.003)
  stroke(glass(0x645365),-.841,-.675,.31,-.448,-.39,.877,.003)
  stroke(glass(0x965864),-.573,-.218,-.793,-.807,-.529,-.176,.004)
  stroke(glass(0xc48771),-.108,.092,-.257,-.2,.121,.043,.005)
}

export function dashboard(b,at,bus,parked) {
  const interior=glass(0x1a2337)
  const visor=glass(0x2d3045)
  const lower=bus ? .146 : .095, y=bus ? .344 : .446
  const size=bus ? .137 : .167, h=bus ? .174 : .318
  const center=bus ? .719 : .731
  if (!parked) {
    const block=(color,l,r,t,shift,top,dy,d=.03)=>stripe(b,at,color,center+l*size,y+r*h,
      t*size,dy*h,d,1,()=>occupied[0],shift*size,top*size)
    stripe(b,at,windowTint,center-size*.992,y-.989*h,1.98*size,1.97*h,
      .031,4,'driver',-.018,1.94*size,3)
    if (!bus) {
      stripe(b,at,windowTint,.129,.128,.242,.51,.027,3,'rider',.031,.217,3)
      stripe(b,at,glass(0x825064),.182,.271,.123,.036,.039,1,()=>[0,-13],.032,.086)
    }
    const rim=(u,v,thickness,d)=>{
      const a=(u-.5)*Math.PI*.89
      return at(center+size*(.682+thickness*v)*Math.sin(a),lower+h*(.711+thickness*v)*Math.cos(a),d)
    }
    patch(b,(u,v)=>rim(u,v,.098,.048),7,1,interior)
    patch(b,(u,v)=>rim(.14+.655*u,.032*v+.066,1,.051),5,1,glass(0x9d8d94))
    block(glass(0x69435c),-.811,-.873,.255,.133,.214,.234,.054)
    block(glass(0xd28b73),-.675,-.659,.212,.011,.146,.104,.057)
  }
  const border=bus ? .072 : .057
  stripe(b,at,ink,0,.002,1,border,.011,8)
  for (const u of [.044,.525]) {
    stripe(b,at,ink,u,border+.026,.363,.019,.018,5,undefined,.052)
    stripe(b,at,ink,u+.24,.02,.035,.086,.021,2,undefined,-.138)
  }
  stripe(b,at,windowTint,.851,border+.021,bus ? .077 : .081,bus ? .064 : .121,.043,2,'inspection')
  // An insulated cup sits in the open patch of light beside the dashboard.
  const cup=(col,x,y,w,h,d,s=0,t=w)=>stripe(b,at,glass(col),(bus ? .32 : .382)+x,border+.05+y*(bus ? .51 : 1),
    w,h*(bus ? .51 : 1),d,1,coffee,s,t)
  cup(0xcf514d,.01,0,.052,.156,.048,-.01,.072)
  cup(0xe9ab82,.008,.041,.056,.071,.051,-.004,.064)
  cup(0xead9b7,-.004,.153,.081,.031,.053,.006,.069)
  cup(0x773448,.024,.055,.021,.041,.055,.003,.013)
  if (bus) return
  stripe(b,at,ink,.49,.838,.02,.13,.01)
  stripe(b,at,ink,.431,.777,.147,.083,.018)
  stripe(b,at,visor,.441,.827,.122,.021,.024)
  // A knotted cord, a small amber tassel, and a paper slip caught under
  // the passenger wiper. The shader distributes these through the fleet.
  stripe(b,at,ink,.496,.59,.005,.188,.021,1,keepsake,.004)
  stripe(b,at,glass(0xfba85b),.464,.551,.071,.061,.034,1,()=>[1,-5],.018,.034)
  stripe(b,at,glass(0xcd3952),.461,.446,.079,.108,.034,1,()=>[1,-5],.029,.022)
  stripe(b,at,glass(0xffcc82),.478,.452,.012,.073,.039,1,()=>[1,-5],.013,.006)
  stripe(b,at,ink,.498,.64,.006,.148,.024,1,pine)
  for (let i=0;i<3;i++)
    stripe(b,at,glass(i===2 ? 0xa6d099 : 0x398a79),.458+.005*i,.506+i*.049,
      .089-i*.01,.071,.032+i*.002,1,pine,.035-.005*i,.017)
  stripe(b,at,0xffb95a,.267,.096,.087,.193,.033,1,ticket,.02)
  stripe(b,at,0x6e4851,.287,.23,.061,.018,.034,1,ticket,.002)
  stripe(b,at,0xd27455,.289,.175,.048,.011,.034,1,ticket,.002)
  stripe(b,at,ink,.252,.092,.143,.013,.036,1,ticket)
}

export function backGlass(b,at) {
  // A peeling coast decal and a sun-faded print against the parcel shelf.
  const draw=(color,x,y,w,h,d,uv,shift=0,top=w)=>
    stripe(b,at,glass(color),x,y,w,h,d,1,uv,shift,top)
  draw(0xd5c6aa,.094,.068,.131,.158,.017,sticker,.005)
  draw(0x296279,.099,.081,.119,.131,.02,sticker,.005)
  draw(0xefad71,.143,.136,.047,.057,.023,sticker,.008,.03)
  draw(0x173d5f,.1,.081,.118,.073,.025,sticker,.021,.034)
  draw(0x95c6b7,.127,.098,.087,.031,.027,sticker,.039,.047)
  draw(0xd4baa6,.814,.036,.112,.105,.014,postcard,-.013)
  draw(0x704360,.82,.048,.099,.077,.017,postcard,-.008)
  draw(0xda9676,.842,.068,.044,.043,.02,postcard,.021,.014)
}
