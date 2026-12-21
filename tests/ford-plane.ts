import assert from 'node:assert/strict'
import * as T from 'three'
import {xc,terrain} from '../content/courses'
import {fordPlane} from '../web/ford-plane'
import {poolCamera} from '../web/water-mirror'

const camera=new T.PerspectiveCamera()
let rays=0,peak=0
for(const num of [11,26]){
 const gate=xc.g.find(g=>g.num===num)!
 const pool=new T.Mesh(new T.PlaneGeometry(gate.w+6,14,52,72).rotateX(-Math.PI/2),new T.MeshStandardMaterial())
 const group=new T.Group()
 group.position.set(gate.p[0],terrain(...gate.p),-gate.p[1])
 group.rotation.y=-Math.atan2(...gate.d)
 group.add(pool)
 pool.position.z=-7
 const p=pool.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getZ(i)-7
  const x=a*(1+.042*Math.sin(1.3*b)+.028*Math.sin(2.9*b)+.019*Math.cos(b*4.86))
  const z=b+Math.abs(b+7)/7*(.21*Math.sin(x*1.15)+.091*Math.cos(x*3.7))
  const world=pool.localToWorld(new T.Vector3(x,0,z+7))
  const level=terrain(world.x,-world.z)+.068+.012*Math.sin(4*x+4*z)
  p.setXYZ(i,x,level-group.position.y,z+7)
 }
 const plane=fordPlane(pool.geometry)
 const matrix=pool.matrixWorld.clone().multiply(plane.local)
 const up=new T.Vector3(0,1,0).transformDirection(matrix)
 const world=(x:number,y:number,z:number)=>new T.Vector3(x,y,z).applyMatrix4(matrix)
 let before=0,after=0,span=0
 for(let i=0;i<p.count;i++){
  const height=p.getY(i)-.068
  const y=plane.positions.getY(i)
  before+=height**2
  after+=y*y
  span=Math.max(span,Math.abs(y))
 }
 const rms=(x:number)=>Math.sqrt(x/p.count)
 console.log({num,from:rms(before),to:rms(after),span})
 assert.ok(after<before*.01&&rms(after)<.013)
 assert(!poolCamera(camera,pool,world(0,-.2,0),plane))
 for(const system of [T.WebGLCoordinateSystem,T.WebGPUCoordinateSystem] as const){
  camera.coordinateSystem=system
  for(const point of [[-6,1.3,5],[0,.27,-17],[5,2,7],[2,7,-2],[0,28,0]] as const){
   const eye=world(...point)
   assert(poolCamera(camera,pool,eye,plane))
   // Use real directions in world space rather than the camera basis.
   for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)for(const height of [.1,.4,1.3,2.1,3.6]){
    const x=i/11,z=j/11
    const impact=world(x*plane.width,0,z*plane.height)
    const ray=impact.clone().sub(eye).reflect(up)
    const ndc=impact.addScaledVector(ray,height/ray.dot(up)).project(camera)
    const e=Math.hypot(ndc.x*.5-x,ndc.y*.5-z)
    peak=Math.max(peak,e)
    assert.ok(e<1e-10)
    assert.ok(ndc.z<1&&ndc.z>(system===T.WebGPUCoordinateSystem?0:-1))
    rays++
   }
  }
 }
}
console.log({rays,peak})
