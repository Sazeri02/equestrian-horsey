import {dapples} from './dapple'
import * as T from 'three'
import {rand,clip} from './mesh'
import {brushQuarters,quarterLay} from './polish'

// An envelope reconstructed from the official clock, stride phase and pace.
// Canter and gallop use one respiratory cycle per stride. Quieter gaits
// blend into the resting oscillator, which drifts a little between breaths.
export function breathing(seconds:number,phase:number,speed:number){
 const weight=clip((speed-3.1)/1.5)
 const quiet=Math.sin(2*Math.PI*seconds/3.47+.106*Math.sin(.91*seconds))
 return quiet*(1-weight)+weight*Math.sin(2*Math.PI*(phase-.18))
}

// Make one neutral mipmapped noise tile. The fragment shader integrates short strokes
// in the direction of the hair in undeformed metres, before skinning.
function grain(){
 const data=new Uint8Array(256*256),rng=rand(7706)
 for(let i=0;i<data.length;i++)data[i]=Math.floor(256*rng())
 const t=new T.DataTexture(data,256,256,T.RedFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
export const ribExpansion=`
   vec2 ribs=(position.xy-vec2(-.05,1.16))/vec2(.53,.38);
   float expansion=exp(-dot(ribs,ribs))*hideMotion.x;
   transformed.z+=position.z*.019*expansion;
   transformed.y-=.003*expansion;
`
export const pigment=grain()
export function coat(which:number,low:boolean){
 const m=low?new T.MeshStandardMaterial({vertexColors:true,roughness:.539}):new T.MeshPhysicalMaterial({vertexColors:true,roughness:.493,ior:1.55,sheen:.36,sheenColor:0xa57a5e,sheenRoughness:.67})
 const state=new T.Vector3()
 m.color.setRGB(.59,.56,.54)
 if(which===1)m.color.setRGB(.081,.305,.705)
 if(which===2)m.color.setRGB(1.79,1.22,.72)
 if(which>=3)m.color.setRGB(1,1,1)
 // Selene's winter grey has a softer highlight than the clipped bays.
 if(which===3){
  m.roughness+=.068
  if(m instanceof T.MeshPhysicalMaterial){
   m.ior=1.46
   m.sheen=.25
   m.sheenColor.setHex(0xb5aa93)
  }
 }
 // The WebGPU path installs its node material in scene preparation.
 // The following shader hooks are specific to WebGL 2.
 m.onBeforeCompile=shader=>{
  if(which===3){
   shader.uniforms.roanVolume={value:dapples()}
   shader.fragmentShader='uniform highp sampler3D roanVolume;\n'+shader.fragmentShader
  }
  shader.uniforms.hideNoise={value:pigment}
  shader.uniforms.hideMount={value:which}
  shader.uniforms.hideMotion={value:state}
  const shared='varying float sleek; varying vec3 hideP, brushed; varying vec4 hideData, hideComb;\nuniform vec3 hideMotion;\n'
  shader.vertexShader=shared+'attribute float polish; attribute vec4 _groom, _hide;\n'+shader.vertexShader.replace('#include <skinnormal_vertex>',`
   #include <skinnormal_vertex>
   hideComb=vec4(_groom.xyz*2.-1.,_groom.w);
   hideData=_hide;
   vec3 stroke=hideComb.xyz;
   #ifdef USE_SKINNING
    stroke=mat3(skinMatrix)*stroke;
   #endif
   brushed=mat3(modelViewMatrix)*stroke;
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   sleek=polish;
   hideP=position;
   ${ribExpansion}
  `)
  shader.fragmentShader=shared+'uniform float hideMount; uniform sampler2D hideNoise;\n'+shader.fragmentShader
  // The groom lives in bind space and the horse has no texture atlas.
  // Supply the physical shader's tangent frame from the skinned groom.
  // Enable anisotropy only for the lighting chunks, leaving the UV-based
  // tangent reconstruction out of the vertex and normal passes.
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <envmap_physical_pars_fragment>',`
    #define USE_ANISOTROPY
    #include <envmap_physical_pars_fragment>
   `)
   .replace('#include <normal_fragment_begin>',`
    #undef USE_ANISOTROPY
    #include <normal_fragment_begin>
   `)
   .replace('#include <lights_physical_fragment>',`
    #define USE_ANISOTROPY
    vec3 lateral=cross(normal,along);
    float valid=smoothstep(.00001,.01,dot(lateral,lateral));
    if(valid<.001)lateral=cross(normal,abs(normal.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.));
    lateral=normalize(lateral);
    mat3 tbn=mat3(cross(lateral,normal),lateral,normal);
    float alignment=valid*(1.-skin)*(.34+.28*hideComb.w);
    vec2 anisotropyVector=vec2(alignment,0.);
    #include <lights_physical_fragment>
    #ifdef USE_SHEEN
     material.sheenColor*=1.+.57*sheenBand;
    #endif
   `)
  // A broad second reflection from tilted hair scales. Reuse the
  // shadowed incident light so roof, rail and self-shadowing apply
  // to the warm return. Keep the usual surface reflection as well.
  if(!low)shader.fragmentShader=shader.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',`
    #include <lights_physical_pars_fragment>
    vec3 hairReturn(vec3 L,vec3 V,vec3 N,vec3 T,vec3 dye,float weight){
     vec3 H=L+V;
     H*=inversesqrt(max(dot(H,H),1.e-7));
     float axis=dot(H,T)-.115;
     float across=dot(H,cross(N,T));
     float falloff=exp2(-29.*axis*axis-10.*across*across);
     return sqrt(max(dye,vec3(0.)))*weight*falloff*max(0.,dot(N,L));
    }
   `)
   .replace('#include <lights_fragment_begin>',`
    #undef RE_Direct
    #define RE_Direct(L,P,N,V,C,M,R) RE_Direct_Physical(L,P,N,V,C,M,R); R.directSpecular+=L.color*hairReturn(L.direction,V,N,along,M.diffuseColor,returnWeight)
    float returnWeight=polishGain*(1.-skin)*hideData.x*(.076+.168*sheenBand+.056*bloom);
    #include <lights_fragment_begin>
    #undef RE_Direct
   `)
  // Integrate a short tapered line in rest space. The second projection
  // keeps strands visible over the top of the crest and down the face.
  const fine=low?'0.0':`(
    texture2D(hideNoise,p0-2.4*ds).r*.08+
    texture2D(hideNoise,p0-1.6*ds).r*.13+
    texture2D(hideNoise,p0-.8*ds).r*.17+
    texture2D(hideNoise,p0).r*.21+
    texture2D(hideNoise,p0+.8*ds).r*.18+
    texture2D(hideNoise,p0+1.6*ds).r*.14+
    texture2D(hideNoise,p0+2.4*ds).r*.09-.5)`
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 h=hideP;
   float muzzle=smoothstep(1.355,1.49,h.x)*smoothstep(.0,.15,1.73-h.y);
   float neck=smoothstep(.4,1.,h.x)*smoothstep(1.26,1.8,h.y);
   float skin=hideData.w;
   float shoulder=exp(-dot((h.xy-vec2(.53,1.33))*3.85,(h.xy-vec2(.53,1.33))*3.85));
   float bowl=exp(-36.*dot(h.xy-vec2(-.57,1.19),h.xy-vec2(-.57,1.19)));
   vec3 comb=hideComb.xyz;
   vec2 p0=(h.xy+vec2(.68,-.58)*h.z)*2.28;
   vec2 ds=(comb.xy+vec2(.68,-.58)*comb.z)*(.0054*hideComb.w);
   vec2 p1=(h.yz+vec2(.28,.72)*h.x)*1.02;
   vec2 dt=(comb.yz+vec2(.28,.72)*comb.x)*(.0038*hideComb.w);
   float pore=texture2D(hideNoise,vec2(h.x+.62*h.z,h.y-.73*h.z)*2.8).r-.5;
   float coarse=.25*(texture2D(hideNoise,p1-dt).r+texture2D(hideNoise,p1+dt).r)
               +.5*texture2D(hideNoise,p1).r-.5;
   float fine=${fine};
   float sweat=clamp(hideMotion.y*hideData.z,0.,.82);
   float grain=mix(.21*coarse+.84*fine*(1.-sweat*.35),.32*pore,skin);
   float fleck=texture2D(hideNoise,h.xy*.126+h.z*.08).r-.5;
   float bloom=(.72*shoulder+.38*bowl+.2*neck)*(1.-skin);
   // Pale hairs scatter through the whole shaft. Keep the darker
   // roots, muzzle and wet areas distinct from the broad sheen.
   float polishGain=hideMount==3.?.42:1.;
   float sheenBand=sleek*(1.-skin)*(.93+.32*fleck)*polishGain;
   float relief=.12*(hideData.y-.59);
   diffuseColor.rgb*=clamp(1.+grain+.13*fleck+.088*bloom+.117*sheenBand-.33*sweat+relief,.41,1.58);
   ${which===3?`
   // Broad at the haunch, finer over the shoulder. Anchor the distortion
   // in rest space so it follows both the breathing morph and the stride.
   vec3 scale=h*vec3(1.95,2.03,1.99);
   vec3 cell=scale+.052*sin(scale.zxy*6.1+scale.yzx*.86)+.018*cos(scale.yzx*19.7)+.021*comb*fleck;
   float cloud=textureLod(roanVolume,cell,0.).r;
   float mottling=textureLod(roanVolume,cell.zxy*2.97,0.).r;
   float detail=cloud*(.92+.20*mottling)+.23*(mottling-.39)+.13*coarse+.19*fine;
   float weight=(1.-smoothstep(.39,1.09,h.x))*smoothstep(.76,1.16,h.y);
   float clarity=1.-smoothstep(.024,.071,length(fwidth(h)));
   float depth=(.50+.50*(1.-smoothstep(-.61,.21,h.x)))*weight*clarity;
   diffuseColor.rgb*=1.+depth*(.54*detail-.298+.115*fleck);
   `:''}
   diffuseColor.rgb*=mix(vec3(1.),vec3(.67,.77,.87),muzzle);
   vec2 orbit=vec2(h.x-1.254,h.y-1.902);
   float socket=exp(-222.*dot(orbit,orbit));
   diffuseColor.rgb*=1.-.23*socket;
   float marking=h.z+.008+.003*sin(h.y*134.)+.003*fine;
   float star=abs(marking)+abs(h.y-1.94)*.294+.004*coarse;
   float mask=(1.-smoothstep(.017,.021,star))*smoothstep(1.24,1.30,h.x);
   // Keep the star on Thalia. The stripe twists and tapers down Sienna's
   // nasal bridge, while Vesper only has a small offset snip above the bit.
   float bridge=smoothstep(1.28,1.37,h.x)*smoothstep(1.56,1.6,h.y);
   float blaze=abs(h.z+.008*sin(32.*h.y)+.005*coarse+.003*fine);
   float width=.013+.025*exp(-120.*(h.y-1.932)*(h.y-1.932))+.007*muzzle;
   float snip=length(vec2(h.z-.014,.59*(h.y-1.618)))+.004*coarse;
   if(hideMount==2.)mask=bridge*(1.-smoothstep(width-.003,width+.002,blaze))*(1.-smoothstep(1.97,2.03,h.y));
   else if(hideMount==5.)mask=bridge*(1.-smoothstep(.015,.019,snip));
   else if(hideMount!=0.)mask=0.;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.61,.53)*(1.+grain),mask);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.065*muzzle-.105*sweat+.08*grain-.064*bloom-.024*(1.-skin)-.094*sheenBand,.29,.65);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 along=brushed-normal*dot(brushed,normal);
   along*=inversesqrt(max(dot(along,along),1.e-17));
   vec3 across=cross(normal,along);
   normal=normalize(normal+across*(grain*.265)+along*(pore*.052));
  `).replace('#include <aomap_fragment>',`
   #include <aomap_fragment>
   reflectedLight.indirectDiffuse*=mix(.23,1.,hideData.x)*(.69+.31*smoothstep(-.6,.6,inverseTransformDirection(normal,viewMatrix).y));
   reflectedLight.indirectSpecular*=mix(.58,1.,hideData.x);
  `).replace('#include <opaque_fragment>',`
   float edge=pow(clamp(1.-max(0.,dot(normal,normalize(vViewPosition))),0.,1.),2.15);
   float directional=.24+.76*pow(max(0.,1.-abs(dot(along,normalize(vViewPosition)))),2.);
   float velvet=edge*directional*(1.-skin)*(.5+.5*hideComb.w);
   outgoingLight+=totalDiffuse*velvet*.41*hideData.x;
   #ifndef USE_ENVMAP
   float skyY=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix).y;
   outgoingLight+=vec3(.74,.86,1.)*smoothstep(.08,.91,skyY)*(.012+.029*edge+.016*sweat)*hideData.x;
   #endif
   #include <opaque_fragment>
  `)
 }
 m.customProgramCacheKey=()=>(low?'field-coat-12':'portrait-coat-13')+(which===3?'-dapple':'')
 return {m,state}
}

// Irregular patches in rest space. Each staggered row contributes soft
// ellipses of different widths. Blend the flanks onto the back over the spine.
function dapple(x:number,y:number,z:number){
 const u=13*x+2*z+.28*Math.sin(19*y)
 const v=15*y-9*Math.abs(z)+.24*Math.sin(16*x+4*z)
 const row=Math.floor(v),col=Math.floor(u)
 let shade=0
 for(let j=row-1;j<=row+1;j++)for(let i=col-1;i<=col+1;i++){
  let k=Math.imul(i,73856093)^Math.imul(j,19349663)
  k=Math.imul(k^(k>>>16),0x7feb352d);k^=k>>>15
  const a=(u-i-.19-.62*(k&255)/255)*(.9+((k>>>16)&255)/714)
  const b=(v-j-.19-.62*((k>>>8)&255)/255)
  const d=Math.max(0,1-2.2*(a*a+b*b))
  shade=Math.max(shade,d*d*(.42+.58*(k>>>24)/255))
 }
 return shade
}

// A dark bay has warm soft points at the flank and elbow, a clearer
// copper tone over the large muscle bellies and dark roots along the
// topline. Bake the variation before the guard hairs sample their roots.
export function bay(g:T.BufferGeometry){
 brushQuarters(g)
 const {position:p,color:c}=g.attributes
 const step=(v:number)=>{const t=clip(v);return t*t*(3-2*t)}
 const bell=(u:number,v:number)=>Math.exp(-u*u-v*v)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=Math.abs(z)
  if(y<=.505||x>=1.15)continue
  const strength=step((y-.505)/.31)*step((1.15-x)/.29)*step((side-.016)/.157)
  const scapula=x-.53+.49*(y-1.29)
  const blade=bell(scapula/.138,(y-1.322)/.218)
  const arm=bell((x-.501-.31*(y-1.11))/.12,(y-1.08)/.149)
  const hip=bell((x+.69)/.223,(y-1.436)/.141)
  const thigh=bell((x+.686-.23*(y-1.17))/.158,(y-1.153)/.233)
  const crest=bell((x-.809)/.226,(y-1.687-.62*(x-.81))/.14)
  const muscle=.54*blade+.48*arm+.38*hip+.44*thigh+.42*crest
  const flank=bell((x+.407)/.169,(y-1.063+.46*(x+.402))/.128)
  const elbow=bell((x-.369)/.123,(y-.956)/.112)
  const soft=.44*flank+.28*elbow
  const roan=dapple(x,y,z)*step((y-.85)/.24)*step((.83-x)/.23)
  const cloud=Math.cos(16*x+10*z-4*y)*Math.sin(13*y+5*x)
  const base=.156+muscle+soft+.042*cloud+.24*roan
  // Warm the bay's short hair over the quarters. The moving reflection
  // uses the same lay on the fitted surface, after the muscles are shaped.
  const copper=.32*quarterLay(x,y,side)
  c.setXYZ(i,c.getX(i)*(1+strength*(base+copper)),
   c.getY(i)*(1+strength*(1.12*base+.117+.64*soft+.5*copper)),
   c.getZ(i)*(1+strength*(.78*base+.024+.26*soft+.32*copper)))
 }
}

