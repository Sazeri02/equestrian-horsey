import * as T from 'three'
import {noise} from './weather'
import {bake,clip,rand,V} from './mesh'

// Vein-cut travertine has irregular horizontal beds, fine pores and
// scattered limestone inclusions. Keep the slope of the striations
// continuous at the edge of the 3.2 metre repeat.
export function travertine(){
 const size=512,r=rand(86761)
 const water=noise(332,8,8),sediment=noise(27,16,128)
 const voids=noise(86,128,256),sand=noise(938,64,64)
 const albedo=new Uint8Array(4*size*size),normal=albedo.slice()
 const height=new Float32Array(size*size)
 for(let i=0;i<height.length;i++){
  const x=(i%size)/size,y=Math.floor(i/size)/size
  const u=water(8*x,8*y),w=water(8*x+3,8*y+.26)
  const bed=sediment(16*x,128*y+2.9*u+.72*w)
  const grit=sand(64*x,64*y)
  const holes=voids(128*x,256*y)
  const gap=clip((holes+.31*bed+.15*grit-.235)*6.4)
  const tooth=r()-.5
  const stone=.863+.114*u+.079*w+.147*bed+.133*grit+.116*tooth-.243*gap
  const stain=clip(1.9*w-.19)*.083
  height[i]=.18*tooth+.096*grit+.21*bed-.655*gap
  albedo[4*i]=255*clip(stone)
  albedo[4*i+1]=255*clip(stone-stain*.47+.015*bed)
  albedo[4*i+2]=255*clip(stone-stain+.049*bed)
  albedo[4*i+3]=255
 }
 const at=(x:number,y:number)=>height[(y&511)*size+(x&511)]
 const n=V()
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=4*(y*size+x)
  n.set(at(x-1,y)-at(x+1,y),at(x,y-1)-at(x,y+1),2).normalize()
  normal[i]=Math.round(127.5*(1+n.x))
  normal[i+1]=Math.round(127.5*(1+n.y))
  normal[i+2]=Math.round(127.5*(1+n.z))
  normal[i+3]=255
 }
 const tile=(a:Uint8Array)=>{
  const t=new T.DataTexture(a,size,size)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.anisotropy=4;t.needsUpdate=true
  return t
 }
 return {map:tile(albedo),normalMap:tile(normal)}
}

// Detach the arcades before the ordinary colour merge. Turn faces share
// a bed elevation, with the depth axis used under horizontal overhangs.
export function quarry(root:T.Group){
 const works=new T.Group(),walks:T.Group[]=[]
 root.traverse(o=>{if(o instanceof T.Group&&o.name==='Pincio arcade')walks.push(o)})
 for(const walk of walks)works.attach(walk)
 bake(works,true,44)
 const mat=new T.MeshStandardMaterial({...travertine(),roughness:.818,vertexColors:true})
 mat.addEventListener('dispose',()=>mat.normalMap?.dispose())
 const uvs=new Map<T.BufferAttribute|T.InterleavedBufferAttribute,T.BufferAttribute>()
 for(const child of works.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]){
  const g=child.geometry,{position:p,normal:n}=g.attributes
  let uv=uvs.get(p)
  if(!uv){
   uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const flat=Math.abs(n.getY(i))>.75
    const side=Math.abs(n.getZ(i))<Math.abs(n.getX(i))
    uv.setXY(i,(flat||!side?x:z)/3.2,(flat?z:y)/3.2)
   }
   uvs.set(p,uv)
  }
  g.setAttribute('uv',uv)
  child.name='Travertine'
  child.userData.masonry=true
  child.material=mat
 }
 return ()=>root.add(...works.children)
}
