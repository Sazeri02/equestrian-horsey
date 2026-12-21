import assert from 'node:assert/strict'
import {stops} from '../content/circuit'
import {bookings,fabrics} from '../web/season'

assert.equal(bookings('athens',3,7,11,14),undefined)
const blocks=new Set<string>(),wardrobes=new Set<string>()
for(const {city,scene} of stops.slice(1)){
 const cloth=fabrics(scene)
 assert.equal(cloth.length,3)
 assert.ok(cloth.every(row=>row.length===8&&row.every(v=>v>0&&v<=0xffffff)))
 wardrobes.add(JSON.stringify(cloth))
 let total=0,lit=0,central=0,edge=0
 for(const side of [0,1,3]){
  const rows=side?14:12,bays=side?11:8
  for(let b=0;b<bays;b++){
   if(side?(b===1||b===9):(b===3||b===4))continue
   const block=()=>bookings(scene,side,b,bays,rows)!
   const a=block(),copy=block()
   assert.deepEqual(a.places,copy.places)
   const seats=a.places.map(p=>p.row*15+p.col)
   assert.ok(seats.every((x,i)=>x>=0&&x<rows*15&&(!i||x>seats[i-1])))
   const key=seats.join('/')
   assert(!blocks.has(key),'Identical party seating')
   blocks.add(key)
   for(const _ of a.places){
    const colour=a.shirt()
    assert.equal(colour,copy.shirt())
    assert.equal(a.rng(),copy.rng())
    if(colour===1)lit++
    total++
   }
   if(side&&[4,5,6].includes(b))central+=seats.length
   if(side&&[0,10].includes(b))edge+=seats.length
  }
 }
 assert(central/6>edge/4+15)
 assert(total>3000&&total<4650)
 console.log(city,total,'spectators',Math.round(100*lit/total)+'% light clothing')
}
assert.equal(wardrobes.size,9)
assert.equal(blocks.size,216)
