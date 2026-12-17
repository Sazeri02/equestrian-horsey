// Compare two tests/arrival-balance.mjs reports (0.10.232, then current).
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [old,now]=process.argv.slice(2).map(f=>JSON.parse(readFileSync(f)))
assert.equal(old.length,40)
assert.equal(now.length,old.length)
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
function median(a){
 const s=[...a].sort((x,y)=>x-y),i=s.length>>1
 return (s[i]+s[i-1])/2
}
const delta=[]
for(const [i,ride] of old.entries()){
 const after=now[i]
 assert.equal(ride.site,after.site)
 assert.equal(ride.mount,after.mount)
 assert.equal(ride.touch,after.touch)
 assert.equal(ride.frames.length,96)
 assert.equal(after.frames.length,96)
 for(const [j,frame] of ride.frames.entries()){
  const {arms,...a}=frame,{arms:b,...other}=after.frames[j]
  assert.deepEqual(a,other)
  if(j===59)for(let k=0;k<2;k++)delta.push(dist(arms[k].hand,b[k].hand)*1000)
  if(j<23||j>83)assert.deepEqual(arms,b)
 }
}
console.log('Hand change at landing in mm',Math.min(...delta),median(delta),Math.max(...delta))
function stats(set){
 const contact=[],acc=[],angle=[],step=[],swing=[],bone=[],loose=[]
 for(const {frames} of set){
  for(const [j,{arms}] of frames.entries())for(let k=0;k<2;k++){
   const a=arms[k]
   bone.push(a.error);loose.push(a.loose)
   if(j===59)contact.push(a.elbow)
   if(j<20)continue
   const b=frames[j-1].arms[k],c=frames[j-2].arms[k]
   angle.push(a.elbow)
   step.push(dist(a.hand,b.hand)*1000)
   swing.push(Math.abs(a.elbow-b.elbow))
   acc.push(dist(a.hand.map((x,h)=>x+c.hand[h]),b.hand.map(x=>2*x))*14400)
  }
 }
 return {contact:median(contact),maxAngle:Math.max(...angle),step:Math.max(...step),
  swing:Math.max(...swing),peak:Math.max(...acc),rms:Math.sqrt(acc.reduce((v,u)=>v+u*u,0)/acc.length),
  length:Math.max(...bone),rein:Math.max(...loose)}
}
const prior=stats(old),next=stats(now)
console.log({prior,next})
assert(next.contact>prior.contact+8&&next.maxAngle<150)
assert(next.length<1e-6&&next.rein<1e-6)
assert(next.step<44&&next.swing<5.2)
assert(next.peak<prior.peak&&next.rms<prior.rms)
