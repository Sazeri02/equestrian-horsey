// The diagram and timing feed share a wall but use different refresh
// rates. Only the large scoreboard texture is rewritten during a ride.
import * as T from 'three'
import type {Course,P} from '../content/courses'
import {canvasTexture} from './mesh'

export function diagram(c:Course,low:boolean){
 const scale=low?.5:1
 return canvasTexture(896*scale,448*scale,ctx=>{
  ctx.scale(scale,scale)
  const paris=c.circuit?.site===5,accent=paris?'#ffc760':'#ff6563'
  ctx.fillStyle=paris?'#142f30':'#1b283a'
  ctx.fillRect(0,0,896,448)
  ctx.fillStyle=paris?'#174641':'#293a52'
  ctx.fillRect(20,26,528,396)
  ctx.strokeStyle='#c8d5ce';ctx.lineWidth=3
  ctx.strokeRect(20,26,528,396)
  const sheet=([x,v]:P)=>[284+4.4*v,224+4.4*x]
  ctx.save();ctx.beginPath();ctx.rect(21,27,526,394);ctx.clip()
  ctx.beginPath()
  for(const p of c.route){
   const [x,y]=sheet(p)
   ctx.lineTo(x,y)
  }
  ctx.lineJoin='round';ctx.strokeStyle='#f3f8ed';ctx.lineWidth=5;ctx.stroke()
  for(const g of c.g){
   const [x,y]=sheet(g.p)
   ctx.save();ctx.translate(x,y)
   ctx.rotate(Math.atan2(g.d[0],g.d[1]))
   ctx.fillStyle=g.k?accent:g.num?'#fdf5d5':'#89ddc0'
   ctx.fillRect(-5,-.5*g.w*4.4-3,10,g.w*4.4+6)
   ctx.restore()
  }
  ctx.restore()
  ctx.fillStyle='#fffbea';ctx.font='bold 62px sans-serif'
  ctx.fillText(paris?'PARIS':'GENÈVE',579,93,285)
  ctx.fillStyle=accent;ctx.fillRect(583,118,274,8)
  ctx.font='bold 38px sans-serif'
  ctx.fillText('PARCOURS',582,193)
  ctx.font='bold 59px sans-serif';ctx.fillStyle='#fffbea'
  ctx.fillText(Math.round(c.len)+' m',580,263,280)
  ctx.fillStyle=accent;ctx.font='bold 38px sans-serif'
  ctx.fillText('OBSTACLES',582,340)
  ctx.fillStyle='#fffbea';ctx.font='bold 59px sans-serif'
  ctx.fillText(String(new Set(c.g.filter(g=>g.k).map(g=>g.num)).size),580,402)
 })
}

// The back of each bay faces north. One draw for the static plans,
// one for the live feed, all screens at the same physical scale.
export function monitors(sc:T.Scene,centres:number[],course:Course,low:boolean,board:T.MeshBasicMaterial){
 for(const live of [false,true]){
  const p:number[]=[],uv:number[]=[],index:number[]=[]
  const w=1.493,h=live?w*218/640:w/2
  for(const [i,x] of centres.entries()){
   if(Boolean(i%2)!==live)continue
   const start=p.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    p.push(x+w-2*u*w,3.33+(2*v-1)*h,72.611)
    uv.push(u,v)
   }
   index.push(start,start+1,start+2,start,start+2,start+3)
  }
  if(!p.length)continue
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  const mat=new T.MeshBasicMaterial({map:live?board.map:diagram(course,low),color:live?0xeeeae3:0xd7d6cc})
  const m=new T.Mesh(g,mat)
  m.name=live?'Results feed':'Course plans'
  sc.add(m)
 }
}
