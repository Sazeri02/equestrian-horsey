import {readFileSync} from 'node:fs'
import {Run} from './web/run'
import {empty} from './web/sim'
import {schooling,ring,xc} from './content/courses'
const bin=new WebAssembly.Module(readFileSync(process.env.CORE||'public/ride.wasm'))
for(const id of ['school','balanced','deep','contact','c','xc']){
 const saved=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 saved.c=id==='xc'?xc:id==='c'?ring[2]:schooling
 if(process.env.REV)saved.version=Number(process.env.REV)
 const r=new Run(bin,saved.c,0,saved.help,0,0,saved)
 let gate=-1,end=0
 let last=[0,0]
 const s=r.s
 for(let t=0;t<saved.ticks&&!r.finished;t++){
  r.step(empty(),e=>{if(e.type===3){gate=e.index;last=[-20,-20];end=0}
    if(e.type===12)end=e.tick
  })
  if(gate<0||s[19]<0)continue
  const g=saved.c.g[gate]
  for(const side of [0,1]){
   const l=48+8*side,dx=Math.sin(s[3]),dz=Math.cos(s[3])
   const d=(s[1]+dx*s[l]+dz*s[l+2]-g.p[0])*g.d[0]+(s[2]+dz*s[l]-dx*s[l+2]-g.p[1])*g.d[1]-g.l
   if((side===0&&d>=0&&last[side]<0||side===0&&s[19]>.98)&&id!=='xc'&&(id==='school'||id==='c'||gate<=2))
     console.log(id,gate,g.h,g.l,'risk',s[44].toFixed(2),'rear plane',s[0],s[19].toFixed(3),'toe',s[l].toFixed(2),s[l+1].toFixed(2),'delta',d.toFixed(2))
   last[side]=d
  }
 }
}
