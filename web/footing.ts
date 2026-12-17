import * as T from 'three'
import {clip,canvasTexture,mesh} from './mesh'

// World axes +x and +v point right and forward from A. The outside
// apron goes ten metres past the short sides. Use integral tile IDs
// and sample both sides of a shared edge at the same grid coordinate.
export type Impression={x:number,v:number,dir:number,tick:number,limb:number,speed:number,landing?:boolean,off?:number,releaseDir?:number}
const size=.4,extent=.19
function dimensions(jumping:boolean){
 const [w,l,offset]=jumping?[90,120,0]:[40,80,30]
 const nx=w/size,nv=l/size,x0=w/2,v0=l/2-offset
 const ix=(x:number)=>Math.floor((x+x0)/size),iv=(v:number)=>Math.floor((v+v0)/size)
 const id=(i:number,j:number)=>j*nx+i
 return {nx,nv,ix,iv,id,x0,v0,w,l,offset}
}
const {sin,cos,exp,sqrt,min,max,abs}=Math
const smooth=(a:number)=>{a=clip(a);return a*a*(3-2*a)}
type Stamp=Impression & {c:number,s:number,load:number,weight:number,travel:number,
 contact:Impression,scuff:number,turn:number,revision:number}
const settling=12
// The contact tick is the first sample of load. Pressure builds faster
// on the first forefoot after a jump. Let the heel print settle before
// the toe pushes a small fan of material towards the landing line.
export function pressure(age:number,landing:boolean,pace:number){
 const take=smooth((age+.75)/(landing?5:8)),settle=smooth((age-2)/10)
 return {
  weight:(.16+.84*take)*(1+(landing?.33:.068)*take*(1-settle)),
  travel:settle*pace*(landing?.017:.005)
 }
}
// Underside of an open-heeled shoe. The toe shears a little more sand
// forward than the heels. Ridges move outwards with increasing load.
export function relief(dx:number,dv:number,fore:boolean,load:number){
 const z=dv/(fore?.086:.091),a=dx/(fore?.078:.069)
 const r=sqrt(a*a*(1+.07*z)+z*z)
 if(r>=1.58)return 0
 const toe=clip(z+.08),ends=smooth((z+.85)*4.6)+.13*clip(-z)
 const groove=exp(-((r-.788)**2)*32)*ends
 const hollow=smooth((1.03-r)*3.1)*(.86+.14*toe)
 const lip=exp(-((r-1.105-.092*toe)**2)*43)*(.51+.71*toe)*ends
 return load*(.0081*lip-.0064*hollow-.0073*groove)*smooth((1.58-r)*5)
}
export function sandGrid(jumping=false){
 const {w,l,offset,ix,iv,id,nx,nv}=dimensions(jumping)
 const tiles=new Map<number,Stamp[]>()
 const impressions:Stamp[]=[]
 let last=-Infinity,revision=0
 function advance(tick:number){
  if(tick===last)return false
  const from=Math.min(tick,last)-settling
  revision++
  last=tick
  let touched=false
  for(let i=impressions.length-1;i>=0;i--){
   const m=impressions[i]
   // A planted heel can lift long after the print stopped settling.
   // Read the same release as the spray, even on a restored contact.
   const {off,releaseDir}=m.contact
   if(m.tick<=from){
    if(!jumping)break
    if(off===undefined||off<=from)continue
   }
   const {weight,travel}=pressure(tick-m.tick,!!m.landing,clip((m.speed-1)/5))
   const kick=jumping&&off!==undefined?smooth((tick-off)/9)*clip((m.speed-1.05)/6.6):0
   const scuff=kick*(m.limb%2?.52:1)
   const turn=scuff?clip(sin((releaseDir??m.dir)-m.dir)*1.7,-.45,.45):0
   if(weight!==m.weight||travel!==m.travel||scuff!==m.scuff||turn!==m.turn){
    m.scuff=scuff;m.turn=turn;m.revision=revision
    m.weight=weight;m.travel=travel;touched=true
   }
  }
  return touched
 }
 function add(m:Impression){
  if(abs(m.x)>w/2+extent||abs(m.v-offset)>l/2+extent||m.limb<0||m.limb>3)return
  const dir=m.dir+(m.limb<2?-.026:.026)
  last=Math.min(last,m.tick-1)
  const stamp={...m,contact:m,scuff:0,turn:0,revision:0,weight:1,travel:0,s:sin(dir),c:cos(dir),load:.69+.23*clip(m.speed/3.3)+.08*Number(m.limb%2===1)}
  impressions.push(stamp)
  for(let j=max(0,iv(m.v-extent));j<=min(nv-1,iv(m.v+extent));j++)
   for(let i=max(0,ix(m.x-extent));i<=min(nx-1,ix(m.x+extent));i++){
    const key=id(i,j)
    let bin=tiles.get(key)
    if(!bin)tiles.set(key,bin=[])
    bin.push(stamp)
   }
 }
 function depth(x:number,v:number,bin=tiles.get(id(ix(x),iv(v)))){
  let h=0
  if(bin)for(const m of bin){
   const dx=x-m.x,dv=v-m.v
   if(dx*dx+dv*dv>.0256)continue
   const side=dx*m.c-dv*m.s,forward=dx*m.s+dv*m.c
   const load=m.load*min(m.weight,1+.33*smooth((forward+.07)*10))
   let k=relief(side,forward-m.travel*smooth((forward+.015)*11),!!(m.limb%2),load)
   if(m.scuff&&forward<.035){
    // The loose heel opens into a narrow scrape. The trailing bank
    // follows the turn of the shoe as the last grains leave it.
    const t=smooth((.035-forward)/.093)*smooth((.15+forward)/.034)
    const across=side-m.turn*forward
    const lane=clip(1-(across/.083)**2)
    const rim=clip(1-((abs(across)-.071)/.031)**2)
    const bank=clip(1-((forward+.121)/.031)**2)
    const cut=clip(1-((forward+.063)/.069)**2)
    k+=m.scuff*t*smooth((.0256-dx*dx-dv*dv)/.005)*((.008*bank-.009*cut)*lane+.005*rim*cut)
   }
   // A new impression compresses old ridges without excavating an
   // arbitrarily deep pit even during repeated steps on the spot.
   if(k<0)h=min(0,h)*.49+k
   else h+=k*.86
  }
  return clip(h,-.018,.0105)
 }
 return {add,depth,advance,tiles,impressions,get revision(){return revision},clear(){last=-Infinity;tiles.clear();impressions.length=0}}
}
// Passes parallel to the long side, overlapping on the return. The
// compacted perimeter follows the dressage track inside the boards.
function tone(x:number,v:number,jumping:boolean){
 const edge=jumping?min(45-abs(x),60-abs(v)):min(10-abs(x),30-abs(v-30))
 const wear=exp(-((edge-.84)**2)*2.95)
 if(jumping)return .966+.021*sin(x*.49+.17*v)*cos(v*.37)-.105*wear
 const strip=x+.061*sin(.24*v+x*.078)+.01*sin(1.11*v)
 return .948+.043*Math.tanh(sin(strip*1.42)*5)+.018*sin(x*.68)*cos(v*.5)
     -.164*wear-(jumping?0:.04*exp(-x*x*.93)*smooth((v+7)/4))
}
export function courtSurface(sc:T.Scene,tex:T.Texture,low:boolean,jumping=false,light?:(x:number,z:number)=>number){
 const {w:span,l,offset,nx,nv,id,x0,v0}=dimensions(jumping)
 const grid=sandGrid(jumping),segments=low?14:24,capacity=low?52:112
 const width=segments+1,step=size/segments,samples=width*width
 const geo=new T.PlaneGeometry(span,l,nx,nv)
 geo.rotateX(-Math.PI/2);geo.translate(0,0,-offset)
 const index=geo.index!,original=index.array.slice(),positions=geo.attributes.position
 const colour=new T.BufferAttribute(new Float32Array(positions.count*3),3)
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i)
  const l=tone(x,-z,jumping)*(light?.(x,z)??1)
  colour.setXYZ(i,l,l,l)
 }
 geo.setAttribute('color',colour)
 tex.repeat.set(span/1.75,l/1.75)
 const mat=low?new T.MeshLambertMaterial({map:tex,vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,map:tex,bumpMap:tex,bumpScale:.0021,roughness:.94})
 const floor=mesh(sc,geo,mat);floor.name='Competition surface';floor.castShadow=false
 floor.userData.groundGrid='court';geo.userData.floorIndex=original
 const g=new T.BufferGeometry(),count=capacity*samples
 function attribute(name:string,n=3){
  const a=new T.BufferAttribute(new Float32Array(count*n),n).setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,a);return a
 }
 const p=attribute('position'),normal=attribute('normal'),color=attribute('color'),uv=attribute('uv',2)
 const triangles:number[]=[]
 for(let k=0;k<capacity;k++)for(let j=0;j<segments;j++)for(let i=0;i<segments;i++){
  const a=k*samples+j*width+i
  triangles.push(a,a+1,a+width,a+1,a+width+1,a+width)
 }
 g.setIndex(triangles);g.setDrawRange(0,0)
 const reliefMesh=mesh(sc,g,mat);reliefMesh.name='Pressed sand';reliefMesh.castShadow=false;reliefMesh.frustumCulled=false
 // A low-contrast shoe profile remains when the elevated detail fades.
 const stamp=canvasTexture(96,96,ctx=>{
  const rgba=ctx.createImageData(96,96)
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
   const h=relief((i-48)/320,(48-j)/320,true,1)
   const shade=h<0?[104,74,49]:[255,233,184]
   rgba.data.set([...shade,Math.round(abs(h)*7680)],(i+96*j)*4)
  }
  ctx.putImageData(rgba,0,0)
 })
 const far=new T.InstancedMesh(new T.PlaneGeometry(.30,.30).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),8192)
 far.frustumCulled=false;far.count=0;far.name='Compacted sand';sc.add(far)
 const matrix=new T.Matrix4(),previous:number[]=[]
 // Retain one height field per resident patch. Only rim patches need
 // a new fade as the camera travels. All cached data can be discarded
 // and reconstructed directly from the world contact history.
 const stride=width+2,halo=stride*stride
 const cache=Array.from({length:capacity},()=>({
  key:-1,revision:-1,h:new Float32Array(halo),stampCount:-1,complete:false,
  tint:new Float32Array(samples),source:new Float32Array(halo)
 }))
 const attributes=[p,normal,color,uv]
 const base=(key:number)=>id(key%nx,nv-1-Math.floor(key/nx))
 let dirty=true,px=Infinity,pv=Infinity,reach=0
 function clear(){
  grid.clear();far.count=0;dirty=true;for(const entry of cache)entry.key=-1
 }
 function stepAt(m:Impression){
  grid.add(m);dirty=true
 }

 function update(x:number,v:number,tick=Infinity){
  if(jumping&&grid.advance(tick))dirty=true
  x=Math.round(x*12.5)*.08;v=Math.round(v*12.5)*.08
  if(!dirty&&x===px&&v===pv)return
  dirty=false;px=x;pv=v
  const radius=low?3.45:5.8
  const near:{key:number,d:number}[]=[]
  for(const key of grid.tiles.keys()){
   const d=Math.hypot((key%nx+.5)*size-x0-x,(Math.floor(key/nx)+.5)*size-v0-v)
   if(d<radius+.33)near.push({key,d})
  }
  if(near.length>capacity)near.sort((a,b)=>a.d-b.d||a.key-b.key)
  reach=min(radius,(near[capacity]?.d??Infinity)-.32)
  const fade=(u:number,w:number)=>smooth((reach-Math.hypot(u-x,w-v))/1.18)
  const selected=near.filter(cell=>cell.d<=reach+.30)
  const old=new Set(previous)
  const active=new Map(selected.map(t=>[t.key,t.d]))
  const held=new Set(cache.slice(0,selected.length).map(slot=>slot.key))
  const adding=selected.filter(t=>!held.has(t.key))
  let changes=false
  for(const key of previous)if(!active.has(key)){
   const cell=base(key)
   index.array.set(original.subarray(cell*6,cell*6+6),cell*6);changes=true
  }
  let uploads=false
  // The renderer consumes pending ranges after upload. A second
  // update before the draw must keep every earlier write.
  for(let slot=selected.length;slot<previous.length;slot++)cache[slot].key=-1
  previous.length=selected.length
  for(let slot=0;slot<selected.length;slot++){
   const info=cache[slot],key=active.has(info.key)?info.key:adding.pop()!.key,d=active.get(key)!
   previous[slot]=key
   if(!old.has(key)){
    const cell=base(key)
    index.array.fill(0,cell*6,cell*6+6);changes=true
   }
   const bin=grid.tiles.get(key)!
   const full=d<=reach-1.53
   // Refresh on the final release sample too, including skipped
   // ticks and reverse seeks. Adjacent tiles share stamp revisions.
   const refresh=info.key!==key||info.stampCount!==bin.length||(jumping&&bin.some(m=>m.revision>info.revision))
   info.revision=grid.revision
   if(!refresh&&full&&info.complete)continue
   const a=key%nx,b=Math.floor(key/nx),left=a*segments,top=b*segments
   const {h,source,tint}=info
   if(refresh){
    const row=(nv-b-1)*(nx+1)+a
    const l00=colour.getX(row+nx+1),l10=colour.getX(row+nx+2),l01=colour.getX(row),l11=colour.getX(row+1)
    for(let j=-1;j<=width;j++)for(let i=-1;i<=width;i++){
     const u=(left+i)*step-x0,w=(top+j)*step-v0
     source[(j+1)*stride+i+1]=grid.depth(u,w,i<0||j<0||i>=width||j>=width?undefined:bin)
     if(i>=0&&j>=0&&i<width&&j<width){
      const du=i/segments,dv=j/segments
      tint[j*width+i]=l00+(l10-l00)*du+(l01-l00)*dv+(l00+l11-l10-l01)*min(du,dv)
      uv.setXY(slot*samples+j*width+i,(u+x0)/span,(w+v0)/l)
     }
    }
    info.key=key;info.stampCount=bin.length
   }
   if(full)h.set(source)
   else for(let j=-1;j<=width;j++)for(let i=-1;i<=width;i++){
    const q=(j+1)*stride+i+1
    h[q]=source[q]?source[q]*fade((left+i)*step-x0,(top+j)*step-v0):0
   }
   info.complete=full
   for(let j=0;j<width;j++)for(let i=0;i<width;i++){
    const u=(left+i)*step-x0,w=(top+j)*step-v0,n=slot*samples+j*width+i,q=(j+1)*stride+i+1
    const y=h[q],dx=h[q-1]-h[q+1],dz=h[q+stride]-h[q-stride]
    const inv=1/sqrt(dx*dx+dz*dz+4*step*step)
    const l=tint[j*width+i]*(1+25*y)
    p.setXYZ(n,u,y,-w)
    normal.setXYZ(n,dx*inv,2*step*inv,dz*inv)
    color.setXYZ(n,l,l,l)
   }
   uploads=true
   for(const attr of attributes)attr.addUpdateRange(slot*samples*attr.itemSize,samples*attr.itemSize)
  }
  if(changes)index.needsUpdate=true
  g.setDrawRange(0,previous.length*segments*segments*6)
  if(uploads)for(const attr of attributes){
   if(attr.updateRanges.length>capacity*2){
    attr.clearUpdateRanges();attr.addUpdateRange(0,attr.count*attr.itemSize)
   }
   attr.needsUpdate=true
  }
  far.count=0
  for(const m of grid.impressions){
   if(fade(m.x,m.v)>=1||far.count>=8192)continue
   matrix.makeRotationY(-Math.atan2(m.s,m.c)).setPosition(m.x,.0006,-m.v)
   far.setMatrixAt(far.count++,matrix)
  }
  if(far.count)far.instanceMatrix.needsUpdate=true
 }
 return {grid,update,stepAt,clear,geo,g,far,get radius(){return reach},get active(){return previous.length},capacity}
}
