import {Vector2} from 'three'
// Translational part of the pan in camera space, in metres of exposure.
// Only use side and three-quarter cameras. A following rider needs the
// whole line sharp. Exposure uses no previous frame or wall clock.
export function exposure(cam:number,comfort:boolean,speed:number,yaw:number,rightX:number,rightZ:number,span:number){
 const side=cam===3||cam===7||cam===5||cam===6
 if(!side||comfort||speed<.35)return undefined
 const across=Math.abs(Math.sin(yaw)*rightX-Math.cos(yaw)*rightZ)
 const travel=Math.min(10.6,speed)*across/94
 return new Vector2(span+(cam===5?1.85:1.14),travel)
}
