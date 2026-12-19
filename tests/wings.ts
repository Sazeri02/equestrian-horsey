import {standard,wingBoard,tieHeights} from '../web/standard'
import {fenceDepth} from '../web/fence-depth'
import {railFinish} from '../web/rail-finish'
import {cup,pole} from "../web/poles"
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,tracks,visit} from '../content/circuit'
import {intro,gate} from '../content/courses'
import {bake,group,withDetail} from '../web/mesh'
import {borders} from '../web/borders'
import {decorateWing,filler,marker,wingStyle} from '../web/wings'
import {aqueductPanel,coping} from '../web/aqueduct'
import {fall,polePose} from '../web/impacts'

const seen=new Set<string>(),kinds=new Set<string>()
let wings=0,panels=0
const point=new T.Vector3()
const check=(root:T.Group,fn:(x:number,y:number,z:number)=>void)=>{
 root.updateMatrixWorld(true)
 let count=0
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const {position,normal}=o.geometry.attributes
  assert.equal(position.count,normal.count)
  assert.ok(normal.array.every(Number.isFinite))
  for(let i=0;i<position.count;i++){
   point.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   assert.ok(Number.isFinite(point.x+point.y+point.z))
   fn(point.x,point.y,point.z)
   count++
  }
 })
 return count
}
assert.equal(wingStyle(intro,gate([0,0],[0,1])),'')
assert.equal(wingStyle({...intro,mode:2},intro.g[1]),'')
for(const [site,stop] of stops.entries())for(const track of coursesAt(site))for(const sand of [false,true]){
 const c=visit(track,site,0,sand),source=JSON.stringify(c)
 const first=c.g.find(g=>g.k===1)!
 if(site||track.id==='school')assert.equal(wingStyle(c,first),stop.scene)
 for(const g of c.g){
  const style=wingStyle(c,g)
  if(g.k!==1)assert.equal(style,'')
  if(!style)continue
  kinds.add(style)
  // Repeated gates sharing identical parameters need only one geometry check.
  const key=[site,style,g.h,g.l,g.w].join('/')
  if(seen.has(key))continue
  seen.add(key)
  for(const low of [true,false])withDetail(low,()=>{
   const h=Math.max(1.55,g.h+.44)
   for(const side of [-1,1]){
    const local=new T.Group(),p=group(local)
    decorateWing(local,p,c,g,side,h,low)
    bake(p,true)
    const n=check(local,(x,y)=>{
     const outside=x*side-g.w/2
     assert.ok(outside>.022&&outside<1.2,key+' wing horizontal '+outside)
     assert.ok(y>=-.001&&y<h+.041,key+' wing vertical '+y)
    })
    assert.ok(n>50,key+' missing wing')
    wings++
   }
   const bar=new T.Group()
   filler(bar,g,style,low)
   const top=g.h-(g.l?.11:0)
   const n=check(bar,(x,y)=>{
    assert.ok(Math.abs(x)<g.w/2+(style==='ionic'?.109:.066)&&y>0&&y<top-(style==='courtyard'?.09:style==='caique'?.20:.4),key+' rail clearance')
   })
   assert.equal(n>0,style==='caique'||style==='courtyard'||style==='meander'||style==='lattice'||((style==='athens'||style==='ionic')&&top>.9))
   if(n)panels++
  })
 }
 assert.equal(JSON.stringify(c),source)
}
assert.equal(kinds.size,22)
const islands:string[]=[]
for(const [site] of stops.entries())for(const course of coursesAt(site)){
 const c=visit(course,site,0,false)
 const village=c.g.filter(g=>wingStyle(c,g)==='island')
 assert(village.length<=(site?0:1))
 for(const g of village){
  assert(!g.part&&!g.l&&g.h>=1.1)
  islands.push(course.id+'/'+g.num)
  for(const low of [true,false])withDetail(low,()=>{
   const houses=new T.Group(),h=g.h+.44
   for(const side of [-1,1])decorateWing(houses,houses,c,g,side,h,low)
   bake(houses,true)
   let edge=Infinity
   check(houses,x=>{edge=Math.min(edge,Math.abs(x))})
   // Include the end cap and the horizontal component of the tilted pole.
   for(let i=0;i<=240;i++){
    const {tilt}=polePose(fall(g,0),i/240)
    assert(Math.cos(tilt)*(g.w/2+.081)+.051*Math.abs(Math.sin(tilt))<edge)
   }
   for(const face of [-1,1])for(const side of [-1,1]){
    let depth=Infinity
    for(const [x,y] of [[.912,.31],[.682,h*.56],[.684,h-.112]]){
     const ray=new T.Raycaster(new T.Vector3(side*(g.w/2+x),y,face),new T.Vector3(0,0,-face))
     const hit=ray.intersectObject(houses,true)[0]
     assert(hit&&hit.point.z*face>.08&&hit.point.z*face<depth)
     depth=hit.point.z*face
    }
   }
  })
 }
}
assert.deepEqual(islands,['gp0s/3','challenge0/12','a/2','b/8','c/10','d/2','e/12'])
console.log('Village verticals',islands)
const boats=[]
for(const [site] of stops.entries())for(const course of coursesAt(site)){
 const c=visit(course,site,0,false)
 const found=c.g.filter(g=>wingStyle(c,g)==='caique')
 assert(found.length<=(site?0:1))
 for(const g of found){
  assert(!g.part&&!g.l&&g.h>=1.1)
  boats.push([course.id,g.num])
  const panel=new T.Group()
  filler(panel,g,'caique')
  const bounds=new T.Box3().setFromObject(panel)
  for(let i=0;i<=240;i++){
   const {y,tilt,slide}=polePose(fall(g,0),i/240)
   const end=y-Math.abs(Math.sin(tilt))*(g.w+.162)/2
   assert(end-.051>bounds.max.y||.051-slide<bounds.min.z)
  }
  for(const low of [true,false])withDetail(low,()=>{
   const hulls=new T.Group()
   for(const side of [-1,1])decorateWing(hulls,hulls,c,g,side,g.h+.44,low)
   bake(hulls,true)
   check(hulls,x=>assert(Math.abs(x)>g.w/2+.14))
   for(const side of [-1,1])for(const z of [-1,1]){
    const r=new T.Raycaster(new T.Vector3(side*(g.w/2+.64),.72*g.h,z),new T.Vector3(0,0,-z))
    const hit=r.intersectObject(hulls,true)[0]
    assert(hit&&hit.point.z*z>.1)
   }
  })
  check(panel,(x,y,z)=>{
   if(Math.abs(x)<=g.w/2)assert(z>.083)
  })
 }
}
console.log('Boat verticals',boats)
assert(boats.length>=4)
for(const [site] of stops.entries())for(const track of coursesAt(site)){
 const c=visit(track,site,0,false)
 const found=c.g.filter(g=>wingStyle(c,g)==='span')
 assert(found.length<=(site?0:1))
 for(const g of found){
  assert(g.l>=1&&!g.part)
  for(const low of [false,true])for(const side of [-1,1]){
   const local=new T.Group(),p=group(local)
   decorateWing(local,p,c,g,side,g.h+.44,low)
   // The two wings must agree in travel coordinates even though
   // their local origins are related by a half turn.
   const b=new T.Box3().setFromObject(p)
   assert(Math.abs(b.max.z+b.min.z+g.l)<.002)
   check(p,(x,_,z)=>{
    assert(x*side>g.w/2+.1,'Brace inside the moving rail')
    assert(z>=-g.l-.55&&z<=.55)
   })
  }
 }
 if(!site&&c.id==='challenge0')assert.deepEqual(found.map(g=>g.num),[7])
}
for(const c of coursesAt(0)){
 const found=c.g.filter(g=>wingStyle(c,g)==="pegasus")
 assert(found.length<=1)
 for(const g of found)assert.equal(wingStyle(c,{...g}),"pegasus")
 if(c.id==="challenge0")assert.deepEqual(found.map(g=>g.num),[5])
}
console.log(kinds.size,'designs,',wings,'wing meshes and',panels,'lower panels checked on both detail settings')

