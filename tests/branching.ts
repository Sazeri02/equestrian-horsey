import assert from 'node:assert/strict'
import {Line3,Vector3} from 'three'
import {treeShape} from '../web/groves'

// Recover each tapered stem from its alternating base and tip rings.
// Every branch must start on an earlier piece of wood. Every fan in
// the upper crown must have a twig at its centre, even on compact.
let stems=0,fans=0,models=0
for(const kind of ['olive','pine'] as const)for(const low of [true,false])
for(const variant of [0,1,...[0,1,2,3,4,6,7,9].flatMap(site=>[4,47,90].map(j=>site+j))]){
 const park=variant>1
 const {geo,wind}=treeShape(kind,low,variant,park,true)
 const {position:p,uv}=geo.attributes,idx=geo.index!
 const wood:Line3[]=[],leaves:number[]=[]
 const at=(i:number)=>new Vector3().fromBufferAttribute(p,i)
 const nearest=(v:Vector3)=>Math.min(...wood.map(line=>line.closestPointToPoint(v,true,new Vector3()).distanceTo(v)))
 let v=0,t=0
 while(v<p.count){
  if(uv.getX(v)>.005){
   leaves.push(v);v+=4;t+=6;continue
  }
  const a=new Vector3(),b=new Vector3()
  let n=0
  do{
   a.add(at(v+2*n));b.add(at(v+2*n+1));n++;t+=6
  }while(idx.getX(t-1)!==v+1&&n<8)
  assert(n>=3&&n<=7)
  a.divideScalar(n);b.divideScalar(n)
  if(wood.length)assert(nearest(a)<1e-6,'Detached branch')
  const d=b.clone().sub(a).normalize()
  for(let j=0;j<n;j++){
   assert(Math.abs(at(v+2*j).sub(a).dot(d))<2e-6)
   assert(Math.abs(at(v+2*j+1).sub(b).dot(d))<2e-6)
  }
  wood.push(new Line3(a,b))
  v+=2*n
 }
 assert.equal(t,idx.count)
 const base=(kind==='pine'?6:5)*(low?2:3)
 for(const [j,i] of leaves.entries()){
  const centre=at(i).lerp(at(i+3),.5)
  assert(nearest(centre)<(j<base?.17:.023),'Unsupported leaf cluster')
 }
 const tallest=leaves.slice(base,base+(low?3:5))
 for(const tick of [0,610,1777,610]){
  wind(tick)
  for(const i of tallest)assert(nearest(at(i).lerp(at(i+3),.5))<.012)
 }
 stems+=wood.length;fans+=leaves.length;models++
}
console.log({models,stems,fans})
