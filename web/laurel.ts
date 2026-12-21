import * as T from 'three'
import {mesh,rod,V} from './mesh'
import {wingBoard} from './standard'

// A carved laurel standard. The leaves have a shallow hollow on the
// painted faces with a raised central bead and a thin rolled rim.
export function laurel(p:T.Group,x:number,side:number,top:number,ink:number,low:boolean){
 const crown=top*.84
 wingBoard(p,'tie',ink,x,.103,0,.617,.116,.163)
 wingBoard(p,'tie',ink,x,crown-.054,0,.617,.082,.148)
 wingBoard(p,'post',ink,x,(crown+.066)/2,0,.067,crown-.196,.104)
 const pos:number[]=[],rgb:number[]=[],tri:number[]=[]
 const n=low?6:12
 const gold=new T.Color(0xe3bd64),dark=new T.Color(ink).multiplyScalar(.43)
 const light=new T.Color(0x9aad53),jade=new T.Color(0x4f823e)
 const profile=low?[-1,-.83,-.09,.09,.83,1]:[-1,-.955,-.83,-.62,-.32,-.085,-.044,.044,.085,.32,.62,.83,.955,1]
 const count=profile.length
 for(let k=0;k<6;k++){
  const direction=k%2?side:-side
  const root=.179+k*(crown-.69)/5
  const green=(k%2?light:jade).clone().lerp(new T.Color(ink),.19)
  // Ribs continue across both sides. Turn the back of each leaf
  // towards the landing side so back faces remain correctly lit.
  const start=pos.length/3
  for(const front of [1,-1]){
   const offset=pos.length/3
   for(let j=0;j<=n;j++){
    const t=j/n
    const swell=Math.sin(Math.PI*t)**.79
    const h=.003+.068*swell*(1.3-.54*t)
    const cx=.021+.225*t+.024*swell
    const cy=root+.392*t-.014*swell
    for(const u of profile){
     const v=Math.abs(u),ridge=v<.095
     const d=.012+swell*(.029-.011*v-.008*Math.sin(Math.PI*v))
     const z=front*(d+(ridge?.005:0)-.009*Math.max(0,(v-.83)/.17))
     const colour=v>.97?dark:ridge&&v<.052?gold:v<.89?green:light
     const gain=(.57+.47*t+.15*swell)*(1+.21*u)
     pos.push(x+direction*(cx-u*.84*h),cy+u*.54*h,z)
     rgb.push(colour.r*gain,colour.g*gain,colour.b*gain)
    }
   }
   for(let j=0;j<n;j++)for(let r=0;r<count-1;r++){
    const a=offset+j*count+r,b=a+count
    if(direction===front)tri.push(a,b,a+1,a+1,b,b+1)
    else tri.push(a,a+1,b,a+1,b+1,b)
   }
  }
  const layer=count*(n+1)
  // The narrow end grain needs its own normals. Sharing it with
  // the broad faces smooths the light right through the cut edge.
  function rim(a:number,b:number){
   const first=pos.length/3
   for(const i of [a,b,a+layer,b+layer]){
    pos.push(pos[i*3],pos[i*3+1],pos[i*3+2])
    rgb.push(rgb[i*3],rgb[i*3+1],rgb[i*3+2])
   }
   const u=first,v=u+1,s=u+2,t=u+3
   if(direction>0)tri.push(u,s,v,v,s,t)
   else tri.push(u,v,s,v,t,s)
  }
  for(let j=0;j<n;j++){
   const a=start+j*count
   rim(a,a+count)
   rim(a+2*count-1,a+count-1)
  }
  for(let i=0;i<count-1;i++){
   rim(start+i+1,start+i)
   rim(start+n*count+i,start+n*count+i+1)
  }
  if(!low)for(const f of [-1,1])rod(p,0xcda058,V(x,root+.021,f*.052),V(x,root+.021,f*.061),.018,.014,8)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(tri)
 g.computeVertexNormals()
 g.userData.preserveTint=true
 mesh(p,g,0xffffff)
}
