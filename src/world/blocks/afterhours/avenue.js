const red=0xff0534, pink=0xff1071, gold=0xff9d31, ivory=0xffd77d
const ice=0x1ceefa, blue=0x167fff, lilac=0xad51ff, plum=0xf11b99
const street=-14.85

// Individual low-voltage bulbs wrapped around the iron rails. Leave the
// odd socket dark. Even seen edge on they follow the original handrail.
function balcony(plate,x,y,width,depth,tint) {
  const sockets=Math.floor(width/.39)
  for(let i=0;i<sockets;i++) {
    const u=x+width*((i+.5)/sockets-.5)
    const size=.27+.018*Math.sin(i*14.3+x)
    const dead=i===5&&x>0
    plate(u,y,size,size,depth,'bulb',dead?0x29233d:i%3?tint:0xffd2c8,dead?.94:2.03,.98)
  }
}

export function clipper(ctx,wall) {
  const pitch=31/7,step=(72.7-street)/21
  const level=i=>street+i*step
  const rim=level(9)
  // The two gaps immediately below C and E take the metal cornices.
  const height=step*4/5*498/57
  const crown=level(8)+.09+height*91.5/498
  const foot=crown-height
  // Lighting fitted between two existing corner piers. The painted drape
  // breaks over the real metal ribs. A string of buttons follows the hem.
  {
    const {plate,rail,upright,radiance,end}=wall(106.5,67.9)
    const low=level(4)+.37,high=rim-.13
    const half=pitch*2.5-.22
    radiance(0,11,30,36,.025,pink,.63)
    plate(0,(low+high)/2,half*2,high-low,.073,'leap',0xffffff,1.24,.986,3,[0,0,.923,1])
    for(const sign of [-1,1]) {
      const x=sign*half
      upright(x,low,high,.121,red,1.74,.128)
      upright(x+sign*.16,low,high,.133,gold,1.78,.094,2)
    }
    for(const y of [low-.02,high+.03])rail(-half,half,y,.155,red,1.83,.23)
    const seat=pitch*3
    plate(seat,(crown+foot)/2,pitch-.86,height,.141,'blade',0xfff6cf,1.69,1,2)
    for(const x of [seat-pitch*.389,seat+pitch*.389])upright(x,foot,crown,.154,red,1.93,.132)
    for(let i=-2;i<=2;i++) {
      for(const side of [-1,1])
        plate(i*pitch+side*pitch*.25,low-.37,pitch*.49,.71,.32,'lamps',0xffffff,1.78,.92,2)
    }
    for(const y of [level(2)-.09,level(2)+.17,level(2)+.5])rail(-15.21,15.21,y,.19,y>level(2)+.2?gold:red,1.92,.119)
    for(const i of [1,2,3,4,5,6]) {
      const x=(i-3.5)*pitch
      upright(x,level(2)+.6,level(4)-.47,.155,pink,1.45,.125)
    }
    rail(-15.4,15.4,-14.71,.323,red,1.93,.22)
    end()
  }
  {
    const {plate,rail,upright,radiance,end}=wall(122,56.45,1)
    const half=11.45,w=2*half/5
    radiance(-8,7,19,45,.022,red,.56)
    plate(-2*w,(foot+crown)/2,w-.99,height,.143,'blade',0xffeddd,1.7,1,2)
    for(const x of [-half+.49,-half+4.04])upright(x,foot,crown,.15,red,1.97,.158)
    // The ballroom looks out over the Lark. Closed blinds, lit rehearsal
    // rooms and alternating frames of the house lights.
    for(let i=1;i<=10;i++)for(let j=1;j<5;j++) {
      const x=(j-2)*w,y=level(i)+step*.579
      const fade=[.76,.35,.74,.69,.21,.65,.12,.36,.09,.16][i-1]
      plate(x,y,w*.766,step*.687,.027,'emitter',i<4?gold:(j+i)%3?pink:red,1.41,fade*.64,1)
      if(i===1 || i===3 || i===5)radiance(x,y,w*1.34,step,.033,j===3?gold:red,fade*.53)
    }
    plate(1.87,level(3)+.29,16.83,1.68,.174,'dance',0xfff5ef,1.6)
    for(const y of [level(2)-.09,level(2)+.17,level(2)+.5])rail(-half,half,y,.212,y>level(2)+.2?gold:red,1.86,.119)
    for(const y of [level(4)+.115,level(8)+.115])rail(-half,half,y,.305,pink,1.65,.154)
    for(let j=0;j<5;j++) {
      const x=(j-2)*w
      for(const side of [-1,1])
        plate(x+side*w*.25,-14.98,w*.49,.84,.321,'lamps',0xffffff,1.83,1,2)
    }
    for(const y of [-14.72,-14.47])rail(-half,half,y,.332,red,1.92,.149)
    end()
  }
  for(const p of [[119,16,69,22,pink,1.2],[106,7,69,22,red,1.15],[123,1,58,23,red,1.26],[123,-12,52,16,gold,1.04]])ctx.glow?.(...p)
}

