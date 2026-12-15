import {station} from './fresco/radio.js'
import {hang} from './fresco/hang.js'
export {frescoMaterial} from './fresco/atlas.js'

// A few old trades bought space at both ends of the island. All of
// the figurative murals have a single address. Last two coordinates
// give the preferred wall normal, e.g. a broad view from the river.
const avenues=[
  [
    [0,'canvas'],[1,'lift',1],[2,'salt',0,1],[3,'flour'],[5,'eye',1],
    [7,'heron',0,1],[8,'coral',0,1],[9,'rent',1],[14,'lift',0,1],[15,'canvas',-1]
  ],[
    [0,'eye'],[2,'claw',0,1],[5,'canvas'],[6,'rent'],[8,'lift',0,1],
    [9,'salt',-1],[10,'flour',1],[14,'eye',0,1]
  ],[
    [0,'liner',0,1],[3,'hose'],[5,'cable'],[7,'vigil',0,1],[8,'assay'],
    [10,'steps',-1],[11,'wax',0,1],[12,'rio',-1],[14,'keys']
  ],[
    [1,'rent',1],[2,'luna',0,1],[4,'lift'],[5,'assay'],[7,'courier',1],
    [9,'hose',1],[12,'dancer',0,1],[14,'cable'],[15,'sway',-1]
  ],[
    [0,'time'],[3,'cable',0,1],[4,'pearl',1],[7,'ink',0,1],[8,'rent'],[9,'alto',1],
    [10,'keys',-1],[11,'steps',0,1],[12,'encore',1],[13,'wax',1],[15,'hose',-1]
  ],[
    [1,'hose'],[3,'time'],[6,'assay',0,1],[9,'time'],[11,'valse',0,1],
    [14,'avery',-1],[15,'keys',-1]
  ]
]

export function fresco(p){
  for(const m of p.masses)if(m.radio&&m.mural)station(p,m)
  for(const [k,key,x,z] of avenues[p.n]??[])if(p.k===k)hang(p,key,x,z)
}
