import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,visit} from '../content/circuit'
import {borders} from '../web/borders'
import {fenceContact} from '../web/fence-contact'
import {withDetail} from '../web/mesh'
import {obstacle} from '../web/venue'

// Only the printed number needs a canvas. Exercise the actual wing,
// fixed rails, ground boards, feet, number case and planter batches.
const noop=()=>{}
const paint=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(ctx,k)=>Reflect.get(ctx,k)??noop})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>paint})}})
for(const low of [true,false])withDetail(low,()=>{
 const scene=new T.Scene(),course=visit(coursesAt(0)[3],0,0,low,low)
 const enamel=new T.MeshStandardMaterial()
 const jump=(i:number)=>obstacle(scene,course,course.g[i],i,low,undefined,enamel)
 const first=jump(1),second=jump(2),spread=jump(4)
 // The single map carries a number on each face and a recessed grip
 // on the lid. Check the final canvas coordinates including the Y flip.
 const sign=first.local.getObjectByName('Fence number 1A') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 const map=sign.material.map!,{position,normal,uv}=sign.geometry.attributes
 map.updateMatrix()
 assert.equal(map.image.width,256);assert.equal(map.image.height,192)
 assert.equal(sign.geometry.index!.count,516)
 for(let side=0;side<4;side++){
  const face=96+side*8,cap=224+side*8
  const point=(i:number)=>map.transformUv(new T.Vector2(uv.getX(i),uv.getY(i)))
  assert(point(face).x===0&&point(face+1).x===1&&point(face+2).y===0)
  assert(point(face).y<point(cap+2).y&&point(cap+2).y<point(cap).y&&point(cap).y<1)
  assert(position.getY(cap)>.46&&normal.getY(cap)>0)
 }
 const a=course.g[1].w/2,b=course.g[4]
 spread.local.position.set(-8,0,-3)
 spread.local.rotation.y=.73
 borders(scene,course,low)
 const d=low?12:20,w=90*d,h=120*d
 function bake(){
  const pixels=new Uint8ClampedArray(w*h*4).fill(255)
  fenceContact(scene,pixels,w,h)
  return pixels
 }
 const pixels=bake()
 function sample(root:T.Object3D,x:number,z:number){
  const p=root.localToWorld(new T.Vector3(x,0,z))
  const k=4*(Math.floor((60+p.z)*d)*w+Math.floor((45+p.x)*d))
  assert.equal(pixels[k+3],255)
  return pixels[k]
 }
 for(const side of [-1,1]){
  // Just beyond the ends of both runners. The bare interval between
  // them remains bright, as does the centre under the raised poles.
  const inner=side*(a+.184),outer=side*(a+.812)
  assert(sample(first.local,inner,.565)<207)
  assert(sample(first.local,outer,-.396)<207)
  assert(sample(first.local,side*(a+.5),-.48)>240)
  assert(sample(first.local,inner,.79)>247)
  assert(sample(first.local,side*(a+.505),.59)<208)
  assert(sample(spread.local,side*(b.w/2+.153),-b.l-.084)<209)
 }
 assert.equal(sample(first.local,0,0),255)
 assert(sample(second.local,0,.245)<210)
 assert(sample(first.local,a+.865+.28,1.133+.334)<210)
 const tub=scene.children.find(o=>o instanceof T.Mesh&&o.name==='Flower border'&&o.geometry.userData.timber)!
 assert(sample(tub,.76,0)<207)
 assert(sample(tub,1.1,0)>251)
 // A second identical wing and sign cannot compound the occlusion.
 // The moving pole is handled exclusively by the live and far shadows.
 scene.add(first.local.clone())
 first.parts[0].position.y=.051
 assert.equal(Buffer.compare(new Uint8Array(bake().buffer),new Uint8Array(pixels.buffer)),0)
 console.log(d,'texels/m, Attica 1A, 1B, oblique spread, case, tub, overlaps and dropped pole passed')
})
