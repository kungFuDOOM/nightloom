// Walking and waiting silhouettes. All dimensions are relative to the
// same adult dress form, before the last adjustment for height.
const forms = {
  reed:  [.159,.082,.80,.86,.90,.91],
  arch:  [.166,.099,.95,.93,.89,.97],
  lean:  [.179,.086,.91,.88,.93,1],
  spar:  [.205,.095,1.05,1,1.03,1.02],
  full:  [.192,.112,1.18,1.2,1.19,1.09],
  broad: [.215,.104,1.12,1.14,1.13,1.07]
}

// Coat, scarf or collar, trousers, second fabric, carryall and shoe leather.
// The common palette lets the same cut of coat read differently block to block.
const swatches = [
  [0xad423f,0xf6af73,0x36293e,0xffeed4,0x3d485e,0x4c3440],
  [0x335270,0xdf8352,0x422e42,0xbaafa7,0xb37a57,0x30273c],
  [0xd1aa86,0x674875,0x50354a,0xfcead0,0x77404b,0x774744],
  [0x347b79,0xd7a252,0x403440,0xd8ddc3,0x67354a,0x422f3b],
  [0x332841,0xb14049,0x514452,0xeab98f,0x4c6a80,0x362735],
  [0x754454,0xe09a82,0x3b3850,0xe4bc98,0x81443e,0x372f42],
  [0x435968,0x94a6aa,0x58433d,0xe6d9cb,0xc16840,0x573947],
  [0xb56847,0x253553,0x3c3545,0xdda660,0x316276,0x4b3846],
  [0x4c3c5c,0x77aaa4,0x292739,0xf1c296,0xbd7547,0x393045],
  [0x718576,0x863444,0x552f3c,0xe1c798,0x392a40,0x5f3539],
  [0xd09438,0x453047,0x283556,0xead5ad,0x515669,0x523339],
  [0x718abd,0xd4d4cd,0x3d2a39,0x303048,0x883b41,0x332841],
  [0x983f53,0x254653,0x454563,0xdebdb4,0xd0a26a,0x562e3b],
  [0x306581,0xd1a086,0x9c7455,0xfdf0d6,0x753742,0x432e45],
  [0x443940,0xce4640,0x35314b,0xd3c4a6,0x997554,0x302939],
  [0xada8ab,0x505771,0x313d53,0x802e48,0xb29167,0x332a3f]
]

export const cloth=1, trim=2, jeans=3, lining=4, leather=5, boots=6, skin=7, hair=8, sole=9
export const ink=0x221c2d, brass=0xffc379, ecru=0xffedcf

function cut(name, shape, height, complexion, dye, style, coat, pants, prop, colors, options={}) {
  const [shoulder,hip,girth,depth,sleeve,head]=forms[shape]
  return {name,shoulder,hip,girth,depth,sleeve,head,height,complexion,dye,style,coat,pants,prop,
    colors, ...options}
}