for(const low of [true,false])withDetail(low,()=>{
 for(const side of [-1,1]){
  const p=new T.Group()
  marker(p,0,0,side)
  bake(p,true)
  assert.equal(p.children.length,1)
  const flag=p.children[0] as T.Mesh
  const g=flag.geometry,{position,normal,color}=g.attributes
  assert(g.index!.count/3<=(side>0?114:116)&&position.count<=174)
  fenceDepth(g)
  for(const z of [-1,1]){
   const eye=new T.Vector3(side*.1,.17,z)
   assert.ok(new T.Raycaster(eye,new T.Vector3(0,0,-z)).intersectObject(flag).length>0,'Invisible flag')
   // Exclude the pole and both clips. A fold and its change of tone
   // should survive the static merge and the contact bake on each face.
   const depth:number[]=[],tone:number[]=[]
   for(let i=0;i<position.count;i++){
    if(side*position.getX(i)<.045||normal.getZ(i)*z<=0)continue
    assert(position.getY(i)>.031&&position.getY(i)<.304)
    assert(side>0?color.getX(i)>8*color.getY(i):color.getY(i)>.94*color.getX(i))
    depth.push(position.getZ(i))
    tone.push(color.getX(i))
   }
   assert(Math.max(...depth)-Math.min(...depth)>.04)
   assert(Math.max(...tone)-Math.min(...tone)>.32)
  }
 }
 for(const c of tracks){
  const sc=new T.Scene(),pose=borders(sc,c,low)
  pose(true)
  const plants=sc.children.filter((m):m is T.Mesh=>m instanceof T.Mesh)
  assert.ok(plants.length)
  for(const bed of plants){
   const g=bed.geometry
   assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index!.count)
   assert.equal(g.drawRange.count%3,0)
   assert.ok(c.route.every(([x,v])=>Math.hypot(x-bed.position.x,v+bed.position.z)>2.79))
   const p=g.attributes.position
   for(let j=0;j<p.count;j++)assert.ok(Math.hypot(p.getX(j),p.getZ(j))<1.31)
  }
  pose(false)
  for(const m of plants)assert.equal(m.geometry.drawRange.count,Infinity)
 }
})
console.log('Direction flags visible from both sides. Flower beds clear the riding line on all seven courses.')

