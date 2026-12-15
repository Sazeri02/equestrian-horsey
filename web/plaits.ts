import * as T from 'three'
import {V,rand,mix} from './mesh'
import {grooming} from './groom'
const {PI,sin,cos}=Math

// Roll a three-strand braid back onto a gathered section of mane.
// The braid runs across the crest, with its end tucked down on the right.
export function plaits(low:boolean,mount:number,height:(x:number)=>number){
 const {mane,streak,tip}=grooming[mount],rng=rand(66+mount)
 const base=new T.Color(mane),shine=new T.Color(streak),warm=new T.Color(tip)
 const position:number[]=[],uv:number[]=[],color:number[]=[],index:number[]=[]
 const count=mount===3?12:13,sides=low?5:7
 // Space the sections by arc length. Equal steps in x would crowd the poll.
 const arc=[0],start=.448,dx=.002
 for(let i=1;i<=270;i++){
  const x=start+i*dx
  arc.push(arc[i-1]+Math.hypot(dx,height(x)-height(x-dx)))
 }
 const span=arc[270]/count
 const point=V(),shade=new T.Color()
 for(let k=0;k<count;k++){
  const d=span*(k+.5+.106*(rng()-.5)),i=arc.findIndex(s=>s>=d)
  const x=start+dx*(i-(arc[i]-d)/(arc[i]-arc[i-1]))
  const slope=(height(x+.006)-height(x-.006))/.012
  const along=V(1,slope,0).normalize(),up=V(-along.y,along.x,0)
  const anchor=V(x,height(x),(rng()-.5)*.004)
  const size=.88+.20*rng(),cant=(rng()-.5)*.24
  function vertex(a:number,b:number,z:number,u:number,v:number,strength:number,hue:number){
   point.copy(anchor).addScaledVector(along,size*(a+cant*z)).addScaledVector(up,b*size)
   position.push(point.x,point.y,point.z+z*size)
   uv.push(u,v)
   shade.copy(base).lerp(shine,hue).lerp(warm,.027*v).multiplyScalar(strength)
   color.push(shade.r,shade.g,shade.b)
  }
  function ring(j:number,l:number){
   if(!j||!l)return
   const p=position.length/3-1,q=p-sides-1
   index.push(q-1,q,p,q-1,p,p-1)
  }
  // Root fans narrow as they leave the hide. The lower rim is buried.
  for(const [j,[h,w,z]] of [[-.011,.030,.018],[.002,.025,.014],[.011,.015,.012],[.018,.009,.009]].entries()){
   for(let l=0;l<=sides;l++){
    const a=2*PI*l/sides
    vertex(w*cos(a),h,-z*sin(a),.069*l/sides+.069*k,j/4,.32+.18*j,.17)
    ring(j,l)
   }
  }
  const steps=low?10:18,phase=rng()*.7
  for(let strand=0;strand<3;strand++){
   const hue=.22+.39*rng()
   for(let j=0;j<=steps;j++){
    const t=j/steps,turn=mix(-.72,PI+.94,t),angle=phase+2*PI*(1.17*t+strand/3)
    // At each crossing one bundle passes over, the other underneath.
    const fullness=.56+.44*sin(PI*t),weave=.0116*sin(angle)*fullness
    const radius=.012+.0044*sin(2*angle)*fullness
    const width=.0082*fullness
    for(let l=0;l<=sides;l++){
     const a=2*PI*l/sides,r=radius+width*sin(a)
     vertex(weave+width*cos(a),.0085+r*sin(turn),-r*cos(turn),
      .068*k+.019*(strand+l/sides),t,(.74+.26*sin(a))*fullness,hue)
     ring(j,l)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 // Share the normal at each wrapped texture seam.
 const normal=g.attributes.normal
 for(let j=0;j<normal.count;j+=sides+1){
  const v=point.fromBufferAttribute(normal,j).add(V().fromBufferAttribute(normal,j+sides)).normalize()
  for(const i of [j,j+sides])normal.setXYZ(i,v.x,v.y,v.z)
 }
 return g
}

// Contact shade under the gathered hair. The actor owns this pigment
// attribute. The source sculpt and its other instances must stay clean.
export function shadeCrest(g:T.BufferGeometry,height:(x:number)=>number){
 const {position:p,color:c}=g.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(y<1.56||x<.404||x>1.036||Math.abs(z)>.074)continue
  const gap=Math.max(.455-x,x-.978,0)
  const light=1-.57*Math.exp(-((z/.022)**2+(gap/.027)**2+((y-height(x))/.023)**2))
  c.setXYZ(i,c.getX(i)*light,c.getY(i)*light,c.getZ(i)*light)
 }
}
