import * as T from 'three'
import {V,mesh,loft,curve,group,oval,bake} from './mesh'

// Diamond stitching in blanket space. Fade the recessed seam and its
// relief together before the weave drops below a pixel.
export function blanket(){
 const mat=new T.MeshStandardMaterial({color:0xf1edda,roughness:.88,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 quilt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nquilt=position;')
  s.fragmentShader='varying vec3 quilt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 xy=vec2(quilt.x,quilt.y-.44*abs(quilt.z));
   vec2 uv=vec2(xy.x+xy.y,xy.x-xy.y)*17.;
   vec2 pitch=fwidth(uv);
   vec2 seam=abs(fract(uv)-.5);
   vec2 width=clamp(.57*pitch,.032,.45);
   vec2 thread=(1.-smoothstep(vec2(.0),width+.05,seam))*.07/width;
   float fade=1.-smoothstep(.25,.85,max(pitch.x,pitch.y));
   float crest=sin(6.283185*uv.x)*sin(6.283185*uv.y);
   diffuseColor.rgb*=1.+fade*(.052*crest-.275*max(thread.x,thread.y));
  `)
 }
 return mat
}

// Interpolate six panels over the riding helmet. Two recessed ventilation
// strips flank the centre panel. The peak curls down toward the temples.
export function shell(face:T.Group){
 const frame=group(face)
 const crown=new T.MeshPhysicalMaterial({color:0x111c30,sheen:.41,sheenColor:0x63718a,sheenRoughness:.74,roughness:.57,clearcoat:.16,clearcoatRoughness:.39})
 const rim=0x171821,metal=0xa8977b
 const rings=[[.025,.121,.103,-.012],[.029,.126,.106,-.012],[.04,.13,.108,-.012],[.07,.131,.109,-.013],[.091,.128,.107,-.014],[.111,.12,.102,-.017],[.136,.102,.084,-.019],[.155,.073,.062,-.018],[.168,.04,.037,-.018],[.173,.002,.002,-.016]]
 loft(face,crown,rings,84)
 const path=(a:number,offset:number)=>rings.map(([h,rx,rz,x])=>[x+(rx+offset)*Math.cos(a),h+offset*.5,(rz+offset)*Math.sin(a)])
 for(const sign of [-1,1]){
  for(const a of [1.4,2.49])curve(frame,0x25324a,path(sign*a,.00046),.00103,32,5)
  curve(frame,0x080a0f,path(sign*.243,-.0026).slice(1,-1),.006,34,9)
  curve(frame,metal,path(sign*.304,.00078).slice(2,-1),.00106,32,6)
  for(let j=0;j<7;j++){
   const a=sign*(.52+j*.082)
   oval(frame,rim,-.012+.1298*Math.cos(a),.047,.1078*Math.sin(a),.0024,.0059,.0026)
  }
 }
 const band=Array.from({length:81},(_,i)=>[-.012+.124*Math.cos(i*Math.PI/40),.0265,.105*Math.sin(i*Math.PI/40)])
 curve(frame,rim,band,.0028,80,7)
 const edge=(a:number,r:number)=>{
  const t=Math.cos(a)
  return V(-.012+(.127+r*.074*t)*t,.04-.013*(1-t)-r*(.012-.005*t)+.006*Math.sin(Math.PI*r),(.107+r*.015*t)*Math.sin(a))
 }
 const p=[],index=[],lip=[]
 for(let i=0;i<=56;i++){
  const a=(i/56-.5)*2.89
  for(let j=0;j<=10;j++){
   const k=i*11+j
   p.push(...edge(a,j/10).toArray())
   if(i&&j)index.push(k-12,k-1,k,k,k-11,k-12)
  }
  lip.push(edge(a,1).toArray())
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 crown.side=T.DoubleSide
 mesh(face,g,crown)
 curve(frame,rim,lip,.0025,64,8)
 curve(frame,metal,lip.map(([x,y,z])=>[x+.0023,y,z]),.00056,64,5)
 oval(frame,rim,-.018,.173,0,.013,.005,.013)
 oval(frame,metal,-.018,.176,0,.008,.0026,.008)
 bake(frame,true)
}
