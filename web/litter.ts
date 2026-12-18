import {rand} from './mesh'
import * as T from 'three'

// A half-metre of loose cuttings or grains caught in the harrowed top
// layer. Draw in linear light. Wrap each footprint across tile edges.
const size=512
const tiles=new Map<boolean,Uint8Array>()
export function litterTile(sand:boolean){
 const r=rand(sand?839:557)
 const height=new Float32Array(size*size)
 const deposit=(x:number,y:number,k:number)=>{
  height[(x&511)+512*(y&511)]+=k
 }
 if(sand){
  for(let i=0;i<height.length;i++)height[i]=(r()+r()-1)*.34
  for(let i=0;i<3780;i++){
   const x=Math.floor(r()*size),y=Math.floor(r()*size)
   const lift=(.11+.26*r())*(r()>.48?1:-1)
   deposit(x,y,lift);deposit(x+1,y,lift*.67)
   deposit(x,y+1,lift*.46);deposit(x+1,y+1,lift*.34)
   deposit(x-1,y-1,-.14)
  }
 }else{
  for(let i=0;i<15700;i++){
   const x=r()*size,y=r()*size
   const angle=.85*Math.sin(.043*x)+.61*Math.cos(.061*y)+3.7*(r()-.5)
   const dx=Math.sin(angle),dy=Math.cos(angle)
   const length=3+Math.floor(r()*13),curl=(r()-.5)*.53
   const light=.13+.29*r(),root=r()<.33?-.19:.01
   for(let j=0;j<length;j++){
    const t=j/length,across=t*t*length*curl
    const a=x+dx*j+dy*across,b=y+dy*j-dx*across
    const strength=(1-t*t)*(.6+.4*t)
    deposit(Math.floor(a-dy),Math.floor(b+dx),-.25*strength)
    deposit(Math.floor(a),Math.floor(b),(root+light*t)*strength)
    deposit(Math.floor(a+dy),Math.floor(b-dx),(root+light)*strength)
   }
  }
 }
 const avg=height.reduce((a,b)=>a+b,0)/height.length
 return Uint8Array.from(height,k=>Math.round(128+122*Math.tanh(1.72*(k-avg))))
}
// The compact grass pass starts at mip 1. Filter each 2 × 2
// footprint once in linear light before uploading the smaller chain.
let shortGrass:Uint8Array|undefined
export function litterMap(sand:boolean,compact=false){
 if(!tiles.has(sand))tiles.set(sand,litterTile(sand))
 const source=tiles.get(sand)!
 const cut=compact&&!sand
 const side=cut?size/2:size
 if(cut&&!shortGrass){
  shortGrass=new Uint8Array(side*side)
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const i=2*(x+y*size)
   shortGrass[x+y*side]=(source[i]+source[i+1]+source[i+size]+source[i+size+1]+2)>>2
  }
 }
 const tile=new T.DataTexture(cut?shortGrass!:source,side,side,T.RedFormat)
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter
 tile.anisotropy=cut?1:4;tile.generateMipmaps=true;tile.needsUpdate=true
 return tile
}
