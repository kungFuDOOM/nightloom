import { ink, belt, slate, glass, sand, chalk, zinc, orange, yellow, aqua, clay,
  paint, glow, lamp, white, sides, cable, rail, bars, panel } from './kit.js'
import { WATCH } from './machinery.js'

const suit={kind:'cloth',color:0x364663}, glove={kind:'cloth',color:0x483943}
const vest={kind:'cloth',color:0xea682e}, slicker={kind:'cloth',color:0x556d79}
const tape=paint(0xefcb76)
const faces=[0xa8694b,0x744336,0xbd805a,0x86523f]

// Boots, bibs, reflective tape, tool pouch and hard hat.
export function hand({b,n:detail,move,foot},x,y,z,angle,job) {
  const signal=job===0, bent=job===2, radio=job===3
  const n=signal?b:detail
  const lean=bent?.25:.045, eye=bent?1.37:radio?1.68:1.61
  const face=paint(faces[job]), hat=radio?orange:job%2?chalk:yellow, shirt=job%2?slicker:suit
  n.push(x,y,z,angle)
  for (const s of sides) {
    const u=.13*s, v=(bent?.21:.095)*s
    n.box(u,.106,v+.062,.179,.183,.322,ink)
    n.box(u,.041,v+.062,.187,.065,.34,belt)
    const knee=[u,.49,v+.077+(bent?.18:0)]
    n.rod([u,.13,v],knee,.105,suit,5,.109,false)
    n.rod(knee,[u*.73,bent?.766:.903,0],.109,suit,5,.14,false)
    n.rod([u,.15,v],[u,.227,v+.014],.113,belt,5,.113,false)
  }
  const waist=bent?.78:.88
  n.rod([0,waist-.061,0],[0,waist+.125,.017],.207,shirt,7,.19)
  n.rod([0,waist,.005],[0,waist+.089,.024],.208,ink,7,.211,false)
  n.box(.19,waist-.018,0,.133,.222,.17,glove)
  n.rod([0,waist+.08,.02],[0,eye-.24,lean],.185,radio?suit:vest,7,.245)
  n.rod([0,waist+.16,.035],[0,waist+.222,.042],.214,tape,7,.22,false)
  n.rod([0,eye-.32,lean*.84],[0,eye-.275,lean],.245,tape,7,.252,false)
  n.rod([0,eye-.29,lean],[0,eye-.09,lean+.052],.115,shirt,6,.091)
  n.rod([0,eye-.13,lean+.075],[0,eye+.075,lean+.042],.093,face,7,.139)
  n.rod([0,eye-.047,lean+.07],[0,eye+.014,lean+.062],.134,ink,7,.14,false)
  n.rod([0,eye+.01,lean+.057],[0,eye+.113,lean+.055],.151,hat,8,.102)
  n.rod([0,eye+.012,lean+.082],[0,eye+.04,lean+.081],.167,hat,8,.166)
  for (const s of sides) {
    const main=signal&&s===1
    const elbow=[s*(main?.34:.26),main?1.49:eye-.49,lean+(main?.26:radio&&s>0?0:.13)]
    n.rod([s*.158,eye-.28,lean],elbow,.101,shirt,5,.079)
    const palm=radio?(s>0?[.219,.924,.025]:[-.127,eye-.116,.247]):
      [s*(main?.39:.197),main?1.87:eye-(bent?.69:.43),lean+(main?.39:.369)]
    const arm=layer=>{
      layer.rod(elbow,palm,.081,shirt,5,.058,false)
      layer.rod(palm,[palm[0],palm[1]+(main?.126:.02),palm[2]+.079],.078,glove,5,.058)
    }
    if(main) move(WATCH,layer=>{layer.push(x,y,z,angle);arm(layer);layer.pop()})
    else arm(n)
  }
  if(bent) {
    // Portable drum brake controller. Low handles sit under both palms.
    n.box(0,.081,.706,.81,.157,.46,belt)
    n.box(0,.239,.706,.689,.288,.399,slate)
    n.box(0,.433,.71,.754,.213,.43,yellow)
    n.box(0,.541,.699,.645,.069,.367,ink)
    for(const s of sides) {
      cable(n,[s*.189,.536,.723],[s*.19,.708,.643],.039,zinc)
      n.box(s*.19,.698,.662,.159,.071,.087,clay)
      n.box(s*.059,.582,.626,.07,.046,.07,glow(s<0?0xff6644:0x8cd5a3,1.25))
    }
    cable(n,[0,.11,.83],[.119,.093,1.64],.046,belt)
    cable(n,[.119,.093,1.64],[.337,.214,1.93],.046,belt)
  } else if(radio) {
    n.box(-.142,eye-.119,.281,.128,.209,.078,ink)
    cable(n,[-.173,eye-.029,.271],[-.173,eye+.131,.282],.013,belt)
    n.box(-.118,eye-.11,.324,.042,.041,.014,glow(0x70dacd,1.32))
  } else if(!signal) {
    n.box(0,eye-.38,lean+.38,.392,.26,.052,belt)
    n.box(0,eye-.38,lean+.354,.322,.193,.013,paint(0xf7e3b8))
  }
  n.pop()
  foot(x,y,z,.72,.63,.59)
}

