import {pasture} from './pasture'
import {trenchCutter} from './excavate'
import * as T from 'three'
import {Course,terrain} from '../content/courses'

export const cellWidth=140
export const cellId=(x:number,v:number)=>Math.floor(x/cellWidth)+'/'+Math.floor(v/cellWidth)
type Tile={x:number,v:number,fine:boolean,id:string}
// Build detail in a neighbourhood around the horse, and farther along
// its line of travel. Both sides of a junction must survive a turn back.
export function residency(s:Float32Array,c:Course){
 const i=Math.floor(s[1]/cellWidth),j=Math.floor(s[2]/cellWidth)
 const tiles:Tile[]=[]
 const lead=4*s[4]+20,px=s[1]+Math.sin(s[3])*lead,pv=s[2]+Math.cos(s[3])*lead
 const next=c.g[s[24]]
 for(let x=i-3;x<=i+3;x++)for(let v=j-3;v<=j+3;v++){
  const dx=cellWidth*(x+.5),dv=cellWidth*(v+.5)
  const near=(u:number,w:number)=>Math.hypot(Math.max(0,Math.abs(u-dx)-70),Math.max(0,Math.abs(w-dv)-70))
  const fine=Math.abs(x-i)<=1&&Math.abs(v-j)<=1||near(px,pv)<108||
   !!next&&near(s[1],s[2])<190&&next.k>0&&c.g.some(g=>g.num===next.num&&near(...g.p)<24)
  tiles.push({x,v,fine,id:x+'/'+v})
 }
 return tiles
}
type Patch={obj:T.Mesh<T.BufferGeometry,T.Material>,n:number,id:string,cut:ReturnType<typeof trenchCutter>}
function createPatch(sc:T.Scene,m:T.Material,n:number):Patch{
 const geo=new T.PlaneGeometry(cellWidth,cellWidth,n,n)
 geo.rotateX(-Math.PI/2)
 const count=geo.attributes.position.count
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3),3))
 const obj=new T.Mesh(geo,m)
 obj.name='Attica terrain'
 obj.userData.groundGrid=true
 obj.receiveShadow=true
 sc.add(obj)
 return {obj,n,id:'',cut:trenchCutter(geo,320)}
}
export function groundNormal(x:number,v:number,p:T.Vector3){
 const dx=.0432*Math.cos(x*.016)*Math.cos(v*.011)+.01935*Math.cos((x+v)*.045)
 const dv=-.0297*Math.sin(x*.016)*Math.sin(v*.011)+.0418*Math.cos(v*.022)+.01935*Math.cos((x+v)*.045)
 return p.set(-dx,1,dv).normalize()
}
function populate(patch:Patch,tile:Tile){
 const {obj,n}=patch,geo=obj.geometry
 const {position,normal,color,uv}=geo.attributes
 const left=tile.x*cellWidth,top=(tile.v+1)*cellWidth
 obj.position.set(left,0,-top)
 // Coarse neighbours sample the same analytic field. Snap only fine tile
 // edges to the coarse piecewise-linear profile when bordering distant LOD.
 const p=new T.Vector3()
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const index=i+j*(n+1),u=cellWidth*i/n,z=cellWidth*j/n,x=left+u,v=top-z
  const h=terrain(x,v)
  groundNormal(x,v,p)
  position.setXYZ(index,u,h,z);normal.setXYZ(index,p.x,p.y,p.z)
  pasture(x,v,h,color,index)
  uv.setXY(index,u/7,1-z/7)
 }
 patch.id=tile.id
 obj.userData.tile=tile.id
 obj.userData.fine=tile.fine
 obj.visible=true
 for(const a of [position,normal,color,uv])a.needsUpdate=true
 geo.computeBoundingSphere()
}
// Keep coarse and detailed patches in bounded pools. A recycled buffer is
// refilled before it is drawn. Fine/coarse boundaries share identical edges.
function stitch(patch:Patch,links:number){
 const {obj,n}=patch,{position:attr,color}=obj.geometry.attributes
 const edge=(q:number,k:number)=>[k,n*(n+1)+k,k*(n+1),k*(n+1)+n][q]
 for(let q=0;q<4;q++){
  const span=n/20
  for(let k=1;k<n;k++)if(k%span){
   const a=edge(q,k),f=(k%span)/span,from=edge(q,k-k%span),to=edge(q,k-k%span+span)
   // Interpolate the coarse neighbour’s tint as well as its height.
   // A returning high-resolution tile must recover the original field.
   if(links&(1<<q)){
    attr.setY(a,attr.getY(from)*(1-f)+attr.getY(to)*f)
    color.setXYZ(a,color.getX(from)*(1-f)+color.getX(to)*f,
     color.getY(from)*(1-f)+color.getY(to)*f,color.getZ(from)*(1-f)+color.getZ(to)*f)
   }else{
    const x=obj.position.x+(a%(n+1))*cellWidth/n
    const v=-obj.position.z-Math.floor(a/(n+1))*cellWidth/n
    const y=terrain(x,v)
    attr.setY(a,y)
    pasture(x,v,y,color,a)
   }
  }
 }
 color.needsUpdate=attr.needsUpdate=true
 obj.userData.links=links
}
export function rollingField(sc:T.Scene,c:Course,tex:T.Texture,low:boolean){
 const mat=low?new T.MeshLambertMaterial({map:tex,vertexColors:true}):new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.009,roughness:.94,vertexColors:true})
 const ditches=c.g.filter(g=>g.k===6)
 const pool:Patch[]=[],fine=low?60:100
 let checkX=Infinity,checkV=Infinity,heading=Infinity,look=Infinity,question=-1
 return function update(s:Float32Array){
  if(Math.abs(s[1]-checkX)<3&&Math.abs(s[2]-checkV)<3&&Math.abs(s[3]-heading)<.14&&Math.abs(s[4]-look)<1&&question===s[24]&&cellId(checkX,checkV)===cellId(s[1],s[2]))return
  checkX=s[1];checkV=s[2];heading=s[3];look=s[4];question=s[24]
  const tiles=residency(s,c),sharp=new Set(tiles.filter(t=>t.fine).map(t=>t.id))
  const keep=new Map(tiles.map(t=>[t.id,t.fine?fine:20]))
  for(const entry of pool)if(keep.get(entry.id)!==entry.n){entry.id='';entry.obj.visible=false}
  for(const t of tiles){
   const n=t.fine?fine:20
   let entry=pool.find(p=>p.id===t.id)
   if(!entry){
    entry=pool.find(p=>!p.id&&p.n===n)
    if(!entry){entry=createPatch(sc,mat,n);pool.push(entry)}
    populate(entry,t);entry.obj.userData.links=0
    const {x,z}=entry.obj.position
    entry.cut(ditches.filter(g=>Math.abs(g.p[0]-x-70)<76&&Math.abs(-g.p[1]-z-70)<76),x,z)
   }
   if(!t.fine)continue
   let links=0
   for(const [k,[i,j]] of [[0,1],[0,-1],[-1,0],[1,0]].entries())if(!sharp.has((t.x+i)+'/'+(t.v+j)))links|=1<<k
   if(entry.obj.userData.links!==links)stitch(entry,links)
  }
 }
}
