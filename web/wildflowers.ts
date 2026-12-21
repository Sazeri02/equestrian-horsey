import * as T from 'three'
import type {Gate} from '../content/courses'
import {rand,clip,mesh} from './mesh'
import {groundAt,markerRise} from './woodwork'

// Plant short drifts against the stone edging on both sides of the
// flags. Keep the flowers below the board on the numbered side.
export function wildflowers(g:Gate,low:boolean){
 const r=rand(38649*g.num+125*g.alt)
 const rise=markerRise(g)
 const count=low?19:36
 const {sin,cos,sqrt}=Math
 const xyz:number[]=[],uv:number[]=[],rgb:number[]=[],bend:number[]=[],indices:number[]=[]
 const tone=new T.Color()
 const palette=[[0,1,4],[5,8,9],[5,1,10],[7,6,11],[9,1,4]][g.num%5]
 for(const side of [-1,1]){
  const short=side===1
  // Closed, shaded interior below the divided leaves. In particular
  // keep the reduced plant count from revealing sky between stems.
  const start=xyz.length/3,nodes=low?10:16
  for(let row=0;row<=3;row++)for(let j=0;j<nodes;j++){
   const angle=j*2*Math.PI/nodes,radius=[1,.99,.72,.29][row]
   const x=side*(g.w/2+.565)+.337*radius*cos(angle)
   const z=-g.l*.51+.405*radius*sin(angle)
   const base=groundAt(g,x,z)
   const h=base+[-.055,.104,.216,.299][row]*(short?.55:1)
   xyz.push(x,short?Math.min(rise+.159,h):h,z)
   uv.push(.875,.875)
   tone.setHex([0x242314,0x29341b,0x344e21,0x485f27][row])
   rgb.push(tone.r,tone.g,tone.b)
   bend.push(0)
   const a=start+row*nodes+j,b=start+row*nodes+(j+1)%nodes
   if(row)indices.push(a-nodes,a,b-nodes,b-nodes,a,b)
   if(row===3&&j>0&&j<nodes-1)indices.push(a-j,b,a)
  }
  for(let i=0;i<count;i++){
   const a=i*2.39996+.31*r(),rad=sqrt((i+.82*r())/count)
   const dx=cos(a),dz=sin(a)
   const x=side*(g.w/2+.565)+.325*rad*dx,z=-g.l*.51+.418*rad*dz
   const base=groundAt(g,x,z)
   const height=(.193+.188*sqrt(1-rad*rad)+.085*r())*(short?.58:1)
   const h=short?Math.min(rise+.234,base+height):base+height
   const swing=.009+.022*r()
   const add=(u:number,y:number,v:number,col:number,light:number,cell=15,s=0,t=0)=>{
    const k=xyz.length/3
    xyz.push(x+u,y,z+v)
    uv.push((cell%4+.5+.49*s)/4,((cell>>2)+.5+.49*t)/4)
    tone.setHex(col).multiplyScalar(light)
    rgb.push(tone.r,tone.g,tone.b)
    bend.push(swing*clip((y-base)/.42)**2)
    return k
   }
   // Bent stems converge into the leaves below each head. Start
   // underground on the downhill side as well as the uphill side.
   const spin=a+.87*(r()-.5),c=cos(spin),s=sin(spin)
   const n=add(-.047*c,base-.046,-.047*s,0x243e1a,.39)
   add(-s*.004,h,c*.004,0x72963a,1.15)
   add(s*.004,h,-c*.004,0x658431,.84)
   indices.push(n,n+1,n+2)
   // Veined leaves emerge alternately up the stem. The last pair
   // folds back under the head and the lower pair covers the stones.
   const leaves=low?4:6
   for(let k=0;k<leaves;k++){
    const a=spin+k*2.4+.41*r(),cx=cos(a),sz=sin(a)
    const high=k/leaves,L=(.143-.062*high)*(.78+.53*r()),w=(.04+.025*r())*(low?1.25:1)
    const start=base+.029+high*(h-base-.066)
    const color=[0x4e682e,0x739735,0x557434,0x6f8030][(i+k)%4]
    const first=xyz.length/3,rows=low?1:2
    for(let j=0;j<=rows;j++)for(const side of [-1,1]){
     const t=j/rows,along=L*t,wide=w*side
     const rise=t*(.068-.028*high)+.042*sin(t*Math.PI)
     const y=Math.min(h-.018,start+rise+wide*.21)
     add(along*cx-wide*sz-.031*(1-high)*c,y,along*sz+wide*cx-.031*(1-high)*s,
      color,(.39+.71*t)*(.74+.47*high),12+k%2,side,t*2-1)
    }
    for(let j=0;j<rows;j++){
     const b=first+2*j
     indices.push(b,b+1,b+2,b+2,b+1,b+3)
    }
   }
   const light=.85+.41*r(),tilt=.28+.78*rad**2+.44*(r()-.5)
   const cell=palette[Number(rad>.7)+Number(r()>.69)]
   const size=(low?.071:.057)*(.66+.53*r()),rows=low?1:2
   const first=xyz.length/3
   for(let j=0;j<=rows;j++)for(let k=0;k<=rows;k++){
    const u=2*k/rows-1,v=2*j/rows-1
    const rim=low?0:.006*(u*u+v*v)
    const forward=size*u*cos(tilt)+rim*sin(tilt)
    add(c*forward-s*v*size,h+rim*cos(tilt)-u*size*sin(tilt),s*forward+c*v*size,
     0xffffff,light*(1+rim*11),cell,u,v)
   }
   for(let j=0;j<rows;j++)for(let k=0;k<rows;k++){
    const b=first+j*(rows+1)+k
    indices.push(b,b+rows+1,b+1,b+1,b+rows+1,b+rows+2)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.name='Roadside annuals '+g.num
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[0,2].map(axis=>{
  const deltas=new T.BufferAttribute(new Float32Array(xyz.length),3)
  for(let i=0;i<bend.length;i++)deltas.array[i*3+axis]=bend[i]
  return deltas
 })
 return geo
}

// Use the same world direction as the waving markers. Amplitude grows
// with stem height and the root never moves.
export function roadside(local:T.Group,g:Gate,low:boolean,surface:T.Material){
 const o=mesh(local,wildflowers(g,low),surface)
 o.name=o.geometry.name
 const weights=o.morphTargetInfluences!
 const across=g.d[1]-.51*g.d[0],along=-g.d[0]-.51*g.d[1]
 const phase=g.p[0]*.013-g.p[1]*.008
 return (tick:number)=>{
  const t=tick/120
  const gust=.49+.33*Math.sin(4.19*t+phase)+.18*Math.sin(2.43*t+phase)
  weights[0]=gust*across;weights[1]=gust*along
 }
}
