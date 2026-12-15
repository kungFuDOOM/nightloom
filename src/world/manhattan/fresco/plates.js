// The gutter allows for the coarser mip levels and rounding in packed UVs.
export const width=1096
export const plates={}
function row(keys,y,w,h,border=6,x=0,turn=false) {
  for(const key of keys.split(' ')){
    const a=x+border,b=x+w-border,t=y+border,d=y+h-border
    const uv=[[a/width,1-d/1024],[b/width,1-d/1024],[b/width,1-t/1024],[a/width,1-t/1024]]
    if(turn)uv.push(uv.shift())
    plates[key]={x:a,y:t,w:b-a,h:d-t,turn,uv}
    x+=w
  }
}
row('heron claw liner pearl',0,256,256)
row('vigil courier dancer avery',256,256,256)
row('canvas flour eye lift hose assay',512,160,176)
row('rent steps keys wax time cable',688,160,176)
row('salt ink encore',864,256,160)
row('coral',512,64,176,4,960)
row('sway',688,64,176,4,960)
row('alto rio valse luna',864,64,160,4,768)

// A narrow margin for the hotel and the horizontal panels on the mills.
// Keep the old shellac ad on the worn part of the sheet.
row('starling',0,36,512,4,1024)
for(const [i,key] of ['gull','book','press'].entries())row(key,168*i,36,168,4,1060,true)
row('voice',512,72,176,4,1024,true)
row('disc',688,72,176,4,1024,true)
row('booth',864,72,160,4,1024,true)

// The first coordinate measures across the bent glass channel.
export const gloss=[[0,0],[0,1],[1,1],[1,0]]

export function letter(b,key,x,y,z,w,h,style) {
  const u=x-w/2,r=x+w/2,l=y-h/2,t=y+h/2
  b.quad([u,l,z],[r,l,z],[r,t,z],[u,t,z],style,plates[key].uv)
}
