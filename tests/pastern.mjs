// Measure the moving fetlock relative to the actual rigid shoe. The
// lower part of the skin must remain registered with the hoof wall.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,terrain}=await import('/content/courses.ts')
  const {Sim,empty}=await import('/web/sim.ts'),{Run}=await import('/web/run.ts'),{landmarks}=await import('/web/limb.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const {cinematicModel}=await import('/web/detail.ts')
  const rows=[],shoeRoll=await import("/web/hoof.ts")
  for(const low of [true,false]){
   let model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   if(!low)model=cinematicModel(model)
   const stadium=withDetail(low,()=>pair(model,0,0,low,schooling))
   const field=withDetail(low,()=>pair(model,0,2,low,xc))
   const marks=[0,1,2,3].map(i=>landmarks(i))
   for(let gait=1;gait<=5;gait++){
    const track=gait===4?xc:schooling,a=gait===4?field:stadium
    const c={...track,g:track.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]})),spawn:[0,-28],yaw:0}
    const sim=new Sim(wasm,c)
    const d=await (await fetch('/tests/traces/school.json')).json();d.c=schooling
    const replay=new Run(wasm,schooling,0,d.help,0,0,d)
    if(gait===5)replay.seek(560)
    let fore=0,hind=0,step=0,lift=0,error=0,bind=0,at=0,limb=-1
    const last=[0,0,0,0],peaks=[]
    for(let tick=0;tick<(gait===5?280:680);tick++){
     const cmd=empty()
     if(tick<gait)cmd[5]=1
     if(gait<5)sim.step(cmd,()=>{})
     else replay.step(cmd)
     if(gait<5&&tick<430)continue
     const s=gait===5?replay.s:sim.state
     a.pose(s,s[0]/120,0,gait===5?replay.landingAt():Infinity)
     if(gait<5&&s[6]!==gait)throw Error('Gait '+s[6])
     const changes=[]
     for(let i=0;i<4;i++){
      const sole=a.feet[i].matrix,foot=a.bones[6+4*i].matrix
      const [,,,ankle,base]=marks[i],j=ankle.clone().applyMatrix4(foot)
      const q=j.clone().applyMatrix4(sole.clone().invert()).add(base)
      const drop=1000*(ankle.y-q.y)
      const cannon=ankle.clone().applyMatrix4(a.bones[5+4*i].matrix)
      bind=Math.max(bind,cannon.distanceTo(j)*1000)
      const shoe=V().setFromMatrixPosition(sole),wall=V().fromArray(s,48+4*i)
      if(gait===4&&i%2){
       const {bearingToe,heelRoll}=shoeRoll
       const theta=heelRoll(wall.x,s[51+i*4],s[4])
       const delta=V(bearingToe*(Math.cos(theta)-1),bearingToe*Math.sin(theta),0)
       wall.add(delta.applyMatrix4(sole).sub(shoe))
      }
      error=Math.max(error,shoe.distanceTo(wall)*1000)
      if(i%2)fore=Math.max(fore,drop)
      else hind=Math.max(hind,drop)
      const x=s[48+4*i],z=s[50+4*i]
      const clearance=s[49+4*i]-(gait===4?terrain(s[1]+z,s[2]+x)-s[33]:0)
      if(clearance>.05)lift=Math.max(lift,Math.abs(drop))
      if(peaks.length&&Math.abs(drop-last[i])>step){step=Math.abs(drop-last[i]);at=s[0];limb=i}
      last[i]=drop
      changes.push(+drop.toFixed(2))
     }
     peaks.push([s[0],s[15],...changes])
    }
    rows.push({gait,low,fore,hind,lift,bind,error,step,at,limb,peaks})
   }
  }
  return rows
 })
 console.table(data.map(({peaks,...r})=>r))
 if(process.env.SAVE)(await import('node:fs')).writeFileSync(process.env.SAVE,JSON.stringify(data))
 for(const r of data)assert(r.fore>3&&r.hind>2&&r.error<.01&&r.bind<.01&&r.lift<.01&&r.step<3)
}finally{await b.close()}
