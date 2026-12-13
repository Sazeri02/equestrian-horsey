import {readFileSync} from 'node:fs'
import {strict as check} from 'node:assert'
import * as T from 'three'
import {xc,terrain} from '../content/courses'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {joinery} from '../web/woodwork'

const terrainAtGate=xc.g.map(g=>terrain(...g.p))
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const paper=new T.MeshBasicMaterial({side:T.DoubleSide})
const meshes=xc.g.map(g=>g.k?new T.Mesh(joinery(g,false),paper):null)
const ray=new T.Raycaster()
const covered=new Set<number>()
let checked=0
const worst=new Map<number,{gap:number,tick:number,leg:number,question:number,horse:number,wide:boolean}>()
// At each 120 Hz sample over the body of a question, compare the simulated
// contact point, in world space, with what is actually drawn underneath.
// A brush can yield. A ditch is scored at its lips, not at the stone bed.
for(const horse of [0,1,2])for(const wide of [false,true]){
 const run=new Run(wasm,xc,horse,0)
 run.rec.wide=wide
 let fence=0,crossings=0
 for(let i=0;i<120*780&&!run.finished;i++){
  const cmd=empty();cmd[6]=0;cmd[1]=.12
  if(i<4)cmd[5]=1
  run.step(cmd,e=>{if(e.type===3){fence=e.index;crossings++}if(e.type===12)fence=0})
  if(!fence)continue
  const g=xc.g[fence],obj=meshes[fence]!,s=run.s
  const dx=Math.sin(s[3]),dv=Math.cos(s[3])
  for(let leg=0;leg<4;leg++){
   const f=48+4*leg
   const x=s[1]+dx*s[f]+dv*s[f+2]-g.p[0],v=s[2]+dv*s[f]-dx*s[f+2]-g.p[1]
   const right=x*g.d[1]-v*g.d[0],forward=x*g.d[0]+v*g.d[1]
   if(forward<0||forward>g.l)continue
   check(Math.abs(right)<g.w/2)
   ray.set(new T.Vector3(right,4,-forward),new T.Vector3(0,-1,0))
   const hit=ray.intersectObject(obj,false)[0]
   check.ok(hit,'missing question '+g.num)
   const gap=s[33]-terrainAtGate[fence]+s[f+1]-hit.point.y
   if(!worst.has(g.k)||gap<worst.get(g.k)!.gap)worst.set(g.k,{gap,tick:s[0],leg,question:g.num,horse,wide})
   covered.add(fence);checked++
  }
 }
 check.equal(crossings,35);check.equal(run.finish().result.status,1)
}
check.equal(covered.size,38)
console.log('Checked',checked,'airborne hoof points over',covered.size,'obstacles, six rides, Full')
console.log(Object.fromEntries(worst.entries()))
for(const kind of [3,4,6])check(worst.get(kind)!.gap>0,'Airborne contact point passed into a fixed surface')
