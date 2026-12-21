import * as T from 'three'
import {shape} from './mandible'
import {ramp} from './grip'
import {V,mesh,rand,clip} from './mesh'

const {PI,cos,sin}=Math
const anchor=V(-.114,-.015,0),axes=V(.037,.034,.048)

// Project the hair envelope on the normal at the top of the stock.
// Keep the head in balance over the moving collar as the hip closes.
// Soft positive part over 14 mm so entering the influence is C1.
export function extendNeck(face:T.Group,torso:T.Group,thoracic:T.Matrix4){
 const axis=V(0,1,0).transformDirection(thoracic).applyQuaternion(torso.quaternion)
 const rim=V(.016,.514,0).applyMatrix4(thoracic).applyQuaternion(torso.quaternion).add(torso.position)
 const centre=anchor.clone().applyQuaternion(face.quaternion).add(face.position)
 const radius=axis.clone().applyQuaternion(face.quaternion.clone().invert()).multiply(axes).length()
 const deficit=radius+.003-centre.sub(rim).dot(axis)
 const distance=deficit<-.007?0:deficit>.007?deficit:(deficit+.007)**2/.028
 face.position.addScaledVector(axis,distance)
 return distance
}

// The texture follows the turn of the bun. Sample an irregular band of
// fibre colours at several widths. Carry the pattern across the seam.
function strands(hair:number,which:number,low:boolean){
 const random=rand(515+which),tint=new T.Color(hair)
 const w=low?256:1024,h=w/8,texels=new Uint8Array(w*h*4)
 const band=(n:number)=>{
  const noise=Array.from({length:n},()=>random()*2-1)
  return (t:number)=>{
   const p=t*n+2*n,a=Math.floor(p),u=p-a
   return noise[a%n]+(noise[(a+1)%n]-noise[a%n])*u*u*(3-2*u)
  }
 }
 const lock=band(23),curl=band(14),body=band(106),fibre=band(743),fine=band(516)
 const shade=new T.Color()
 for(let j=0;j<h;j++){
  const v=(j+.5)/h
  for(let i=0;i<w;i++){
   const u=(i+.5)/w
   const a=u+.007*sin(10*v+curl(u)*1.4)+.012*curl(u)
   const thread=fibre(a)+.6*fine(u+.003*sin(8*v+3*curl(u))+.005*v)
   const tone=1.22+.35*lock(u)+.35*body(a)+.61*thread+.11*random()
   shade.copy(tint).multiplyScalar(clip(tone,.27,2.6)*(.58+.49*sin(PI*v))).convertLinearToSRGB()
   const k=(j*w+i)*4
   texels[k]=255*shade.r;texels[k+1]=255*shade.g;texels[k+2]=255*shade.b;texels[k+3]=255
  }
 }
 const map=new T.DataTexture(texels,w,h)
 map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}
