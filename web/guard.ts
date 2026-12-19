import * as T from 'three'
import {rand,V,clip} from './mesh'
import {ribExpansion} from './coat'

// Shape the lateral muscle boundaries in the bind pose. Work transversely
// so the poll, saddle, lower limbs, dock and bit keep their rig landmarks.
export function definition(g:T.BufferGeometry,compact=false){
 // Wider facets on the light mesh need shallower relief. Keep the
 // lower muzzle clear of the edge of the pectoral field.
 const scale=compact?.68:1
 const p=g.attributes.position,c=g.attributes.color
 const band=(d:number,w:number)=>Math.exp(-((d/w)**2))
 const edge=(t:number)=>{const u=clip(t);return u*u*(3-2*u)}
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=Math.abs(z)
  if(compact&&x>=1.14)continue
  // The caudal ribs run down and forward from behind the saddle.
  // Hollow the paralumbar fossa, then turn the oblique muscle back
  // into the soft fold in front of the stifle. Keep the girth clear.
  if(x<-.074&&x>-.635&&y>.806&&y<1.46&&side>.115){
   const limit=edge((-.074-x)/.126)*edge((x+.635)/.15)
    *edge((y-.806)/.111)*edge((1.46-y)/.116)*edge((side-.115)/.126)
   const rib=x+.293-.39*(1.21-y)
   const flank=band(x+.416-.22*(1.24-y),.105)*band(y-1.271,.105)
   const arch=band(rib,.103)*band(y-1.138,.219)
   const line=y-1.008+.596*(x+.297)
   const oblique=band(x+.319,.174)*band(line,.065)
   const fold=band(x+.418+.18*(y-1.049),.044)*band(y-1.065,.126)
   const width=scale*limit*(.008*arch-.018*flank+.008*oblique-.009*fold)
   p.setZ(i,z+Math.sign(z)*width)
   const tone=1+scale*limit*(.024*arch-.136*flank+.034*oblique-.113*fold)
   c.setXYZ(i,c.getX(i)*tone,c.getY(i)*tone,c.getZ(i)*tone)
  }
  // Superficial pectorals fan out from the sternum towards the
  // forearms. Sink the midline between the bellies and roll off the
  // outside into the deltopectoral groove. Use signed paired lobes to
  // keep the derivative continuous across the narrow sternal channel.
  if(x>.49&&y>.83&&y<1.43&&side<.29){
   const taper=edge((x-.49)/.215)*edge((y-.83)/.132)*edge((1.43-y)/.15)*edge((.29-side)/.075)
   const span=.113+.126*(1.13-y)
   const belly=band(y-1.106,.152)*(band(z-span,.079)+band(z+span,.079))
   const groove=band(y-1.185,.157)*band(side-.189-.48*(y-1.16),.039)
   const cleft=band(y-1.078,.19)*band(z,.046)
   const rise=scale*taper*(.016*belly-.008*groove-.016*cleft)
   p.setX(i,x+rise)
   const tint=1+scale*taper*(.052*belly-.122*groove-.242*cleft)
   c.setXYZ(i,c.getX(i)*tint,c.getY(i)*tint,c.getZ(i)*tint)
  }
  // From behind, the long hamstrings flank the root of the tail
  // and taper into the gaskins. Keep the dock and central channel
  // unchanged so the short root hairs stay seated through a jump.
  if(x<-.68&&y>.79&&y<1.625&&side>.057){
   const rear=edge((-.68-x)/.223)*edge((side-.057)/.092)*edge((.343-side)/.078)
   const blend=rear*edge((y-.79)/.222)*edge((1.625-y)/.144)
   const ridge=band(y-1.208,.224)*band(side-.184-.039*(y-1.14),.077)
   const split=band(y-1.169,.203)*band(side-.258-.064*(y-1.14),.037)
   const crown=band(y-1.461,.105)*band(side-.197,.108)
   const groove=band(y-1.346-.26*(side-.18),.04)*band(side-.196,.099)
   const dx=scale*blend*(.019*ridge-.005*split+.014*crown-.005*groove)
   p.setX(i,x-dx)
   const tone=1+scale*blend*(.061*ridge-.141*split+.062*crown-.136*groove)
   c.setXYZ(i,c.getX(i)*tone,c.getY(i)*tone,c.getZ(i)*tone)
  }
  if(y<.69||y>1.96||x>1.14||Math.abs(x)<.36||side<.058)continue
  let d=0
  if(x>0){
   // Caudal edge of scapula, triceps and the groove above the chest.
   const u=x-.53+.49*(y-1.29)
   d+=band(y-1.3,.206)*(.013*band(u,.092)-.007*band(u-.12,.039))
   d+=band(y-1.126,.142)*(.011*band(x-.49-.27*(y-1.1),.096)-.006*band(x-.606-.36*(y-1.1),.033))
   const v=y-1.57-.78*(x-.83)
   d+=band(x-.815,.206)*(.009*band(v-.073,.096)-.006*band(v+.033,.028))
   // The brachiocephalicus passes forward from the point of the
   // shoulder. The jugular groove follows the lower border as the
   // neck narrows toward the throat. Fade out before the mandible.
   const collar=y-1.421-1.137*(x-.731)+.72*(x-.821)**2
   const reach=band(x-.814,.178)*edge((x-.54)/.154)*edge((1.044-x)/.114)
   d+=reach*(.008*band(collar-.058,.055)-.008*band(collar+.018,.038))
   // Fan the deltoid into the outer arm and hollow the interval
   // against the longer head of the triceps behind it.
   const arm=x-.5-.47*(y-1.114)
   const cap=band(y-1.218,.127)*edge((side-.127)/.12)
   d+=cap*(.008*band(arm-.045,.068)-.009*band(arm+.054,.042))
   // Keep shallow sliver triangles along the axillary crease flat.
   d*=1-band(x-.655,.083)*band(y-1.417,.065)
   d*=edge((x-.36)/.099)*edge((1.14-x)/.142)*edge((1.96-y)/.12)
  }else{
   // Let the outside of the thigh taper before it folds under the
   // buttock. Carry a little of that volume onto the upper gaskin.
   // Keep the medial seam and the point of the hock clear.
   if(x<-.49&&y>.7&&y<1.32&&side>.18){
    const outer=edge((side-.18)/.108)*edge((-.49-x)/.137)*edge((y-.7)/.122)*edge((1.32-y)/.13)
    const thigh=band(x+.876,.172)*band(y-1.038,.176)
    const gaskin=band(x+.693,.118)*band(y-.843,.107)
    p.setZ(i,p.getZ(i)+Math.sign(z)*(compact?.46:1)*outer*(.014*gaskin-.027*thigh))
   }
   // Semitendinosus behind the stifle and the gluteal shelf above it.
   const u=x+.809+.094*Math.sin((y-1.02)*7)
   d+=band(y-1.154,.242)*(.014*band(u-.106,.127)-.009*band(u,.043)+.008*band(u+.093,.085))
   d+=band(x+.66,.189)*(.012*band(y-1.432,.114)-.007*band(y-1.317-.25*(x+.69),.046))
   // The wider triangles between the hamstring and the gaskin
   // fold very close together in a deep jump. Preserve the inner
   // seam of the original compact sculpt below the muscle belly.
   if(compact)d*=1-edge((.232-side)/.082)*edge((1.064-y)/.137)*edge((-.55-x)/.159)
   d*=1-band(x+.838,.11)*band(y-1.057,.084)
   d*=edge((-x-.36)/.175)*edge((1.61-y)/.146)
  }
  d*=scale*edge((y-.69)/.234)*edge((side-.058)/.116)
  p.setZ(i,p.getZ(i)+Math.sign(z)*d)
  const tint=1+Math.min(0,11*d)
  c.setXYZ(i,c.getX(i)*tint,c.getY(i)*tint,c.getZ(i)*tint)
 }
 g.computeVertexNormals()
 thigh(g)
 g.computeBoundingBox();g.computeBoundingSphere()
 return g
}

