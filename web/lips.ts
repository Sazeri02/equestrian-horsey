import * as T from 'three'
import {V,rand,clip,mesh} from './mesh'

// Cast from within the jaw, from the bit around to the front of the
// incisors. Group triangles by height once while fitting the lip contours.
export function lipSurface(g:T.BufferGeometry){
 const p=g.attributes.position,idx=g.index!.array
 const bands=new Map<number,number[]>()
 const band=(y:number)=>Math.floor(y*240)
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2]
  if(p.getX(a)<=1.30||p.getY(a)>=1.61)continue
  const u=band(p.getY(a)),v=band(p.getY(b)),w=band(p.getY(c))
  for(let j=Math.min(u,v,w);j<=Math.max(u,v,w);j++){
   if(!bands.has(j))bands.set(j,[])
   bands.get(j)!.push(a,b,c)
  }
 }
 const a=V(),b=V(),c=V(),hit=V(),ray=new T.Ray()
 function skin(side:number,angle:number,y:number){
  const faces=bands.get(band(y))??[]
  ray.origin.set(1.435,y,0)
  ray.direction.set(Math.sin(angle),0,side*Math.cos(angle))
  for(let i=0;i<faces.length;i+=3){
   a.fromBufferAttribute(p,faces[i]);b.fromBufferAttribute(p,faces[i+1]);c.fromBufferAttribute(p,faces[i+2])
   if(ray.intersectTriangle(a,b,c,false,hit))return hit.clone()
  }
  throw Error('Open jaw surface')
 }
 return skin
}

const smooth=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
function shift(x:number,y:number,z:number,d:T.Vector3){
 // More travel at the incisors than at the corner of the bit. Carry
 // the chin back as it lowers, leaving the nose and the bridle fixed.
 const reach=smooth((x-1.365)/.17)
 const line=1.511-.32*(x-1.405)
 const w=smooth((x-1.324)/.092)*smooth((line+.012-y)/.032)*(.42+.58*reach)
 return d.set(-.0068*w,-.015*w,.0015*w*z/.09)
}

export function chin(mesh:T.SkinnedMesh){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const index=g.morphAttributes.position!.length
 const pos=new T.BufferAttribute(new Float32Array(3*p.count),3),nor=pos.clone()
 const d=V(),normal=V(),gradient=V(),e=.0005
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<1.32||y>1.56)continue
  shift(x,y,z,d).toArray(pos.array,3*i)
  normal.fromBufferAttribute(n,i).normalize()
  const h=(a:number,b:number,c:number)=>normal.dot(shift(a,b,c,d))
  gradient.set(h(x-e,y,z)-h(x+e,y,z),h(x,y-e,z)-h(x,y+e,z),h(x,y,z-e)-h(x,y,z+e))
  gradient.multiplyScalar(.5/e).projectOnPlane(normal).toArray(nor.array,3*i)
 }
 g.morphAttributes.position!.push(pos)
 g.morphAttributes.normal!.push(nor)
 mesh.updateMorphTargets()
 return (gain:number)=>{mesh.morphTargetInfluences![index]=gain}
}

// A short settling movement around the bit, with a delayed response
// to the rider taking up the reins. Evaluate from replay time on seeks.
export function mouthing(time:number,mount:number,contact:number,collection:number){
 const phase=1.17*mount+time
 const relax=smooth((Math.sin(1.76*phase+.46*Math.sin(phase*.63))-.21)/.79)
 const chew=relax*(.5+.5*Math.cos(10.4*phase+.63*Math.cos(1.97*phase)))
 return clip(.045+(.18+.1*collection)*chew+.88*contact)
}

