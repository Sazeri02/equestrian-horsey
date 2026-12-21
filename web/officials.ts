import * as T from 'three'
import {V,box,group,loft,mesh,rod} from './mesh'

// Judges sit on the covered balcony. Faces and desks turn separately
// so the people at the ends can look towards the centre of the ring.
export function jury(g:T.Group,low:boolean){
 const ball=new T.SphereGeometry(1,low?7:12,low?5:8)
 for(let i=0;i<5;i++){
  const j=i-2,x=j*2.526+[.52,-.51,.64,-.66,.57][i]
  const desk=group(g,x,6.14,-65.09)
  official(desk,ball,i,-.115*j)
 }
}

export function official(desk:T.Group,ball:T.SphereGeometry,i:number,angle:number,width=1.61,screenSpacing=1){
  const ink=0x17202c,linen=0xe4e8e8
  const person=group(desk,0,.105,-.343)
  person.rotation.y=angle
  const shirt=[0x688dac,linen,0x2b3952,0xabbdd5,width<1.5?0x335d77:linen][i]
  const skin=[0xbb7d53,0xe4ae83,0xcc9266,0x8f5f42,0xd6a07b][i]
  const hair=[0x372623,0x37241b,0x93877b,0x231919,0x69513a][i]
  box(desk,ink,0,.073,-.47,.48,.58,.074)
  box(desk,0x6f7b83,0,.32,.178,width,.071,.51)
  box(desk,0xc6d1d6,0,.367,.174,width,.031,.52)
  for(const side of [-1,1])box(desk,0x434c56,side*(width/2-.09),-.067,.189,.071,.74,.384)
  // Display back, swivel foot, port recess and task light.
  const offset=(i%2?.37:-.334)*(width<1.5?.87:1)*screenSpacing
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
  if(width<1.5){
   shape(0x77443a,0,-.053,.096,.029,.006,.004)
   shape(skin,0,-.077,.059,.059,.041,.047)
   if(i===4)shape(hair,0,.023,-.139,.066,.062,.071)
   if(i!==2)rod(head,ink,V(-.016,.006,.109),V(.016,.006,.109),.004,.004,5)
   loft(person,linen,[[.46,.115,.098,0,.079],[.486,.104,.095,0,.076],[.521,.076,.076,0,.079]],9)
   box(person,0xf8f7f0,0,.302,.19,.071,.092,.009)
   box(person,0x1864a1,0,.331,.196,.066,.019,.007)
  }
  for(const side of [-1,1]){
   shape(skin,side*.087,-.006,-.009,.017,.031,.019)
   shape(ink,side*.037,.004,.097,i===2?.012:.029,i===2?.007:.016,.009)
   if(width<1.5){
    if(i!==2){
     rod(head,ink,V(.056*side,.011,.095),V(.086*side,.013,.002),.004,.004,5)
     shape(0x495260,side*.036,.011,.106,.022,.007,.004)
    }
    rod(person,0x214563,V(.091*side,.48,.14),V(.018*side,.348,.193),.009,.008,5)
    shape(hair,side*.038,.036,.099,.029,.006,.009)
   }
   const a=V(.189*side,.392,.049),b=V(.254*side,.316,.294),c=V(.081*side,.32,.486)
   rod(person,shirt,a,b,.086,.069,8);rod(person,shirt,b,c,.071,.042,8)
   mesh(person,ball,skin,c.x,c.y,c.z).scale.set(.051,.039,.069)
   rod(person,ink,V(.083*side,.485,.128),V(0,.258,.204),.008,.007,5)
  }
}

