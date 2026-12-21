// A single screen-space pass. Nearby geometry absorbs some of the sky
// light. Sample in camera-space metres so a camera cut does not change
// the size of the contact shadows. No previous frame or random seed.
import {glowPass,extract} from './gl-glow'
import {spread} from './halation'
import * as T from 'three'
import {airSteps,airScale,type Airlight} from './airlight'
import {azimuth,distances,slices} from './indirect'
export function edgePass(renderer:T.WebGLRenderer,contacts=false,compact=true,panOnly=false){
 // The light tracking pass reuses the compact edge filter on software
 // GL. Hardware keeps multisampling. Neither needs the contact spiral.
 const z=contacts||panOnly?new T.DepthTexture(1,1,T.UnsignedIntType):null
 // Save overbright glints for the final pass. Some WebGL 2 drivers
 // expose half-float colour buffers without a matching MSAA mode.
 // Keep the original eight-bit path if either attachment is unsupported.
 const gl=renderer.getContext() as WebGL2RenderingContext
 const samples=compact?0:Math.min(4,renderer.capabilities.maxSamples)
 const hdr=!!(contacts&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))&&
  (!samples||gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)?.includes(samples)))
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:z,samples,
  type:hdr?T.HalfFloatType:T.UnsignedByteType,colorSpace:hdr?T.LinearSRGBColorSpace:T.SRGBColorSpace,
  minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const glow=hdr?glowPass(geo,target.texture):null
 const scene=new T.Scene(),cam=new T.Camera()
 const shader=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,defines:{TRACK:Number(contacts||panOnly),RADIANCE:Number(hdr),CONTACTS:Number(contacts),COMPACT:Number(compact)},
  uniforms:{
   glow:{value:glow?.texture??null},
   airWorld:{value:new T.Matrix4()},airStep:{value:airScale},extinction:{value:0},
   towers:{value:new T.Vector3()},airField:{value:null as T.Data3DTexture|null},airSource:{value:new T.Vector3()},
   airDirect:{value:new T.Vector3()},airDiffuse:{value:new T.Vector3()},pan:{value:new T.Vector2()},focus:{value:0},src:{value:target.texture},pixel:{value:new T.Vector2()},depthMap:{value:z},projection:{value:new T.Matrix4()}},
  vertexShader:'void main(){gl_Position=vec4(position,1.);}',
  fragmentShader:`
   uniform sampler2D src;
   #if RADIANCE
   uniform sampler2D glow;
   vec3 veil;
   ${extract}
   #endif
   uniform vec2 pixel;
   float luma(vec3 v){ return dot(v,vec3(.22,.69,.09)); }
   #if TRACK
   uniform vec2 pan;
   uniform float focus;
   uniform sampler2D depthMap;
   uniform mat4 projection;
   vec3 positionAt(vec2 uv){
    float z=projection[3][2]/(texture2D(depthMap,uv).x*2.-1.+projection[2][2]);
    return vec3((uv*2.-1.+projection[2].xy)*z/vec2(projection[0][0],projection[1][1]),-z);
   }
   #endif
   #if CONTACTS
   uniform mat4 airWorld;
   uniform highp sampler3D airField;
   uniform vec3 airSource,airDirect,airDiffuse,airStep,towers;
   uniform float extinction;
   vec3 atmosphere(vec2 uv,vec3 c){
    if(extinction<=0.)return c;
    vec3 path=mat3(airWorld)*positionAt(uv);
    float span=length(path);
    vec3 ray=path/max(span,.0001);
    float stride=min(span,144.)/${airSteps}.;
    vec3 start=airWorld[3].xyz*airStep+vec3(.5,0.,.5);
    vec3 stepUV=ray*stride*airStep;
    // A fixed sub-pixel pattern keeps the view repeatable on seek.
    float jitter=fract(dot(mod(gl_FragCoord.xy,4.),vec2(.25,.5625)));
    if(towers.y>0.){
     // Integrate the four beams together. Evaluate the phase function at
     // the irradiance-weighted distance along the ray for each light.
     vec4 energy=vec4(0.),moment=vec4(0.);
     for(int i=0;i<${airSteps};i++){
      float t=float(i)+jitter;
      vec4 e=textureLod(airField,start+stepUV*t,0.);
      energy+=e*e;
      moment+=e*e*t;
     }
     vec3 offset=airSource-airWorld[3].xyz;
     vec4 x=offset.x+towers.x*vec4(-1.,-1.,1.,1.);
     vec4 z=offset.z+towers.z*vec4(-1.,1.,-1.,1.);
     float y=offset.y+towers.y;
     vec4 t=moment*(stride/max(energy,vec4(.00001)));
     x-=ray.x*t;
     z-=ray.z*t;
     vec4 v=y-ray.y*t;
     vec4 a=(x*ray.x+v*ray.y+z*ray.z)*inversesqrt(x*x+v*v+z*z+4.);
     vec4 phase=.55+.288*pow(1.36-1.2*a,vec4(-1.5));
     vec4 light=energy*phase/${airSteps}.;
     vec3 total=vec3(1.,.84,.62)*(light.x+light.y)+vec3(.70,.88,1.)*(light.z+light.w);
     float opacity=1.-exp(-extinction*stride*${airSteps}.);
     return mix(c,airDiffuse+airDirect*total,opacity);
    }
    vec2 density=vec2(0.);
    for(int i=0;i<${airSteps};i++)
     density+=textureLod(airField,start+stepUV*(float(i)+jitter),0.).rg;
    float cosTheta=clamp(dot(ray,airSource),-1.,1.);
    float phase=.56+.2176*pow(1.36-1.2*cosTheta,-1.5);
    float opacity=1.-exp(-extinction*stride*density.y);
    vec3 scatter=airDiffuse+airDirect*phase*(density.x/max(density.y,.0001));
    return mix(c,scatter,opacity);
   }
   vec3 tangentAt(vec3 p,vec2 uv,vec2 stepUV){
    vec3 a=positionAt(uv+stepUV)-p;
    vec3 b=p-positionAt(uv-stepUV);
    return abs(a.z)<abs(b.z)?a:b;
   }
   vec3 contact(vec2 uv){
    // At the outside pixel the clamped neighbour would fake a tangent.
    if(any(lessThan(uv,pixel))||any(greaterThan(uv,1.-pixel)))return vec3(1.);
    vec3 p=positionAt(uv);
    if(p.z < -46.)return vec3(1.);
    vec3 dx=tangentAt(p,uv,vec2(pixel.x,0.));
    vec3 dy=tangentAt(p,uv,vec2(0.,pixel.y));
    vec3 normal=normalize(cross(dx,dy));
    float radius=clamp(-.09*projection[1][1]/(pixel.y*p.z),3.,42.);
    vec2 dir=vec2(.9578263,.2873479);
    float total=0.;
    for(int i=0;i<20;i++){
     // Sample a spiral in opposing pairs, rounding to texel centres
     // before unprojection so a sloped sand surface stays flat.
     float ring=floor(float(i)*.5)*.1+.065;
     vec2 offset=floor(dir*max(1.,radius*ring*ring)+.5);
     vec2 at=uv+offset*pixel;
     if(all(greaterThan(at,vec2(0.)))&&all(lessThan(at,vec2(1.)))){
      vec3 ray=positionAt(at)-p;
      float squared=dot(ray,ray);
      float rise=dot(normal,ray)-max(.0014,-p.z*.00031);
      float horizon=max(0.,rise*inversesqrt(squared+1.e-7)-.075);
      total+=horizon*(1.-smoothstep(.006,.084,squared));
     }
     dir=(i%2==0)?-dir:mat2(.7373689,-.6754903,.6754903,.7373689)*dir;
    }
    float shade=min(.59,total*.145)*smoothstep(0.,.78,total);
    vec3 visibility=vec3(1.-shade*(1.-smoothstep(21.,46.,-p.z)));
    if(p.z < -32.)return visibility;
    // Integrate the visible horizon along each projected ray. Only the
    // newly covered part contributes at each depth, so one near rail
    // cannot repeatedly light or shadow the same patch of ground.
    float density=min(112.,-.5*projection[1][1]/(pixel.y*p.z));
    vec3 flux=vec3(0.);
    const float metres[${distances.length}]=float[](${distances.join(',')});
    // Interleave neighbouring rays on a fixed 4x4 pixel lattice.
    // No frame-dependent jitter, including when replaying a still.
    vec2 cell=mod(floor(gl_FragCoord.xy),4.);
    float phase=fract(dot(cell,vec2(.4375,.1875)));
    for(int i=0;i<${slices};i++){
     float phi=${azimuth}+(float(i)+phase)*${2*Math.PI/slices};
     vec2 axis=vec2(cos(phi),sin(phi));
     float horizon=0.;
     for(int j=0;j<${distances.length};j++){
      vec2 at=uv+floor(axis*density*metres[j]*(.79+.42*fract(phase*7.+float(i)*.375))+.5)*pixel;
      if(any(lessThan(at,pixel*.5))||any(greaterThan(at,1.-pixel*.5)))break;
      vec3 path=positionAt(at)-p;
      float d2=dot(path,path);
      float tilt=(dot(normal,path)-max(.003,-p.z*.00065))*inversesqrt(d2+1.e-7);
      float bound=max(0.,tilt-.095)*(1.-smoothstep(.18,2.56,d2));
      float weight=max(0.,bound-horizon);
      horizon=max(horizon,bound);
      if(weight>0.){
       vec3 incident=clamp(texture2D(src,at).rgb,0.,1.35);
       flux+=weight*(incident*.68-vec3(.58));
      }
     }
    }
    return visibility*(1.+flux*((1.-smoothstep(16.,32.,-p.z))/${slices}.));
   }
   #endif
   // Compress each tap separately. Otherwise a single metal highlight
   // can turn a neighbouring dark rein white during reconstruction.
   vec3 sampleLight(vec2 uv){
    vec3 c=texture2D(src,uv).rgb;
    #if RADIANCE
    c=clamp(c,0.,65504.);
    c+=(veil-excess(c))*${spread};
    // Keep the slope continuous at the knee. Preserve channel ratios
    // until the brightest reflections approach the display white.
    float peak=max(c.r,max(c.g,c.b));
    const float knee=.59;
    if(peak>knee){
     float range=1.-knee;
     float x=(peak-knee)/range;
     float outPeak=knee+range*x*inversesqrt(1.+x*x);
     c*=outPeak/peak;
     c=mix(c,vec3(outPeak),1.-1./(1.+.20*(peak-outPeak)));
    }
    #endif
    return c;
   }
   #if TRACK
   // Integrate the horizontal motion of the far side of the ring.
   // Outside the field in focus the apparent angular velocity falls
   // with inverse distance. Reject foreground silhouettes at every tap.
   vec3 panningLens(vec2 uv,vec3 centre){
    float depth=-positionAt(uv).z;
    if(depth<=pan.x)return centre;
    float radius=min(5.,.25*projection[0][0]*pan.y/pixel.x*(1./pan.x-1./depth));
    if(radius<.56)return centre;
    vec3 sum=centre;
    float weight=1.;
    for(int i=1;i<=5;i++){
     float r=float(i);
     float k=clamp(radius+.5-r,0.,1.);
     if(k<=0.)break;
     vec2 stepUV=vec2(r*pixel.x,0.);
     for(int j=0;j<2;j++){
      vec2 at=uv+(j==0?stepUV:-stepUV);
      float z=-positionAt(at).z;
      float w=k*smoothstep(pan.x,pan.x+1.48,z);
      sum+=sampleLight(at)*w;
      weight+=w;
     }
    }
    return mix(centre,sum/weight,smoothstep(.56,1.44,radius));
   }
   #endif
   #if CONTACTS
   // In the dedicated rider study, keep the helmet, face, jacket and
   // hands in the focal region. Reject these depths when gathering light
   // on the far side of the silhouette. No temporal noise or history.
   vec3 riderLens(vec2 uv,vec3 centre){
    float nearLimit=focus+.32;
    float depth=-positionAt(uv).z;
    if(depth<=nearLimit)return centre;
    float blur=clamp(1.-nearLimit/depth,0.,1.);
    float radius=min(5.6,.00365*projection[1][1]/pixel.y)*blur;
    if(radius<.5)return centre;
    vec3 sum=centre;
    float weight=1.;
    // Fixed texels. Fade each ring continuously as the radius changes,
    // avoiding the jump of a whole pixel on the edge of a moving rail.
    vec2 dir=vec2(.92388,.38268);
    for(int i=0;i<36;i++){
     float k=(float(i)+.5)/36.;
     vec2 offset=floor(dir*5.6*k+.5);
     vec2 at=uv+offset*pixel;
     float z=-positionAt(at).z;
     float r2=dot(offset,offset);
     float w=(.24+k)*(1.-smoothstep(.02,1.22,r2/(radius*radius)))*smoothstep(nearLimit,nearLimit+.42,z);
     sum+=w*sampleLight(at);
     weight+=w;
     dir=mat2(-.7373689,.6754903,-.6754903,-.7373689)*dir;
    }
    return mix(centre,sum/weight,smoothstep(.5,1.65,radius));
   }
   #endif
   void main(){
    vec2 uv=gl_FragCoord.xy*pixel;
    #if RADIANCE
    veil=texture2D(glow,gl_FragCoord.xy/(4.*vec2(textureSize(glow,0)))).rgb;
    #endif
    vec3 c=sampleLight(uv);
    #if COMPACT
    vec3 u=sampleLight(uv+vec2(0.,pixel.y));
    vec3 d=sampleLight(uv-vec2(0.,pixel.y));
    vec3 l=sampleLight(uv-vec2(pixel.x,0.));
    vec3 r=sampleLight(uv+vec2(pixel.x,0.));
    // Cross an edge only where the two axes both carry contrast.
    // Protect horizontal rails, dark reins and isolated highlights.
    vec2 slope=abs(vec2(luma(l-r),luma(u-d)));
    vec3 average=(u+d+l+r)*.25;
    float corner=smoothstep(.013,.104,min(slope.x,slope.y));
    float glint=smoothstep(.055,.25,luma(c-average));
    float w=.61*max(corner,glint);
    c=mix(c,average,w);
    #endif
    #if CONTACTS
    c*=contact(uv);
    if(focus>0.)c=riderLens(uv,c);
    else if(pan.y>0.)c=panningLens(uv,c);
    c=atmosphere(uv,c);
    #elif TRACK
    if(pan.y>0.)c=panningLens(uv,c);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 const tri=new T.Mesh(geo,shader);tri.frustumCulled=false;scene.add(tri)
 const render=(world:T.Scene,eye:T.Camera,focus=0,pan?:T.Vector2)=>{
  shader.uniforms.pan.value.set(pan?.x??0,pan?.y??0)
  shader.uniforms.focus.value=focus
  const {width,height}=renderer.domElement
  target.setSize(width,height);shader.uniforms.pixel.value.set(1/width,1/height)
  shader.uniforms.projection.value.copy(eye.projectionMatrix)
  renderer.setRenderTarget(target)
  try{renderer.render(world,eye)}finally{renderer.setRenderTarget(null)}
  if(contacts){
   const air=world.userData.airlight as Airlight|undefined,u=shader.uniforms
   u.airWorld.value.copy(eye.matrixWorld)
   u.airField.value=air?.field??null
   u.extinction.value=air?.extinction??0
   if(air){
    if(air.towers)u.towers.value.copy(air.towers)
    else u.towers.value.setScalar(0)
    u.airSource.value.copy(air.towers?air.origin:air.sun)
    u.airDirect.value.copy(air.direct)
    u.airDiffuse.value.copy(air.diffuse)
   }
  }
  const reset=renderer.info.autoReset
  renderer.info.autoReset=false
  try{glow?.render(renderer,width,height);renderer.render(scene,cam)}finally{renderer.info.autoReset=reset}
 }
 render.dispose=()=>{glow?.dispose();target.dispose();shader.dispose();geo.dispose()}
 return render
}
