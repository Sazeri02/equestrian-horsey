import type {Group} from 'three'
import type {Patron} from './terrace'
import {box,group,rand} from './mesh'

// The south rail faces -Z. Leave room at the gate for the projecting
// lintel and at the opposite end for the steps and corner mast.
export function collectingRing(root:Group,start:number,finish:number,low:boolean,night:boolean,people:Patron[]){
 const right=start>-45
 const span=finish-start-4
 if(span<4)return
 const centre=(start+finish)/2
 const base=group(root,centre,0,0)
 const azure=0x1661ac,cobalt=0x0a407e,ink=0x172e4b,chrome=0xb3c2cc,linen=0xf4f1df
 const seed=rand(right?73539:31841)
 const count=Math.ceil(span/6.7),bay=span/count
 const direction=right?1:-1
 const deckWidth=(span>22?2:1)*bay
 const deckX=direction*(deckWidth-span)/2
 // Dark reveals beneath the coping and coloured modular scrims. The
 // upper edge steps down at the access door beyond the viewing deck.
 for(let i=0;i<count;i++){
  const u=direction*((i+.5)*bay-span/2)
  const high=i*bay<deckWidth-.1
  const h=high?(right?5.56:4.75):i%5===3?2.97:3.78
  const tone=high?azure:i%5===3?ink:i%3===2?0xe5ab30:0x1d70b3
  box(base,cobalt,u,h/2,-8.58,bay,h,1.31)
  box(base,tone,u,h*.5,-7.89,bay-.039,h-.15,.13)
  box(base,chrome,u,h-.033,-8.1,bay,.126,.84)
  box(base,ink,u,h-.158,-7.794,bay,.084,.097)
  if(high){
   for(let k=0;k<3;k++){
    box(base,k===1?0x4b9ad2:0x337ebf,u+.49*(k-1),h-1.14,-7.789,.291,1.36,.081).rotation.z=-.72
   }
  }else{
   box(base,0x233b52,u,1.71,-7.733,bay-.31,1.83,.33)
   for(let k=0;k<3;k++){
    const x=u+(k-1)*(bay-.37)/3
    box(base,[0x496574,0x50626b,0x355261][(i+k)%3],x,1.94,-7.55,(bay-.57)/3,1.18,.098)
    box(base,0x8eacbc,x,2.26,-7.464,(bay-.57)/3,.049,.12)
   }
   box(base,ink,u,2.695,-6.73,bay,.137,2.83)
   box(base,linen,u,2.887,-6.73,bay-.024,.104,3.11).rotation.x=.096
   box(base,linen,u,2.649,-5.191,bay-.028,.224,.075)
   box(base,chrome,u-direction*(bay/2-.07),1.33,-5.42,.119,2.66,.12)
   if(!low)box(base,ink,u,.79,-6.96,bay-.47,.195,1.55)
  }
 }
 const deck=group(base,deckX,0,0)
 const levels=deckWidth>7?2:1
 for(let tier=0;tier<levels;tier++){
  const top=1.11+tier*.76,front=-3.88-tier*1.78
  box(deck,cobalt,0,top/2,front-.92,deckWidth,top,1.84)
  box(deck,0x76838c,0,top-.07,front-.93,deckWidth+.08,.14,1.88)
  box(deck,ink,0,top-.169,front,deckWidth,.095,.14)
  for(const h of [.53,1.063]){
   box(deck,chrome,0,top+h,front,deckWidth+.132,.059,.074)
   for(const j of [-1,1])box(deck,chrome,j*deckWidth/2,top+h,front-.9,.075,.062,1.84)
  }
  const rails=Math.ceil(deckWidth/1.7)
  for(let j=0;j<=rails;j++)box(deck,linen,deckWidth*(j/rails-.5),top+.49,front,.076,1.21,.079)
  for(const j of [-1,1])box(deck,chrome,j*deckWidth/2,top+.49,front-1.78,.081,1.21,.081)
  const places=Math.floor((deckWidth-.55)/.762)
  for(let j=0;j<places;j++){
   if(j>1&&seed()<.18)continue
   const offset=(j-(places-1)/2)*.762+.115*(seed()-.5)
   const x=-(centre+deckX+offset)
   const z=60-front+.64+.27*seed()
   people.push({x,y:top,z,yaw:Math.PI+x*.009+.34*(seed()-.5),
    size:.895+.167*seed(),width:.89+.164*seed(),kind:Math.floor(8*seed()),
    shirt:seed()<.64?1:seed()<.82?0:2,phase:seed()*2*Math.PI,
    lean:.036+.128*seed(),shade:(night?.68:.97)*(tier?.8:1)*(.77+.29*seed()),row:5+tier,rise:.46})
  }
 }
}

