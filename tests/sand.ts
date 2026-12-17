import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {dressage} from '../content/courses'
import {Impression,sandGrid,relief} from '../web/footing'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=dressage('test','Schooling test')
const data=JSON.parse(readFileSync('tests/traces/test.json','utf8'))
data.c=c
const r=new Run(wasm,c,0,data.help,0,0,data)
const contacts:Impression[]=[]
const history=(run:Run)=>{const out:Impression[]=[];run.restoreFooting(m=>out.push(m));return out}
const press=(x:number,v:number,dir=0,tick=1):Impression=>({x,v,dir,tick,limb:1,speed:4.2})
const grid=sandGrid()
assert.equal(grid.depth(0,0),0)
grid.add(press(0,0))
assert.equal(grid.tiles.size,4)
assert.ok(grid.depth(0,.068)<-.011,'Missing toe hollow')
assert.ok(grid.depth(0,.106)>.004,'Missing raised lip')
assert.ok(Math.abs(grid.depth(0,-.079))<.002,'Heels are closed')
assert.ok(Math.abs(relief(.067,0,true,1)-relief(.067,0,false,1))>.002)
for(let k=1;k<=200;k++)grid.add(press(0,0,0,k+1))
assert.equal(grid.depth(0,.068),-.018)
assert.ok(grid.depth(0,.106)<=.0105)
assert.equal(grid.depth(0,.22),0)
grid.clear();grid.add(press(0,0,Math.PI*.5))
assert.ok(grid.depth(.068,0)<-.011&&grid.depth(.106,0)>.004)
grid.clear()
assert.equal(grid.depth(.068,0),0)
assert.equal(grid.tiles.size,0)
while(!r.finished&&r.s[0]<data.ticks){
 r.step(empty(),e=>{
  if(e.type!==1)return
  assert.ok(r.s[19]<0)
  contacts.push({x:e.u,v:e.v,dir:r.s[3],tick:e.tick,limb:e.limb,speed:e.value})
 })
}
assert.equal(r.s[0],data.ticks)
assert.ok(Math.abs(r.score-data.result.score)<.0001)
assert.equal(contacts.length,693)
assert.deepEqual(history(r),contacts)
const hash=(a:Impression[])=>createHash('sha256').update(JSON.stringify(a)).digest('hex')
const replay=new Run(wasm,c,0,data.help,0,0,data)
for(const t of [855,16469,719,855,1,15000,0,360,7240,7200,7201,16469]){
 replay.seek(t)
 const list=history(replay)
 assert.deepEqual(list,contacts.filter(m=>m.tick<=t),'Incorrect replay contacts at '+t)
 grid.clear()
 for(const m of list)grid.add(m)
 console.log('tick',t,'contacts',list.length,'cells',grid.tiles.size,hash(list).slice(0,16))
}
console.log('score',r.score,'checked against the saved round')

// A forefoot shears the ridge forward under landing load. The heel
// stays in place. Compare fractional samples, skips and backward seeks.
{
 const grid=sandGrid(true)
 const impact={...press(0,0,0,710),landing:true,speed:7.2}
 grid.add(impact)
 const pose=(tick:number)=>{
  grid.advance(tick)
  return [grid.depth(0,.068),grid.depth(0,.123),grid.depth(0,-.079)]
 }
 const states=Array.from({length:61},(_,i)=>pose(710+i*.25))
 assert(states[0][0]>-.005)
 assert(states[20][0]<-.015)
 assert(states[48][1]>.005)
 assert(states.every(s=>Math.abs(s[2])<.002))
 assert.deepEqual(states[48],states[60])
 for(const i of [18,33,48,0,7,59,60])assert.deepEqual(pose(710+i*.25),states[i])
 const next={...impact,tick:730,limb:3,x:.02,v:.09}
 grid.add(next)
 const pair=pose(730)
 grid.clear();grid.add(impact);grid.add(next)
 assert.deepEqual(pose(730),pair)
 console.log('Landing at first touch, compression and release',states[0],states[20],states[48])
}

// A contact is inserted before the simulation knows when the shoe
// will release. A seek, however, can already know the release time.
{
 const stamp:Impression={x:0,v:0,tick:10,dir:.026,limb:0,speed:8}
 const grid=sandGrid(true)
 grid.add(stamp)
 const points=(g:typeof grid,t:number)=>{
  g.advance(t)
  return [g.depth(0,.065),g.depth(0,-.066),g.depth(0,-.121),g.depth(-.048,-.121),g.depth(.048,-.121)]
 }
 const settled=points(grid,27)
 stamp.off=44;stamp.releaseDir=stamp.dir+.27
 assert.deepEqual(points(grid,44),settled)
 const partial=points(grid,48.5),end=points(grid,53)
 assert.equal(end[0],settled[0])
 assert(end[1]<partial[1]&&partial[1]<settled[1])
 assert(end[2]>partial[2]&&partial[2]>settled[2])
 assert(end[3]>end[4]+.004)
 const restored=sandGrid(true)
 restored.add({...stamp})
 for(const [tick,expected] of [[110,end],[42,settled],[48.5,partial],[53,end],[44,settled],[900,end]] as const){
  assert.deepEqual(points(restored,tick),expected)
 }
 const slow=sandGrid(true)
 slow.add({...stamp,speed:1})
 assert.deepEqual(points(slow,24),points(slow,82))
 console.log('Hind release',settled,partial,end)
}
