import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const files=process.argv.length>2?process.argv.slice(2):['../reach099/reach.json','../reach910/reach.json']
const [a,b]=files.map(f=>JSON.parse(readFileSync(f,'utf8')))
assert.equal(a.length,277)
assert.equal(b.length,a.length)
for(let i=0;i<b.length;i++){
 assert.equal(a[i].tick,564+i)
 assert.equal(b[i].tick,a[i].tick)
 assert.deepEqual(a[i].pose,b[i].pose,'Simulation changed at '+a[i].tick)
}
const diff=r=>Math.max(...r.filter(x=>x.tick>713&&x.tick<=724).map(x=>Math.abs(x.neck-r[x.tick-565].neck)))
for(const [i,rows] of [a,b].entries()){
 const first=[0,1].map(j=>rows.find(x=>x.tick>675&&x.legs[j].sole<.0001).tick)
 assert.deepEqual(first,[716,723])
 const peak=rows.reduce((a,b)=>a.tail>b.tail?a:b)
 console.log(files[i],'neck step during contact',diff(rows),'peak tail lift',peak.tail,'at tick',peak.tick,'lateral',peak.side)
}
assert.ok(diff(b)<diff(a))
assert.ok(b[695-564].legs[1].reach>a[695-564].legs[1].reach+15)
assert.ok(b[735-564].tail>a[735-564].tail+.25)
console.log('277 simulation states matched, including soles and contacts at ticks 716 and 723')
