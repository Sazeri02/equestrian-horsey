import assert from 'node:assert/strict'
import {Group,Mesh,MeshStandardMaterial} from 'three'
import {portrait} from '../web/portrait'
import {withDetail} from '../web/mesh'

// The sagittal profile can stay the same while a pinched crest catches
// a hard stripe of light. Measure the horizontal turn at 2 mm intervals
// over the bridge and tip, independently of the ring tessellation.
for(const low of [false,true])for(const rider of [0,1,2]){
 const face=new Group()
 withDetail(low,()=>portrait(face,rider,low,new MeshStandardMaterial(),false))
 const g=(face.getObjectByName('Complexion') as Mesh).geometry
 const {position:p,normal:n}=g.attributes
 const cols=low?78:154,rows=low?67:121
 let turn=0,span=0,count=0
 for(let i=0;i<rows*cols;i+=cols){
  const y=p.getY(i)
  if(y<-.029||y>-.006)continue
  const zero=Math.atan2(n.getZ(i),n.getX(i))
  const angles=[]
  for(const sign of [-1,1]){
   let j=0
   const at=(j:number)=>i+(sign*j+cols)%cols
   while(j<cols/4&&Math.abs(p.getZ(at(j)))<.002)j++
   const a=at(j-1),b=at(j)
   const t=(sign*.002-p.getZ(a))/(p.getZ(b)-p.getZ(a))
   const angle=Math.atan2(n.getZ(a)*(1-t)+n.getZ(b)*t,n.getX(a)*(1-t)+n.getX(b)*t)
   angles.push(angle)
   turn=Math.max(turn,Math.abs(angle-zero)*180/Math.PI)
  }
  span=Math.max(span,(angles[1]-angles[0])*180/Math.PI)
  count++
 }
 console.log({low,rider,count,turn,span})
 assert(count>=9&&turn<27&&span<50)
}
