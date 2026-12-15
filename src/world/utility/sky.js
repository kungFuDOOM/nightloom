import { ink, iron, ox, rim, rubber, steel, tin, zinc } from './sheet.js'

const glass = (color, glow = 0)=>({color,glow,kind:'glass'})
const panes = [glass(0x755b72), glass(0x665872), glass(0x5b6778), glass(0x776578), glass(0x586378)]

// Low hipped lanterns. Keep the ridge narrow so it lights up like a pencil line.
export function skylight(ctx,labels,b,x,y,z,w,d,h,bays,lit,yaw=0) {
  b.push(x,y,z,yaw)
  labels.push(x,y,z,yaw)
  const u=w*.48, v=d*.47, e=h*.375, run=u-v
  b.box(0,.033,0,w+.05,.075,d+.05,rubber)
  b.box(0,e*.52,0,w*.975,e*.93,d*.97,lit?ox:iron(0x465364))
  b.box(0,e-.049,0,w*.98,.041,d*.98,ink)
  b.box(0,e-.019,0,w,.048,d,steel)
  b.box(0,e+.008,0,w+.011,.017,d+.011,tin)

  for (const k of [-1,1]) {
    b.push(0,0,0,k>0?0:Math.PI)
    labels.push(0,0,0,k>0?0:Math.PI)
    labels.flat('scrape',w*.175,e*.44,d*.485+.004,w*.35,.114)
    labels.flat('nick',-w*.32,e*.39,d*.485+.004,w*.31,.066)
    b.box(w*.481,e*.458,0,.062,e*.449,d*.987,steel)
    const point = (a,t,dy=0) => [run*a,e+(h-e)*t+dy,v*(1-t)]
    const hip = [u,e,v], top = [run,h,0]
    for (let i=0;i<bays;i++) {
      const a=i*2/bays-1, c=a+2/bays
      const warm = lit && i===(k>0?bays-2:1)
      const mat = warm ? glass(k>0?0xffb074:0xd58b75,k>0?-.84:-.6) : panes[(i+(k+1)*2)%panes.length]
      b.quad(point(a,0),point(c,0),point(c,1),point(a,1),mat)
      const overlay = (key,dy)=>labels.face(key,point(a,0,dy),point(c,0,dy),point(c,1,dy),point(a,1,dy))
      overlay('wire',.007)
      if (!warm && i===(k<0?1:0)) overlay('window',.014)
      if (!warm && i===bays-1) {
        b.tri(point(a,.217,.005),point(a+.239,.72,.005),point(a,.44,.005),glass(0x868896))
        b.tri(point(a,.487,.005),point(a+.19,.74,.005),point(a+.015,.561,.005),glass(0x9599a8))
      }
      if (warm) {
        b.quad(point(a,.011,.004),point(c,.011,.004),point(c,.345,.004),point(a,.16,.004),glass(0xb0715d,-.56))
      }
      // Glazing shadows tucked under the lead.
      b.quad(point(a,0,.003),point(c,0,.003),point(c,.069,.003),point(a,.048,.003),iron(0x484054))
      b.tri(point(a,.036,.004),point(a+.065,.036,.004),point(a,.842,.004),steel)
    }
    for (let i=0;i<=bays;i++) {
      const p = i*2/bays-1
      b.beam(point(p,0),point(p,1),.066,.063,steel)
      b.beam(point(p,0,.034),point(p,1,.034),.032,.022,tin)
      b.box(run*p,e+.011,v,.052,.069,.113,zinc(0x768093))
      b.rod(point(p,.034,.041),point(p,.034,.062),.012,ox,6)
      b.box(run*p,e*.45,d*.486,.025,e*.447,.024,steel)
      b.box(run*p,e*.515,d*.496,.031,.029,.016,tin)
    }
    b.tri(point(1,0),hip,top,panes[1])
    b.tri([-u,e,v],point(-1,0),point(-1,1),panes[3])
    b.tri(hip,[u,e,-v],top,panes[2])
    for (const sign of [-1,1]) {
      b.beam([u,e,sign*v],top,.076,.068,steel)
      b.beam([u,e+.033,sign*v],[run,h+.033,0],.035,.029,tin)
    }
    b.beam([u,e,0],top,.063,.067,steel)
    labels.pop()
    b.pop()
  }
  b.box(0,h,0,run*2+.086,.076,.105,steel)
  b.box(0,h+.037,0,run*2+.071,.012,.085,rim)
  labels.pop()
  b.pop()
  ctx.contact(x,y,z,w*.75,d*.85,.71,yaw)
  // The feet touch a collider when their centre is still .35 m away. Inset
  // each step to keep that first contact on the hip, including along its ends.
  const levels=[e+.019,(e+h-.256)*.5,h-.275,h-.065]
  for (let i=0;i<levels.length;i++) {
    const height=levels[i]
    const mid=(height+(levels[i-1]??height))*.5
    const reach=i===0 ? v : Math.max(.011,v*(h-mid)/(h-e)-.35)
    ctx.solid(x,y+height/2,z,2*(run+reach),height,2*reach,{yaw,tag:'skylight',grip:false})
  }
}
