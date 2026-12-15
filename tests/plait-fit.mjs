// Test each root against a local triangle of the posed horse.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 const rows=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {visit}=await import('/content/circuit.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V}=await import('/web/mesh.ts')
  const {cinematicModel}=await import('/web/detail.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const rows=[]
  for(const low of [true,false]){
   const src=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   const model=low?src:cinematicModel(src)
   for(const mount of [1,3]){
    const c=visit(schooling,0,mount,false)
    const actor=pair(model,mount%3,0,low,c),r=new Run(wasm,schooling,0,data.help,0,0,data)
    const {horse}=actor,knots=actor.mane.getObjectByName('Button plaits')
    const {index,attributes:{position}}=horse.geometry
    const count=mount===3?12:13,step=knots.geometry.attributes.position.count/count
    const a=V(),b=V(),d=V(),n=V(),point=V(),p=V(),sides=low?5:7
    const probes=[]
    for(let i=0;i<count;i++){
     let best=-Infinity,ids=[]
     point.set(0,0,0)
     for(let k=0;k<sides;k++)point.add(p.fromBufferAttribute(knots.geometry.attributes.position,i*step+k))
     point.divideScalar(sides)
     for(let j=0;j<index.count;j+=3){
      const l=index.getX(j)
      if(Math.abs(position.getX(l)-point.x)>.07||Math.abs(position.getZ(l))>.07)continue
      a.fromBufferAttribute(position,l);b.fromBufferAttribute(position,index.getX(j+1)).sub(a)
      d.fromBufferAttribute(position,index.getX(j+2)).sub(a)
      const dx=point.x-a.x,dz=point.z-a.z,det=b.x*d.z-d.x*b.z
      if(!det)continue
      const u=(dx*d.z-dz*d.x)/det,v=(dz*b.x-dx*b.z)/det
      const y=a.y+b.y*u+d.y*v
      if(u>=0&&v>=0&&u+v<=1&&y>best){best=y;ids=[l,index.getX(j+1),index.getX(j+2)]}
     }
     if(!ids.length)throw Error('Missing crest')
     probes.push(ids)
    }
    let depth=Infinity,top=Infinity,max=-Infinity
    for(let tick=535;tick<=795;tick++){
     r.seek(tick)
     actor.pose(r.s,tick/120,0,r.landingAt(),false,r.prepared,r.leanAt(),r.lookAt())
     actor.root.updateMatrixWorld(true)
     for(const [i,[ia,ib,id]] of probes.entries()){
      horse.getVertexPosition(ia,a);horse.getVertexPosition(ib,b);horse.getVertexPosition(id,d)
      n.crossVectors(b.sub(a),d.sub(a)).normalize()
      point.set(0,0,0)
      for(let k=0;k<sides;k++)point.add(knots.getVertexPosition(i*step+k,p))
      const distance=n.dot(a.sub(point.divideScalar(sides)))
      depth=Math.min(depth,distance)
      let high=-Infinity
      for(let k=4*(sides+1);k<step;k+=sides+1){
       high=Math.max(high,n.dot(knots.getVertexPosition(i*step+k,p).sub(point))-distance)
      }
      top=Math.min(top,high);max=Math.max(max,high)
     }
    }
    rows.push({low,mount,depth,top,max})
   }
  }
  return rows
 })
 console.table(rows)
 for(const {depth,top,max} of rows)assert(depth>.002&&top>.009&&max<.05)
}finally{await b.close()}
