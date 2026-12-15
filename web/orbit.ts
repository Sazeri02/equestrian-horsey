import type * as T from 'three'
import {clip} from './mesh'

// Blend the short hair over the orbital arch into the thinner skin at
// the eye. Values are linear, before the individual material tints.
const hair=[
 [.169,.046,.021], [.145,.047,.029], [.171,.052,.024],
 [.478,.493,.508], [.362,.175,.052], [.057,.023,.013]
]
const fade=(x:number)=>{const s=clip(x);return s*s*(3-2*s)}
export function orbitalHair(g:T.BufferGeometry,mount:number){
 const {position:p,color:c}=g.attributes
 const [r,a,b]=hair[mount]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)-1.252
  if(Math.abs(x)>.112)continue
  const y=p.getY(i)-1.90,z=Math.abs(p.getZ(i))
  if(Math.abs(y)>.108||z<.058)continue
  const roll=y+.12*x,drift=.0024*Math.sin(169*x+57*y)+.0017*Math.cos(193*y-29*x)
  // Extend dark skin towards the tear duct and taper it over the brow.
  const u=x/(x>0?.069:.063),v=roll/(roll>0?.045:.058)
  const d=Math.sqrt(u*u+v*v)+drift*17
  const amount=fade((z-.058)/.028)*fade((.108-Math.hypot(x,y))/.038)*fade((d-.52)/.77)
  if(!amount)continue
  const tone=(.83+.12*fade((roll+.027)/.066)+12*drift)*(.87+.13*fade((d-1)*3))
  const mix=(v:number,to:number)=>v+amount*(to*tone-v)
  c.setXYZ(i,mix(c.getX(i),r),mix(c.getY(i),a),mix(c.getZ(i),b))
 }
}
