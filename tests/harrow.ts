import assert from 'node:assert/strict'
import {harrow} from '../web/harrow'
import {noise} from '../web/weather'
const angles=new Set<number>(),tones=new Set<number>()
for(let i=0;i<10;i++){
 const plan=harrow(i),repeat=harrow(i)
 const {x,z,frequency,width,tracks}=plan
 assert.ok(Math.abs(x*x+z*z-1)<1e-10)
 assert.ok(width>2&&width<3.3&&frequency>=50&&frequency<80)
 angles.add(x);tones.add(plan.red+256*plan.green+65536*plan.blue)
 const random=noise(i*211+21337)
 let peak=0,step=0
 for(let k=0;k<=16000;k++){
  const u=44*Math.cos(k*.0591),v=59*Math.sin(k*.114)
  const a=random(u*.23,v*.23),b=random(u*1.8,v*1.8),c=random(u*6.5,v*6.5)
  const l=tracks(u,v,a,b,c,0)
  assert.equal(l,repeat.tracks(u,v,a,b,c,0))
  assert.ok(Math.abs(l*.07-tracks(u,v,a,b,c,1))<1e-9)
  peak=Math.max(peak,Math.abs(l))
  step=Math.max(step,Math.abs(l-tracks(u+.002,v+.002,a,b,c,0)))
 }
 assert.ok(peak>.082&&peak<.11&&step<.006)
 console.log(i,{peak,step})
}
assert.equal(angles.size,10)
assert.equal(tones.size,10)
