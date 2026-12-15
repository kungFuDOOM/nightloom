import { copper, course, rib, shade, stone } from './masonry.js'
import { flue, mast, plant, reserve } from './industry.js'
import { ballroom, parapet, skylight, veranda } from './pavilions.js'

// Set out after the main halls, before the smaller water tanks and service
// rooms. Identify roofs by their surveyed elevation, independent of how many
// shoulder wings or daylight stores are under them.
export function skyline(p) {
  const key=p.k*100+p.n
  const at=y=>p.masses.find(m=>m.top===y)
  function penthouse(y,l,a,r,c,top,type,color,more={}) {
    const parent=at(y)
    reserve(parent,(l+r)*.5,(a+c)*.5,r-l,c-a)
    const m=p.mass(l,a,r,c,top,type,color,{base:y,roof:false,mural:false,...more})
    p.draw(220,b=>course(b,m,top-.218,.34,.315,type==='mill'?shade:stone))
    p.draw(125,b=>course(b,m,top-.458,.164,.213,type==='mill'?rib:shade))
    return m
  }
  switch (key) {
    case 508:
      parapet(p,at(32.6))
      break
    case 608:
      flue(p,at(19.2),42.8,6.3,13.8,1.53)
      break
    case 908:
      skylight(p,at(117.6),16.8,32.4,14.4,8.6,2.68)
      break
    case 1108:
      veranda(p,at(62.8),40,16,13.4,6.5,rib)
      break
    case 509:
      veranda(p,at(93.1),17.2,41.3,15.4,7.2)
      parapet(p,at(93.1))
      break
    case 909:
      mast(p,at(71.1),42.8,14.3,14.8,true)
      break
    case 1109:
      veranda(p,at(37.8),42,46,14.4,6.7)
      break
    case 510:
      mast(p,at(160.4),15.1,26.8,21.4)
      veranda(p,at(105.7),15.5,11.7,13.2,6.7,rib)
      parapet(p,at(105.7))
      break
    case 710:
      parapet(p,p.masses.find(m=>m.top===17.82 && m.w>40))
      break
    case 810:
      skylight(p,at(87.8),13.8,27.1,12.8,27.2,3.41)
      break
    case 1010:
      veranda(p,at(43.8),13,47.2,15.3,6.8)
      mast(p,at(94.1),13,17,16.8)
      break
    case 1110:
      penthouse(32.5,4.4,8.1,16.6,19,38.9,'suite',0xb18c72,{cut:1.7})
      break
    case 511:
      skylight(p,at(39.2),16.8,12.4,17.5,11.6,3.6)
      break
    case 611:
      veranda(p,at(34.5),47.8,17.6,9.85,16.7)
      parapet(p,at(34.5))
      break
    case 811:
      flue(p,at(42.1),15.5,15.2,16.4,1.27)
      break
    case 911: {
      const loft=penthouse(68.2,4.5,32.5,19.7,49.6,76.8,'mill',0x9b5d46,{cut:1.3})
      mast(p,loft,13.1,39.4,26.2,true)
      skylight(p,at(36.1),41.3,11.5,17.4,11.1,2.2,0x646487)
      break
    }
    case 1011:
      flue(p,at(33.2),7.8,39.7,37.4,1.92)
      penthouse(33.2,2.8,8,13.6,33.6,40.1,'mill',0x8e463c)
      break
    case 1111:
      mast(p,at(35.8),41.7,7.6,21.1)
      break
    case 512:
      skylight(p,at(33.2),45.1,18.5,13.1,23.6,3.7)
      parapet(p,at(33.2))
      mast(p,at(138.3),20.4,18,26.6)
      break
    case 812: {
      const west=penthouse(88.6,3.8,5.1,19.7,23.8,98.12,'deco',0xb18b6c,{cut:2.5})
      veranda(p,at(88.6),11.8,28.78,12.3,5.4)
      mast(p,west,9.4,12.3,12.1)
      const east=penthouse(47.1,31,4.2,50.9,22.6,57.4,'suite',0xa8714c,{round:5.2})
      skylight(p,east,40.3,13.6,12.6,7.8,2.31)
      break
    }
    case 1012:
      skylight(p,at(32),11.2,13.5,11.35,15.1,2.8)
      mast(p,at(141.4),40,27,19.4,true)
      parapet(p,at(43.4),rib)
      break
    case 1112:
      flue(p,at(26.6),48.3,10,19.7,1.41)
      break
    case 513: {
      const shed=penthouse(48.2,35.5,4,50,14.1,54.45,'mill',0x8c5347,{trim:false})
      mast(p,shed,43.5,8,15.7,true)
      skylight(p,at(27.4),15.9,11.1,17.2,9.6,2.23)
      break
    }
    case 713:
      penthouse(35.2,31,4.3,49.4,15.6,42.8,'stack',0xb48a65)
      break
    case 813:
      flue(p,at(27.8),49.7,34.8,22.4,1.4)
      break
    case 913: {
      const wing=at(36.4)
      skylight(p,wing,22.5,11.7,30.4,12.6,3.82)
      veranda(p,wing,46.2,11.5,11.3,10.1)
      flue(p,at(22.5),42,43,16.7,1.31)
      break
    }
    case 1013:
      skylight(p,at(32.6),39,13.7,21.3,15.4,3.6)
      flue(p,at(44.8),31.4,45.5,27.6,1.43)
      break
    case 1113:
      veranda(p,at(32.2),39.6,28.5,15.8,7.4,copper)
      break
    case 514:
      ballroom(p,at(97.9))
      veranda(p,at(40.4),45.6,12.6,13.6,14.1)
      parapet(p,at(40.4))
      break
    case 814:
      penthouse(43.1,5.3,34.5,21.6,50,52.1,'deco',0xb28d67,{cut:2.4})
      break
    case 914:
      flue(p,at(17.6),22.3,39.8,26.6,1.35)
      break
    case 1114:
      mast(p,at(21.3),46,11,22.41)
      break
    case 515:
      skylight(p,at(27.3),40.1,15.3,17.7,13.2,2.92)
      break
    case 715:
      veranda(p,at(91.3),14.3,25.8,14.7,21.6)
      mast(p,at(35.3),41.7,36,18.4)
      break
    case 815:
      skylight(p,at(33.3),10.8,27.7,11.8,27.2,3.42)
      break
    case 915:
      flue(p,at(41.1),48.3,15.3,22.1,1.59)
      break
    case 1015: {
      const loft=penthouse(62.8,4.3,29.4,21.2,49.1,85.1,'suite',0x978472,{round:5.1})
      mast(p,loft,13.9,37.3,25.7,true)
      break
    }
    case 816:
      veranda(p,at(59.8),41,35.5,18.5,9.1)
      break
    case 1016:
      penthouse(29.4,4.7,12.2,21.3,47.6,38.7,'stack',0xaa624d,{cut:2.1})
      break
    case 1116:
      plant(p,at(28.7))
      break
  }
}
