import * as T from 'three'

// Reuse the exact dome and the outermost row of each mountain strip.
// The upper half follows Three's longitude convention, which runs in
// the opposite direction from SphereGeometry's horizontal texture axis.
export function terrainLight(sky:T.Group,court:boolean,sun:T.Vector3){
 const width=256,height=width/2
 const dome=sky.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>
 const image=dome.material.map!.image as {data:Uint8Array,width:number,height:number}
 const slopes=sky.children.filter(o=>o.name.startsWith('Distant ridge ')).map(o=>{
  const geo=(o as T.Mesh).geometry
  return {p:geo.attributes.position,c:geo.attributes.color,count:o.userData.meridian/6+1}
 })
 const key=sun.clone().normalize(),out=new Uint16Array(4*width*height)
 const half=T.DataUtils.toHalfFloat,ray=new T.Vector3(),rgb=new T.Color(),hill=new T.Color()
 const direct=new T.Color(0xfff1d8),floor=new T.Color(court?0xe2c599:0xab975f)
 const grass=new T.Color(0x6f783c)
 for(let i=0;i<width;i++){
  const u=(i+.5)/width,a=(u-.5)*2*Math.PI,x=Math.cos(a),z=Math.sin(a)
  const ix=Math.floor((1-u)*image.width)
  const t=(Math.atan2(x,z)/(2*Math.PI)+1)%1
  let edge=0
  for(const {p,c,count} of slopes){
   const j=Math.round(t*(p.count/count-1))*count+count-1
   const h=(p.getY(j)-1.7)/Math.hypot(p.getX(j),p.getZ(j))
   if(h>edge){edge=h;hill.fromBufferAttribute(c,j)}
  }
  const stand=Math.min(20/Math.abs(x),40/Math.abs(z))
  for(let j=0;j<height;j++){
   const el=((j+.5)/height-.5)*Math.PI,y=Math.sin(el),r=Math.cos(el)
   const angle=y/r,k=4*(j*width+i)
   ray.set(r*x,y,r*z)
   if(y<0){
    rgb.copy(floor)
    if(!court)rgb.lerp(grass,.19+.17*Math.cos(6*a)*r)
    rgb.multiplyScalar(.31+.21*(-y))
   }else if(court&&1.7+angle*stand<(x<0?7.1:4.5)){
    // Shaded seating behind pale railings. Keep the short end open.
    const gap=stand*Math.abs(x)<10&&z>0
    rgb.copy(hill).multiplyScalar(gap?.78:.42+.18*Math.cos(32*a))
   }else if(angle<edge)rgb.copy(hill).multiplyScalar(.72)
   else{
    const iy=Math.floor((j+.5-height/2)*image.height/(height/2))
    const n=(iy*image.width+ix)*4,p=image.data
    rgb.setRGB(p[n]/255,p[n+1]/255,p[n+2]/255,T.SRGBColorSpace)
    // The directional key already supplies the sun. Limit the probe
    // to skylight and a soft aureole around it.
    const alignment=Math.max(0,key.dot(ray))
    const glow=2.8*alignment**84
    rgb.multiplyScalar(1.08)
    rgb.r+=direct.r*glow;rgb.g+=direct.g*glow;rgb.b+=direct.b*glow
   }
   out[k]=half(rgb.r);out[k+1]=half(rgb.g);out[k+2]=half(rgb.b);out[k+3]=half(1)
  }
 }
 const tex=new T.DataTexture(out,width,height,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.EquirectangularReflectionMapping
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.colorSpace=T.LinearSRGBColorSpace
 tex.name=court?'Dressage sky':'Attica sky'
 tex.needsUpdate=true
 return tex
}
