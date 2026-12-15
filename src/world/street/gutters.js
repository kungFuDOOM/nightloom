// Pad all the decals at once. Copying rectangles from the same canvas
// during painting forces the browser to snapshot the sheet for every edge.
export function gutters(ctx,tiles,pad) {
  const {width,height}=ctx.canvas
  const image=ctx.getImageData(0,0,width,height)
  const pixels=new Uint32Array(image.data.buffer)
  for(const [x,y,w,h] of tiles) {
    const left=Math.max(0,x-pad),right=Math.min(width,x+w+pad)
    for(let j=y;j<y+h;j++){
      const row=j*width
      pixels.fill(pixels[row+x],row+left,row+x)
      pixels.fill(pixels[row+x+w-1],row+x+w,row+right)
    }
    for(let j=1;j<=pad;j++){
      const top=y*width,bottom=(y+h-1)*width
      if(y-j>=0) pixels.copyWithin(top-j*width+left,top+left,top+right)
      if(y+h+j<=height) pixels.copyWithin(bottom+j*width+left,bottom+left,bottom+right)
    }
  }
  ctx.putImageData(image,0,0)
}