// A combination should read as a single question even where the rail
// colours from the course generator would otherwise change at each part.
for(const course of coursesAt(0)){
 const first=course.g.find(g=>g.k===1&&g.part===1&&g.num>1)
 const scrolls=course.g.filter(g=>wingStyle(course,g)==='ionic')
 if(course.id==='school'||!first)assert.equal(scrolls.length,0)
 else{
  assert(scrolls.length>=2)
  assert.deepEqual(scrolls,course.g.filter(g=>g.num===first.num&&g.k===1))
 }
}
for(let site=1;site<10;site++){
 for(const c of coursesAt(site)){
  const event=visit(c,site,0,false)
  assert(!event.g.some(g=>wingStyle(event,g)==='ionic'))
 }
}

// The suspended frieze reaches the posts at both ends. The foot of
// the separate wave panel sits on the ground. Check the moving pole
// against each outline through impact, bounce and reset.
let waves=0
for(const course of coursesAt(0))for(const g of course.g){
 if(wingStyle(course,g)!=='ionic'||g.part>2)continue
 for(const low of [true,false]){
  const piece=new T.Group()
  filler(piece,g,'ionic',low)
  const first=g.part===1,level=g.h
  assert(piece.getObjectByName(first?'Hanging wave':'Ground wave'))
  const bounds=new T.Box3().setFromObject(piece,true)
  if(first){
   assert(bounds.min.y>level-.74)
   for(const side of [-1,1]){
    const postX=(g.w/2+.098)*side
    const bracket=new T.Vector3(postX,level-.497,.065)
    assert(piece.children[0].children.some(m=>new T.Box3().setFromObject(m,true).containsPoint(bracket)))
   }
  }else assert(bounds.min.y>0&&bounds.min.y<.002)
  assert(bounds.max.y<level-.4)
  const motion=fall(g,0)
  for(let tick=0;tick<=240;tick++){
   const {y,slide,tilt}=polePose(motion,tick/240)
   const end=y-Math.abs(Math.sin(tilt))*(g.w+.162)/2
   assert(end-.051>bounds.max.y||.051-slide<bounds.min.z)
  }
  waves++
 }
}
assert(waves>0)
console.log(waves,'Athens wave panels clear the released rail')

