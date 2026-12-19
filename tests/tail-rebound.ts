import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {plume} from '../web/tail'

// A six metre per second canter after a rail. Keep the dock in its
// own frame to measure the moving locks independently of pelvis pitch.
for(const low of [true,false]){
 const tail=plume(new Group(),low)
 const p=tail.mesh.geometry.attributes.position,n=p.count/(3*tail.ends.length)-1
 const point=(i:number,j:number)=>{
  const a=3*(i*(n+1)+j),v=new Vector3()
  for(let k=0;k<3;k++)v.add(new Vector3().fromBufferAttribute(p,a+k))
  return v.divideScalar(3)
 }
 // Use the middle 80% of the lock centres. One stray tip must not
 // count as the whole fan opening as the centre lock turns down.
 const width=()=>{
  const j=Math.round(.86*n),dir=point(0,j+1).sub(point(0,j-1))
  const normal=new Vector3(-dir.y,dir.x,0).normalize()
  const a=tail.ends.map((_,i)=>point(i,j).dot(normal)).sort((x,y)=>x-y)
  return a[Math.floor(.9*a.length)]-a[Math.floor(.1*a.length)]
 }
 const pose=(tick:number)=>{
  const age=tick/120,phase=2*Math.PI*(.48+1.78*age)
  tail.set(5.25+age,6,phase,0,0,0,0,age,1,.044*Math.sin(phase-1.2),new Vector3(),.906)
 }
 const prev=tail.ends.map(v=>v.clone()),profiles=[]
 let step=0
 for(let tick=18;tick<=66;tick++){
  pose(tick)
  tail.ends.forEach((v,i)=>{
   if(tick>18)step=Math.max(step,v.distanceTo(prev[i]))
   prev[i].copy(v)
  })
  if((tick-18)%24===0)profiles.push({tick,span:width(),positions:p.array.slice()})
 }
 const [crest,hind,settled]=profiles.map(p=>p.span)
 assert(hind>.21&&hind<.30&&hind>crest+.03&&hind>settled+.06,'The free ends should fan then settle')
 assert(step<.08,'A lock snapped between 120 Hz ticks')
 for(const {tick,positions} of profiles.reverse()){
  pose(tick)
  assert.deepEqual(p.array,positions)
 }
 // In a short double, the flight clock replaces the previous landing
 // clock. Isolate that switch at the same pose, just before launch.
 const change=(time:number)=>tail.set(5.73,6,2.1,0,0,0,0,time,1,0,new Vector3(),.906,1)
 change(.48)
 const gathered=p.array.slice()
 change(-.906)
 assert(p.array.every((v,i)=>Math.abs(v-gathered[i])<1e-5),'Hair jumped at the next takeoff')
 console.log('Tail after fore support',{low,crest,hind,settled,step})
}