export const cast=[
  cut('Printer','lean',1.035,0xbe7558,0xd2baae,'swept','mac','tailored','coffee',[1,2,5,3],{specs:true,moustache:true,finish:'peacoat',cupSide:-1}),
  cut('Ceramist','arch',.96,0x915049,0x382437,'knots','wrap','tucked','tote',[3,0,7,8],{hoops:true,lip:true,finish:'sash'}),
  cut('Editor','reed',.968,0xf2b385,0x662d38,'bob','jumper','wide','phone',[12,10,8,3],{specs:true,lip:true,finish:'raglan'}),
  cut('Bicycle courier','broad',.99,0xbf6748,0x271f2f,'beanie','quilt','rolled','pack',[6,7,4,11],{beard:true,finish:'mountain'}),
  cut('Cellist','spar',1.048,0x83433a,0x221626,'fade','coat','tailored','case',[1,4,6,9],{specs:true,finish:'notch'}),
  cut('Tailor','reed',1.014,0xe29267,0x312436,'wave','mac','wide','tote',[12,15,7,9],{lip:true,finish:'swing'}),
  cut('Barista','lean',.98,0xe59c68,0x412638,'cap','varsity','rolled','phone',[1,9,7,0],{finish:'varsity'}),
  cut('Radio host','arch',.985,0x834038,0x2f2133,'cloud','varsity','wide','coffee',[10,11,12,15],{lip:true,hoops:true,finish:'cropped'}),
  cut('Librarian','full',.94,0xd48867,0xa9a5af,'chignon','wrap','tucked','none',[5,8,9,2],{lip:true,specs:true,finish:'cape'}),
  cut('Fisherman','broad',1.038,0x964938,0x3f2f3b,'watch','jumper','tailored','none',[14,7,13,5],{beard:true,finish:'cable'}),
  cut('Student','reed',.971,0xeaa575,0x392431,'pompom','quilt','tucked','pack',[0,15,3,5],{lip:true,finish:'cropped'}),
  cut('Carpenter','spar',1.025,0xeda17d,0x884134,'crest','varsity','rolled','none',[4,6,13,2],{beard:true,finish:'raglan'}),
  cut('Architect','lean',.99,0xab6149,0x3a2930,'fade','coat','tailored','phone',[2,8,14,1],{moustache:true,finish:'slim'}),
  cut('Jazz singer','arch',1.013,0x633139,0x291c2a,'roll','coat','tucked','none',[4,12,6,3],{hoops:true,lip:true,finish:'evening'}),
  cut('Regular','spar',1.025,0xdb916c,0x4d3a40,'flat','jumper','tailored','paper',[5,6,8,14],{specs:true,finish:'vest'}),
  cut('Baker','full',.98,0x96503f,0x342335,'cap','apron','tailored','none',[4,6,9,12],{moustache:true,finish:'denim'}),
  // A second fitting for the outlying neighbourhoods. A head can wear
  // another cut or go hatless without allocating a second portrait sheet.
  cut('Distance coach','reed',.973,0x915049,0x302131,'knots','track','slim','none',[3,12,1,4],
    {portrait:1,lip:true,finish:'stripe'}),
  cut('Copy editor','lean',1.006,0xeaa575,0x482031,'shag','jumper','wide','coffee',[3,5,8,13],
    {portrait:10,lip:true,finish:'rib'}),
  cut('Record seller','spar',1.042,0xbe7558,0x402c33,'cap','varsity','tailored','coffee',[6,11,0,3],
    {portrait:0,finish:'collegiate'}),
  cut('Sprinter','spar',1.05,0x83433a,0x2d2038,'fade','track','slim','none',[14,3,0,1],
    {portrait:4,finish:'stripe'}),
  cut('Poet','reed',.938,0x915049,0x232035,'ringlets','jumper','wide','paper',[12,7,8,9],
    {portrait:1,specs:true,finish:'turtle'}),
  cut('Florist','arch',.995,0xf2b385,0x773835,'bun','mac','tucked','tote',[10,6,15,9],
    {portrait:2,flowers:true,lip:true,finish:'trench'}),
  cut('Confectioner','arch',.932,0xe29267,0x3a2534,'kerchief','apron','wide','none',[3,4,12,14],
    {portrait:5,lip:true,finish:'bib'}),
  cut('Watchmaker','broad',1.032,0x964938,0x342236,'watch','jumper','rolled','none',[14,10,5,6],
    {portrait:9,specs:true,beard:true,finish:'vest'}),
  cut('Curator','arch',.973,0x834038,0x2d2134,'bun','quilt','tucked','none',[7,6,11,4],
    {portrait:7,lip:true,hoops:true,finish:'mountain'}),
  cut('Lecturer','lean',1.031,0xbe7558,0xd4b29e,'professor','jumper','tailored','none',[9,8,0,3],
    {portrait:0,specs:true,moustache:true,finish:'elbow'}),
  cut('Balladeer','spar',1.042,0x964938,0x332336,'flat','jumper','rolled','guitar',[3,7,14,6],
    {portrait:9,beard:true,finish:'cable'}),
  cut('Songwriter','lean',.992,0xeaa575,0x733036,'wave','varsity','wide','guitar',[12,2,3,9],
    {portrait:10,lip:true,finish:'cropped'})
]
export const boroughCount=cast.length