export function apartments(ctx,wall) {
  // The brass nameplate fits into a spandrel above the bagel shop.
  const floor=(53.64-street)/18
  {
    const {plate,rail,upright,radiance,end}=wall(112.6,99)
    rail(-9.2,9.2,-14.66,.33,red,1.91,.162)
    rail(-9.2,9.2,-14.43,.27,gold,1.74,.085)
    const sill=street+5*floor
    plate(0,sill+.32,10.69,.95,.205,'hotel',0xffddae,1.63)
    for(const i of [-1,1]) {
      radiance(i*5.64,sill+2.4,6,12,.049,pink,.46)
      upright(i*5.64,sill-1.44,sill+3.3,.156,red,1.95,.141)
      upright(i*5.47,sill-.82,sill+2.41,.158,gold,1.67,.103)
      upright(i*5.81,sill-.82,sill+2.41,.158,gold,1.67,.103)
      for(let j=0;j<3;j++) {
        const half=.53-j*.14
        rail(i*5.64-half,i*5.64+half,sill+3.4+j*.19,.147,j%2?red:gold,1.65,.082)
      }
      for(let j=1;j<=3;j++) {
        const y=sill+2.26+floor*j
        radiance(i*9.05,y,1.7,5,.286,pink,.38)
        upright(i*9.05,y-.7,y+.8,.286,gold,1.49,.083)
      }
    }
    for(const [i,j,k] of [[2,1,'green'],[6,0,'lamplit'],[9,2,'mobiles']]) {
      const x=j*3.76,y=street+floor*(i+.582)
      // Only one sash has been left open, with a shade to the other side.
      const side=i===6?1:-1
      plate(x+side*.753,y,1.48,2.8,.052,k,i===9?0xf195be:0xffe29f,1.19,.93,0,[1,0,0,1])
      plate(x-side*.753,y,1.48,2.8,.052,'emitter',i===9?plum:gold,1,.29)
      upright(x,street+floor*(i+.21),street+floor*(i+.962),.053,0x1b1c31,1,.112,0)
    }
    end()
  }
  {
    const {plate,rail,radiance,end}=wall(122,87.5,1)
    for(const [i,j] of [[2,0],[3,-2],[3,-1],[6,-3],[6,2],[7,2],[8,3]]) {
      const x=j*23/7,y=street+floor*(i+.582)
      radiance(x,y,3.86,3.48,.049,j>0?pink:gold,.4)
      plate(x,y,2.63,2.76,.052,'emitter',j>=1?pink:gold,1.26,.21)
    }
    for(let i=1;i<17;i+=4) {
      const y=street+i*floor+.376
      const seed=(1+13)*77413+(1+7)*49157+4*5431+29
      const x=((i+seed)%3?1:-1)*2.5*23/7
      if(i!==9) {
        balcony(plate,x,y+1.03,5.91,1.227,i===5?0xff8f4f:ivory)
        radiance(x,y+1.2,8.8,4.8,.142,i%3?gold:pink,.36)
      }
    }
    for(const y of [-14.66,-14.43])rail(-11.5,11.5,y,.33,y< -14.5?red:gold,1.94,.133)
    end()
  }
  ctx.glow?.(117,-12,100,17,red,.94)
  ctx.glow?.(117,5,99,16,gold,.84)
  ctx.glow?.(122,18,81,13,pink,.64)
}

