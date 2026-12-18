import * as T from 'three'
import {canvasTexture,mesh,V} from './mesh'

// The body flares towards the ground. Use the same printed face four
// times. Bevels, foot and lid sample an unprinted corner of the sheet.
export function numberBlock(r:T.Group,label:string,x:number,z:number){
 const ink=canvasTexture(256,192,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,192)
  c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+(label.length>2?111:142)+'px sans-serif'
  c.fillStyle='#111f36';c.fillText(label,128,108,212)
 })
 const geometry=casework()
 const m=new T.MeshStandardMaterial({map:ink,vertexColors:true,roughness:.64})
 const block=mesh(r,geometry,m,x,0,z)
 block.name='Fence number '+label
 r.userData.numberFoot=V(x,0,z)
}

// y, half-width, corner cut, finish and brightness on the lower
// edge of each strip. The moulded lid overhangs the shoulder.
const rows=[
 [0,.323,.053,0x24313d,.44],
 [.024,.334,.05,0x273b54,.87],
 [.042,.329,.045,0xd8cdb6,.77],
 [.061,.318,.041,0xfff9e9,.82],
 [.453,.246,.035,0xdee1d7,.78],
 [.465,.244,.033,0x293855,.75],
 [.476,.255,.036,0x124495,.96],
 [.499,.256,.038,0x2063ad,1],
 [.573,.245,.041,0x2b75c4,1],
 [.586,.232,.039,0x175dae,1],
 [.587,.215,.036,0x2769ad,1]
]
export function casework(){
 const v:number[]=[],uv:number[]=[],idx:number[]=[],colors:number[]=[]
 const tint=new T.Color()
 function point(row:number,side:number,end:number,corner:boolean,surface:number){
  const [y,w,b]=rows[row]
  const a=corner?(end?w:w-b):end?w-b:b-w
  const d=corner&&end?w-b:w
  const cs=[1,0,-1,0][side],sn=[0,1,0,-1][side]
  v.push(a*cs+d*sn,y,d*cs-a*sn)
  if(surface===3&&!corner)uv.push(end,row===3?0:1)
  else uv.push(.035,.965)
  const [,,,c,gain]=rows[surface]
  tint.setHex(c).multiplyScalar(surface===3&&row===4?1:gain).toArray(colors,colors.length)
 }
 for(let j=0;j<rows.length-1;j++)for(let side=0;side<4;side++)for(const corner of [false,true]){
  const k=v.length/3
  point(j,side,0,corner,j);point(j,side,1,corner,j)
  point(j+1,side,0,corner,j);point(j+1,side,1,corner,j)
  idx.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 for(const j of [0,rows.length-1]){
  const k=v.length/3
  for(let side=0;side<4;side++)for(const end of [0,1])point(j,side,end,false,j)
  for(let i=1;i<=6;i++)if(j)idx.push(k,k+i,k+i+1)
  else idx.push(k,k+i+1,k+i)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
