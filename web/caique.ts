import * as T from 'three'
import {box,mesh,rod,V} from './mesh'

export const gunwale=0x143978
const enamel=0xfff9e7,keel=0x1986c6,copper=0xb85733
// An end-on fishing boat. The side planks bend around the stem.
// The two sides of the obstacle are viewed from opposite directions.
export function caique(parent:T.Group,h:number,low:boolean){
 const divisions=low?8:18
 const shape=(t:number)=>{
  const sheer=.054*t*t
  return [.235+.942*t,.219+.374*t+.317*t*t,sheer,.036+.122*Math.sin(Math.PI*t)]
 }
 function strake(lo:number,hi:number,tone:number,lip:number){
  const pos:number[]=[],idx:number[]=[],colors:number[]=[]
  const base=new T.Color(tone)
  for(let i=0;i<=divisions;i++){
   const t=i/divisions,[top,bottom,rise,camber]=shape(t)
   for(const [f,face] of [[lo,-1],[hi,-1],[hi,1],[lo,1]]){
    const x=bottom+(top-bottom)*f
    const y=.121+(h-.494)*f+rise*(.6+.4*f)
    const z=face*(.042+camber*(.65+.35*f)+lip)
    pos.push(x,y,z)
    const light=(.82+.18*f)*(.93+.07*Math.sin(t*20+.32*f))
    colors.push(base.r*light,base.g*light,base.b*light)
   }
   if(i)for(let j=0;j<4;j++){
    const a=i*4+j,b=i*4+(j+1)%4
    idx.push(a-4,a,b,b,b-4,a-4)
   }
  }
  const last=divisions*4
  idx.push(0,1,2,2,3,0,last,last+2,last+1,last+2,last,last+3)
  const geo=new T.BufferGeometry()
  geo.setIndex(idx.reverse());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const flat=geo.toNonIndexed()
  flat.computeVertexNormals();flat.userData.preserveTint=true
  mesh(parent,flat,new T.MeshStandardMaterial({vertexColors:true}))
 }
 box(parent,gunwale,.614,.065,0,.788,.13,.654)
 box(parent,keel,.612,.136,0,.783,.036,.523)
 strake(0,.354,copper,0)
 strake(.354,.373,0x903d27,.004)
 strake(.373,.925,enamel,0)
 strake(.925,.949,gunwale,.008)
 strake(.949,1,enamel,.012)
 strake(1,1.027,gunwale,.022)
 // The stem projects beyond the gunwale like a short bowsprit.
 const end=h-.317
 rod(parent,keel,V(.908,.13),V(1.134,end+.075),.038,.056,8)
 rod(parent,enamel,V(1.132,end+.056),V(.808,end+.168),.052,.043,8)
 for(const sign of [-1,1]){
  const post=V(.245,h-.39,sign*.075)
  rod(parent,gunwale,post,V(.245,.153,sign*.075),.034,.029,8)
  if(low)continue
  for(let i=1;i<9;i++){
   const t=i/9,[top,bottom,rise,camber]=shape(t)
   const f=.877
   const x=bottom+(top-bottom)*f,y=.121+(h-.494)*f+rise*(.6+.4*f)
   const z=sign*(.042+camber*(.65+.35*f))
   rod(parent,0x897b65,V(x,y,z-.009),V(x,y,z+.009),.009,.009,6)
  }
 }
}

// The white upper plank and lower orange rails sit in front of
// the loose top pole on approach. Keep a gap for a dropped pole.
export function planks(p:T.Group,width:number,h:number){
 const depth=.131
 for(const [y,color] of [[h-.298,enamel],[h-.573,0xe48048],[h-.819,0xec834d]]){
  box(p,color,0,y,depth,width+.081,.167,.083)
  box(p,color===enamel?0xd9d6c6:0xb65431,0,y-.084,depth,width+.081,.016,.089)
  box(p,color===enamel?0xfffcf1:0xffb276,0,y+.083,depth,width+.081,.012,.086)
  for(const side of [-1,1]){
   box(p,0x969da0,side*(width*.5+.037),y-.074,.092,.051,.048,.181)
  }
 }
}
