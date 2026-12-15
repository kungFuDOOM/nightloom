import { caps, path, rect, dot, glint, wash } from './ink.js'

const bone='#ffedbd', gold='#f4b552', onyx='#201f38'

export function lark(c) {
  const blue='#24526c', green='#4b9d96', teal='#24465e', red='#d76258'
  rect(c,wash(c,36,0,120,700,onyx,blue,green),0,0,400,800)
  for(let k=0;k<25;k++) {
    const r=144+Math.sqrt(k)*28
    c.strokeStyle=k%6===0?'#fff7b988':'#8ae4b32e'
    c.lineWidth=k%6===0?4:1.5
    c.beginPath()
    c.ellipse(196,231,r,r,0,0,Math.PI*2)
    c.stroke()
  }
  dot(c,wash(c,20,66,68,309,gold,'#f3925e',red),196,231,127)
  path(c,teal,'M0 530Q103 553 221 512L400 379V800H0')
  // Rosin flare over the scroll. Four strings run from heel to peg.
  c.save()
  c.translate(160,346)
  c.rotate(.29)
  path(c,onyx,'M0-50C-74-76-93 14-41 49Q-16 98-65 105C-134 147-99 250 0 242C99 250 134 147 65 105Q16 98 41 49C93 14 74-76 0-50')
  path(c,gold,'M0-38C-55-58-78 12-32 42Q-4 85-41 116C-118 142-93 230 0 230C91 230 120 139 43 113Q4 85 32 42C78 12 55-58 0-38')
  path(c,red,'M0-38C-55-58-78 12-32 42Q-4 85-41 116C-118 142-93 230 0 230L28 160Q16 121 21 71')
  path(c,onyx,'M-12-213H13L19 51H-18ZM-6 228L-16 143H16L7 228Z')
  for(let j=-1.5;j<2;j++) {
    const y=-199+j*16
    const d=j===.5||j===-1.5?1:-1
    rect(c,onyx,0,y,d*22,5)
    dot(c,onyx,d*25,y+2,6,10,.2)
    path(c,bone,`M${j*4} 201L${j*2} -201`,1.4)
  }
  dot(c,onyx,0,-229,22,23)
  dot(c,red,4,-233,13)
  dot(c,onyx,5,-233,8)
  rect(c,onyx,-27,112,54,6)
  for(const d of [1,-1]) {
    c.save()
    c.scale(d,1)
    path(c,onyx,'M30 79C57 87 23 134 40 137Q52 141 47 130Q55 136 48 144C14 157 51 75 30 89')
    dot(c,onyx,29,84,6)
    c.restore()
  }
  c.restore()
  path(c,blue,'M0 563Q161 642 400 463V800H0')
  path(c,onyx,'M0 567Q174 646 400 487V800H0')
  // Above the belly of the instrument the bird takes the shape of a bow.
  path(c,bone,'M216 238Q196 169 78 116Q143 168 148 182L82 155L129 204L67 182Q127 244 199 246L0 327Q138 308 253 243Q314 200 330 203L301 185Q271 171 253 204')
  path(c,onyx,'M274 200L304 188L290 200M212 240Q149 166 121 155Q194 205 212 240')
  path(c,blue,'M171 264L45 320L131 300L26 347Q203 298 234 260')
  path(c,bone,'M215 248C281 269 376 248 393 199Q393 276 272 304L322 308Q246 331 204 280L102 370L133 315')
  path(c,gold,'M217 253Q289 288 374 239Q274 314 217 253M207 261Q250 288 290 294Q238 295 207 261')
  for(const [x,y,r] of [[81,266,7],[260,143,13],[348,345,8],[40,384,12],[96,95,5],[272,522,7]]) glint(c,bone,x,y,r)
  caps(c,'OPENING NIGHT',52,36,296,23,bone,13,37)
  for (const [dx,dy,col] of [[3,4,red],[0,0,bone]]) {
    c.save()
    c.translate(29+dx,611+dy)
    path(c,col,'M0 0H25V98H63V110H0M61 110L98 0H117L150 110H125L116 78H85L75 110ZM89 66H113L102 22Z')
    path(c,col,'M155 110V0H194Q237 0 237 33Q237 55 214 61Q230 102 269 108Q214 130 189 58Q211 57 211 30Q211 8 179 9V110Z')
    path(c,col,'M242 0H266V51L315 0H330L280 51L343 110H309L266 66V102H242Z')
    c.restore()
  }
  caps(c,'IN CONCERT',67,753,266,19,gold,12,64)
}

// Eyelid, falling star and three echoes of the theatre's proscenium.
export function echo(c) {
  const iris='#5360af', rose='#eb4b77', mauve='#833b7b', mint='#98efdb'
  rect(c,wash(c,33,19,190,684,onyx,'#462857',mauve),0,0,400,800)
  for(let j=0;j<9;j++) {
    const x=4+j*13
    c.strokeStyle=[rose,gold,iris,mauve][j%4]
    c.lineWidth=j%3===0?8:3
    c.beginPath()
    c.arc(200,268,196-j*13,Math.PI,Math.PI*2)
    c.lineTo(400-x,529+j*8)
    c.moveTo(x,268)
    c.lineTo(x,529+j*8)
    c.stroke()
  }
  path(c,rose,'M3 304Q158 117 400 267Q189 398 3 304')
  path(c,onyx,'M4 299Q158 125 400 258Q210 378 4 299')
  path(c,bone,'M27 291Q166 182 378 261Q207 358 27 291')
  dot(c,iris,210,269,67)
  dot(c,onyx,212,264,46)
  dot(c,rose,215,263,33)
  dot(c,onyx,216,264,21)
  path(c,onyx,'M0 313Q49 253 98 234L2 212L96 211L57 167L133 196L111 144L170 191L173 128L206 186L253 119L251 186L311 121L294 207L388 165L342 222L400 214L378 254Q206 178 0 313')
  path(c,mint,'M12 325Q251 423 386 272Q268 399 12 325M6 341Q164 402 298 348Q172 415 6 341')
  glint(c,mint,207,238,42)
  glint(c,gold,269,264,12)
  glint(c,bone,156,286,9)
  // The same star as a stack of broken reflections.
  for(let i=0;i<13;i++) {
    const w=12+(i%3)*8+i*i*.56
    const x=211-w/2+Math.sin(i*4)*12
    rect(c,[gold,rose,mint][i%3],x,373+i*11,w,4)
  }
  path(c,onyx,'M0 457Q182 592 400 434V800H0')
  path(c,rose,'M0 474Q201 590 400 451V463Q202 589 0 474M0 762Q195 785 400 757V769Q196 793 0 774')
  for(const [off,col] of [[15,iris],[7,rose],[0,bone]]) caps(c,'ECHO',24,562+off,350,112,col,15,13)
  caps(c,'THEATRE',74,725,252,18,mint,14,65)
  for(const [x,y,r] of [[65,66,12],[117,84,6],[269,413,10],[303,360,7],[327,512,14],[45,705,9]]) glint(c,gold,x,y,r)
}