// The plaster wing has a through window on each side. A loose rail
// must pass behind the fixed blue gate, even at maximum tilt.
let courtyards=0
for(const [site] of stops.entries())for(const track of coursesAt(site)){
 const c=visit(track,site,0,false)
 for(const g of c.g){
  if(wingStyle(c,g)!=='courtyard')continue
  assert.equal(site,0)
  assert.equal(g.num,11)
  assert.equal(g.l+g.part,0)
  courtyards++
  for(const low of [true,false])withDetail(low,()=>{
   const walls=new T.Group(),gate=new T.Group(),poleGroup=new T.Group()
   const h=g.h+.44
   for(const side of [-1,1])decorateWing(walls,walls,c,g,side,h,low)
   filler(gate,g,'courtyard')
   pole(poleGroup,g.w+.162,0,0,g.style,low,()=>0x1357b8)
   bake(walls,true);bake(gate,true);bake(poleGroup,true)
   walls.updateMatrixWorld()
   const tris=(walls.children[0] as T.Mesh).geometry.index!.count/3
   assert(tris<(low?4500:16500))
   check(walls,(x,_,z)=>{
    assert(Math.abs(x)>g.w/2+.16&&Math.abs(z)<.60)
   })
   for(const side of [-1,1])for(const face of [-1,1]){
    const hits=(height:number)=>new T.Raycaster(new T.Vector3(side*(g.w/2+.563),height,face),new T.Vector3(0,0,-face)).intersectObject(walls,true).length
    assert(hits(.28*h)>0&&hits(.575*h)===0&&hits(.85*h)>0)
   }
   const bounds=new T.Box3().setFromObject(gate)
   assert(bounds.min.z>.04&&bounds.max.y<g.h-.09)
   const f=fall(g,0)
   for(let t=0;t<f.end+.04;t+=1/240){
    const {y,tilt,slide}=polePose(f,t)
    poleGroup.position.set(0,y,-slide)
    poleGroup.rotation.z=tilt
    check(poleGroup,(x,height,z)=>{
     assert(Math.abs(x)<g.w/2+.09)
     assert(z<bounds.min.z||height>bounds.max.y)
    })
   }
  })
 }
}
assert.equal(courtyards,5)
console.log(courtyards,'open courtyard gates checked through the rebound at 240 Hz')

let bridges=0
for(const [site] of stops.entries())for(const track of coursesAt(site)){
 const c=visit(track,site,0,false)
 for(const g of c.g){
  if(wingStyle(c,g)!=='aqueduct')continue
  assert.equal(site,0)
  assert.equal(g.num,8)
  assert.equal(g.part+g.l,0)
  bridges++
  for(const low of [true,false]){
   const panel=new T.Group(),top=new T.Group()
   aqueductPanel(panel,g.w,g.h,low)
   coping(top,g.w+.162)
   bake(panel,true);bake(top,true)
   check(panel,(x,y,z)=>{
    assert(Math.abs(x)<=g.w/2+.001&&y>=-.001&&y<g.h-.085&&z>0)
   })
   panel.updateMatrixWorld()
   for(const side of [-1,1]){
    const ray=(x:number,y:number)=>new T.Raycaster(new T.Vector3(x,y,side),new T.Vector3(0,0,-side)).intersectObject(panel,true).length
    assert(ray(0,.55)>0)
    for(const i of [-1,1]){
     assert(ray(i*g.w*.25,.47)===0)
     assert(ray(i*g.w*.25,g.h-.17)>0)
    }
   }
   const f=fall(g,0)
   for(let t=0;t<f.end+.04;t+=1/240){
    const {y,tilt,slide}=polePose(f,t)
    top.position.set(0,y,-slide);top.rotation.z=tilt
    check(top,(_,height,z)=>{
     assert(height>0)
     assert(z<0||height>g.h-.087)
    })
   }
  }
 }
}
assert.equal(bridges,3)
console.log(bridges,'Athens aqueducts clear the falling coping on both details')

