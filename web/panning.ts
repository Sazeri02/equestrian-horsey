import {Vector2} from 'three'
// Translational part of the pan in camera space, in metres of exposure.
// Only use side and three-quarter cameras. A following rider needs the
// whole line sharp. Exposure uses no previous frame or wall clock.
export function exposure(cam:number,comfort:boolean,speed:number,yaw:number,rightX:number,rightZ:number,span:number,night=false){
 const side=cam===3||cam===7||cam===5||cam===6
 if(!side||comfort||speed<.35)return undefined
 const across=Math.abs(Math.sin(yaw)*rightX-Math.cos(yaw)*rightZ)
 // A longer exposure under floodlights lets the stands trail a
 // moving athlete. Both paths clamp the radius to five pixels and
 // reject anything closer than the far edge of the focal region.
 const travel=Math.min(10.6,speed)*across/(night?52:94)
 return new Vector2(span+(cam===5?1.85:1.14),travel)
}
