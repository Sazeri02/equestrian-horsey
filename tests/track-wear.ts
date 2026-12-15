import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {railPath,trackWear} from '../web/track-wear'
import {coursesAt,stops} from '../content/circuit'
for(const inset of [.45,1.25,2.5,3.22]){
 const length=324+2*Math.PI*(10-inset)
 let p=railPath(0,inset)
 for(let i=1;i<=8000;i++){
  const n=railPath(i*length/8000,inset)
  const step=Math.hypot(n.x-p.x,n.z-p.z)
  assert.ok(Math.abs(step-length/8000)<1e-6)
  assert.ok(Math.cos(n.angle-p.angle)>.9999)
  assert.ok(Math.abs(n.x)<43&&Math.abs(n.z)<58)
  p=n
 }
}
function impressions(site:number,sand:boolean){
 const hash=createHash('sha256')
 let depth=0,count=0
 const ctx={
  save(){depth++},restore(){depth--},
  translate(x:number,z:number){
   assert.ok(Number.isFinite(x+z)&&depth===1)
   hash.update([x,z].join(','))
   count++
  },
  set globalAlpha(v:number){assert.ok(v>0&&v<1);hash.update(String(v))},
  rotate(){},scale(){},beginPath(){},ellipse(){},stroke(){},fill(){},fillRect(){}
 }
 trackWear(ctx as unknown as CanvasRenderingContext2D,coursesAt(site)[0],21337+site*211,sand)
 assert.equal(depth,0)
 assert.ok(count>1500)
 return hash.digest('hex')
}
const traces=new Set<string>()
for(const site of stops.keys())for(const sand of [false,true]){
 const id=impressions(site,sand)
 assert.equal(id,impressions(site,sand))
 traces.add(id)
}
assert.equal(traces.size,20)
console.log('Twenty repeatable arena and footing patterns. Closed rail circuits and tangent continuity passed.')