// Under the banks the broad copper return can swamp the much narrower
// reflection. Cool the red pigment in long hair, leaving the short nap
// over muscle bellies warmer. Bake on Thalia's private colour attribute
// before guard hairs take their samples. Preserve muzzle skin and whites.
export function floodBay(g:T.BufferGeometry,m:T.MeshStandardMaterial){
 const {position:p,color:c}=g.attributes
 const ramp=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
 const bell=(u:number,v:number)=>Math.exp(-u*u-v*v)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const r=c.getX(i),a=c.getY(i),b=c.getZ(i)
  const hair=ramp((y-.505)/.29)*ramp((1.43-x)/.154)*ramp((r-a-.014)/.044)*ramp((.28-a)/.135)
  if(!hair)continue
  const blade=bell((x-.538+.51*(y-1.31))/.088,(y-1.31)/.252)
  const hip=bell((x+.735-.42*(y-1.257))/.112,(y-1.257)/.197)
  const arch=bell((x-.813-.64*(y-1.685))/.091,(y-1.685)/.235)
  const glint=(blade+hip+arch)*ramp((Math.abs(z)-.043)/.109)
  // Shorter, redder hairs over the broad muscles read through the
  // cool bank reflections. Keep the central rib cage and the long
  // hair below the knee dark. Follow the slope of the gaskin and
  // the shoulder rather than tinting a horizontal strip.
  const quarter=bell((x+.739-.18*(y-1.27))/.287,(y-1.29)/.356)
  const shoulder=bell((x-.572+.174*(y-1.265))/.225,(y-1.284)/.303)
  const crest=bell((x-.872)/.311,(y-1.668-.726*(x-.872))/.219)
  const gaskin=bell((x+.694-.79*(y-.835))/.129,(y-.838)/.23)
  const warmth=Math.min(1,quarter+shoulder+.86*crest+.59*gaskin)*ramp((Math.abs(z)-.028)/.143)
  const depth=.36+.18*glint+.056*dapple(x,y,z)+.244*warmth
  c.setXYZ(i,r*(1-hair*(1-depth)),a*(1-hair*Math.max(0,.32-.24*glint-.064*warmth)),b*(1-hair*(.35-.18*glint+.035*warmth)))
 }
 m.roughness-=.049
 if(m instanceof T.MeshPhysicalMaterial){
  m.sheenColor.setHex(0x847067)
  m.sheenRoughness=.56
 }
}

