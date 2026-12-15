import { BufferAttribute, CanvasTexture, DynamicDrawUsage, Vector4 } from 'three'
import { Batch } from '../batch.js'
import { walkY } from '../street/map.js'

export const coreRange = 307, avenueRange = 123, overlap = 34

// A shoulder camera can look past the player. Aim at the torso itself,
// sharing one direction and reach across leaves, stems and both districts.
export function sightline(ctx) {
  const axis = new Vector4()
  ctx.tick((t,dt,camera,p)=>{
    const a = ctx.actor?.root.position ?? p, b = camera.position
    axis.set(a.x-b.x,a.y+1-b.y,a.z-b.z,0)
    const reach = Math.max(.001,axis.length())
    axis.divideScalar(reach)
    axis.w = reach
  })
  return (...meshes)=>{
    for (const {material} of meshes) {
      material.uniforms.treeArm = {value:axis}
      material.fragmentShader = 'uniform vec4 treeArm;\n'+material.fragmentShader
    }
  }
}

// Let the edges of the painted sprays break up the opening. Widen at
// the lens, then taper to a tall oval and stop at the player. Leave the
// solid lower trunks, enamel tags and fallen leaves on the kerb intact.
const passage = `
    if (dist < treeArm.w + 1.7) {
      vec3 ray = p-cameraPosition;
      float along = dot(ray,treeArm.xyz);
      float t = clamp(along/treeArm.w,0.,1.);
      vec3 side = ray-treeArm.xyz*along;
      side.y *= .73-.24*t;
      float margin = length(side)-(.38+.23*t);
      float gap = min(dist-.93,max(margin,along-treeArm.w+.06));
      float brush = clamp(.27*(mark.r-.55)+.47*wash+.12*chisel,-.09,.09);
      float cover = smoothstep(-.14,.14,gap+brush);
      float crown = smoothstep(2.4,3.6,p.y-(${walkY}));
      float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      if ((1.-cover)*crown > grain) discard;
    }
`

// A screen of ink dots dissolves one drawing into the other across the
// width of a street. The two meshes cover complementary samples.
export function transition(start,close=true) {
  return `
    float threshold = float(${start});
    float stipple = fract(dot(floor(gl_FragCoord.xy),vec2(.385,.713)));
    ${close ? passage : ''}
    if (smoothstep(threshold,threshold+${overlap}.,dist) ${close ? '>' : '<='} stipple) discard;
  `
}

// Across the water the island is painted in a cooler range than the
// local haze. Bring the trees into that same shadow with the facades.
export const waterfront = `
  if (p.z < -590. && dist > 166.) {
    float span = length(p.xz-cameraPosition.xz);
    float west = smoothstep(.085,.62,(cameraPosition.z-p.z)/max(.1,span));
    float dusk = smoothstep(166.,545.,span)*west;
    vec3 indigo = mix(vec3(.195,.146,.269),vec3(.108,.137,.262),night);
    vec3 outline = indigo+min(lit,vec3(1.))*vec3(.24,.20,.17);
    float veil = .85-.35*pow(peak,27.);
    gl_FragColor = vec4(mix(air(max(lit,vec3(.002)),p),outline,dusk*veil),alpha);
    return;
  }
`

// Paint elevations along the kerb, across it and down into the crown.
// The source is the same branching structure and the same washes used
// at eye level. The profiles also give the distant trees their shadows.
export const border = 3
const axes = [['x','y'],['z','y'],['x','z']]

