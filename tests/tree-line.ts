import assert from 'node:assert/strict'
import * as T from 'three'
import {xc,terrain,suggested} from '../content/courses'
import {linked,singles} from '../content/field'
import {copse,woodland} from '../web/woodland'

const cells=new Map<string,ReturnType<typeof copse>>()
function near(x:number,z:number){
 const i=Math.floor(x/64),j=Math.floor(z/64),id=i+','+j
 if(!cells.has(id))cells.set(id,copse(i,j))
 return cells.get(id)!
}
let close=Infinity,routes=0
for(const course of [xc,...linked,...singles]){
 for(const path of [course.route,suggested(course,true)]){
  for(let i=0;i<path.length;i+=4){
   const [x,v]=path[i]
   for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)
    for(const p of near(x+64*u,-v+64*w))
     close=Math.min(close,Math.hypot(p.x-x,p.z+v)-p.w)
   routes++
  }
 }
}
console.log({routes,close})
assert.ok(close>30)
for(const low of [true,false]){
 const sc=new T.Scene(),draw=woodland(sc,low,{} as HTMLImageElement)!
 const obj=sc.getObjectByName('Attica tree line') as T.Mesh,geo=obj.geometry
 const shade=(sc.getObjectByName('Attica tree line shade') as T.Mesh).geometry
 const cast=shade.attributes.position
 let lowest=Infinity,highest=-Infinity,roots=0
 const {position:p,uv,color}=geo.attributes
 let largest=0,smallest=Infinity
 const seen=new Set<number>()
 const state=new Float32Array(160)
 function visit(num:number){
  const g=xc.g.find(g=>g.num===num)!
  state[1]=g.p[0];state[2]=g.p[1]
  draw(state)
  const count=geo.drawRange.count/6
  assert.equal(shade.drawRange.count,geo.drawRange.count*4)
  assert.ok(count>0&&count*4<=p.count)
  largest=Math.max(largest,count)
  smallest=Math.min(smallest,count)
  for(let i=0;i<4*count;i+=4){
   const x=(p.getX(i)+p.getX(i+1))*.5,z=(p.getZ(i)+p.getZ(i+1))*.5
   const anchor=p.getY(i)*.875+p.getY(i+2)*.125+.056
   assert.ok(Math.abs(anchor-terrain(x,-z))<1e-5)
   const start=i/4*9
   const h=(p.getY(i+2)-p.getY(i))/1.6
   for(let j=0;j<9;j++){
    const k=start+j
    const ground=terrain(cast.getX(k),-cast.getZ(k))
    assert.ok(Math.abs(cast.getY(k)-ground-.035)<.00001)
    const rise=(Math.floor(j/3)*.8-.2)*h
    const u=cast.getX(k)-x+rise*19/31,v=cast.getZ(k)-z-rise*16/31
    assert.ok(Math.abs(19*u-16*v)<.004)
    roots++
   }
   for(const l of [0,1,3,4]){
    const a=start+l+1,b=start+l+3
    const u=(cast.getX(a)+cast.getX(b))*.5,v=(cast.getZ(a)+cast.getZ(b))*.5
    const gap=(cast.getY(a)+cast.getY(b))*.5-terrain(u,-v)
    lowest=Math.min(lowest,gap);highest=Math.max(highest,gap)
   }
   assert.ok(color.getW(i)>=.249&&color.getW(i)<=1)
   const tile=(j:number)=>Math.floor(uv.getY(j)*4)*4+Math.floor(uv.getX(j)*4)
   assert.equal(tile(i),tile(i+3))
   seen.add(tile(i))
  }
  return count
 }
 const first=visit(1),shot=[p,uv,color,cast].map(a=>a.array.slice(0,(a===cast?9:4)*first*a.itemSize))
 for(let num=2;num<=35;num++)visit(num)
 assert.equal(first,visit(1))
 for(const [i,a] of [p,uv,color,cast].entries())assert.deepEqual(a.array.slice(0,(a===cast?9:4)*first*a.itemSize),shot[i])
 assert.equal(seen.size,16)
 console.log({low,largest,smallest,tiles:seen.size,lowest,highest,roots})
 assert.ok(lowest>.012&&highest<.058)
}
