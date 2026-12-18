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
   // Pull the meeting line back between the two moving rolls. The
   // corners stay anchored as the centre opens on the landing breath.
   const inset=bell(line,.0017)*bell(z,.014)
   const dx=focus?.72*cheek+.63*brow-.78*lips:-.94*jaw+.32*lips-1.32*inset
   const dy=focus?1.26*cheek-1.51*brow-.72*corner-.87*lips*Math.tanh(line/.004):
    -2.12*jaw+2.19*lips*Math.tanh(line/.00185)-.52*lips-.59*corner
   const dz=focus?.96*corner+.42*cheek-.78*brow:-.46*corner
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

// In the WebGL renderer the glint is the reflection of an opening above
// the stadium. Use the view ray in head space, independent of the iris
// pigment, and mask the reflection at the lid margins.
export function cornea(){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,transparent:true,depthWrite:false})
 material.onBeforeCompile=shader=>{
  const common='varying vec4 eyeIris; varying vec3 eyeRay; varying vec2 eyeUV; varying float eyeWet;\n'
  shader.vertexShader='attribute vec4 stroma; attribute float wetness;\n'+common+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   eyeRay=(-mvPosition.xyz)*mat3(modelViewMatrix);
   eyeUV=uv;
   eyeWet=wetness;eyeIris=stroma;
  `)
  shader.fragmentShader=common+shader.fragmentShader.replace('#include <color_fragment>',`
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
   float d=length(halfRay-sphere);
   float blur=max(.021,.47*fwidth(d));
   float gloss=(1.-smoothstep(.065-blur,.065+blur,d))*min(1.,.066/blur);
   float sky=max(0.,reflect(-view,sphere).y);
   float wet=smoothstep(-.11,.24,view.x)*eyeWet;
   float windowEdge=length(eyeUV-vec2(.109,.109*view.z-.108));
   float sideGlint=(1.-smoothstep(.045,.147+blur*.3,windowEdge))*smoothstep(.44,.94,abs(view.z));
   outgoingLight+=vec3(.89,.95,1.)*(.74*gloss+.32*sideGlint+.117*sky*sky)*wet;
   #include <opaque_fragment>
  `)
 }
 return material
}
