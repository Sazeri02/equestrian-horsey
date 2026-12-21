import * as T from 'three'
import {xc} from '../content/courses'
import {clip,rand} from './mesh'

// Continuous world coordinates carry the variation across streamed
// tiles. Separate broad moisture bands from the finer summer grass.
const r=rand(751)
const table=Float32Array.from({length:128*128},()=>r()*2-1)
function noise(x:number,z:number){
 const a=Math.floor(x),b=Math.floor(z)
 const h=x-a,t=z-b,u=h*h*(3-2*h),v=t*t*(3-2*t)
 const lo=(b&127)<<7,hi=((b+1)&127)<<7
 const i=a&127,j=(a+1)&127
 return (1-v)*((1-u)*table[lo+i]+u*table[lo+j])+
  v*((1-u)*table[hi+i]+u*table[hi+j])
}
const water=xc.g.filter(g=>g.num===11||g.num===26)
 .map(g=>[g.p[0]+7*g.d[0],g.p[1]+7*g.d[1]])
export function pasture(x:number,v:number,h:number,color?:T.BufferAttribute|T.InterleavedBufferAttribute,index=0){
 const valley=noise(.019*x,.019*v)
 const meadow=noise(.049*x+.016*v+.52*valley,.055*v-.015*x)
 const tuft=noise(.18*x,.126*v)
 let damp=0
 for(const [u,z] of water){
  const d=(x-u)**2+(v-z)**2
  if(d<1296)damp=Math.max(damp,(1-d/1296)**2)
 }
 // Keep the two water entries cool and green as the dry shoulders
 // bleach. Gentle variation in the straw breaks up the broad swathes.
 const m=clip(.43-.083*h+.34*valley+.27*meadow+.13*tuft+.69*damp)
 const wet=m*m*(3-2*m)
 if(!color)return wet
 const straw=noise(.41*v+.17*x,.22*x-.19*v)
 const light=.89+.097*tuft+.058*straw+.05*valley-.102*damp
 color.setXYZ(index,light*(1.16-.72*wet),light*(1.08-.276*wet),light*(.97-.415*wet+.078*meadow))
 return wet
}
