import assert from 'node:assert/strict'
import * as T from 'three'
import {xc,terrain} from '../content/courses'
import {pasture} from '../web/pasture'
import {rollingField} from '../web/ground'

const tone=new T.BufferAttribute(new Float32Array(6),3)
let low=0,high=0
for(let u=-900;u<900;u+=9)for(let v=-900;v<900;v+=9){
 pasture(u,v,-3,tone,0)
 pasture(u,v,3,tone,1)
 const ratio=(i:number)=>tone.getY(i)/tone.getX(i)
 assert.ok(ratio(0)>=ratio(1))
 low+=ratio(0);high+=ratio(1)
}
assert.ok(low>high*1.2)
for(const g of xc.g.filter(g=>g.num===11||g.num===26)){
 const x=g.p[0]+7*g.d[0],v=g.p[1]+7*g.d[1]
 pasture(x,v,terrain(x,v),tone)
 assert.ok(tone.getY(0)>tone.getX(0))
}
for(const compact of [false,true]){
 const sc=new T.Scene(),s=new Float32Array(120)
 const update=rollingField(sc,xc,new T.Texture(),compact)
 let samples=0,changes=0,error=0
 function visit(num:number){
  const g=xc.g.find(g=>g.num===num)!
  s[1]=g.p[0];s[2]=g.p[1];s[3]=Math.atan2(...g.d);s[4]=11;s[24]=xc.g.indexOf(g)
  update(s)
  const tiles=new Map<string,T.Mesh>()
  for(const p of sc.children as T.Mesh[])if(p.visible)tiles.set(p.userData.tile,p)
  assert.equal(tiles.size,49)
  const resolution=(m:T.Mesh)=>m.userData.fine?(compact?60:100):20
  for(const [id,a] of tiles){
   const [x,v]=id.split('/').map(Number),n=resolution(a)
   for(const north of [false,true]){
    const b=tiles.get(north?x+'/'+(v+1):(x+1)+'/'+v)
    if(!b)continue
    const m=resolution(b),rows=Math.max(n,m)
    if(n!==m)changes++
    // Compare both pieces of the shared edge at the finer spacing,
    // even when one side is currently using the 20-segment grid.
    for(let i=0;i<=rows;i++){
     const read=(tile:T.Mesh,k:number,opposite:boolean,c:number)=>{
      const t=i*k/rows,j=Math.floor(t),f=t-j
      const index=(p:number)=>north?(opposite?k*(k+1):0)+p:p*(k+1)+(opposite?0:k)
      const rgb=tile.geometry.attributes.color.array
      const l=3*index(j)+c,r=3*index(Math.min(k,j+1))+c
      return (1-f)*rgb[l]+f*rgb[r]
     }
     for(let c=0;c<3;c++){
      error=Math.max(error,Math.abs(read(a,n,false,c)-read(b,m,true,c)))
      samples++
     }
    }
   }
  }
  const m=tiles.get(Math.floor(s[1]/140)+'/'+Math.floor(s[2]/140))!
  return m.geometry.attributes.color.array.slice(0,3*(resolution(m)+1)**2)
 }
 const initial=visit(1)
 for(const n of [2,4,5,10,11,14,17,21,24,26,29,35,26,11,3])visit(n)
 assert.deepEqual(visit(1),initial)
 console.log({compact,samples,changes,error})
 assert.ok(changes>150&&error<2e-7)
}
