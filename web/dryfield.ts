import * as T from 'three'
import {trenchCutter} from './excavate'
import {rand,canvasTexture,clip} from './mesh'
import {Course,P,len,terrain,suggested} from '../content/courses'

// Tileable earth with dry chalk flecks, shaded pebbles and clumped dust.
// The compacted path uses the same spatial scale as the neighbouring hill.
export function drySoil(path:boolean,low:boolean){
 const r=rand(path?301:5357),size=low?512:1024
 function lattice(n:number){
  const values=Float32Array.from({length:n*n},()=>r()-.5)
  return (x:number,y:number)=>{
   const a=x*n/size,b=y*n/size,i=Math.floor(a),j=Math.floor(b),p=a-i,q=b-j
   const row=(v:number)=>values[v*n+i]*(1-p)+values[v*n+(i+1)%n]*p
   return row(j)*(1-q)+row((j+1)%n)*q
  }
 }
 const l=lattice(6),m=lattice(19),s=lattice(55),k=lattice(147)
 const map=canvasTexture(size,size,c=>{
  const frame=c.createImageData(size,size)
  const base=path?[192,155,109]:[158,143,89]
  for(let j=0,n=0;j<size;j++)for(let i=0;i<size;i++){
   const olive=l(i,j),dust=m(i,j)
   const v=1+.16*olive+.16*dust+.12*s(i,j)+.128*k(i,j)+.43*(r()-.5)
   frame.data[n++]=base[0]*v+olive*13
   frame.data[n++]=base[1]*v+dust*7
   frame.data[n++]=base[2]*v+12*dust
   frame.data[n++]=255
  }
  c.putImageData(frame,0,0)
  c.scale(size/1024,size/1024)
  for(let i=0;i<(path?3900:27000);i++){
   const x=r()*1024,y=r()*1024,a=r()*2*3.142,b=path?.89+3.6*r()**5:2.1+r()*5.1
   const u=b*Math.cos(a),v=b*Math.sin(a)
   if(path){
    c.fillStyle='#4c2f1666';c.beginPath();c.ellipse(x,y+b*.35,b,b*.72,a,0,6.284);c.fill()
    c.fillStyle=i%2?'#fbe2ae9d':'#937456b3';c.beginPath();c.ellipse(x+.3,y-.36,b*.95,b*.67,a,0,6.284);c.fill()
   }else{
    c.fillStyle=i%3?'#ffed8e42':'#2532135c'
    c.beginPath();c.moveTo(x,y);c.lineTo(x+u,y+v);c.lineTo(x-v*.32,y+u*.32);c.fill()
   }
  }
 })
 map.name=path?'Worn ochre path':'Summer pasture'
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=low?1:6
 return map
}
export function trackWear(c:Course){
 const water=c.g.filter(g=>g.k&&[11,26].includes(g.num))
 return ([x,v]:P)=>{
  let moisture=0
  for(const g of water){
   const dx=x-g.p[0],dv=v-g.p[1],d=dx*g.d[0]+dv*g.d[1],w=dx*g.d[1]-dv*g.d[0]
   moisture=Math.max(moisture,clip(1-Math.hypot(w,Math.max(-d,d-14,0))/8.5))
  }
  const shade=1-.38*moisture+.044*Math.sin(.71*x+.18*v)+.051*Math.cos(.31*v-.073*x)
  const width=4.06+.46*Math.sin(.12*x+.32*v)+.24*Math.cos(.76*x-.13*v)
  return {width,shade}
 }
}

export function fieldPath(c:Course,r=rand(111)){
  const pos=[],uv=[],idx=[],tones:number[]=[]
  const wear=trackWear(c)
  let walked=0
  for(let i=0;i<c.route.length;i++){
   const [x,y]=c.route[i],a=c.route[Math.max(0,i-1)],b=c.route[Math.min(c.route.length-1,i+1)],length=len(a,b)
   const {shade,width}=wear(c.route[i])
   if(i)walked+=len(a,c.route[i])
   for(let s of [-1,-.69,.69,1]){
    let w=s*(width+.18*r()),u=x+w*(b[1]-a[1])/length,v=y-w*(b[0]-a[0])/length
    pos.push(u,terrain(u,v)+.044,-v);uv.push((s+1)/2,walked/7);tones.push(shade,shade,shade,Math.abs(s)>.7?.0:.72+r()*.16)
   }
   let j=4*i
   if(i)for(let a=j;a<j+3;a++)idx.push(a-4,a-3,a,a,a-3,a+1)
  }
  // The two sets of flags must both have a visible line out of the
  // turn. Use the actual assisted route, tapering it into the main trail.
  if(c.g.some(g=>g.alt)){
   const branch=suggested(c,true)
   let previous=-1
   for(let i=1;i<branch.length-1;i++){
    const delta=len(c.route[i],branch[i])
    if(delta<.04){previous=-1;continue}
    const [x,v]=branch[i],a=branch[i-1],b=branch[i+1],l=len(a,b)
    const j=pos.length/3
    for(const d of [-1,-.54,.54,1]){
     const w=d*(3.37+.22*Math.sin(i*.067)),u=x+w*(b[1]-a[1])/l,y=v-w*(b[0]-a[0])/l
     pos.push(u,terrain(u,y)+.047,-y);uv.push((d+1)/2,i*.064)
     tones.push(.95,.99,1,Math.abs(d)===1?0:.65*clip(delta*.5))
    }
    if(previous>=0)for(let a=j;a<j+3;a++)idx.push(a-4,a-3,a,a,a-3,a+1)
    previous=j
   }
  }
  const trail=new T.BufferGeometry()
  trail.setAttribute('position',new T.Float32BufferAttribute(pos,3));trail.setAttribute('uv',new T.Float32BufferAttribute(uv,2));trail.setAttribute('color',new T.Float32BufferAttribute(tones,4));trail.setIndex(idx);trail.computeVertexNormals()
  const cuts=c.g.filter(g=>g.k===6)
  if(cuts.length)trenchCutter(trail,512*cuts.length)(cuts)
  return trail
}
