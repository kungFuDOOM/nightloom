import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { flat,pane } from './kit.js'
import { piers } from './layout.js'

// One little sheet of handbills, freight stamps and enamel signs for the
// entire waterfront. The last bank holds pairs of square number plates.
const ox='#ba3b37', lemon='#ffcf79', paper='#ffe4bd', ink='#232439'
const tide='#216772', lilac='#aca1c1', powder='#8dd6d3'
const colors=[ox,tide,'#a56146','#7b4465',ink]
const WX=128, HY=48

export function wharfMaterial(ctx){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=384
  const g=canvas.getContext('2d',{willReadFrequently:true}), r=rng(418123)
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function path(points,c,w=0){
    g.beginPath()
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else {g.fillStyle=c;g.fill()}
  }
  function circle(x,y,R,c){
    g.fillStyle=c
    g.beginPath()
    g.arc(x,y,R,0,Math.PI*2)
    g.fill()
  }
  function text(label,x,base,width,size,c,font='900 40px sans-serif',lean=0){
    g.save()
    g.font=font
    g.fillStyle=c
    g.translate(x,base)
    const m=g.measureText(label)
    const h=size/(m.actualBoundingBoxAscent||30)
    g.transform(width/m.width,0,-lean*h,h,0,0)
    g.fillText(label,0,0)
    g.restore()
  }
  const serif='bold 40px Georgia,serif', mono='bold 40px monospace'
  function waves(x,y,a,b,n,c,w=1){
    g.lineWidth=w;g.strokeStyle=c;g.beginPath()
    g.moveTo(x,y)
    for(let i=0;i<n;i++){
      g.quadraticCurveTo(x+a*.5,y+b,x+a,y)
      x+=a
    }
    g.stroke()
  }
  function fish(x,y,s,c){
    g.save()
    g.translate(x,y);g.scale(s,s)
    path([0,1,11,-6,23,-4,29,-2,37,-7,35,0,37,6,29,2,18,6,7,5],c)
    path([9,-3,11,0,9,4],ink,1)
    path([16,-4,22,-9,24,-4],c)
    circle(5,0,1.32,ink)
    g.restore()
  }
  function label(id){
    if(id===0){
      fill(0,0,128,48,paper)
      circle(23,22,16,ox)
      path([2,15,17,18,24,24,32,16,50,9,32,24,25,32,15,21],paper)
      waves(4,35,9,5,4,tide,2)
      text('TERN',48,28,73,23,tide,serif,.1)
      text('M A R I N E',49,41,70,8,ox)
    }else if(id===1){
      fill(0,0,128,48,tide)
      for(let j=0;j<4;j++)waves(6,9+j*7,10,9,3,j===3?lemon:paper,2)
      text('SOUND',44,26,76,20,paper,mono)
      text('C A R G O',45,40,74,8,lemon)
    }else if(id===2){
      fill(0,0,128,48,paper)
      text('HX  3048  5260  4',5,13,117,9,ink,mono)
      text('MAX GROSS       30,480  KG',6,25,114,6,ink,mono)
      text('TARE             2,180  KG',6,33,114,6,ink,mono)
      for(let i=0;i<36;i++)fill(6+i*3.2,36,r()*2+.5,7,ink)
    }else if(id===3||id===4){
      fill(0,0,128,48,ink)
      fill(0,0,4,48,lemon)
      text('H O I S T',10,16,50,7,lemon)
      text('EAST',10,37,51,17,paper)
      text(id===3?'05':'06',68,39,52,31,paper,mono)
    }else if(id===5){
      fill(0,0,128,48,ink)
      for(let i=-2;i<8;i++)path([i*20,0,i*20+9,0,i*20+29,48,i*20+20,48],lemon)
    }else if(id===6){
      fill(0,0,128,48,tide)
      text('NETS',9,35,67,25,paper,serif)
      fish(82,16,.91,powder);fish(78,31,.86,lemon)
    }else if(id===7){
      fill(0,0,128,48,ox)
      fish(4,23,.95,paper)
      text('DAWN',47,25,73,18,paper,serif,.14)
      text('F I S H   C O.',49,39,69,8,lemon)
    }else if(id===8){
      fill(0,0,128,48,tide)
      waves(3,34,11,8,11,powder,2)
      text('THE FISH HALL',5,30,118,22,paper,serif)
    }else if(id===9){
      fill(0,0,128,48,ink)
      text('E A S T   R I V E R',5,13,90,8,lemon)
      text('FERRY',5,42,91,25,paper,mono,.13)
      circle(110,23,11,lemon)
      path([104,23,116,23,111,18,116,23,111,28],ink,2)
    }else if(id===10){
      fill(0,0,128,48,ink)
      text('N E X T   S A I L I N G',5,10,116,7,powder)
      for(const [i,dst,time] of [[0,'SOUTH SLIP','6:43'],[1,'OLD NAVY YARD','6:51'],[2,'PIER 33','7:12']]){
        text(dst,5,21+i*11,75,7,paper,mono)
        text(time,90,21+i*11,29,7,i?lemon:ox,mono)
      }
    }else if(id===11){
      fill(0,0,128,48,'#622940')
      text('PIER',9,21,43,13,lemon,serif)
      text('THIRTY THREE',9,40,110,14,paper,serif)
      for(let i=0;i<5;i++)fill(59,19-3*i,62-7*i,1.3,lemon)
    }else if(id===12){
      fill(0,0,128,48,ox)
      for(let i=0;i<14;i++)path([4+i*9,46,8+i*9,37,12+i*9,46],lemon)
      text('BATHS',7,34,110,25,paper,serif)
    }else if(id===13){
      fill(0,0,128,48,tide)
      text('WINTER',8,22,112,15,paper,serif)
      text('G A R D E N',8,40,110,12,lemon)
    }else if(id===14){
      fill(0,0,128,48,'#612947')
      text('LIVE',6,31,37,20,lemon,serif)
      text('Dockside',45,29,76,19,paper,serif,.26)
      path([6,38,122,33,120,37,4,40],powder)
    }else if(id===15){
      // Weathered clock, enamel chapter ring, a minute hand of brass.
      {
        const u=32
        circle(u,24,22,lemon);circle(u,24,21,ink);circle(u,24,18.5,paper)
        for(let j=0;j<12;j++){
          const t=j*Math.PI/6,a=Math.sin(t),b=Math.cos(t)
          path([u+a*14,24+b*14,u+a*18,24+b*18],ink,j%3?1:2)
        }
        path([u-15,31,u,24,u-3,35],ink,2)
        circle(u,24,2.1,ox)
      }
      // Parcel container doors, beside the clock in the unused half.
      fill(64,0,64,48,'#73656b')
      for(const x of [67,97]){
        fill(x,3,28,42,'#f4eeeb')
        for(let j=0;j<5;j++){
          fill(x+2,6+j*7.5,24,5.6,'#c1bdbe')
          fill(x+2,6+j*7.5,24,1,'#8f898b')
        }
        for(const k of [6,21])fill(x+k,2,2,44,'#5b5259')
      }
    }else if(id===16){
      fill(0,0,128,48,paper)
      for(let j=0;j<6;j++){
        const x=(j%3)*40,y=j>2?22:0
        fill(3+x+r()*3,3+y,35,19,colors[(j+2)%5])
        if(j===4)fish(x+6,y+14,.8,paper)
        else {
          text(['JAZZ','ART','TODAY','10K','NETS','SALE'][j],x+7,y+13,29,8,lemon)
          fill(x+8,y+16,18,1,paper);fill(x+8,y+18,26,1,paper)
        }
      }
    }else if(id===17){
      fill(0,0,128,48,powder)
      path([0,0,42,0,26,14,19,38,0,41],paper)
      path([60,46,80,23,116,17,126,8,128,48],paper)
      path([29,6,12,28,25,38,85,13,110,29],ink,2)
      for(const [u,v] of [[29,6],[12,28],[25,38],[85,13],[110,29]]){
        circle(u,v,3,ink);circle(u,v,1.8,ox)
      }
      text('RIVER',77,42,43,9,tide,mono)
    }else if(id===18){
      fill(0,0,128,48,ink)
      text('TODAY ON ICE',6,13,116,9,powder,serif,.093)
      for(const [i,name,price] of [[0,'BLUEFISH','7'],[1,'FLOUNDER','9'],[2,'CLAMS','5']]){
        text(name,8,23+i*10,i===2?42:73,7,paper,mono,.087)
        text('$'+price,97,23+i*10,18,7,lemon,mono)
      }
    }else if(id===19){
      fill(0,0,128,48,lemon)
      text('RING BUOY',6,27,115,21,ox)
      text('H E A V I N G   L I N E',9,40,108,8,ink)
    }else if(id<=27){
      for(let i=0;i<2;i++){
        const index=(id-20)*2+i
        const u=i*64
        // A corrugated steel repeat fits in the last half-slot. Its
        // large highlights survive mip filtering on a passing flyby.
        if(index===piers.length){
          fill(u,0,64,48,'#f4f2f1')
          for(let j=0;j<15;j++){
            const x=u+2+j*4
            fill(x,2,1.7,44,'#928a8d')
            fill(x+1.6,2,.77,44,'#bcb9b7')
            fill(x+2.51,2,1.13,44,'#ffffff')
            fill(x,2,1.7,r()*3,'#786265')
          }
          continue
        }
        const n=piers[index][3]
        fill(u,0,64,48,index%2?ink:tide)
        fill(u+3,3,58,42,paper)
        fill(u+5,5,54,38,index%2?ink:tide)
        text('P I E R',u+15,14,34,7,lemon)
        text(String(n).padStart(2,'0'),u+13,40,38,23,paper,mono)
      }
    }else if(id===28){
      fill(0,0,128,48,paper)
      text('B O A T',8,17,65,12,ox)
      text('WORKS',5,39,70,17,ink,serif)
      path([81,31,103,4,103,31],tide)
      path([105,7,119,28,105,29],ox)
      path([77,33,122,31,116,38,83,39],ink)
    }else if(id===29){
      fill(0,0,128,48,lilac)
      text('R I V E R',10,16,69,10,ink)
      text('COURTS',7,39,75,18,paper)
      circle(103,24,17,ox)
      path([89,16,116,33,103,24,94,39,111,9],ink,2)
      waves(87,20,16,10,2,ink,1.8)
    }else if(id===30){
      // Chain-link, about 13cm on the court. The alpha holes are real.
      for(let i=-6;i<16;i++){
        path([i*8,0,i*8+32,48],paper,1.35)
        path([i*8,48,i*8+32,0],paper,1.35)
      }
    }else{
      fill(0,0,128,48,ink)
      for(let i=0;i<12;i++){
        fill(i*11,1,7.4,46,'#a38e80')
        fill(i*11,1,2,46,paper)
      }
      fill(0,21,128,5,'#61504d')
      fill(0,20,128,2,paper)
    }
  }
  for(let i=0;i<32;i++){
    g.save()
    g.translate(i%4*WX,(i>>2)*HY)
    g.beginPath();g.rect(0,0,WX,HY);g.clip()
    label(i)
    if(i!==30){
      g.globalAlpha=.21
      for(let k=0;k<115;k++){
        const x=r()*WX,y=r()*HY
        fill(x,y,r()*4,.4+r(),r()<.5?ink:paper)
      }
    }
    g.restore()
  }
  const map=new CanvasTexture(canvas)
  map.name='Pier paint and enamel'
  return ctx.material({map,name:'River handbills',alphaTest:.37})
}

function region(id,half){
  const x=id%4*WX+(half?64:0),y=(id>>2)*HY
  const l=(x+1.5)/512,r=(x+(half==null?128:64)-1.5)/512
  const lo=1-(y+HY-1.5)/384,hi=1-(y+1.5)/384
  return [[l,lo],[r,lo],[r,hi],[l,hi]]
}

export function stamp(b,id,x,y,z,w,h,m=0xffffff,half){
  pane(b,x,y,z,w,h,m,region(id,half))
}
export function mark(b,id,x,y,z,w,h,m=0xffffff,half){
  flat(b,x,y,z,w,h,m,region(id,half))
}
export function plate(b,n,x,y,z,w,h,m=0xffffff){
  const i=piers.findIndex(p=>p[3]===n)
  stamp(b,20+(i>>1),x,y,z,w,h,m,i%2)
}
