import * as T from 'three'
import {bay,pigmentFor} from './coat'
import {clip} from './mesh'

// Changes in metres per side, in the rest frame. A positive tuck
// raises the belly, a positive reach lengthens the quarters behind the hip.
// The rider's seat, bit, dock, girth band and the distal legs stay fixed.
type Build={haunch:number,reach:number,rise:number,tuck:number,chest:number,throat:number}
const shapes:Build[]=[
 {haunch:0,reach:0,rise:0,tuck:0,chest:0,throat:0},
 {haunch:.029,reach:.052,rise:.032,tuck:-.021,chest:.027,throat:.033},
 {haunch:-.025,reach:-.039,rise:-.018,tuck:.048,chest:-.018,throat:-.022},
 {haunch:.036,reach:.023,rise:.011,tuck:-.043,chest:.019,throat:.019},
 {haunch:-.009,reach:.046,rise:.017,tuck:.024,chest:-.011,throat:-.032},
 {haunch:.018,reach:-.024,rise:.035,tuck:.012,chest:.036,throat:.012}
]
function ramp(a:number,b:number,x:number){
 const v=clip((x-a)/(b-a))
 return v*v*(3-2*v)
}

export function mountBody(source:T.BufferGeometry,mount:number){
 const shape=shapes[mount]
 if(!shape)throw Error('Unknown horse')
 // Pigment the private clone in the original sculpt coordinates.
 const g=mount?pigmentFor(source,mount):source.clone()
 if(!mount)bay(g)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(y<.59||x>=.985)continue
  let u=x,v=y,w=z
  if(x<-.34){
   // Round the gluteals and the point of the buttock. Keep the tail
   // insertion seated, including a margin around the central channel.
   const outer=ramp(.02,.24,Math.abs(z))
   const hip=ramp(-.34,-.63,x)*ramp(.62,1.15,y)
   const dock=ramp(-.678,-.90,x)*ramp(1.225,1.46,y)*(1-ramp(.06,.282,Math.abs(z)))
   const muscle=hip*(1-dock)
   u-=shape.reach*muscle*ramp(-.61,-1.055,x)
   v+=shape.rise*muscle*ramp(1.27,1.59,y)*ramp(-1.02,-.76,x)
   w+=Math.sign(z)*shape.haunch*muscle*outer*ramp(1.67,1.44,y)
   // Narrow the croup across the gluteals. Preserve the dock and
   // the space between the legs instead of scaling the entire pelvis.
   const width=ramp(-.34,-.65,x)*ramp(.905,1.18,y)*ramp(1.67,1.40,y)
   const side=ramp(.060,.318,Math.abs(z))
   w-=Math.sign(z)*(.042+.48*shape.haunch)*width*side
   // Taper the back line below the point of the buttock. Stay
   // clear of the skin folding over the gaskin during collection.
   const taper=ramp(-.68,-1.02,x)*ramp(.917,1.088,y)*ramp(1.38,1.086,y)
   u+=(.039+.39*shape.reach)*taper
   v+=.017*taper
   // Lower hamstring. Carry the outer edge forward into the gaskin
   // while leaving the fold on the inside of the stifle free to slide.
   const lowerHamstring=ramp(-.807,-1.015,x)*ramp(.757,.928,y)*ramp(1.133,.902,y)*(.74+.26*ramp(.079,.207,Math.abs(z)))
   u+=(.047+.39*shape.reach)*lowerHamstring
   v+=.015*lowerHamstring
   w-=Math.sign(z)*.007*lowerHamstring
   // Taper the outside of the upper tibia, leaving the medial seam
   // and the moving tendon behind the hock untouched.
   const upper=ramp(.722,.810,y)*ramp(1.012,.878,y)*ramp(.173,.254,Math.abs(z))
   const tibia=Math.exp(-(((x+.664)/.142)**2+((y-.846)/.111)**2))
   w-=Math.sign(z)*.0078*upper*tibia
  }
  // Flank and lower ribcage below the saddle, fading before the girth.
  const belly=ramp(-.62,-.28,x)*ramp(.16,-.12,x)*ramp(.63,.81,y)*ramp(1.125,.90,y)
  v+=shape.tuck*belly
  if(x>.36){
   const shoulder=ramp(.36,.58,x)*ramp(.895,.72,x)*ramp(.59,1.04,y)*ramp(1.54,1.29,y)
   u+=shape.chest*shoulder*ramp(.55,.82,x)
   w+=Math.sign(z)*shape.chest*shoulder*ramp(.02,.22,Math.abs(z))
   // Taper the breastbone into the armpit rather than carrying
   // the full point-of-shoulder depth all the way down to the elbow.
   // Work in front of the humerus and keep the withers clear.
   const low=ramp(.805,.929,y)*ramp(1.275,1.004,y)
   const breast=ramp(.541,.761,x)*ramp(.282,.079,Math.abs(z))
   const bottom=ramp(.838,1.007,y)*ramp(1.269,1.103,y)
   u-=breast*((.059+Math.min(0,shape.chest)*.49)*low+.013*bottom)
   v+=breast*.022*low
   // Inset the lower edges of both pectorals where they join
   // the forearm. The scapular head retains the mount's breadth.
   const under=ramp(.822,1.011,y)*ramp(1.234,1.013,y)
   w-=Math.sign(z)*.019*ramp(.541,.709,x)*ramp(.069,.232,Math.abs(z))*under
   // Fill the underside of the neck, leaving room below the mane.
   const neck=ramp(.54,.78,x)*ramp(.985,.876,x)*ramp(1.26,1.46,y)*ramp(1.81,1.58,y)
   u+=shape.throat*neck*ramp(.52,.89,x)
   v-=shape.throat*neck*.49
   w+=Math.sign(z)*shape.throat*neck*.55*ramp(.01,.14,Math.abs(z))
  }
  p.setXYZ(i,u,v,w)
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
