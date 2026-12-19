import * as T from 'three'
import {canvasTexture,mesh,rand,V} from './mesh'

// Reserve the bottom strip of the same sheet for the moulded handhold.
// The four printed faces retain their whole 0..1 UV square.
const faceHeight=152
function plate(c:CanvasRenderingContext2D,label:string){
 c.fillStyle='#fff';c.fillRect(0,0,256,192)
 c.save()
 c.scale(1,faceHeight/192)
 // The lid shades the recessed plate. A little sand catches on the
 // ledge above the rubber shoe, leaving the centre clean and legible.
 const enamel=c.createLinearGradient(0,0,0,192)
 enamel.addColorStop(0,'#8c959b');enamel.addColorStop(.043,'#d5dbdc')
 enamel.addColorStop(.14,'#fff');enamel.addColorStop(.76,'#fff')
 enamel.addColorStop(.94,'#f7f3eb');enamel.addColorStop(1,'#c8bba3')
 c.fillStyle=enamel;c.fillRect(0,0,256,192)
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+(label.length>2?111:142)+'px sans-serif'
 c.fillStyle='#111f36';c.fillText(label,128,102,212)
 // Small olive sprays below the numerals, in the stadium colours.
 for(const side of [-1,1]){
  c.save()
  c.translate(128,179);c.scale(side,1)
  c.fillStyle='#335e91';c.fillRect(34,-9,68,2)
  c.strokeStyle='#aa772f';c.lineWidth=1.7
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,-1,26,-16);c.stroke()
  for(let i=0;i<3;i++){
   c.fillStyle=i===2?'#bc8c40':'#2a629d'
   c.beginPath();c.ellipse(6+8*i,-5-i*4,5,2,-1.05,0,Math.PI*2);c.fill()
   c.beginPath();c.ellipse(12+7*i,-1-i*3,5,2,-.32,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 for(const x of [14,242])for(const y of [18,174]){
  c.fillStyle='#777d80';c.beginPath();c.arc(x,y,3.6,0,Math.PI*2);c.fill()
  c.fillStyle='#d7dce0';c.beginPath();c.arc(x,y-.8,2.5,0,Math.PI*2);c.fill()
 }
 const r=rand(751*label.charCodeAt(0)+label.charCodeAt(label.length-1))
 c.fillStyle='#81542a5a'
 for(let i=0;i<120;i++)c.fillRect(r()*256,191-21*r()**3,.6+2*r(),.6+1.5*r())
 c.restore()
 // A rolled lip catches the light below the hollow. The adjacent
 // bevels read from a clean part of the sheet outside this strip.
 const hollow=c.createLinearGradient(0,161,0,177)
 hollow.addColorStop(0,'#26334a');hollow.addColorStop(.54,'#6c7990')
 hollow.addColorStop(1,'#dfe5ee')
 c.fillStyle=hollow
 c.beginPath();c.roundRect(93,161,70,16,7);c.fill()
 c.fillStyle='#abb9ca';c.fillRect(0,181,256,2)
 c.fillStyle='#ffffff67'
 for(let i=0;i<17;i++)c.fillRect(90+r()*78,173+5*r(),1+7*r(),.7)
}

export function numberBlock(r:T.Group,label:string,x:number,z:number){
 const ink=canvasTexture(256,192,c=>plate(c,label))
 ink.repeat.y=faceHeight/192
 ink.offset.y=1-ink.repeat.y
 const geometry=casework()
 const m=new T.MeshStandardMaterial({map:ink,vertexColors:true,roughness:.64})
 const block=mesh(r,geometry,m,x,0,z)
 block.name='Fence number '+label
 r.userData.numberFoot=V(x,0,z)
}

// y, half-width, corner cut, finish and brightness on the lower
// edge of each strip. The moulded lid overhangs the shoulder.
const rows=[
 [0,.323,.053,0x24313d,.44],
 [.024,.334,.05,0x273b54,.87],
 [.042,.329,.045,0xd8cdb6,.71],
 [.061,.318,.041,0xfffdf5,.89],
 [.453,.246,.035,0xc1c1b8,.76],
 [.465,.242,.034,0x12213a,.72],
 [.474,.256,.038,0x174c8f,.91],
 [.493,.259,.041,0x2b6fc5,.76],
 [.568,.247,.044,0x4286ce,1],
 [.590,.228,.042,0x154c8b,.92],
 [.581,.207,.038,0x2264a8,1]
]
export function casework(){
 const v:number[]=[],uv:number[]=[],idx:number[]=[],colors:number[]=[]
 const tint=new T.Color()
 function point(row:number,side:number,end:number,corner:boolean,surface:number){
  const [y,w,b]=rows[row]
  const a=corner?(end?w:w-b):end?w-b:b-w
  const d=corner&&end?w-b:w
  const cs=[1,0,-1,0][side],sn=[0,1,0,-1][side]
  v.push(a*cs+d*sn,y,d*cs-a*sn)
  if(surface===3&&!corner)uv.push(end,row===3?0:1)
  else if(surface===7&&!corner)uv.push(end,row===7?-33/faceHeight:-4/faceHeight)
  else uv.push(.16,-15/faceHeight)
  const [,,,c,gain]=rows[surface]
  const light=surface===3&&row===4?1:surface===7&&row===8?1.12:gain
  const edge=corner&&surface===3?.81:corner&&surface===7?.88:1
  tint.setHex(c).multiplyScalar(light*edge).toArray(colors,colors.length)
 }
 for(let j=0;j<rows.length-1;j++)for(let side=0;side<4;side++)for(const corner of [false,true]){
  const k=v.length/3
  point(j,side,0,corner,j);point(j,side,1,corner,j)
  point(j+1,side,0,corner,j);point(j+1,side,1,corner,j)
  idx.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 for(const j of [0,rows.length-1]){
  const k=v.length/3
  for(let side=0;side<4;side++)for(const end of [0,1])point(j,side,end,false,j)
  for(let i=1;i<=6;i++)if(j)idx.push(k,k+i,k+i+1)
  else idx.push(k,k+i+1,k+i)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
