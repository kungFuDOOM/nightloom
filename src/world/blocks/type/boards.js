import { caps, ink, oval, rect } from './letter.js'

function glint(c, color, x, y, r) {
  c.save()
  c.translate(x, y)
  c.scale(r, 1.25 * r)
  ink(c, color, 'M-1 0Q0 0 0-1Q0 0 1 0Q0 0 0 1Q0 0-1 0')
  c.restore()
}

export function nightShift(c) {
  const dark = '#352c4f', blue = '#555778', dusk = '#8d6180', gold = '#f6b566'
  const light = '#ffdfa2', peach = '#ee876b'
  rect(c, blue, 0, 0, 1000, 340)
  ink(c, dusk, 'M0 156Q230 341 1000 207V340H0')
  ink(c, dark, 'M-2 236L1001 213V340H-2')
  for (const [x,y,r] of [[63,119,20],[101,73,6],[84,38,9],[339,32,8],[338,125,15],[377,75,6],[294,90,5],[372,169,7],[981,96,12]]) {
    glint(c, light, x, y, r)
  }
  // Waking moon in a paper diner cup.
  oval(c, dark, 212, 288, 178, 30, -.07)
  oval(c, peach, 190, 276, 163, 29, -.045)
  oval(c, light, 190, 271, 163, 26, -.045)
  oval(c, gold, 194, 268, 135, 20, -.045)
  oval(c, dark, 221, 270, 119, 15, -.045)
  oval(c, dark, 309, 204, 53, 39, -.63)
  oval(c, gold, 313, 200, 51, 36, -.63)
  oval(c, light, 313, 195, 49, 33, -.63)
  oval(c, blue, 312, 194, 35, 19, -.62)
  ink(c, dark, 'M79 173Q82 257 142 276Q191 294 251 274Q312 248 309 151Z')
  ink(c, light, 'M74 164Q88 260 141 273Q186 286 246 270Q297 249 304 150Z')
  ink(c, peach, 'M194 275Q280 253 272 160L304 150Q295 277 194 275')
  ink(c, blue, 'M80 194Q156 229 300 184L295 205Q152 254 88 216Z')
  ink(c, blue, 'M91 223Q157 260 292 213L289 219Q160 269 94 230Z')
  oval(c, light, 189, 157, 115, 35, -.06)
  oval(c, dark, 188, 158, 106, 26, -.06)
  oval(c, peach, 183, 158, 85, 18, -.06)
  oval(c, dark, 181, 162, 80, 14, -.06)
  ink(c, dark, 'M268 139C235 216 109 186 114 101Q119 12 237 23Q152 84 268 139')
  ink(c, gold, 'M269 137C222 209 103 175 111 90Q119 5 232 22Q150 75 269 137')
  ink(c, light, 'M263 139C169 193 91 60 224 23Q170 77 235 100L222 112Q230 132 263 139')
  ink(c, dark, 'M170 78Q189 89 200 73Q192 99 170 78M219 120Q210 123 201 114Q204 127 221 125')
  ink(c, peach, 'M173 98L164 109M182 97L173 108M191 96L182 107', 3)
  ink(c, light, 'M270 148C304 112 213 102 269 61Q301 42 264 15C337 45 235 63 277 103Q299 126 270 148')
  ink(c, gold, 'M300 109C255 86 316 66 300 37C336 64 274 81 300 109')
  // Slight offset shadow under the warm-ink pass.
  for (const [off,color] of [[10,dark],[5,peach],[0,light]]) {
    caps(c, 'NIGHT', 412 + off, 20 + off, 515, 116, color, 6, .19)
    caps(c, 'SHIFT', 391 + off, 153 + off, 529, 116, color, 6, .19)
  }
  caps(c, 'COFFEE FOR THE OTHER MORNING', 392, 298, 528, 22, gold, 25)
}

