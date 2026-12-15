import {CanvasTexture} from 'three'
import {rng} from '../../batch.js'
import {lettering,marquees} from './letters.js'

const ink='#211929',purple='#453247',brass='#ce8455',gold='#ffcb78',ivory='#fff2bb',teal='#529792',claret='#922f48'
const orders=[teal,'#a65546','#506584','#9b883f','#d7a665',purple,'#ee7647','#ceb898','#83473d',claret]

function painter(c,r) {
  function rect(x,y,w,h,paint) {
    c.fillStyle=paint
    c.fillRect(x,y,w,h)
  }
  function wash(x,y,w,h,a,b,horizontal=false) {
    const tint=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h))
    tint.addColorStop(0,a)
    tint.addColorStop(1,b)
    rect(x,y,w,h,tint)
  }
  function disk(x,y,w,h,paint,turn=0) {
    c.beginPath()
    c.ellipse(x,y,w,h,turn,0,Math.PI*2)
    c.fillStyle=paint
    c.fill()
  }
  function patch(paint,...p) {
    c.beginPath()
    c.moveTo(p[0],p[1])
    for (let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
    c.closePath()
    c.fillStyle=paint
    c.fill()
  }
  function line(paint,t,...p) {
    c.beginPath()
    c.moveTo(p[0],p[1])
    for (let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
    c.lineWidth=t
    c.strokeStyle=paint
    c.stroke()
  }
  function pool(x,y,radius,color) {
    const light=c.createRadialGradient(x,y,0,x,y,radius)
    light.addColorStop(0,color)
    light.addColorStop(1,color.slice(0,7)+'00')
    rect(x-radius,y-radius,radius*2,radius*2,light)
  }
  function pick() {return orders[Math.floor(r()*orders.length)]}
  function tag(word,x,y,w,h,color=ivory,pen=1.48) {
    lettering(c,word,x,y,w,h,color,pen)
  }
  function poster(x,y,w,h,paint) {
    rect(x-2,y-2,w+4,h+4,ink)
    rect(x,y,w,h,paint)
    rect(x+2,y+2,w-4,h-4,pick())
    disk(x+w*.6,y+h*.42,w*.245,h*.28,pick())
    patch(gold,x+2,y+h*.7,x+w*.46,y+h*.42,x+w-2,y+h*.69,x+w-2,y+h-2,x+2,y+h-2)
    rect(x+2,y+2,w*.55,2,ivory)
  }
  function pendant(x,y,d,shade=ink) {
    rect(x-.65,0,1.3,y,ink)
    patch(shade,x-d*.3,y-5,x+d*.3,y-5,x+d,y,x-d,y)
    pool(x,y+2,d*2.8,'#ff9d40aa')
    disk(x,y+.7,d,1.4,ivory)
    disk(x,y+2,d*.28,2.5,ivory)
    patch('#ffcc681d',x-d,y+2,x+d,y+2,x+2.7*d,92,x-2.7*d,92)
  }
  function person(x,y,s,side) {
    c.save()
    c.translate(x,y)
    c.scale(side*s,s)
    const coat=r()<.5?ink:'#382436'
    patch(coat,-9,58,-9,22,-12,18,-11,11,-4,7,-3,0,3,0,3,7,10,11,12,17,7,33,11,58)
    disk(0,-4,5,7.2,coat,-.17)
    disk(-1.7,-7,4.4,4.9,coat)
    if (r()<.64) disk(-6,-8,3.6,3.6,coat)
    patch(coat,2,-6,6.9,-2.5,4.4,-1.75,3,-1)
    patch(coat,6,11,11,13,16,26,27,29,28,32,13,31,6,22)
    line('#d2794e',1,-11,16,-10,11,-5,8)
    line('#e98b5c',.8,2,-10,4,-7,4.3,-5)
    c.restore()
  }
  function bottles(x,y,w,count,d) {
    for(let i=0;i<count;i++){
      const col=pick()
      const a=x+(i+.5)*w/count,u=w/count*.71,h=d*(.56+.45*r())
      rect(a-u*.17,y-h,u*.34,h*.54,col)
      rect(a-u*.5,y-h*.68,u,h*.68,col)
      rect(a-u*.5,y-h*.51,u*.62,h*.26,ivory)
      rect(a-u*.37,y-h*.7,.75,h*.61,gold)
      rect(a-u*.17,y-h,u*.48,1.26,brass)
    }
  }
  function plant(x,y,t,flowers=false) {
    c.save()
    c.translate(x,y)
    c.scale(t,t)
    const leaves=[teal,'#30565a','#264247','#80a65a','#aec080','#3d694f']
    for (let i=0;i<19;i++) {
      const a=(r()-.5)*2.5,h=(12+r()*25)
      const u=Math.sin(a)*h, v=-h*Math.cos(a)
      line('#397166',.9,0,1,u,v)
      disk(u,v,2.65+r()*2,6+r()*5,leaves[i%6],a)
      if (flowers && i%3!==1) {
        const hue=[claret,'#d95f4f',gold,'#f6a6a1',ivory][i%5]
        disk(u,v-5,6,4,hue)
        disk(u-1,v-6,4.5,4,hue)
        disk(u+.5,v-5,2.5,2,brass)
        disk(u-3,v-7,1.5,1.3,ivory)
      }
    }
    patch(ink,-11,-1,11,-1,8,16,-7,16)
    rect(-12,-2,24,3,purple)
    rect(-10,-2,9,1,brass)
    c.restore()
  }
  function shelf(y,color=purple){
    rect(3,y,122,7,color)
    rect(3,y,122,1.5,gold)
    rect(3,y+6,122,2,ink)
    rect(7,y+2,52,1,brass)
  }
  function books(x,y,length,height) {
    let u=x
    while(u<x+length-3) {
      const h=height*(.65+.32*r()),w=r()*5+2
      rect(u,y-h,w,h,pick())
      rect(u,y-h+2,w,1,ivory)
      rect(u,y-h+4,1,h*.34,gold)
      rect(u,y-3,w,1,purple)
      u+=w+.9
    }
  }

  // Sixteen distant planes beyond the goods. The lit pools and figures
  // are broken up by real mullions and independently moving reflections.
  function room(i) {
    const lobby=i===7||i===13, stage=i===6, cool=i===14||i===9||i===2
    const glow=cool?'#c0e7e4':stage?'#ff6a5a':'#ffe69f'
    const wall=cool?'#507b85':stage?'#70233e':lobby?'#a2725f':'#995139'
    wash(0,0,128,128,ink,wall)
    wash(0,20,128,57,purple,wall)
    wash(0,78,128,50,wall,ink)
    for(let x=9;x<135;x+=36) {
      rect(x,8,1.3,85,'#1f192957')
      rect(x+1.3,9,.7,86,'#ffce803c')
    }
    if (lobby) {
      for (const x of [11,47,83]) {
        wash(x,22,31,64,ink,'#8c6552')
        rect(x+1,24,29,57,brass)
        wash(x+2,25,27,56,'#4d3346','#b2714f',true)
        rect(x+15,25,1.18,56,purple)
        rect(x+5,23,19,1,ivory)
      }
      for(const x of [5,42,78,114]){
        rect(x,14,7,79,'#362737')
        rect(x,18,1.3,72,gold)
        rect(x+1.8,27,3.5,18,ivory)
        pool(x,36,18,'#ffb45e88')
      }
      wash(0,85,128,43,'#3d2b3d','#926044')
      for(let j=-5;j<=5;j++) line(ink,.75,64+j*11,84,64+j*30,128)
      rect(0,91,128,1,brass)
      rect(0,105,128,2,ink)
      if(i===13) plant(103,87,.77)
    } else if(i===0) {
      // A tile-lined bread oven, lit at the change of shift.
      for(let y=30;y<86;y+=6) {
        for(let x=y%12?-3:4;x<130;x+=14) {
          rect(x,y,13,5.35,r()>.54?'#88453c':'#6b3839')
        }
      }
      disk(60,69,35,31,brass)
      disk(60,69,32,28,ink)
      pool(58,73,44,'#ff8538ce')
      for(let x=33;x<87;x+=4) {
        disk(x,73,3+r()*3,3+r()*8,r()>.5?gold:'#d8512d',r()*.6)
      }
      rect(22,74,75,5,ink)
      rect(25,74,52,1,ivory)
      for(let j=0;j<6;j++) {
        const x=95+j*4.5
        line(brass,4,x,83,x+3,59-7*r())
      }
      person(22,52,.83,1)
      shelf(83)
      rect(0,90,128,16,purple)
    } else if(i===1) {
      // Coffee grinder, cups above the machine and a changing chalk menu.
      for (let x=12;x<115;x+=34) {
        rect(x-1,28,33,34,brass)
        rect(x,29,31,32,'#283643')
        rect(x+5,33,19,2,ivory)
        for (let y=39;y<57;y+=4) {
          rect(x+3,y,10+r()*7,.85,'#bfbdab')
          rect(x+23,y,5,.85,gold)
        }
      }
      rect(54,63,47,24,ink)
      wash(55,64,43,11,ivory,'#8b6561')
      for(let x=57;x<92;x+=7) {
        rect(x,57,6,5,ivory)
        rect(x,61,6,1,brass)
        rect(x,.5+66,3,3,x%2?claret:teal)
      }
      for(let x=63;x<103;x+=14) {
        rect(x,77,6,7,gold)
        rect(x-1,76,8,2,ivory)
      }
      rect(35,70,11,16,teal)
      patch(ink,32,58,50,58,46,69,36,69)
      person(25,52,.78,1)
      shelf(85)
      wash(0,92,128,37,'#614043',ink)
      for(let x=0;x<128;x+=8) rect(x,93,1.6,29,'#352234')
    } else if(i===2) {
      wash(0,26,128,44,'#789dad','#3b475f')
      for(let x=10;x<128;x+=16) rect(x,26,.8,49,'#93cbd1')
      for(let y=30;y<74;y+=6) rect(4,y,119,.8,'#3a5861')
      for(const x of [29,63,97]) {
        rect(x,16,1.5,31,ink)
        disk(x,41,10,10,ink)
        disk(x,41,8,8,ivory)
        line(claret,1.6,x,43,x-4,36)
        line(ink,.8,x-11,58,x,49,x+11,58)
        rect(x-11,58,22,3,teal)
      }
      person(78,62,.76,1)
      for(let j=0;j<83;j++) disk(7+r()*116,72+r()*15,4,2.2,r()<.51?'#a2cfd3':'#818da0',r()*1.3)
      shelf(84)
      wash(0,92,128,30,teal,ink)
    } else if(i===4 || i===15) {
      wash(4,24,120,74,'#2a273b','#7d4242')
      rect(9,35,110,2,brass)
      if (i===4) {
        for(let x=14;x<118;x+=9) {
          rect(x,37,1,7,brass)
          patch(pick(),x-3,42,x+5,42,x+8,53,x+5,79-r()*12,x-5,80-r()*12,x-6,50)
          rect(x-3,46,1.5,27,'#ffcf902b')
        }
      } else {
        for(let y=57;y<97;y+=22) {
          for(let x=13;x<121;x+=13) {
            const col=pick()
            const h=12+7*r()
            rect(x-2,y-h,5,h,col)
            disk(x,y-6,r()*2+4,6,col)
            rect(x-3,y-h,6,1.5,ivory)
            disk(x-2,y-9,1,2,gold)
          }
          rect(7,y,114,2,brass)
        }
      }
      person(83,63,.72,-1)
      shelf(94)
    } else if (stage) {
      for (let x=0;x<128;x+=10) wash(x,19,10,81,'#551831','#bc3836',true)
      pool(57,61,45,'#fda850b5')
      for (let j=0;j<4;j++) {
        const x=12+j*35
        person(x,54+r()*8,.72,j%2?1:-1)
        disk(x+8,78,8,10,ink)
        line(brass,1.5,x+9,77,x+23,66)
      }
      rect(0,95,128,17,ink)
      for(let x=6;x<124;x+=9) disk(x,97,1.6,1.5,ivory)
    } else if(i===8||i===11) {
      wash(5,24,118,66,'#4c2834','#a57548')
      for(let j=0;j<4;j++) {
        const x=18+j*30
        const y=43+16*r()
        if (i===8) {
          rect(x-1,26,2,42,ink)
          disk(x,y+10,6,9,'#532538')
          disk(x,y+19,8,8,'#703144')
          line(gold,1,x-2,y+18,x-2,28)
          disk(x-4,y+20,2,3,'#aa7251')
        } else {
          rect(x-12,28,23,46,'#2d2030')
          disk(x,42,8,8,'#b49c7a')
          line(ink,1.6,x-2,38,x,42,x+5,43)
          line(brass,1,x,57,x-2,68)
          disk(x-2,68,2.6,2.6,gold)
        }
      }
      shelf(75)
      person(30,60,.71,1)
      shelf(98)
    } else if (i===9) {
      for(let x=7;x<112;x+=39) poster(x,35+r()*12,31,37,pick())
      wash(0,84,128,44,brass,purple)
      person(96,54,.93,-1)
    } else if(i===14) {
      for(let x=6;x<124;x+=24) {
        wash(x,22,21,39,'#82969b','#516581')
        rect(x+10,22,1.4,40,purple)
        rect(x,39,21,1.4,purple)
      }
      for(let n=0;n<38;n++) rect(6+r()*109,60+r()*21,3+r()*8,8+r()*18,pick())
      shelf(86)
      person(35,55,.82,1)
    } else {
      rect(7,30,114,58,ink)
      for (let j=0;j<3;j++){
        const y=44+j*17
        if(i===10||i===5) books(10,y,108,14)
        else if(i===3) {
          for(let x=15;x<100;x+=31) plant(x+8,y-4,.38,true)
        } else bottles(9,y,110,16,13)
        rect(8,y,112,2.6,'#96563e')
        rect(8,y,112,.85,gold)
      }
      if(i!==10) person(52+r()*30,53,.93,-1)
      if(i%3!==2) person(16,61,.84,1)
      wash(0,85,128,24,ink,purple)
      rect(0,85,128,2.8,brass)
      rect(28,85,66,.9,gold)
    }
    if(!lobby) {
      for (let k=0;k<3;k++) pendant(16+k*47,20+r()*16,6+r()*6,i%2?ink:brass)
    } else {
      rect(0,13,128,2,glow)
      pool(74,14,55,'#ffbe676e')
    }
    for (let x=6;x<121;x+=27) disk(x,13,4,1,glow)
    for (let j=0;j<62;j++) rect(4+r()*117,10+r()*105,1+r()*8,.7,j%2?'#ffd8b749':'#281d393d')
    wash(0,0,128,17,'#241731ab','#24173100')
    wash(0,104,128,24,'#24173100','#241731ad')
  }

  function front(i) {
    if ([0,3,4,5,7,10,13,14,15,19].includes(i)) {
      wash(5,108,118,20,purple,ink)
      rect(5,108,118,2.5,brass)
    }
    if (i===0) {
      // Two tiers of fresh rolls behind a tilted counter.
      patch('#734138',7,82,117,78,123,117,3,117)
      for (let row=0;row<2;row++){
        const y=84+20*row
        for(let j=0;j<7;j++) {
          const x=12+17*j
          disk(x,y,8,6,'#a84a31',-.32)
          disk(x-1,y-2,7,4.9,row?brass:gold,-.37)
          for(let k=-3;k<4;k+=3) line(ivory,.94,x+k-2,y-4,x+k+1,y-1)
        }
        shelf(y+6)
        rect(31+row*42,y+5,15,8,ivory)
        rect(34+row*42,y+7,8,1.5,claret)
      }
      for (let x=8;x<60;x+=8) {
        const slant=(x-30)*.37
        line(brass,7,x,81,x+slant,43-r()*14)
        line(gold,3,x-1,78,x+slant-1,42)
      }
      rect(3,66,58,7,'#d39243')
      rect(3,69,58,2,purple)
    } else if(i===1 || i===20 || i===12) {
      // A couple waiting for the check. The coffee shop keeps one chair empty.
      if (i!==20) person(96,59,.99,-1)
      if (i!==1) person(24,63,.92,1)
      for (const x of [11,113]) {
        rect(x-4,78,8,41,ink)
        rect(x-2,78,2,30,'#975649')
      }
      disk(64,94,38,5,'#492a31')
      rect(58,95,11,33,'#302532')
      rect(59,96,1.7,31,brass)
      rect(25,92,78,2,brass)
      for (const x of [45,81]) {
        disk(x,91,10,1.5,ivory)
        disk(x+5,86,3.5,2.9,gold)
        rect(x-5,83,11,7,ivory)
        rect(x-5,88,9,2,'#d1977a')
      }
      if(i===12){
        rect(60,80,7,12,purple)
        rect(62,73,3,11,purple)
        rect(60,85,6,4,brass)
      }
      if(i!==1) pendant(51,32,13,claret)
    } else if(i===2) {
      for (const x of [25,60,95]) {
        line(ink,.78,x,0,x,46)
        patch(x===60?claret:teal,x-9,32,x+9,32,x+3,42,x+11,53,x+7,62,x,69,x-7,62,x-10,56,x-3,42)
        disk(x+3,60,1.7,1.7,gold)
        line(ivory,1.4,x-2,43,x-6,53,x-5,57)
      }
      patch(teal,7,78,122,78,114,111,14,111)
      for(let n=0;n<52;n++) disk(10+r()*108,80+r()*13,5,2.6,pick(),r()-.7)
      rect(7,93,116,6,purple)
      tag('FRESH',64,104,51,8,ivory)
    } else if(i===3) {
      for(let j=0;j<3;j++) plant(23+j*39,103-j*5,1.08+r()*.38,true)
      shelf(117)
    } else if(i===4) {
      for(const x of [36,89]) {
        const cloth=x===36?claret:'#4e767e'
        rect(x-2,36,4,72,brass)
        disk(x,29,6.5,9,purple)
        patch(cloth,x-6,40,x-18,46,x-22,75,x-14,75,x-11,56,x-7,69,x-16,95,x+17,95,x+9,67,x+12,52,x+18,74,x+22,74,x+19,47,x+6,39)
        patch(ivory,x-5,39,x+6,39,x,58)
        line(brass,1.7,x-9,43,x,59,x+10,42)
        rect(x-12,66,24,2,ink)
      }
      shelf(109)
      for(const x of [17,58,99]) poster(x,94,17,12,pick())
    } else if(i===5) {
      for(let j=0;j<3;j++){
        const x=7+j*39, y=j===1?57:65
        rect(x,y,33,40,pick())
        disk(x+16,y+16,15,15,ink)
        disk(x+16,y+16,5.4,5.4,j%2?gold:claret)
        disk(x+16,y+16,1.2,1.2,ivory)
        line('#94c4bf',1.2,x+5,y+13,x+11,y+8)
        rect(x+2,y+33,20,2,ivory)
      }
      shelf(97)
      books(7,119,112,17)
    } else if(i===6 || i===8) {
      // Double bass and bow.
      c.save()
      c.translate(i===6?79:55,81)
      c.rotate(i===6?.37:-.21)
      rect(-2,-61,4,68,ink)
      disk(0,-63,4,5,brass)
      line(gold,1,-1,-62,-1,20)
      disk(0,-13,14,13,brass)
      disk(0,7,18,19,'#a04332')
      disk(-2,5,14,14,brass)
      rect(-2.7,-48,5.4,51,ink)
      line(ink,1.4,-10,4,-7,-3,-8,-5)
      line(ink,1.4,7,3,9,-3,8,-6)
      line(gold,.72,0,-51,0,12)
      rect(-6,10,12,2,purple)
      patch(ink,-4,15,5,15,2,26,-1,26)
      rect(-1,24,2,12,ink)
      c.restore()
      line(gold,1.6,21,106,33,41)
      line(ink,1.2,24,111,34,39)
      if(i===6) {
        person(38,44,1.17,1)
        line(ink,2,60,38,59,120)
        disk(58,39,5,3.3,ink)
      }
    } else if(i===7) {
      for(const x of [25,64,103]){
        const y=x===64?59:76
        rect(x-15,y+24,30,111-y-24,'#533141')
        patch(ink,x-5,y-7,x+6,y-7,x+17,y+3,x+8,y+25,x-8,y+25,x-15,y+4)
        line(brass,1.3,x-10,y-3,x-6,y+7,x,y+12,x+7,y+7,x+10,y-3)
        patch(gold,x,y+10,x+3,y+14,x,y+18,x-3,y+14)
        disk(x-1,y+13,1.3,1.3,ivory)
        pool(x,y+13,8,'#fff5a885')
      }
      shelf(111)
    } else if(i===9) {
      for(const x of [34,83]) {
        line(ink,2,x,30,x-15,119)
        line(ink,2,x,30,x+14,119)
        line(brass,1,x,30,x-15,119)
        line(brass,1,x,30,x+14,119)
        poster(x-19,x<40?44:63,43,45,brass)
      }
    } else if(i===10) {
      rect(3,69,122,43,purple)
      for (let j=0;j<2;j++) {
        const y=79+28*j
        books(6,y,114,28)
        shelf(y)
      }
      poster(19,50,21,34,ivory)
      poster(39,58,20,27,ivory)
    } else if(i===11) {
      for(let j=0;j<3;j++) {
        const x=24+j*40,y=j===1?51:68
        rect(x-2,0,4,y+28,ink)
        disk(x,y,19,19,brass)
        disk(x,y,17,17,ink)
        disk(x,y,15.5,15.5,j%2?ivory:gold)
        for (let k=0;k<12;k++) disk(x+13*Math.cos(k*Math.PI/6),y+13*Math.sin(k*Math.PI/6),1,1,ink)
        line(ink,1.6,x-6+j*6,y-6,x,y,x+10,y+4-j*4)
        disk(x,y,1.6,1.6,ink)
        disk(x,y+31,5,5,gold)
      }
    } else if(i===13 || i===19) {
      person(30,56,.76,1)
      wash(4,80,120,36,'#b57647',ink,true)
      shelf(78)
      for(let j=0;j<4;j++) rect(24+j*26,88,1.5,27,brass)
      rect(79,59,2,21,brass)
      patch(gold,68,60,73,47,86,47,91,60)
      pool(80,58,21,'#ffad506a')
      rect(66,59,27,1.6,ivory)
      disk(56,76,6,3,brass)
      rect(55,71,2,4,ink)
    } else if(i===14) {
      rect(4,43,120,79,purple)
      for(let x=10;x<116;x+=9) {
        const y=46+r()*6
        rect(x,y,4,24,pick())
        rect(x-1,y,6,9,brass)
      }
      bottles(7,99,76,7,22)
      rect(84,81,33,20,claret)
      rect(84,84,33,3,gold)
      shelf(101)
    } else if(i===15) {
      for(let j=0;j<5;j++) {
        const x=17+j*23,y=83-r()*29
        const paint=[ivory,teal,claret,gold,'#c79387'][j]
        patch(paint,x-6,y,x+5,y,x+3,y+8,x+9,y+17,x+7,99,x-6,99,x-9,y+18,x-3,y+7)
        line(ink,1.3,x-7,y+16,x+7,y+16)
        line(ivory,1,x-5,y+15,x-6,y+24)
      }
      shelf(100)
    } else if(i===16) plant(61,88,1.73)
    else if(i===17) {
      for(let x=6;x<123;x+=11) wash(x,10,11,110,'#734233da','#ffd299f2',true)
      for(let x=6;x<123;x+=11) disk(x+5,117,5,3,brass)
    } else if(i===18) {
      person(62,43,1.39,1)
      plant(100,102,.71)
    } else if(i===21) {
      for(let y=3;y<82;y+=6) rect(0,y,128,4.4,'#ad886eef')
      for(const x of [18,108]) rect(x,0,1.5,82,purple)
    } else if(i===22) {
      for(let j=-16;j<=16;j++) {
        line('#282232cf',1.54,j*10,0,j*10+124,128)
        line('#282232cf',1.54,j*10,0,j*10-124,128)
      }
    } else if(i===23) {
      rect(0,0,128,128,ink)
      for(let y=0;y<128;y+=8) {
        wash(0,y,128,6,'#ad8971','#483244')
        rect(2,y+3,45,1,brass)
      }
    }
  }

  function paper(i) {
    if (i===6) return pictographs(c)
    if(i===7) {
      for(let n=0;n<10;n++) tag(String(n),12.8+(n%5)*25.6,32+64*Math.floor(n/5),17,37,ivory,1.7)
      return
    }
    const paper=i===3?claret:i===4||i===5?'#d9bf97':ink
    rect(0,0,128,128,paper)
    for(let j=0;j<120;j++) rect(r()*127,r()*127,r()*10,.7,'#ffbe8b22')
    if (i===0) {
      disk(63,56,36,36,claret)
      for (let j=0;j<6;j++) rect(28,53+j*4,72,1.5,ink)
      person(56,40,.97,1)
      tag('LATE SET',61,19,96,12)
      tag('FRI   SAT',64,96,68,12,gold)
    } else if(i===3) {
      tag('OPEN',64,47,86,26)
      tag('TILL LATE',64,83,80,9,gold)
    } else if(i===5) {
      tag('SALE',64,46,94,26,claret,2)
      tag('LAST DAY',64,78,78,11,ink)
    } else if(i===4) {
      rect(6,13,114,21,ink)
      tag('NOTICE',64,24,74,11,ivory)
      tag('DELIVERIES',64,56,101,12,ink)
      tag('8 TO 4',64,86,80,18,claret)
    } else {
      tag(i===1?'HOURS':'TODAY',64,24,82,17,gold)
      for (let y=47;y<100;y+=11) {
        rect(21,y,35+r()*26,1.6,ivory)
        rect(87,y,20,2,ivory)
      }
    }
    rect(12,109,104,2,i===4||i===5?ink:gold)
    rect(19,114,90,1,i===4||i===5?ink:gold)
  }
  return {room,front,paper}
}

// Painted enamel emblems on the little octagonal projecting signs.
function pictographs(c) {
  const marks=[
    'M4 19Q4 8 16 8T28 19L25 22H7ZM9 11L13 15M14 9L18 14M20 9L23 13M6 25H26',
    'M5 13H22V17Q22 23 14 23T5 17ZM22 14Q29 12 28 17T21 20M6 26H24M12 10Q9 7 12 5M17 10Q20 8 17 5',
    'M5 16Q13 5 22 15L27 11V22L22 18Q12 27 5 16ZM10 15L11 15M14 12Q17 16 14 21M7 25Q10 23 14 25T23 25',
    'M13 12C9 1 23 3 19 12C31 6 30 21 19 17C25 24 9 25 13 17C2 22 1 7 13 12ZM16 22V28L23 24',
    'M8 7L24 24M24 7L8 24M6 6A4 4 0 1 0 12 12A4 4 0 1 0 6 6M26 6A4 4 0 1 1 20 12A4 4 0 1 1 26 6',
    'M5 16A11 11 0 1 1 27 16A11 11 0 1 1 5 16M12 16A4 4 0 1 1 20 16A4 4 0 1 1 12 16M9 14L13 9M19 23L23 18',
    'M12 21V10L25 6V18M12 14L25 10M12 21Q11 17 6 21T9 26Q12 25 12 21ZM25 18Q24 15 20 18T21 23Q25 23 25 18Z',
    'M5 12L10 6H22L27 12L16 26ZM5 12H27M16 26L12 12L16 6L20 12L16 26',
    'M5 21Q7 12 15 13Q20 11 19 17Q18 26 11 27Q5 28 5 21ZM14 18L26 6M21 6L26 11M7 20L12 25',
    'M5 6H27V23H5ZM6 20L13 13L21 22M17 17L21 14L27 20M15 23V27M11 27H20M19 10H21',
    'M5 8Q13 7 16 10Q23 7 27 8V23Q20 21 16 25Q10 22 5 23ZM16 10V25M8 12H12M8 16H12M20 13L24 12',
    'M6 16A10 10 0 1 1 26 16A10 10 0 1 1 6 16M16 10V16L22 18M12 4H20M12 28H20',
    'M4 20Q4 9 16 9T28 20ZM5 24H27M15 6H17M10 17Q10 14 14 13',
    'M7 6H14M18 6H25M11 7V25M21 7V25M11 16H21M7 26H14M18 26H25',
    'M7 5Q3 15 12 14L22 26L26 22L15 12Q17 4 9 5L12 9L9 11L7 5ZM7 25L12 19M18 11L25 5',
    'M12 6H20L18 10Q17 13 23 17Q26 20 21 26H11Q6 21 9 17Q15 13 14 10ZM10 18H22M13 22H19'
  ]
  c.lineCap=c.lineJoin='round'
  c.strokeStyle='#fff'
  c.lineWidth=1.84
  for(let i=0;i<marks.length;i++) {
    c.save()
    c.translate(32*(i%4),32*Math.floor(i/4))
    c.stroke(new Path2D(marks[i]))
    c.restore()
  }
}

// One RGBA sheet, six MiB including all smaller mip levels.
export function plate(ctx) {
  const sheet=document.createElement('canvas')
  sheet.width=1024
  sheet.height=1152
  const c=sheet.getContext('2d',{willReadFrequently:true})
  for(let i=0;i<48;i++) {
    c.save()
    c.translate(128*(i%8),128*Math.floor(i/8))
    c.beginPath()
    c.rect(0,0,128,128)
    c.clip()
    const paint=painter(c,rng(91711+i*51679))
    if (i<16) paint.room(i)
    else if (i<40) paint.front(i-16)
    else paint.paper(i-40)
    c.restore()
  }
  marquees(c)
  const texture=new CanvasTexture(sheet)
  texture.name='Shop windows and gold lettering'
  texture.anisotropy=ctx.low?2:4
  return texture
}
