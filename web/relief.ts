import * as T from 'three'

const data=new Map<number,HTMLImageElement>()
let pending:Promise<void>|undefined
export function loadRelief(){
 if(typeof Image==='undefined')return Promise.resolve()
 return pending??=Promise.all([0,2,6].map(site=>new Promise<void>(done=>{
  const source=new Image()
  source.onload=()=>{
   if(source.naturalWidth===6144&&source.naturalHeight===960)data.set(site,source)
   done()
  }
  source.onerror=()=>done()
  source.src='./relief/'+site+'.webp'
 }))).then(()=>{})
}

// Use the original colour mesh when a map is missing. Texture coordinates
// measure the actual elevation of each sample. Rings with different vertex
// counts therefore see the same ledges and shadows at corresponding angles.
export function slopeMap(site:number,compact:boolean){
 const image=data.get(site)
 if(!image)return
 let source:HTMLImageElement|HTMLCanvasElement=image
 if(compact){
  const half=document.createElement('canvas')
  half.width=3072;half.height=480
  const context=half.getContext('2d')
  if(!context)return
  context.imageSmoothingQuality='high'
  context.drawImage(image,0,0,half.width,half.height)
  source=half
 }
 const map=new T.Texture(source)
 map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 map.channel=1;map.needsUpdate=true;map.anisotropy=4
 map.name='Sunlit terrain'
 return (g:T.BufferGeometry,mat:T.MeshBasicMaterial,layer:number,columns:number,rows:number)=>{
  const p=g.attributes.position
  const uv=new T.BufferAttribute(new Float32Array(2*p.count),2)
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)/Math.hypot(p.getX(i),p.getZ(i))
   const t=(h+.06)/(site===0?.326:.48)
   // Keep an inset at both ends of each strip to protect its mip chain.
   uv.setXY(i,Math.floor(i/(rows+1))/columns+.5/6144,(layer+T.MathUtils.clamp(t+.5/320,.015,.985))/3)
  }
  g.setAttribute('uv1',uv)
  mat.lightMap=map
  // MeshBasic divides irradiance by pi. The base rock tile on the first
  // UV set supplies a mean reflectance of roughly three quarters.
  mat.lightMapIntensity=Math.PI*1.34
  mat.vertexColors=false
  if(layer===0)mat.addEventListener('dispose',()=>map.dispose())
 }
}