export function sideB(c) {
  const dark = '#37304b', blue = '#5c6588', sky = '#92acbc', teal = '#68a8a0'
  const cream = '#f6dbab', red = '#cf5849', yellow = '#efae54'
  rect(c, red, 0, 0, 1000, 340)
  oval(c, yellow, 810, 219, 303, 258)
  // A record at street level, with the label as a foothold.
  oval(c, dark, 808, 302, 312, 72, -.045)
  for (let i = 0; i < 12; ++i) {
    c.strokeStyle = i % 4 ? blue : sky
    c.lineWidth = i % 4 ? 1.4 : 2.3
    c.beginPath()
    c.ellipse(808, 302, 298 - 15 * i, 67 - 3.2 * i, -.045, 0, 6.29)
    c.stroke()
  }
  ink(c, sky, 'M518 339L661 309L553 336L691 311L609 334L718 310L646 340H518')
  oval(c, cream, 808, 302, 106, 25, -.045)
  oval(c, red, 808, 302, 91, 19, -.045)
  oval(c, dark, 808, 302, 10, 4)
  ink(c, dark, 'M776 241L771 287L732 297M773 286L794 292M814 243L851 284L827 296M850 284L873 278', 9)
  ink(c, red, 'M776 241L771 284L732 294M772 284L794 290M814 243L851 281L827 293M850 281L873 275', 5)
  // Proprietor. One side of his headphones has slipped off.
  ink(c, dark, 'M828 201L998 150L949 198L995 185L966 221L925 215L959 226L946 235L812 228')
  ink(c, blue, 'M862 195L986 157L944 192L920 193L955 176L898 197')
  ink(c, dark, 'M695 89C678-3 801 0 799 81C797 156 920 119 937 210C918 258 857 276 755 267C694 263 646 216 667 165Q677 140 695 89')
  ink(c, sky, 'M696 95C708 86 765 70 794 95C802 151 911 145 926 208Q889 269 768 261C697 261 658 220 671 171Q679 140 696 95')
  ink(c, blue, 'M700 89C678 7 788 3 794 77Q787 136 854 132Q815 202 749 209L770 192Q689 224 672 184Q670 151 700 89')
  ink(c, teal, 'M698 116L764 106L730 129Q754 135 784 120L739 156L782 141Q711 205 682 158L709 169L688 142')
  ink(c, dark, 'M754 29Q782 18 781 10L770 12L786 1Q808 25 770 40')
  ink(c, dark, 'M699 80L643 109L703 107L748 162L711 101Z')
  ink(c, red, 'M694 87L656 106L698 102L727 139L704 100Z')
  ink(c, cream, 'M703 89Q687 81 682 97L702 94')
  oval(c, dark, 726, 76, 22, 23)
  oval(c, cream, 726, 75, 19, 20)
  oval(c, dark, 720, 80, 11, 14)
  oval(c, cream, 716, 74, 4)
  ink(c, dark, 'M699 65L749 40L747 56L701 70')
  ink(c, dark, 'M765 180Q770 139 804 137Q863 129 948 208Q895 261 808 214Q776 204 765 180')
  ink(c, blue, 'M765 176Q791 100 940 205L895 198L917 210Q873 228 826 186L858 215Q799 214 765 176')
  ink(c, sky, 'M804 156L827 168L804 164L830 186L782 166M840 166L895 186L858 179L884 195L851 184')
  ink(c, dark, 'M703 44C702 6 803-31 796 87', 15)
  ink(c, red, 'M702 43C709 4 799-22 794 88', 8)
  oval(c, dark, 787, 92, 37, 47, -.15)
  oval(c, red, 795, 90, 30, 40, -.15)
  oval(c, cream, 802, 87, 13, 22, -.15)
  ink(c, dark, 'M809 117C878 140 825 181 855 204C884 226 954 239 893 266Q867 276 859 294', 5)
  for (const [x,y,a] of [[612,69,-.18],[590,154,.29],[878,48,.2]]) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    oval(c, dark, 0, 0, 13, 9, -.42)
    ink(c, dark, 'M5 1V-44L29-34V-23L12-31V0')
    c.restore()
  }
  c.save()
  c.translate(26, 47)
  c.rotate(-.034)
  caps(c, 'SIDE B', 9, 12, 491, 198, dark, 4)
  caps(c, 'SIDE B', 0, 0, 491, 198, cream, 4)
  caps(c, 'USED RECORDS', 4, 230, 451, 39, dark, 22)
  c.restore()
}

