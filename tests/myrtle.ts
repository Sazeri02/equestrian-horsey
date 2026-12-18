import * as T from 'three'
import assert from 'node:assert/strict'
import {coursesAt,visit} from '../content/circuit'
import {wingStyle,decorateWing} from '../web/wings'
import {bake,withDetail} from '../web/mesh'

let cases=0
for(const site of [0,1,2,3,4,5,6,7,8,9])for(const track of coursesAt(site)){
 const c=visit(track,site,0,false)
 for(const g of c.g)if(wingStyle(c,g)==='lattice'){
  for(const low of [true,false])for(const side of [-1,1]){
   const parent=new T.Group()
   withDetail(low,()=>decorateWing(parent,parent,c,g,side,Math.max(1.55,g.h+.44),low))
   bake(parent,true)
   const geom=(parent.children[0] as T.Mesh).geometry
   const {position:p,color,normal:n}=geom.attributes
   const expected=!site&&g.h>=1.1
   const feet:T.Vector3[]=parent.userData.planters??[]
   assert.equal(feet.length,Number(expected))
   if(expected){
    const [centre]=feet
    assert(centre.distanceTo(new T.Vector3(side*(g.w/2+.765),0,.59))<1e-6)
    // A complete circular foot remains coincident with the stamp.
    let ring=0
    for(let i=0;i<p.count;i++){
     if(p.getY(i)>.002)continue
     if(Math.abs(Math.hypot(p.getX(i)-centre.x,p.getZ(i)-centre.z)-.108)<.00001)ring++
    }
    assert.equal(ring,low?17:41)
   }
   let tips=0,base=0
   for(let i=0;i<p.count;i++){
    const z=p.getZ(i)
    if(z<.391)continue // The cream fretwork extends to .388 m.
    const d=side*p.getX(i)-g.w/2,y=p.getY(i)
    assert(d>.33&&d<1.2&&z<.821,JSON.stringify({site,g:g.num,side,d,y,z}))
    assert(Number.isFinite(color.getY(i)))
    if(y>.39){
     assert(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.97)
     assert(z>.36&&y<g.h+.42)
     tips++
    }else base++
   }
   assert.equal(tips>0,expected)
   assert.equal(base>0,expected)
   if(expected){
    assert(tips>=(low?960:3500)&&base>150)
    cases++
   }
  }
 }
}
console.log(cases,'Athens planters at both densities and both sides')
assert(cases>40)
