import { Box3 } from 'three'

// Neighbours in these static lists are usually on the same stretch of
// street. Bound short runs without changing the order of a single draw.
export function ranges(items,size,expand) {
  const groups=[]
  for(let start=0;start<items.length;start+=size) {
    const end=Math.min(items.length,start+size)
    const box=new Box3()
    for(let i=start;i<end;i++)expand(box,items[i])
    groups.push({start,end,box,active:true})
  }
  return groups
}
