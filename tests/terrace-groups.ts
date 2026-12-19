import assert from 'node:assert/strict'
import {Mesh,Scene} from 'three'
import {schooling} from '../content/courses'
import {terraces,type Patron} from '../web/terrace'

// Hold the original head, body, height and shirt selection constant
// so that only neighbouring seats can change the pose and colour.
function seats(pitch=.614):Patron[]{
 return Array.from({length:24},(_,i)=>({
  x:i*pitch,y:4,z:3,yaw:0,size:1,width:.95,kind:1,shirt:1,
  phase:.42,lean:.1,shade:1,row:7
 }))
}
function rear(people:Patron[],low:boolean,night:boolean,site=0){
 const sc=new Scene(),course={...schooling,night,circuit:{site,mount:0,sand:false}}
 terraces(sc,course,low,[{people,x:0,z:3}])
 const tiers=sc.children.filter(m=>m.name==='Tier rear') as Mesh[]
 assert.equal(tiers.length,1)
 assert.equal(tiers[0].userData.patrons,people.length)
 return tiers[0].geometry
}
function samples(g:ReturnType<typeof rear>){
 const {position:p,color:c}=g.attributes
 const count=p.count/24
 assert(Number.isInteger(count))
 return Array.from({length:24},(_,i)=>{
  const k=i*count
  const yaw=Math.atan2(p.getZ(k+1)-p.getZ(k),p.getX(k)-p.getX(k+1))
  return {yaw,shirt:[c.getX(k),c.getY(k),c.getZ(k)].join('/')}
 })
}
for(const low of [true,false]){
 const people=seats(),copy=structuredClone(people)
 const together=samples(rear(people,low,false))
 assert.deepEqual(people,copy)
 const reversed=samples(rear(seats().reverse(),low,true)).reverse()
 assert.deepEqual(together,reversed)
 const apart=samples(rear(seats(1.228),low,false))
 assert.equal(new Set(apart.map(p=>p.shirt)).size,1)
 assert(new Set(together.map(p=>p.shirt)).size>6)
 assert(together.some(p=>p.yaw>apart[0].yaw+.06))
 assert(together.some(p=>p.yaw<apart[0].yaw-.06))

 // Compare with the unmodified tier ranges at another venue. Cover
 // programmes, cameras, clapping, standing fans and every cloth grip.
 const audience=()=>seats().map((p,i):Patron=>({
  ...p,kind:i%8,phase:i*.267,row:7+Math.floor(i/8),rise:i>=16?.41:undefined,
  team:i>=16&&i<18?i-16:undefined,corner:i<18?undefined:i%2?1:-1,
  brazil:i===18||i===19,sweden:i===22||i===23
 }))
 const a=audience(),b=audience()
 const athens=rear(a,low,true),reference=rear(b,low,true,1)
 assert.deepEqual(a.map(p=>p.grip),b.map(p=>p.grip))
 assert.deepEqual(athens.index!.array,reference.index!.array)
 assert.deepEqual(athens.userData,reference.userData)
 for(const [name,attr] of Object.entries(athens.attributes)){
  assert.equal(attr.array.byteLength,reference.attributes[name].array.byteLength)
  assert(attr.array.every(Number.isFinite))
 }
 console.log('Seat groups, gaps, ordering, flag anchors and buffer sizes passed',{low})
}
