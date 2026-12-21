import * as T from 'three'
import {clip} from './mesh'
import {ramp} from './grip'

const bell=(x:number,w:number)=>Math.exp(-(x*x)/(w*w))

// Stretch the lip contour in the bind pose. Use the same transform
// for pigment, muscle attachments and both renderers during a breath.
export const wingOffset=[.0128,.01443,.01198] as const
export const mouthWidth=[1.047,1.173,.979] as const
export const cornerRise=[.00137,-.00056,.00036] as const
export const lipRise=(a:number,rider:number)=>cornerRise[rider]*ramp(a,.006,.022)

// Signed height above the meeting line of the resting lips, in metres.
// Keep the shading and the displacement on the same asymmetric curve.
export function lipSeam(y:number,z:number){
 const a=Math.abs(z)
 return y+.053+.00076*bell(a-.011,.006)-.00029*bell(a-.023,.005)+.00034*Math.sin(z*157)-.00041*bell(a,.0037)
}

// The two displacements share the original vertex order. Derive normals
// from the displaced surfaces once. Only the mix changes during a replay.
export function sculptExpression(g:T.BufferGeometry,which:number){
 const p=g.attributes.position as T.BufferAttribute
 g.morphTargetsRelative=true
 const positions:T.BufferAttribute[]=[],normals:T.BufferAttribute[]=[]
 for(const focus of [true,false]){
  const d=p.clone()
  d.name=focus?'Concentration':'Exhale'
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(z)
   if(x<.023||y>.034||y<-.099)continue
   const front=ramp(x,.023,.066)
   const lipZ=z/mouthWidth[which],width=Math.abs(lipZ)
   const line=lipSeam(y-lipRise(width,which),lipZ)
   const lips=bell(width,.021)*bell(line,.01)
   const cheek=bell(a-.042,.017)*bell(y+.025,.014)
   const corner=bell(width-.022,.007)*bell(line,.009)
   const brow=bell(a-.023,.018)*bell(y-.015,.007)
   // Leave the sockets and the edge against the chin strap seated.
   const jaw=ramp(-y,.042,.069)*(1-ramp(-y,.079,.099))*bell(z,.04)
   const mm=.001*front
   // Part the lips at the centre, keeping the corners together.
   // As the jaw drops, carry the pull from each corner up and out
   // through the lower cheek. Stop below the eye and before the strap.
   const inset=bell(line,.0017)*bell(lipZ,.014)
   const pull=focus?0:1-ramp(((width-.032)/.022)**2+((line-.47*(width-.022))/.018)**2,0,1)
   // Lift the wing with the upper cheek on effort. Open farther
   // outwards as the rider exhales. Keep the septum and lip seam
   // steady and let the existing morph normals follow the new roll.
   const flare=bell(a-wingOffset[which],.0061)*bell(y+.031,.0062)*ramp(a,.0028,.009)
   const dx=focus?.72*cheek+.63*brow-.78*lips:-.94*jaw+.32*lips-1.32*inset-.52*pull
   const dy=focus?1.26*cheek-1.51*brow-.72*corner-.87*lips*Math.tanh(line/.004):
    -2.12*jaw+2.19*lips*(1-ramp(width,.012,.023))*Math.tanh(line/.00185)-.52*lips-.59*corner-.91*pull
   const dz=focus?.96*corner+.42*cheek-.78*brow:-.46*corner-.36*pull
   d.setXYZ(i,x+mm*(dx-.14*flare),y+mm*(dy+(focus?.49:.23)*flare),
    z+mm*(dz+(focus?.4:.69)*flare)*Math.sign(z))
  }
  const shaped=new T.BufferGeometry().setIndex(g.index).setAttribute('position',d)
  shaped.computeVertexNormals()
  const n=shaped.attributes.normal as T.BufferAttribute
  for(let i=0;i<n.array.length;i++){
   d.array[i]-=p.array[i]
   n.array[i]-=g.attributes.normal.array[i]
  }
  positions.push(d);normals.push(n)
 }
 g.morphAttributes.position=positions
 g.morphAttributes.normal=normals
}

// Time to hoof contact is negative in flight. Use the same timeline on
// either side of contact so reverse seeks cannot leave a stale expression.
export function expressionAt(t:number,which:number,effort:number,contact:number,pace:number){
 const receive=ramp(contact,-.26,-.026)*(1-ramp(contact,.03,.21))
 const release=ramp(contact,.009,.18)*(1-ramp(contact,.24,.59))
 const work=clip(pace/7)
 const focus=clip(.16*work+.72*effort+.81*receive)
 const exhale=clip((.09+.13*work)*(.5+.5*Math.sin(2.38*t+.83*which))*(1-focus)+.94*release)
 return {focus,exhale}
}

// The iris coordinates are in globe radii. The steeper corneal cap
// turns with the eye, so its centre moves less than the pupil does.
export const globeRadius=.0119,corneaRadius=.0078,glintVariance=[.00092,.00236] as const

// The pupil sits behind the corneal apex, in the aqueous humour.
// Distances in the shaders are expressed in units of globe radius.
export const chamber=.00291/globeRadius,indexRatio=1/1.336

