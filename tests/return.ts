import {readFileSync,writeFileSync} from 'node:fs'
import {strict as ok} from 'node:assert'
import * as T from 'three'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {xc,terrain} from '../content/courses'
import {cellId,rollingField} from '../web/ground'
import {splitSheet} from '../web/field'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const run=new Run(wasm,xc,0,1),s=run.s
let stopped=-1,last=-1,heading=0
run.follow=true
const scene=new T.Scene(),stream=rollingField(scene,xc,new T.Texture(),true)
const sequence:string[]=[],at=new Map<number,Float32Array>()
let maxError=0
for(let i=0;i<85000&&!run.finished;i++){
 const cmd=empty(),t=stopped<0?-1:i-stopped
 // Do not request fence 2 on the first approach. Back from the halt,
 // ride a right circle in trot and then restore steering assistance.
 if(i<4)cmd[5]=1
 if(t>160&&t<2020)cmd[5]=64
 if(t>=2020&&t<2022){cmd[5]=1;heading=s[3]}
 if(t>=2020&&t<2643)cmd[0]=1
 if(t===2020)run.follow=false
 if(t===2655)ok.ok(Math.abs(s[3]-heading-2*Math.PI)<.08,'Did not circle at the second question')
 if(t===2690)run.follow=true
 if(t>=2690&&t<2692)cmd[5]=1
 if((s[20]!==2||t>2655)&&s[20]>0&&s[21]<8.55&&last!==s[20]){cmd[5]|=8;last=s[20]}
 run.step(cmd,e=>{if(e.type===7&&stopped<0)stopped=s[0]})
 if(i%240===0||i>3850&&i<7100&&i%15===0){
  stream(s)
  const id=cellId(s[1],s[2])
  const tiles=scene.children.filter(t=>t.visible) as T.Mesh[]
  ok.equal(tiles.length,49)
  const here=tiles.find(tile=>tile.userData.tile===id)!
  ok.ok(here?.userData.fine,'Missing detailed surface at '+s[0])
  if(i>3850&&i<7100&&id!==sequence.at(-1))sequence.push(id)
  for(const g of xc.g.filter(g=>g.alt&&Math.hypot(g.p[0]-s[1],g.p[1]-s[2])<145)){
   for(const q of xc.g.filter(q=>q.num===g.num))ok.ok(tiles.some(t=>t.userData.fine&&t.userData.tile===cellId(...q.p)),'Branch not resident at '+g.num)
  }
  here.updateMatrixWorld()
  const hit=new T.Raycaster(new T.Vector3(s[1],15,-s[2]),new T.Vector3(0,-1,0)).intersectObject(here)[0]
  ok.ok(hit,'Surface missing under horse')
  maxError=Math.max(maxError,Math.abs(hit.point.y-terrain(s[1],s[2])))
 }
 if([3971,4200,4870,6300,6925,7230].includes(s[0]))at.set(s[0],s.slice())
}
const ride=run.finish(),splits=splitSheet(ride)
ok.deepEqual(sequence,['0/1','0/2','0/1','0/2'])
ok.equal(stopped,3971)
ok.equal(ride.events.filter(e=>e.type===7).length,1)
ok.deepEqual(ride.events.filter(e=>e.type===4).map(e=>xc.g[e.index].num),Array.from({length:35},(_,i)=>i+1))
ok.equal(ride.result.status,1);ok.equal(ride.result.score,30)
ok.equal(splits.length,10);ok.equal(splits[0].penalty,20)
ok.deepEqual(splits[0].stops,[2])
ok.ok(maxError<.005&&scene.children.length<66)
ok.ok(Math.abs(splits.reduce((s,q)=>s+q.duration,0)-ride.result.time)<1e-6)
ok.ok(Math.abs(splits.reduce((s,q)=>s+q.metres,0)-5570)<.01)
const replay=new Run(wasm,xc,0,1,0,0,ride)
for(const [tick,saved] of Array.from(at).reverse()){replay.seek(tick);ok.deepEqual(replay.s,saved)}
console.log('F — 35 efforts, refusal on tick',stopped,'crossed cells',sequence,'20 obstacle and 10 time penalties',ride.result.time.toFixed(2),'s')
console.log('Trajectory restored at',at.size,'bookmarks. Terrain pool',scene.children.length,'maximum sampled vertical error mm',(1000*maxError).toFixed(3))
if(process.argv.includes('--fixture'))writeFileSync('tests/traces/return.json',JSON.stringify({...ride,id:'return',time:0,c:xc.id}))
