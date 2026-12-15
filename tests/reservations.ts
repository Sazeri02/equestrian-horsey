import assert from 'node:assert/strict'
import {reservation,tierSeat,visitors,lowerTier} from '../web/seating'
const R=14,C=15
for(const n of [-1,211])assert.throws(()=>reservation(R,C,n,4),RangeError)
let h=0,v=0,empty=0
for(let seed=0;seed<64;seed++){
 for(const count of [0,1,67,126,188,210]){
  const occupied=reservation(R,C,count,seed)
  assert.deepEqual(occupied,reservation(R,C,count,seed),'Moving between views relocated a spectator')
  assert.equal(occupied.length,count)
  const seats=new Set<number>()
  for(const {row,col} of occupied){
   assert.ok(row>=0&&row<R&&col>=0&&col<C)
   const i=row*C+col
   assert.ok(!seats.has(i),'Duplicated seat')
   seats.add(i)
  }
  if(count!==126)continue
  for(let r=0;r<R;r++)for(let k=0;k<C;k++){
   const i=r*C+k
   if(k>0&&seats.has(i)===seats.has(i-1))h++
   if(r>0&&seats.has(i)===seats.has(i-C))v++
   if(k>=2&&r>=2&&[0,1,2].every(y=>[0,1,2].every(x=>!seats.has(i-C*y-x))))empty++
  }
 }
}
h/=64*R*(C-1);v/=64*C*(R-1)
console.log('384 bay layouts. Same status horizontally and vertically',h,v,'Empty 3 by 3 windows',empty)
assert.ok(h>.64&&h<.91&&v>.57&&v<.86,'Seating clusters lost or too uniform')
assert.ok(empty>80,'Lost groups of empty seats')

for(const x of [-42,42]){
 const seats=reservation(10,12,120,x+46)
 assert.equal(seats.length,120)
 for(const {col} of seats){
  const u=Math.abs(tierSeat(x,col,true)-x)
  assert.ok(u-.239>.965&&u+.239<5.25,'Chair extends into the central stairs or next bay')
 }
 for(let i=0;i<15;i++)assert.equal(tierSeat(x,i,false),x-4.6+i*.614)
}

// Fill only vacancies in the designated bay. Retain the outer places
// and the first four rows exactly as reserved before the extra party.
for(let n=0;n<=210;n++){
 const seats=reservation(14,15,n,100)
 const before=structuredClone(seats),add=visitors(seats)
 assert.deepEqual(seats,before)
 assert.deepEqual(visitors(before),add)
 for(const {row,col} of add)assert.ok(row>=4&&row<14&&col>=1&&col<=13)
 const unique=new Set(seats.concat(add).map(p=>p.row*15+p.col))
 assert.equal(unique.size,n+add.length)
}

let added=0,front=0
const layouts=new Set<string>()
for(const bay of [2,3,4,5,6,8]){
 const original=reservation(14,15,112,93+bay)
 const before=structuredClone(original),extras=lowerTier(original,bay)
 assert.deepEqual(original,before)
 assert.deepEqual(extras,lowerTier(before,bay))
 layouts.add(JSON.stringify(lowerTier([],bay)))
 const all=[...original,...extras]
 assert.equal(new Set(all.map(p=>p.row*15+p.col)).size,all.length)
 for(const {row,col} of extras)assert.ok(row>=0&&row<14&&col>=0&&col<15)
 assert.equal(lowerTier(reservation(14,15,210,bay),bay).length,0)
 added+=extras.length
 front+=all.filter(p=>p.row<7).length
}
console.log({added,front})
assert.ok(added>315&&added<525&&front>490&&front<620&&layouts.size===6)
