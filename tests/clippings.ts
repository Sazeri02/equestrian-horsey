import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {clippings} from '../web/clippings'
import {sward} from '../web/sward'
import type {Impression} from '../web/footing'
import {visit} from '../content/circuit'
import {schooling} from '../content/courses'
import {Run} from '../web/run'
import {empty} from '../web/sim'

const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(.014,0),new T.MeshLambertMaterial(),360)
const draw=clippings(sward(schooling))
const hind:Impression={speed:7.7,x:0,v:0,dir:0,tick:0,limb:0,off:26}
for(let t=-1;t<92;t++){
 assert.equal(draw(mesh,[{...hind,speed:1.75}],t,0),0)
 assert.equal(draw(mesh,[{...hind,speed:3}],t,0),0)
}
assert.equal(draw(mesh,[{...hind,off:undefined}],35,0),0)
assert.equal(draw(mesh,[{...hind,limb:1}],35,0),0)
assert.ok(draw(mesh,[hind],35,0)>3)
assert.ok(draw(mesh,[hind],35,359)===360)
assert.equal(draw(mesh,[hind],96,0),0)
const matrix=new T.Matrix4()
const n=draw(mesh,[hind],35,0)
for(let i=0;i<n;i++){
 mesh.getMatrixAt(i,matrix)
 assert.ok(matrix.elements[14]>.05&&matrix.elements[13]>0)
}
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const site of [0,1,2,3,4,5,6,7,8,9]){
 const c=visit(schooling,site,0,false),render=clippings(sward(c))
 const trace=JSON.parse(readFileSync('tests/traces/school.json','utf8'))
 trace.c=c
 const run=new Run(wasm,c,0,trace.help,0,0,trace),records:Impression[]=[]
 const samples=new Map<number,number[]>()
 const capture=(tick:number)=>{
  const k=render(mesh,records,tick,0)
  assert.ok(k<360)
  return [k,...mesh.instanceMatrix.array.slice(0,k*16),...mesh.instanceColor!.array.slice(0,k*3)]
 }
 let peak=0,count=0
 while(!run.finished&&run.s[0]<trace.ticks){
  run.step(empty(),e=>{if(e.type===1)records.push(e.impression!)})
  const t=run.s[0],k=render(mesh,records,t,0)
  peak=Math.max(peak,k)
  if(k)count++
  if(t%61===0||t>=710&&t<=805)samples.set(t,capture(t))
 }
 assert.ok(peak>10&&count>500)
 for(const [tick,old] of [...samples].reverse()){
  run.seek(tick);records.length=0
  run.restoreFooting(m=>records.push(m))
  assert.deepEqual(capture(tick),old)
 }
 console.log('Site',site,'peak',peak,'nonempty ticks',count,'repeated',samples.size)
}