// Lit window divisions, wiper and diagonal panes of reflected sky. Positive
// X faces the cable boom. The pile driver looks in the other direction.
export function wheelhouse({b,n,bow,light,solid},x,y,z,w,h,d) {
  const main=bow>0?yellow:sand
  b.box(x,y+h*.47,z,w,h*.94,d,main)
  const cy=y+h*.631,wh=h*.494
  b.box(x,cy,z,w+.099,wh,d+.099,glass)
  b.box(x,y+h-.11,z,w+.51,.22,d+.49,ink)
  b.box(x,y+h,z,w+.56,.083,d+.55,sand)
  b.box(x,y+.14,z,w+.24,.28,d+.2,belt)
  for(const s of sides) {
    const v=z+s*(d/2+.076), u=x+s*(w/2+.076)
    for(let j=0;j<=4;j++) {
      const a=x+(j/4-.5)*w
      b.box(a,cy,v,.089,wh+.056,.101,ink)
      if(j===4) break
      const width=w/4-.11
      const center=a+w/8, r=width*.46
      const occupied=j===(bow>0?2:1)
      const col=occupied?glow(0xffb477,-1.09):{kind:'glass',color:j===2?0x5b747f:0x4f6578}
      panel(b,center,cy,v,width,wh-.08,col)
      if(occupied) {
        // Seated operator behind the bright service window.
        const u=center-.076*bow, z=v+s*.027
        n.quad([u-.279,cy-.73,z],[u+.283,cy-.73,z],
          [u+.191,cy-.164,z],[u-.17,cy-.137,z],belt)
        n.rod([u,cy-.218,z],[u,cy+.127,z],.115,belt,6,.146)
        n.rod([u,cy+.071,z],[u,cy+.183,z],.181,ink,7,.119)
        n.box(u+bow*.073,cy+.057,z,.381,.052,.047,ink)
        n.beam([u,cy-.211,z],[u+bow*.418,cy-.418,z],.087,.048,belt)
        panel(n,center,cy-.584,z+s*.041,width,.15,slate)
      }
      const top=cy+wh*.4
      n.quad([center-r,top,v+s*.037],[center+r*.93,top,v+s*.037],
        [center+r*.25,top-.153,v+s*.037],[center-r,top-.153,v+s*.037],{kind:'glass',color:0x8b9594})
      if(!occupied) n.tri([center-r,top-.158,v+s*.037],[center+r*.24,top-.158,v+s*.037],
        [center-r,cy-wh*.23,v+s*.037],{kind:'glass',color:0x668493})
    }
    for(let j=0;j<=3;j++) n.box(u,cy,z+(j/3-.5)*d,.102,wh,.077,ink)
    n.box(x,cy-wh*.5,v,w+.14,.098,.16,ink)
    n.box(x,cy+wh*.5,v,w+.16,.192,.21,main)
    n.box(u,cy-wh*.5,z,.152,.114,d,ink)
    b.box(x+bow*w*.37,y+h-.19,z+s*(d/2+.27),.64,.148,.21,lamp)
    n.box(x+bow*w*.37,y+h-.07,z+s*(d/2+.28),.72,.112,.26,belt)
    if(s===bow) {
      cable(n,[u+s*.08,cy-wh*.5,z-d*.34],[u+s*.08,cy+wh*.33,z-d*.089],.024,belt)
      cable(n,[u+s*.08,cy-wh*.28,z+d*.17],[u+s*.08,cy+wh*.4,z+d*.17],.024,belt)
    }
  }
  n.box(x-.26,y+h+.117,z,w*.53,.212,d*.68,slate)
  solid(x-.26,y+h+.13,z,w*.53,.186,d*.68)
  cable(n,[x-w*.27,y+h,z-.27],[x-w*.27,y+h+2.12,z-.18],.04,ink)
  solid(x,y+h*.5+.019,z,w+.095,h+.038,d+.095,true)
  light(x+bow*w*.39,y+h-.19,z+d*.7,6,0xffb068)
}

