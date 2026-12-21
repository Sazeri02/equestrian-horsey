// CPU-only pose studies share the production rig. Texture paint calls
// can be inert, but the jacket also reads and modifies an RGBA buffer.
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const paint=new Proxy({
 createLinearGradient:gradient,createRadialGradient:gradient,
 getImageData:(_x:number,_y:number,width:number,height:number)=>({
  width,height,data:new Uint8ClampedArray(width*height*4)
 })
},{get:(ctx,k)=>Reflect.get(ctx,k)??noop})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>paint})},Path2D:class{}})
export {}