// Bake the folds of the iris once in linear colour. The collarette is
// scalloped where the fibres fan out, with a few deeper, cooler crypts.
// Sample in pupil space so the detail travels with the gaze and the
// mip levels average the fine strands in spectator shots.
function stromaMap(){
 const n=128,data=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const x=(i%n+.5)/n-.5,y=(Math.floor(i/n)+.5)/n-.5
  const r=Math.hypot(x,y)*1.12,a=Math.atan2(y,x)
  const sector=Math.sin(7*a+.86*Math.sin(3*a))
  const ridge=.313+.016*sector+.011*Math.sin(19*a)+.008*Math.sin(29*a)
  const arc=a+.024*sector+.021*Math.sin(9*a-15*r)
  const strand=Math.sin(46*arc+9*r)+.61*Math.sin(81*arc-14*r)
  const amber=bell(r-ridge,.037)
  const crypt=bell(r-ridge-.034,.061)*clip(-1.32*sector+.39*strand)
  const rim=bell(r-.484-.006*sector,.052)
  const value=(1.12+.13*sector+.15*strand-.34*crypt)*(1-.64*rim)
  data[i*4]=Math.round(127.5*Math.min(2,value+.47*amber))
  data[i*4+1]=Math.round(127.5*Math.min(2,value+.28*amber))
  data[i*4+2]=Math.round(127.5*Math.min(2,value+.056*amber+.088*crypt))
  data[i*4+3]=255
 }
 const map=new T.DataTexture(data,n,n)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export const irisDetail=stromaMap()

export function cornea(axis:T.Vector2){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,transparent:true,depthWrite:false})
 material.onBeforeCompile=shader=>{
  shader.uniforms.eyeAxis={value:axis}
  shader.uniforms.irisDetail={value:irisDetail}
  const common='varying vec4 eyeIris; varying vec3 eyeRay; varying vec2 eyeUV; varying float eyeSide; varying float eyeWet;\n'
  shader.vertexShader='attribute vec4 stroma; attribute float wetness;\n'+common+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   eyeRay=(-mvPosition.xyz)*mat3(modelViewMatrix);
   eyeUV=uv;
   eyeSide=position.z;
   eyeWet=wetness;eyeIris=stroma;
  `)
  shader.fragmentShader='uniform vec2 eyeAxis; uniform sampler2D irisDetail;\n'+common+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Recover the socket height so the shade stays under the lid
   // as the pupil moves up and down beneath it.
   // Refract the view into the chamber and intersect the iris plane.
   // The gap vanishes at the limbus. Its edge stays attached to the
   // sclera while the pupil moves under the corneal highlight.
   vec3 view=normalize(eyeRay);
   vec2 arc=eyeUV*${globeRadius/corneaRadius};
   float apex=sqrt(max(.021,1.-dot(arc,arc)));
   vec3 normalEye=normalize(vec3(apex-dot(arc,eyeAxis),arc+apex*eyeAxis));
   vec3 forwardEye=normalize(vec3(1.,eyeAxis));
   vec3 through=refract(-view,normalEye,${indexRatio});
   float gap=max(0.,${chamber}-${corneaRadius/globeRadius}*(1.-apex));
   float travelEye=min(.38,gap/max(.19,-dot(through,forwardEye)));
   vec2 lensUV=eyeUV+through.yz*travelEye;
   vec2 lensFibre=eyeSide<0.?lensUV:vec2(-lensUV.y,lensUV.x);
   float radiusEye=length(lensUV);
   float footprintEye=max(.023,.56*fwidth(radiusEye));
   float fillEye=1.19-.63*smoothstep(-.21,.24,eyeUV.x+eyeAxis.x);
   diffuseColor.rgb*=mix(1.,fillEye,eyeIris.a);
   vec3 irisEye=eyeIris.rgb*texture2D(irisDetail,lensFibre/1.12+.5).rgb*(2.*fillEye);
   irisEye=mix(irisEye,vec3(.0057,.0042,.0039),1.-smoothstep(.222-footprintEye,.222+footprintEye,radiusEye));
   diffuseColor.rgb=mix(diffuseColor.rgb,irisEye,eyeIris.a*(1.-smoothstep(.49-footprintEye,.54+footprintEye,radiusEye)));
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=.63-.12*eyeWet;
  `).replace('#include <opaque_fragment>',`
   vec3 sphere=normalize(vec3(sqrt(max(.03,1.-dot(eyeUV,eyeUV))),eyeUV));
   vec3 opening=normalize(vec3(.92,.32,-.42));
   vec3 halfRay=normalize(view+opening);
   // The bright core of the reflected opening sits off-centre in
   // the broader skylight. Preserve its energy below pixel size.
   vec2 deltaEye=eyeUV*${globeRadius/corneaRadius}+eyeAxis-halfRay.yz;
   deltaEye.x+=.21*deltaEye.y;
   vec2 dxEye=dFdx(deltaEye),dyEye=dFdy(deltaEye);
   vec2 sourceEye=vec2(${glintVariance});
   vec2 varianceEye=sourceEye+(dxEye*dxEye+dyEye*dyEye)/12.;
   vec2 ratioEye=sourceEye/varianceEye;
   float gloss=exp(-.5*dot(deltaEye,deltaEye/varianceEye))*sqrt(ratioEye.x*ratioEye.y);
   vec2 hazeEye=(deltaEye-vec2(-.018,.074))*vec2(9.,4.7);
   gloss=(1.86*gloss+.042*exp(-dot(hazeEye,hazeEye)))*(1.-smoothstep(.43,.54,radiusEye));
   float sky=max(0.,reflect(-view,sphere).y);
   float wet=smoothstep(-.11,.24,view.x)*eyeWet;
   outgoingLight+=vec3(.84,.93,1.)*(gloss+.044*sky*sky)*wet;
   #include <opaque_fragment>
  `)
 }
 return material
}
