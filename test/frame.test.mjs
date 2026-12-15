import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {members,maps,layout,declaration,share,frameBlock} from '../src/render/frame.js'
import {aerial} from '../src/render/aerial.js'
import {shadowCode} from '../src/render/shadows.js'

const read=name=>readFileSync(new URL('../src/render/'+name,import.meta.url),'utf8')
const fragment=read('wash.frag').replace('/* aerial */',aerial).replace('/* shadows */',shadowCode)
const vertex=read('wash.vert')

// Every plain uniform a shader declares, as name -> 'type' or 'type[n]'.
function declared(source){
  const found=new Map()
  for(const [,type,list] of source.matchAll(/\buniform\s+((?:(?:highp|mediump|lowp)\s+)?\w+)\s+([^;{}]+);/g)){
    for(const item of list.split(',')){
      const [,name,count='']=item.trim().match(/^(\w+)(\[\d+\])?$/)
      found.set(name,type.replace(/^(highp|mediump|lowp)\s+/,'')+count)
    }
  }
  return found
}

test('the block is laid out by the std140 rules',()=>{
  const {fields,size}=layout()
  const at=Object.fromEntries(fields.map(f=>[f.name,f.offset]))
  assert.equal(at.lantern,0)
  assert.equal(at.flare,96,'six rows of sixteen bytes')
  assert.equal(at.frameProjection,288)
  assert.equal(at.frameView,352,'a mat4 takes four rows')
  assert.equal(at.solar_axes,416)
  assert.equal(at.solar_cityScale,464,'a mat3 takes three rows')
  assert.equal(at.time,476,'a float sits in the fourth place of a vec3')
  assert.equal(at.frameEye,544)
  assert.equal(at.lightCount,556)
  assert.equal(at.mist,560)
  assert.equal(at.solar_expanded,576)
  assert.equal(size,592)
  for(const f of fields){
    if(['vec3','vec4','mat3','mat4'].includes(f.type))assert.equal(f.offset%16,0,f.name)
    else assert.equal(f.offset%(f.type==='vec2'?8:4),0,f.name)
  }
  const ends=fields.map(f=>f.offset+f.step*(f.count||1))
  for(let i=1;i<fields.length;i++)assert.ok(fields[i].offset>=ends[i-1],fields[i].name+' overlaps')
  assert.deepEqual(layout([['float','a'],['vec3','b'],['vec2','c'],['float','d'],['vec4','e',2],['int','f']]).fields.map(f=>f.offset),
    [0,16,32,40,48,80])
})

test('the block and the plain uniforms it replaces agree',()=>{
  const plain=new Map([...declared(vertex),...declared(fragment)])
  const view={frameProjection:'projectionMatrix',frameView:'viewMatrix',frameEye:'cameraPosition'}
  for(const [type,name,count] of members){
    // The view keeps the names the renderer declares for it.
    if(view[name]){
      assert.ok(declaration.includes(`#define ${view[name]} ${name}\n`),name)
      continue
    }
    assert.equal(plain.get(name),type+(count?`[${count}]`:''),name+' is declared the same way without the block')
  }
  const inVertex=declared(vertex)
  for(const [name,type] of inVertex)if(plain.has(name))assert.equal(plain.get(name),type)
})

test('a shader gives up its own declarations of the shared values and keeps the rest',()=>{
  for(const source of [vertex,fragment]){
    const shared=share(source)
    assert.ok(shared.startsWith(declaration))
    const left=declared(shared.slice(declaration.length))
    for(const [,name] of members)assert.ok(!left.has(name),name)
    const before=declared(source)
    for(const [name,type] of before){
      if(!members.some(m=>m[1]===name))assert.equal(left.get(name),type,name+' is kept')
    }
    assert.equal(shared.slice(declaration.length).split('\n').length,source.split('\n').length,'line numbers are kept')
  }
  assert.equal(share('uniform float time, wind, own; uniform vec3 sun;uniform vec4 lantern[6], mine[2];\nvoid main(){}'),
    declaration+'uniform float own; uniform vec4 mine[2];\nvoid main(){}')
  assert.equal(share('uniform sampler2D card;'),declaration+'uniform sampler2D card;')
})

test('the textures that keep their own units are the ones every surface reads',()=>{
  const plain=declared(fragment)
  assert.deepEqual(maps.map(name=>plain.get(name)),
    ['sampler2D','sampler2DArray','sampler2DShadow','sampler2DShadow','sampler2DShadow','sampler2DShadow'])
  for(const name of maps)assert.ok(!members.some(m=>m[1]===name),name+' is a texture, not a member of the block')
  const left=declared(share(fragment).slice(declaration.length))
  for(const name of maps)assert.ok(left.has(name),name+' stays a uniform of the shader')
})

test('without a graphics context the plain uniforms stay',()=>{
  assert.equal(frameBlock({u:{},scene:{}}),null)
  assert.equal(frameBlock({u:{},scene:{},renderer:{getContext:()=>({})}}),null)
})
