import * as T from 'three'
import {terrain,type Gate} from '../content/courses'
import {mesh,rand} from './mesh'
const {PI,sin,cos}=Math

// Each bank grows from several sheltered pockets. Keep the inside four
// metres either side of the track free even on the widest bank.
export function shore(local:T.Group,g:Gate,low=false){
 const r=rand(1037*g.num),xyz:number[]=[],rgb:number[]=[],indices:number[]=[]
 const at=(x:number,z:number)=>terrain(g.p[0]+x*g.d[1]-z*g.d[0],g.p[1]-x*g.d[0]-z*g.d[1])-local.position.y
 const colour=new T.Color()
 function vertex(x:number,y:number,z:number,f:number){
  xyz.push(x,y,z);rgb.push(colour.r*f,colour.g*f,colour.b*f)
 }
 for(const side of [-1,1]){
  for(let patch=0;patch<8;patch++){
   const cx=side*(5.35+r()*.72),cz=-.58-patch*1.78-r()*.57
   const spread=.31+r()*.72,vigour=.48+.68*r()
   for(let j=0;j<(low?14:23);j++){
    const x=cx+side*(r()-.42)*spread,z=cz+(r()-.5)*spread*2.12,y=at(x,z)-.043
    if(j<7){
     const radius=.061+.184*r(),length=.69+r()*1.27,start=xyz.length/3,angle=r()*6.28
     colour.set([0x736953,0x676759,0xc1af8a,0x827a65][j%4])
     for(let i=0;i<7;i++){
      const a=angle+2*PI*i/7,u=radius*(.67+r()*.58)*cos(a),v=length*radius*sin(a)
      vertex(x+u,y,z+v,.47)
      vertex(x+u*.63,y+radius*(.53+.3*r()),z+v*.62,.81+.32*r())
      const k=start+2*i,l=start+2*((i+1)%7)
      indices.push(k,l,k+1,l,l+1,k+1,k+1,l+1,start+14)
     }
     vertex(x+.14*radius,y+radius*.84,z+.06*radius,1.21)
    }else{
     const h=vigour*(.27+r()*.54)
     for(let k=0;k<(low?5:9);k++){
      const start=xyz.length/3,a=r()*6.28,dx=sin(a),dz=cos(a),bend=.078+r()*.39
      const height=h*(.68+.41*r()),breadth=.009+.014*r()
      colour.set([0x99a25b,0x76883a,0x7c863a,0xc6af66,0xa5a04f][Math.floor(r()*5)])
      for(let i=0;i<4;i++){
       const t=i/3,lean=bend*t**1.69,w=breadth*(1-.991*t**2.3)
       for(const s of [-1,1])vertex(x+lean*dx+s*w*dz+t*t*.099,y+height*t*(1.49-.49*t*t),z+lean*dz-s*w*dx-t*t*.044,.26+.95*t)
       const m=start+2*i
       if(i)indices.push(m-2,m-1,m,m,m-1,m+1)
      }
     }
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(indices)
 const bank=mesh(local,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 bank.name='Limestone and sedges';bank.castShadow=false
}

// Successive arcs open out from each real contact. The outer wave is
// displaced along the local terrain, not attached to the airborne hoof.
export function wakes(sc:T.Scene){
 const capacity=18,segments=48,n=capacity*segments*4
 const pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const colour=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
 const idx:number[]=[]
 for(let i=0;i<capacity;i++)for(let j=0;j<segments;j++){
  const a=(i*segments+j)*4,b=(i*segments+(j+1)%segments)*4
  for(let k=0;k<3;k++)idx.push(a+k,b+k,a+k+1,b+k,b+k+1,a+k+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',pos);geo.setAttribute('color',colour);geo.setIndex(idx)
 const ripples=mesh(sc,geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true}))
 ripples.renderOrder=4;ripples.frustumCulled=false;ripples.castShadow=false;ripples.name='Contact wakes'
 type Touch={x:number,z:number,dir:number,tick:number}
 let hits:Touch[]=[]
 function clear(){hits=[];geo.setDrawRange(0,0);ripples.visible=false}
 clear()
 function add(x:number,z:number,dir:number,tick:number){
  hits.push({x,z,dir,tick})
  if(hits.length>capacity)hits.shift()
 }
 function update(now:number){
  hits=hits.filter(h=>now>=h.tick&&now-h.tick<88)
  let count=0
  for(const h of hits){
   const t=(now-h.tick)/88,r=.072+.68*t**.76
   const alpha=(1-t)**1.36
   for(let j=0;j<segments;j++){
    const a=2*PI*j/segments,phase=sin(4*a+.47*h.tick)
    const dist=r*(1+.044*phase+.076*cos(a+h.dir))
    const crest=.124*Math.exp(-(((t-.115)*8)**2))*(.52+.23*sin(6*a+h.tick)+.17*cos(11*a+phase)+.08*cos(19*a))
    for(let k=0;k<4;k++){
     const d=dist+(k-1.6)*(.043+.012*phase)
     const x=h.x+d*cos(a)-.12*t*sin(h.dir),z=h.z+d*sin(a)+.12*t*cos(h.dir)
     pos.setXYZ(count,x,terrain(x,-z)+.091+(k===2?crest+.012:0),z)
     if(k===1)colour.setXYZW(count,.032,.17,.2,alpha*.48)
     else colour.setXYZW(count,.83,.97,1,k===2?alpha*(.43+.14*phase+.08*cos(7*a+t*12)):0)
     count++
    }
   }
  }
  geo.setDrawRange(0,hits.length*segments*18)
  ripples.visible=count>0
  if(count){pos.needsUpdate=true;colour.needsUpdate=true}
 }
 return {add,update,clear}
}
