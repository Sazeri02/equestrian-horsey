import {Box3,Scene,Vector3} from 'three'
import {obstacle,field,letters} from '../web/venue'
import {schooling,intro,ring,dressage,label} from '../content/courses'
import {gameView} from '../web/scene'
import {radii} from '../web/planner'
const base=document.createElement('base');base.href='/';document.head.append(base)
const view=await gameView(document.getElementById('arena') as HTMLCanvasElement)
function survey(){
 const surfaces=[]
 for(const c of [schooling,dressage('test','Schooling')]){
  view.prepare(c)
  let size=new Box3().setFromObject(view.scene.getObjectByName('Competition surface')!).getSize(new Vector3())
  surfaces.push([size.x,size.z])
 }
 const rails=[]
 for(const c of [intro,schooling,...ring]){
  for(const [i,g] of c.g.entries()){
   if(g.k!==1)continue
   const {local,parts}=obstacle(new Scene(),c,g,i)
   local.updateWorldMatrix(true,true)
   for(let [plane,p] of parts.entries()){
    const bb=new Box3().setFromObject(p,true),a=bb.getCenter(new Vector3())
    const base=field(c,a.x,a.z),centre=a.y-base,top=bb.max.y-base
    const nominal=g.h-(!plane&&g.l?.11:0)
    rails.push({id:c.id,fence:label(g),plane,nominal,centre,top,span:Math.hypot(a.x-g.p[0],a.z+g.p[1])})
   }
  }
 }
 const slow=radii(schooling.route,6,0),fast=radii(schooling.route,10,0)
 return {surfaces,letters,rails,tight:[slow.tight.filter(Boolean).length,fast.tight.filter(Boolean).length]}
}
Object.assign(window,{survey})
