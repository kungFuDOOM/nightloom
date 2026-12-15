import {both,face,pad} from './ink.js'

// All the way out on the edge of the folded blanket, one paw and the
// striped tip of a tail hanging over. A few warm spots in a whole district.
export function nap(b,x,y,seed) {
  const coat={kind:'cloth',color:seed&2?0x4b4955:0xc29c80}
  const black=seed&2?0x282334:0x6d4c44, bib=0xffdeb3
  const blanket={kind:'cloth',color:seed&4?0xb4534b:0x376c72}
  b.push(x,y,.012)
  b.box(0,.017,0,.736,.034,.418,blanket,-.038)
  pad(b,-.019,.042,.006,.465,.216,{...blanket,ao:.56})
  face(b,-.152,.023,.223,.301,.008,0xdd9f6a)
  b.sphere(.024,.145,0,.236,.114,.12,coat,13,7)
  b.sphere(.148,.125,.045,.12,.09,.104,coat,10,5)
  b.sphere(.037,.086,.1,.101,.046,.047,bib,8,5)
  b.sphere(-.125,.132,.036,.106,.088,.109,bib,10,5)
  for (const d of both) {
    b.rod([-.128,.11,.099+d*.027],[-.246,.08,.151+d*.042],.042,coat,7,.032,false)
    b.sphere(-.263,.075,.152+d*.042,.06,.035,.041,bib,9,4)
  }
  b.push(-.172,.166,.102,-.25)
  b.sphere(0,0,0,.104,.087,.092,coat,13,7)
  for (const d of both) {
    const point=[d*.109,d>0?.117:.083,-.029]
    const base=[d*.038,.051,.042], edge=[d*.087,.029,.021], back=[d*.042,.04,-.064]
    b.tri(base,edge,point,coat)
    b.tri(point,edge,back,black)
    b.tri(point,back,base,coat)
    b.tri([d*.058,.058,.038],[d*.081,.046,.029],[d*.094,d>0?.096:.074,0],0xca7f68)
    b.sphere(d*.024,-.033,.076,.034,.024,.023,bib,7,4)
    b.quad([d*.021,.006,.094],[d*.04,-.002,.089],[d*.04,-.007,.089],[d*.021,.001,.094],0x251927)
    b.quad([d*.04,-.002,.089],[d*.065,.009,.079],[d*.064,.005,.079],[d*.04,-.007,.089],0x251927)
    b.tri([d*.018,.025,.095],[d*.028,.073,.064],[d*.041,.061,.074],black)
    for (let j=0;j<3;j++) {
      b.tri([d*.033,-.033+.006*j,.102],[d*.04,-.029+.006*j,.102],
        [d*(.098+j*.013),-.061+j*.023,.112],bib)
    }
  }
  b.tri([-.014,-.014,.101],[.013,-.014,.101],[0,-.025,.103],0x994f44)
  b.pop()
  const line=[[.203,.11,.036],[.264,.101,.089],[.299,.081,.181],
    [.277,.054,.268],[.233,.018,.303],[.195,-.062,.298],[.166,-.128,.306],
    [.115,-.156,.315],[.069,-.148,.313]]
  for (let i=1;i<line.length;i++) {
    const radius=.034-i*.0017
    b.rod(line[i-1],line[i],radius,i%2?coat:black,7,radius-.0017,false)
    if (i<line.length-1) b.sphere(...line[i],radius,radius,radius,black,7,4)
  }
  b.sphere(.068,-.147,.313,.025,.019,.019,bib,7,4)
  b.pop()
}
