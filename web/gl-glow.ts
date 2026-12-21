import * as T from 'three'
import {floor,roll,limit,taps} from './halation'

export const extract=`
 vec3 excess(vec3 c){
  float peak=max(c.r,max(c.g,c.b));
  float v=max(0.,peak-${floor});
  return c*(min(${limit.toFixed(1)},v*(v/(v+${roll})))/max(peak,.00001));
 }
`

export function glowPass(geo:T.BufferGeometry,src:T.Texture){
 const surface=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType})
 const a=surface(),b=surface()
 const size=new T.Vector2(),step=new T.Vector2()
 const vertexShader='void main(){gl_Position=vec4(position,1.);}'
 const pre=new T.ShaderMaterial({
  uniforms:{src:{value:src}},depthTest:false,depthWrite:false,vertexShader,
  fragmentShader:`uniform sampler2D src;
   ${extract}
   void main(){
    // Apply threshold before averaging. A one-pixel reflection can
    // be bright even when the mean of the surrounding tile is dark.
    ivec2 start=ivec2(gl_FragCoord.xy)*4;
    ivec2 end=textureSize(src,0)-1;
    vec3 sum=vec3(0.);
    for(int i=0;i<4;i++)for(int j=0;j<4;j++){
     vec3 c=texelFetch(src,min(start+ivec2(i,j),end),0).rgb;
     sum+=excess(clamp(c,0.,65504.));
    }
    gl_FragColor=vec4(sum*.0625,1.);
   }`
 })
 const filter=new T.ShaderMaterial({
  uniforms:{stepUV:{value:step},src:{value:a.texture},extent:{value:size}},depthTest:false,depthWrite:false,vertexShader,
  fragmentShader:`uniform sampler2D src;
   uniform vec2 extent,stepUV;
   void main(){
    vec2 uv=gl_FragCoord.xy/extent;
    vec3 sum=vec3(0.);
    ${taps.map(([x,w])=>'sum+=texture2D(src,uv+stepUV*'+x.toFixed(7)+').rgb*'+w.toFixed(9)+';').join('\n')}
    gl_FragColor=vec4(sum,1.);
   }`
 })
 const tri=new T.Mesh(geo,pre),scene=new T.Scene(),cam=new T.Camera()
 tri.frustumCulled=false;scene.add(tri)
 return {
  texture:a.texture,
  render(renderer:T.WebGLRenderer,width:number,height:number){
   const x=Math.ceil(width/4),y=Math.ceil(height/4)
   a.setSize(x,y);b.setSize(x,y);size.set(x,y)
   try{
    tri.material=pre
    renderer.setRenderTarget(a);renderer.render(scene,cam)
    tri.material=filter
    step.set(1/x,0);filter.uniforms.src.value=a.texture
    renderer.setRenderTarget(b);renderer.render(scene,cam)
    step.set(0,1/y);filter.uniforms.src.value=b.texture
    renderer.setRenderTarget(a);renderer.render(scene,cam)
   }finally{renderer.setRenderTarget(null)}
  },
  dispose(){a.dispose();b.dispose();pre.dispose();filter.dispose()}
 }
}
