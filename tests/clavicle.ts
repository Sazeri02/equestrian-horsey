import {Group,Mesh,PlaneGeometry,Vector3} from 'three'
import assert from 'node:assert/strict'
import {riderBack} from '../web/back'
import {clavicle,clavicleRest} from '../web/clavicle'

const {forward,rise,span}=clavicleRest
const length=Math.hypot(.068,.012,.153)
let maximum=0,err=0,count=0
for(const s of [-1,1])for(let i=0;i<=40;i++)for(let j=0;j<=20;j++)for(let k=0;k<=10;k++){
 const v=clavicle(s,.32+i*.009,j/20,k/10)
 const d=v.clone().add(new Vector3(-forward,rise,span*s))
 err=Math.max(err,Math.abs(d.length()-length))
 maximum=Math.max(maximum,v.length())
 if(!j&&!k)assert.equal(v.length(),0)
 count++
}
assert.ok(err<1e-12&&maximum<.042)
const g=new PlaneGeometry(.4,.5,16,12).rotateY(Math.PI/2).translate(0,.25,0)
const jacket=new Group()
jacket.add(new Mesh(g))
const rig=riderBack(jacket),p=g.attributes.position
rig.pose(.122,-.18)
const reference=p.array.slice()
const left=clavicle(-1,.59,1,1),right=clavicle(1,.43,1,1)
rig.dress(left,right)
const first=p.array.slice()
let near=0,far=0
for(let i=0;i<p.count;i++){
 const a=new Vector3().fromArray(reference,3*i),d=a.distanceTo(new Vector3().fromBufferAttribute(p,i))
 if(Math.abs(a.z)<=.086||a.y<.22)assert.ok(d<1e-7)
 if(a.z<0)near=Math.max(near,d)
 else far=Math.max(far,d)
}
assert.ok(near>.03&&far>.01&&near>far)
rig.pose(-.05,.24)
rig.align(.122,-.18);rig.dress(left,right)
assert.deepEqual(p.array,first)
rig.pose(.122,-.18)
assert.deepEqual(p.array,reference)
console.log(count,'independent shoulder positions. Maximum length error (m)',err,'max shift (mm)',maximum*1000)
console.log('Two hands, unequal reach. Coat travel near and far (mm)',near*1000,far*1000,'repeat and reset passed')
import {catchStride} from '../web/clavicle'
for(let i=0;i<1000;i++){
 const duration=(93+i/1000)/120,part=Math.ceil(duration*120)-duration*120
 let sum=0
 for(let tick=-4;tick<=4;tick++){
  const v=catchStride(400+tick,duration,tick<0?(tick+part)/120:tick/120)
  assert.ok(Math.abs(v)<=1)
  sum+=v
 }
 assert.ok(Math.abs(sum)<1e-10)
}
console.log('Zero net correction across 1,000 flight endings')
