import { row, court, hotel, hall, printYard, parkWall } from './press/streets.js'
import { shaft, curve, parallels } from './press/slabs.js'
import { exchange, printing, relay } from './press/works.js'
import { basilica, parish, carillon } from './press/spires.js'
import { oriole, quartet } from './press/theatres.js'

// Read each street from the quiet low end at k=-11 to the offices and
// theatres towards the centre at k=-3. The empty parcels are public parks.
const streets = [
  [
    printYard(1,'print',49,1), row(0,'oak',39,2), hall(3,'currant',62),
    printYard(0,'apricot',87,3), parallels(1,'dusk',108), hotel(0,'cane',137,2),
    shaft(3,'bottle',167,2), printYard(0,'print',112,1), shaft(0,'lilac',211,1)
  ],
  [
    row(2,'bay',36,4), hotel(1,'oak',55,3), printYard(2,'bottle',63,2),
    court(3,'currant',59,3,'CEDAR'), shaft(0,'apricot',123,3), exchange,
    hall(2,'bay',111,1), relay, curve(1,'lilac',174,1)
  ],
  [
    printYard(0,'currant',46), row(3,'oak',29), null,
    parkWall(1,'oak',43,'playground'), hotel(0,'bottle',102,1), printing,
    parallels(2,'apricot',126,1), curve(2,'bay',155), shaft(3,'print',143,2)
  ],
  [
    row(1,'print',43,3), hall(0,'cane',58,2), basilica,
    row(1,'oak',51,1), court(2,'currant',79,2,'HELEN'), carillon,
    null, quartet, shaft(2,'cane',164)
  ],
  [
    court(0,'bay',57,1,'LARCH'), row(3,'bottle',41,4), parallels(1,'oak',66,3),
    hotel(0,'apricot',84,2), shaft(3,'lilac',126,1), hall(1,'bottle',92,3),
    row(0,'print',64,5), parallels(3,'bay',131,2), curve(0,'dusk',129,3)
  ],
  [
    row(2,'oak',31,1), parish(3), row(2,'cane',36,3),
    oriole, printYard(2,'currant',71,2), court(0,'lilac',73,0,'LILAC'),
    curve(3,'bottle',107,2), row(0,'bay',65,4), hotel(3,'oak',118)
  ],
  [
    hotel(1,'lilac',49,1), printYard(2,'oak',48), court(3,'print',54,2,'TEAK'),
    row(1,'currant',37,2), hotel(3,'bay',78,3), parallels(2,'apricot',97,1),
    printYard(1,'bottle',67,1), hall(0,'cane',89,2), shaft(3,'dusk',105,3)
  ],
  [
    printYard(0,'apricot',28,3), row(3,'currant',41,5), hotel(2,'cane',86),
    row(2,'oak',33), parkWall(3,'print',54,'ballpark'), null,
    row(1,'cane',49,3), court(2,'bottle',83,1,'GARDEN'), row(2,'lilac',44,1)
  ],
  [
    parish(0), row(1,'bay',25,2), hall(0,'currant',36,3),
    row(2,'cane',29), printYard(3,'print',56,1), row(0,'bottle',39,4),
    hotel(0,'oak',51,2), row(3,'apricot',38,5), court(1,'bay',76,3,'CLIFF')
  ]
]

export function press(p) {
  streets[p.n-8][p.k+11]?.(p)
}
