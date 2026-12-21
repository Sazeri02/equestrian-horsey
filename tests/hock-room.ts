import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {placeLeg} from '../web/limb'

// Sweep flight time with both anchors held still. Only the hock
// may move as the cannon passes the flank, on either lead.
const body=new Matrix4()
let spread=0,step=0,gain=0,checks=0
for(let x=1.04;x<1.675;x+=.042)for(let y=.63;y<1.1;y+=.04){
 const shoe=new Matrix4().makeTranslation(.784-x,y-.178,0)
 const at=(i:number,stage:number)=>placeLeg(i,body,shoe,.8,0,0,false,0,stage)
 const {points:p,bind}=at(2,0)
 let last=p[2]
 for(let k=0;k<=120;k++){
  const [hip,stifle,hock,end]=at(2,k/120).points
  const left=at(0,k/120).points[2]
  assert.ok(hip.equals(p[0])&&stifle.equals(p[1])&&end.equals(p[3]))
  assert.ok(Math.abs(stifle.distanceTo(hock)-bind[1].distanceTo(bind[2]))<1e-10)
  assert.ok(Math.abs(end.distanceTo(hock)-bind[3].distanceTo(bind[2]))<1e-10)
  assert.ok(hock.z>=p[2].z&&left.setZ(-left.z).distanceTo(hock)<1e-10)
  if(k<16||k>=117||p[2].distanceTo(hip)>=.485)assert.ok(hock.equals(p[2]))
  spread=Math.max(spread,hock.z-p[2].z)
  gain=Math.max(gain,hip.distanceTo(hock)-hip.distanceTo(p[2]))
  step=Math.max(step,hock.distanceTo(last))
  last=hock
  checks++
 }
}
console.log({checks,spread,gain,step})
assert.ok(spread>.08&&spread<.125&&gain>.01&&step<.009)
