// A layer of detail is drawn only within its reach of the player. Switched
// on and off a tile (or a ground square) at a time it pops: a whole tile's
// sills and mullions appear in one frame. Here the layer's material itself
// ends pixel by pixel: whole to its reach, then thinning out through a
// dither over FADE metres more, so detail comes in as the player nears it
// and the switch of the mesh, made past the end of that, is never seen.
import {Vector3} from 'three'

// Metres over which a layer thins out past its reach.
export const FADE = 30

const ANCHOR = 'void main(){'
// vPoint is the fragment's place in the world; islandReach the player's x
// and z and the layer's reach. To the reach everything; past it, through
// the metres of the fade, as many pixels as the distance leaves (a fixed
// screen pattern, so it does not crawl); then nothing.
const cut = `{float islandAway=length(vPoint.xz-islandReach.xy);
if(islandAway>islandReach.z){
float islandKeep=1.-(islandAway-islandReach.z)/${FADE}.;
if(islandKeep<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}}`

// Make a surface material (ctx.material) end past `reach` metres from the
// player. Before its first use. Returns the vector to keep the player's
// place in (x, z; the third is the reach), or null if the shader is not
// the surface shader this was written for (then the material is left as
// it is, and the layer shows as it did).
export function fading(material,reach) {
  if (!Number.isFinite(reach) || !material?.fragmentShader?.includes(ANCHOR) || !material.fragmentShader.includes('vPoint')) return null
  const value = new Vector3(0,0,reach)
  material.uniforms.islandReach = {value}
  material.fragmentShader = 'uniform vec3 islandReach;\n'+material.fragmentShader.replace(ANCHOR,ANCHOR+cut)
  material.needsUpdate = true
  return value
}
