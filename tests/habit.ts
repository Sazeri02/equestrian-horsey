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
  root.add(new Mesh(g,new MeshStandardMaterial()))
  const back=riderBack(root)
  const {position:p,uv}=g.attributes
  const bind=p.array.slice()
  for(let i=0;i<p.count;i++)if(p.getX(i)<-.08){
   assert.ok(p.getZ(i)*(uv.getX(i)-.5)>=-1e-7)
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
 }
}
console.log('Coat, vest and saddlecloth triangles checked',count,'minimum normal alignment',min)