// The collecting yard continues beyond the arch. The first four metres
// share the white rails of the main enclosure. Keep an open central lane.
export function collectingLane(g:Group,low:boolean){
 const chalk=0xe5e4da,edge=0x918679,steel=0x778184,navy=0x15366b
 box(g,0xbab39f,0,-.024,-14,9.36,.055,28)
 box(g,0x8d877c,0,.01,-5.42,5.64,.026,3.1)
 box(g,0xaca594,0,.009,-3.64,5.64,.016,.5)
 for(let j=0;j<10;j++){
  const z=-7.99-j*2.11
  box(g,j%3===2?0xcabfa8:0xccc3ae,0,.008,z,5.58,.021,2.072)
 }
 for(const side of [-1,1]){
  box(g,edge,side*2.947,.064,-15.96,.264,.128,24)
  box(g,0x686759,side*3.51,.213,-16,1.08,.43,23.91)
  box(g,0x2b4425,side*3.51,.725,-16,1.007,.75,23.89)
  const leaf=rand(7125+side)
  for(let i=0;i<39;i++){
   const z=-4.39-i*.61
   const h=.41+leaf()*.32
   const hedge=box(g,[0x647343,0x506732,0x6a7b42,0x4b622c][Math.floor(4*leaf())],side*3.53,.948+h*.31,z,.978,h,.79)
   hedge.rotation.set(.18*(leaf()-.5),.145*(leaf()-.5),.19*(leaf()-.5))
  }
  for(let i=0;i<=11;i++){
   const z=-7.15-1.86*i
   box(g,chalk,side*2.81,.63,z,.139,1.26,.14)
   if(!low)box(g,steel,side*2.81,1.27,z,.174,.051,.174)
  }
  for(const y of [.44,.85,1.18])box(g,chalk,side*2.81,y,-17.33,.093,.091,20.7)
  box(g,navy,side*4.52,1.52,-17.66,.21,3.08,21.19)
  for(let i=0;i<8;i++){
   const z=-8.44-i*2.62
   box(g,i%3?0x1b589f:0x1565b4,side*4.38,1.5,z,.14,2.93,2.594)
   box(g,steel,side*4.27,1.54,z+1.3,.129,3.14,.16)
   if(i%3===0){
    box(g,chalk,side*4.29,3.99,z,.117,2.2,.111)
    box(g,navy,side*4.13,4.997,z,.59,.147,.68)
    box(g,0xffeca3,side*3.98,4.9,z,.369,.073,.534)
   }
  }
 }
 // Cross aisle and a covered service bay behind the far barrier.
 box(g,navy,0,1.86,-31.66,15.24,3.72,3.19)
 box(g,0x385977,0,2.025,-30,14.61,1.72,.17)
 for(let j=-4;j<=4;j++)box(g,chalk,j*1.71,1.86,-29.91,.103,3.75,.137)
 box(g,0x404750,0,3.67,-30.54,15.47,.224,5.95)
 box(g,chalk,0,3.877,-30.54,15.75,.193,6.01)
}
