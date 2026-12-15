import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { gutters } from '../gutters.js'

const width = 768, height = 384, sheetHeight = 608

// One decal sheet shared by the fleet. The integer part above one in U picks
// one of a few alternate prints in the vertex shader. Negative U stays free
// for wheel rotation and the optional back-seat passenger.
const tiles = {
  screen:[4,4,243,116], back:[255,4,166,116], side:[429,4,188,116],
  windshield:[625,4,139,116],
  pane0:[4,128,110,119], pane1:[122,128,110,119], pane2:[240,128,110,119],
  ad:[358,128,188,56,4], express:[554,128,210,56,14],
  company:[554,191,134,56], medallion:[696,191,68,56],
  scuff:[4,255,207,41], plate:[220,255,171,38,10], inspection:[400,255,54,45],
  driver:[4,304,99,76,22], rider:[4,304,99,76,23],
  glyph:[220,302,13,17,16],
  louver:[400,308,54,72], number:[462,255,28,34,6],
  destination:[462,298,132,22,8], fare:[602,298,111,80], lens:[721,298,43,45],
  turbine:[4,388,160,160], spoke:[172,388,160,160], hub:[340,388,160,160],
  flank:[508,388,256,72], mirror:[508,468,104,80], tail:[692,468,72,42],
  wrap:[692,518,72,30], marker:[620,523,64,25], pull:[620,468,64,27],
  handle:[620,503,64,12], glaze:[4,556,330,48,24],
  ledge:[342,556,134,48], cowl:[484,556,100,48], bonnet:[592,556,172,48]
}
export function printUV(tile, u, v) {
  const [x,y,w,h,code = 2] = tiles[tile]
  return [code+(x+2+(w-4)*u)/width, 1-(y+2+(h-4)*(1-v))/height]
}

