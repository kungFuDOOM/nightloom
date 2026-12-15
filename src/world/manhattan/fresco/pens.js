import {brush} from '../../borough/fresco/ink.js'

// A second alphabet for enamel, etched brass and light tubes. The
// letterer rounds or squares the bends according to the job.
const cuts={
  A:'M0 14L4.6 0H5.4L10 14M1.55 9.6H8.45',
  B:'M0 7H5C10 7 10 0 5 0H0V14H5.65C11.35 14 11.35 7 5.15 7',
  C:'M10 3Q9 0 5 0Q0 0 0 6V8Q0 14 5 14Q9 14 10 10.5',
  D:'M0 0V14H3.3C12.25 14 12.25 0 3.3 0Z',
  E:'M9 0H0V14H9M0 6.55H7.1',
  F:'M9 0H0V14M0 6.5H7',
  G:'M9.9 3Q8.85 0 5 0Q0 0 0 6V8Q0 14 5 14Q8.6 14 9.75 11V7.9H5.8',
  H:'M0 0V14M9 0V14M0 6.6H9',
  I:'M0 0H5M2.5 0V14M0 14H5',
  J:'M0 10Q0 14 3.6 14Q7.5 14 7.5 10V0H4',
  K:'M0 0V14M9.65 0L0 9.1M4 5.4L10 14',
  L:'M0 0V14H8.5',
  M:'M0 14V0L6 10L12 0V14',
  N:'M0 14V0L9.5 14V0',
  O:'M0 6.6C0-2.2 10-2.2 10 6.6V7.4C10 16.2 0 16.2 0 7.4Z',
  P:'M0 14V0H5.3C11.2 0 11.2 7.5 5.3 7.5H0',
  Q:'M0 6.6C0-2.2 10-2.2 10 6.6V7.4C10 16.2 0 16.2 0 7.4ZM6.3 10L10.75 15',
  R:'M0 14V0H5.15C10.9 0 10.9 7.2 5.15 7.2H0M4.4 7.3L10 14',
  S:'M9.3 2.36C8.5-.83 .38-1.22 .61 3.35C.85 8.02 9.39 5.35 9.68 10.52C9.84 15.04 1.36 15.26 .1 11',
  T:'M0 0H10M5 0V14',
  U:'M0 0V9.4C0 15.68 9.5 15.68 9.5 9.4V0',
  V:'M0 0L5 14L10 0',
  W:'M0 0L3.2 14L7 4L10.8 14L14 0',
  X:'M0 0L10 14M10 0L0 14',
  Y:'M0 0L5 7.5L10 0M5 7.5V14',
  Z:'M0 0H9.5L0 14H9.5',
  '0':'M0 5.5C0-2 8-2 8 5.5V8.5C8 16 0 16 0 8.5Z',
  '1':'M0 3L3.5 0V14M0 14H7',
  '2':'M0 4C0-1.35 8.5-1.35 8.5 3.42C8.5 7.47 3.78 7.21 .26 14H9',
  '3':'M0 3C.7-1.24 8-1.07 8 3.19Q8 6.63 3.87 6.63Q8.38 6.63 8.38 10.16C8.38 14.97 .7 15.64 0 10.98',
  '4':'M7 14V0L0 9.5H9.5',
  '5':'M8 0H.63L.35 6.9Q2.13 5.68 4.4 5.68C11.74 5.68 8.65 17.71 0 12',
  '6':'M8 2.11C7-1 1-1.46 .3 6.99C-.3 15.1 6 15.81 8.27 11.52C10.83 6.2 3.85 3.85 .31 8.75',
  '7':'M0 0H8.64L2.3 14',
  '8':'M4.3 6.83C-1 6.83-.83 0 4.3 0C9.69 0 9.69 6.83 4.3 6.83C-1.8 6.83-1.67 14 4.3 14C10.2 14 10.26 6.83 4.3 6.83',
  '9':'M0 11.6C2 16.63 9 13.12 8.39 4.21C8-1.73-.12-1.12 0 4C0 9.7 7 8.75 8.15 5',
  '.':'M.2 13V14', '-':'M0 7H5.5'
}
const widths={I:5,J:7.5,L:8.5,M:12,W:14,'.':1,' ':4,'-':5.5}
const paths={}

export function pens(c) {
  const tools=brush(c)
  function write(col,txt,x,y,w,h,g=1,gap=3,tilt=0) {
    let run=-gap
    for(const ch of txt) run+=(widths[ch]??10)+gap
    c.save()
    c.lineCap='round'
    c.lineJoin='round'
    c.lineWidth=g
    c.strokeStyle=col
    c.transform(w/run,0,-tilt*h/14,h/14,x+tilt*h,y)
    for(const ch of txt) {
      if(ch!==' ')c.stroke(paths[ch]??=new Path2D(cuts[ch]))
      c.translate((widths[ch]??10)+gap,0)
    }
    c.restore()
  }
  function arc(col,x,y,r,g,a=0,b=Math.PI*2) {
    c.strokeStyle=col
    c.lineWidth=g
    c.beginPath()
    c.arc(x,y,r,a,b)
    c.stroke()
  }
  function ring(col,x,y,w,h,g=1){
    c.strokeStyle=col
    c.lineWidth=g
    c.strokeRect(x,y,w,h)
  }
  function stripes(col,x,y,w,h,n,skew=0) {
    c.save()
    c.beginPath()
    for(let i=0;i<n;i++){
      c.moveTo(x,y+i*h/n)
      c.lineTo(x+w,y+i*h/n+skew)
    }
    c.strokeStyle=col
    c.lineWidth=h/(n*2.5)
    c.stroke()
    c.restore()
  }
  return {...tools,write,arc,ring,stripes}
}