export function lark(ctx,wall) {
  // Over the rear stalls the theater's bird appears again, bay by bay.
  {
    const {plate,rail,upright,radiance,end}=wall(149.8,78.2,-1)
    radiance(0,18,8.98,31,.091,blue,.48)
    for(let i=0;i<3;i++) {
      const x=(i-1)*8.2/3,y=19.46+2.67*i
      plate(x,y,2.16,8.4,.122,'swallow',i===1?0xb78dff:0x81ffff,1.79,.93,1)
    }
    for(const x of [-4.1,4.1])upright(x,6.9,32.3,.327,ice,1.69,.12)
    rail(-4.1,4.1,6.97,.19,plum,1.8,.19)
    end()
  }
  {
    const {plate,rail,upright,radiance,end}=wall(148,78,-1)
    const band=(6.4+14.88)/6
    for(const x of [-4.1,-1.367,1.367,4.1]) {
      upright(x+.2,-14.92,5.9,.258,x>0?lilac:ice,1.72,.125)
    }
    for(let i=0;i<6;i++)for(const j of [-1,0,1]) {
      const u=.2+j*8.2/3,y=-14.4+band*(i+.32)
      plate(u-.04,y-.17,1.13,band*.49,.086,'emitter',j===0?blue:i%3?lilac:plum,1.25,i%4?.38:.21,1)
    }
    radiance(0,-10.13,10.8,12,.097,lilac,.52)
    for(const y of [-15.2,-16.21])rail(-3.93,3.93,y,1.536,pink,2.38,.093)
    for(const y of [6.19,6.4])rail(-5.6,5.6,y,.303,ice,1.83,.118)
    end()
  }
  // The nearer corner apartments. Both layers follow the setback between
  // the last brick of the podium and the wood window sashes.
  {
    const {rail,plate,radiance,end}=wall(155.45,98.4)
    const step=(32+.4-.52)/9
    for(const i of [1,4,6]) {
      const y=-.4+i*step+.67
      radiance(-4.5,y,4.6,7.7,.03,blue,.37)
      plate(-5.126,y+.335*step,1.04,.59*step,.089,'emitter',i===1?plum:ice,1.23,.31)
    }
    for(const [i,j,key] of [[0,1,'green'],[2,-2,'lamplit'],[4,-1,'mobiles'],[6,0,'green']])
      plate(j*2.54-.042,-.4+step*(i+.335)+.67,1.096,.603*step,.094,key,0xffffff,1.1,.88)
    rail(-6.85,6.85,-.16,.29,lilac,1.63,.139)
    end()
  }
  {
    const {plate,radiance,end}=wall(148.6,91.55,-1)
    const step=(32+.4-.52)/9
    for(const [i,j,key] of [[1,-2,'green'],[2,0,'mobiles'],[3,-1,'lamplit'],[5,-1,'green'],[7,1,'lamplit']]) {
      const x=j*2.54,y=-.4+step*(i+.335)+.67
      radiance(x,y,3.5,4.7,.026,key==='mobiles'?lilac:gold,.29)
      plate(x-.042,y,1.096,.603*step,.093,key,i>4?0xe6c5fe:0xffffff,1.1,.88,0,i>4?[1,0,0,1]:null)
    }
    for(const i of [1,3,6]) {
      const span=i===3?3:2,x=(i%2?1:-1)*2.54*(5-span)/2
      balcony(plate,x,-.4+step*i+1.14,span*2.54-1.44,1.671,i===1?pink:ivory)
    }
    end()
  }
  ctx.glow?.(147,-11,75,21,plum,1.25)
  ctx.glow?.(147,2,81,18,blue,1.02)
  ctx.glow?.(148,20,78,21,ice,1.16)
  ctx.glow?.(150,6,98,16,lilac,.84)
  records(ctx,wall)
}

// A listening room in the back of the record shop. A silver needle over
// the first bay and a band of illuminated meter bars turn the corner.
function records(ctx,wall) {
  const step=(14.88-.4)/4
  const level=i=>-14.81+i*step
  {
    const {plate,rail,radiance,upright,end}=wall(155.45,99)
    for(let i=0;i<4;i++) {
      const y=level(i)+.41+step*.32
      for(let j=-2;j<=2;j++) {
        if((i*2+j+8)%4===0)continue
        plate(j*2.54-.043,y,1.12,step*.539,.081,'emitter',i===1||j===-1?ice:j%2?blue:plum,1.35,i===3?.22:.42,1)
      }
    }
    for(const x of [-6.35,6.35]){
      upright(x,level(0),level(3)+.1,.254,blue,1.74,.13)
      upright(x+.19,level(0),level(2)+.2,.199,lilac,1.68,.093)
    }
    radiance(-5.08,-12.52,4.7,7.4,.188,plum,.51)
    plate(-5.08,-12.72,4.1,4.1,.269,'vinyl',0xffffff,1.67,.995,5)
    for(let i=0;i<34;i++) {
      const x=-2.8+i*.269
      plate(x,level(1)-.27,.172,.88,.251,'emitter',i%9<5?ice:lilac,1.72,.93,6)
    }
    for(const i of [0,2,4]) {
      const tone=i===2?plum:ice
      rail(-7.32,7.35,level(i)+.113,.271,tone,1.77,.128)
      if(i===0||i===4)rail(-7.32,7.35,level(i)+.31,.271,blue,1.87,.089)
    }
    // Cloth return and hem of the striped awning.
    rail(-3.5,7.17,-16.21,1.253,pink,1.72,.091)
    end()
  }
  {
    const {plate,rail,radiance,end}=wall(148,91.55,-1)
    for(const i of [0,2,4])rail(-4.88,7.37,level(i)+.113,.268,i===2?plum:ice,1.69,.119)
    for(let k=0;k<3;k++) {
      const x=2.54*k,y=level(1)+1.58
      radiance(x,y,4.23,6.7,.038,blue,.32)
      plate(x-.043,y,1.11,step*.553,.093,'emitter',k===1?lilac:ice,1.28,.36)
    }
    end()
  }
  ctx.glow?.(149,-10.9,100,21,blue,1.28)
  ctx.glow?.(157,-13.8,101,15,plum,1.11)
}

