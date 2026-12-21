import assert from 'node:assert/strict'
import * as T from 'three'
import {auricles} from '../web/auricle'
import {webbing,splitter} from '../web/webbing'

// For every strap triangle, find a plane separating the whole triangle
// and the entire ear. Projecting along Z gives a conservative clearance
// even behind the hair and at the recessed parts of the ear.
for(const low of [false,true])for(let rider=0;rider<3;rider++){
 const p:number[]=[],colors:number[]=[],ids:number[]=[]
 auricles(p,colors,ids,new T.Color(0xe0ab93),rider,low)
 let front=1,rear=1,join=1,triangles=0
 for(const side of [-1,1]){
  const bounds=Array.from({length:128},(_,i)=>{
   const a=2*Math.PI*i/128,x=Math.cos(a),y=Math.sin(a)
   let radius=-1
   for(let j=0;j<p.length;j+=3)if(p[j+2]*side>0)radius=Math.max(radius,x*p[j]+y*p[j+1])
   return {x,y,radius}
  })
  join=Math.min(join,Math.max(...bounds.map(({x,y,radius})=>splitter.x*x+splitter.y*y-splitter.radius-radius)))
  for(const keeper of [false,true]){
   const geometry=webbing(side,low,keeper,rider)
   const points=geometry.attributes.position,index=geometry.index!
   for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
    const clearance=Math.max(...bounds.map(({x,y,radius})=>Math.min(
      x*points.getX(a)+y*points.getY(a),x*points.getX(b)+y*points.getY(b),x*points.getX(c)+y*points.getY(c))-radius))
    if(keeper)front=Math.min(front,clearance)
    else rear=Math.min(rear,clearance)
    triangles++
   }
  }
 }
 console.log(rider,low,triangles,front,rear,join)
 assert.ok(front>.001&&rear>.002&&join>.004)
}