// Tint in rest space so markings follow the skin on both rendering backends.
// Each mount owns its pigment attribute. Never edit a shared source model.
export function pigmentFor(source:T.BufferGeometry,mount:number){
 if(!mount)return source
 const g=source.clone(),p=g.attributes.position,c=g.attributes.color
 brushQuarters(g)
 const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const wave=Math.sin(102*x+47*y)*Math.cos(81*z-58*y)
  // The base sculpt already carries Thalia’s star. Reconstruct a
  // warm forehead beneath the individual markings of other mounts.
  if(x>1.18&&y>1.79&&Math.abs(z)<.095&&c.getY(i)>.066){
   const shade=1+.066*wave
   c.setXYZ(i,.154*shade,.044*shade,.023*shade)
  }
  // Replace the original white left hind pastern before tinting.
  // Cool black and copper tints otherwise also colour the white hair.
  const lower=1-ease((y-.31)/.17)
  // Selene's legs grade from graphite at the coronet to silver above
  // the knee. Carry the same ramp through the bay sculpt's sock edge.
  if(mount===3&&y<.9){
   const joint=ease((y-.44+.024*wave)/.41)
   const leg=.024+.055*ease((y-.11)/.3)+.39*joint+.006*wave
   const ash=1-ease((y-.676)/.224)
   c.setXYZ(i,c.getX(i)*(1-ash)+leg*ash,c.getY(i)*(1-ash)+leg*ash,c.getZ(i)*(1-ash)+leg*(1.045-.08*joint)*ash)
   if(y<=.676)continue
  }else if(lower){
   const mix=(a:number,b:number,t:number)=>a+(b-a)*t
   const limb=(a:number,b:number,d:number)=>c.setXYZ(i,mix(c.getX(i),a,lower),mix(c.getY(i),b,lower),mix(c.getZ(i),d,lower))
   if(mount===1){
    limb(.048,.013,.006)
    continue
   }
   if(mount===2){
    const white=x<0&&z<0?1-ease((y-.236-.014*wave)/.032):0
    limb(mix(.045,.343,white),mix(.013,.472,white),mix(.008,.709,white))
    continue
   }
   limb(.013,.009,.009)
  }
  if(mount<3)continue
  const point=ease((y-.46+.05*wave)/.29)
  const muzzle=ease((x-1.35)/.15)*ease((1.75-y)/.13)
  const sourceRed=c.getX(i)
  const body=ease((sourceRed-.019)/.082)*(1-muzzle)
  let r=sourceRed,b=c.getZ(i),a=c.getY(i)
  if(mount===3){
   // The neck has greyed out first. Leave broad islands of dark hair
   // around the haunch and at the root of the tail, with lighter centres.
   const neck=ease((x-.45)/.46)*ease((y-1.25)/.34)
   const cloud=Math.sin(9*x+3*z)*Math.cos(7*y-6*z)
   const rear=ease((.18-x+.08*cloud)/.86)
   const depth=(.34+.66*rear)*(1-neck)*ease((y-.69)/.37)
   const patch=depth>0?dapple(x+.023*cloud,y,z):0
   const silver=.477+.19*r+.022*neck+.006*cloud
    +depth*(.069*patch-.058+.014*cloud+.007*wave)
   const fill=body*ease((y-.676)/.224)
   r+=(silver-r)*fill;a+=(silver*.958-a)*fill;b+=(silver*.826-b)*fill
  }else if(mount===4){
   const gold=body*point
   r*=.34+2.12*gold;a=a*.35+.55*r*gold;b=b*.38+.19*r*gold
  }else{
   const cuff=(x>0?.32:.46)+.08*Math.sign(z)+.022*wave
   const white=1-ease((y-cuff)/.025)
   r=.32*r+white*.66;a=.39*a+white*.63;b=.5*b+white*.57
  }
  c.setXYZ(i,r,a,b)
 }
 return g
}