// Movement.z is the permanent fleet number. Pick a print, a few optional
// personal belongings, and a little road wear once per vehicle in the
// vertex stage. The draws stay batched as the distance changes.
export const motorBend = `
  vUv=vec2(.97,.052);
  float serial=fract((movement.z+.31)*.618034);
  if (mod(movement.z,4.)>=2.) wp+=mat3(instanceMatrix)*restyle;
  if (uv.x>=0. && uv.y< -3.5) {
    float item=-uv.y;
    // Driver, tassel, parking slip, coast decal, postcard, optional riders.
    bool show=item<4.5 ? coat.w>.5 :
              item<5.5 ? serial<.39 :
              item<6.5 ? coat.w<.5 && serial>.901 :
              item<7.5 ? serial>.58 :
              item<8.5 ? serial<.48 :
              item<10.5 ? coat.w>.5 && (item<9.5 ? serial>.26 : serial<.77) :
              item<11.5 ? coat.w>.5 && fract(movement.z*.4127)>.54 :
              item<12.5 ? serial>.39 && serial<.635 :
              coat.w>.5 && serial>.24 && serial<.754;
    if (!show) wp=instanceMatrix[3].xyz;
    else if (item==5. && coat.w>.5)
      wp+=instanceMatrix[0].xyz*uv.x*.012*sin(time*3.7+movement.z);
    if (item>8.5) pigment*=vec3(.87+.42*serial,1.09-.32*serial,1.);
    if (item==11. && position.z>3.) pigment=vec3(.83,1.13,.64)*pigment.gbr;
  }
  if (uv.x > 1.5) {
    vUv=uv-vec2(2.,0.);
    if (uv.x > 23.5) {
      vec3 incident=normalize(wp-cameraPosition);
      float shift=.5+.45*dot(incident,instanceMatrix[2].xyz);
      vUv.x=(.63*fract(uv.x)+.37*(6.+326.*shift)/768.);
      pigment*=mix(vec3(1.23,.75,.65),vec3(.68,1.04,1.26),serial);
      pigment*=.617+.335*night;
    } else if (uv.x > 21.5) {
      bool guest=uv.x>22.95;
      float cap=position.z>3. ? 1. : step(.5,fract(movement.z*.3507));
      vUv.x=fract(uv.x)+(guest ? 1.-cap : cap)*108./768.;
      if (coat.w<.5 || (guest && (serial<.24 || serial>.754))) wp=instanceMatrix[3].xyz;
      if (guest) pigment*=vec3(.92,.76,.89);
      else if (position.z<3.) pigment*=mix(vec3(.85,.92,1.07),vec3(1.15,.97,.88),serial);
    } else if (uv.x > 15.5) {
      float digit=floor(uv.x)-16.;
      // A permutation keeps nearby serials from looking consecutive.
      float reg=mod(movement.z*367.+413.,100000.);
      float code=digit<3. ? mod(floor(reg/exp2(4.*digit)),16.) :
        16.+mod(floor(reg/pow(10.,digit-3.)),10.);
      vUv.x=fract(uv.x)+mod(code,9.)*19./768.;
      vUv.y-=floor(code/9.)*27./384.;
      if (serial>.69) pigment*=vec3(.76,.985,1.33);
    } else if (uv.x > 13.5) {
      // A bare side panel, courier livery, radio van or festival crew.
      vUv.x-=12.;
      if (serial<.23) wp=instanceMatrix[3].xyz;
      if (serial>.67) {
        vUv.x=(360.+(vUv.x*768.-556.)*(184./206.))/768.;
        vUv.y-=step(.81,serial)*63./384.;
      }
    } else if (uv.x > 9.5) {
      vUv.x-=8.;
      if (serial>.69) pigment*=vec3(.76,.985,1.33);
    } else if (uv.x > 5.5) {
      vec3 forward=instanceMatrix[2].xyz;
      // At the waterfront two avenue services share a short turn.
      // Flip the blind at the midpoint, leaving EL on Trestle Street.
      bool crossTown=abs(forward.x)>.7 && instanceMatrix[3].z>-100.;
      float avenue=(instanceMatrix[3].x+931.)/82.;
      float nearest=floor(avenue+.5);
      if (uv.x > 7.5) {
        float outbound=abs(forward.z)>.001 ? forward.z : (nearest-avenue)*forward.x;
        float dest=crossTown ? 2. : step(0.,outbound);
        vUv-=vec2(6.,dest*30./384.);
      } else {
        float line=crossTown ? 8. : mod(nearest,8.);
        vUv.x+=line*34./768.-4.;
      }
    } else if (uv.x > 3.5) {
      vUv-=vec2(2.,step(.5,serial)*63./384.);
    }
  }
  if (surface.x==8.) {
    vec3 reflected=reflect(normalize(wp-cameraPosition),norm);
    float ribbon=max(0.,1.-abs(reflected.y-.214-.237*serial)*3.8);
    pigment+=ribbon*ribbon*vec3(.055,.11,.128);
    if (uv.x>2. && uv.x<3. && vUv.y>.68) {
      if (vUv.x<.81) pigment+=ribbon*ribbon*vec3(.083,.159,.217);
      // Alternate the cool side of the street and the warmer sunset.
      if (serial>.53) {
        float px=vUv.x*768.;
        float span=px<251. ? 251. : px<425. ? 676. : px<621. ? 1046. : 1389.;
        vUv.x=(span-px)/768.;
      }
      pigment*=mix(vec3(.79,1.11,1.04),vec3(1.31,.97,.89),serial);
    }
  }
  // The shop opposite falls across the door, a sliver of sky across the
  // shoulder. Keep the creases dark even when the reflection rolls past.
  if (surface.x==3. && position.y<.81)
    pigment*=1.-serial*max(0.,.81-position.y)*.35;
  if (surface.x==3. && uv.y<0. && uv.x>1.5) {
    vec3 ray=reflect(normalize(wp-cameraPosition),norm);
    float sky=max(0.,1.-abs(ray.y-.68)*2.48);
    float stripe=max(0.,1.-abs(ray.y-.16)*6.2);
    float bay=fract(.5*ray.z+.32*ray.x+serial);
    float pane=max(0.,1.-abs(bay-.5)*2.74);
    vec3 signColor=mix(vec3(.93,.41,.19),vec3(.24,.69,.96),pane);
    pigment+=surface.z*(sky*sky*vec3(.156,.271,.328)+
      signColor*stripe*stripe*(.27+.49*night)*(.49+.51*pane));
  }
  if (surface.x==15. && position.y<1.6 && abs(position.z)>1.42) {
    float indicator=step(.41,movement.y*position.x);
    if (coat.w<.5) {
      // Unpowered reflectors still catch the street light. No brake glow.
      pigment=color.g<.26 ? vec3(.359,.061,.104) :
              color.g<.72 ? vec3(.415,.198,.094) : vec3(.413,.462,.598);
    } else if (color.g<.26) pigment*=.58+.79*movement.x;
    else if (color.g<.72) pigment*=.64+1.33*indicator;
    if (indicator>0.) pigment=mix(pigment,vec3(1.52,.61,.083),.51);
  }
  // The bottom strip carries the near wheel prints and pressed trim.
  // Keep the earlier signs and six independent plate glyphs in page units.
  vUv.y=1.-(1.-vUv.y)*(384./${sheetHeight}.);
  if (uv.x<0. && uv.x>-.4) {
    float style=uv.x<-.356 ? 2. : floor(2.32*serial);
    vec2 radial=vec2(sign(position.x)*(uv.y-position.z),position.y+uv.x)/(-uv.x);
    vUv=vec2(84.+168.*style, ${sheetHeight-468}.)/vec2(768.,${sheetHeight}.)
       + radial*vec2(78./768.,78./${sheetHeight}.);
  }
`

function lettering(c, text, x, y, w, h, color, weight = '900') {
  c.save()
  c.font = weight+' 48px sans-serif'
  c.textBaseline = 'alphabetic'
  c.translate(x,y+h)
  c.scale(w/Math.max(1,c.measureText(text).width),h/35)
  c.fillStyle = color
  c.fillText(text,0,0)
  c.restore()
}

function gradient(c,w,h,colors) {
  const g = c.createLinearGradient(0,0,0,h)
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color))
  c.fillStyle = g
  c.fillRect(0,0,w,h)
}

function polygon(c, fill, ...p) {
  c.fillStyle = fill
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i],p[i+1])
  c.fill()
}

