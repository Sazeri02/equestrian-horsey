import {Group} from 'three'
import {daylightAxis} from './mast'
import {roofShadow,sampleRoof} from './roof-shadow'
import {soers} from './soers'
import {withDetail} from './mesh'
import {stops} from '../content/circuit'

// Move the sampling window 32 cells west and north so the same lookup
// covers the 3.74 m apron and the printed barrier behind the rail.
const shift=5
let cached:Float32Array|undefined

// At summer noon only the west canopy can cast light onto the
// course. The outer edge is more than 22 metres behind the rail.
// Keep the cable silhouettes, which extend beyond the curved lip.
export function soersProjection(){
 const frame=new Group(),cloth=new Group()
 frame.position.x=cloth.position.x=-45
 frame.rotation.y=cloth.rotation.y=Math.PI*.5
 withDetail(false,()=>soers(frame,stops[1].trim,stops[1].gold))
 for(const o of [...frame.children])if(o.name==='Tensioned linen')cloth.add(o)
 return {frame,cloth}
}
export function soersLight(){
 if(!cached){
  const {frame,cloth}=soersProjection()
  for(const root of [frame,cloth]){root.position.x+=shift;root.position.z+=shift}
  cached=roofShadow(frame,daylightAxis(1),1,{mesh:cloth,opacity:.72},64)
 }
 const grid=cached
 return (x:number,z:number)=>x>-33?1:1-.49*sampleRoof(grid,x+shift,z+shift)
}
