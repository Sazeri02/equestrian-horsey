import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {coursesAt,visit} from '../content/circuit'
import {Pace,paceSections} from '../content/pace'
import {hoof,outline} from '../web/hoof'
import {withDetail} from '../web/mesh'
import {Run} from '../web/run'
import {empty} from '../web/sim'

// At the first Athens rail the two hind feet present different angles
// to the rear camera. Check the actual visible surfaces at both poses.
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const course=visit(coursesAt(0)[3],0,0,false),zones=paceSections(course)
const run=new Run(wasm,course,0,0),angles:number[]=[]
for(let tick=1;tick<=638;tick++){
 const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
 if(tick<=3)cmd[5]=1
 if(tick===638)cmd[5]=16
 run.step(cmd)
}
// The extended hind pair presents a steeper toe before recovery.
// Inspect both the current motion and the same input at revision 20.
const ride=run.finish()
for(const version of [20,21]){
 const replay=new Run(wasm,course,0,0,0,0,{...ride,version})
 const pair:number[]=[]
 for(const tick of [604,638]){
  replay.seek(tick)
  for(const i of [0,2]){
   assert.equal(replay.shoesAt(replay.s)[i],0)
   pair.push(replay.s[51+4*i])
  }
 }
 assert.deepEqual(pair.map(a=>Math.round(a*180/Math.PI)),version===20?[56,59,49,43]:[60,62,49,43])
 angles.push(...pair)
}

for(const low of [true,false])for(const fore of [false,true]){
 const foot=withDetail(low,()=>hoof(new T.Group(),fore,false,low))
 const shoe=foot.children[1] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 const wall=foot.getObjectByName('Hoof wall') as T.Mesh
 let draws=0
 foot.traverse(o=>{if(o instanceof T.Mesh)draws++})
 assert.equal(draws,2)
 const ray=new T.Raycaster(),up=new T.Vector3(0,1,0)
 const surface=(x:number,z:number,object:T.Object3D=wall)=>{
  ray.set(new T.Vector3(x,-.05,z),up)
  const hit=ray.intersectObject(foot,true)[0]
  assert.ok(hit&&hit.object===object)
  return hit.point
 }
 // A recessed groove separates the heels and closes towards the toe.
 // Keep the tip visibly above the ground and between the hollow quarters.
 const cleft=surface(-.046,0),apex=surface(.021,0)
 const lobes=[-1,1].map(side=>{
  const lobe=surface(-.046,side*.012)
  assert(lobe.y>.004&&lobe.y<.008&&cleft.y-lobe.y>.005)
  assert(surface(.021,side*.014).y-apex.y>.007)
  assert(surface(-.024,side*.024).y-surface(-.024,side*.04).y>.004)
  return lobe
 })
 assert(apex.y>.008&&apex.y<.012)
 assert(Math.abs(surface(outline(fore).length-.009,0,shoe).y)<1e-6)
 assert(surface(-.065,0).y>.004)
 // The worn nail heads follow the clinches on both branches of the U.
 // Sample actual intersections so a mirrored or missing UV fails here.
 const stamp=(angle:number)=>{
  const target=outline(fore).point(angle,.008,-.05)
  ray.set(target,up)
  const hit=ray.intersectObject(shoe)[0]
  assert.ok(hit?.uv&&shoe.material.map instanceof T.DataTexture)
  const {width,height,data}=shoe.material.map.image
  return data[4*(Math.floor(hit.uv.y*height)*width+Math.floor(hit.uv.x*width))]
 }
 for(const side of [-1,1])for(const nail of [.71,1.021,1.356]){
  assert(stamp(nail*side)>stamp((nail+.12)*side)+45)
 }
 // A grazing view should still reach the frog, without the heel or
 // the shoe hiding it as the forehand takes weight.
 if(!fore)for(const flex of angles){
  foot.rotation.z=-flex;foot.updateMatrixWorld(true)
  const camera=new T.Vector3(-2.4,.05,0)
  for(const point of [...lobes,apex]){
   const target=point.clone().applyMatrix4(foot.matrixWorld)
   ray.set(camera,target.clone().sub(camera).normalize())
   const hit=ray.intersectObject(foot,true)[0]
   assert.ok(hit&&hit.point.distanceTo(target)<1e-5)
  }
 }
 console.log({low,fore,draws,cleft:cleft.y-lobes[0].y,apex:apex.y})
}
