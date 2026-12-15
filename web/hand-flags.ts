import * as T from 'three'
import type {Bay} from './terrace'

const blue=0x1663b7,white=0xfffbf1
const stripes=[[0x141626,0xd11920,0xffc61a],[0xb71d38,white,0x194894]]
// A positive v runs down from the top. The Greek canton spans five stripes.
function dye(team:number,x:number,y:number){
 if(team===2)return x<5&&y<5?(x===2||y===2?white:blue):(y%2?white:blue)
 return stripes[team][y]
}
export function handFlags(sc:T.Scene,bays:Bay[]){
 const colors:number[]=[],tri:number[]=[],rgb=new T.Color()
 const fans=bays.flatMap(b=>b.people).flatMap(({team,grip,yaw,phase,shade})=>{
  if(team===undefined||!grip)return []
  const width=14,rows=team===2?9:3,start=colors.length/3
  const quad=(col:number)=>{
   const k=colors.length/3
   rgb.set(col).multiplyScalar(shade)
   for(let j=0;j<4;j++)colors.push(rgb.r,rgb.g,rgb.b)
   tri.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  quad(0xe6cf96);quad(0xdfc99c)
  for(let x=0;x<width;x++)for(let y=0;y<rows;y++)quad(dye(team,x,y))
  return [{width,rows,start,grip,phase,s:Math.sin(yaw),c:Math.cos(yaw)}]
 })
 if(!fans.length)return
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(colors.length),3)
 g.setAttribute('position',p.setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(tri)
 const flags=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 flags.name='Hand flags';flags.userData.count=fans.length;sc.add(flags)
 const update=(seconds:number,lift:number)=>{
  for(const {width,rows,start,grip,phase,s,c} of fans){
   // Wave in short, staggered bursts. Acceleration travels down the free edge.
   const t=seconds*(5.2+.39*phase)+phase
   const burst=Math.pow(.5+.5*Math.sin(seconds*.94+phase*5),3)
   const swing=.18+(.086+.55*burst+.18*lift)*Math.sin(t)
   const u=Math.cos(swing),v=Math.sin(swing)
   let i=start
   const place=(x:number,h:number,z:number)=>{
    const a=x*u+h*v
    p.setXYZ(i++,grip.x+c*a+s*z,grip.y+h*u-x*v,grip.z+c*z-s*a)
   }
   for(const edge of [true,false])for(const h of [-.09,.86])for(const w of [-.011,.011])
    place(edge?w:0,h,edge?0:w)
   for(let x=0;x<width;x++){
    for(let y=0;y<rows;y++)for(let b=0;b<2;b++)for(let a=0;a<2;a++){
     const f=(x+a)/width,q=(y+b)/rows,lag=t-5*f
     place(f*(.464+.025*Math.cos(lag)),.842-.299*q-f*f*(.078+.048*Math.sin(lag)),
      f*(.1*Math.sin(lag+q)+.047*Math.sin(2*lag-q)))
    }
   }
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
 update(0,0)
 g.computeBoundingSphere();g.boundingSphere!.radius+=2
 return (s:Float32Array)=>update(s[0]/120,Math.min(1,s[17]))
}
