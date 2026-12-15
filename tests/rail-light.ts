import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {coursesAt,visit} from '../content/circuit'
import {railShade} from '../web/rail-shadow'

for(let i=0;i<10;i++)for(const sand of [false,true]){
 const c=visit(coursesAt(i)[3],i,0,sand)
 let saved=0,segments=0,angle=0,start=0,end=0
 const sun=new Vector3(i%2?-.7:.7,1,.62)
 const ctx={
  lineWidth:0,globalAlpha:1,
  save(){saved++},restore(){saved--},
  translate(){},rotate(a:number){angle=a},
  beginPath(){},moveTo(x:number){start=x},lineTo(x:number){end=x},
  stroke(){
   assert.ok(this.lineWidth>0&&this.lineWidth<.5)
   assert.ok(this.globalAlpha>0&&this.globalAlpha<.5)
   // A gate interrupts the south fence. Check the original rail endpoints
   // after undoing the horizontal shear of the sun.
   if(angle===-Math.PI&&end-start>1){
    const y=[.312,.696,1.08].find(v=>Math.abs(this.lineWidth-.088-.094*.62-.064*v)<1e-6)
    if(y){
     const entry=-c.g[0].p[0]
     assert.ok(start-sun.x*y>=entry+2.79999||end-sun.x*y<=entry-2.79999)
    }
   }
   segments++
  }
 }
 railShade(ctx as unknown as CanvasRenderingContext2D,c,sun)
 assert.equal(saved,0)
 if([5,7,8].includes(i))assert.equal(segments,0)
 else assert.ok(segments>450)
 console.log(i,sand,segments)
}
