import assert from 'node:assert/strict'
import {Vector3,Group,Mesh,MeshStandardMaterial} from 'three'
import type {BufferGeometry} from 'three'
import {habitShape} from '../web/habit'
import {clothShape,drape} from '../web/saddlecloth'
import {riderBack} from '../web/back'

let count=0,min=1
function check(g:BufferGeometry){
 const {position:p,uv,normal:n}=g.attributes
 const index=g.index!.array
 const a=new Vector3(),b=a.clone(),c=a.clone(),d=a.clone()
 for(let i=0;i<index.length;i+=3){
  const j=index[i],k=index[i+1],l=index[i+2]
  const u=(uv.getX(k)-uv.getX(j))*(uv.getY(l)-uv.getY(j))
  const v=(uv.getX(l)-uv.getX(j))*(uv.getY(k)-uv.getY(j))
  assert.ok(u-v>0,'Number can fold or read backwards')
  a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l)
  const face=b.sub(a).cross(c.sub(a)).normalize()
  const normal=d.fromBufferAttribute(n,j).normalize()
  min=Math.min(min,face.dot(normal))
  assert.ok(min>.55,'Inverted or collapsed panel')
  count++
 }
}
for(const low of [false,true]){
 for(const side of [-1,1]){
  const g=clothShape(side,low)
  check(g)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs((uv.getX(i)-.5)*.8-side*p.getX(i))<1e-6)
   assert.ok(Math.abs(uv.getY(i)*.45+1.2-p.getY(i))<1e-6)
  }
  const draw=drape(g),bind=p.array.slice(),print=uv.array.slice()
  draw(0,.82,0)
  const free=p.array.slice()
  assert.ok(side*(free[2]-bind[2])>.01)
  for(const breath of [-1,0,1])for(const release of [0,.5,1])for(const swing of [-1,0,1]){
   draw(breath,release,swing)
   check(g)
   assert.deepEqual(uv.array,print)
   for(let i=0;i<p.count;i++){
    const k=i*3
    const d=Math.hypot(p.getX(i)-bind[k],p.getY(i)-bind[k+1],p.getZ(i)-bind[k+2])
    assert.ok(d<.036)
    if(bind[k+1]>=1.47||bind[k]>.19)assert.equal(d,0)
   }
  }
  draw(0,.82,0)
  assert.deepEqual(p.array,free)
 }
 for(const xc of [true,false]){
  const g=habitShape(xc,low),root=new Group()
  const material=new MeshStandardMaterial()
  material.name=xc?"Numbered vest":"Competition coat"
  root.add(new Mesh(g,material))
  const back=riderBack(root)
  const {position:p,uv}=g.attributes
  const bind=p.array.slice()
  for(let i=0;i<p.count;i++)if(p.getX(i)<-.08){
   assert.ok(p.getZ(i)*(uv.getX(i)-.5)>=-1e-7)
  }
  if(!xc){
   // The upper edge catches a high rear light above the pressed seam.
   // Track the same two strips of cloth as the rider changes angle.
   const light=(height:number)=>{
    const n=g.attributes.normal
    let sum=0,count=0
    for(let i=0;i<n.count;i++){
     if(Math.abs(uv.getX(i)-.5)>.09||Math.abs(uv.getY(i)*.576-.091-height)>1e-6)continue
     sum+=-.6*n.getX(i)+.8*n.getY(i)
     count++
    }
    assert(count>=5)
    return sum/count
   }
   const read=(angle:number)=>{
    back.align(.12,angle-.12)
    back.dress(new Vector3(.034,0,0),new Vector3(-.02,0,0))
    const seam=light(.414),rim=light(.43)
    assert(rim>seam+.14&&rim<1)
    return {seam,rim}
   }
   const upright=read(0),fold=read(-.18)
   assert(fold.seam>upright.seam+.1&&fold.rim>upright.rim+.07)
   assert.deepEqual(read(0),upright)
   console.log({low,upright,fold})
  }
  for(let i=-6;i<=6;i++){
   const t=i/6
   back.align(.18*t,-.19*t)
   const delta=new Vector3(.027*t,-.009*t,.004*t)
   back.dress(delta,delta.clone().negate())
   check(g)
  }
  back.pose(0,0)
  for(let i=0;i<bind.length;i++)assert.ok(Math.abs(bind[i]-p.array[i])<1e-7)
  // Compare the same pose without gathers. Each shoulder draws only its
  // own side taut. Account for the existing clavicle translation first.
  if(!xc){
   const flat=g.clone(),other=new Group()
   other.add(new Mesh(flat,new MeshStandardMaterial()))
   const reference=riderBack(other),base=flat.attributes.position
   const samples=(a:number,b:number)=>{
    back.align(0,0);reference.align(0,0)
    const l=new Vector3(a,0,0),r=new Vector3(b,0,0)
    back.dress(l,r);reference.dress(l,r)
    let left=0,right=0
    for(let i=0;i<p.count;i++){
     const crease=base.getX(i)-p.getX(i)
     if(bind[i*3]>0||bind[i*3+1]<.195||bind[i*3+1]>.414)assert.equal(crease,0)
     assert.ok(Math.abs(crease)<.008)
     if(bind[i*3+2]<-.084)left=Math.max(left,crease)
     if(bind[i*3+2]>.084)right=Math.max(right,crease)
    }
    check(g)
    return [left,right]
   }
   const rest=samples(0,0),still=p.array.slice(),norm=g.attributes.normal.array.slice()
   const left=samples(.034,0),right=samples(0,.034)
   for(let i=0;i<2;i++){
    assert.ok(rest[i]>.004)
    assert.ok([left,right][i][i]<.55*rest[i])
    assert.equal([right,left][i][i],rest[i])
   }
   console.log({low,rest,left,right})
   samples(0,0)
   assert.deepEqual(p.array,still)
   assert.deepEqual(g.attributes.normal.array,norm)
  }
 }
}
console.log('Coat, vest and saddlecloth triangles checked',count,'minimum normal alignment',min)
