import './document.js'
import {make} from './workshop.js'
import {Unsendable} from './parcel.js'
import {builders} from './offloaded.js'

// Builds one district at a time for the stage and sends back what it made.
// Marks are absolute times (ms since the epoch): modules loaded, job
// received, district built, parcel packed.
const at=()=>performance.timeOrigin+performance.now(),booted=at()
// Say so once this module has finished evaluating. A job the page posts
// before it knows that is held on the page's side until its next free
// moment, which can be seconds into the build.
setTimeout(()=>self.postMessage({ready:true}))
self.onmessage=async({data:{id,name,plan}})=>{
  const began=at()
  try{
    const {parcel,transfer,built}=await make(builders[name],plan)
    const packed=at()
    self.postMessage({id,parcel,ms:packed-began,marks:{origin:performance.timeOrigin,booted,began,built:performance.timeOrigin+built,packed}},transfer)
  }catch(error){
    self.postMessage({id,error:String(error?.stack||error),unsendable:error instanceof Unsendable,
      ms:at()-began})
  }
}
