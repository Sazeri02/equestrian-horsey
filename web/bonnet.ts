import * as T from 'three'
import {canvasTexture,clip,curve,material,mesh,V} from './mesh'

// From the poll to the brow. Each row contains a centre and one
// temple, with a tangent at each end of the transverse section (mm).
const arches=[
 [993,2096, 1007,2021,130, 12,-16],
 [1023,2107, 1037,2015,141, 7,-22],
 [1067,2117, 1074,2015,146, 4,-18],
 [1105,2119, 1112,2018,142, 6,-21],
 [1143,2111, 1146,2017,141, 0,-21],
 [1184,2090, 1181,2019,134, -6,-21],
 [1226,2062, 1213,2022,122, -14,-21],
 [1264,2032, 1242,2016,101, -18,-14],
 [1299,2010, 1267,2008,84, -18,-13],
 [1322,1987, 1292,1993,74, -7,-5]
]

export function bonnetShape(low:boolean){
 const n=low?20:38,pos=[],uv=[],index=[],hem:number[][]=[]
 for(const [j,[x,y,u,v,w,dx,dy]] of arches.entries()){
  for(let i=0;i<=n;i++){
   const t=i*2/n-1,a=Math.abs(t),s=a*a
   // Round the binding down over each temple. The front panel
   // tapers to a very shallow point above the eyes.
   const drape=Math.pow(s,1.26)
   const sag=clip((j-5)/4)*.010*(1-a)**2
   const p=V((x+(u-x)*s+dx*(drape-s))*.001+sag*.6,
    (y+(v-y)*drape+dy*(drape-s))*.001-sag,w*t*.001*(1+.21*(1-s)))
   const k=pos.length/3
   pos.push(...p.toArray());uv.push(.5+p.z*2.95,j/(arches.length-1))
   if(i&&j)index.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
   if(j===arches.length-1)hem.push(p.toArray())
   else if(i===0)hem.push(p.toArray())
  }
 }
 for(let j=arches.length-2;j>=0;j--){
  const at=(j*(n+1)+n)*3
  hem.push(pos.slice(at,at+3))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return {g,hem}
}

// Fine vertical seams on the sleeves, heavier interlocking loops
// across the poll. The weave filters down to a solid colour at range.
export function cotton(low:boolean,sleeve=false){
 const map=canvasTexture(512,512,c=>{
  c.fillStyle='#abb6b1';c.fillRect(0,0,512,512)
  c.lineCap='round'
  for(let j=-1;j<=32;j++)for(let i=-1;i<=32;i++){
   const x=i*16+(j%2)*8,y=j*16
   for(const d of [-1,1]){
    c.lineWidth=6.4;c.strokeStyle='#6d7578'
    c.beginPath();c.moveTo(x,y+6);c.quadraticCurveTo(x+8*d,y+4,x+7*d,y-6);c.stroke()
    c.lineWidth=4.4;c.strokeStyle='#faffff';c.stroke()
   }
  }
  if(sleeve){
   c.fillStyle='#484e51';c.fillRect(252,0,8,512)
   c.fillStyle='#e3e9e6';c.fillRect(260,0,4,512)
  }
 })
 const mat=new T.MeshStandardMaterial({color:0x175148,map,side:T.DoubleSide,roughness:.88,vertexColors:sleeve})
 if(!low){mat.bumpMap=map;mat.bumpScale=.00068}
 return mat
}

export function bonnet(root:T.Group,low:boolean){
 const {g,hem}=bonnetShape(low)
 mesh(root,g,cotton(low)).name='Fly bonnet'
 curve(root,material(0xf4da97,.64),hem,.0041,low?56:112,low?5:8)
 curve(root,material(0x0f3931,.86),hem.map(([x,y,z])=>[x-.002,y+.005,z*1.012]),.0026,low?56:112,low?4:7)
}
