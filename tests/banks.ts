import {strict as check} from 'node:assert'
import * as T from 'three'
import {xc,sector,suggested,terrain} from '../content/courses'
import {audience,fieldAudience,ropeOffset} from '../web/banks'

const people=audience(xc)
check.equal(people.length,464)
check.equal(new Set(people.map(p=>p.kind)).size,8)
let minRope=Infinity,spacing=Infinity
const routes=[xc.route,suggested(xc,true)]
const gaps=[Infinity,Infinity]
for(const g of xc.g.filter(a=>a.k&&!a.alt)){
 const cohort=people.filter(v=>v.gate===g.num)
 check.deepEqual(cohort,audience(sector(g.num,g.num,'Bank test')))
 check.equal(cohort.length,[11,26].includes(g.num)?34:12)
 for(const p of cohort){
  const across=(p.x-g.p[0])*g.d[1]+(p.z+g.p[1])*g.d[0]
  const f=(p.x-g.p[0])*g.d[0]-(p.z+g.p[1])*g.d[1]
  minRope=Math.min(minRope,Math.abs(across)-ropeOffset(xc,g))
  check.ok(f>-19.2&&f<24)
  check.ok(Math.abs(p.y-terrain(p.x,-p.z))<1e-7)
  for(const a of people)if(a!==p)spacing=Math.min(spacing,Math.hypot(a.x-p.x,a.z-p.z))
  for(const [j,path] of routes.entries()){
   for(let k=1;k<path.length;k++){
    const [x,y]=path[k-1],dx=p.x-x,dy=-p.z-y
    if(Math.abs(dx)>20||Math.abs(dy)>20)continue
    const u=path[k][0]-x,v=path[k][1]-y
    const t=Math.max(0,Math.min(1,(dx*u+dy*v)/(u*u+v*v)))
    gaps[j]=Math.min(gaps[j],Math.hypot(dx-t*u,dy-t*v))
   }
  }
 }
}
console.log('Anchors, minimum metres behind rope, between spectators, to direct and wide routes',people.length,minRope,spacing,gaps)
check.ok(minRope>.75&&spacing>.73&&Math.min(...gaps)>6)
for(const low of [false,true]){
 const scene=new T.Scene(),update=fieldAudience(scene,xc,low)
 const state=new Float32Array(100)
 const place=(num:number,tick:number,dx=0)=>{
  const gate=xc.g.find(g=>g.num===num)!
  state[0]=tick
  state[1]=gate.p[0]+dx*gate.d[0]
  state[2]=gate.p[1]+dx*gate.d[1]
  update(state)
  const parts=scene.children as T.InstancedMesh[]
  let body=0,head=0
  const active=parts.filter(m=>m.visible)
  for(const m of active){
   if(m.name.endsWith('body'))body+=m.count
   if(m.name.endsWith('head'))head+=m.count
   check.ok(m.count<=m.instanceMatrix.count)
   if(m.name!=='Bank contact'){
    check.equal(m.instanceColor?.usage,T.DynamicDrawUsage)
    check.equal(m.instanceColor?.count,m.instanceMatrix.count)
   }
   check.ok(Number.isFinite(m.boundingSphere!.radius))
  }
  check.equal(body,head)
  check.equal(body,people.filter(p=>Math.hypot(state[1]-p.x,-state[2]-p.z)<=(low?124:208)).length)
  return active.map(m=>[m.name,...m.instanceMatrix.array.slice(0,16*m.count),...(m.instanceColor?.array.slice(0,3*m.count)??[])])
 }
 const initial=place(11,21388)
 const next=place(11,21395)
 check.notDeepEqual(next,initial)
 const fixed=(pose:typeof initial)=>pose.filter(row=>String(row[0]).endsWith('legs'))
 check.ok(fixed(initial).length>=8)
 check.deepEqual(fixed(next),fixed(initial))
 for(let num=1;num<=35;num++)for(const d of [-52,-25,-3,0,11,31,72])place(num,num*1400,d)
 check.deepEqual(place(11,21388),initial)
 console.log(low?'Compact':'Full','245 changes in viewpoint, matching head count, motion and seek passed')
}

// A level sole can float above the downhill side of the path. Compare
// all bottom rings with the same analytic field that anchors the ropes.
for(const low of [false,true]){
 const scene=new T.Scene(),update=fieldAudience(scene,xc,low)
 const state=new Float32Array(100),frame=new T.Matrix4(),v=new T.Vector3()
 const contacts=scene.getObjectByName('Bank contact') as T.InstancedMesh
 const bases=scene.children.filter(m=>m.name.startsWith('Bank near')&&m.name.endsWith('legs')) as T.InstancedMesh[]
 const seen=new Set<string>()
 let lowPoint=Infinity,highPoint=-Infinity,levelPeak=-Infinity
 for(const g of xc.g.filter(q=>q.k&&!q.alt)){
  state[1]=g.p[0];state[2]=g.p[1]
  update(state)
  check.equal(contacts.count,people.filter(p=>Math.hypot(p.x-state[1],p.z+state[2])<50).length)
  for(const m of bases){
   const p=m.geometry.attributes.position
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,frame)
    const e=frame.elements
    const key=e[12]+'/'+e[14]
    if(seen.has(key))continue
    seen.add(key)
    let soles=0
    for(let k=0;k<p.count;k++)if(p.getY(k)<.01){
     soles++
     v.fromBufferAttribute(p,k).applyMatrix4(frame)
     const ground=terrain(v.x,-v.z),gap=v.y-ground
     lowPoint=Math.min(lowPoint,gap);highPoint=Math.max(highPoint,gap)
     levelPeak=Math.max(levelPeak,e[13]+e[5]*p.getY(k)-ground)
    }
    check.equal(soles,low?12:18)
   }
  }
 }
 console.log({low,people:seen.size,lowPoint,highPoint,levelPeak})
 check.equal(seen.size,people.length)
 check.ok(highPoint<0&&lowPoint>-.006)
}
