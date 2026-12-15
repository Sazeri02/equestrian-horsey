import * as T from 'three'
import {canvasTexture,mesh,rand} from './mesh'

// An original two-colour bascule for the judges' gallery. The horse and
// the cladding share one paint layer so seams stay put at the far rail.
function mural(ctx:CanvasRenderingContext2D){
 ctx.save()
 ctx.translate(1355,83)
 ctx.scale(1.08,1.08)
 const navy='#112445',light='#ffdf82'
 function paint(ink:string,d:string){
  ctx.fillStyle=ink
  ctx.fill(new Path2D(d))
 }
 // Far legs, then croup and neck, then the highlight ribbons.
 paint('#384059','M216 243 Q185 291 117 309 L47 371 L24 372 L14 398 L53 393 L69 370 L144 328 Q203 315 250 268Z M382 206 Q422 210 475 227 L430 295 L397 297 L405 274 L425 269 L441 243 L348 261Z')
 paint(navy,`M209 176 C136 140 97 239 9 202 Q32 229 73 225 L32 244
 C120 251 137 174 190 204 Q164 221 167 263 L128 343 L39 420
 L14 421 L6 452 L46 448 L62 426 L158 365 Q187 301 244 285
 Q300 296 349 260 Q380 250 412 254 L359 303 L341 303 L326 333
 L366 326 L382 305 L454 255 Q462 233 392 218
 Q420 185 423 135 Q448 175 485 168 L524 197 L548 187 L553 166
 L513 108 Q508 90 484 77 L480 45 L455 66
 Q404 46 315 87 L337 86 Q284 121 252 117 L273 134 L221 141
 L252 154 Q233 171 209 176Z`)
 paint(light,'M190 225 Q233 154 300 204 Q247 176 190 225 M260 167 Q333 76 434 82 Q320 104 296 166Z M355 207 Q411 185 406 132 Q403 170 355 190Z M437 122 Q452 161 481 147 Q457 168 437 122 M483 104 L500 112 L488 114Z M535 162 L543 174 L535 172Z M109 224 Q160 167 201 191 Q155 178 109 224')
 ctx.restore()
}

export function fascia(sc:T.Scene,low:boolean){
 function face(name:string,w:number,h:number,y:number,z:number,map:T.CanvasTexture){
  const o=mesh(sc,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.78}),0,y,z)
  o.name=name
  o.castShadow=o.receiveShadow=false
 }
 const scale=low?.5:1
 const wall=canvasTexture(2048*scale,666*scale,ctx=>{
  ctx.scale(scale,scale)
  const shade=ctx.createLinearGradient(0,0,0,666)
  shade.addColorStop(0,'#945522');shade.addColorStop(.25,'#eaa623')
  shade.addColorStop(.46,'#ffca32');shade.addColorStop(.91,'#f6b926');shade.addColorStop(1,'#b77b29')
  ctx.fillStyle=shade;ctx.fillRect(0,0,2048,666)
  mural(ctx)
  const r=rand(487)
  for(let x=0;x<2048;x+=128)for(let y=0;y<666;y+=111){
   ctx.fillStyle='rgba(98,46,8,'+r()*.055+')'
   ctx.fillRect(x,y,128,111)
   ctx.fillStyle='rgba(46,23,9,.28)'
   ctx.fillRect(x,y,1,111);ctx.fillRect(x,y,128,1)
   ctx.fillStyle='rgba(255,250,206,.27)'
   ctx.fillRect(x+1,y+1,1,110);ctx.fillRect(x+1,y+1,127,1)
  }
 })
 face('Judges gallery mural',14.98,4.88,2.44,-65.869,wall)
 const band=canvasTexture(2048*scale,128*scale,ctx=>{
  ctx.scale(scale,scale)
  ctx.fillStyle='#125eac';ctx.fillRect(0,0,2048,128)
  ctx.textAlign='center';ctx.fillStyle='#f5f9fc';ctx.font='bold 68px sans-serif'
  ctx.fillText('ATHENS',856,89,286);ctx.fillText('2004',1192,89)
  for(const side of [-1,1]){
   ctx.save();ctx.translate(1024,0);ctx.scale(side,1)
   for(let i=0;i<3;i++){
    ctx.lineWidth=6
    ctx.strokeStyle=['#549ad2','#ffcc58','#8ad2ef'][i]
    ctx.beginPath();ctx.moveTo(394,44+i*16)
    ctx.bezierCurveTo(555,131+i*9,785,-43+i*23,1024,37+i*24)
    ctx.stroke()
   }
   ctx.restore()
  }
 })
 face('Athens balcony fascia',15.64,.956,5.49,-63.86,band)
}