// Reflected window bays, roof cornices and streaks of open sky. Draw with an
// uneven pen, clustered toward one horizon, leaving a quiet central dark.
function glazing(c, w, h, name, r) {
  const pane = name.startsWith('pane'), front = name === 'screen' || name === 'windshield'
  const warm = name === 'pane2' || name === 'back'
  const skew = warm ? -.35 : name === 'screen' ? .25 : .38
  gradient(c,w,h,warm ? ['#263449','#986b7b','#41455d','#242034'] :
    ['#263a54','#598290','#374a66','#222336'])
  c.save()
  c.transform(1,0,-skew,1,skew*h*.5,0)
  for (let x=-45; x<w+48;) {
    const span = 8 + r()*34
    const stop = h*(.15+r()*.57)
    c.fillStyle = r()<.4 ? '#192c46ac' : '#1e2743b0'
    c.fillRect(x,stop,span+1,h)
    c.fillStyle = r()<.7 ? '#18243982' : '#d5b9bb54'
    c.fillRect(x-1,stop-1,span+2,2)
    if (r()<.73) for (let y=stop+6; y<h-20; y+=7) {
      c.fillStyle = r()<.85 ? '#71889556' : '#e8b58b99'
      c.fillRect(x+3,y,span*(.28+r()*.46),1.3+r())
    }
    x+=span
  }
  for (let i=0;i<22;i++) {
    const x = -8+r()*(w+16), y = r()*h*.48, l = r()*44
    polygon(c,i%5 ? '#2635524f' : '#a3bac272',x,y,x+r()*11,y-1,x+l*.15,y+l)
  }
  c.restore()
  // Headrests and dark horizon behind the seat backs.
  c.fillStyle = '#1c2339bc'
  c.fillRect(0,h*.82,w,h*.23)
  if (!pane) for (const u of [.22,.77]) {
    const chair = name === 'side' ? .69 : front ? .55 : .63
    c.fillStyle='#1a2135ba'
    c.beginPath()
    c.roundRect(w*u-w*.092,h*chair,w*.184,h*.36,6)
    c.fill()
  }
  polygon(c,'#1c25437f',0,0,w*.9,0,w*.7,h*.26,w*.36,h*.18,0,h*.49)
  const x = name === 'pane1' ? .63 : warm ? .39 : .14
  polygon(c,warm ? '#f5aa9841' : '#99cfcc57',
    w*x,h*.04,w*(x+.25),0,w*(x+.11),h*.46,w*(x+.03),h*.43,w*x,h*.54,w*(x-.095),h*.56)
  polygon(c,'#c9bec885',w*(x+.271),8,w*(x+.29),6,w*(x+.15),h*.45)
  for (let j=0;j<24;j++) {
    const y=r()*h,l=r()*w*.134,x=r()*w
    polygon(c,j%3 ? '#1b243d6e' : '#d0bfd975',x,y,x+l,y-.6,x+l*.84,y+.9)
  }
  if (name === 'back') {
    c.fillStyle='#322b4aaf'
    for (let j=0;j<7;j++) c.fillRect(0,30+j*10,w,1)
  }
  if (front) {
    // Two faint wiper arcs through the grime. Vary the pressure at the
    // outer edge, where dry marks collect just under the rubber seal.
    c.lineWidth = 1.4
    for (const u of [.259,.745]) {
      c.beginPath()
      c.ellipse(w*u,.952*h,.226*w,.591*h,-.14,Math.PI+.31,Math.PI*1.91)
      c.strokeStyle = '#b8d5d438'
      c.stroke()
    }
  }
  if (pane) {
    c.fillStyle = '#f4c4957c'
    c.fillRect(w*.08,9,w*.77,3)
    c.fillStyle = '#181f37ba'
    c.fillRect(0,17,w,4)
    c.fillRect(w*.78,19,2,h)
  }
  if (!pane && name!=='windshield') {
    // Disconnected transoms and shop light, raked across the upper glass.
    c.save()
    c.scale(w/160,h/100)
    const coral=warm||front
    polygon(c,coral?'#f4989297':'#7de9ff87',1,29,24,24,59,20,52,23,21,26)
    polygon(c,coral?'#ffe791aa':'#dae8f9b7',24,24,49,20,41,23)
    polygon(c,coral?'#91ccf67d':'#ff8c9497',91,20,151,7,146,11,123,14,94,22)
    polygon(c,'#f6f1d785',119,16,139,12,136,15)
    polygon(c,'#9bcde375',99,6,110,1,80,48,76,49)
    polygon(c,'#efb69d70',142,5,152,4,137,37,129,46)
    for(const x of [13,20,49,55,61,118,122,126,144]) {
      c.fillStyle=x%2 ? '#fbab77bb':'#f2e9bc84'
      c.fillRect(x,33+(x%7)*1.87,x%3+1,.82+x%2)
    }
    c.restore()
  }
  c.lineWidth = name === 'windshield' ? 5 : 8
  c.strokeStyle = '#121d34'
  c.beginPath()
  c.roundRect(1,1,w-2,h-2,front ? 16 : 10)
  c.stroke()
  c.strokeStyle = '#6b7496ac'
  c.lineWidth=1.4
  c.stroke()
}

