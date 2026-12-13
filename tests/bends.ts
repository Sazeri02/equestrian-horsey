import * as T from 'three'
import {landmarks} from '../web/limb'

// Measure the final rendered matrices, including any departure from
// expected segment lengths. Angles are internal, with 180° straight.
export function measureLeg(bones:T.Bone[],i:number){
 const bind=landmarks(i),m=bones.slice(3+i*4,7+i*4)
 const points=bind.map((p,j)=>p.clone().applyMatrix4(m[Math.min(j,3)].matrixWorld))
 const shift=1000*points[0].distanceTo(bind[0].clone().applyMatrix4(bones[0].matrixWorld))
 const angles=points.slice(1,4).map((p,k)=>points[k].clone().sub(p).angleTo(points[k+2].clone().sub(p))*180/Math.PI)
 const error=Math.max(...points.slice(1).map((p,k)=>Math.abs(p.distanceTo(points[k])-bind[k+1].distanceTo(bind[k]))))*1000
 return {angles,error,shift,points,limit:i%2?220:80}
}
export function jointView(ctx:CanvasRenderingContext2D,bones:T.Bone[],project:(v:T.Vector3)=>readonly [number,number],colors:string[],labels:string[],choice:string){
 ctx.save()
 const measures=labels.map((_,i)=>measureLeg(bones,i))
 for(const i of [0,1,2,3]){
  if(choice==='near'&&i<2||choice==='far'&&i>=2)continue
  const {points,error,shift,angles,limit}=measures[i]
  const line=points.map(project)
  ctx.beginPath()
  for(const p of line)ctx.lineTo(...p)
  ctx.strokeStyle='#081629a8';ctx.lineWidth=5;ctx.stroke()
  ctx.lineWidth=2;ctx.strokeStyle=colors[i];ctx.stroke()
  for(const [x,y] of line){
   ctx.fillStyle='#0b1928';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.stroke()
  }
  const x=i%2?764:12,y=i<2?56:363
  ctx.fillStyle='#0c1d32eb';ctx.fillRect(x,y,184,121)
  ctx.font='bold 14px monospace';ctx.fillStyle=colors[i]
  ctx.fillText(labels[i]+'   '+(i%2?'FORE':'HIND'),x+10,y+19)
  const fields=i%2?['Elbow','Carpus','Fetlock']:['Stifle','Hock','Fetlock']
  ctx.font='13px monospace';ctx.fillStyle='#f9fbff'
  fields.forEach((field,j)=>ctx.fillText(field.padEnd(13)+angles[j].toFixed(1)+'°',x+10,y+39+17*j))
  ctx.fillStyle=shift>limit||error>.01?'#ff7e76':'#b6cddf'
  ctx.fillText('Slide '+Math.round(shift)+' / '+limit+' mm',x+10,y+92)
  ctx.fillText('Length Δ '+error.toFixed(3)+' mm',x+10,y+110)
 }
 ctx.restore()
 return measures.map(({points,...m})=>m)
}
