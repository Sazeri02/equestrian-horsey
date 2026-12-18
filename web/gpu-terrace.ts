import {Mesh,type Scene,type Vector3} from 'three'
import {MeshLambertNodeMaterial} from 'three/webgpu'
import type {TerraceFill} from './terrace'
import {Fn,If,vertexColor,attribute,cos,sin,float,mix,smoothstep,normalGeometry,positionGeometry,transformNormalToView,uniform,varying,vec2,vec3} from 'three/tsl'

// WebGPU does not run onBeforeCompile. Use the same signed byte pivot
// and the same target vector updated by the replay as the GL material.
export function followPair(scene:Scene){
 const point=scene.userData.terraceTarget as Vector3|undefined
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
 // Negative timing bytes belong to the spectators' arms. Their
 // clock begins on landing over the final fence, independently of yaw.
 const finish=uniform(scene.userData.terraceFinish as Vector3)
 const shift=Fn(()=>{
  const out=vec3(0).toVar()
  If(finish.x.greaterThan(0).and(pivot.w.lessThan(0)),()=>{
    const age=finish.x.sub(.13).add(pivot.w.mul(.39))
    const lift=smoothstep(0,.31,age)
    const cycle=age.sub(.24).max(0).mul(float(2.12).sub(pivot.w.mul(1.29)))
    const close=sin(cycle.mul(Math.PI)).abs().pow(3)
    const amount=pivot.y.abs(),palm=pivot.z.greaterThanEqual(.2).select(1,0)
    const joint=vec3(.012,.061,.015),hand=vec3(float(.082).sub(close.mul(.099)),pivot.z.mul(.5).add(close.mul(.016)),-.031)
    const d=mix(joint.mul(mix(amount,float(1),palm)),hand,palm.mul(amount))
    const a=pivot.x.mul(Math.PI),x=d.x.mul(pivot.y.sign())
    out.assign(vec3(x.mul(cos(a)).add(d.z.mul(sin(a))),d.y,d.z.mul(cos(a)).sub(x.mul(sin(a)))).mul(lift))
  })
  return out
 })()
 m.positionNode=positionGeometry.add(shift).add(vec3(
  c.mul(offset.x).add(s.mul(offset.y)).sub(offset.x),
  nod,c.mul(offset.y).sub(s.mul(offset.x)).sub(offset.y)
 ))
 const n=normalGeometry
 const normal=vec3(c.mul(n.x).add(s.mul(n.z)),n.y,c.mul(n.z).sub(s.mul(n.x)))
 const fill=scene.userData.terraceFill as TerraceFill
 if(fill){
  const axis=uniform(fill.axis)
  const lateral=normal.xz.dot(axis.xz),rise=normal.y.mul(axis.y).add(.09)
  const spill=uniform(fill.cool).mul(rise.add(lateral).max(0))
   .add(uniform(fill.warm).mul(rise.sub(lateral).max(0)))
   .add(uniform(fill.ground).mul(float(.83).sub(normal.y.mul(.67))))
  Object.assign(m,{emissiveNode:vertexColor().rgb.mul(varying(spill))})
 }
 m.normalNode=varying(transformNormalToView(normal)).normalize()
 for(const o of scene.children)if(o instanceof Mesh&&o.geometry.hasAttribute('attention'))o.material=m
}
