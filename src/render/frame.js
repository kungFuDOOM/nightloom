import * as T from 'three'

// What every painted surface reads and no surface owns: the clock, the
// hour, the sun, the six nearest lamps, the gains of the print, the
// frames of the shadow maps and the view itself. Sent as plain uniforms,
// each of the hundred materials in view checks or sends all of them again
// when its turn comes. Here they are one block of memory on the graphics
// card, written once before the scene is drawn and read by every program.
// Each entry is a GLSL type, a name and the length of an array. The order
// is the layout: four-float rows first, then a float beside each vec3.
export const members=[
  ['vec4','lantern',6],['vec4','flare',6],['vec4','tone'],['vec4','grade'],
  ['vec4','solar_cityEye'],['vec4','solar_coreEye'],['vec4','solar_roofsEye'],['vec4','solar_actorEye'],
  ['mat4','frameProjection'],['mat4','frameView'],
  ['mat3','solar_axes'],
  ['vec3','solar_cityScale'],['float','time'],
  ['vec3','solar_coreScale'],['float','wind'],
  ['vec3','solar_roofsScale'],['float','paint'],
  ['vec3','solar_actorScale'],['float','night'],
  ['vec3','sun'],['float','solar_skew'],
  ['vec3','frameEye'],['int','lightCount'],
  ['vec2','mist'],['int','solar_active'],['bool','solar_low'],
  ['bool','solar_expanded']
]
// The view of the pass being drawn, under the names the renderer gives it.
const view={projectionMatrix:'frameProjection',viewMatrix:'frameView',cameraPosition:'frameEye'}
const names=new Set(members.map(m=>m[1]))
// The textures every painted surface reads.
export const maps=['strokeSheet','weave','solar_city','solar_core','solar_roofs','solar_actor']
// Bytes and alignment under the std140 rules.
const sizes={float:[4,4],int:[4,4],bool:[4,4],vec2:[8,8],vec3:[12,16],vec4:[16,16],mat3:[48,16],mat4:[64,16]}

export function layout(list=members){
  let at=0
  const fields=list.map(([type,name,count])=>{
    const [bytes,align]=sizes[type]
    // An array is laid out in rows of sixteen bytes.
    const step=count?Math.ceil(bytes/16)*16:bytes
    at=Math.ceil(at/(count?16:align))*(count?16:align)
    const field={type,name,count:count||0,offset:at,step}
    at+=step*(count||1)
    return field
  })
  return {fields,size:Math.ceil(at/16)*16}
}

export const declaration='layout(std140) uniform Frame {\n'+
  members.map(([type,name,count])=>`  ${type} ${name}${count?`[${count}]`:''};`).join('\n')+'\n};\n'+
  Object.entries(view).map(([name,member])=>`#define ${name} ${member}\n`).join('')