// Three positions beyond C. The reader and the recording official share
// a sill but have independent seats, displays and sight lines. All posts,
// clerestory slats, panels and desks are baked with the grandstand.
export function judgesBoxes(g:T.Group,low:boolean){
 const ink=0x203753,sill=0xdddccf,pale=0xf8f6e9,trim=0x446480
 const ball=new T.SphereGeometry(1,low?6:10,low?5:7)
 for(const side of [-1,0,1]){
  const house=group(g,8*side,0,-65)
  house.rotation.y=-side*.214
  box(house,0x554f44,0,.114,0,2.96,.227,2.28)
  box(house,0x91938b,0,.288,0,3.05,.153,2.39)
  box(house,0x343a38,0,.412,0,2.94,.102,2.32)
  box(house,0x415463,0,1.426,-1.09,2.93,2.03,.09)
  box(house,0x132c45,0,1.774,-1.036,2.78,1.166,.052)
  box(house,0x516475,0,2.226,-.966,2.81,.05,.096)
  for(const x of [-.87,0,.87])box(house,0x374553,x,1.79,-.992,.037,1.047,.059)
  for(const x of [-.918,.431])box(house,0x937c66,x,2.187,-.945,.365,.024,.044)
  for(const hand of [-1,1]){
   const x=hand*1.429
   box(house,trim,x,.862,0,.092,.845,2.25)
   box(house,0x354458,x,1.798,-.691,.066,1.13,.81)
   box(house,sill,x,1.24,0,.166,.084,2.36)
   box(house,sill,x,2.367,0,.155,.155,2.38)
   for(const z of [-1.1,-.259,1.11]){
    box(house,pale,x,1.411,z,.091,2.1,.094)
    if(!low)box(house,0x7e8a8e,x*.965,1.413,z-.04,.031,2.003,.028)
   }
   for(const z of [-1.214,1.214])rod(house,trim,V(x,2.139,z*.891),V(x,2.436,z*1.18),.029,.029,6)
   // Small pair of steps at the side door.
   if(hand===1)for(let i=0;i<2;i++)box(house,0x979a95,1.67+.236*i,.203-i*.076,.326,.31,.369-i*.152,.84)
   const index=[[1,2],[0,3],[4,1]][side+1][hand===1?1:0]
   const desk=group(house,.671*hand,.96,.603)
   desk.name='Scoring desk'
   official(desk,ball,index,-.083*hand,1.31)
  }
  // Pine slats below the front counter. The projecting ledge leaves a
  // dark line along the boards even at the far end of the arena.
  box(house,0x788897,0,.848,1.084,2.847,.811,.083)
  const boards=low?8:16
  for(let i=0;i<boards;i++){
   const w=2.792/boards
   box(house,i%3===1?0xe7e7df:sill,(i+.5-boards*.5)*w,.862,1.134,w-.014,.729,.052)
  }
  for(const y of [.482,1.193])box(house,ink,0,y,1.159,2.885,.071,.064)
  box(house,pale,0,1.272,1.137,3.047,.075,.217)
  box(house,trim,0,2.355,1.102,2.93,.125,.086)
  box(house,0xc9c7b8,0,2.471,0,3.425,.092,3.01)
  box(house,ink,0,2.546,0,3.537,.078,3.126)
  for(const d of [-1,1]){
   const pitch=d*.246
   box(house,0x335576,d*.879,2.806,0,1.84,.099,3.112).rotation.z=-pitch
   for(const z of [-1.564,1.564])
    box(house,pale,d*.885,2.802,z,1.846,.102,.067).rotation.z=-pitch
   if(!low)for(let j=-4;j<=4;j++)
    box(house,0x456a85,d*.883,2.858,j*.36,1.837,.023,.038).rotation.z=-pitch
  }
  for(let j=0;j<5;j++)box(house,0x4d7390,0,2.611+.085*j,1.474,3.12-.67*j,.088,.061)
  box(house,0x1c3d58,0,.839,1.188,.876,.179,.033)
  box(house,0xbda36f,0,.904,1.207,.873,.015,.011)
  for(let j=-3;j<=3;j++){
   const sprig=group(house,.093*j,.83+.004*j*j,1.21)
   for(const d of [-1,1])mesh(sprig,ball,0xbda36f,.018*d,.012*d,0).scale.set(.032,.011,.006)
  }
  box(house,ink,0,3.063,0,.119,.075,3.217)
 }
}
