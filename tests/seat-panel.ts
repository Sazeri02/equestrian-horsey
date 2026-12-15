import assert from 'node:assert/strict'
import {Group,Mesh,Vector3} from 'three'
import {seatPanel} from '../web/seat-panel'
for(const low of [true,false]){
 const parent=new Group(),torso=new Group(),pose=seatPanel(parent,low)
 const panel=parent.children[0] as Mesh
 const g=panel.geometry,p=g.attributes.position,n=g.attributes.normal,tri=g.index!
 const a=new Vector3(),b=a.clone(),c=a.clone(),normal=a.clone()
 let min=1,samples=0
 for(let i=0;i<tri.count;i+=3){
  const first=tri.getX(i)
  a.fromBufferAttribute(p,first)
  b.fromBufferAttribute(p,tri.getX(i+1)).sub(a)
  c.fromBufferAttribute(p,tri.getX(i+2)).sub(a)
  normal.fromBufferAttribute(n,first)
  const cross=b.cross(c)
  assert.ok(cross.lengthSq()>1e-14)
  min=Math.min(min,cross.normalize().dot(normal))
 }
 assert.ok(min>.94,String(min))
 const axis=new Vector3()
 for(let i=-12;i<12;i++)for(let j=-12;j<=12;j++){
  const sweep=i/100,lean=j/48
  torso.rotation.set(lean*.48,-sweep,-.082*(i+11))
  torso.position.set(sweep*.45,1.7+lean*.1,lean*.7)
  axis.set(sweep,-lean,1).normalize()
  pose(torso,axis)
  assert.ok(a.set(0,0,1).applyQuaternion(panel.quaternion).distanceTo(axis)<1e-6)
  assert.ok(panel.position.equals(torso.position))
  samples++
 }
 console.log({low,samples,min,triangles:tri.count/3})
}