// Around the box offices the last few members of the audience are finding
// their tickets.
cast.push(
  cut('Auctioneer','spar',1.042,0xdb916c,0x684334,'felt','coat','tailored','case',[4,1,6,2],
    {portrait:14,specs:true,finish:'double'}),
  cut('Contralto','arch',1.011,0x633139,0x261d34,'wave','wrap','tucked','clutch',[12,2,4,3],
    {portrait:13,hoops:true,lip:true,finish:'sash'}),
  cut('Subscriber','reed',.976,0xe29267,0xdcb186,'kerchief','mac','wide','ticket',[1,6,12,15],
    {portrait:5,lip:true,finish:'swing'}),
  cut('Deckhand','broad',1.047,0xbf6748,0x412b35,'cap','quilt','rolled','tote',[3,10,5,4],
    {portrait:3,beard:true,finish:'deck'}),
  cut('Archivist','lean',1.013,0x83433a,0x281e30,'felt','coat','tailored','ticket',[8,2,9,5],
    {portrait:4,finish:'slim'}),
  cut('Window dresser','arch',.957,0x915049,0x322136,'beret','coat','wide','clutch',[2,8,5,0],
    {portrait:1,lip:true,specs:true,finish:'sailor'})
)

export function palette(design, choice) {
  const d=cast[design], c=swatches[d.colors[choice]]
  const trainer=d.pants!=='tailored'&&d.pants!=='tucked'
  return [0xffffff,...c,d.complexion,d.dye,trainer ? 0xe4c9af : 0x241e30]
}

// Cast a group once, after furnishing the block. Keep performers, vendors
// and the theatre bill in their assigned roles. Walkers can pass anyone
// on the two circuits. Seated neighbours only need to differ locally.
const pedestrians=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,17,18,23,24,25,28,29,30,31,32,33]
const localRoles=new Set(['walk','wait','talk','sit','watch','cafe'])
export function ensemble(people,crossing){
  const fixed=[],standing=[],walking=[]
  for(const a of people){
    if(a.audience||a.arriving||a.design===21||!localRoles.has(a.role))fixed.push(a)
    else if(a.route)walking.push(a)
    else standing.push(a)
  }
  // Reserve future walkers so a substitution never takes the next
  // person's design. Keep the original scale, timing and path. Each
  // new design supplies its complete skeleton, hand grips and props.
  const reserved=new Set(walking.map(a=>a.design))
  for(const a of standing.concat(walking)){
    const nearby=a.route?fixed:fixed.filter(b=>!b.route&&
      (a.x-b.x)**2+(a.z-b.z)**2+(a.y-b.y)**2<8**2)
    const same=id=>nearby.some(b=>b.design===id)
    const similar=id=>nearby.some(b=>cast[b.design].style===cast[id].style&&cast[b.design].coat===cast[id].coat)
    const first=a.design,d=cast[first]
    if(same(first)||!a.route&&similar(first)){
      let best=Infinity
      for(const id of pedestrians){
        if(!crossing&&id>=boroughCount||a.route&&reserved.has(id)||same(id))continue
        const q=cast[id]
        if(!a.route&&q.prop!==d.prop)continue
        if(a.seatHeight!==undefined&&(q.coat==='wrap'||q.coat==='mac'||q.finish==='evening'))continue
        const score=(q.prop===d.prop?0:3)+(similar(id)?2:0)+Math.abs(q.height-d.height)+.31*Math.abs(q.girth-d.girth)
        if(score<best){a.design=id;best=score}
      }
    }
    if(first!==a.design||nearby.some(b=>b.dyes[1]===a.dyes[1]&&(!a.route||cast[b.design].coat===cast[a.design].coat))){
      let best=Infinity,selected=0
      for(let j=0;j<4;j++){
        const i=(j+Math.floor(a.seed*13))%4,color=swatches[cast[a.design].colors[i]][0]
        let score=0
        for(const b of nearby)if(b.dyes[1]===color){
          score+=a.design===b.design?1000:cast[b.design].coat===cast[a.design].coat?
            (cast[b.design].style===cast[a.design].style?100:10):1
        }
        if(score<best){selected=i;best=score}
        if(!score)break
      }
      a.dyes=palette(a.design,selected)
    }
    fixed.push(a)
  }
}
