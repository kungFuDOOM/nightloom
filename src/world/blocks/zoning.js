// Street cornice, tint and whether the lot has its own tower plan.
const elevations={
  Baths:[11.5,0x9d5553,true],
  'Pine crate':[21,0x92654d],
  Cooperage:[7.75,0x9e6b4d],
  Wick:[19.2,0x825d65,true],
  'Old ferry':[6.5,0xae6756,true],
  Launch:[11.15,0x486272],
  Launderers:[26.5,0xc79766],
  'Ice works':[17.7,0x6e6864],
  Alterations:[7.5,0xb88d73],
  Lace:[12.9,0x885c50,true],

  'The dye works':[5.6,0x8d5152,true],
  'The sparrows':[1.3,0xa84944],
  January:[17.5,0x914e59,true],
  Carbon:[26.6,0x554853,true],
  'Wide awake':[13.2,0x826866],
  Barley:[20.5,0x9f524d],
  Alhambra:[11.2,0xd2ab85,true],
  Marlowe:[2.9,0x804d57],
  Page:[-.7,0x9a554a],
  Upstairs:[5.9,0xab7758],
  Dyehouse:[18.6,0x58616d,true],
  'Paper rolls':[31.3,0x995955],
  Pantry:[21.1,0xae7a56],
  'Machine parts':[15.2,0x645c6e,true],

  'The copper bay':[5,0xa04f47],
  'Night owl':[5.7,0xccab8a],
  Turner:[8,0x754953,true],
  Citrus:[22.45,0x984f43],
  Copley:[29.2,0xba8655],
  'Glass studio':[13.35,0x829093,true],
  'Small hours':[4.2,0x9a5753],
  'Keep time':[19.8,0x905748,true],
  'Clock cafe':[-2.2,0x995f58],
  'Town hall':[12,0xc89e75],
  'Horse car':[18.75,0x5d5259],

  Glazing:[7.5,0xa35248,true],
  Gusset:[18.7,0x805863,true],
  'Side B':[32.9,0x8d4e4d],
  'Hot rods':[22.45,0xa27954],
  Sullivan:[30.8,0x94614a,true],
  Bandshell:[19.7,0xce9467],
  'The tailor':[32,0x70424e,true],
  Bandbox:[14.5,0x996959],
  Ballroom:[29.6,0xb27b69,true],
  'The Arbour':[16.75,0x7e575b],
  Shortwave:[22.7,0xcc8653,true],

  Outpost:[26.8,0xb5967a,true],
  Flour:[24.7,0x904850],
  'Grove hotel':[27.25,0xb7744d,true],
  Marble:[41.5,0xceb99b,true],
  Sable:[37.25,0xa15358],
  'Sable annex':[16.8,0x714954],
  'Split peak':[41.2,0xb08469,true],
  Ward:[29.85,0x9f6452,true],
  Mezzanine:[34.25,0xa85a52],
}

const fringe={
  '-2 -1':[[4],[6],[12],[6],[15,0xbf7b54,true]],
  '-2 0':[[11,0x8b454b],[24,0x8b5d47,true],[16.2,0x75595d],
    [19.3,0x965855,true],[34.1,0x5c646c,true]],
  '2 -1':[[12.3,0x768380],[9.4,0x7a5364,true],[23.55,0xa66255],
    [13.6,0x846265,true],[10.3,0x965352]],
  '2 0':[[26.1,0x935344],[17.2,0xbd9561,true],[19.2,0x4f656c],
    [21.7,0xb78a63,true],[25.5,0x90434c,true]],
  '-2 3':[[25.25,0xa4644d,true],[18,0x744756],[36.55,0x945e52,true],
    [28.65,0x935848,true],[24.95,0xa66b47]],
  '0 3':[[21.7,0x667074],[24.5,0x8c5249,true],[34.5,0x9c5e4b],
    [33.5,0xb57a5a,true],[18.5,0x64555e,true]],
  '2 3':[[35.7,0x686566,true],[19.6,0x9f6650],[31.3,0x9a7757,true],
    [29.9,0x81575e,true],[36.6,0xb78562,true]]
}

export function additions(r,k,n,i) {
  const a=elevations[r.id]||fringe[k+' '+n]?.[i]
  if(!a) return
  const [top,color,tower]=a
  r.top=top
  if(color) r.color=color
  if(tower) {
    r.tower=true
    r.stack=r.tank=false
  }
}
