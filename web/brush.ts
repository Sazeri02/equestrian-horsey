import * as T from 'three'
import type {Gate} from '../content/courses'
import {clip,rand} from './mesh'

let heath:HTMLImageElement|undefined,pending:Promise<void>|undefined
export function loadBrush(){
 if(typeof Image==='undefined')return Promise.resolve()
 if(!pending){
  const image=new Image()
  image.src='./heath.webp'
  pending=image.decode().then(()=>{
   if(image.naturalWidth===1024&&image.naturalHeight===256)heath=image
  },()=>{})
 }
 return pending
}

function spare(){
 // A coarse serrated outline for offline recovery without the atlas.
 const w=64,r=rand(12038),bytes=new Uint8Array(4*w*w*4)
 for(let j=0;j<w;j++)for(let i=0;i<w*4;i++){
  const y=j/w,x=2*((i+.5)%w)/w-1
  const distance=Math.abs(x)-Math.pow(Math.sin(y*Math.PI),.41)*(.4+.54*y)
  const light=(.35+.55*y)*(.75+.46*r())
  const alpha=distance<.17*r()-.025&&y>.05&&y<.96?255:0
  bytes.set([150*light,161*light,84*light,alpha],(j*4*w+i)*4)
 }
 const map=new T.DataTexture(bytes,4*w,w)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true
 return map
}
export function cuttings(){
 const map=heath?new T.Texture(heath):spare()
 map.name='Cut heather and dry stems'
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=2;map.needsUpdate=true
 return new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.34,roughness:.98})
}

// Each course layer follows the rising judged profile. The cards have
// independent normals on each side, with the top leaves facing the sky
// even when seen from the landing. Cross shoots close the overhead gaps.
export function bundles(g:Gate,low:boolean){
 const r=rand(2037*g.num+343)
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],uv:number[]=[],ids:number[]=[]
 const count=Math.ceil(g.w*(low?5.7:8.5)),rows=low?3:4
 const w=g.w/2
 for(let j=0;j<rows+2;j++)for(let i=0;i<count;i++){
  const cell=Math.floor(4*r()),dry=cell===2
  const x=(i+.5+.6*(r()-.5))/count*g.w-w
  const fan=j>=rows?j===rows?-1:1:0
  const z=fan?-g.l/2+.06*(r()-.5):-g.l*(j+.5+.56*(r()-.5))/rows
  const a=fan?.59*(r()-.5):(r()-.5)*1.31+(i%4===1?Math.PI/2:0)
  const c=Math.cos(a),s=Math.sin(a)
  const width=(.136+.076*r())*(low?1.17:1)
  const lean=.105*(r()-.5),spread=.076*(r()-.5)
  // A folded upper course spreads from the heart of the bundle in
  // both directions. It breaks up the rows in high and saddle views.
  const top=g.h-.03*r(),base=g.h-.419
  const lum=(dry?.65:.78)*(.75+.46*r())
  const r0=r()
  for(const face of [-1,1]){
   const n=positions.length/3
   for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
    const radius=u*width*(.74+.26*v)
    const dx=clip(x+radius*c+lean*v,-w-.009,w+.009)
    const dz=clip(z+radius*s+spread*v+fan*(v?.209:-.105),-g.l-.021,.021)
    const limit=top-.11*clip(1+dz/g.l)
    const dip=fan?.014+.041*r0+.116*(1-v):0
    positions.push(dx,fan?limit-dip:v?limit:base,dz)
    const light=fan?(v?.91:.63)*lum:v?lum:.106*lum
    colors.push(light,.97*light,.89*light)
    const y=fan?.974:v?.84:.38,q=face*Math.sqrt(1-y*y)
    normals.push(-s*q,y,c*q)
    uv.push((cell+.5+u*.48)/4,.02+.96*v)
   }
   if(face>0)ids.push(n,n+1,n+2,n,n+2,n+3)
   else ids.push(n,n+2,n+1,n,n+3,n+2)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setIndex(ids)
 geo.name='Packed brush '+g.num
 return geo
}
