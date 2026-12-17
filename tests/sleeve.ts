import assert from 'node:assert/strict'
import {Color,Group,Vector3,MeshStandardMaterial} from 'three'
import {clothing} from '../web/apparel'
import {coatButtons,habitShape} from '../web/habit'

const a=new Vector3(),b=a.clone(),c=a.clone(),v=a.clone()
for(const low of [false,true]){
 // Sample the actual centre edge of the triangulated jacket.
 const g=habitShape(false,low),{position:p,uv}=g.attributes
 const front=[]
 for(let i=0;i<p.count;i++)if(uv.getX(i)===1)front.push(a.fromBufferAttribute(p,i).clone())
 for(const {x,y} of coatButtons()){
  const i=front.findIndex(q=>q.y>=y),l=front[i-1],r=front[i]
  const contact=l.clone().lerp(r,(y-l.y)/(r.y-l.y))
  assert.ok(Math.abs(contact.x-x)<1e-6)
 }
 let min=1,count=0,max=0
 for(const side of [-1,1]){
  const {cloth,n,pose}=clothing(new Group(),side,low,'arm',new Color(0x12284d))
  const {position}=cloth.geometry.attributes,index=cloth.geometry.index!.array
  const start=new Vector3(),elbow=new Vector3(0,-.304,0),end=new Vector3(),axis=new Vector3(0,0,1)
  const draw=(k:number)=>{
   const theta=k*Math.PI/180
   end.set(Math.sin(theta),-Math.cos(theta),.084*side).setLength(.284).add(elbow)
   pose(start,elbow,end,axis)
  }
  draw(12)
  // The shoulder rolls into the jacket instead of ending in a ball.
  // Measure the centre of the first ring independently of tessellation.
  let centre=0
  for(let i=0;i<n;i++)centre+=position.getZ(i)/n
  assert.ok(centre*side<-.032&&centre*side>-.038)
  const uv=cloth.geometry.attributes.uv,thread=(cloth.material as MeshStandardMaterial).map
  if(low){
   assert.equal(uv,undefined)
   assert.equal(thread,null)
  }else{
   assert.ok(thread?.generateMipmaps)
   assert.equal(uv.count,position.count)
   assert.ok(uv.array.every(Number.isFinite))
  }
  const cut=uv?.array.slice()
  const normal=cloth.geometry.attributes.normal,bind=position.array.slice(),last=bind.slice()
  for(let k=13;k<=105;k++){
   draw(k)
   for(let i=0;i<position.count;i++){
    const d=a.fromBufferAttribute(position,i).distanceTo(b.fromArray(last,3*i))
    max=Math.max(max,d)
   }
   last.set(position.array)
   // Exclude the tiny return underneath the white shirt cuff.
   for(let i=0;i<index.length-6*n*6;i+=3){
    const j=index[i]
    a.fromBufferAttribute(position,j)
    b.fromBufferAttribute(position,index[i+1]).sub(a)
    c.fromBufferAttribute(position,index[i+2]).sub(a)
    const face=b.cross(c).normalize()
    const cosine=Math.min(face.dot(v.fromBufferAttribute(normal,j)),face.dot(v.fromBufferAttribute(normal,index[i+1])),face.dot(v.fromBufferAttribute(normal,index[i+2])))
    min=Math.min(min,cosine)
    count++
   }
  }
  draw(12)
  assert.deepEqual(position.array,bind)
  assert.deepEqual(uv?.array,cut)
 }
 console.log({low,min,count,max})
 assert.ok(max<.006)
 assert.ok(min>.25)
}