export function exchange(ctx,wall) {
  const w=24.282875,d=21.636601,s=83.95/23,pitch=w/8
  const level=i=>street+i*s
  const low=level(10)+.31,high=level(16)-.1
  {
    const {plate,rail,radiance,upright,end}=wall(148,25)
    radiance(w*.46,32,w,36,.029,blue,.57)
    plate(w*.5,(low+high)/2,w-.97,high-low,.058,'tide',0xffffff,1.29,.98,4)
    const edge=level(6)
    for(let j=0;j<=8;j++){
      const x=j*pitch
      const y=low-1.6-.38*Math.abs(j-4)
      if(j===0||j===8) {
        upright(j?w-.251:.25,edge,high+3.6,.269,blue,1.94,.199)
      } else {
        upright(x,y-1.94,y,.135,ice,1.67,.095)
        upright(x,high+.74,high+1.72+(4-Math.abs(j-4))*.98,.132,ice,1.55,.122)
      }
    }
    for(const h of [low-.34,low-.14,high+.19])rail(.25,w-.25,h,.187,ice,1.89,.123)
    for(const h of [level(1),level(2)])rail(.25,w-.25,h,.16,blue,1.84,.135)
    end()
  }
  {
    const {plate,rail,radiance,upright,end}=wall(148,25,-1)
    const stride=d/7
    for(const i of [4,6,10,11,13,14,15,18]){
      const levelY=level(i)
      for(let j=0;j<7;j++) {
        const a=(j+5*i)%7
        if(a<2)continue
        const x=-(j+.5)*stride,y=levelY+s*.565
        plate(x,y,stride*.717,s*.633,.043,'emitter',a===2?lilac:(a+i)%2?ice:blue,1.35,a%3?.436:.21,1)
      }
    }
    for(let j=0;j<7;j++) {
      const x=-(j+.5)*stride
      for(const i of [2,7,15]) {
        const y=level(i)-.48+i*.022
        rail(x-stride*.44,x+stride*.44,y,.139,blue,1.81,.118)
      }
    }
    for(let i=0;i<3;i++) {
      const x=i?-stride*i:-.25,depth=i?.137:.269
      upright(x,level(6+i*2),high+3.6-1.2*i,depth,i?ice:blue,1.92,i?.109:.183)
    }
    radiance(-stride,36,9.6,25,.13,blue,.32)
    rail(-d+.25,-.25,-14.66,.323,ice,1.74,.153)
    end()
  }
  for(const p of [[158,33,26,22,blue,1.27],[149,21,25,23,ice,1.13],[147,44,14,19,lilac,.98],[147,-10,15,16,blue,.85]])ctx.glow?.(...p)
}

export function waterfront(ctx,wall) {
  // Along the old machine-shop stairs, an amber tube follows the risers
  // between two deep red stanchions. The adjacent shift is still at work.
  {
    const {rail,upright,plate,radiance,end}=wall(122,10.5,1)
    const pitch=28.22/7
    for(const i of [1,2,3,6,8,9,10,15,16]) {
      const y=street+4.2*i
      for(const col of [1,2,4,5]) {
        if((col+i)%4===0 || (i>=14 && col<2))continue
        const x=pitch*(col-3)
        plate(x,y+2.23,pitch-.68,2.87,.115,'emitter',col%2?pink:gold,1.34,i===10||i===8?.47:.24,1)
      }
      if(i%3===0)radiance(0,y+3.11,7.6,10.41,.139,red,.38)
    }
    for(const k of [-1,1]) {
      const x=k*pitch/2
      upright(x,street+.32,60.14,.46,red,1.91,.16)
    }
    for(let i=0;i<18;i++) {
      const y=street+4.2*i
      rail(-pitch*.44,pitch*.44,y+2.08,.157,i%3?gold:red,1.84,.104)
    }
    for(const i of [1,5,9,13]) {
      const y=street+i*4.2+.59
      rail(-14.5,14.5,y,.329,i<6?red:gold,1.65,.103)
    }
    end()
  }
  {
    const {plate,rail,end}=wall(116,25)
    for(let i=1;i<14;i++) {
      if(i===2||i===4||i===7||i===11)continue
      const y=street+i*4.2
      for(let j=-1;j<=1;j++) {
        if((i+j)%3===0)continue
        plate(j*3.74,y+2.23,3.08,2.87,.115,'emitter',j%2?pink:gold,1.19,i>7?.52:.27,1)
      }
    }
    for(const i of [1,5,9,13])rail(-6,6,street+i*4.2+.59,.329,i<6?red:gold,1.65,.108)
    end()
  }
  for(const p of [[122,39,15,18,pink,1.17],[122,24,17,22,red,1.08],[122,9,12,20,red,.89],[122,-7,12,14,gold,.72]])ctx.glow?.(...p)
  docks(ctx,wall)
}

