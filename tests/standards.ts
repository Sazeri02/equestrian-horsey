import assert from 'node:assert/strict'
import {fabricGrid,stations} from '../web/standards'
import {V} from '../web/mesh'

for(const low of [false,true]){
 const {geo,columns,rows,n,count,pose}=fabricGrid(low)
 const p=geo.attributes.position,nrm=geo.attributes.normal
 const start=p.array.slice(),dx=3.46/columns,dy=8.04/rows
 assert.equal(count,44)
 assert.equal(n*count,p.count)
 let gap=0,horizontal=0,vertical=0,normals=0,drop=0,swing=0,checks=0
 const a=V(),b=V()
 for(let t=0;t<72;t++){
  pose(t*117)
  let k=0
  for(let side=0;side<4;side++)for(const x of stations(side)){
   const r=side*Math.PI/2,c=Math.cos(r),s=Math.sin(r),d=side%2?61:76
   for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    a.fromBufferAttribute(p,k)
    assert(geo.userData.motionRuns[Math.floor(k/n)].box.containsPoint(a))
    const z=s*a.x+c*a.z+d
    if(!j){
     const u=x+(i-columns/2)*dx
     gap=Math.max(gap,a.distanceTo(b.set(c*u-s*d,20.22,-s*u-c*d)))
    }else{
     drop=Math.max(drop,Math.abs(a.y-(20.22-dy*j)))
     vertical=Math.max(vertical,Math.abs(dy-b.fromBufferAttribute(p,k-columns-1).distanceTo(a)))
    }
    if(i)horizontal=Math.max(horizontal,Math.abs(dx-b.fromBufferAttribute(p,k-1).distanceTo(a)))
    if(j===rows)swing=Math.max(swing,Math.abs(z))
    const normal=b.fromBufferAttribute(nrm,k)
    normals=Math.max(normals,Math.abs(1-normal.length()))
    assert(normal.x*s+normal.z*c>.5)
    assert(Math.abs(z)<.61)
    checks++;k++
   }
  }
 }
 pose(2821)
 const shape=p.array.slice(),shade=nrm.array.slice()
 for(const tick of [8202,203,107,2819,2824])pose(tick)
 assert.deepEqual(p.array,shape)
 assert.deepEqual(nrm.array,shade)
 pose(0)
 assert.deepEqual(p.array,start)
 console.log({low,checks,gap,horizontal,vertical,normals,drop,swing})
 assert(gap<.00001&&horizontal<.004&&vertical<.00001)
 assert(normals<.000001&&drop<.05&&swing>.26)
}
