// Small counters seen through narrower plate-glass panes.
const ink='#20142d', coral='#c63d47', citrine='#ffc06b', white='#ffc'

function spectacles(g) {
  const {box,oval,shape,stroke,type,path,grad,glare,at}=g
  box(grad(0,0,0,203,'#354363','#6dc7cb','#e7d79a','#77535a'),0,0,328,220)
  box(ink,17,21,97,191)
  box('#f4d39d',23,24,85,181)
  for(const [i,row] of ['E','N P','A M H','F L O R','T Z P E I','E D F K Z U'].entries()) {
    const size=32-i*5
    type(ink,row,66,53+i*(35-i*2.2),68-(32-i*5)*1.2,size,'bold',4)
  }
  box(coral,25,178,81,4)
  for(const y of [61,118,174]) {
    for(const x of [171,263])at(x,y,x===171?-.04:.06,()=>{
      for(const side of [-1,1]) {
        const a=side*17
        oval(ink,a,0,17,16)
        oval(y===118?'#ae4b55':y===61?'#50355c':'#369aa2',a,0,13)
        shape('#ffefa98c',a-9,-7,a+5,-12,a-7,7)
        stroke(ink,3,a+side*15,-4,a+side*21,-5)
      }
      path(ink,'M-4 -4q4 -7 8 0',4)
    })
    box(ink,123,y+19,194,6)
    box(white,133,y+26,173,2)
    glare(203,y+27,42,'#fcdf809a')
  }
  for(const x of [126,306])box(ink,x,0,3,210)
}

function slices(g) {
  const {box,oval,shape,stroke,grad,random,at,type}=g
  box(grad(0,29,0,197,'#472138','#f89756','#803336'),0,0,328,220)
  for(let x=-7;x<339;x+=26) {
    box(x%4===1?'#a52234':'#ffc469',x,12,26,42)
    oval(x%4===1?'#a52234':'#ffc469',x+13,54,13,12)
  }
  box(ink,0,152,328,56)
  for(const x of [27,157]) {
    box(ink,x,84,111,68)
    box('#ef9471',x+5,88,101,3)
    type(white,x===27?'SLICE':'PIE',x+55,106,66,15,'italic bold',4)
    type(citrine,x===27?'$ 2.50':'$ 14',x+56,126,51,10)
  }
  // A missing slice at the front of the pan.
  for(const [x,y,r] of [[79,173,-.1],[245,159,.05]])at(x,y,r,()=>{
    g.c.scale(1,.53)
    oval('#a7b6b0',0,0,91,84)
    oval(ink,0,0,84,78)
    for(let j=0;j<8;j++) {
      if(x===79&&j===1)continue
      at(0,1,j*.785,()=>{
        shape('#ca6537',2,1,80,0,74,29,56,54)
        shape('#ffc454',2,1,72,1,62,28,50,50)
        for(let k=0;k<4;k++) {
          const x=24+random()*33, y=8+random()*(x*.62)
          oval(k===3?'#a96c45':coral,x,y,6)
          oval('#ffdc6b',x-2,y-1,2)
        }
      })
    }
  })
  box('#ffe4a4',7,204,306,3)
  stroke('#e3c58bc9',2,10,140,315,116)
  shape('#ffc57038',41,138,133,127,77,206,20,201)
}

function wash(g) {
  const {box,oval,shape,stroke,path,grad,glare}=g
  box(grad(0,0,0,220,'#282448','#89cbcd','#559095','#17466b'),0,0,328,220)
  box(ink,0,58,328,8)
  box('#d4ffe1',7,61,314,4)
  for(let j=0;j<3;j++) {
    const x=60+j*105
    box(ink,x-50,94,100,107)
    box('#cfc9b6',x-47,97,94,99)
    box('#66758b',x-44,99,89,15)
    box('#624c68',x-39,102,29,9)
    box(citrine,x-33,105,9,3)
    for(let i=0;i<4;i++)oval(i===j?coral:ink,x+11+8*i,106,3)
    oval('#538389',x,154,38)
    oval('#abc3be',x,152,36)
    oval(ink,x,152,33)
    shape('#4f6984',x-27,146,x+18,127,x-27,164)
    path(j===1?'#dd745e':'#487386',`M${x-26} 154q8 14 27 3t28 -4q-9 43 -52 13Z`)
    stroke('#a3d9cb',2,x-21,158,x-10,165,x+23,156)
    oval('#e4ceb0',x-16,134,9,2,-.78)
    if(j===0||j===2) {
      for(let k=0;k<4;k++) {
        box(k%2?'#e6dfb0':'#b9786d',x-29+k*3,89-5*k,65-k*3,4.5)
      }
    }
  }
  glare(164,63,91,'#73ffd994')
}

export function specialty(g,i) {
  if(i===24)spectacles(g)
  else if(i===25)slices(g)
  else wash(g)
}