// The outer sheet of muscle runs over the junction of thigh and
// gaskin. Carry its normals across the deep crease, fading out before
// the inner seam and the contour. Preserve the heel cord and hock.
function thigh(g:T.BufferGeometry){
 const {position:p,normal:n,_hide:hide}=g.attributes
 const edge=(t:number)=>{const u=clip(t);return u*u*(3-2*u)}
 const a=V(),b=V()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<-.955||x>-.4||y<.71||y>1.22||Math.abs(z)<.164)continue
  const patch=edge((x+.955)/.164)*edge((-.4-x)/.121)*edge((y-.71)/.153)*edge((1.22-y)/.198)
   *edge((Math.abs(z)-.164)/.105)
  const ridge=x+.75-.52*(y-.944)
  const w=patch*Math.exp(-((ridge/.244)**2))
  a.fromBufferAttribute(n,i)
  b.set(2.64*ridge,-.38+1.16*(y-.91),Math.sign(z)).normalize()
  const amount=w*edge((a.dot(b)+.07)/.55)
  if(!amount)continue
  a.lerp(b,.68*amount).normalize()
  n.setXYZ(i,a.x,a.y,a.z)
  hide.setX(i,hide.getX(i)+.63*amount*(1-hide.getX(i)))
 }
}

// A sparse outer coat breaks up the silhouette at grazing angles. Sample
// real follicles without replacement and carry all four joint influences
// through to the tip so the tufts bend with the underlying skin.
export function guard(horse:T.SkinnedMesh,color:T.Color,motion:T.Vector3){
 const {position:p,normal:n,color:c,skinIndex:j,skinWeight:w,_groom:comb,_hide:hide}=horse.geometry.attributes
 const count=8333,rng=rand(9843),roots=new Uint32Array(count)
 const pos=new Float32Array(count*9),norm=pos.slice(),rgb=pos.slice()
 const joints=new Uint16Array(count*12),weights=new Float32Array(count*12)
 let seen=0
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  if(y<.24||x>1.18||hide.getW(i)>.32||(x>-.34&&x<.315&&y>1.21))continue
  const slot=seen<count?seen:Math.floor((seen+1)*rng())
  if(slot<count)roots[slot]=i
  seen++
 }
 if(seen<count)throw Error('Insufficient coat surface')
 const a=V(),b=V(),stroke=V(),across=V(),joint=new T.Vector4(),weight=joint.clone()
 for(let k=0;k<count;k++){
  const i=roots[k]
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(n,i).normalize()
  stroke.fromBufferAttribute(comb,i).multiplyScalar(2).subScalar(1).projectOnPlane(b).normalize()
  across.crossVectors(stroke,b).multiplyScalar(.00041+.00056*rng())
  const length=(.005+.006*rng())*(.53+.67*comb.getW(i))
  a.toArray(pos,k*9)
  a.clone().add(across).toArray(pos,k*9+3)
  a.addScaledVector(across,.5).addScaledVector(stroke,length).addScaledVector(b,.0011+.0021*rng()).toArray(pos,k*9+6)
  joint.set(j.getX(i),j.getY(i),j.getZ(i),j.getW(i));weight.set(w.getX(i),w.getY(i),w.getZ(i),w.getW(i))
  const tint=(.81+.36*rng())*(.42+.58*hide.getX(i))
  for(let m=0;m<3;m++){
   const v=k*3+m,q=tint*(m===2?1.21:1)
   joint.toArray(joints,v*4);weight.toArray(weights,v*4);b.toArray(norm,v*3)
   rgb[v*3]=q*c.getX(i);rgb[v*3+1]=q*c.getY(i);rgb[v*3+2]=q*c.getZ(i)
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,data] of Object.entries({position:pos,normal:norm,color:rgb,skinWeight:weights,skinIndex:joints}))
  g.setAttribute(name,new T.BufferAttribute(data,name.startsWith('skin')?4:3))
 // Filaments share the skin normal even on the reverse of a triangle.
 // Keep the depth of the skin for the contact pass. A single translucent
 // draw lets the coat highlights show between fine strands.
 const mat=new T.MeshLambertMaterial({color,vertexColors:true,side:T.DoubleSide,
  transparent:true,depthWrite:false,opacity:.48,forceSinglePass:true})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal*=faceDirection;
   float grazing=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
   diffuseColor.a*=.29+1.34*grazing*grazing;
  `)
  shader.uniforms.hideMotion={value:motion}
  shader.vertexShader='uniform vec3 hideMotion;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+ribExpansion)
 }
 const hair=new T.SkinnedMesh(g,mat)
 hair.bind(horse.skeleton,horse.bindMatrix.clone());hair.name='Guard hairs'
 hair.position.copy(horse.position);hair.quaternion.copy(horse.quaternion);hair.scale.copy(horse.scale)
 hair.frustumCulled=false;hair.receiveShadow=true
 horse.parent!.add(hair)
 return {hair,roots}
}
