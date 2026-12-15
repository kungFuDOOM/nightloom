import { CanvasTexture } from 'three'
import { rng } from '../../../batch.js'
import { caps, ink, oval, rect } from '../../type/letter.js'

const navy='#251c38', bone='#ffe0a0', rust='#ac4034', metal='#33646a'
function wash(c,x,y,x1,y1,...colors) {
  const g=c.createLinearGradient(x,y,x1,y1)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}

// Looking into the counting room through its sliding glass. Empty pop
// bottles, waxed cartons and return slips at the end of the evening shift.
function room(c,r) {
  rect(c,wash(c,0,0,520,40,'#51314a','#eb8151','#ffba65','#74394b'),0,0,520,270)
  ink(c,'#4d2c43','M0 0H520V38L470 23H128L0 92')
  ink(c,'#813942','M0 72L116 18H147L28 89ZM293 20H520V69L389 32Z')
  rect(c,'#8d374549',119,21,4,227)
  for(let i=0;i<6;i++)rect(c,'#71334a50',126,37+i*17,297,2)
  rect(c,'#ffed99',157,29,142,7)
  // The clock, a row of coat pegs and the supervisor's scratch pad.
  for(const [size,color] of [[26,'#9e4746'],[24,navy],[19,bone]])oval(c,color,350,85,size)
  ink(c,navy,'M340 78L350 85L363 83',3)
  for(let i=0;i<12;i++)oval(c,navy,350+16*Math.cos(i*.524),85+16*Math.sin(i*.524),1.6)
  rect(c,'#974e49',236,73,80,73)
  rect(c,'#ffd381',241,70,76,71)
  for(let j=0;j<7;j++)rect(c,'#bf684b',249,81+7*j,r()*32+27,2)
  for(let i=0;i<5;i++){
    const x=129+i*21
    rect(c,'#952d37',x,95,13,4)
    if(i===1||i===3)ink(c,'#553143',`M${x} 102q5-14 12 1l9 5 6 32-4 2-8-25 5 44-31 2 4-36-6 19-4-3 5-34z`)
  }
  // Lamp over a ledger and a gooseneck, its shade seen in silhouette.
  ink(c,navy,'M99 212Q89 120 159 142',6)
  ink(c,navy,'M129 153Q158 115 178 153Z')
  ink(c,wash(c,0,153,0,212,'#fff496bf','#ffd87622'),'M132 153H176L244 212H70Z')
  for(const [x,y,w] of [[0,45,96],[407,0,113]]) {
    rect(c,'#40263c',x,y,w,219)
    for(let j=0;j<3;j++){
      rect(c,'#703444',x+4,y+4+j*56,w-8,52)
      for(let i=0;i<6;i++){
        const a=x+7+i*15, h=y+j*56+53
        rect(c,i%3?'#341e38':'#452133',a,h-28,12,28)
        rect(c,navy,a+3,h-39,6,13)
        rect(c,i%3?'#9a4542':'#a76947',a,h-20,11,10)
      }
      rect(c,'#fb9962',x,y+54+j*56,w,2)
    }
  }
  rect(c,wash(c,0,192,0,230,'#874342','#47213a'),0,192,520,78)
  for(let i=0;i<4;i++){
    const color=['#273844','#205051','#633039','#335258'][i], x=283+i*29
    c.save()
    c.translate(x,222-i%2*7)
    ink(c,color,'M-12 0V-49Q-12-55-5-63L-4-86H5L6-63Q13-53 13-49V0Z')
    ink(c,'#fec479','M-10-49L-3-64L-7-50V-8H-10M-6-84H6V-81H-6')
    rect(c,i===1?rust:bone,-10,-34,21,20)
    oval(c,i===1?bone:rust,0,-24,7)
    c.restore()
  }
  ink(c,'#3e2439','M80 210L85 203H115L120 210Z M219 216L210 181H239L234 216Z')
  ink(c,'#56213b','M222 183L210 152M223 188L227 146M230 185L237 157',3)
  ink(c,bone,'M215 184H219L222 205Z M88 207H109L106 204H91Z')
  rect(c,'#281933',0,216,520,54)
  for(let i=0;i<3;i++){
    const x=60+i*144
    rect(c,'#9f4842',x,223,133,43)
    rect(c,'#ffac60',x,223,133,4)
    rect(c,navy,x+47,231,49,10)
    for(let j=0;j<3;j++)rect(c,navy,x+7,226+12*j,6,9)
  }
  for(let i=0;i<12;i++)rect(c,i%3?'#ffc377':'#9a4746',122+r()*9,214-2*i,51+r()*27,2)
  rect(c,wash(c,0,0,0,270,'#281837ee','#4e193015','#652a3221','#261b36ac'),0,0,520,270)
  ink(c,'#a9ebe331','M18 0H181L53 270H0ZM227 0H248L117 270H98ZM465 0H489L370 270H356Z')
  // Tape curling off the glass and a list of today's crates.
  c.translate(405,124)
  c.rotate(-.087)
  rect(c,'#5f353d',-3,7,76,89)
  rect(c,'#ffda94',0,0,70,92)
  rect(c,'#f2b561c7',22,-7,27,13)
  caps(c,'CASES',8,15,54,11,rust)
  for(let i=0;i<7;i++)rect(c,'#955051',9,32+7*i,r()*23+28,1.5)
}