// Two small studies in reflected light. The steering hand and wheel are
// separate strokes in front, so the same drawings can ride beside a driver.
function commuter(c,w,h,cap) {
  c.clearRect(0,0,w,h)
  if (!cap) {
    c.translate(w,1)
    c.scale(-1,1)
  }
  const hair='#10172b', shade='#45334b', light=cap ? '#ffb577' : '#e08a74'
  const skin=cap ? '#95515a' : '#794a60'
  const coat=cap ? '#24324d' : '#592e49'
  // Collar, broad winter shoulders and the gathered cuff.
  polygon(c,'#171d36',0,79,2,62,8,55,29,46,38,42,61,41,77,50,94,56,102,77)
  polygon(c,coat,2,77,4,62,12,54,32,47,45,49,57,53,79,52,93,56,99,77)
  polygon(c,'#171e36',21,76,37,59,29,48,38,48,53,56,66,45,74,47,67,57,78,76)
  polygon(c,'#52647b',4,64,9,56,28,49,20,54,8,58)
  polygon(c,'#977481',5,71,11,61,17,60,14,63)
  polygon(c,'#6d6573',69,47,89,56,94,62,83,57,84,56)
  polygon(c,cap ? '#905957' : '#a84748',32,44,50,51,69,42,67,50,49,57,31,48)
  polygon(c,'#dea375',33,45,47,51,37,49)
  polygon(c,'#141d30',65,75,83,51,88,54,74,78)
  polygon(c,'#60455e',65,75,83,51,85,52,70,75)
  polygon(c,'#282037',37,25,59,27,58,49,50,52,39,46)
  // A slight turn toward the next light, with a wedge of sky on one ear.
  c.fillStyle=hair
  c.beginPath()
  c.moveTo(28,21)
  c.bezierCurveTo(23,4,42,1,54,5)
  c.bezierCurveTo(65,5,70,19,63,34)
  c.lineTo(58,43)
  c.lineTo(40,45)
  c.lineTo(32,38)
  c.fill()
  polygon(c,shade,29,19,53,18,58,26,56,37,49,44,40,46,34,42,33,37,29,29)
  polygon(c,skin,30,19,44,19,43,26,47,32,41,39,42,44,35,41,33,35,28,33,31,28)
  polygon(c,light,30,20,36,20,33,28,29,32,34,33,35,38,31,35,27,33,31,26)
  polygon(c,'#f6a57c',37,41,43,44,48,42,42,46)
  polygon(c,'#e18971',55,27,59,24,62,25,61,31,57,35,55,33)
  polygon(c,'#713c4c',57,32,57,28,60,26,59,30)
  polygon(c,'#15152b',27,20,50,21,58,26,54,27,49,25,45,28,37,28,35,25,30,26)
  polygon(c,'#8e8997',28,21,43,22,38,23,33,22)
  polygon(c,'#f9bd86',29,21,34,21,30,23)
  if (cap) {
    polygon(c,hair,27,17,29,11,36,5,49,3,60,7,65,14,65,22,52,19,34,17)
    polygon(c,'#41425b',26,15,33,7,46,4,56,7,60,14,51,13,43,15)
    polygon(c,'#9c6171',28,14,37,6,45,5,37,8,33,14)
    polygon(c,'#121934',14,18,29,13,55,16,57,20,44,17,21,21)
    polygon(c,'#ed9770',16,18,29,13,45,15,29,15)
  } else {
    c.fillStyle=hair
    for (const [x,y,s] of [[27,15,7],[32,11,9],[40,9,7],[48,11,10],[61,16,9],
                            [65,24,6],[64,37,7],[69,34,7],[67,44,6]]) {
      c.beginPath()
      c.arc(x,y,s,0,2*Math.PI)
      c.fill()
    }
    polygon(c,'#825165',21,16,23,10,33,5,26,11)
    polygon(c,'#665173',39,4,49,3,55,8,47,6)
    polygon(c,'#f6bc82',56,35,59,34,60,37,57,38)
  }
  polygon(c,'#789ab53b',11,43,47,9,60,11,27,37)
  polygon(c,'#73a1bc53',65,46,95,21,81,38)
}