function docks(ctx,wall) {
  // The last night shift in the garment works. Warm upstairs rooms and
  // a pair of cold inspection tables facing the service lane.
  for(const west of [true,false]) {
    const z=west?-18.1:-18.28217
    const {plate,rail,radiance,end}=wall(west?122:148,z,west?1:-1)
    const base=west?-14.1836:-14.2068
    const floor=west?3.81833:3.69273,pitch=west?4.124:4.051
    for(let i=0;i<5;i++) {
      const row=(west?[2,5,7,8,10]:[1,3,5,6,9])[i]
      const y=base+(row+.317)*floor
      for(let j=-2;j<=2;j++) {
        if((i+j+4)%4===0 || (row===5 && j>0))continue
        const x=j*pitch
        const tint=west?(i%2?pink:gold):(i%3?ice:blue)
        plate(x-.056,y,.563*pitch,.539*floor,.065,'emitter',tint,1.18,i===0?.17:.29)
        if(j===0 && (row===8||row===6))radiance(x,y,18,12,.079,tint,.25)
      }
    }
    rail(-10.15,10.15,-14.91,.253,west?gold:blue,1.63,.107)
    ctx.glow?.(west?123:147,west?17:10,z,18,west?pink:ice,.82)
    end()
  }

  // An old painted shirt facing the crossing. Two warm floods at the
  // bottom, cooler at the shoulders where the sign meets the river sky.
  {
    const {rail,radiance,end}=wall(111.65,-55)
    for(const x of [-6.29,6.29]) {
      radiance(x,-9.73,7.8,9,.076,gold,.34)
      rail(x-1.84,x+1.84,-10.98,.084,gold,1.72,.129)
    }
    rail(-8.28,8.28,-10.48,.068,red,1.46,.116)
    for(const x of [-5.14,5.14])radiance(x,21.3,9,8,.082,ice,.33)
    ctx.glow?.(112,16,-54,19,ice,.9)
    ctx.glow?.(115,-7,-53,17,gold,.91)
    end()
  }

  // On the Telegraph the red signal climbs from pier to pier. This is
  // the last animated lamp before the line opens out over the water.
  {
    const w=17.1162,step=53.35/14,pitch=w/5
    const {rail,plate,radiance,upright,end}=wall(148,-55)
    for(const row of [1,3,5,8,9,12]){
      for(let j=0;j<5;j++) {
        if((j+row)%3===0)continue
        const x=(j+.5)*pitch,y=street+(row+.59)*step
        plate(x,y,pitch*.8,step*.73,.031,'emitter',j===3?plum:j%2?ice:blue,1.31,.31,1)
      }
    }
    for(const i of [0,1,2,3,4,5]) {
      const x=i===0?.247:i===5?w-.247:i*pitch
      const y=36.5-Math.abs(2.5-i)*2.41
      upright(x,y-6.94,y,.284,i%2?lilac:ice,1.69,.123)
      radiance(x,y,3.78,9.53,.249,blue,.44)
    }
    for(const y of [8.42,8.72,37.94])rail(.45,w-.45,y,.254,y>20?pink:blue,1.64,.154)
    end()
  }
  {
    const {upright,rail,end}=wall(148,-65.258,-1)
    for(const x of [-6.839,6.839])upright(x,-6,35.55,.343,blue,1.72,.123)
    for(const y of [8.42,8.72,37.94])rail(-9.94,9.94,y,.254,y>20?pink:blue,1.66,.146)
    ctx.glow?.(151,30,-55,22,blue,1.12)
    ctx.glow?.(147,7,-59,16,lilac,.92)
    end()
  }
}
