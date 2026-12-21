import * as T from 'three'
import {canvasTexture,rand,V,box} from './mesh'

// Render all panes in a single batch. Keep the solid box behind each pane
// as its dark reveal. The atlas is also the fallback on the WebGPU path.
function interiors(night:boolean){
 const r=rand(435)
 return canvasTexture(1024,512,ctx=>{
  for(let i=0;i<8;i++){
   ctx.save();ctx.translate(i%4*256,i<4?0:256)
   const lit=night&&i%3!==1
   const glass=ctx.createLinearGradient(0,0,0,256)
   glass.addColorStop(0,lit?'#634d37':'#14212a')
   glass.addColorStop(.25,lit?'#e1b47d':night?'#3b4559':'#496172')
   glass.addColorStop(.67,lit?'#997455':night?'#182139':'#223544')
   glass.addColorStop(1,lit?'#382925':'#111b22')
   ctx.fillStyle=glass;ctx.fillRect(0,0,256,256)
   for(let j=0;j<3;j++){
    const x=j*85
    ctx.fillStyle=r()<.5?'#030d1a42':'#e5f7ff15';ctx.fillRect(x,0,85,256)
    ctx.fillStyle='#111c2490';ctx.fillRect(x,0,4,256)
    if(r()<.44){
     const h=36+r()*120
     ctx.fillStyle='#e3d8bf69';ctx.fillRect(x+4,0,81,h)
     ctx.fillStyle='#1e1f2147'
     for(let y=4;y<h;y+=6)ctx.fillRect(x+4,y,81,2)
    }
    if(r()<.64){
     ctx.fillStyle=lit?'#fff7dabb':'#dfefff56'
     ctx.fillRect(x+17,58+r()*8,47,4)
    }
   }
   ctx.fillStyle='#070e19ab';ctx.fillRect(0,202,256,13)
   for(let j=0;j<10;j++)ctx.fillRect(j*30,188-r()*48,12+r()*16,91)
   ctx.fillStyle='#0a10154d';ctx.fillRect(0,0,256,19)
   ctx.restore()
  }
 })
}
export function pane(...args:Parameters<typeof box>){
 box(...args).userData.glazed=true
}
export function glazing(sc:T.Scene,root:T.Group,night:boolean,indoor:boolean,name='Gallery glazing',clear=false){
 const points:number[]=[],axis:number[]=[],uv:number[]=[],index:number[]=[],col:number[]=[]
 const r=rand(1753)
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.userData.glazed)return
  const normal=V(0,0,1).transformDirection(o.matrixWorld)
  const count=Math.max(1,Math.round(o.scale.x/4))
  for(let i=0;i<count;i++){
   const j=points.length/3,cell=Math.floor(r()*8),d=.65+.48*r()
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const p=V((i+u)/count-.5,v-.5,.5+.021/o.scale.z).applyMatrix4(o.matrixWorld)
    points.push(p.x,p.y,p.z);axis.push(normal.x,normal.y,normal.z)
    uv.push((cell%4+.02+.96*u)/4,((cell<4?1:0)+.02+.96*v)/2)
    col.push(d,d,d)
   }
   index.push(j,j+1,j+2,j,j+2,j+3)
  }
 })
 if(!index.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(axis,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(index)
 // The rooms on the lower level are modelled in depth. Keep the
 // glass slightly tinted even when ray tracing is disabled.
 const map=clear?canvasTexture(1,1,ctx=>{ctx.fillStyle='#536b78';ctx.fillRect(0,0,1,1)}):interiors(night)
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:clear,depthWrite:!clear,opacity:clear?.143:1})
 const sky=sc.getObjectByName('Cloud layer') as T.Mesh<T.SphereGeometry,T.MeshBasicMaterial>
 if(!indoor&&sky?.material.map){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.dome={value:sky.material.map}
   shader.vertexShader='varying vec3 ray;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ray=reflect(position-cameraPosition,normal);
   `)
   shader.fragmentShader='varying vec3 ray; uniform sampler2D dome;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 dir=normalize(ray);
    float u=atan(dir.z,-dir.x)*0.15915494;
    float v=asin(max(0.0,dir.y))*0.63661977;
    vec3 skyLight=texture2D(dome,vec2(u,v),1.4).rgb;
    float visible=smoothstep(0.012,0.13,dir.y);
    float edge=pow(1.-max(abs(dir.x),abs(dir.z)),2.);
    diffuseColor.rgb+=skyLight*visible*(.105+edge*.68);
   `)
  }
  mat.customProgramCacheKey=()=>'gallery-sky-1'
 }
 const mesh=new T.Mesh(g,mat)
 mesh.name=name
 mesh.userData.glazing=true;mesh.userData.indoor=indoor
 sc.add(mesh)
}
