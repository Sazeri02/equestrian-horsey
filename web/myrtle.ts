import * as T from 'three'
import {mesh,rand,rod,V} from './mesh'

// Fluted stoneware in front of the cream towers. The public side
// leaves room behind the number board for the lip, stem and crown.
export function myrtle(p:T.Group,top:number,side:number,low:boolean,seed:number){
 const random=rand(seed*511+side*137),x=.765,z=.59*side
 const rim=0xdfc396
 const profile=[[.108,.001],[.116,.031],[.106,.055],[.158,.285],[.17,.291],
  [.169,.314],[.154,.316],[.149,.337],[.167,.348],[.168,.366],[.139,.369],[.136,.326],[0,.326]]
 const steps=low?16:40
 const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),steps)
 const rgb=[],tint=new T.Color(),a=g.attributes.position
 for(let i=0;i<a.count;i++){
  const j=i%profile.length,k=Math.floor(i/profile.length)
  const flute=k%2&&j>=2&&j<=3
  if(flute)a.setXYZ(i,a.getX(i)*.943,a.getY(i),a.getZ(i)*.943)
  tint.setHex(j>=11?0x49321c:j===6?0x936438:j>=4?rim:0xc9a275)
  tint.multiplyScalar((flute?.71:1)*(.72+.28*Math.min(1,a.getY(i)*3.4)))
  rgb.push(tint.r,tint.g,tint.b)
 }
 g.computeVertexNormals()
 g.deleteAttribute('uv')
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.userData.preserveTint=true
 mesh(p,g,rim,x,0,z)
 const height=Math.min(top-.24,1.327+.11*random()),bark=0x5b482e
 rod(p,bark,V(x,.321,z),V(x,height-.085,z),.026,.007,low?5:8)
 const pos:number[]=[],dye:number[]=[],index:number[]=[]
 const leaves=[0x283e1b,0x465824,0x6f802f,0x405216,0x869348,0x627334]
 const stems=low?12:17
 for(let i=0;i<stems;i++){
  const t=i/stems,theta=2.4*i+random()*.29
  const u=Math.sin(theta),v=Math.cos(theta),l=(.164+.076*random())*(1-.58*t**3)
  const start=V(x,.405+t*(height-.695),z)
  const end=V(x+u*l,height-(1-t)*(.49+.16*random()),z+v*l*.56)
  rod(p,bark,start,end,.009,.0026,low?3:5)
  const count=low?14:26
  for(let j=0;j<count;j++){
   const s=.32+.68*j/count,base=start.clone().lerp(end,s)
   const angle=theta+j*2.4+.35*random(),dx=Math.sin(angle),dz=Math.cos(angle)
   const length=(low?.086:.069)+.061*random(),w=(low?.044:.026)*(.77+.42*random())
   const up=.089*random()-.025+.063*t
   const tone=(.41+.55*s+.17*t)*(.75+.35*random())
   tint.setHex(leaves[Math.floor(random()*leaves.length)]).multiplyScalar(tone)
   const k=pos.length/3
   for(const [along,out,rise,light] of [[0,0,0,.64],[.48,-1,.011,.96],[.52,1,.008,1],[1,0,0,1.11]]){
    pos.push(base.x+dx*length*along-dz*w*out,base.y+along*up+rise,base.z+.69*(dz*length*along+dx*w*out))
    dye.push(tint.r*light,tint.g*light,tint.b*light)
   }
   // Separate underside normals so a back face cannot cancel a front.
   index.push(k,k+2,k+1,k+2,k+3,k+1)
  }
 }
 const n=pos.length/3,front=index.length
 for(let i=0;i<3*n;i++){pos.push(pos[i]);dye.push(.68*dye[i])}
 for(let i=0;i<front;i+=3)index.push(n+index[i],n+index[i+2],n+index[i+1])
 const leaf=new T.BufferGeometry()
 leaf.setIndex(index)
 leaf.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 leaf.setAttribute('color',new T.Float32BufferAttribute(dye,3))
 leaf.userData.preserveTint=true
 leaf.computeVertexNormals()
 mesh(p,leaf,0xffffff)
 return V(x,0,z)
}
