import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const root=process.env.REVIEW||'../review'
const read=name=>JSON.parse(readFileSync(join(root,name+'.json')))
const a=read('surface-094'),b=read('surface-current')
assert.equal(a.length,232);assert.equal(b.length,a.length)
const summary=[]
for(const level of [false,true]){
 for(const id of ['school','contact','c','xc','test']){
  const select=rows=>rows.filter(r=>r.id===id&&r.low===level)
  const before=select(a),after=select(b)
  assert.deepEqual(before.map(r=>[r.tick,r.shoes]),after.map(r=>[r.tick,r.shoes]),'Foot matrices changed in '+id)
  const area=rows=>{
   let severe=0,n=0,knees=0,kn=0,tiny=0
   for(const r of rows){
    n+=r.chest.count+r.carpus.count
    severe+=r.chest.small+r.chest.large+r.carpus.small+r.carpus.large
    knees+=r.carpus.small+r.carpus.large
    kn+=r.carpus.count
    tiny+=r.carpus.flat
   }
   return {joint:knees/kn,whole:severe/n,tiny}
  }
  const prev=area(before),now=area(after)
  assert.ok(now.joint<prev.joint,'Knee area regression in '+id+' compact='+level)
  assert.ok(now.whole<prev.whole,'Distortion shifted out of knee into shoulder '+id+' compact='+level)
  if(id==='test')assert.equal(now.joint,0,'A sampled dressage knee triangle changed area by more than 50%')
  summary.push({level,id,samples:before.length,prev,now})
  const fmt=n=>(n*100).toFixed(3)
  console.log(level?'Compact':'Full',id,'knee %',fmt(prev.joint),fmt(now.joint),'combined %',fmt(prev.whole),fmt(now.whole),'under 20% count',prev.tiny,now.tiny)
 }
}
const older=read('groom-094'),current=read('groom-095')
assert.equal(Object.keys(older).length,13)
for(const [name,prev] of Object.entries(older)){
 const now=current[name]
 for(const k of ['args','tick','cam','centre','vertices'])assert.deepEqual(prev[k],now[k],name+' changed '+k)
 assert.equal(now.fields,true)
 if(now.args[6]){
  const overlay=current[name+'-flow']
  for(const k of ['cam','centre','vertices'])assert.deepEqual(overlay[k],now[k])
  for(const {vertex,radians,x,y} of overlay.traces){
   assert.ok(vertex>=0&&vertex<overlay.vertices)
   assert.ok(Number.isFinite(radians)&&x>=0&&x<960&&y>=0&&y<540)
  }
  console.log(name,overlay.traces.length,'arrows')
 }
}
assert.deepEqual(read('shoulder-095'),read('shoulder-094'),'Changed a reference jump tick, shoe matrix, lift or score')
writeFileSync(join(root,'skin-comparison.json'),JSON.stringify(summary,null,2))
console.log('Thirteen matched cameras and twelve pose comparisons verified')