function project(brush,image,model,axis,offsetX,offsetY,tile) {
  const [u,v] = axes[axis], {box,size} = model
  const du = 'xyz'.indexOf(u), dv = 'xyz'.indexOf(v)
  const kx = (tile-2*border)/size[u], ky = (tile-2*border)/size[v]
  const x = (p,i)=>border+(p.getComponent(i,du)-box.min[u])*kx
  const y = (p,i)=>border+(box.max[v]-p.getComponent(i,dv))*ky
  brush.save()
  brush.translate(offsetX,offsetY)
  brush.beginPath()
  brush.rect(1,1,tile-2,tile-2)
  brush.clip()

  // Follow each limb once with a tapering pen. At this scale the facets
  // of the bark would cover the same handful of pixels many times over.
  brush.strokeStyle = '#493242'
  brush.lineCap = 'round'
  for (const [points,radii] of model.branches) {
    for (let i=1;i<points.length;i++) {
      const a = points[i-1], b = points[i]
      brush.lineWidth = .49+kx*(radii[i]+radii[i-1])
      brush.beginPath()
      brush.moveTo(border+(a[u]-box.min[u])*kx,border+(box.max[v]-a[v])*ky)
      brush.lineTo(border+(b[u]-box.min[u])*kx,border+(box.max[v]-b[v])*ky)
      brush.stroke()
    }
  }

  const {position,uv} = model.crown.attributes
  for (let i=0;i<position.count;i+=4) {
    // Stop at the loose leaves, printed either in the foot of the
    // sheet or in the smaller cell beside the inventory tags.
    if (uv.getY(i)<.16 || (uv.getY(i)>.833 && uv.getX(i)>.799)) break
    // Project the two wings separately. Average opposite edges to keep
    // the direction of the curl even through a very foreshortened view.
    const flip = uv.getX(i)>uv.getX(i+1)
    const a = flip?i+2:i+3, b = flip?i+3:i+2, c = flip?i:i+1, d = flip?i+1:i
    const sx = uv.getX(a)*image.width, sy = (1-uv.getY(a))*image.height
    const sw = uv.getX(b)*image.width-sx, sh = (1-uv.getY(d))*image.height-sy
    const ax=x(position,a), ay=y(position,a), bx=x(position,b), by=y(position,b)
    const cx=x(position,c), cy=y(position,c), dx=x(position,d), dy=y(position,d)
    brush.save()
    brush.transform((bx+cx-ax-dx)*.5,(by+cy-ay-dy)*.5,
      (dx+cx-ax-bx)*.5,(dy+cy-ay-by)*.5,
      (3*ax+bx+dx-cx)*.25,(3*ay+by+dy-cy)*.25)
    brush.drawImage(image,sx,sy,sw,sh,0,0,1,1)
    brush.restore()
  }
  brush.restore()
}

export function print(models,image,tile) {
  // Filter the leaf studies once at their approximate projected scale.
  const sheet = document.createElement('canvas')
  sheet.width = image.width/8
  sheet.height = image.height/8
  const ink = sheet.getContext('2d',{willReadFrequently:true})
  ink.imageSmoothingQuality = 'medium'
  ink.drawImage(image,0,0,sheet.width,sheet.height)
  const canvas = document.createElement('canvas')
  canvas.width = models.length*tile
  canvas.height = tile*3
  const brush = canvas.getContext('2d',{willReadFrequently:true})
  for (let i=0;i<models.length;i++) {
    for (let j=0;j<3;j++) project(brush,sheet,models[i],j,i*tile,tile*j,tile)
  }
  const texture = new CanvasTexture(canvas)
  texture.name = 'Avenue trees • elevations'
  return texture
}

export function distant(ctx,models,trees,palette,shadowCount) {
  const tile = ctx.borough && !ctx.low ? 104 : 72
  const map = print(models,palette.map.image,tile)
  const batch = new Batch()
  const range = new Uint16Array(12*trees.length)
  for (const {model,matrix,color,index,start} of trees) {
    range.fill(start,index*12,index*12+12)
    const {box:{min:a,max:b}} = models[model], y = b.y*.73
    batch.push(matrix)
    const h = border/tile
    const l = (model+h)/models.length, r = (model+1-h)/models.length
    function plane(row,p,q,s,t) {
      const bottom = 1-(row+1-h)/3, top = 1-(row+h)/3
      batch.quad(p,q,s,t,{color,kind:'leaf',glow:.065},[[l,bottom],[r,bottom],[r,top],[l,top]])
    }
    plane(0,[a.x,0,0],[b.x,0,0],[b.x,b.y,0],[a.x,b.y,0])
    plane(1,[0,0,a.z],[0,0,b.z],[0,b.y,b.z],[0,b.y,a.z])
    plane(2,[a.x,y,a.z],[b.x,y,a.z],[b.x,y,b.z],[a.x,y,b.z])
    batch.pop()
  }
  const mesh = batch.build(ctx,{
    name:'Avenue trees • distant',map,alphaTest:.2,shadow:shadowCount>0,
    bendDecl:'attribute float reach; varying float profileRange;',
    bend:'profileRange=reach;'+palette.bend,
    finish:transition('profileRange',false)+(ctx.crossing===true ? waterfront : '')
  })
  mesh.material.fragmentShader = 'varying float profileRange;\n'+mesh.material.fragmentShader
  const g = mesh.geometry, index = g.index.setUsage(DynamicDrawUsage)
  g.setAttribute('reach',new BufferAttribute(range,1))
  // The core still casts its full branching shadows during the bake.
  g.setDrawRange(0,shadowCount*18)
  const all = index.array.slice()
  return visible=>{
    let n = 0
    for (const tree of visible) {
      const start = tree.index*18
      for (let j=start;j<start+18;j++) index.array[n++] = all[j]
    }
    g.setDrawRange(0,n)
    index.clearUpdateRanges()
    if (n) {
      index.addUpdateRange(0,n)
      index.needsUpdate = true
    }
  }
}
