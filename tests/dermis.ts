import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {sunMarks,complexionBase} from '../web/dermis'
import {browMap} from '../web/brows'

// Check the spatial distribution of pigment and the texture that makes
// it to the skin. A changed seed alone leaves the same band of freckles.
const profiles=[]
for(const rider of [0,1,2]){
 const marks=()=>{
  const bins=[0,0,0,0],points:number[][]=[]
  sunMarks(rider,(z,y,xr,yr,shear,r,g,b)=>{
   assert([z,y,xr,yr,shear].every(Number.isFinite))
   assert(y < -4 && y > -53 && xr>0 && yr>0)
   assert(r>=0 && g>=r && b>=g && b<.6)
   bins[z< -15?0:z<15?1:y< -21?2:3]+=b*xr*yr
   points.push([z,y,xr,yr,shear,r,g,b])
  })
  return {bins,points}
 }
 const p=marks()
 assert.deepEqual(marks(),p)
 profiles.push(p.bins)
 console.log(rider,p.points.length,p.bins.map(n=>n.toFixed(2)))
 const sample=(low:boolean)=>{
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute([.1,-.02,0],3))
  const map=browMap(g,rider,0x352415,low)
  assert(map.generateMipmaps)
  const {data,width:w}=map.image
  const bins=new Float64Array(48*14),counts=new Uint32Array(bins.length)
  // Both detail settings should retain the same pattern after reduction
  // to cheek patches of roughly 2.5 by 2.5 mm.
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const a=(x+.5)/w,b=(y+.5)/w
   if(a<1/12||a>=11/12||b<82/144||b>=117/144)continue
   const j=Math.floor((a*144-12)/2.5)+48*Math.floor((b*144-82)/2.5)
   bins[j]+=255-data[(y*w+x)*4+2]
   counts[j]++
  }
  map.dispose()
  return bins.map((sum,i)=>sum/counts[i])
 }
 const a=sample(false),b=sample(true)
 const delta=Math.sqrt(a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length)
 console.log('rms',delta)
 assert(delta<1.5)
}
assert(new Set(complexionBase).size===3)
assert(profiles[2][1]>profiles[0][1]*3)
assert(profiles[0][0]>profiles[1][0]*1.3)
assert(profiles[0][3]>profiles[0][2])
assert(profiles[2][3]<profiles[2][2])