// Work in radial coordinates so curb rash, valve and lug heads follow
// the rotating wheel. Three cuts of rim share the graphite tire.
function rim(c,style,r) {
  c.translate(80,80)
  const tau=2*Math.PI
  const disk=(x,y,radius,color)=>{
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,radius,0,tau)
    c.fill()
  }
  const arc=(radius,a,b,thick,color)=>{
    c.strokeStyle=color
    c.lineWidth=thick
    c.beginPath()
    c.arc(0,0,radius,a,b)
    c.stroke()
  }
  c.fillStyle='#13182b'
  c.fillRect(-82,-82,164,164)
  // Heavy edge, two moulding lines and radial lettering on the rubber.
  for (const [size,tone] of [[77,'#252638'],[75,'#373649'],[72,'#191d2c'],
    [71,'#414157'],[70,'#27293b'],[65,'#212436'],[60,'#424456'],
    [59,'#191f30'],[57,'#393749'],[55,'#151628']]) disk(0,0,size,tone)
  for (let j=0;j<101;j++) {
    c.rotate(tau/101)
    polygon(c,j%2 ? '#131728' : '#161a2d',-1,79,1,74,2,74,1,78)
    if (j%6===3) polygon(c,'#575467',1,73,2,70,4,71)
  }
  for (const [angle,text] of [[-.92,'BROOKLYN'],[1.84,'205  /  55   R  16']]) {
    c.save()
    c.rotate(angle)
    for (const glyph of text) {
      lettering(c,glyph,-3,-68,6,7,'#565365')
      c.rotate(.137)
    }
    c.restore()
  }
  for (let j=0;j<70;j++) {
    const a=tau*r()
    arc(57+17*r(),a,a+.01+.17*r(),.65,j%3 ? '#9c87912b' : '#101727a9')
  }
  // A thin rolled bead around a recessed brake disc.
  for (const [size,tone] of [[53,'#767891'],[52,'#efcfbb'],[50,'#7c849b'],
    [48,'#33324a'],[45,'#171c2f'],[39,'#634e5f'],[37,'#424156'],
    [35,'#535267'],[34,'#383749'],[28,'#25273b']]) disk(0,0,size,tone)
  for(const [a,b,tone] of [[-.53,.75,'#94e6f8'],[1.5,2.2,'#fff1bb'],[2.22,3.9,'#51425e'],
    [4.07,4.55,'#f3f1ef'],[4.77,5.12,'#ff9580']]) {
    arc(51,a,b,2.9,tone)
    arc(46,a+.05,b-.15,1.8,tone)
  }
  if (style==='hub') {
    // Punched steel, with eight dark vent holes.
    disk(0,0,43,'#74758a')
    disk(0,0,41,'#b1acac')
    for (let j=0;j<9;j++) {
      c.rotate(tau/9)
      arc(35,-.18,.18,10,'#f8d2af')
      arc(34,-.19,.19,10,'#26304b')
      arc(34,-.17,.14,7,'#16192d')
      polygon(c,'#686781',-5,-24,-5,-33,4,-25,9,-17)
    }
    disk(0,0,25,'#484456')
  } else {
    const thin=style==='turbine'
    const count=thin ? 7 : 5
    for(let j=0;j<count;j++) {
      c.rotate(tau/count)
      const bright=j%3 ? '#c0c5d3' : '#f2ceb5'
      polygon(c,'#1a1f38',-6,8,-3,36,5,48,14,44,4,11)
      polygon(c,'#767a93',-7,8,-7,17,-1,34,4,48,11,46,6,27,2,10)
      polygon(c,bright,-7,8,-4,20,5,47,10,46,1,12)
      polygon(c,'#fff0da',-6,11,-5,22,6,47,7,46)
      polygon(c,'#4c516b',1,16,6,32,9,42,7,31)
      if (thin) {
        polygon(c,'#b7c3d3',-8,11,-7,32,-6,45,-2,47,-4,11)
        polygon(c,'#efdfcd',-8,16,-7,44,-5,47)
      } else {
        polygon(c,'#9ea9c1',-7,8,-15,44,-5,47,-4,21)
        polygon(c,'#e6f5eb',-7,11,-14,44,-11,46,-6,25)
        polygon(c,'#37364d',-5,15,-6,46,2,47,-3,29)
      }
    }
  }
  disk(0,0,18,'#8d8b9a')
  disk(0,0,16,'#b5bbc7')
  const studs=style==='hub'?6:5
  for (let i=0;i<studs;i++) {
    c.rotate(tau/studs)
    disk(0,13,3.2,'#2a2741')
    disk(0,13.6,1.57,'#dec8b8')
  }
  disk(0,0,10,'#f7cdc6')
  disk(0,0,8.6,'#293047')
  polygon(c,'#eddbc4',-6,2,-1,-5,4,-5,0,0,6,-1,0,5,1,1)
  disk(-1,46,2.4,'#18162b')
  for(let i=0;i<14;i++) {
    const a=.51+r()*.63
    arc(50+4*r(),a,a+.013+.061*r(),1.42,i%3 ? '#f9eacf' : '#533e51')
  }
}

// A second glaze over the lower door catches a broken shopfront and the
// pale line of the curb. Keep small stone chips low, behind the front tire.
function flank(c,w,h,r) {
  gradient(c,w,h,['#f9eee7','#fffefd','#ebdce8','#decdd9','#faebea','#b89da6','#69576e'])
  polygon(c,'#51385859',0,21,92,26,176,23,256,20,256,39,181,33,83,33,0,38)
  polygon(c,'#6d4e6166',4,13,56,14,138,18,213,13,256,11,256,15,136,20,53,16)
  polygon(c,'#f5ffff',0,12,109,15,186,13,256,9,230,13,110,18)
  polygon(c,'#ffeaedda',2,41,164,46,249,39,203,46,148,47)
  for (let x=0; x<w;) {
    const l=7+r()*31, y=13+r()*15
    polygon(c,r()<.53 ? '#75466836' : '#423e673e',x-5,6,x+l,5,x+l*.67,24,x+4,31)
    polygon(c,'#fffae7c4',x+3,y,x+l,y-1,x+l-2,y+2,x+5,y+3)
    if (r()>.41) polygon(c,'#ffd0bba6',x,y+3,x+4,y+3,x-1,y+18)
    x+=l
  }
  for(let j=0;j<175;j++){
    const x=r()*w,y=h*(1-r()**2*.91),len=.8+r()**3*21
    polygon(c,j%3 ? '#4735463e' : '#fff7d678',x,y,x+len,y-1.3,x+len*.56,y+r()*1.61)
  }
  for(let j=0;j<42;j++){
    const y=h*(.67+r()*.31),x=w*r(),l=1+r()*11
    polygon(c,'#593d567b',x,y,x+l,y-2,x+l*.72,y+1)
    polygon(c,'#ffe6c1c7',x+.2,y+.7,x+l*.6,y+1,x+l*.9,y+1.4)
  }
}

