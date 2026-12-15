import { CanvasTexture } from 'three'
import { rng } from './atelier.js'

// Rook's river bird. The bill and two long legs finish the same brush gesture.
export function print() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const g = canvas.getContext('2d',{willReadFrequently:true})
  g.scale(1.024,1.024)
  g.translate(58,77)
  g.scale(.885,.935)
  // A little sideways wander in the marker. Anchor the corners, let the
  // curves keep the pressure trace of a real hand at full texture size.
  const shake = rng(453)
  function nib(path) {
    const line = new Path2D()
    let x, y, start
    for (const op of path.match(/[MLQCZ][^MLQCZ]*/g)) {
      const p = op.slice(1).trim().split(/\s+/).map(Number)
      if (op[0]==='M') {
        start = p
        x = p[0]
        y = p[1]
        line.moveTo(x,y)
        continue
      }
      const pts = op[0]==='Z' ? start : p
      const a=pts.at(-2), b=pts.at(-1)
      let length = Math.hypot(pts[0]-x,pts[1]-y)
      for(let j=2;j<pts.length;j+=2) length+=Math.hypot(pts[j]-pts[j-2],pts[j+1]-pts[j-1])
      const n=Math.ceil(length/2.6)
      let drift=0
      for(let j=1; j<=n; j++) {
        const t=j/n, q=1-t
        drift=.94*drift + (shake()-.5)*.95
        const d=(drift+(shake()-.5)*1.65)*Math.min(1,length*.009,t*17,q*12)/length
        const at = (v,w,i) =>
          pts.length===2 ? v*q + w*t :
          pts.length===4 ? q*q*v + 2*t*q*pts[i] + t*t*w :
          q*q*q*v + 3*t*q*q*pts[i] + 3*t*t*q*pts[i+2] + t*t*t*w
        line.lineTo(at(x,a,0)+(y-b)*d,at(y,b,1)+(a-x)*d)
      }
      x=a
      y=b
      if(op[0]==='Z') line.closePath()
    }
    return line
  }
  function paint(ink,path,alpha=1) {
    g.globalAlpha = alpha
    g.fillStyle = ink
    g.fill(nib(path))
  }
  const milk = '#ffefd1', blue = '#2fd5c5', shade = '#167c9c', key = '#161532'
  const ice = '#92f5dd'

  const rand = rng(64413)
  function flick(ink,width,x,y,h,k,u,v) {
    const size = Math.hypot(u-x,v-y)
    const nx = (y-v)/size, ny = (u-x)/size
    g.strokeStyle = ink
    for (let i=0;i<width*2;i++) {
      const r = (rand()-.5)*width
      const a = rand()*.12, b = .56+rand()*.47
      const bent = r*(.3+rand()) + (rand()-.5)*7
      g.globalAlpha = .14+.81*rand()
      g.lineWidth = .65 + rand()**3*2.8
      g.beginPath()
      for(let j=0;j<=18;j++) {
        const t = a+(b-a)*j/18, q = 1-t
        const d = q*r + 2*q*t*bent + rand()
        g.lineTo(q*q*x + 2*t*q*h + t*t*u + nx*d, q*q*y + 2*t*q*k + t*t*v + ny*d)
      }
      g.stroke()
    }
  }
  function spray(ink,x,y,n,spread) {
    g.fillStyle = ink
    for(let i=0;i<n;i++){
      const a=rand()*6.28, r=spread*rand()**1.35
      g.globalAlpha=.25+.75*rand()
      g.beginPath()
      g.ellipse(x+r*Math.cos(a),y+r*Math.sin(a),.44+rand()**3*2, .6+rand()**4*3.4,-.6,0,6.3)
      g.fill()
    }
  }

  // Far wing
  paint(shade,`M414 471 C465 231 780 259 838 92 Q825 182 754 239
    L943 153 Q843 261 672 321 L942 280 Q839 348 708 340
    L832 367 Q752 394 628 361Z`)
  paint(blue,`M415 448 C500 238 730 260 882 59 Q870 163 720 239
    Q856 198 952 134 L915 177 L938 166 Q858 233 652 283
    Q810 257 964 219 Q876 286 657 311 L741 313
    Q680 330 541 331 L572 345 Q492 343 415 448Z`)
  paint(ice,`M491 346 Q527 292 661 244 Q529 304 491 346Z
    M621 262 Q810 169 862 98 Q839 152 706 225 L739 202Z
    M748 250 Q840 216 922 169 Q860 215 748 250 Z`)
  paint(key,`M533 388 L928 317 Q874 337 760 348 L777 342 L553 388Z
    M601 355 L771 381 Q657 380 601 355Z`)

  // Trailing legs
  paint(blue,`M354 531 L222 554 L204 568 L101 618 L37 610 L82 630
    L25 654 L89 644 L65 660 L123 629 L224 591 L243 590 L373 562Z
    M341 575 L225 669 L210 697 L136 759 L63 773 L111 784
    L49 834 L128 795 L112 820 L151 789 L242 718 L258 709 L388 616Z`)
  paint(ice,`M219 575 L201 590 L143 607 L188 589Z M235 702 L178 745
    L230 686 L310 633 L245 699Z`)

  // A single white stroke through the breast, neck and head
  paint(milk,`M129 662 C231 585 279 445 397 424
    C507 402 481 606 593 649 C674 681 664 621 599 549
    C480 420 642 323 732 458 Q811 489 817 556
    L947 894 L742 588 Q712 573 684 496
    C652 439 568 460 658 556 C797 706 636 804 487 682
    L516 725 Q414 668 389 614 L399 659
    L347 625 L260 674 L288 623 L190 684 L239 631Z`)
  paint(blue,`M412 525 Q439 662 602 706 Q476 635 412 525Z
    M586 531 Q543 421 658 441 Q597 443 605 477 L597 470 L604 508
    Q635 583 680 604 L644 576 Q688 616 692 656 Q661 575 586 531Z`)
  paint(key,`M380 509 Q438 635 514 679 Q431 649 380 509Z
    M519 650 Q603 723 673 694 Q651 720 557 681Z
    M573 496 Q558 468 585 439 L595 435 Q565 459 573 496Z
    M618 500 L609 487 L612 468 Q606 499 665 564 Q692 602 706 636 Q704 595 618 500Z`)

  // Bill, crest and eye
  paint(blue,`M802 548 L945 892 L756 570 Q799 577 802 548Z`)
  paint(key,`M710 538 L783 565 L939 878 L766 577Z
    M751 532 L778 546 L771 544Z
    M492 339 C680 353 752 460 799 530
    Q757 548 739 507 Q697 436 629 430 L694 439
    Q624 373 492 339Z`)
  paint(blue,`M773 488 Q642 359 448 341 Q666 326 773 488Z`)
  paint(milk,`M748 488 Q780 500 784 522 Q749 536 748 488Z`)
  paint(key,`M756 502 Q767 493 777 511 Q775 527 761 518 Q753 514 756 502Z`)
  paint(milk,`M755 499 L764 503 L764 511 L755 509Z
    M810 608 L901 794 L856 682 L841 655Z`)

  // Near wing
  paint(milk,`M403 576 C666 224 285 244 264 15
    Q235 114 341 216 Q255 174 163 47
    Q169 170 259 241 Q119 145 82 68
    Q105 227 250 306 Q109 232 13 159
    Q101 316 282 372 L44 309 Q131 407 293 424
    L78 443 Q201 493 317 448 L145 567 Q230 549 326 517
    L273 591 Q341 573 403 576Z`)
  paint(blue,`M426 441 Q408 313 215 171 Q255 259 333 307
    Q190 251 122 187 Q213 310 329 354 L102 250
    Q224 366 333 385 L191 365 Q256 405 335 404
    L205 449 Q300 456 384 425 L310 502Z`)
  paint(key,`M414 537 C556 345 345 281 264 71
    Q281 164 392 270 L335 234 L383 280 L273 207
    Q483 364 414 537Z M192 315 Q249 360 374 380 L331 358Z
    M288 423 Q355 402 389 406 L370 413Z
    M191 627 Q376 422 421 452 Q341 576 191 627Z
    M236 628 Q342 584 397 518 Q340 617 236 628Z`)
  paint(blue,`M245 577 L280 556 Q353 499 390 475 Q332 532 245 577Z
    M177 539 L258 502 L302 468Z`)
  paint(ice,`M386 379 Q360 331 244 301 Q346 346 386 379Z
    M313 295 Q417 329 423 443 L394 366Z
    M342 403 Q386 381 415 428 L382 401Z`)

  // Slower loaded passes on the leading edges and a small comb of hatchwork.
  paint(blue,`M307 226 L367 263 L281 127 Q318 210 414 279 L395 276
    Q519 359 446 513 Q476 405 456 375 Q475 421 462 435
    Q457 365 414 312 Q458 373 451 429 Q457 339 307 226Z
    M321 440 L335 443 L249 495 L250 489 L116 460 L192 470Z
    M356 574 Q376 563 398 515 L389 567 L424 543 L375 608Z
    M462 593 L518 650 L507 645 L561 682 Q493 644 462 593Z
    M684 617 L708 648 L708 675 L689 689 L692 669 L684 669Z`,.35)
  paint(shade,`M408 547 L430 471 L421 482 L442 434 L439 451 L451 429Z
    M219 298 L319 345 L291 339 L334 363Z
    M500 343 Q612 321 722 262 L661 286 L706 243 L782 232 L738 256
    L807 234 L762 262 L832 244 L682 291 L730 272Z
    M163 406 L176 402 L213 414 L237 411 L217 421Z`,.44)
  paint(milk,`M602 316 Q646 271 800 167 L703 239 L772 206 L678 274
    Q645 281 602 316Z M722 260 L856 222 L817 243Z
    M270 273 L348 314 L322 309Z M279 321 L346 345 L324 344Z`,.33)
  function hatch(ink,x,y,w,n) {
    g.fillStyle = ink
    for(let i=0; i<n; i++) {
      const t = (i+.5)/n
      const q = Math.sin(t*Math.PI)*w + rand()*7
      g.globalAlpha = .45+.45*rand()
      g.beginPath()
      g.moveTo(x,y)
      g.lineTo(x+6,y-1)
      g.lineTo(x+q+3,y-q*1.3)
      g.fill()
      x+=7
      y-=1
    }
  }
  hatch(ice,500,382,20,7)
  hatch(blue,636,678,16,7)
  hatch(key,185,458,18,10)
  hatch(milk,791,240,18,9)
  // Runs from the wet edge, and the points where she flicked the brush.
  paint(blue,`M109 446 Q119 432 133 453 Q120 453 121 481 C130 505 110 496 116 480 Q117 454 109 446Z
    M185 460 Q185 474 192 472 L192 527 Q190 539 186 527Z
    M804 301 Q853 311 924 282 L895 300 L882 301 Q886 330 884 370 C896 394 874 394 880 370 L876 302Z
    M512 668 Q524 800 521 814 C530 835 507 841 513 814 Q518 797 506 663Z
    M522 675 L529 757 Q534 772 533 757 L527 673Z`)
  paint(milk,`M946 398 Q906 460 836 464 Q915 462 873 549
    Q924 463 984 461 Q913 465 946 398Z
    M836 444 L775 441 L816 438 Z`)
  paint(blue,`M882 479 L844 488 L824 483 L859 481Z
    M956 430 L986 399 L964 427Z`)
  // Marker tag
  paint(blue,`M290 812 L294 792 Q357 735 395 766
    Q407 786 338 816 L447 864 Q397 856 320 823
    L305 855 L298 856 L332 785 L351 775 L333 805
    Q383 785 385 770 Q358 756 290 812Z
    M398 804 L443 742 L446 755 L422 795 L477 767
    L433 799 L467 842 L444 835 L413 807 L392 834 L382 828 Z
    M255 870 L396 853 L405 864 L294 871 L288 876Z
    M330 878 L420 870 L402 879Z
    M332 748 L360 733 L355 742 L418 714 L405 730 L437 724
    L372 758 L391 740 L350 750 L356 742Z`)
  paint(milk,`M266 800 L251 813 L251 798 L286 773Z
    M463 845 L475 842 L486 849 L469 857Z
    M494 841 L503 842 L501 847 L491 848Z`)
  flick(blue,19,755,243,886,210,969,119)
  flick(blue,14,922,260,749,313,652,300)
  flick(ice,12,701,239,827,159,870,85)
  flick(shade,20,633,309,842,310,918,300)
  flick(key,13,615,338,777,331,917,307)
  flick(milk,8,795,634,860,748,953,904)
  flick(blue,11,722,456,621,358,497,338)
  flick(milk,15,687,619,764,797,497,701)
  flick(blue,13,458,626,531,710,602,716)
  flick(key,12,440,639,506,723,580,738)
  flick(blue,10,279,618,190,761,54,843)
  flick(milk,16,218,637,289,612,401,513)
  flick(milk,15,106,462,194,484,307,453)
  flick(blue,24,251,414,345,409,438,440)
  flick(key,19,349,366,141,305,43,207)
  flick(milk,15,234,360,68,294,25,153)
  flick(milk,13,127,193,54,108,58,59)
  flick(milk,19,170,93,199,193,264,253)
  flick(ice,13,233,209,395,329,415,386)
  flick(milk,18,276,93,278,155,398,247)
  flick(milk,16,446,305,539,388,464,514)
  flick(key,12,462,423,445,355,372,277)
  flick(blue,13,176,433,123,452,73,454)
  flick(blue,18,313,598,156,657,42,645)
  flick(milk,18,166,653,246,617,328,549)
  flick(milk,13,86,430,122,454,215,457)
  flick(milk,8,127,399,182,433,245,426)
  flick(blue,12,504,673,531,705,563,715)
  flick(milk,11,547,462,550,411,630,390)
  flick(ice,13,415,404,402,354,347,311)
  flick(blue,14,660,274,866,257,946,219)
  flick(blue,15,693,214,835,132,884,38)
  flick(blue,13,463,456,480,368,418,305)
  flick(key,12,631,349,766,341,827,324)
  flick(blue,9,610,504,649,544,680,615)
  flick(milk,11,747,532,782,564,807,572)
  flick(blue,11,309,635,247,655,178,748)
  flick(ice,9,199,741,151,754,97,810)
  flick(milk,5,468,843,486,859,494,829)
  spray(blue,112,431,130,92)
  spray(milk,240,271,72,73)
  spray(milk,293,169,52,68)
  spray(blue,367,388,69,74)
  spray(milk,217,608,32,53)
  spray(blue,723,277,78,122)
  spray(blue,853,212,112,95)
  spray(milk,652,427,36,51)
  spray(blue,510,710,90,110)
  spray(milk,639,704,56,64)

  const tex = new CanvasTexture(canvas)
  tex.flipY = false
  return tex
}