// Check the paint fields and the whole cup surface as the end of the
// longest pole tilts away. The segment test is conservative at the cap.
for(const low of [true,false])withDetail(low,()=>{
 const finish=railFinish(low)
 const map=finish.map!
 assert.equal(map.wrapT,T.RepeatWrapping)
 assert.equal(map.generateMipmaps,true)
 assert.equal(finish.bumpMap,low?null:map)
 const pixels=map.image.data as Uint8Array
 assert.deepEqual(pixels,railFinish(low).map!.image.data)
 const average=(edge:boolean)=>{
  let sum=0,count=0
  for(let i=0;i<pixels.length;i+=4){
   const x=(i/4%map.image.width+.5)/map.image.width
   if((Math.min(x,1-x)<.02)!==edge)continue
   assert(pixels[i]>=pixels[i+1]&&pixels[i+1]>=pixels[i+2])
   sum+=pixels[i+1];count++
  }
  return sum/count
 }
 assert(average(true)+10<average(false))
 const w=2.15,r=.051
 for(let style=-1;style<=6;style++){
  const p=new T.Group()
  pole(p,2*w+.162,0,0,style,low,i=>i%2?0xffffff:0x3388aa)
  bake(p,true)
  const g=(p.children[0] as T.Mesh).geometry
  assert.ok(g.index.count/3<=(low?330:650))
  const loose=new T.Group()
  pole(loose,2*w+.162,0,0,style,low,i=>i%2?0xffffff:0x3388aa,finish,.39)
  const shaft=loose.children[0] as T.Mesh
  assert.equal(shaft.material,finish)
  const painted=shaft.geometry,uv=painted.attributes.uv
  assert.equal(painted.index!.count,g.index.count)
  for(let j=0;j<g.index.count;j++){
   const before=g.index.getX(j),after=painted.index!.getX(j)
   for(const k of ['position','normal','color']){
    const A=g.attributes[k],B=painted.attributes[k]
    assert(A.getX(before)===B.getX(after)&&A.getY(before)===B.getY(after)&&A.getZ(before)===B.getZ(after))
   }
   assert(uv.getX(after)>=0&&uv.getX(after)<=1)
   if(painted.attributes.normal.getX(after)===0){
    const next=painted.index!.getX(j%3===2?j-2:j+1)
    assert(Math.abs(uv.getY(after)-uv.getY(next))<=(low?.101:.051))
   }
  }
  const {position:a,normal:n}=g.attributes
  const bounds=new T.Box3().setFromBufferAttribute(a)
  assert.ok(Math.abs(bounds.max.x-w-.081)<1e-6&&Math.abs(bounds.min.x+w+.081)<1e-6)
  for(let i=0;i<a.count;i++)assert.ok(Math.abs(Math.hypot(a.getY(i),a.getZ(i))-r)<1e-6)
  const v=new T.Vector3(),u=new T.Vector3(),l=new T.Vector3()
  for(let j=0;j<g.index.count;j+=3){
   const i=g.index.getX(j)
   v.fromBufferAttribute(a,i)
   u.fromBufferAttribute(a,g.index.getX(j+1)).sub(v)
   l.fromBufferAttribute(a,g.index.getX(j+2)).sub(v)
   assert.ok(u.cross(l).dot(v.fromBufferAttribute(n,i))>0)
  }
 }
 const p=new T.Group()
 for(const side of [-1,1])cup(p,side,w,0,0,low)
 bake(p,true)
 const g=(p.children[0] as T.Mesh).geometry
 const v=new T.Vector3(),nearest=new T.Vector3(),tri=new T.Triangle()
 let min=Infinity
 const f=fall({...gate([0,0],[0,1]),h:1.58},0)
 // Rotate each triangle about the rail centre into the pole's frame.
 // Distance to the infinite axis is distance to the YZ projection.
 for(let tick=0;tick<=48;tick++){
  const {y,slide,tilt}=polePose(f,tick/480)
  const a=Math.cos(tilt),b=Math.sin(tilt)
  for(let i=0;i<g.index.count;i+=3){
   let j=i
   for(const t of [tri.a,tri.b,tri.c]){
    t.fromBufferAttribute(g.attributes.position,g.index.getX(j++))
    t.set(0,(t.y+f.rest-y)*a-t.x*b,t.z+slide)
   }
   // The cup is outside the axis. The nearest point is on an edge,
   // including when the projected triangle degenerates into a line.
   for(const [from,to] of [[tri.a,tri.b],[tri.b,tri.c],[tri.c,tri.a]]){
    v.subVectors(to,from)
    const u=Math.max(0,Math.min(1,-v.dot(from)/(v.lengthSq()||1)))
    min=Math.min(min,nearest.copy(from).addScaledVector(v,u).length())
   }
  }
 }
 console.log(low?'Performance':'Full','minimum release clearance in mm',(min-r)*1000)
 assert.ok(min>r)
})

