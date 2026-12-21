import {stops} from '../content/circuit'
import {enclosure} from './perimeter'
import {arenaLight} from './arena-light'
import type {Course} from '../content/courses'
import type {Vector3} from 'three'

// Project the timber onto the same ground map used by the pressed
// footing. Coordinates in metres, with the field on the positive Z
// side of each fence. A split run leaves the collecting gate open.
export function railShade(ctx:CanvasRenderingContext2D,c:Course,sun:Vector3){
 const site=c.circuit?.site??0
 const room=stops[site].scene
 if(c.night||room==='hall'||sun.y<=0)return
 const light=arenaLight(site,false)
 const dx=-sun.x/sun.y,dz=-sun.z/sun.y
 ctx.save()
 ctx.strokeStyle='#10181b'
 ctx.lineCap='butt'
 const stroke=(x:number,y:number,u:number,v:number,width:number,opacity:number)=>{
  ctx.lineWidth=width
  ctx.globalAlpha=opacity
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a)
  const across=cs*dx-sn*dz,inside=sn*dx+cs*dz
  if(inside<=0)continue
  const d=side%2?45:60
  ctx.save()
  ctx.translate(-sn*d,-cs*d);ctx.rotate(-a)
  for(const {start,finish,posts} of enclosure(side,c.g[0].p[0])){
   const pitch=(finish-start)/posts
   for(let j=0;j<=posts;j++){
    const x=start+j*pitch
    const irradiance=light(cs*x-sn*(d-.6),-sn*x-cs*(d-.6))
    const opacity=.36*Math.max(.14,Math.min(1,(irradiance-.48)*2))*(room==='glass'?.47:room==='iron'?.55:1)
    const h=site===0?1.39:1.226
    stroke(x,-.173,x+across*h,inside*h-.173,.223,.27*opacity)
    stroke(x,-.173,x+across*h,inside*h-.173,.14,.72*opacity)
    if(j===posts)break
    for(const y of [.312,.696,1.08]){
     const z=inside*y-.1,u=x+across*y
     const width=.088+.094*inside
     stroke(u,z,u+pitch,z,width+.064*y,.34*opacity)
     stroke(u,z,u+pitch,z,width,.70*opacity)
    }
   }
  }
  ctx.restore()
 }
 ctx.restore()
}
