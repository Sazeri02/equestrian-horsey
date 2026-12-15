import {Mesh,type Scene} from 'three'
import {MeshLambertNodeMaterial} from 'three/webgpu'
import {attribute,cos,sin,normalGeometry,positionGeometry,transformNormalToView,uniform,varying,vec2,vec3} from 'three/tsl'
import {viewerTarget} from './terrace'

// WebGPU does not run onBeforeCompile. Use the same signed byte pivot
// and the same target vector updated by the replay as the GL material.
export function followPair(scene:Scene){
 const point=viewerTarget.get(scene)
 if(!point)return
 const target=uniform(point)
 const pivot=attribute('attention','vec4')
 const active=pivot.w.greaterThan(0).select(1,0)
 const offset=pivot.xy.mul(.4)
 const facing=pivot.z.mul(Math.PI)
 const delta=target.xz.sub(positionGeometry.xz).add(offset)
 const side=delta.dot(vec2(cos(facing),sin(facing).negate())).div(delta.dot(delta).add(1).sqrt())
 const phase=pivot.w.mul(2*Math.PI)
 const glance=target.y.mul(pivot.w.mul(.39).add(.74)).add(phase)
 const yaw=side.mul(sin(phase.mul(3)).mul(.22).add(.55)).add(sin(glance).mul(.092)).mul(active)
 const nod=sin(glance.mul(1.63).add(phase)).mul(.008).mul(active)
 const c=cos(yaw),s=sin(yaw)
 const m=new MeshLambertNodeMaterial({vertexColors:true})
 m.positionNode=positionGeometry.add(vec3(
  c.mul(offset.x).add(s.mul(offset.y)).sub(offset.x),
  nod,c.mul(offset.y).sub(s.mul(offset.x)).sub(offset.y)
 ))
 const n=normalGeometry
 const normal=vec3(c.mul(n.x).add(s.mul(n.z)),n.y,c.mul(n.z).sub(s.mul(n.x)))
 m.normalNode=varying(transformNormalToView(normal)).normalize()
 for(const o of scene.children)if(o instanceof Mesh&&o.geometry.hasAttribute('attention'))o.material=m
}