function gate(c,r) {
  rect(c,wash(c,0,0,0,402,'#17162a','#41536a','#407175','#3e5660','#24243e'),0,0,480,402)
  rect(c,rust,0,94,480,134)
  rect(c,'#cf583b',0,190,480,35)
  for(const y of [97,221])rect(c,bone,0,y,480,5)
  // Deposit sign painted across the ribs, now worn away near the guide.
  for(const [d,col] of [[4,'#752e3b'],[0,bone]])caps(c,'EMPTIES',158+d,129+d,294,65,col,9,.09)
  c.save()
  c.translate(70,161)
  for(const [size,color] of [[78,navy],[74,bone],[67,'#da763d']])oval(c,color,0,0,size)
  for(const x of [-27,0,27]){
    c.save()
    c.translate(x,x?43:36)
    ink(c,metal,'M-12 0V-51C-12-63-5-52-5-91H5C5-52 12-63 12-51V0Z')
    ink(c,bone,'M-7-94H7V-90H-7ZM-9-45L-4-62L-6-42V-7H-9ZM-10-30H9V-17H-10Z')
    c.restore()
  }
  c.restore()
  for(let i=0;i<780;i++){
    const x=480*r(), y=394*r()
    rect(c,i%2?'#3a263b70':'#dea3784b',x,y,.5+r()*6,1+r()**5*42)
  }
  for(let y=6;y<392;y+=14){
    rect(c,'#1314279a',0,y,480,3)
    rect(c,'#ffdeb04f',0,y+3,480,2)
    rect(c,'#ffcd9f5c',360*r(),y+4,r()*116,1)
  }
  for(let i=0;i<104;i++)rect(c,i%4?'#2f1a35':'#c4784b',460*r(),388-61*r()**3,r()*14,r()*3)
  rect(c,wash(c,0,0,480,0,'#161129dc','#26172b00','#361f3500','#191432cc'),0,0,480,402)
}

function ticket(c,r) {
  rect(c,'#234357',0,0,520,116)
  rect(c,bone,6,6,508,104)
  rect(c,'#215559',10,10,500,96)
  caps(c,'BOTTLE RETURNS',34,34,453,47,bone,15)
  for(let i=0;i<285;i++)rect(c,i%3?'#41304f92':'#bc6e3d9f',r()*520,112*r(),r()*6,2)
  for(const x of [20,500])for(const y of [21,95])oval(c,navy,x,y,4)
}

// Coordinates on the survey grid so that oil trails, cut joints, stains
// and the wheel guides all end at their particular doors.
function apron(c,r) {
  c.scale(1004/56,330/18)
  c.translate(16,-63)
  rect(c,'#4a4852',-16,63,56,18)
  for(let i=0;i<94;i++){
    const x=-15+r()*53,z=63+r()*19
    rect(c,i%4?'#22193223':'#bfa79114',x,z,.4+r()*4,.2+r()*3)
  }
  for(const [x,z,w,d] of [[-4.3,74,29.5,6.3],[8,63,13.6,3.5],[-14,66,9,1.8],[25.2,71,14,3.1]]){
    rect(c,'#847174',x,z,w,d)
    for(let i=0;i<w;i+=3.4)rect(c,'#39293699',x+i,z,.06,d)
    rect(c,'#433341',x,z,w,.08)
    rect(c,'#3c35455b',x,z+d*.5,w,.06)
    rect(c,'#ba928456',x,z+d*.5+.06,w,.06)
  }
  for(const [x,z,w] of [[-16,74,11.7],[-4.3,80.3,29.5],[25.2,74.1,14.8],[-16,66,12],[-4,64,12],[8,63.4,13.6],[21.6,64.3,18.4]]){
    const d=z>70?-1:1
    rect(c,wash(c,x,z,x,z+d*2.1,'#161028ee','#2a1e344a','#36283d00'),x,z,w,d*2.1)
    for(let i=0;i<w*4;i++)rect(c,'#23142e61',x+r()*w,z,r()*.64,d*r()**4*1.6)
  }
  for(const [x,z] of [[-4.3,74],[25,74]])rect(c,wash(c,x,z,x+(x<0?1:-1)*1.37,z,'#18132aca','#25183200'),x,z,x<0?1.37:-1.37,6.3)
  for(const x of [3.47,8.12,17.43,22.08]){
    for(const s of [-1,1]){
      const left=x+s*1.78
      rect(c,'#d7924f5a',left-.069,73.62,.138,6.58)
      rect(c,'#deb96c5a',left,73.6,-s*.62,.12)
      ink(c,'#261e3642',`M${x+s} 80Q${x+s} 70 ${x+10+s} 69`,.27)
    }
  }

  for(const x of [-7.7,2,15.45,27]){
    ink(c,'#2f213dd9',`M${x} 64l-.5 4.2 .38 .82 -.8 1.33 .04 3 .5 2.2`,.086)
    ink(c,'#30203196',`M${x-1} 72l-1.5 .13 -.6 .45 -.85 -.24`,.067)
  }
  for(let i=0;i<2450;i++){
    const x=r()*54-15,z=64+r()*16.5
    rect(c,i%4?'#4433435c':'#89757677',x,z,.05+r()**3*.57,.04+r()**6*.39)
  }
}

export function paint(low) {
  const sheet=document.createElement('canvas')
  sheet.width=low?512:768
  sheet.height=low?384:512
  const c=sheet.getContext('2d',{alpha:false,willReadFrequently:true})
  c.scale(sheet.width/1024,sheet.height/768)
  const r=rng(3924)
  function tile(x,y,w,h,draw) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw(c,r)
    c.restore()
    const l=(x+1.5)/1024, a=(x+w-1.5)/1024, t=1-(y+1.5)/768, b=1-(y+h-1.5)/768
    return [[l,b],[a,b],[a,t],[l,t]]
  }
  const tiles={
    court:tile(10,6,1004,330,apron),
    dispatch:tile(6,348,520,270,room),
    shutter:tile(538,348,480,402,gate),
    enamel:tile(6,635,520,116,ticket)
  }
  const map=new CanvasTexture(sheet)
  map.name='Bottling plant'
  return {map,...tiles}
}