// A broken film of moisture collects beside the bit. Keep the occluded
// crease dry in the specular map even where the lips catch the light.
function lipMaterial(){
 const levels=[.8,.7,.64,.56,.44,.39,.63,1,.66,.42,.52,.67,.76]
 const rim=[0,0,0,.13,.7,1,.45,0,.31,.86,.51,.12,0]
 const width=128,noise=rand(521)
 const data=new Uint8Array(4*width*levels.length)
 for(let x=0;x<width;x++){
  const t=1-Math.abs(2*(x+.5)/width-1)
  const film=.33+.48*smooth((.38-t)/.3)+.21*Math.sin(.58*x+Math.sin(.43*x))
  levels.forEach((level,j)=>{
   const wet=rim[j]*clip(film+.43*(noise()-.38))
   const rough=level+(.17-level)*wet
   data.set([255,Math.round(255*rough),255,j===7?4:Math.round(140+115*wet)],4*(j*width+x))
  })
 }
 const tex=new T.DataTexture(data,width,levels.length)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return new T.MeshPhysicalMaterial({vertexColors:true,transparent:true,forceSinglePass:true,alphaTest:.02,
  roughness:1,side:T.DoubleSide,roughnessMap:tex,specularIntensityMap:tex})
}
// Broad, low follicles sit in three staggered rows. Each vibrissa
// leaves the skin on its own tangent before curving toward the lip.
const follicle=new T.SphereGeometry(1,8,5)
const whisker=new T.MeshStandardMaterial({vertexColors:true,roughness:.54})
function vibrissae(root:T.Group,skin:ReturnType<typeof lipSurface>,tone:T.Color,side:number,mount:number,pore:T.Material){
 const rng=rand((side===1?18:48)+mount*2213)
 for(let i=0;i<21;i++){
  const row=Math.floor(i/7)
  const angle=.22+.14*(i%7)+.067*(row%2)+.094*rng()
  const y=1.51+.0075*row+.005*rng()-.015*angle
  const p=skin(side,angle,y),out=V(Math.sin(angle),0,Math.cos(angle)*side)
  const diameter=.00135+.00065*rng()
  const patch=mesh(root,follicle,pore,p.x,p.y,p.z)
  patch.scale.set(diameter*.55,diameter*.48,.00034)
  patch.quaternion.setFromUnitVectors(V(0,0,1),out)
  const length=(.016+.032*rng())*(1-.24*row)
  const r=.00021+.00012*rng(),lean=.07+.48*rng(),drop=.22+.44*rng()
  const point=(u:number)=>p.clone().addScaledVector(out,length*u*(1-.22*u)-.00045)
   .add(V(length*lean*u,-length*u*(drop+.34*u),-side*length*.10*u*u))
  const g=new T.TubeGeometry(new T.CatmullRomCurve3([point(0),point(.5),point(1)]),5,r,4)
  const pos=g.attributes.position,colors=new Float32Array(pos.count*3)
  const dye=tone.clone().multiplyScalar(.57+.75*rng())
  for(let j=0;j<pos.count;j++){
   const t=g.attributes.uv.getX(j)
   const centre=g.parameters.path.getPointAt(t)
   const v=V().fromBufferAttribute(pos,j).lerp(centre,.85*t**1.4)
   pos.setXYZ(j,v.x,v.y,v.z)
   dye.clone().lerp(new T.Color(0xc5a984),.36*t*t).toArray(colors,3*j)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  mesh(root,g,whisker).name='Vibrissa'
 }
}
const finish=lipMaterial()
export function lips(root:T.Group,g:T.BufferGeometry,low:boolean,mount=0){
 const skin=lipSurface(g)
 const n=low?15:40
 const pos:number[]=[],open:number[]=[],uv:number[]=[],rgba:number[]=[],indices:number[]=[]
 const height=[-.022,-.018,-.014,-.01,-.0065,-.0038,-.002,0,.0018,.004,.007,.012,.017]
 const relief=[-.001,.001,.0027,.0042,.0046,.0035,.002,.0014,.0023,.0043,.0046,.0025,-.001]
 const shades=[.87,.89,.95,.91,.82,.66,.27,.035,.16,.64,.86,.96,.94]
 const tone=new T.Color([0x48332f,0x30292c,0x583625,0x635551,0x4b362d,0x392826][mount])
 const rows=height.length
 for(let i=0;i<=2*n;i++){
  const side=i<n?-1:1,t=1-Math.abs(i/n-1)
  const angle=-.34+(Math.PI/2+.34)*t
  // The corner rides up around the mouthpiece. Farther forward the two
  // soft pads of the upper lip hang slightly below the central cleft.
  const corner=1-smooth((t-.046)/.175)
  const pad=Math.exp(-(((t-.85)/.13)**2))
  const y=1.467+.047*(1-t)**2+.0025*Math.sin(t*Math.PI*2)
   +.0068*corner-.0021*pad+(low?.006*t*(2-t)*(1-corner):0)
  const radial=V(Math.sin(angle),0,side*Math.cos(angle))
  const edge=smooth(t/.072),weight=.42+.58*edge
  const cleft=Math.exp(-(((1-t)/.085)**2))
  for(let j=0;j<rows;j++){
   const mid=height[j]>0
   const h=y+height[j]*weight
   const p=skin(side,angle,h),change=shift(p.x,p.y,p.z,V())
   const roll=mid?Math.sin(Math.PI*(j-7)/5)*edge:0
   const sculpt=relief[j]*weight*(1-.36*cleft*(mid?1:.2))+roll*(.0014*corner+.0017*pad)
   p.addScaledVector(radial,sculpt)
   pos.push(...p.toArray())
   // The front rolls out as the jaw lowers. Keep the corners seated
   // against the bit and taper the motion back to the skin on both rims.
   const fold=j<=7?Math.sin(Math.PI*j/7)*edge:0
   change.y-=.0038*fold
   change.y+=roll*(.0014+.0027*pad)
   change.addScaledVector(radial,roll*(.0012*corner+.0036*pad))
   // The long facets on the simplified jaw cut through the opening.
   // Bow the centre out and bury the lower edge as the jaw drops.
   if(low)change.addScaledVector(radial,.0009*Math.cos(Math.PI*(j-7)/10))
   open.push(...p.add(change).toArray())
   const fleck=.053*Math.sin(57*t+side)*Math.cos(j*2.4+t*17)
   const color=tone.clone().lerp(new T.Color(0x6b3e40),j===5||j===6?.39:.04)
   color.multiplyScalar(shades[j]*(1+fleck))
   const alpha=edge*smooth(j/2.6)*smooth((12-j)/2.5)
   rgba.push(...color.toArray(),alpha)
   uv.push(i/(2*n),(j+.5)/rows)
   const k=i*rows+j
   if(i&&j)indices.push(k-rows-1,k-1,k,k,k-rows,k-rows-1)
  }
 }
 if(!low){
  const pore=new T.MeshStandardMaterial({color:tone.clone().multiplyScalar(.59),roughness:.71})
  for(const side of [-1,1])vibrissae(root,skin,tone,side,mount,pore)
 }
 const patch=new T.BufferGeometry()
 patch.setIndex(indices)
 patch.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 patch.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const shape=(data:number[])=>{
  const target=new T.BufferGeometry().setIndex(indices)
  target.setAttribute('position',new T.Float32BufferAttribute(data,3))
  target.computeVertexNormals()
  return target.attributes
 }
 const rest=shape(pos),yielding=shape(open)
 for(const key of ['normal','position'] as const){
  patch.setAttribute(key,rest[key])
  patch.morphAttributes[key]=[yielding[key]]
 }
 const mouth=mesh(root,patch,finish)
 mouth.name='Lip crease';mouth.castShadow=false
 return mouth
}