export function chignon(face:T.Group,hair:number,which:number,low:boolean){
 const map=strands(hair,which,low)
 const m=new T.MeshStandardMaterial({map,roughness:which===1?.7:.6,vertexColors:true})
 swept(face,m,which,low)
 temples(face,m,which,low)
 if(which===1)return
 const rows=low?12:38,cols=low?32:108
 const p=[],uv=[],index=[]
 for(let j=0;j<=rows;j++){
  const v=j/rows,b=.007+(PI-.014)*v
  for(let i=0;i<=cols;i++){
   const u=i/cols,t=2*PI*u
   const a=t+3.3*v+.36*sin(PI*v)+.23*which
   const roll=.024*cos(7*t+.57*sin(4*t))+.012*sin(13*t+.9*v)+.009*cos(19*t)
   const profile=1+roll*sin(b)
   const x=cos(b)*profile+.155*Math.exp(-(((1-v)/.098)**2))
   const r=sin(b)*profile
   p.push(anchor.x+axes.x*x*(which===2?.79:1),anchor.y+axes.y*r*cos(a)*(which===2?.91:1),axes.z*r*sin(a)*(which===2?.88:1))
   uv.push(u,v)
   const k=j*(cols+1)+i
   if(i&&j)index.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const n=g.attributes.normal,v=V()
 for(let j=0;j<=rows;j++){
  const k=j*(cols+1)
  v.fromBufferAttribute(n,k).add(V().fromBufferAttribute(n,k+cols)).normalize()
  for(const i of [k,k+cols])n.setXYZ(i,v.x,v.y,v.z)
 }
 rootTint(g,which,false)
 mesh(face,g,m).name='Coiled hair'
}

// Continue the texture of the bun through the hair swept back above
// the ears. Each row runs from the temple to the centre of the nape.
// Each column carries one lock from inside the helmet into the coil.
function swept(face:T.Group,m:T.MeshStandardMaterial,which:number,low:boolean){
 const cols=low?28:74,rows=low?12:26
 const pos:number[]=[],uv:number[]=[],index:number[]=[]
 for(const side of [-1,1]){
  const start=pos.length/3
  for(let i=0;i<=cols;i++){
   const u=i/cols
   const a=u*PI/2,s=sin(a),c=cos(a)
   const rib=.00049*sin(31*a+.74*sin(19*a+which))+.00028*sin(46*a)
   const path=which===1?null:new T.CatmullRomCurve3([
    V(.021-.142*s,.056,.075*c),
    V(.012-.137*s,.024,(.084+rib)*c),
    V(-.019-.105*s,-.009+.026*s,(.081+rib-.007*Math.exp(-94*u*u))*c),
    V(-.037-.083*s,-.031+.041*s,(.072+rib)*c),
    V(-.06-.059*s,-.041+.043*s,(.056+rib)*c),
    V(-.084-.034*s,-.038+.033*s,(.035+rib)*c),
    V(-.109-.007*s,-.028+.018*s,.014*c)
   ])
   for(let j=0;j<=rows;j++){
    const t=j/rows,p=path?path.getPoint(t):crop(u,t)
    if(!path){
     pos.push(p.x,p.y,side*p.z)
     uv.push(side*(u-1)*.91,t)
    }else{
     const clump=sin(PI*t)*sin(12*a+4*t+which)
     pos.push(p.x+.00075*clump*c,p.y+.00045*clump*c,side*p.z)
     uv.push(side*((.75+.05*which)*(u-1)+.003*sin(8*t+5*u)*c),t)
    }
    if(i&&j){
     const k=start+i*(rows+1)+j,b=k-rows-1
     if(side>0)index.push(b-1,k-1,k,b-1,k,b)
     else index.push(b-1,k,k-1,b-1,b,k)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const n=g.attributes.normal
 for(let j=0;j<=rows;j++){
  const i=cols*(rows+1)+j,k=i+(cols+1)*(rows+1)
  const mid=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,k)).normalize()
  for(const index of [i,k])n.setXYZ(index,mid.x,mid.y,mid.z)
 }
 rootTint(g,which,which===1)
 mesh(face,g,m).name='Swept hair'
}

// Short hair follows the back of the skull, with volume over the
// occiput and a close taper below the ears. Fall in local hair space
// so the texture combs downwards at the nape.
function crop(u:number,t:number){
 const a=u*PI/2
 const forward=cos(a)
 const edge=.004-.049*sin(a)**1.07-.006*ramp(u,.09,.32)+.00074*cos(18*a)+.00051*sin(45*a)*forward
 const y=.049+t*(edge-.049)
 const [x,w,d]=shape(y,1)
 const rib=.00042*cos(58*a+2.3*t)+.00027*cos(39*a-1.7*t)
 const front=.197*(1-t)**2-.041*t
 const sweep=a-front*forward
 const rise=ramp(y,edge-.002,edge+.037)
 const depth=.00016+(.008+.0022*ramp(-y,-.019,.026))*rise
 const width=.00013+.0056*rise+rise*rib
 return V(x-(d+depth+rise*rib)*sin(sweep),y,(w+width)*cos(sweep))
}

// The locks above each ear taper towards the skin. Use the same head
// cross sections as the cheek and leave space for the helmet webbing.
// The last few hairs break up the edge without a transparent layer.
function temples(face:T.Group,m:T.MeshStandardMaterial,which:number,low:boolean){
 const pos:number[]=[],uv:number[]=[],index:number[]=[]
 const random=rand(847+which),cols=low?14:35,rows=low?9:18
 for(const side of [-1,1]){
  const line=(u:number,t:number,tip=0,loose=0,swing=0)=>{
   const behind=1-ramp(u,.06,.68),short=which===1
   const fall=[.005,.018,.01][which]
   const end=-(short?.008:.024)*behind+.001-fall*ramp(u,.35,.8)
   const y=.038+(end-.038+tip)*t
   const wave=sin(t*PI)
   const top=-.012+.047*u,foot=short?-.031+.053*u:-.043+.062*u
   const x=top+(foot-top)*t+wave*((short?-.001:-.004)+swing)+.00059*side
   const [centre,w,d]=shape(y,which)
   const root=w*Math.sqrt(1-((x-centre)/d)**2)
   const rib=.00023*cos(71*u+4*t)+.00015*sin(52*u-2*t)
   const sweep=(short?.0016:.0029)*behind*(1-t)
   const volume=.00108+.0016*ramp(y,.003,.026)+sweep+rib
   const feather=1-ramp(u,.8,.994)
   const lift=volume*(.18+.82*feather)*(1-.92*ramp(t,.77,1))+loose
   pos.push(x,y,side*(root+lift))
   uv.push(side*(.34*u+.003*sin(6*t+8*u)),t)
  }
  const stitch=(k:number,stride:number)=>{
   const b=k-stride
   if(side>0)index.push(b-1,b,k,k,k-1,b-1)
   else index.push(b-1,k,b,k,b-1,k-1)
  }
  for(let i=0;i<=cols;i++){
   const u=i/cols,tip=random()*.002
   for(let j=0;j<=rows;j++){
    line(u,j/rows,tip)
    if(i&&j)stitch(pos.length/3-1,rows+1)
   }
  }
  const steps=low?5:10
  if(which===1){
   // Separate tapered tips at the edge of the cut, with fewer and
   // broader bundles on the compact mesh.
   for(let i=0;i<(low?43:219);i++){
    const u=.024+.945*random(),reach=.009+random()*.046
    const width=(low?.0048:.0024)*(.58+random()),lean=.019*(random()-.5)
    for(const sign of [-1,1])for(let j=0;j<4;j++){
     const f=j/3,t=.896+(.104+reach)*f
     const along=u+lean*f+width*sign*(1-.92*f),p=crop(along,t)
     const lift=.00012+.00044*sin(f*PI)
     pos.push(p.x-lift*sin(along*PI/2),p.y,side*(p.z+lift*cos(along*PI/2)))
     uv.push(side*(along-1)*.91,t)
     if(sign===1&&j){
      const k=pos.length/3-1,b=k-4
      if(side>0)index.push(b-1,k-1,k,b-1,k,b)
      else index.push(b-1,k,k-1,b-1,b,k)
     }
    }
   }
  }
  for(let i=0;i<(low?22:94);i++){
   const u=i%3?random():.89+random()*.184
   const tip=-.001-random()*(which===1?.0027:.0061)
   const swing=.0025*(random()-.5),angle=.042*(random()-.5)
   const thickness=.0024+random()*.0046
   for(const sign of [-1,1])for(let j=0;j<=steps;j++){
    const f=j/steps,t=.32+.68*f
    line(u+angle*f+sign*thickness*(1-.91*f),t,tip,.00027+.00048*sin(f*PI),swing)
    if(sign===1&&j)stitch(pos.length/3-1,steps+1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 rootTint(g,which,true)
 mesh(face,g,m).name='Temple hair'
}

// More scalp shows through towards the short ends. Mix the warm root
// tone into the combed fibres without changing depth writes or sorting.
function rootTint(g:T.BufferGeometry,which:number,fade:boolean){
 const uv=g.attributes.uv
 const colors=new Float32Array(uv.count*3).fill(1)
 if(fade)for(let i=0;i<uv.count;i++){
  const u=uv.getX(i),v=uv.getY(i)
  const mix=ramp(v,.73,1.035)**2*(1+.32*cos(371*u)+.14*sin(71*u))*[1.6,3.2,.76][which]
  colors[3*i]+=mix*2.5
  colors[3*i+1]+=mix*1.6
  colors[3*i+2]+=mix*1.25
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
}
