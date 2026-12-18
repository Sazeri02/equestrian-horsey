import * as T from 'three'
import {architecture} from '../web/architecture'
import {surfaceView} from '../web/surface-view'
import {stops} from '../content/circuit'
function check(ok:unknown,message="Gallery check failed"){if(!ok)throw Error(message)}
import {withDetail} from '../web/mesh'

// Compare to a conservative triangle-by-triangle reference, including
// wide shared vertex pools, camera cuts, tall crops and reverse seeks.
const box=new T.Box3(),v=new T.Vector3(),projection=new T.Matrix4(),frustum=new T.Frustum()
let wide=0,views=0,total=0,skipped=0
for(const gpu of [false,true])for(const [site,city] of stops.entries())for(const low of [true,false]){
 const scene=new T.Scene(),view=surfaceView()
 const shell=withDetail(low,()=>architecture(scene,site,false))
 const parts=shell.children.filter((o):o is T.Mesh=>o instanceof T.Mesh)
 check(shell.userData.galleryShell&&parts.length)
 const original=parts.map(p=>p.geometry)
 const cam=new T.PerspectiveCamera(47,16/9,.04,850)
 if(gpu)cam.coordinateSystem=T.WebGPUCoordinateSystem
 const counts=[]
 for(const [x,z,angle,zoom] of [[0,37,0,1],[24,-18,-.8,1.6],[-34,32,1.7,1],[0,-31,3.1,3],[0,37,0,1]]){
  cam.position.set(x,2,z)
  cam.lookAt(x+Math.sin(angle),2.1,z-Math.cos(angle))
  cam.aspect=zoom>1?.61:16/9
  cam.zoom=zoom
  cam.updateProjectionMatrix()
  view.begin(scene,cam,true,gpu)
  let kept=0
  try{
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),cam.coordinateSystem)
   for(const [j,m] of parts.entries()){
    const g=original[j],idx=g.index!,p=g.attributes.position
    const order=m.geometry.index!,limit=m.visible?m.geometry.drawRange.count:0
    if(m.visible)check(order.array.constructor===idx.array.constructor)
    if(idx.array instanceof Uint32Array)wide++
    let next=0
    for(let i=0;i<idx.count;i+=3){
     total++
     if(next<limit&&idx.getX(i)===order.getX(next)&&idx.getX(i+1)===order.getX(next+1)&&idx.getX(i+2)===order.getX(next+2)){
      next+=3;kept++;continue
     }
     box.makeEmpty()
     for(let k=i;k<i+3;k++)box.expandByPoint(v.fromBufferAttribute(p,idx.getX(k)))
     check(!frustum.intersectsBox(box),city.city+' omitted visible triangle '+i)
     skipped++
    }
    check(next===limit)
   }
  }finally{view.end()}
  check(parts.every((m,i)=>m.geometry===original[i]&&m.visible))
  counts.push(kept);views++
 }
 check(counts[0]===counts.at(-1))
 console.log(gpu,city.city,low,counts)
}
check(wide>0&&skipped>0&&skipped<total)
export const measurements={wide,views,total,skipped}
