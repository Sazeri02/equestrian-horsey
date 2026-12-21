import * as T from 'three'
import {mirrorTree,rayBudget,rowWidth} from './mirror-tree'

export type GlassSource={map:T.Texture,dome:T.Texture,tree:T.DataTexture,indoor:boolean,night:boolean}
export type GlassShader=(mesh:T.Mesh,source:GlassSource)=>void

// Mirrors use the same sky plate as the camera. The reflection ray
// starts on the actual glass, not at a probe in the centre of the field.
// The tree is shared by all window draws and dies with the course.
export function traceGallery(scene:T.Scene,light:Parameters<typeof mirrorTree>[1],shader:GlassShader=glassGL){
 const glazing=scene.children.filter((o):o is T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>=>o instanceof T.Mesh&&o.userData.glazing)
 const dome=(scene.getObjectByName('Cloud layer') as T.Mesh<T.SphereGeometry,T.MeshBasicMaterial>)?.material.map
 if(!glazing.length||!dome)return
 const roots=scene.children.filter((o):o is T.Group=>o instanceof T.Group&&(o.userData.galleryShell||o.userData.gallerySeats||o.userData.galleryLamps))
 const tree=mirrorTree(roots,light)
 if(!tree)return
 for(const pane of glazing)shader(pane,{map:pane.material.map!,tree:tree.texture,dome,night:light.night,indoor:pane.userData.indoor})
 const {depth,faces,nodes,texture}=tree
 scene.userData.glass={depth,faces,nodes,bytes:texture.image.data.byteLength}
 glazing[0].material.addEventListener('dispose',()=>texture.dispose())
}

// Each leaf stores one world-space triangle as a point and two edges.
// The skip links let a fragment traverse the tree without a local stack.
// Only the closest positive intersection contributes. A fixed upper
// bound keeps pathological grazing views from stalling an entire frame.
export function glassGL(pane:T.Mesh,{dome,tree,night,indoor}:GlassSource){
 const mat=pane.material as T.MeshBasicMaterial
 mat.customProgramCacheKey=()=>'ray-glass-1-'+Number(indoor)+'-'+Number(night)+'-'+Number(mat.transparent)
 mat.onBeforeCompile=shader=>{
  shader.uniforms.dome={value:dome}
  shader.uniforms.nodes={value:tree}
  shader.vertexShader='varying vec3 surface, reflected; varying float glassCos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    surface=position;
    reflected=reflect(position-cameraPosition,normal);
    glassCos=dot(cameraPosition-position,normal);
  `)
  shader.fragmentShader=`
   varying vec3 surface,reflected;
   varying float glassCos;
   uniform highp sampler2D nodes;
   uniform sampler2D dome;
   vec4 readNode(int i){
    return texelFetch(nodes,ivec2(i%${rowWidth},i/${rowWidth}),0);
   }
   vec3 galleryTrace(vec3 origin,vec3 d,vec3 colour){
    vec3 inv=(step(vec3(0.),d)*2.-1.)/max(abs(d),vec3(.000001));
    int at=0;
    float best=260.;
    for(int j=0;j<${rayBudget};j++){
     if(at<0)break;
     vec4 lo=readNode(at),hi=readNode(at+1);
     vec3 a=(lo.xyz-origin)*inv,b=(hi.xyz-origin)*inv;
     vec3 entry=min(a,b),leave=max(a,b);
     float start=max(.032,max(entry.x,max(entry.y,entry.z)));
     float finish=min(best,min(leave.x,min(leave.y,leave.z)));
     if(finish<start){at=int(lo.w);continue;}
     if(hi.w==0.){at+=2;continue;}
     int first=int(hi.w);
     vec4 base=readNode(first),e=readNode(first+1),f=readNode(first+2);
     vec3 h=cross(d,f.xyz),s=origin-base.xyz,q=cross(s,e.xyz);
     float det=dot(e.xyz,h);
     vec3 hit=vec3(dot(s,h),dot(d,q),dot(f.xyz,q))/(abs(det)<.000001?1.:det);
     if(abs(det)>.000001&&min(hit.x,hit.y)>=-.00001&&hit.x+hit.y<=1.00001&&hit.z>.032&&hit.z<best){
      best=hit.z;
      colour=vec3(base.w,e.w,f.w);
     }
     at=int(lo.w);
    }
    return colour;
   }
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 direction=normalize(reflected);
   vec2 skyUV=vec2(atan(direction.z,-direction.x)*.15915494,asin(clamp(direction.y,0.,1.))*.63661977);
   vec3 sky=${indoor?'vec3(.072,.083,.102)':'textureLod(dome,skyUV,1.65).rgb'};
   vec3 miss=mix(vec3(.107,.102,.078),sky,smoothstep(-.048,.052,direction.y));
   vec3 bounce=galleryTrace(surface,direction,miss);
   float fresnel=pow(1.-clamp(glassCos/length(reflected),0.,1.),4.);
   ${mat.transparent?`
   // Preserve the room, tables and people behind this fragment.
   float blend=.786;
   diffuseColor.a=.146+.741*fresnel;`:`
   float blend=${night?'.13':'.214'}+.5*fresnel;`}
   diffuseColor.rgb=mix(diffuseColor.rgb,bounce*vec3(.82,.96,1.03),blend);
  `)
 }
}