// The side frames link two standards. The coloured foliage must stay
// clear of both pole ends even as the rail tilts on the way down.
const runs:string[]=[]
for(const [site] of stops.entries())for(const course of coursesAt(site)){
 const c=visit(course,site,0,false)
 for(const g of c.g.filter(g=>wingStyle(c,g)==='pergola')){
  runs.push(c.id+'/'+g.num)
  assert(!site&&!g.part&&g.l>=1)
  for(const low of [true,false])withDetail(low,()=>{
   const p=new T.Group(),h=Math.max(1.55,g.h+.44)
   for(const side of [-1,1])decorateWing(p,p,c,g,side,h,low)
   bake(p,true)
   assert.equal(p.children.length,1)
   const geo=(p.children[0] as T.Mesh).geometry
   assert(geo.index!.count/3<(low?8100:13000))
   assert(geo.attributes.color.array.every(Number.isFinite))
   let edge=Infinity
   check(p,x=>{edge=Math.min(edge,Math.abs(x))})
   for(const j of [0,1]){
    const f=fall(g,j)
    for(let i=0;i<=240;i++){
     const {tilt}=polePose(f,i/240)
     assert(Math.cos(tilt)*(g.w/2+.081)+.051*Math.abs(Math.sin(tilt))<edge)
    }
    for(const s of [-1,1]){
     const ray=new T.Raycaster(new T.Vector3(s*(g.w/2+.949),.64,.9),new T.Vector3(0,0,-1))
     assert(ray.intersectObject(p,true).some(hit=>Math.abs(hit.point.z+j*g.l)<.07))
    }
   }
  })
 }
}
assert.deepEqual(runs,['masters0/12','gp0s/6','challenge0/2','a/3','b/2','off/2'])
console.log('Timber oxers',runs)
// The small spiral has an opening in its centre and a return across
// the lower half. Probe both faces after the supports have been baked.
for(const low of [false,true])for(const side of [-1,1]){
 const c=coursesAt(0)[3],g=c.g.find(g=>wingStyle(c,g)==='ionic')!
 const root=new T.Group(),h=g.h+.44
 decorateWing(root,root,c,g,side,h,low)
 bake(root,true)
 root.updateMatrixWorld()
 const piece=root.children[0] as T.Mesh
 const shoot=(x:number,y:number,z:number)=>{
  const origin=new T.Vector3(side*(g.w/2+x),.109+(h-.135)*y/1.81,z)
  return new T.Raycaster(origin,new T.Vector3(0,0,-z)).intersectObject(piece)
 }
 for(const z of [-1,1]){
  assert.equal(shoot(.373,.338,z).length,0)
  for(const [x,y] of [[.117,.338],[.373,.555],[.373,.199],[.551,.338]]){
   const [hit]=shoot(x,y,z)
   assert.ok(hit&&hit.point.z*z>.107,'Missing inlay at '+[x,y,z,side,low])
  }
 }
}

// Both fan standards must clear the entire tilted pole, including its
// end grain. Check for relief on both sides of each plane after baking.
for(const low of [true,false])withDetail(low,()=>{
 const course=coursesAt(0).find(c=>c.id==='school')!
 const g=course.g[2]
 assert.equal(wingStyle(course,g),'anthemion')
 assert.equal(wingStyle(visit(course,0,0,true,true),g),'anthemion')
 const p=new T.Group()
 for(const side of [-1,1])decorateWing(p,p,course,g,side,1.55,low)
 bake(p,true)
 const geo=(p.children[0] as T.Mesh).geometry
 const triangles=geo.index!.count/3
 assert(triangles<(low?4700:18000))
 let edge=Infinity
 check(p,x=>{edge=Math.min(edge,Math.abs(x)-g.w/2)})
 let gap=Infinity
 for(const j of [0,1]){
  const f=fall(g,j)
  for(let i=0;i<=240;i++){
   const {tilt}=polePose(f,i/240)
   gap=Math.min(gap,edge+g.w/2-Math.cos(tilt)*(g.w/2+.081)-.051*Math.abs(Math.sin(tilt)))
  }
  for(const face of [-1,1])for(const side of [-1,1]){
   const ray=new T.Raycaster(new T.Vector3(side*(g.w/2+.48),.89,-j*g.l+.28*face),new T.Vector3(0,0,-face))
   const [hit]=ray.intersectObject(p,true)
   assert(hit&&(hit.point.z+j*g.l)*face>.04)
  }
 }
 console.log({low,triangles,fanClearance:gap})
 assert(gap>.04)
})

