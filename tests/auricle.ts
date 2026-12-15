import assert from 'node:assert/strict'
import {Color,Vector3} from 'three'
import {auricles} from '../web/auricle'

for(const low of [false,true])for(let rider=0;rider<3;rider++){
 const p:number[]=[],c:number[]=[],idx:number[]=[]
 auricles(p,c,idx,new Color(0xffbb99),rider,low)
 const count=p.length/3,half=count/2
 assert.equal(p.length,c.length)
 assert(c.every(n=>n>0&&Number.isFinite(n)))
 const point=(j:number)=>new Vector3().fromArray(p,j*3)
 const seen=new Set<number>()
 let min=Infinity,volume=0
 for(let i=0;i<idx.length;i+=3){
  const [a,b,d]=idx.slice(i,i+3).map(point)
  for(let j=0;j<3;j++){
   const x=idx[i+j],y=idx[i+(j+1)%3]
   assert.equal(x<half,y<half)
   assert(!seen.has(x*count+y))
   seen.add(x*count+y)
  }
  volume+=a.dot(b.clone().cross(d))/6
  min=Math.min(min,b.sub(a).cross(d.sub(a)).length()*5e5)
 }
 for(const key of seen)assert(seen.has((key%count)*count+Math.floor(key/count)))
 for(let i=0;i<half;i++){
  const left=point(i),right=point(i+half)
  assert(left.z<0&&right.z>0)
  assert(Math.abs(left.z+right.z)<1e-8)
  // Keep the upper and lower edge within the helmet assembly.
  assert(left.y>-.042&&left.y<.015)
  assert(left.x<.022&&left.x>-.019)
 }
 console.log({rider,low,faces:idx.length/3,volume:volume*1e6,min})
 assert(volume>0&&min>.001)
}
