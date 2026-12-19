import * as T from 'three'
import {clip} from './mesh'
import {ramp} from './grip'

const bell=(x:number,w:number)=>Math.exp(-(x*x)/(w*w))

// Signed height above the meeting line of the resting lips, in metres.
// Keep the shading and the displacement on the same asymmetric curve.
export function lipSeam(y:number,z:number){
 const a=Math.abs(z)
 return y+.053+.00076*bell(a-.011,.006)-.00029*bell(a-.023,.005)+.00034*Math.sin(z*157)-.00041*bell(a,.0037)
}

// The two displacements share the original vertex order. Derive normals
// from the displaced surfaces once. Only the mix changes during a replay.
export function sculptExpression(g:T.BufferGeometry){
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
   const line=lipSeam(y,z)
   const lips=bell(a,.021)*bell(line,.01)
   const cheek=bell(a-.042,.017)*bell(y+.025,.014)
   const corner=bell(a-.022,.007)*bell(line,.009)
   const brow=bell(a-.023,.018)*bell(y-.015,.007)
   // Leave the sockets and the edge against the chin strap seated.
   const jaw=ramp(-y,.042,.069)*(1-ramp(-y,.079,.099))*bell(z,.04)
   const mm=.001*front
   // Part the lips at the centre, keeping the corners together.
   // As the jaw drops, carry the pull from each corner up and out
   // through the lower cheek. Stop below the eye and before the strap.
   const inset=bell(line,.0017)*bell(z,.014)
   const pull=focus?0:1-ramp(((a-.032)/.022)**2+((line-.47*(a-.022))/.018)**2,0,1)
   const dx=focus?.72*cheek+.63*brow-.78*lips:-.94*jaw+.32*lips-1.32*inset-.52*pull
   const dy=focus?1.26*cheek-1.51*brow-.72*corner-.87*lips*Math.tanh(line/.004):
    -2.12*jaw+2.19*lips*(1-ramp(a,.012,.023))*Math.tanh(line/.00185)-.52*lips-.59*corner-.91*pull
   const dz=focus?.96*corner+.42*cheek-.78*brow:-.46*corner-.36*pull
   d.setXYZ(i,x+mm*dx,y+mm*dy,z+mm*dz*Math.sign(z))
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
export const globeRadius=.0119,corneaRadius=.0078,glintVariance=.0045
export function cornea(axis:T.Vector2){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,transparent:true,depthWrite:false})
 material.onBeforeCompile=shader=>{
  shader.uniforms.eyeAxis={value:axis}
  const common='varying vec4 eyeIris; varying vec3 eyeRay; varying vec2 eyeUV; varying float eyeWet;\n'
  shader.vertexShader='attribute vec4 stroma; attribute float wetness;\n'+common+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   eyeRay=(-mvPosition.xyz)*mat3(modelViewMatrix);
   eyeUV=uv;
   eyeWet=wetness;eyeIris=stroma;
  `)
  shader.fragmentShader='uniform vec2 eyeAxis;\n'+common+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Evaluate the pupil on the same surface as the catchlight. Reduce
   // radial detail before it becomes smaller than a display pixel.
   float radiusEye=length(eyeUV);
   float footprintEye=max(.023,.56*fwidth(radiusEye));
   float thetaEye=atan(eyeUV.x,eyeUV.y+.000001);
   float fibresEye=.086*sin(31.*thetaEye+radiusEye*8.)+.069*sin(17.*thetaEye-11.*radiusEye);
   float bandEye=1.-.51*exp(-pow(abs(radiusEye-.48)*16.,2.))+.22*exp(-pow(abs(radiusEye-.32)*14.,2.));
   vec3 irisEye=eyeIris.rgb*(bandEye+fibresEye*(1.-smoothstep(.024,.093,footprintEye)));
   irisEye=mix(irisEye,vec3(.0057,.0042,.0039),1.-smoothstep(.245-footprintEye,.245+footprintEye,radiusEye));
   diffuseColor.rgb=mix(diffuseColor.rgb,irisEye,eyeIris.a*(1.-smoothstep(.49-footprintEye,.54+footprintEye,radiusEye)));
  `).replace('#include <opaque_fragment>',`
   vec3 view=normalize(eyeRay);
   vec3 sphere=normalize(vec3(sqrt(max(.03,1.-dot(eyeUV,eyeUV))),eyeUV));
   vec3 opening=normalize(vec3(.92,.205,-.31));
   vec3 halfRay=normalize(view+opening);
   // One reflected opening. Filter the spot in both axes before it
   // drops below a pixel, reducing its peak as the footprint grows.
   vec2 deltaEye=eyeUV*${globeRadius/corneaRadius}+eyeAxis-halfRay.yz;
   vec2 dxEye=dFdx(deltaEye),dyEye=dFdy(deltaEye);
   vec2 varianceEye=${glintVariance}+(dxEye*dxEye+dyEye*dyEye)/12.;
   float gloss=exp(-.5*dot(deltaEye,deltaEye/varianceEye))*${glintVariance}/sqrt(varianceEye.x*varianceEye.y);
   gloss*=1.-smoothstep(.43,.54,radiusEye);
   float sky=max(0.,reflect(-view,sphere).y);
   float wet=smoothstep(-.11,.24,view.x)*eyeWet;
   outgoingLight+=vec3(.89,.95,1.)*(.82*gloss+.117*sky*sky)*wet;
   #include <opaque_fragment>
  `)
 }
 return material
}
