// Madison Square's set pieces, where they stand (landmarks/msq.js draws
// them; features.js keeps the trees off them and sets the fountain, the
// tables and the strollers round them). Pure and worker-safe.
export const PIECES = {
  farragut:{x:-609,z:120,yaw:-Math.PI/2},
  seward:{x:-806,z:143.5,yaw:-2.3},
  flag:{x:-650,z:104.5},
  kiosk:{x:-810.2,z:198,yaw:Math.PI/2}
}
// Clear ground round each (metres across).
export const CLEAR = {farragut:21,seward:11,flag:6,kiosk:16}
