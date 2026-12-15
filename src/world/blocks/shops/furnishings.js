// Small features behind the kerb line. The cases have real depth so they
// still read from the roof edge, directly above the awning.
const pine={kind:'wood',color:0xa36c53}
const dark={kind:'wood',color:0x4d3043}
const enamel={kind:'iron',color:0x393747}

function table({b,rand,obstacle},x,books){
  const w=books?1.82:2.28
  b.box(x,.34,.67,w-.14,.66,.55,dark)
  for(const j of [0,1,2]){
    b.box(x,.137+.19*j,.939,w-.08,.146,.051,pine)
  }
  for(const j of [-1,1])b.box(x+j*(w*.5-.09),.337,.968,.076,.653,.041,pine)
  b.box(x,.682,.68,w,.064,.719,pine)
  b.box(x,.767,1.012,w,.128,.049,pine)
  for(let j=0;j<=3;j++)b.box(x+w*(j/3-.5),.765,.68,.038,.13,.703,pine)
  const colors=books?[0x6f5965,0xbd6d54,0x567a84,0xe5b780]:[0xd28035,0xaa393e,0x9d9a56,0xdd994e]
  if(books){
    for(let j=0;j<31;j++){
      const u=x+rand()*(w-.17)-w/2, y=.76+rand()*.15
      b.box(u,y,.698,.052,y*.31,.216,colors[j%4],rand()*.12-.06)
    }
  }else{
    for(let j=0;j<3;j++){
      const left=x+w*(j/3-.5)+.104
      for(let k=0;k<14;k++){
        const u=left+k%4*.179+rand()*.045
        const z=.536+Math.floor(k/4)%3*.159
        const y=.795+rand()*.04+(k<12?0:.102)
        b.sphere(u,y,z,.101,.11,.093,colors[j+(rand()<.23?1:0)],5,3)
      }
    }
  }
  obstacle(x,.66,w,.84,.75)
}

function baskets({b,rand,obstacle},x){
  for(let j=0;j<4;j++){
    const z=.56+rand()*.21, u=x+j*.443-.66
    const h=.423+rand()*.15
    b.rod([u,0,z],[u,h,z],.153,enamel,9,.21)
    b.rod([u,h-.061,z],[u,h,z],.211,0x838496,9,.218,false)
    for(let k=0;k<17;k++){
      const v=h+.102+rand()*.489,a=u+rand()*.472-.236,t=z+rand()*.315-.155
      const leaf=rand()<.45?0x3c6866:0x607651
      b.tri([u,h-.03,z],[a+.043,v-.121,t],[a,v,t],{color:leaf,kind:'leaf'})
      b.tri([a,v,t],[a+.043,v-.121,t],[u,h-.03,z],{color:leaf,kind:'leaf'})
      if(k%3!==0)b.sphere(a,v,t,.067,.063,.055,[0xcd5f67,0xee996c,0xb9445a,0xebbc8a][j],4,2)
    }
  }
  obstacle(x,.619,1.85,.65,.588)
}

function board({b,art,a,obstacle},x){
  for(const j of [-1,1]){
    const u=x+j*.346
    b.beam([u,0,1.086],[u,1.211,.716],.073,.062,pine)
    b.beam([u,0,.456],[u,1.211,.716],.065,.056,dark)
  }
  b.box(x,1.162,.746,.784,.129,.104,pine)
  b.box(x,.15,1.04,.765,.055,.077,pine)
  const l=x-.344,r=x+.344
  art.quad([l,.16,1.042],[r,.16,1.042],[r,1.131,.744],[l,1.131,.744],{glow:.39},a.cards[0])
  b.quad([l,1.131,.744],[r,1.131,.744],[r,.16,1.042],[l,.16,1.042],dark)
  obstacle(x,.76,.767,1.182,.606)
}

function tickets({b},x){
  const gold={color:0xbd805f,kind:'zinc'}, warm={glow:1.12,color:0xffce87}
  b.box(x,.564,.386,1.254,1.121,.624,dark)
  b.box(x,1.115,.395,1.372,.086,.789,gold)
  b.box(x,2.218,.395,1.372,.255,.789,gold)
  b.box(x,2.169,.799,1.19,.077,.036,warm)
  b.box(x,1.608,.46,1.21,.976,.339,{color:0x665065,kind:'glass',glow:.21})
  for(const j of [-1,1]){
    b.box(x+j*.561,1.631,.648,.077,.954,.059,gold)
    b.box(x+j*.322,1.631,.648,.029,.954,.045,gold)
  }
  b.rod([x,1.638,.638],[x,1.638,.69],.166,gold,10)
  b.rod([x,1.638,.687],[x,1.638,.716],.129,dark,10)
  for(let j=0;j<7;j++)b.box(x+(j-3)*.156,.579,.704,.07,.877,.036,gold)
}

export function furnishings(d,x,w,i) {
  switch(i){
    case 1: table(d,x-w*.265,false); break
    case 2:
      tickets(d,x-4.499)
      d.obstacle(x-4.499,.406,1.335,2.261,.8)
      break
    case 3: table(d,x+w*.302,true); break
    case 4: baskets(d,x-w*.274); break
    case 7: board(d,x-1.684); break
  }
}