// Shipwright's workshop and mess with a weather deck on top.
export function workshop({b,n,bow,light,foot,solid},x,z,w,d) {
  const finish=bow>0?sand:aqua
  b.box(x,1.54,z,w,3.08,d,finish)
  b.box(x,.205,z,w+.12,.41,d+.08,slate)
  b.box(x,3.05,z,w+.42,.21,d+.43,belt)
  b.box(x,3.19,z,w+.49,.088,d+.47,finish)
  solid(x,1.62,z,w+.12,3.24,d+.09,true)
  foot(x,0,z,w*.87,d*.89,.74)
  for(const s of sides) {
    const side=z+s*d/2,u=x-bow*w*.31
    n.box(x,2.65,side,w,.162,.108,bow>0?clay:slate)
    n.box(x,.53,side,w,.089,.099,bow>0?orange:sand)
    n.box(u,1.37,side,1.16,2.36,.151,belt)
    n.box(u,1.37,side+s*.085,1.006,2.22,.083,paint(0x667c7a))
    n.box(u,1.95,side+s*.14,.59,.61,.046,glass)
    n.box(u+.32,1.211,side+s*.18,.269,.063,.069,zinc)
    n.box(u,.126,side+s*.17,1.32,.252,.47,slate)
    for(let i=0;i<3;i++) {
      const a=x+bow*w*(.014+i*.145)
      b.box(a,1.81,side,w*.124,1.06,.185,belt)
      b.box(a,1.81,side+s*.106,w*.107,.824,.067,i===2?glass:glow(0xfbb272,-.88))
      n.box(a,1.999,side+s*.158,w*.13,.056,.064,belt)
    }
    for(let i=0;i<8;i++) {
      const u=x+w*.5*s
      n.box(u,1.31+.139*i,z,.19,.076,d*.71,slate)
    }
    rail(n,[x-w*.47,3.25,side],[x+w*.47,3.25,side],.91,belt,1.96)
    n.box(x,2.899,side+s*.192,1.12,.164,.25,white)
    const stack=x-bow*w*.35
    b.rod([stack,3.2,z+.56*s],[stack,5.29+s*.23,z+.56*s],.24,belt,7)
    n.rod([stack,5+s*.23,z+.56*s],[stack,5.16+s*.23,z+.56*s],.26,orange,7)
    n.rod([stack,5.43+s*.23,z+.56*s],[stack,5.55+s*.23,z+.56*s],.298,ink,7)
    n.box(stack,5.29+s*.23,z+.56*s,.116,.34,.22,belt)
  }
  light(x,2.82,z+d*.58,5.6,0xffbd74)
}

export function serviceChest({n,solid,foot},x,z,color) {
  n.box(x,.12,z,2.66,.24,1.25,ink)
  n.box(x,.759,z,2.51,1.16,1.17,color)
  n.box(x,1.36,z,2.67,.14,1.26,slate)
  solid(x,.715,z,2.56,1.43,1.2)
  foot(x,0,z,2.66,1.35)
  for(const s of sides) {
    n.box(x,.74,z+s*.594,1.37,.71,.05,belt)
    for(let j=0;j<4;j++) n.box(x,.56+j*.12,z+s*.63,1.16,.04,.045,slate)
    n.box(x+.96,.82,z+s*.62,.286,.53,.06,sand)
    bars(n,x+.96,.82,z+s*.67,.23,.12,2,ink)
  }
}