export function topFloor(c) {
  const dark = '#412238', cherry = '#b83647', cream = '#fed596', pink = '#f18a6e'
  rect(c,dark,0,0,1000,340)
  ink(c,cherry,'M0 0H263Q233 187 97 243L143 340H0M1000 0H794Q801 186 929 232L884 340H1000')
  ink(c,'#842b43','M0 0H150Q122 152 31 201Q78 127 83 0M888 0H921Q918 124 964 206Q902 154 888 0')
  for (const [x,y,r] of [[40,132,27],[99,98,13],[74,177,8],[760,70,10],[818,132,24],[885,179,13],[925,72,28]]) glint(c,cream,x,y,r)
  c.save()
  c.translate(68,131)
  c.rotate(-.043)
  caps(c,'TOP FLOOR',5,8,847,136,cherry,7)
  caps(c,'TOP FLOOR',0,0,847,136,cream,7)
  c.restore()
  caps(c,'COMEDY CLUB',254,282,429,34,pink,46)
  // The old stage mic doubles as the house comedian.
  c.save()
  c.translate(494,53)
  c.scale(.84,.84)
  c.rotate(.25)
  rect(c,cream,-8,45,16,23)
  ink(c,cream,'M-68-19C-68 83 68 83 68-19',8)
  oval(c,pink,0,0,52,52)
  rect(c,pink,-52,-34,104,35)
  for (const x of [-52,19]) {
    rect(c,dark,x,-35,33,7)
    rect(c,dark,x,-20,33,7)
  }
  ink(c,dark,'M-35-7Q-26-14-17-6L-18-1Q-27-7-35-2M13-5Q30-15 35-6L36-2Q22-7 13 0')
  ink(c,dark,'M-34 8Q10 17 29 4Q23 37 4 40Q-21 43-34 8')
  ink(c,cream,'M-27 12Q4 20 22 10L18 17Q0 24-24 18')
  ink(c,cherry,'M-11 34Q-1 22 12 32Q3 41-11 34')
  c.restore()
  for (const [x,y,r] of [[254,60,-.21],[329,83,.17],[576,41,.12]]) {
    c.save()
    c.translate(x,y)
    c.rotate(r)
    caps(c,'HA',0,-36,62,37,pink,8,.15)
    c.restore()
  }
}

export function crossTown(c) {
  const blue = '#236278', lake = '#558e9a', cream = '#fff1ce', shade = '#91b5b2', red = '#c35137'
  rect(c,blue,0,0,1000,340)
  ink(c,lake,'M0 52L578 0H765L0 151M0 241L1000 52V165L0 310')
  ink(c,cream,'M467 137L973 25L634 226L550 166Z')
  ink(c,shade,'M550 166L973 25L574 194L570 289Z')
  ink(c,'#303951','M574 194L973 25L570 289Z')
  ink(c,cream,'M574 194L973 25L730 264Z')
  ink(c,red,'M647 226L953 44L716 257Z')
  for (let i=0;i<3;i++) {
    const x = 720 + i*30, y = 12 + (2-i)*153
    rect(c,cream,x,y,206-i*34,4)
    rect(c,red,x+39,y+7,148-i*34,6)
  }
  caps(c,'CROSS',57,27,388,105,cream,7,.28)
  caps(c,'TOWN',22,150,414,105,cream,7,.28)
  caps(c,'MESSENGERS',28,278,384,37,cream,19,.28)
}
