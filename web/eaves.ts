import type {Object3D} from 'three'
import {V,box,rod} from './mesh'

// Local to a covered Athens bay. The rear fence starts at -16.03,
// the last seat back ends near -15.23. Leave the staircase open.
export function eaves(st:Object3D,x:number,y:number,first:boolean,last:boolean){
 const steel=0x586773,cap=0xb6bfc1,post=-15.63
 // A stepped sill, recessed panels and ventilation beneath the eaves.
 box(st,0x233e52,x,y+.475,-15.906,10.5,1.79,.137)
 box(st,0x1a2e40,x,y+1.73,-15.969,10.5,.72,.044)
 box(st,steel,x,y+1.362,-15.8,10.5,.074,.176)
 box(st,cap,x,y+1.41,-15.79,10.5,.026,.206)
 for(const h of [1.61,1.85,2.09])
  box(st,0x496070,x,y+h,-15.85,10.5,.088,.165).rotation.x=.32
 box(st,steel,x,y+2.99,post,10.5,.247,.256)
 for(const X of last?[x-5.25,x,x+5.25]:[x-5.25,x]){
  box(st,steel,X,y+1.37,post,.206,3.49,.212)
  box(st,cap,X,y+1.36,post+.108,.249,3.5,.036)
  box(st,steel,X,y+3.08,post,.46,.157,.56)
  // Knee braces tie each pier into the transverse beam.
  for(const dir of first&&X<x?[1]:X>x?[-1]:[-1,1])
   rod(st,cap,V(X,y+1.63,post),V(X+dir*1.57,y+2.9,post),.069,.069,6)
  if(X>x)continue
  const root=V(X,y+1.57,post),toe=V(X,y+2.3,-14)
  rod(st,steel,root,toe,.108,.108,8)
  rod(st,steel,V(X,y+3.04,post),V(X,y+3.39,-14),.09,.09,8)
  rod(st,cap,V(X,y+3.04,post),toe,.057,.057,6)
 }
}
