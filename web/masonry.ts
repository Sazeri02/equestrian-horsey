// Running bond in metres. Each tile covers twelve stretchers and 32
// courses. The same height field drives bevels and the recessed joints.
import * as T from 'three'
import {rand,clip,V} from './mesh'
import {sections} from './batches'

export function brickwork(){
 const width=576,height=512
 const pigment=new Uint8Array(width*height*4),normal=pigment.slice()
 const elevation=new Float32Array(width*height),r=rand(244509)
 const stock=Array.from({length:12*32},()=>[.73+.26*r(),.78+.32*r(),.83+.42*r(),.7+.3*r()])
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const row=y>>4,u=x+.5+24*(row%2),v=y+.5
  const brick=stock[row*12+Math.floor(u/48)%12],k=y*width+x
  const dx=Math.abs(u%48-24),dy=Math.abs(v%16-8)
  const rim=Math.min(24-dx,8-dy)+.42*(r()-.5)
  const face=clip((rim-.65)*2),wear=.95+.085*r()-.065*Math.cos(.9*u+.9*v)
  const value=brick[0]*wear
  elevation[k]=1.47*brick[3]*clip((rim-.74)/1.65)+.14*(r()-.5)
  pigment[k*4]=255*clip(.78+(value-.78)*face)
  pigment[k*4+1]=255*clip(.994+(value*brick[1]-.994)*face)
  pigment[k*4+2]=255*clip(1+(value*brick[2]-1)*face)
  pigment[k*4+3]=255
 }
 const at=(x:number,y:number)=>elevation[((y+height)%height)*width+(x+width)%width]
 const n=V()
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const j=(y*width+x)*4
  n.set(at(x-1,y)-at(x+1,y),at(x,y-1)-at(x,y+1),2).normalize()
  normal[j]=Math.round(127.5*(1+n.x));normal[j+1]=Math.round(127.5*(1+n.y))
  normal[j+2]=Math.round(127.5*(1+n.z));normal[j+3]=255
 }
 const tile=(bytes:Uint8Array)=>{
  const t=new T.DataTexture(bytes,width,height)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.anisotropy=4;t.needsUpdate=true
  return t
 }
 // Values multiply the wall's linear vertex colours after the bounce bake.
 return {map:tile(pigment),normalMap:tile(normal)}
}

// Leave openings in the face itself, with a separate backing wall and
// angled views into the window reveals. Batch all four sides together.
export function masonry(){
 const pos:number[]=[],uv:number[]=[],color:number[]=[],idx:number[]=[]
 const p=V(),wash=new T.Color()
 function panel(g:T.Group,colour:number,x:number,y:number,z:number,w:number,h:number){
  const a=pos.length/3
  g.updateWorldMatrix(true,false)
  wash.set(colour)
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   const u=x+w*i,v=y+h*j
   p.set(u,v,z).applyMatrix4(g.matrixWorld)
   pos.push(p.x,p.y,p.z);uv.push(u/2.7,v/2.4)
   color.push(wash.r,wash.g,wash.b)
  }
  idx.push(a,a+1,a+2,a,a+2,a+3)
 }
 function finish(root:T.Group){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geometry.setIndex(idx);geometry.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({...brickwork(),roughness:.89,vertexColors:true})
  mat.addEventListener('dispose',()=>mat.normalMap?.dispose())
  for(const geo of sections(geometry,56)){
   const wall=new T.Mesh(geo,mat)
   wall.name='Facing brick';wall.userData.masonry=true
   root.add(wall)
  }
 }
 return {panel,finish}
}
