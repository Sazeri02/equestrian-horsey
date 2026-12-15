import * as T from 'three'
import {V,box,group,loft,mesh,rod} from './mesh'

// Judges sit on the covered balcony. Faces and desks turn separately
// so the people at the ends can look towards the centre of the ring.
export function jury(g:T.Group,low:boolean){
 const ink=0x17202c,linen=0xe4e8e8,ball=new T.SphereGeometry(1,low?7:12,low?5:8)
 for(let i=0;i<5;i++){
  const j=i-2,x=j*2.526+[.52,-.51,.64,-.66,.57][i]
  const desk=group(g,x,6.14,-65.09)
  const person=group(desk,0,.105,-.343)
  person.rotation.y=-.115*j
  const shirt=[0x688dac,linen,0x2b3952,0xabbdd5,linen][i]
  const skin=[0xbb7d53,0xe4ae83,0xcc9266,0x8f5f42,0xd6a07b][i]
  const hair=[0x372623,0x37241b,0x93877b,0x231919,0x69513a][i]
  box(desk,ink,0,.073,-.47,.48,.58,.074)
  box(desk,0x6f7b83,0,.32,.178,1.61,.071,.51)
  box(desk,0xc6d1d6,0,.367,.174,1.61,.031,.52)
  for(const side of [-1,1])box(desk,0x434c56,side*.715,-.067,.189,.071,.74,.384)
  // Display back, swivel foot, port recess and task light.
  const offset=i%2?.37:-.334
  box(desk,ink,offset,.422,.216,.28,.062,.17)
  box(desk,ink,offset,.526,.203,.057,.211,.046)
  box(desk,ink,offset,.692,.163,.478,.292,.062).rotation.x=-.127
  box(desk,0x434b54,offset,.671,.211,.228,.111,.058)
  box(desk,0xe7c673,offset+.192,.58,.222,.016,.008,.011)
  box(desk,linen,-offset,.389,.166,.213,.011,.294).rotation.y=.26
  if(i%2)rod(desk,0xc5d7de,V(-.56,.383,.18),V(-.56,.507,.18),.042,.048,8)
  loft(person,shirt,[[-.19,.174,.141],[.149,.187,.159],[.407,.222,.141,0,.052],
   [.472,.183,.119,0,.062],[.501,.087,.082,0,.076]],12)
  rod(person,skin,V(0,.466,.079),V(0,.589,.115),.066,.061,8)
  const head=group(person,0,.642+.021*Math.sin(i*3.7),.13)
  head.rotation.y=[.29,-.19,.045,.17,-.415][i];head.rotation.x=i===1?.417:.117
  const shape=(c:number,x:number,y:number,z:number,a:number,b:number,d:number)=>{
   mesh(head,ball,c,x,y,z).scale.set(a,b,d)
  }
  shape(skin,0,0,0,.091,.122,.108)
  shape(hair,0,.036,-.036,.099,.106,.098)
  shape(hair,0,.088,.019,.097,.062,.088)
  shape(skin,0,-.014,.101,.019,.029,.024)
  if(i===1||i===4)shape(hair,0,-.034,-.086,.103,.127,.071)
  for(const side of [-1,1]){
   shape(skin,side*.087,-.006,-.009,.017,.031,.019)
   shape(ink,side*.037,.004,.097,i===2?.012:.029,i===2?.007:.016,.009)
   const a=V(.189*side,.392,.049),b=V(.254*side,.316,.294),c=V(.081*side,.32,.486)
   rod(person,shirt,a,b,.086,.069,8);rod(person,shirt,b,c,.071,.042,8)
   mesh(person,ball,skin,c.x,c.y,c.z).scale.set(.051,.039,.069)
   rod(person,ink,V(.083*side,.485,.128),V(0,.258,.204),.008,.007,5)
  }
 }
}
