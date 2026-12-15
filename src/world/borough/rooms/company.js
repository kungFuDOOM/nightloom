// Cameos seen from the pavement. In profile, face right, pivot at the ear.
// The shoulders, weight and gesture belong to each individual scene.
export function profile(p,x,y,s,hair=0,mirror=false,angle=0) {
  const { at, path, oval, line, pen, ink } = p
  at(x,y,s,()=>{
    path(ink,'M-3 3 Q-8 -5 -1 -6 Q4 -6 4 -1 L5.4 1 4.1 1.5 4.1 3 3 5 1 5 1 9 -4 8Z')
    if (hair===0) {
      path('#1c1830','M-4 10 Q-8 11 -10 7 C-6 6 -8 -4 -5 -5 Q-2 -9 3 -6 L5 -3 1 -4 -2 0Z')
      pen('#e68162',.75,'M-5 -5 Q-2 -9 3 -6')
    } else if (hair===1) {
      oval(ink,-5.6,-6.6,3.7,3.6)
      oval('#2b1a36',-2,-5,4.4,3.8)
      path(ink,'M-7 -5 L-4 -6 5 -3 4 -5 Q0 -9 -4 -8Z')
      line('#e67d55',.95,-5,-3,-2,-6)
      oval('#eda764',-.8,2,.85,1.35)
    } else if (hair===2) {
      path(ink,'M-5 0 Q-9 -7 -4 -7 Q-3 -10 1 -8 Q6 -8 5 -5 L3 -2 1 -4 -2 0Z')
      path('#362033','M0 1L4 3 4 2 4 6 1 7 -1 5Z')
      line('#ffb279',.8,.8,-1,4.5,-1,4.5,.6)
    } else if (hair===3) {
      path(ink,'M-4 6 Q-11 7 -9 1 Q-14 -3 -9 -6 Q-10 -12 -3 -11 Q0 -14 5 -10 Q11 -8 6 -3 L3 -4Z')
      pen('#e7764e',.9,'M-3 -11 Q0 -14 5 -10 Q11 -8 6 -3')
    } else if (hair===4) {
      path(ink,'M-5 3 Q-11 10 -6 18 Q-15 15 -11 4 Q-8 -5 -4 -5 Q-1 -11 4 -5 L4 -3 2 -4 -4 0Z')
      line('#efa05c',.85,-7,-3,-5,-1)
    } else {
      path('#17162e','M-5 1Q-8 -6 -1 -7Q4 -8 5 -4L1 -4 -3 1Z')
      line('#bf7559',.7,0,-7,3,-6,4,-5)
    }
    // Glancing light along a cheek.
    path('#d678545c','M1 -3 L3.5 -2 4 0 5 1 3.5 1 2.5 4 1 2Z')
  },mirror,angle)
}

export function cat(p,x,y,s=1,mirror=false) {
  const { at, path, pen, oval, ink } = p
  at(x,y,s,()=>{
    pen(ink,2.5,'M-3 -4 C-8 6 -22 -1 -18 -5')
    path(ink,'M-8 0 Q-14 -7 -5 -12 L-2 -18 -4 -23 1 -21 5 -23 6 -18 9 -16 8 -14 5 -13 4 -8 3 -2 7 0Z')
    path('#bb625972','M-8 -10 Q-5 -13 -3 -18 L-1 -12 -3 -7Z')
    oval('#dcaa68',5.25,-17,.62,.81)
    pen('#f999678c',.65,'M-9 -8 Q-7 -12 -5 -12 L-2 -18 M-4 -23 L1 -21')
  },mirror)
}
