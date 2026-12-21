import {strict as assert} from 'node:assert'
import * as T from 'three'
import {poolCamera} from '../web/water-mirror'
import {coursesAt} from '../content/circuit'

const camera=new T.PerspectiveCamera()
let checks=0,worst=0
for(let site=0;site<10;site++){
 const course=coursesAt(site)[3]
 const gates=course.g.filter(g=>g.k===2)
 assert(gates.length)
 for(const g of gates){
  const group=new T.Group()
  group.position.set(g.p[0],0,-g.p[1])
  group.rotation.y=-Math.atan2(...g.d)
  const pool=new T.Mesh(new T.PlaneGeometry(g.w,g.l).rotateX(-Math.PI/2),new T.MeshStandardMaterial())
  pool.position.z=-g.l*.5
  group.add(pool)
  const world=(x:number,y:number,z:number)=>pool.localToWorld(new T.Vector3(x,y,z))
  assert(!poolCamera(camera,pool,world(0,.05,4)))
  for(const system of [T.WebGLCoordinateSystem,T.WebGPUCoordinateSystem] as const){
   camera.coordinateSystem=system
   for(const xyz of [[0,4,6],[8,.57,-1],[-9,2,-4],[.04,33,.2],[0,1,-14],[10,.31,17]] as const){
    const eye=world(...xyz)
    assert(poolCamera(camera,pool,eye))
    for(const x of [-.49,-.15,0,.48])for(const z of [-.48,-.13,.34,.47])for(const y of [.1,.49,1.4,2.6,3.7]){
     // Construct an incident ray with the water-plane normal component
     // reversed. Project a point on that ray through the reflection camera.
     const p=world(x*g.w,.068,z*g.l)
     const ray=p.clone().sub(eye).reflect(new T.Vector3(0,1,0))
     const hit=p.addScaledVector(ray,y/ray.y).project(camera)
     const error=Math.hypot(hit.x*.5-x,hit.y*.5-z)
     assert(error<1e-10)
     assert(hit.z<1&&hit.z>(system===T.WebGPUCoordinateSystem?0:-1))
     worst=Math.max(worst,error)
     checks++
    }
   }
  }
 }
}
console.log({checks,worst})
