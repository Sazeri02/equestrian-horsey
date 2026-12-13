import {Vector3} from 'three'
import {ramp} from './grip'

// The sternoclavicular pivot is just forward of the upper ribs. Rotate
// each clavicle in its own thoracic frame. Rest length is preserved
// even when the rider leans and the inside hand takes a shorter line.
// A more medial pivot keeps protraction tangential to the ribs.
// Preserve the original 3D bone length in this less oblique rest pose.
const forward=.040, rise=.012, span=Math.sqrt(.153**2+.068**2-forward**2)
export const clavicleRest={forward,rise,span}
export function clavicle(side:number,reach:number,open:number,lift:number,catchUp=0,shrug=0){
 const demand=ramp(reach,.412,.578)
 const sweep=open*(.064+.151*demand)+.013*catchUp-.0416*shrug
 const pitch=.084*lift-.038*open*demand+.0966*shrug
 const a=-forward*Math.cos(sweep)+span*Math.sin(sweep)
 const w=span*Math.cos(sweep)+forward*Math.sin(sweep)
 return new Vector3(a+forward,rise*(Math.cos(pitch)-1)+w*Math.sin(pitch),
  side*(w*Math.cos(pitch)-rise*Math.sin(pitch)-span))
}

// When the last flight interval is shorter than a tick the torso
// loses its forward roll between two samples. Share that remaining
// travel between the reaching and receiving clavicle orientations.
export function catchStride(tick:number,flight:number,incoming:number){
 if(!(flight>0&&incoming>-.024&&incoming<.012))return 0
 const duration=flight*120,fraction=Math.ceil(duration)-duration
 const t=incoming<0?incoming*120-fraction:incoming>0?incoming*120:tick-Math.ceil(tick)
 const hat=(u:number)=>Math.max(0,1-Math.abs(u))
 return fraction*(hat(t+1)-hat(t))
}
