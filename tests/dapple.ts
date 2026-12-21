import assert from 'node:assert/strict'
import {LinearFilter,RepeatWrapping,RedFormat} from 'three'
import {dapples} from '../web/dapple'
const t=dapples()
assert.equal(t,dapples())
assert.equal(t.format,RedFormat)
for(const v of [t.wrapR,t.wrapS,t.wrapT])assert.equal(v,RepeatWrapping)
assert(t.minFilter===LinearFilter&&t.magFilter===LinearFilter)
const {width:n,height,depth,data}=t.image
assert(n===height&&n===depth&&data.length===n**3)
const wrap=(i:number)=>(i+n)%n
const texture=(i:number,j:number,k:number)=>data[wrap(i)+n*(wrap(j)+n*wrap(k))]/255
// A wrapped patch should have the same gradient distribution at the
// seam as in the interior. Measure each axis and exclude flat surfaces.
for(const [x,y,z] of [[1,0,0],[0,1,0],[0,0,1]]){
 let total=0,edge=0,peak=0,mid=0,pale=0,centre=0
 for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=texture(i,j,k),b=texture(i+x,j+y,k+z)
  const d=Math.abs(b-a)
  peak=Math.max(peak,d)
  total+=d
  if(i*x+j*y+k*z===n-1)edge+=d
  if(a>.05&&a<.62)mid++
  if(a>=.62)pale++
  if(a>=.35&&a>b&&a>=texture(i-x,j-y,k-z))centre++
 }
 const seam=edge*n/total,slope=total/data.length
 const coverage=mid/data.length,light=pale/data.length
 console.log({x,y,z,peak,seam,slope,coverage,light,centre})
 assert(centre>40000&&centre<80000)
 assert(slope>.04&&slope<.07&&peak<.5)
 assert(seam>.61&&seam<1.45&&coverage>.55&&coverage<.72)
 assert(light>.18&&light<.31)
}
