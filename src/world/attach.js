// What a district does on the stage itself, such as a per-frame update, is
// split from the build: the builder makes the meshes and plain data, and an
// attachment hooks them up to the stage. On the main thread the attachment
// runs at once. A builder in a worker records it instead, and the stage runs
// it when it adds that district, with the same meshes and data.
const kinds=new Map()

// Returns a function to call as (ctx,...args). The arguments must be meshes
// or other objects the builder made, or plain data. It returns nothing.
// prepare(...args), when given, runs where the builder runs, at the call:
// work that only reads and measures what the builder made (bounds, index
// copies) is done there, and its result is what the stage hooks up. It
// returns the arguments for fn.
export function attachment(name,fn,prepare){
  if(kinds.has(name))throw new Error('Two attachments named '+name)
  kinds.set(name,fn)
  return (ctx,...args)=>{
    if(prepare)args=prepare(...args)
    if(ctx.attach)ctx.attach(name,...args)
    else fn(ctx,...args)
  }
}

export function attach(ctx,name,args){
  const fn=kinds.get(name)
  if(!fn)throw new Error('Unknown attachment '+name)
  fn(ctx,...args)
}
