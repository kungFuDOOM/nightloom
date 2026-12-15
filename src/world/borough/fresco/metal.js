import { ShapePath, ShapeUtils } from 'three'
import { cuts, measure, setType } from './ink.js'

const shapes={}

// These capitals have one outline followed by zero or more counters.
// Read only the six commands used by the original signwriter's cuts.
function outline(ch) {
  const path=new ShapePath()
  const tokens=cuts[ch].match(/[A-Z]|-?(?:\d+\.?\d*|\.\d+)/g)
  let i=0
  const read=()=>Number(tokens[i++])
  while(i<tokens.length) {
    const cmd=tokens[i++]
    if(cmd==='M')path.moveTo(read(),read())
    if(cmd==='H')path.lineTo(read(),path.currentPath.currentPoint.y)
    if(cmd==='V')path.lineTo(path.currentPath.currentPoint.x,read())
    if(cmd==='L')path.lineTo(read(),read())
    if(cmd==='Q')path.quadraticCurveTo(read(),read(),read(),read())
    if(cmd==='C')path.bezierCurveTo(read(),read(),read(),read(),read(),read())
  }
  const contours=path.subPaths.map((stroke,i)=>{
    const points=stroke.getPoints(5)
    for(const p of points)p.set(p.x/(measure[ch]??10),.5-p.y/14)
    if(ShapeUtils.isClockWise(points)!==(i>0))points.reverse()
    return points
  })
  const faces=ShapeUtils.triangulateShape(contours[0],contours.slice(1))
  return {contours,faces}
}

const tin={kind:'zinc',color:0xe2b77e}
const shade={kind:'iron',color:0x403142}

// Prepare each distinct outline during planning so that entering the
// detail range of a theatre never has to trigger triangulation.
export function prepareLetters(word) {
  for(const ch of word)shapes[ch]??=outline(ch)
}

// Stamp each fascia in relief. A turned lip catches the sky under the
// face, then a much deeper steel return all the way back to the rails.
export function raised(b,word,x,y,z,w,h,depth,face,back,space=.14) {
  setType(word,x,w,space,(ch,u,step)=>{
    const {contours,faces}=shapes[ch]
    const front=[],rear=[],lip=Math.min(.043,depth*.18)
    for(const points of contours) {
      const n=points.length
      const normal=i=>{
        const a=points[i],d=points[(i+1)%n]
        const dx=(d.x-a.x)*step,dy=(d.y-a.y)*h,len=Math.hypot(dx,dy)
        return [dy/len,-dx/len]
      }
      let [ax,ay]=normal(n-1)
      const rim=[],start=front.length
      for(let i=0;i<n;i++) {
        const p=points[i],fx=u+p.x*step,fy=y+p.y*h
        const [bx,by]=normal(i)
        const t=lip/Math.max(.44,1+ax*bx+ay*by)
        const a=fx+(ax+bx)*t,c=fy+(ay+by)*t
        front.push([fx,fy,z])
        rim.push([a,c,z-lip])
        rear.push([a,c,z-depth])
        ax=bx
        ay=by
      }
      for(let i=0,j=n-1;i<n;j=i++) {
        const a=start+j,c=start+i
        b.quad(front[a],rim[j],rim[i],front[c],tin)
        b.quad(rim[j],rear[a],rear[c],rim[i],shade)
      }
    }
    for(const [a,c,d] of faces) {
      b.tri(front[a],front[c],front[d],face)
      if(back)b.tri(rear[d],rear[c],rear[a],back)
    }
  })
}
