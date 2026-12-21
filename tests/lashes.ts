import {Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Vector3} from 'three'
import assert from 'node:assert/strict'
import {portrait} from '../web/portrait'

// A lash has a narrow dark core and two transparent edges. Its roots
// must track the lid through a full blink, even when the gaze moves.
for(const rider of [0,1,2]){
 const face=new Group()
 const move=portrait(face,rider,false,new MeshStandardMaterial(),false)
 let gap=0,samples=0,tips=0
 for(const side of ['Left','Right']){
  const hair=face.getObjectByName(side+' lashes') as Mesh
  const lid=face.getObjectByName(side+' eyelids') as Mesh
  const {position:p,color:c}=hair.geometry.attributes
  const eye=lid.geometry.attributes.position
  const mat=hair.material as MeshBasicMaterial
  assert(!mat.depthWrite&&mat.transparent&&mat.forceSinglePass)
  assert(hair.renderOrder>lid.renderOrder)
  assert(p.count>=1500&&p.count%15===0)
  const a=new Vector3(),b=new Vector3(),d=new Vector3()
  const root=new Vector3(),mid=new Vector3()
  const peak=(2*Math.PI-1.41-rider)/1.327
  move(peak)
  const closed=p.array.slice()
  for(let k=-12;k<=24;k++){
   move(peak+k/120,.3*Math.sin(.4*k),0)
   for(let j=0;j<p.count;j+=15){
    root.fromBufferAttribute(p,j+1)
    let nearest=Infinity
    for(const margin of [4,16])for(let i=0;i<48;i++){
     a.fromBufferAttribute(eye,i*25+margin)
     b.fromBufferAttribute(eye,(i+1)*25+margin)
     d.subVectors(root,a)
     b.sub(a)
     const t=Math.min(1,Math.max(0,d.dot(b)/b.lengthSq()))
     nearest=Math.min(nearest,a.addScaledVector(b,t).distanceTo(root))
    }
    samples++
    gap=Math.max(gap,nearest)
    let alpha=1
    for(let i=j;i<j+15;i+=3){
     a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+2)
     const w=a.distanceTo(b)
     assert(w>.00045&&w<.00085)
     mid.lerpVectors(a,b,.5)
     assert(mid.distanceTo(d.fromBufferAttribute(p,i+1))<1e-7)
     assert.equal(c.getW(i)+c.getW(i+2),0)
     const density=c.getW(i+1)
     assert(density>0&&density<alpha)
     alpha=density
    }
    assert(alpha<.03)
    tips++
   }
  }
  move(peak)
  assert.deepEqual(p.array,closed)
 }
 console.log({rider,samples,gap,tips})
 assert(gap<1e-7)
}