function hardware(c,tile,w,h,r) {
  if(tile==='mirror') {
    gradient(c,w,h,['#7a71a1','#e2b2a5','#49587b','#2d3152','#8c637c'])
    polygon(c,'#151e3b',0,0,22,8,32,31,34,38,51,41,55,49,19,79,0,80)
    polygon(c,'#334666',72,29,82,26,85,15,104,9,104,77,62,49)
    polygon(c,'#97e1f4',0,31,36,35,38,38,5,34)
    polygon(c,'#efd699',50,52,9,80,21,79)
    polygon(c,'#f9ddc4',55,48,87,78,96,78)
    polygon(c,'#f6ffe5ce',28,5,45,0,13,62,3,69)
    for(let j=0;j<8;j++) {
      c.fillStyle=j%2 ? '#ffaa91':'#baecfc'
      c.fillRect(59+5*j,43-r()*10,2+r()*2,1+r()*2)
    }
  } else if(tile==='pull') {
    c.clearRect(0,0,w,h)
    c.fillStyle='#d9b1a5'
    c.beginPath()
    c.ellipse(32,14,28,12,0,0,Math.PI*2)
    c.fill()
    c.fillStyle='#191a2b'
    c.beginPath()
    c.ellipse(32,13,28,12,0,0,Math.PI*2)
    c.fill()
    polygon(c,'#624f61',11,15,45,18,54,15,50,21,33,24,18,22)
  } else if(tile==='handle') {
    gradient(c,w,h,['#666787','#fff9df','#a8cbdf','#2e335a','#957990'])
    polygon(c,'#fff7d5',41,1,60,1,48,6,38,7)
    c.fillStyle='#24213d'
    c.fillRect(48,0,1.8,12)
    c.fillRect(55,5,4,2)
  } else {
    const marker=tile==='marker'
    gradient(c,w,h,['#332636','#ffe1be','#ac809f','#521c3b','#f7b998','#64162d'])
    if(!marker) {
      for (let j=10;j<h-8;j+=7) {
        c.fillStyle='#673045'
        c.fillRect(1,j,w-2,3)
        polygon(c,'#d4979c',2,j+1,w-5,j,w-6,j+2,5,j+3)
      }
      if(tile==='tail') for(const x of [19,52]){
        for(const [a,b,tone] of [[16,17,'#3d203a'],[14,15,'#f09888'],[12,13,'#66203c'],[10,11,'#f9ac94'],[9,9,'#bb5d6d']]){
          c.fillStyle=tone
          c.beginPath()
          c.ellipse(x,21,a,b,0,0,Math.PI*2)
          c.fill()
        }
        polygon(c,'#fbe5d1',x-9,21,x-5,12,x+11,11,x+4,16)
        polygon(c,'#ffe5d8',x-7,32,x+7,29,x+4,33)
      }
    }
    for(let j=3;j<w;j+=marker?4:3){
      c.fillStyle=j%2 ? '#fff7cc59':'#2d284a40'
      c.fillRect(j,2,1.57,h-4)
    }
    polygon(c,'#38132fbc',1,0,w,0,w,4,21,8,2,6)
    polygon(c,'#fffcea',3,5,w-4,4,w-3,5,6,7)
    polygon(c,'#ffccc1',w*.61,8,w*.87,5,w*.79,9,w*.6,10)
    if (!marker) {
      polygon(c,'#fffbe0',w*.07,8,w*.38,7,w*.27,10,w*.14,11)
      polygon(c,'#ffcea2',w*.72,10,w*.83,8,w*.73,h*.52)
    }
    polygon(c,'#43223cbf',0,h-5,w,h-8,w,h,0,h)
    polygon(c,'#ffdeb2',1,h-5,w-14,h-4,12,h-3,1,h-3)
  }
}

