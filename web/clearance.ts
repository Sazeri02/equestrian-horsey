import {Vector3} from 'three'
import {clip} from './mesh'

// The loose locks run between the two hind legs. Build the clearance
// envelope in the moving back frame, the same space as the tail buffer.
export function hindClearance(){
 const parts=Array.from({length:6},()=>({
  a:new Vector3(),delta:new Vector3(),inverse:0,radius:0,taper:0,side:1
 }))
 const start=[.105,.071,.056],end=[.079,.047,.087]
 function leg(index:number,points:Vector3[]){
  for(let i=0;i<3;i++){
   const part=parts[index*3+i]
   part.side=index?1:-1
   part.a.copy(points[i])
   part.delta.subVectors(points[i+1],points[i])
   const d=part.delta
   part.inverse=1/Math.max(.00001,d.x*d.x+d.y*d.y)
   part.radius=start[i];part.taper=end[i]-start[i]
  }
 }
 function constrain(x:number,y:number,z:number,r:number){
  for(const p of parts){
   if(p.side*z<-.027)continue
   const dx=x-p.a.x,dy=y-p.a.y,d=p.delta
   const t=clip((dx*d.x+dy*d.y)*p.inverse)
   const across=p.side*(p.a.z+d.z*t)
   const extent=p.radius+p.taper*t+r+.012
   const a=dx-t*d.x,b=dy-t*d.y
   // A parabola outside the round section avoids the singular slope
   // at a circle's edge. Let the outer hairs converge before contact.
   const limit=Math.max(.014,across-extent+.45*(a*a+b*b)/extent)
   const overlap=p.side*z-limit
   if(overlap>-.019)z-=p.side*(overlap>.019?overlap:(overlap+.019)**2/.076)
  }
  return z
 }
 return {leg,constrain}
}
