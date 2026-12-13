// Single-sample compatibility path for a software rasterizer at the compact
// preset. No frame history and no filtering of the UI. Linear values in
// the colour target are encoded only on output to the drawing buffer.
import * as T from 'three'
export function edgePass(renderer:T.WebGLRenderer){
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,colorSpace:T.SRGBColorSpace,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const scene=new T.Scene(),cam=new T.Camera()
 const shader=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms:{src:{value:target.texture},pixel:{value:new T.Vector2()}},
  vertexShader:'void main(){gl_Position=vec4(position,1.);}',
  fragmentShader:`
   uniform sampler2D src;
   uniform vec2 pixel;
   float luma(vec3 v){ return dot(v,vec3(.22,.69,.09)); }
   void main(){
    vec2 uv=gl_FragCoord.xy*pixel;
    vec3 c=texture2D(src,uv).rgb;
    vec3 u=texture2D(src,uv+vec2(0.,pixel.y)).rgb;
    vec3 d=texture2D(src,uv-vec2(0.,pixel.y)).rgb;
    vec3 l=texture2D(src,uv-vec2(pixel.x,0.)).rgb;
    vec3 r=texture2D(src,uv+vec2(pixel.x,0.)).rgb;
    // Cross an edge only where the two axes both carry contrast.
    // Protect horizontal rails, dark reins and isolated highlights.
    vec2 slope=abs(vec2(luma(l-r),luma(u-d)));
    vec3 average=(u+d+l+r)*.25;
    float corner=smoothstep(.013,.104,min(slope.x,slope.y));
    float glint=smoothstep(.055,.25,luma(c-average));
    float w=.61*max(corner,glint);
    gl_FragColor=vec4(mix(c,average,w),1.);
    #include <colorspace_fragment>
   }`
 })
 const tri=new T.Mesh(geo,shader);tri.frustumCulled=false;scene.add(tri)
 return (world:T.Scene,eye:T.Camera)=>{
  const {width,height}=renderer.domElement
  target.setSize(width,height);shader.uniforms.pixel.value.set(1/width,1/height)
  renderer.setRenderTarget(target)
  try{renderer.render(world,eye)}finally{renderer.setRenderTarget(null)}
  const reset=renderer.info.autoReset
  renderer.info.autoReset=false
  try{renderer.render(scene,cam)}finally{renderer.info.autoReset=reset}
 }
}
