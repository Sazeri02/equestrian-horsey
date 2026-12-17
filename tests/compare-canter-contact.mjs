// Provide two directories of m0.json through m5.json from canter-contact.mjs.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [before,after]=process.argv.slice(2)
function stats(rows){
 const lengths=[0,1].map(j=>rows.map(r=>r.lines[j].length*1000))
 const span=Math.max(...lengths.map(a=>Math.max(...a)-Math.min(...a)))
 const step=Math.max(...lengths.flatMap(a=>a.slice(1).map((v,i)=>Math.abs(v-a[i]))))
 const hand=Math.max(...rows.slice(1).flatMap((r,i)=>r.lines.map((l,j)=>
  Math.hypot(...l.hand.map((v,k)=>v-rows[i].lines[j].hand[k]))*1000)))
 const elbows=rows.flatMap(r=>r.lines.map(l=>l.elbow))
 return {span,step,hand,min:Math.min(...elbows),max:Math.max(...elbows)}
}
for(let m=0;m<6;m++){
 const [a,b]=[before,after].map(dir=>JSON.parse(readFileSync(dir+'/m'+m+'.json')))
 assert.equal(a.length,321)
 assert.equal(a.length,b.length)
 for(let i=0;i<a.length;i++){
  const {lines:old,...state}=a[i],{lines,...next}=b[i]
  assert.equal(state.tick,i+1710)
  assert.deepEqual(state,next)
  for(const [j,l] of lines.entries()){
   assert.deepEqual(old[j].bit,l.bit)
   assert(l.error<1e-6&&old[j].error<1e-6)
   if(state.arc<0&&state.landing!==null&&state.landing<=.32)assert.deepEqual(l,old[j])
  }
 }
 // All mounts have finished the landing release by 1850.
 const steady=b.slice(140)
 assert(steady.every(q=>q.arc<0&&q.landing>=.66&&q.ready===0&&q.speed>5.51))
 const prior=stats(a.slice(140)),now=stats(steady)
 assert(now.span<.3*prior.span&&now.span<35)
 assert(now.step<4&&now.hand<16&&now.min>80&&now.max<151)
 assert(stats(b).step<12)
 console.log(m,JSON.stringify([prior,now],(_,x)=>typeof x==='number'?+x.toFixed(2):x))
}
