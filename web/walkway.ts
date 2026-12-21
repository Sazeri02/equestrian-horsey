import {mastShade} from './mast'
import * as T from 'three'
import {canvasTexture,rand} from './mesh'
import {stops} from '../content/circuit'
import {arenaLight} from './arena-light'
import type {Course} from '../content/courses'

type Run={start:number,finish:number,posts:number,pitch:number,count:number}
type Layout=(side:number,entry:number)=>Run[]

// One strip per side of the ring. The gate breaks the mesh and paint,
// so no length of paved surface crosses the horse passage.
export function walkway(sc:T.Scene,c:Course,sun:T.Vector3,low:boolean,layout:Layout){
 const site=c.circuit?.site??0,room=stops[site].scene
 const indoor=room==='glass'||room==='hall'
 const daylight=!c.night&&!indoor&&sun.y>0
 const step=low?16:28,width=step*122,height=step*20
 const positions:number[]=[],uv:number[]=[],indices:number[]=[]
 const gravel=rand(5374)
 const seed=rand(231450+site),light=arenaLight(site,c.night)
 const mast=mastShade(site,c.night)
 const map=canvasTexture(width,height,ctx=>{
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,d=i%2?45:60,s=Math.sin(a),b=Math.cos(a)
   const across=daylight?-(b*sun.x-s*sun.z)/sun.y:0
   const inside=daylight?-(s*sun.x+b*sun.z)/sun.y:0
   const offset=i*5+.6
   const point=(x:number,t:number)=>{
    positions.push(b*x-s*(d+t),-.005,s*-x-b*(d+t))
    uv.push((x+61)/122,1-(offset+t)/20)
   }
   ctx.save()
   ctx.scale(step,step);ctx.translate(61,offset)
   for(const {start,finish,posts,pitch,count} of layout(i,c.g[0].p[0])){
    const span=finish-start,idx=positions.length/3
    point(start,0);point(finish,0);point(start,3.74);point(finish,3.74)
    indices.push(idx,idx+1,idx+2,idx+2,idx+1,idx+3)
    ctx.save();ctx.beginPath();ctx.rect(start-.18,-.23,span+.36,4.2);ctx.clip()
    // Cut joints, aggregate and the line of wear from the press lane.
    const tiles=Math.ceil(span/2.15),run=span/tiles
    for(let n=0;n<tiles;n++){
     const x=start+n*run
     const illumination=light(b*x-s*(d-.7),-s*x-b*(d-.7))
     const value=(indoor?139:162)*(daylight&&site!==0&&site!==1?.44+.56*illumination:1)
     for(let j=0;j<3;j++){
      const v=Math.round(value+seed()*13)
      ctx.fillStyle='rgb('+v+','+(v-4)+','+(v-(indoor?6:14))+')'
      ctx.fillRect(x-.04,j*1.25-.04,run+.08,1.33)
     }
    }
    for(let n=1;n<tiles;n++){
     ctx.fillStyle='#2a24203e';ctx.fillRect(start+n*run,0,.031,3.74)
     ctx.fillStyle='#ffefdb45';ctx.fillRect(start+n*run+.035,0,.026,3.74)
    }
    ctx.fillStyle='#30292538'
    for(let j=1;j<=2;j++)ctx.fillRect(start,j*1.25,span,.029)
    for(let n=0;n<span*(low?46:109);n++){
     ctx.fillStyle=n%3?'#251d1519':'#ffffff34'
     ctx.fillRect(start+span*seed(),3.74*seed(),.024+.049*seed(),.042)
    }
    const wash=ctx.createLinearGradient(0,0,0,3.74)
    for(const [at,alpha] of [[0,.34],[.13,.025],[.42,.104],[.59,.07],[.792,.23],[1,.66]]){
     wash.addColorStop(at,'rgba(28,24,21,'+alpha+')')
    }
    ctx.fillStyle=wash;ctx.fillRect(start,0,span,3.74)
    // The narrow gravel drain under the Athens fence sits flush
    // with the paving. Keep its noise independent of the tile seed.
    if(site===0){
     ctx.fillStyle='#52493f';ctx.fillRect(start,-.08,span,.472)
     for(let j=0;j<span*step*9;j++){
      ctx.fillStyle=['#211d1cab','#968778ae','#c7ad8888','#786559de'][j%4]
      ctx.fillRect(start+gravel()*span,gravel()*.377,.029+gravel()*.077,.018+gravel()*.044)
     }
     ctx.fillStyle='#292828';ctx.fillRect(start,.39,span,.055)
     ctx.fillStyle='#c9bba8';ctx.fillRect(start,.444,span,.023)
     for(let j=0;j<=posts;j++){
      const u=start+span*j/posts
      const contact=ctx.createRadialGradient(u,.173,.072,u,.173,.332)
      contact.addColorStop(0,'rgba(16,14,13,.92)')
      contact.addColorStop(.49,'rgba(25,21,18,.39)')
      contact.addColorStop(1,'rgba(25,21,18,0)')
      ctx.fillStyle=contact;ctx.fillRect(u-.34,-.18,.68,.7)
     }
    }
    // The canvas measures depth outwards, opposite to local Z.
    if(daylight){
     const strength=room==='iron'?.18:.37
     ctx.fillStyle='rgba(25,30,38,'+strength+')'
     for(const y of [.312,.696,1.08]){
      const band=.088+.094*Math.abs(inside)
      ctx.fillRect(start+across*y,.1-inside*y-band/2,span,band)
     }
     ctx.lineWidth=.15;ctx.strokeStyle=ctx.fillStyle;ctx.beginPath()
     for(let j=0;j<=posts;j++){
      const u=start+span*j/posts
      ctx.moveTo(u,.173);ctx.lineTo(u+1.25*across,.173-1.25*inside)
     }
     ctx.stroke()
     // The lower edge of the printed apron hangs above the paving.
     if(inside>0)for(let j=0;j<count;j++){
      const x=start+j*pitch+.036
      ctx.beginPath()
      for(const [u,v] of [[0,.221],[pitch-.072,.221],[pitch-.072,1.681],[0,1.681]]){
       ctx.lineTo(x+u+across*v,2.96-v*inside)
      }
      ctx.closePath();ctx.fill()
     }
    }
    // Continue the field penumbra across the paving independently
    // of tile joints. In Athens it cuts across the positive X side.
    if(daylight&&site===0&&i===3){
     ctx.fillStyle='#213752'
     for(let k=0;k<span*step;k++){
      const z=start+(k+.5)/step
      const loss=1-light(d,z)
      if(loss<=0)continue
      ctx.globalAlpha=.91*loss
      ctx.fillRect(start+k/step,-.18,1/step,4.1)
     }
     ctx.globalAlpha=1
    }
    // Sample the same tapered pole where its shadow crosses the paved lane.
    // No canvas readback or extra layer on the field.
    if(daylight&&(inside>0||site===1&&i===0)){
     ctx.fillStyle='#151f28'
     const pitch=1/step
     for(let j=0;j<3.74*step;j++){
      const t=(j+.5)*pitch
      for(let k=0;k<span*step;k++){
       const x=start+(k+.5)*pitch
       const u=b*x-s*(d+t),v=-s*x-b*(d+t)
       const shade=mast(u,v)
       if(site===1){
        if(u>-33)continue
        const amount=Math.max(shade,1-light(u,v))
        if(amount<=0)continue
        ctx.globalAlpha=1.02*amount
       }else{
        if(shade<=0)continue
        ctx.globalAlpha=.72*Math.max(0,shade+light(u,v)-1)
       }
       ctx.fillRect(x-pitch/2,t-pitch/2,pitch,pitch)
      }
     }
     ctx.globalAlpha=1
    }
    ctx.fillStyle='#282c2f'
    for(let x=start+.2;x<finish-.12;x+=.155)ctx.fillRect(x,2.59,.083,.074)
    ctx.restore()
   }
   // Under each diagonal cloth return the neighbouring strips leave
   // a triangular opening. Mirror the paving UVs about the end joint.
   if(i%2)for(const sign of [-1,1]){
    const begin=positions.length/3
    point(sign*60,0);point(sign*60,3.74);point(sign*63.74,0)
    uv[uv.length-2]=(61+sign*56.26)/122
    if(sign===1)indices.push(begin,begin+2,begin+1)
    else indices.push(begin,begin+1,begin+2)
   }
   ctx.restore()
  }
 })
 map.anisotropy=low?2:8
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const deck=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.92}))
 deck.name='Press walkway'
 sc.add(deck)
}
