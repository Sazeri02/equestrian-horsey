import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {clip,mesh,rand} from './mesh'
import {splitter,webbing} from './webbing'

// Ribbed nylon tape with a lock stitch just inside both rolled edges.
// Match stitches across the ends of the 40 mm repeat.
const width=128,height=384
let cache:ReturnType<typeof loom>|undefined
export function loom(){
 const r=rand(74132),n=width*height
 const normal=new Uint8Array(4*n),ink=new Uint8Array(4*n)
 const rise=new Float32Array(n),tau=Math.PI*2
 const bell=(x:number)=>Math.exp(-x*x)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const u=(i+.5)/width,v=(j+.5)/height,k=j*width+i
  const a=Math.cos(26*tau*u),b=Math.cos(72*tau*v)
  const rib=Math.cos((13*u+36*v)*tau)
  const grain=.31*a+.27*b+.29*rib+.13*r()
  const lane=(Math.abs(u-.5)-.324)*width
  const turn=(16*v+.5)%1-.5
  const stitch=bell((lane-.63*turn)/2.31)*bell((turn/.41)**2)
  const pit=bell(lane/2.78)*bell((.5-Math.abs(turn))/.139)
  const trough=bell(lane/4.05),hem=bell((Math.abs(u-.5)-.406)*88)
  rise[k]=.31*grain+.81*stitch+.42*hem-.34*trough-.55*pit
  const shade=clip(.474+.127*grain+.048*(r()-.5)+.664*stitch-.18*trough-.23*pit+.14*hem)
  ink.set([255*shade,255*shade*(1-.07*stitch),255*shade*(1-.14*stitch),255],4*k)
 }
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const k=j*width+i
  const x=rise[i===0?k:k-1]-rise[i===width-1?k:k+1]
  const y=rise[(k+n-width)%n]-rise[(k+width)%n]
  const f=127/Math.hypot(1,x,y)
  normal.set([128+x*f,128+y*f,128+f,255],4*k)
 }
 return {normal,ink}
}
function ribbon(){
 const layer=(data:Uint8Array)=>{
  const map=new T.DataTexture(data,width,height)
  map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.anisotropy=4
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
  return map
 }
 const {ink,normal}=cache??=loom()
 const mat=new T.MeshStandardMaterial({map:layer(ink),normalMap:layer(normal),vertexColors:true,roughness:.64})
 mat.normalScale.setScalar(.79)
 mat.color.setScalar(2.27)
 mat.addEventListener('dispose',()=>mat.normalMap?.dispose())
 return mat
}

// Radial section of each pivot, from the back flange across the
// pressed leather gasket, metal washer, inner channel and rivet cap.
export function pivots(){
 const body=0x332a25,iron=0x796e61,brass=0xc49b66
 const cut=[
  [8.3,-1.75,body,.42],[9,-1.1,body,.6],[9,1.86,body,.94],
  [8.64,2.47,body,1.2],[8.17,2.71,body,1.14],[7.8,2.72,body,.94],
  [7.56,2.5,body,.44],[7.31,2.72,body,.94],[6.55,2.73,body,.79],
  [6.13,2.44,body,.41],[5.82,2.37,iron,.54],[5.54,2.81,iron,1.1],
  [5.12,3.12,iron,1.28],[4.66,3.03,iron,.88],[4.32,2.89,iron,.46],
  [4.16,2.47,iron,.27],[3.96,2.51,brass,.58],[3.81,3.17,brass,.87],
  [3.62,3.53,brass,1.16],[3.26,3.77,brass,1.09],[2.56,3.91,brass,1],
  [2.23,3.94,brass,.98],[2.03,3.86,brass,.74],[1.85,3.98,brass,.96],[.98,4.06,brass,1.03]
 ]
 const points:number[]=[],rgb:number[]=[],ids:number[]=[]
 const n=36,tone=new T.Color(),{x,y,z}=splitter
 for(const side of [-1,1]){
  for(let j=0;j<cut.length;j++){
   const [radius,height,color,value]=cut[j],base=points.length/3
   for(let i=0;i<n;i++){
    const a=side*i*2*Math.PI/n
    points.push(x+.001*radius*Math.cos(a),y+.001*radius*Math.sin(a),side*(z+.001*height))
    tone.setHex(color).multiplyScalar(value)
    rgb.push(tone.r,tone.g,tone.b)
    const b=base+i,c=base+(i+1)%n
    if(j)ids.push(b-n,c-n,b,b,c-n,c)
   }
  }
  const cap=points.length/3
  points.push(x,y,side*(z+.00408));rgb.push(tone.r,tone.g,tone.b)
  for(let i=0;i<n;i++)ids.push(cap-n+i,cap-n+(i+1)%n,cap)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(ids);geo.computeVertexNormals()
 return geo
}

export function retention(face:T.Group,which:number){
 const straps=[-1,1].flatMap(side=>[true,false].map(front=>webbing(side,false,front,which)))
 mesh(face,mergeGeometries(straps),ribbon()).name='Helmet webbing'
 const lacquer=new T.MeshStandardMaterial({vertexColors:true,metalness:.47,roughness:.385})
 mesh(face,pivots(),lacquer).name='Helmet pivots'
}
