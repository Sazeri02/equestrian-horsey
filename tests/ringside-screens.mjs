// Every start position has a different allocation of screen bays.
// Check the competition plan and the live feed separately.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.route('**/bay.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,">'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'bay.html')
 const data=await p.evaluate(async()=>{
  const {Scene}=await import('/tests/rig-lights.ts')
  const {enclosure}=await import('/web/perimeter.ts')
  const {roomPlan}=await import('/web/salon.ts')
  const {coursesAt,visit}=await import('/content/circuit.ts')
  const {monitors}=await import('/web/notice-board.ts')
  const {canvasTexture}=await import('/web/mesh.ts')
  let rooms=0,panels=0,gates=0
  const board={map:canvasTexture(640,218,()=>{})}
  for(const site of [5,8])for(const low of [false,true])for(const c of coursesAt(site)){
   const course=visit(c,site,0,true)
   const list=enclosure(2,c.g[0].p[0])
   const {shell}=roomPlan(list,site===5,low,[])
   const centres=shell.userData.displays
   const sc=new Scene()
   monitors(sc,centres,course,low,board)
   const live=sc.getObjectByName('Results feed')
   const plan=sc.getObjectByName('Course plans')
   if(live.material.map!==board.map)throw Error('Timing feed is stale')
   const canvas=plan.material.map.image,ctx=canvas.getContext('2d')
   const scale=canvas.width/896
   for(const g of c.g){
    const x=Math.floor(scale*(284+4.4*g.p[1])),y=Math.floor(scale*(224+4.4*g.p[0]))
    const [r,b]=ctx.getImageData(x,y,1,1).data
    if(Math.max(r,b)<160)throw Error('Missing marker at '+[c.id,g.num,x,y])
    gates++
   }
   for(const [i,x] of centres.entries()){
    const m=i%2?live:plan
    const {position,uv}=m.geometry.attributes
    const k=(i>>1)*4
    if(Math.abs(position.getX(k)-x-1.493)>1e-5||uv.getX(k)!==0||uv.getY(k)!==0)throw Error('Screen orientation')
    if(position.getZ(k)>72.64||position.getZ(k)<72.55)throw Error('Screen is behind backing')
    panels++
   }
   rooms++
   plan.material.map.dispose()
  }
  return {rooms,panels,gates}
 })
 console.log(data)
 assert.equal(data.rooms,44)
 assert(data.panels>450&&data.gates>240)
}finally{await browser.close()}
