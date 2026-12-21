import {jawWidth} from './mandible'
import * as T from 'three'
import {V,clip} from './mesh'

export const splitter={x:.024,y:-.046,z:.0692,radius:.009}

// A rolled edge either side of the woven face. Keep the ribbon frame
// perpendicular to the path where the strap turns under the chin.
export function webbing(side:number,low:boolean,keeper:boolean,which=0){
 const path=keeper?
  [[.027,.044,.087],[.025,.01,.081],[.024,-.013,.078],[splitter.x,splitter.y,splitter.z],[.026,-.066,.058],[.04,-.087,.038],[.048,-.099,.021],[.049,-.101,-.001]]:
  [[-.073,.043,.084],[-.047,-.011,.083],[-.015,-.041,.077],[.002,-.049,.074],[splitter.x,splitter.y,splitter.z]]
 if(keeper&&which===1){
  path[1][0]+=.001
  path[2][0]+=.0017
 }
 if(!keeper&&which===1){
  // No rolled hair behind this ear. Turn in towards the skull.
  path[0][2]=.079
  path[1][2]=.072
  path[2][2]=.0706
  path[3][2]=.0708
 }
 const w=keeper?.0061:.0051
 // Adjust the guiding knots before computing the tangent so the
 // rolled edges of the webbing turn smoothly beneath each jaw.
 if(keeper){
  path[4][2]=.0568*jawWidth(-.066,which)-(which===2?.00035:0)
  path[5][2]=.0388*jawWidth(-.087,which)
  path[6][2]=.021*jawWidth(-.097,which)
 }
 const spline=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,side*z)))
 const pos:number[]=[],idx:number[]=[],rgb:number[]=[],uv:number[]=[]
 const length=spline.getLength()
 const edge=1-.00062/w
 const profile=low?[[edge,1],[-edge,1],[-1,.42],[-1,-.42],[-edge,-1],[edge,-1],[1,-.42],[1,.42]]:
  [[edge,.96],[.77,1.07],[.61,.96],[0,1.045],[-.61,.96],[-.77,1.07],[-edge,.96],[-1,.6],[-1,-.59],[-edge,-1],[edge,-1],[1,-.59],[1,.6]]
 const color=new T.Color(0x252226)
 function strip(n:number,start:number,end:number,loop:boolean){
  const base=pos.length/3,cols=profile.length
  for(let i=0;i<=n;i++){
   const t=start+(end-start)*i/n,p=spline.getPointAt(t),d=spline.getTangentAt(t)
   const outside=V(.22,-clip((-p.y-.05)*20),side*clip(p.z*side*22)).normalize()
   const width=V().crossVectors(d,outside).normalize(),normal=V().crossVectors(width,d)
   const bulge=loop?1.15*Math.sin(Math.PI*i/n)**.53-.15:0
   for(const [a,b] of profile){
    const x=a*(w+bulge*.00126),y=b*(.00145+bulge*.00147)
    pos.push(...p.clone().addScaledVector(width,x).addScaledVector(normal,y).toArray())
    // Run the warp by arc length and turn the weave across each
    // rounded edge, with a narrower return on the underside.
    if(!low)uv.push(.5+a*(.446-.016*b),length*t/.04)
    const lip=Math.abs(a),thread=lip===.77&&b>0
    const tone=loop?.73+bulge*.88:b<0?.46:thread?1.15+1.46*(i%2):lip>.8?.57:1
    rgb.push(color.r*tone,color.g*tone,color.b*tone)
   }
   if(i)for(let j=0;j<cols;j++){
    const a=base+(i-1)*cols+j,b=base+(i-1)*cols+(j+1)%cols
    idx.push(a,a+cols,b,b,a+cols,b+cols)
   }
  }
 }
 strip(low?17:keeper?64:40,0,1,false)
 if(keeper)strip(low?3:6,.598,.66,true)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 if(!low)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 g.userData.preserveTint=true
 return g
}