// The planed boards fit their original boxes. In both directions the
// two dark shoulders of each joint stay level with the horizontal tie.
for(const side of [-1,1]){
 const p=new T.Group(),t=1.84,x=side*2.655
 const board=(...args:Parameters<typeof wingBoard>)=>{
  wingBoard(...args)
  const [,,,cx,cy,cz,w,h,d,angle=0]=args
  const ab=Math.abs(Math.sin(angle)),ac=Math.cos(angle)
  const expected=new T.Vector3(ac*w+ab*h,ac*h+ab*w,d)
  const bounds=new T.Box3().setFromObject(p.children.at(-1)!,true)
  assert(bounds.getCenter(new T.Vector3()).distanceTo(new T.Vector3(cx,cy,cz))<1e-6)
  assert(bounds.getSize(new T.Vector3()).distanceTo(expected)<1e-6)
 }
 board(p,'post',0xfffbeb,x+.307*side,t*.432,0,.104,t*.86,.106)
 board(p,'shoe',0xae4528,x+.307*side,.069,0,.193,.138,.77)
 for(let j=0;j<5;j++)board(p,'picket',0xae4528,x+(j-2)*.114,.686,0,.105,1.17+.12*Math.sin(j*.93),.16,side*.12)
 for(const y of tieHeights)board(p,'tie',0xae4528,x,y,.08,.665,.086,.086)
 board(p,'ground',0xbf693f,0,.158,.221,.24,.32,.119,side*.27)
 bake(p,true)
 assert.equal(p.children.length,1)
 const g=(p.children[0] as T.Mesh).geometry,{position,normal,color}=g.attributes
 assert(g.index!.count/3<=360)
 const a=new T.Vector3(),b=a.clone(),c=a.clone()
 for(let j=0;j<g.index!.count;j+=3){
  const i=g.index!.getX(j)
  a.fromBufferAttribute(position,i)
  b.fromBufferAttribute(position,g.index!.getX(j+1)).sub(a)
  c.fromBufferAttribute(position,g.index!.getX(j+2)).sub(a)
  assert(b.cross(c).dot(a.fromBufferAttribute(normal,i))>0)
 }
 fenceDepth(g)
 for(const h of tieHeights){
  const band=(dy:number)=>{
   let red=0,count=0
   for(let i=0;i<position.count;i++)if(Math.abs(position.getZ(i)-.08)<1e-6&&Math.abs(position.getY(i)-h-dy)<1e-6){
    red+=color.getX(i);count++
   }
   assert.equal(count,10)
   return red/count
  }
  assert(band(-.044)<band(-.093)*.86)
  assert(band(.044)<band(.082)*.95)
 }
}

// Test both orientations after the static merge. The support, cap,
// shoe and height channel must all clear every tilted rail end.
for(const low of [true,false])withDetail(low,()=>{
 const w=2,corner=Math.hypot(w+.081,.051)
 for(const side of [-1,1])for(const z of [0,-1.1]){
  const p=new T.Group()
  standard(p,side,w,z,z?1.64:1.94,1.5,0xffeedd,0x295178,true,true,low)
  bake(p,true)
  assert.equal(p.children.length,1)
  check(p,x=>assert(x*side>corner+.003))
  const mesh=p.children[0] as T.Mesh
  const {index,attributes}=mesh.geometry
  const a=new T.Vector3(),b=a.clone(),c=a.clone()
  for(let i=0;i<index!.count;i+=3){
   const first=index!.getX(i)
   a.fromBufferAttribute(attributes.position,first)
   b.fromBufferAttribute(attributes.position,index!.getX(i+1)).sub(a)
   c.fromBufferAttribute(attributes.position,index!.getX(i+2)).sub(a)
   assert(b.cross(c).dot(a.fromBufferAttribute(attributes.normal,first))>0)
  }
  for(let j=0;j<3;j++){
   const y=1.5-.305*j-.081
   const ray=new T.Raycaster(new T.Vector3(w*side,y,z+.03),new T.Vector3(side,0,0))
   const hit=ray.intersectObject(p,true)[0]
   assert(hit&&Math.abs(hit.distance-.087)<1e-5)
   const piece=new T.Group()
   cup(piece,side,w,y+.081,z+.045*j,low,j)
   piece.updateMatrixWorld()
   const sockets=ray.intersectObject(piece,true)
   assert(sockets.some(h=>h.distance<hit.distance&&h.distance>.04))
   assert(new T.Box3().setFromObject(piece).intersectsBox(new T.Box3().setFromObject(mesh)))
  }
 }
})
