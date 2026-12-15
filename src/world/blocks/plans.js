// Building, curtain material, street entrance, terrace aspect and depth,
// terrace level, principal cornice, shoulder, roof structure.
const lots={
  'Keep time':  ['Ledger',1,3,2,4.83,34.85,49.7,'arcade','belfry'],
  Glazing:      ['Lustre',4,2,1,5.42,43.82,64.2,'drum','orrery'],
  Gusset:       ['Clipper',2,2,3,5.3,72.7,93.5,'truss','monitor'],
  Sullivan:     ['Sullivan',3,1,0,4.7,53.64,68.7,'loggia','garden'],
  Outpost:      ['Outpost',5,2,3,5.1,56.5,75.8,'reeds','belfry'],
  'Grove hotel':['Grove',6,3,0,5.83,86.3,106.4,'loggia','spire'],
  'Split peak': ['Spindle',0,1,2,4.72,109.4,162.6,'split','vents'],
  Ward:         ['Wingate',3,3,1,3.91,56.4,70.45,'truss','machine'],
  'Back lot -2 0 2 north':['Yarn',2,2,0,5.76,51.2,65.8,'press','monitor'],
  'Back lot -2 0 1 south':['Marina',6,3,3,5.32,64.3,78.5,'arcade','spire'],
  'Back lot -2 0 2 south':['Juno',5,1,0,4.98,73.5,93.1,'reeds','belfry'],
  'Back lot 2 -1 2 north':['Moorings',0,2,2,4.34,28.2,41.5,'drum','garden'],
  'Back lot 2 -1 1 south':['Telegraph',3,3,0,4.5,38.5,52.9,'reeds','aerial'],
  'Back lot 2 0 2 north':['Yellowbird',1,2,0,4.16,48.4,75.7,'loggia','garden'],
  'Back lot 2 0 1 south':['Mercantile',5,0,3,5.75,69.1,90.3,'arcade','spire'],
  'Back lot 2 0 2 south':['Purslane',4,1,1,4.45,56.9,82.75,'truss','loft'],
  'Back lot -2 3 1 north':['Eyrie',0,2,3,4.86,57.25,72.7,'drum','loft'],
  'Back lot -2 3 3 north':['Cocoa',6,1,1,4.8,71.7,96.9,'press','machine'],
  'Back lot -2 3 1 south':['Lantern',4,0,0,5.34,98.6,147.5,'split','aerial'],
  'Back lot 0 3 2 north':['Charter',5,2,3,5.68,57.24,71.3,'reeds','belfry'],
  'Back lot 0 3 2 south':['Boxcar',1,0,1,5.47,58.4,80.25,'loggia','loft'],
  'Back lot 2 3 1 north':['Peaches',1,3,2,4.48,61.5,78.75,'arcade','garden'],
  'Back lot 2 3 3 north':['Jacquard',6,2,1,4.89,79.4,99.9,'press','monitor'],
  'Back lot 2 3 1 south':['Rutherford',2,0,3,5.2,70.67,96.1,'truss','aerial']
}
export const normals=[[0,1],[1,0],[0,-1],[-1,0]]
export function design(r) {
  const a=lots[r.id]
  if(!a)return null
  const [name,sort,front,side,cut,level,top,model,cap]=a
  const [nx,nz]=normals[side]
  const length=nx?r.d:r.w, depth=nx?r.w:r.d
  const offset=name==="Outpost"?3.19:((r.seed%3)-1)*Math.min(2.2,length*.1)
  const scene={r,name,w:Math.min(length*.616,11),d:cut-1.25,
    x:r.x+nx*(depth-cut)*.5+nz*offset,
    z:r.z+nz*(depth-cut)*.5-nx*offset,
    y:level,yaw:side*Math.PI*.5,sort}
  return {name,sort,front,side,cut,level,top,model,cap,scene}
}
