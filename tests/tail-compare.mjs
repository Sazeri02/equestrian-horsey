import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Run tests/hair.mjs and tests/reach.mjs against both adjacent versions.
// The strands may move. The simulated ride and the limbs must still match.
const load=p=>JSON.parse(readFileSync(p,'utf8'))
const [old,now]=['914','915'].map(v=>({reach:load('../follow'+v+'/reach.json'),hair:load('../review/hair-'+v+'.json')}))
assert.equal(now.reach.length,277)
for(let i=0;i<277;i++){
 const a=old.reach[i],b=now.reach[i]
 assert.equal(b.tick,a.tick)
 for(const key of ['pose','phase','neck','legs'])assert.deepEqual(b[key],a[key],key+' changed at '+b.tick)
}
console.log('277 ticks. The recorded simulation state, legs and neck match exactly.')
for(const {hair} of [old,now]){
 const rows=hair[0].rows
 const widths=hair.flatMap(series=>series.rows.map(d=>Math.min(...d.widths)))
 const low=widths.filter(w=>w<.080).length
 console.log('Frames across both settings',widths.length,'below 80 mm',low,'minimum width (mm)',(Math.min(...widths)*1000).toFixed(2))
 if(hair===now.hair)assert.equal(low,0,'Tail collapsed')
 else assert.ok(low>0,'Missing baseline failure')
 for(const t of [675,716,728,732,740,756,780]){
  const r=rows[t-564]
  assert.equal(r.t,t)
  console.log('tick, span, rise, lateral travel from dock (mm)',t,...[Math.min(...r.widths),r.height,r.lateral].map(x=>(x*1000).toFixed(1)))
 }
}
const at=(set,t)=>set.hair[0].rows[t-564]
assert.ok(Math.min(...at(old,728).widths)<.012)
assert.ok(Math.min(...at(now,728).widths)>.1)
assert.ok(at(now,732).lateral>at(old,732).lateral+.18)
assert.ok(at(now,732).height>at(now,716).height+.15)
assert.ok(at(now,780).height<-.7)