// Different brushwork along the rounded hood, the ridge below the side
// windows and the small convex mirror cap. The last pass is broken glints
// sliding over the shoulder, beyond the tint of the car's own paint.
function lacquer(c,tile,w,h) {
  c.scale(w/160,h/48)
  if(tile==='glaze') {
    c.clearRect(0,0,160,48)
    polygon(c,'#997887',8,18,60,24,49,26,37,24)
    polygon(c,'#a391a6',57,25,72,26,95,26,85,28,64,27)
    polygon(c,'#bb94a5',104,26,120,25,154,16,138,22,113,26)
    polygon(c,'#fce2bd',28,20,53,24,45,25,27,22)
    polygon(c,'#afc7e7',60,26,80,25,109,26,91,28,80,29)
    polygon(c,'#fff9ed',56,25,59,24,69,24,75,26)
    polygon(c,'#fffbe4',82,26,88,24,95,25,91,27)
    polygon(c,'#fff4ce',114,25,124,20,125,23)
    polygon(c,'#e69886',131,20,147,16,140,20)
    polygon(c,'#d7e5f3',23,16,43,19,31,19)
    polygon(c,'#b9cadf',105,22,112,21,137,13,123,19)
    polygon(c,'#fed4b1',95,26,101,25,107,25,100,27)
    polygon(c,'#917991',29,26,47,26,54,28,46,28)
  } else if(tile==='ledge') {
    gradient(c,160,48,['#b0a0b3','#fff6ee','#e4e1fa','#f7e9de','#c8b6ca','#69667d'])
    polygon(c,'#69627b',0,37,108,39,160,35,132,39,87,41,23,40)
    polygon(c,'#a7beec88',0,6,31,2,50,17,116,21,135,12,151,9,130,25,27,22)
    polygon(c,'#fcfcff',2,11,48,13,93,19,31,17)
    polygon(c,'#fffefa',138,13,158,8,144,14,129,16)
  } else if(tile==='cowl') {
    gradient(c,160,48,['#efdfdb','#fff9f6','#c3c7e4','#fff2df','#763b49','#29243e','#211b31'])
    polygon(c,'#4a3b5e96',0,11,43,18,80,17,145,15,159,9,159,17,105,23,62,23,0,19)
    polygon(c,'#fffcea',14,17,53,20,121,20,83,23,56,22)
    polygon(c,'#f1f9ff',92,8,128,6,144,12,120,10)
    polygon(c,'#fef7f2',159,9,143,14,138,24,154,17)
    polygon(c,'#291e3a',0,26,159,21,133,25,51,29)
  } else {
    gradient(c,160,48,['#a995a4','#dad9e4','#eee6ef','#fff9ef','#d4c8d9'])
    polygon(c,'#a4a4be87',0,32,21,17,48,19,93,23,134,13,160,22,147,9,41,10,0,17)
    polygon(c,'#fffef499',0,26,33,21,59,22,18,24)
    polygon(c,'#fffbf3c8',103,23,134,14,138,13,145,14)
    polygon(c,'#fff4dedf',146,12,153,13,151,19,153,14)
    polygon(c,'#91889f99',4,5,6,4,10,42,8,36)
    polygon(c,'#6d729ba1',157,4,153,17,148,45,157,15)
    polygon(c,'#fffdfa',5,15,8,15,12,36,7,21)
    polygon(c,'#fffaf1',151,18,153,16,152,20,144,37)
  }
}