// Take the block's members out of a shader's own uniform declarations and
// put the block in front, so the body of the shader reads the same names.
export function share(source){
  return declaration+source.replace(/\buniform\s+((?:(?:highp|mediump|lowp)\s+)?\w+)\s+([^;{}]+);/g,(all,type,list)=>{
    const items=list.split(',').map(s=>s.trim())
    const kept=items.filter(s=>!names.has(s.replace(/\[.*$/,'')))
    if(kept.length===items.length)return all
    return kept.length?`uniform ${type} ${kept.join(', ')};`:''
  })
}

function write(field,value,floats,ints){
  const i=field.offset>>2
  if(value==null)return
  switch(field.type){
    case 'float':floats[i]=value;break
    case 'int':case 'bool':ints[i]=+value;break
    case 'vec2':floats[i]=value.x;floats[i+1]=value.y;break
    case 'vec3':floats[i]=value.x;floats[i+1]=value.y;floats[i+2]=value.z;break
    case 'vec4':
      if(field.count)for(let k=0,j=i;k<field.count;k++,j+=4){
        const v=value[k]
        floats[j]=v.x;floats[j+1]=v.y;floats[j+2]=v.z;floats[j+3]=v.w
      }
      else{floats[i]=value.x;floats[i+1]=value.y;floats[i+2]=value.z;floats[i+3]=value.w}
      break
    case 'mat3':{
      const e=value.elements
      for(let c=0;c<3;c++){floats[i+4*c]=e[3*c];floats[i+4*c+1]=e[3*c+1];floats[i+4*c+2]=e[3*c+2]}
    }
  }
}

// Returns the block, or nothing where it cannot be trusted. The caller
// then keeps plain uniforms, which draw the same picture.
export function frameBlock(ctx){
  const {renderer,u}=ctx
  const gl=renderer?.getContext?.()
  if(!gl||typeof gl.bindBufferBase!=='function')return null
  const {fields,size}=layout()
  const bytes=new ArrayBuffer(size),floats=new Float32Array(bytes),ints=new Int32Array(bytes)
  // A program's blocks all start at binding point zero, and this is the
  // only block in the game, so no program has to be told where to look.
  let buffer
  function create(){
    buffer=gl.createBuffer()
    gl.bindBuffer(gl.UNIFORM_BUFFER,buffer)
    gl.bufferData(gl.UNIFORM_BUFFER,size,gl.DYNAMIC_DRAW)
    gl.bindBufferBase(gl.UNIFORM_BUFFER,0,buffer)
  }
  function send(){
    gl.bindBuffer(gl.UNIFORM_BUFFER,buffer)
    gl.bufferSubData(gl.UNIFORM_BUFFER,0,floats)
  }
  const at=name=>fields.find(f=>f.name===name).offset>>2
  const projection=at('frameProjection'),inverse=at('frameView'),eye=at('frameEye')
  function update(camera){
    for(let i=0;i<fields.length;i++)write(fields[i],u[fields[i].name]?.value,floats,ints)
    if(camera){
      floats.set(camera.projectionMatrix.elements,projection)
      floats.set(camera.matrixWorldInverse.elements,inverse)
      const e=camera.matrixWorld.elements
      floats[eye]=e[12];floats[eye+1]=e[13];floats[eye+2]=e[14]
    }
    send()
  }
  // Before trusting it, draw one pixel from known values at both ends of
  // the block and ask the driver where it put each member.
  function proven(){
    floats.fill(0)
    floats[at('lantern')+23]=.25
    floats[at('solar_axes')+10]=.5
    floats[at('mist')+1]=.75
    ints[at('solar_expanded')]=1
    ints[at('lightCount')]=3
    send()
    const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,
      vertexShader:declaration+'void main(){gl_Position=vec4(position.xy*(lightCount==3?1.:0.),0.,1.);}',
      fragmentShader:declaration+'void main(){gl_FragColor=vec4(lantern[5].w,solar_axes[2].z,mist.y,solar_expanded?1.:0.);}'})
    const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
    plane.frustumCulled=false
    const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
    const active=renderer.getRenderTarget(),pixel=new Uint8Array(4)
    let good=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(plane,new T.OrthographicCamera(-1,1,1,-1,0,1))
      renderer.readRenderTargetPixels(target,0,0,1,1,pixel)
      const program=renderer.properties.get(material).currentProgram?.program
      const index=program&&gl.getUniformIndices(program,fields.map(f=>f.name+(f.count?'[0]':'')))
      const offsets=index&&gl.getActiveUniforms(program,index,gl.UNIFORM_OFFSET)
      good=!!offsets&&fields.every((f,i)=>offsets[i]===f.offset)&&
        Math.abs(pixel[0]-64)<3&&Math.abs(pixel[1]-128)<3&&Math.abs(pixel[2]-191)<3&&pixel[3]>252
    }catch{
      good=false
    }finally{
      renderer.setRenderTarget(active)
      target.dispose()
      material.dispose()
      plane.geometry.dispose()
    }
    floats.fill(0)
    return good
  }
  try{
    create()
    if(!proven()){
      gl.deleteBuffer(buffer)
      gl.bindBufferBase(gl.UNIFORM_BUFFER,0,null)
      return null
    }
  }catch{
    return null
  }
  ctx.canvas?.addEventListener?.('webglcontextrestored',create)
  // The same six textures are read by every painted surface: the brush
  // sheet, the surface patterns and the four shadow maps. Left to the
  // renderer each lands on a different unit in each program and is looked
  // up, checked and bound again at every change of material. Here they
  // hold six units of their own near the top, bound once before the
  // scene, and a program is told once where they are. Whenever one of
  // them is not ready, or a surface brings its own, the renderer's way
  // runs as before.
  const {properties,state}=renderer
  const most=gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)
  // The renderer keeps the last unit for its own uploads.
  const first=Math.min(most,32)-1-maps.length
  const held=maps.map(()=>null),handles=maps.map(()=>null),pinned=new WeakSet()
  let pins=false,units=false
  function pin(program){
    pinned.add(program)
    const slots=program.getUniforms().map
    for(let i=0;i<maps.length;i++){
      const slot=slots[maps[i]]
      if(!slot||!slot.cache||typeof slot.setValue!=='function')continue
      const managed=slot.setValue,unit=first+i
      slot.setValue=function(gl,value,textures){
        if(!pins||value!==held[i])return managed.call(this,gl,value,textures)
        const cache=this.cache
        if(cache[0]!==unit){
          gl.uniform1i(this.addr,unit)
          cache[0]=unit
        }
      }
    }
  }
  function hold(){
    pins=false
    if(!units)return
    for(let i=0;i<maps.length;i++){
      const map=u[maps[i]]?.value,known=map&&properties.get(map)
      // Not sent to the card yet, or changed since: the renderer sends it.
      if(!known?.__webglTexture||map.version>0&&known.__version!==map.version)return
      held[i]=map
      handles[i]=known.__webglTexture
    }
    for(let i=0;i<maps.length;i++){
      state.bindTexture(held[i].isDataArrayTexture?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,handles[i],gl.TEXTURE0+first+i)
    }
    state.activeTexture(gl.TEXTURE0)
    pins=true
  }
  // Draw one pixel from a texture on the highest of the six units.
  function reachable(){
    if(first<24||typeof state?.bindTexture!=='function')return false
    const last=maps.length-1
    const map=new T.DataTexture(new Uint8Array([64,128,191,255]),1,1)
    map.needsUpdate=true
    const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{[maps[last]]:{value:map}},
      vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`uniform sampler2D ${maps[last]};void main(){gl_FragColor=texture2D(${maps[last]},vec2(.5));}`})
    const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
    plane.frustumCulled=false
    const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
    const active=renderer.getRenderTarget(),pixel=new Uint8Array(4),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
    let good=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(plane,lens)
      const program=properties.get(material).currentProgram
      pin(program)
      held[last]=map
      state.bindTexture(gl.TEXTURE_2D,properties.get(map).__webglTexture,gl.TEXTURE0+first+last)
      state.activeTexture(gl.TEXTURE0)
      while(gl.getError()!==gl.NO_ERROR);
      pins=true
      renderer.render(plane,lens)
      pins=false
      renderer.readRenderTargetPixels(target,0,0,1,1,pixel)
      good=gl.getError()===gl.NO_ERROR&&program.getUniforms().map[maps[last]].cache[0]===first+last&&
        Math.abs(pixel[0]-64)<3&&Math.abs(pixel[1]-128)<3&&Math.abs(pixel[2]-191)<3&&pixel[3]>252
    }catch{
      good=false
    }finally{
      pins=false
      held[last]=null
      renderer.setRenderTarget(active)
      target.dispose()
      material.dispose()
      map.dispose()
      plane.geometry.dispose()
    }
    return good
  }
  units=reachable()
  // Painted surfaces can be drawn by any pass. The first one drawn in a
  // pass sends the block and holds the six textures for all that follow.
  let pass=-1
  function before(renderer,scene,camera){
    const now=renderer.info.render.frame
    if(now!==pass){
      pass=now
      update(camera)
      hold()
    }
    if(units){
      const program=properties.get(this).currentProgram
      if(program!==undefined&&!pinned.has(program))pin(program)
    }
  }
  // World builders edit a material's shader text after it is made, so the
  // text changes hands only when the program is built: one function for
  // every material, which also drops the shared values from its own list.
  function compile(shader){
    shader.vertexShader=share(shader.vertexShader)
    shader.fragmentShader=share(shader.fragmentShader)
    for(const name of names)delete shader.uniforms[name]
  }
  return {names,compile,before,update,get units(){return units}}
}
