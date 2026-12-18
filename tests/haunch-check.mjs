// Compare the matched schooling and Challenge reports against 0.10.241.
// Inputs are the JSON printed by HAUNCH=1 strain.mjs and by haunch.mjs.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(readFileSync(name,'utf8'))
const reports=process.argv.slice(2)
assert.equal(reports.length,2,'Expected the schooling and Challenge reports')
const baseline=read(new URL('../evidence/circuit/thigh-242/measurements.json',import.meta.url))
for(const [index,name] of reports.entries()){
 const rows=read(name),source=index?baseline.challengeBefore:baseline.schoolBefore
 assert.deepEqual(rows.map(t=>t.mode),['Cinematic','Balanced','Performance'])
 for(const {samples,mode,names} of rows){
  const prior=source[mode]
  assert.equal(samples.length,prior.samples)
  const total=f=>samples.reduce((s,r)=>s+f(r),0)
  const tally=region=>{
   const k=names.indexOf(region)
   assert.ok(k>=0)
   return [total(r=>r.stretch[k]),total(r=>r.compress[k]),Math.sqrt(total(r=>r.rms[k]**2)/samples.length)]
  }
  const thigh=tally('stifle'),leg=tally('hind'),tiny=total(r=>r.tiny)
  for(const [i,value] of thigh.entries())assert.ok(value<prior.stifle[i],mode+' stifle '+i)
  assert.ok(leg[0]<=prior.hind[0]&&leg[1]<=prior.hind[1]&&leg[2]<=prior.hind[2]+.00000051,mode+' lower hind leg')
  assert.ok(tiny<=prior.tiny,mode+' compressed below 10%')
  // Keep the 0.10.348 compression improvement on each topology.
  const limit={Cinematic:[6,26],Balanced:[0,5],Performance:[0,0]}[mode][index]
  assert.ok(tiny<=limit,mode+' rear edges below 10% of rest length: '+tiny+' > '+limit)
  console.log(index?'Challenge':'Schooling',mode,thigh,tiny)
 }
}