function graphics(c,tile,w,h,r) {
  if (['glaze','ledge','cowl','bonnet'].includes(tile)) return lacquer(c,tile,w,h)
  if (tile==='flank') return flank(c,w,h,r)
  if (tile==='spoke'||tile==='turbine'||tile==='hub') return rim(c,tile,r)
  if (['mirror','pull','handle','marker','tail','wrap'].includes(tile)) return hardware(c,tile,w,h,r)
  if (tile==='driver'||tile==='cap') {
    commuter(c,w,h,tile==='cap')
    return
  }
  if (tile==='ad' || tile==='night') {
    const gold = tile === 'ad'
    gradient(c,w,h,gold ? ['#ffdf93','#fa8c4e','#d94459'] : ['#112e55','#61317b','#f86373'])
    const spot = gold ? '#b92855' : '#ffe6ae'
    c.fillStyle=spot
    c.beginPath()
    c.arc(34,27,22,0,Math.PI*2)
    c.fill()
    for (let x=0; x<61; x+=4) {
      const y = 27 + 9*Math.cos(x*.52)
      c.fillStyle = gold ? '#271d40' : '#232459'
      c.fillRect(x,y,5,h-y)
      c.fillStyle = '#fff09e'
      c.fillRect(x+1,y+4,2,1.5)
    }
    polygon(c,'#ffe697',25,41,41,21,34,35,55,32)
    lettering(c,gold ? 'CROSSFADE' : 'MOTIF',63,8,114,25,gold ? '#302144' : '#fff2cf','italic 900')
    lettering(c,gold ? 'NIGHT RADIO' : 'CITY ARTS  .  7 PM',72,39,93,8,'#fff0af')
    return
  }
  if (tile==='express') {
    gradient(c,w,h,['#2c5863','#193854'])
    polygon(c,'#ed9355',-7,41,65,3,52,27,4,54)
    polygon(c,'#ffdd98',13,43,64,29,31,49)
    lettering(c,'MERIDIAN',68,8,127,23,'#ffecd7','italic 900')
    lettering(c,'EXPRESS',72,37,94,10,'#ec9b66')
    return
  }
  if (tile==='company') {
    gradient(c,w,h,['#244174','#192952'])
    for (const y of [10,22,34]) polygon(c,y===22 ? '#efae61' : '#a7d5c7',4,y+7,43,y,29,y+8,9,y+12)
    lettering(c,'BOROUGH',48,11,76,12,'#f4e5cb')
    lettering(c,'LINES',48,29,71,17,'#ffcf82')
    return
  }
  if (tile==='medallion') {
    gradient(c,w,h,['#312b39','#191828'])
    lettering(c,'TAXI',6,16,56,22,'#ffe0a1')
    return
  }
  if (tile==='scuff') {
    gradient(c,w,h,['#fffdf7','#fcf5f2','#f0e6ea','#ede0da','#d3bfbf','#937982'])
    for (let j=0;j<170;j++) {
      const x=r()*w,y=h*(1-r()**2),len=.7+r()**3*25
      polygon(c,j%3 ? '#47354635' : '#fff7d646',x,y,x+len,y-1.3,x+len*.58,y+r()*2)
    }
    for (let j=0;j<21;j++) {
      const y=h*(.72+r()*.239),x=w*r(),l=2+r()*20
      polygon(c,'#74515451',x,y,x+l,y-2,x+l*.71,y+1.4)
      polygon(c,'#fcecc497',x+1,y+1,x+l*.54,y+1.25,x+l*.9,y+1.79)
    }
    return
  }
  if (tile==='lens') {
    gradient(c,w,h,['#101834','#435074','#8992ac','#20274c','#0e1230'])
    for (const x of [12,31]) {
      for (const [rx,ry,col] of [[10,17,'#232645'],[9,15,'#afb6d3'],
          [8,14,'#424c69'],[7,13,'#ffdead'],[5,10,'#fffef9']]) {
        c.fillStyle=col
        c.beginPath()
        c.ellipse(x,21,rx,ry,0,0,Math.PI*2)
        c.fill()
      }
      polygon(c,'#484065',x-9,8,x+7,9,x-9,17)
      polygon(c,'#eeeade',x-6,29,x+4,35,x-8,30)
      polygon(c,'#fffaf4',x,12,x+4,20,x+1,32,x-2,24,x-7,20)
    }
    polygon(c,'#fcd189',2,39,39,36,39,39,2,41)
    polygon(c,'#e6f3ff',1,5,24,4,43,5,22,7)
    return
  }
  if (tile==='plate'||tile.startsWith('letter')) {
    gradient(c,w,h,['#ffa953','#ffdc9b','#ffc175'])
    if (tile==='plate') {
      c.fillStyle = '#213553'
      c.fillRect(3,2,w-6,10)
      lettering(c,'NEW YORK',39,4,93,7,'#ffe5ab')
      c.fillRect(79,22,10,3)
      for(const x of [11,157]) c.fillRect(x,15,4,3)
    } else lettering(c,tile.at(-1),2,2,w-4,h-4,'#182540')
    return
  }
  if (tile==='inspection') {
    gradient(c,w,h,['#8bded3','#6ebace'])
    lettering(c,'07',5,5,18,21,'#2a3762')
    lettering(c,'NYC',26,6,21,8,'#17515b')
    for (let j=0;j<4;j++) c.fillRect(26,18+4*j,22,2)
    c.fillRect(4,34,44,5)
    return
  }
  if (tile==='louver') {
    gradient(c,w,h,['#111227','#172135'])
    for (let j=2; j<h; j+=8) {
      c.fillStyle='#46546a'
      c.fillRect(0,j,w,3.3)
      c.fillStyle='#9894a3'
      c.fillRect(0,j+2,w,1)
    }
    return
  }
  if (tile==='fare') {
    gradient(c,w,h,['#28243a','#1a1b28'])
    lettering(c,'METER',8,9,93,14,'#efd198')
    lettering(c,'$3.00',7,28,98,25,'#fff0cd')
    lettering(c,'ON ENTRY',12,60,87,9,'#ebae71')
  }
}

export function motorPaint(borough=false) {
  if (typeof document === 'undefined') return null
  const regions=[]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = sheetHeight
  const c = canvas.getContext('2d',{willReadFrequently:true})
  const r = rng(890800)
  c.fillStyle = '#fff'
  c.fillRect(0,0,width,sheetHeight)
  const place = (tile,x,y,w,h) => {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if (['side','screen','back','windshield'].includes(tile) || tile.startsWith('pane'))
      glazing(c,w,h,tile,r)
    else graphics(c,tile,w,h,r)
    c.restore()
    regions.push([x,y,w,h])
  }
  for (const [tile,rect] of Object.entries(tiles))
    if (!['destination','number','glyph','rider'].includes(tile)) place(tile,...rect)
  place('cap',112,304,99,76)
  place('night',358,191,188,56)
  Array.from('ABCEFGHKLMNPRSTX0123456789').forEach((letter,i)=>
    place('letter'+letter,220+i%9*19,302+Math.floor(i/9)*27,13,17))
  const sign = (str,x,y,w,h) => {
    c.fillStyle = '#110d1e'
    c.fillRect(x-3,y-3,w+6,h+6)
    lettering(c,str,x+3,y+3,w-6,h-6,'#ffbd5e')
    c.fillStyle='#2815318d'
    for (let i=3; i<h; i+=3) c.fillRect(x,y+i,w,.75)
  }
  ;['B7','B10','B13','B17','B42','B56','B61','B68','EL'].forEach((s,j)=>sign(s,462+j*34,255,28,34))
  const south=borough ? 'SUNDIAL PL' : 'MERIDIAN ST'
  ;['PILOTS WALK',south,'TRESTLE ST'].forEach((s,j)=>sign(s,462,298+j*30,132,22))
  gutters(c,regions,3)
  return new CanvasTexture(canvas)
}
