import * as T from 'three'
import {mesh,rand} from './mesh'
import type {Course,Gate} from '../content/courses'

// Place stones only on the long sides. Leave the white takeoff and
// landing strips, measuring flags and the entire riding width visible.
export function banks(local:T.Group,c:Course,g:Gate,low:boolean){
 const site=c.circuit?.site??0
 const r=rand(9496+site*47+g.num)
 const pos:number[]=[],rgb:number[]=[],index:number[]=[]
 const pigment=new T.Color()
 function point(x:number,y:number,z:number,colour:number,shade:number){
  pos.push(x,y,z)
  pigment.setHex(colour).multiplyScalar(shade).toArray(rgb,rgb.length)
  return pos.length/3-1
 }
 // Several kinds of limestone, with a darker waterline and a chalky
 // fracture on the upper face. Each ring shares the outline below.
 const stone=[0x94735d,0xbba290,0x998475,0xd7c1a8,0x796963,0xddc8ac]
 const tau=2*Math.PI,w=g.w/2
 for(const side of [-1,1]){
  for(let row=0;row<2;row++){
   const count=Math.ceil(g.l/(row?.34:.44))
   for(let j=0;j<count;j++){
    const k=Math.floor(r()*stone.length)
    const x=side*(w+.271+row*.296+.068*(r()-.5)),z=-(j+.5+.28*(r()-.5))*g.l/count
    const depth=g.l/count*(.55+.23*r()),width=.124+r()*.102
    const height=.153+.231*r()+.094*row
    const steps=low?6:9,angle=r()*tau,light=.77+.32*r()
    const n=pos.length/3
    for(let i=0;i<steps;i++){
     const a=angle+tau*i/steps,dx=width*Math.cos(a),dz=depth*Math.sin(a)
     const rim=.52+.48*r(),b=light*(.73+.44*r())
     point(x+dx*.92,-.011,z+dz*.89,stone[k],b*.15)
     point(x+dx,.08+r()*.041,z+dz,stone[k],b*.34)
     point(x+dx*rim,height*(.61+.36*r()),z+dz*rim,stone[k],b*1.09)
     const m=n+3*i,l=n+3*((i+1)%steps)
     index.push(m,m+1,l,l,m+1,l+1,m+1,m+2,l+1,l+1,m+2,l+2,n+steps*3,l+2,m+2)
    }
    point(x,height,z,stone[k],light*1.23)
   }
  }
 }
 // Duplicate the ridge edges for distinct fracture planes. Retain
 // the softer normals on the palm stems and folded leaves.
 const faces=index.splice(0)
 const coords=pos.splice(0),tints=rgb.splice(0)
 for(const id of faces){
  index.push(index.length)
  pos.push(coords[id*3],coords[id*3+1],coords[id*3+2])
  rgb.push(tints[id*3],tints[id*3+1],tints[id*3+2])
 }
 const rocks=index.length
 // In Athens the crowns sit outside the water, in two pairs. Leave
 // space near crossing routes and reject trees beyond the boards.
 if(!site)for(const side of [-1,1])for(const end of [0,1]){
  const x=side*(w+.95),z=end?-.45:-g.l+.43
  const [a,b]=g.d,X=g.p[0]+b*x-a*z,v=g.p[1]-a*x-b*z
  if(Math.abs(X)>43.8||Math.abs(v)>58.8||c.route.some(p=>Math.hypot(p[0]-X,p[1]-v)<2.41))continue
  const h=1.38+.59*r()+.27*(1-end),start=pos.length/3
  const sections=low?9:21,steps=low?7:11
  for(let i=0;i<=sections;i++){
   const t=i/sections
   for(let j=0;j<steps;j++){
    const a=tau*(j+.46*(i%2))/steps,R=(.118-.053*t+.019*(i%2))*(.94+.18*r())
    const n=point(x+R*Math.cos(a),t*h,z+R*Math.sin(a),i%2?0x896438:0x64412b,.48+.69*r())
    const m=start+i*steps+(j+1)%steps
    if(i)index.push(n-steps,n,m,m,m-steps,n-steps)
   }
  }
  // Fan palm. Each blade folds at a central vein and bends down at
  // its tip. Older leaves hang below the crown on a longer stem.
  const fronds=low?16:25,fingers=low?8:13
  for(let i=0;i<fronds;i++){
   const a=i*2.4+r()*.12,t=i/fronds,dx=Math.cos(a),dz=Math.sin(a)
   const length=.587+.111*r()-.203*t,rise=.89*t-.13,drop=.35-.26*t
   const col=[0x264726,0x658144,0x3b6528,0x839345][i%4]
   const fan=(u:number,d:number,delta:number,shade:number)=>{
    const reach=length*d
    return point(x+dx*reach-dz*u,h+d*(rise+.43)-d*d*(drop+.27)+delta,z+dz*reach+dx*u,col,shade)
   }
   const root=fan(0,0,-.035,.34),pivot=fan(0,.47,0,.52)
   fan(-.015,.47,0,.74);fan(.015,.47,0,1)
   index.push(root,pivot+1,pivot+2)
   for(let j=0;j<fingers;j++){
    const u=2*(j+.5)/fingers-1,span=.24*u,d=1-.19*u*u
    const edge=.3+.59*t+.39*r()
    const n=fan(span-.22/fingers,d,-.035,edge*.81)
    fan(span,d+.019,0,edge*1.41)
    fan(span+.22/fingers,d,-.038,edge*.89)
    fan(span*1.23,d+.17+r()*.12,-.073-.08*r(),edge*.94)
    index.push(pivot,n,n+1,pivot,n+1,n+2,n,n+3,n+1,n+1,n+3,n+2)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index);geo.computeVertexNormals()
 const o=mesh(local,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}))
 o.name='Water banks'
 return (side:boolean)=>geo.setDrawRange(0,side?rocks:Infinity)
}
