import {Texture,NoColorSpace} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {loadPack} from './delivery.js'
import {perf} from './perf.js'

async function painting(name,bytes,map=new Texture()){
  // ImageBitmap applies the UV flip at decode time. Sample the painting's
  // display RGB and straight alpha directly in the scene shaders.
  const image=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{
    imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'
  })
  map.image=image
  map.name=name
  map.flipY=false
  map.colorSpace=NoColorSpace
  map.needsUpdate=true
  return map
}

// Supply the internal glTF buffer directly to Three's dependency cache.
function model(descriptor,block,low){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.register(parser=>({
    name:'scene-buffer',
    beforeRoot(){
      parser.cache.add('buffer:0',Promise.resolve(block))
      // Resize only the scan during decode. Leave the sky and art at full detail.
      if(low)parser.textureLoader.setOptions?.({
        premultiplyAlpha:'none',resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'
      })
    }
  }))
  return loader.parseAsync(descriptor,'')
}

// A person other than Rook: a pack of their own, with no paintings.
export async function person(id,progress=()=>{}){
  const parts=__PEOPLE__[id]
  if(!parts)throw new Error('Unknown person')
  const file=await loadPack(parts,progress)
  const size=new DataView(file).getUint32(0,true)
  const {descriptor}=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size)))
  return model(descriptor,file.slice(4+size),false)
}

export async function load(progress=()=>{},low=false,targets={}){
  const file=await loadPack(__SCENE_PARTS__,progress)
  const fetched=perf.span('scene download')
  const size=new DataView(file).getUint32(0,true)
  const {paintings,descriptor}=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size)))
  let offset=4+size,finished=0
  const maps=paintings.map(([name,length])=>{
    const bytes=new Uint8Array(file,offset,length)
    offset+=length
    return painting(name,bytes,targets[name]).then(map=>{
      progress(.71+.15*++finished/paintings.length)
      return map
    })
  })

  const [asset,sky,...others]=await Promise.all([model(descriptor,file.slice(offset),low),...maps])
  const art=Object.fromEntries(others.map(map=>[map.name,map]))
  progress(1)
  perf.span('scene decode',fetched)
  return {asset,sky,art}
}
