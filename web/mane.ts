import {grooming} from './groom'
import * as T from 'three'
import {bake,group,material,mesh,oval,rand,V} from './mesh'
import {cervical,jaw} from './skin'

// Root each lock on the same curved crest as the horse. The hanging
// ends inherit the rotation at their roots, even down by the shoulder.
export function crest(root:T.Group,horse:T.SkinnedMesh,dress:boolean,low:boolean,mount=0){
 const {mane:base,streak}=grooming[mount]
 const mane=group(root),rng=rand(413)
 const hair=material(base,.72),warm=material(streak,.69)
 const count=dress?15:low?37:67
 for(let i=0;i<count;i++){
  const t=(i+.45)/count,x=.43+.591*t,y=1.672+.406*t+.074*Math.sin(t*Math.PI)
  if(dress){
   oval(mane,hair,x,y,.003,.032,.036,.035)
   oval(mane,warm,x-.013,y+.012,.019,.022,.019,.023)
   continue
  }
  const fall=.6+.4*Math.sin(Math.PI*t),length=(.135+.064*rng())*fall
  const curl=.036+.057*rng(),n=low?6:10,sides=low?4:6
  const high=.029+.014*rng()
  const path=new T.CatmullRomCurve3([
   V(x,y-.026,-.013),V(x-.013,y+high,.019),
   V(x-.024,y+.009,.066),V(x-curl*.69,y-length*.48,.117),
   V(x-curl,y-length,.153-.029*t+.012*rng())
  ])
  const g=new T.TubeGeometry(path,n,1,sides,false),p=g.attributes.position
  const v=V(),center=V(),radius=(low?.023:.014)*(.9+.35*rng())
  for(let j=0;j<=n;j++){
   const u=j/n
   path.getPointAt(u,center)
   for(let k=0;k<=sides;k++){
    const index=j*(sides+1)+k
    v.fromBufferAttribute(p,index).sub(center).multiplyScalar(radius*(1-.983*u**2.5)).add(center)
    p.setXYZ(index,v.x,v.y,v.z)
   }
  }
  g.computeVertexNormals()
  mesh(mane,g,i%6?hair:warm)
 }
 bake(mane)
 for(const part of [...mane.children] as T.Mesh[]){
  const g=part.geometry,p=g.attributes.position
  const ids=new Uint16Array(p.count*4),w=new Float32Array(p.count*4)
  const chunk=(low?7:11)*(low?5:7)
  for(let i=0;i<p.count;i++){
   const j=dress?i:Math.floor(i/chunk)*chunk,x=p.getX(j),y=p.getY(j)+(dress?0:.026)
   const poll=jaw(x,y),neck=cervical(x,y)*(1-poll)
   ids[4*i+1]=1;ids[4*i+2]=2
   w[4*i]=1-poll-neck;w[4*i+1]=neck;w[4*i+2]=poll
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
  g.setAttribute('skinWeight',new T.BufferAttribute(w,4))
  const lock=new T.SkinnedMesh(g,part.material)
  lock.bind(horse.skeleton,horse.bindMatrix.clone())
  lock.castShadow=lock.receiveShadow=true;lock.frustumCulled=false
  mane.remove(part);mane.add(lock)
 }
 return mane
}
