import {rng} from '../../batch.js'
import {ink,sides,pick} from './common.js'
import {stamp} from './herbarium.js'

const enamel=ink(0xffeee4)
const paper=ink(0xffedd8,'paper')
const copper=ink(0xe6d6bd)
const moss=ink(0xeacb97,'leaf')
const dry=ink(0xf6e2bd,'leaf',.86)

export function print(b,stampName,x,y,z,w,h,style=paper,flip=false) {
  const l=x-w*.5,a=x+w*.5,t=y+h*.5,f=y-h*.5
  b.quad([l,f,z],[a,f,z],[a,t,z],[l,t,z],style,stamp(stampName,flip))
}

function scatter(b,x,z,angle,w,h,style) {
  b.push(x,.065,z,angle)
  b.quad([-w,0,h],[w,0,h],[w,0,-h],[-w,0,-h],style,stamp('litter',x>0))
  b.pop()
}

function balcony(b,j,random) {
  const x=j.w*.421,z=j.d*.417
  const n=Math.ceil(j.w*.677)
  const hue=pick(random,['sumac','sage','aster'])
  for (const s of sides) {
    const bottom=j.h+j.rise*(.5-s*.417)+.442
    for (let i=0;i<n;i++) {
      const u=x*((i+.5)*2/n-1), w=x*.974/n, v=z*s
      const h=.52+random()**2*.614
      const leaf=stamp(i%3?hue:'thyme',s<0)
      b.quad([u-w,bottom,v],[u+w,bottom,v],[u+w*1.729,bottom+h,v+s*.347],
        [u-w*1.47,bottom+h*1.133,v+s*.374],dry,leaf)
      b.quad([u-w,bottom,v+.033],[u+w,bottom,v+.033],[u+w*1.613,bottom+h*1.113,v-s*.536],
        [u-w*1.248,bottom+h*.948,v-s*.336],moss,leaf)
      b.quad([u,bottom,v-.174],[u,bottom,v+.143],[u-.294,bottom+h,v+.591],
        [u-.174,bottom+h*.874,v-.417],dry,leaf)
      if (i%2) {
        b.quad([u-w*.47,bottom,v+s*.077],[u+w*.612,bottom,v+s*.077],
          [u+w*1.042,bottom-.514,v+s*.418],[u-w*.814,bottom-.487,v+s*.468],moss,stamp('thyme'))
      }
    }
  }
}

// A few closely observed materials sit on the same atlas layer as the
// garden. The other layers still own the cases, trim and shadows.
export function impressions(b,r,j) {
  const {w,d,h}=j, x=w*.5,z=d*.5, random=rng(j.seed^0x6d11)
  switch(j.type) {
    case 'shed': {
      const metal=j.mode==='plant'||j.mode==='shop'
      if (j.crest?.kind==='gallery') balcony(b,j,random)
      if ((!metal && j.seed%4!==0 && random()<.248) || j.crest?.kind==='gallery') {
        print(b,'press',-x*.414-.085,.841,z+.102,.408,.566)
      }
      b.push(x-.146,0,-z-.115,Math.PI)
      print(b,'meter',w-.34,1.127,.123,.359,.503,enamel)
      print(b,'patch',.193,h+j.rise-.985,-.089,.364,.971,copper)
      b.pop()
      if (j.mode!=='lobby') {
        const y=(j.mode==='plant'?h-1.475:j.mode==='shop'?1.545:(h+j.rise)*.61-.285)
        print(b,'patch',x*.51,y-.307,z+.018,x*.65,.625,copper,j.seed%2)
        print(b,'patch',0,y-.362,-z-.022,x*1.28,.746,enamel)
      }
      if (random()<.71) scatter(b,x*.53,z+.541,.089,1.08,.414,dry)
      break
    }
    case 'flue':
    case 'wash':
      print(b,'patch',j.shift??0,h-.583,z+.016,w*.916,.86,copper,j.shift<0)
      if (random()<.39) scatter(b,j.shift??0,z+.501,-.086,.682,.349,dry)
      break
    case 'tank':
      scatter(b,x*.664,-z*.69,.58,.883,.519,dry)
      break
    case 'orchard':
      scatter(b,-x+.641,z+.317,.241,.63,.423,dry)
      scatter(b,x*.47,-z-.169,.137,.991,.548,moss)
      break
    case 'plant':
      b.push(0,0,0,Math.PI*.5)
      print(b,'meter',z*.21,h*.566,x+.221,.548,Math.min(.939,h*.538),enamel)
      b.pop()
      for (const s of sides) {
        print(b,'patch',-x*.761,h*.916,s*(z+.023),.689,h*.138,copper,s===1)
      }
      break
    case 'lunch':
      if ((j.seed&3)!==0) {
        b.push(.416,h+.052,-.168,-.183)
        b.quad([-.137,0,.187],[.137,0,.187],[.137,0,-.187],[-.137,0,-.187],paper,stamp('press'))
        b.pop()
      }
      break
    case 'plenum':
      for (const s of sides) {
        print(b,'patch',x*.339,h*.835,s*(z+.023),1.721,h*.374,copper,s===1)
      }
      break
  }
}
