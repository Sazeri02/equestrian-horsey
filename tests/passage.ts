import assert from 'node:assert/strict'
import * as T from 'three'
import {V,box,group,mesh} from '../web/mesh'
import {cutPassage,approachSoil} from '../web/passage'
import {daylightAxis} from '../web/mast'
import {bankAxis} from '../web/floodlights'

// An oblique wall has a known surviving area on both sides of the
// opening. Test the world / stand / wall transforms independently.
const tri=new T.Triangle()
for(const entry of [-37,-26,30,37])for(const turn of [-.57,0,.47]){
 const south=group(new T.Scene(),0,0,60)
 south.rotation.y=Math.PI
 const plinth=group(south,-entry,2.1,-18)
 plinth.rotation.y=turn
 const wall=mesh(plinth,new T.PlaneGeometry(14,4,3,2),0x998877)
 const hidden=box(plinth,0,0,0,0,1,1,1)
 const upper=box(plinth,0,0,6,0,1,1,1),geometry=upper.geometry
 cutPassage(south,entry)
 assert.equal(hidden.parent,null)
 assert.equal(geometry,upper.geometry)
 const {position,normal}=wall.geometry.attributes
 let area=0
 for(let i=0;i<position.count;i+=3){
  for(const [j,p] of [tri.a,tri.b,tri.c].entries()){
   p.fromBufferAttribute(position,i+j).applyMatrix4(wall.matrixWorld)
   assert(Math.abs(p.x-entry)>3.51199)
   assert.equal(normal.getZ(i+j),1)
  }
  assert(tri.getArea()>1e-7)
  area+=tri.getArea()
 }
 assert(Math.abs(area-4*(14-7.024/Math.cos(turn)))<.0001)
}

let samples=0
for(const low of [false,true]){
 const n=low?16:32
 for(let site=1;site<10;site++){
  const night=site===7||site===8,sun=night?bankAxis(1,-1):daylightAxis(site)
  const floor=approachSoil(sun,night,site===3||site===5,low)
  const c=floor.attributes.color
  const idx=(d:number,u=0)=>Math.round(d*n*3/16)*(n+1)+n/2+u
  for(let i=0;i<c.count;i++){
   const v=c.getY(i)
   assert(v>=.061&&v<=1&&c.getX(i)<=v&&c.getZ(i)>=v)
   samples++
  }
  assert(c.getY(idx(4))>.98)
  assert(c.getY(idx(19))<.46)
  assert(c.getY(idx(18,n/2))<c.getY(idx(18)))
 }
 const left=approachSoil(V(-1,1,1),false,false,low).attributes.color
 const right=approachSoil(V(1,1,1),false,false,low).attributes.color
 let changed=0
 for(let i=0;i<left.count;i++){
  const u=i%(n+1)
  assert(Math.abs(left.getY(i)-right.getY(i+n-2*u))<1e-5)
  if(Math.abs(left.getY(i)-right.getY(i))>.2)changed++
 }
 assert(changed>16)
}
console.log('South entrance verified on 12 diagonal cuts and',samples,'sand vertices')
