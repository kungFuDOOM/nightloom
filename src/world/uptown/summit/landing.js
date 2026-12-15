import { amber, around, blue, brass, buff, copper, gold, honey, ink, mulberry,
  pair, panel, pearl, rose, teal } from './trim.js'

const glass={color:0x35566f,kind:'glass',ao:.67}
const lamp={color:0xeea775,kind:'glass',glow:-.89,ao:.65}
const bronze={color:0x643a47,kind:'iron',ao:.79}
const patina={color:0x41767b,kind:'ceramic',ao:.79}

const surrounds = {
  34:[2.48,4],102:[1.84,4],206:[2.62,4],262:[1.85,3.92],
  314:[2.37,3.8],352:[1.75,4.25],406:[2.56,4.38]
}

// The stair doors use the same radiating transom as the street entrance.
// Narrow side panels and small variations in the interior light help
// distinguish the hotel floors from the private viewing galleries.
function frame(b,lit,y) {
  const [w,h]=surrounds[y]
  panel(b,-w,.003,w,h,.025,bronze)
  panel(b,-w,h-.45,w,h-.06,.058,ink)
  panel(b,-1.27,.002,1.27,3.39,.045,ink)
  pair(b,()=>{
    b.quad([w-.28,0,.104],[w,0,.023],[w,h,.023],[w-.28,h,.104],brass)
    b.quad([1.02,0,.12],[1.27,0,.045],[1.27,3.39,.045],[1.02,2.84,.12],rose)
    b.tri([0,2.53,.11],[1.11,2.87,.11],[.53,3.26,.11],gold)
  })
}

function doors(b,lit,y) {
  const [w,h]=surrounds[y]
  if(w>2) pair(b,()=>{
    panel(b,1.28,.11,w-.22,3.39,.053,patina)
    panel(b,1.35,.53,w-.4,3.31,.061,glass)
    panel(b,1.45,.71,1.62,3.17,.088,lit ? lamp : teal)
  })
  panel(b,-w,h-.19,w,h-.07,.121,lit ? gold : copper)
  panel(b,-1,0,1,2.42,.085,lit ? bronze : blue)
  panel(b,-1.12,2.42,1.12,2.54,.165,brass)
  panel(b,-.99,.015,.99,.16,.124,brass)
  panel(b,-.025,.01,.025,2.44,.135,ink)
  pair(b,()=>{
    panel(b,.16,.73,.82,2.21,.113,brass)
    panel(b,.19,.76,.79,2.18,.13,lit ? lamp : glass)
    panel(b,.17,1.71,.82,1.755,.15,ink)
    b.tri([.03,2.6,.15],[.39,3.25,.15],[.04,3.35,.15],lit ? honey : teal)
    b.tri([.12,2.55,.15],[1.05,2.61,.15],[1.08,2.79,.15],lit ? amber : rose)
    b.tri([.22,2.57,.155],[.96,2.98,.155],[.75,3.15,.155],copper)
  })
  panel(b,-1.19,3.34,1.19,3.39,.17,buff)
  b.quad([-1.27,3.4,.22],[1.27,3.4,.22],[1.27,3.4,.02],[-1.27,3.4,.02],copper)
}

function hardware(b,lit) {
  pair(b,()=>{
    b.quad([.08,.77,.13],[.127,.77,.13],[.127,.92,.22],[.08,.92,.22],rose)
    panel(b,.08,.92,.127,1.38,.22,pearl)
    b.quad([.08,1.38,.22],[.127,1.38,.22],[.127,1.47,.13],[.08,1.47,.13],brass)
    b.tri([.32,1.69,.146],[.38,1.69,.146],[.71,.88,.146],lit ? amber : teal)
    panel(b,.03,2.35,.97,2.405,.13,copper)
    panel(b,.83,.176,.85,1.79,.105,mulberry)
    b.quad([1,0,.136],[1.02,0,.034],[1.02,2.42,.034],[1,2.42,.136],ink)
    b.quad([.08,.92,.133],[.08,.92,.22],[.08,1.38,.22],[.08,1.38,.133],rose)
    b.quad([.127,.92,.22],[.127,.92,.133],[.127,1.38,.133],[.127,1.38,.22],rose)
  })
  b.quad([-1.27,3.32,.02],[1.27,3.32,.02],[1.27,3.34,.17],[-1.27,3.34,.17],blue)
  // Bell plate and indicator.
  panel(b,1.075,.91,1.224,1.25,.146,ink)
  panel(b,1.1,1.12,1.201,1.194,.16,amber)
  panel(b,1.12,1.005,1.18,1.066,.166,brass)
}

// Four outer stair doors, or four doors facing into the high gallery.
export function entrances(draw,y,r,diag=false,court=false) {
  function apply(distance,fn) {
    draw(distance,b=>around(b,i=>{
      if(court) b.push(10,0,0,Math.PI)
      b.push(0,y,0)
      fn(b,y===352 || (i+(y>>2))%3===0,y)
      b.pop()
      if(court) b.pop()
    },r,diag))
  }
  apply(246,frame)
  apply(128,doors)
  apply(56,hardware)
}
