import {shell} from './equipment'
import {sculptExpression,expressionAt,cornea} from './expression'
import * as T from 'three'
import {V,mesh,oval,curve,loft,material,group,bake,clip,rand} from './mesh'
const {abs,sqrt,cos,sin,PI,exp}=Math
// Head local axes match the horse. Cross-sections are defined from the chin
// up. A second surface for each eye follows the orbital contour exactly.
export function portrait(face:T.Group,which:number,low:boolean,silk:T.Material,field:boolean){
 const hat=group(face)
 const base=[0xe4a889,0xae6c51,0xe0ab93][which]
 const hair=[0x331e17,0x211913,0x653525][which]
 const skin=material(new T.Color(base).multiplyScalar(.56).getHex(),.69),black=0x191717
 const helmet=field?silk:material(0x10192c,.66)
 const sections=[
  [-.100,.047,.004,.004],[-.098,.047,.019,.023],[-.092,.037,.032,.04],
  [-.082,.025,.044,.054],[-.069,.014,.055,.069],[-.054,.007,.062,.079],
  [-.042,.006,.065,.082],[-.028,.004,.071,.085],[-.014,.002,.075,.089],
  [.003,.002,.076,.092],[.021,.001,.079,.097],[.046,-.002,.083,.101],
  [.072,-.006,.083,.093],[.103,-.013,.072,.08],[.133,-.015,.044,.047],[.144,-.016,.002,.002]
 ]
 function shape(y:number){
  let n=0
  while(n<sections.length-2&&y>sections[n+1][0])n++
  const a=sections[n],b=sections[n+1],span=b[0]-a[0],t=clip((y-a[0])/span)
  return [1,2,3].map(j=>{
   const m=sections[n-1]||a,p=sections[n+2]||b
   const da=(b[j]-m[j])*span/(b[0]-m[0]),db=(p[j]-a[j])*span/(p[0]-a[0])
   const width=j===2?1+[0,.053,-.031][which]*bell(y+.057,.04):1
   return width*(a[j]+(b[j]-a[j])*t*t*(3-2*t)+t*(1-t)*(da*(1-t)-db*t))
  })
 }
 const bell=(v:number,w:number)=>exp(-v*v/(w*w))
 function details(y:number,z:number){
  const a=abs(z)
  const ala=.0118+[0,.0012,-.0006][which]
  const nasalWidth=.0097+[0,.0014,-.0003][which]
  const nostril=bell(a-ala+.002,.0038)*bell(y+.034-.18*(a-.01),.0019)
  const wing=bell(a-ala,.0058)*bell(y+.029,.0063)
  const sulcus=bell(a-ala-.005,.0027)*bell(y+.029,.0063)
  const fold=bell(a-(.017-.44*(y+.032)),.0038)*bell(y+.043,.012)
  const nose=.0136*bell(z,nasalWidth)*bell(y+.014,.027)+.0104*bell(z,.0101)*bell(y+.026,.009)
   +.010*wing+.006*bell(z,.0041)*bell(y+.034,.005)-.0036*nostril-.0013*sulcus
  const eye=bell(a-.032,.022)*bell(y-.001,.014)
  const cheek=bell(a-.043,.021)*bell(y+.021,.018)
  const brow=bell(a-.033,.026)*bell(y-.015,.008)
  const trough=bell(a-.03,.015)*bell(y+.008-.002*bell(a-.016,.007),.0035)
  const jaw=bell(a-.043,.021)*bell(y+.047,.018)
  const philtrum=bell(a-.004,.0026)*bell(y+.042,.006)
  const seam=y+.053+.0006*bell(a-.012,.006)-.00065*bell(a-.022,.004)+.00053*sin(z*174)
  const width=clip((.025-a)/.011)
  const top=width*bell(seam-.0028,.003+.0021*bell(a-.005,.004))
  const bottom=width*bell(seam+.0036,.0042)
  const split=bell(seam,.00112)*clip((.024-a)/.005)
  const corner=bell(a-.022,.0039)*bell(y+.053,.0035)
  const lips=.0043*top+.0042*bottom-.0015*split+.0016*width*bell(seam,.009)
  const chin=.005*bell(y+.084,.013)*bell(z,.021)-.003*bell(y+.067,.006)*bell(z,.015)
  // The ridge beneath the eye blends into the broader zygoma. Keep
  // the hollows off the eyelid seam, where the cornea meets the skin.
  const midFace=.0019*bell(a-.042,.017)*bell(y+.015-.21*(a-.044),.008)
    -.0018*bell(a-.053,.017)*bell(y+.046,.015)
    -.0011*bell(a-.023,.0035)*bell(y+.054,.0031)
    +.0012*bell(a-.017,.008)*bell(y+.06,.006)
    -.0012*bell(a-.014,.011)*bell(y+.07,.005)
    +.00073*bell(z-.002,.009)*bell(y+.081,.012)
  const dx=midFace+nose-.0102*eye+.0073*cheek+.0046*brow-.0013*trough-.003*jaw+.0018*philtrum+lips+chin-.0011*fold+.002*bell(a-.022,.016)*bell(y+.045,.01)
  const shade=1-.38*eye-.126*brow-.105*trough-.32*bell(y+.035,.0043)*bell(a,.015)-.175*fold-.19*sulcus-.57*nostril
   -.11*bell(a-.017,.003)*bell(y+.031,.005)-.24*bell(y+.065,.005)*bell(a,.017)-.42*corner
  return {dx,shade,cheek,top,bottom,split,wing,eye,trough}
 }
 function xAt(y:number,z:number){
  const [x,w,d]=shape(y)
  return x+d*sqrt(Math.max(0,1-(z/w)**2))+details(y,z).dx
 }
 const pos=[],co=[],idx=[],ny=low?66:120,nx=low?78:154
 const color=new T.Color(base)
 for(let i=0;i<=ny;i++){
  // Spend more rings on the mouth, nose and eyelids than the skull.
  const t=i/ny,y=t<.14?-.100+.033*t/.14:t<.44?-.067+.027*(t-.14)/.30:t<.86?-.04+.064*(t-.44)/.42:.024+.12*(t-.86)/.14
  const [x,w,d]=shape(y)
  for(let j=0;j<nx;j++){
   const angle=j/nx*2*PI,t=angle-.66*sin(angle),z=w*sin(t),front=cos(t),q=details(y,z)
   const shade=(front>0?q.shade:1)*(.99-.56*clip((y+.016)/.051)-.32*clip((-y-.075)/.025)-.18*bell(z,.061)*bell(y+.095,.011))
   pos.push(x+d*front+(front>0?q.dx*clip(front*2):0),y,z)
   const lip=front>0?q.top+.73*q.bottom:0
   const mottling=sin(181*z+92*y)*sin(277*z-243*y)
   const fleck=Math.max(0,sin(990*z+450*y+1.4*mottling)*cos(669*z-811*y))**10
   const blush=front>0?q.cheek+.47*q.wing+.28*q.trough:0
   const hollow=bell(abs(z)-.054,.014)*bell(y+.047,.016)
   const socket=bell(abs(z)-.034,.024)*bell(y+.004,.014)
   const tone=shade*(1-(front>0?.79*q.split:0))*(1+.025*mottling-.15*fleck*blush-.083*hollow-.057*socket)
   co.push(color.r*tone*(1+.066*blush-.24*lip),color.g*tone*(1-.129*blush-.66*lip),color.b*tone*(1-.066*blush-.46*lip))
   const a=i*nx+j,b=i*nx+(j+1)%nx
   if(i)idx.push(a-nx,a,b,b,b-nx,a-nx)
  }
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));surface.setAttribute('color',new T.Float32BufferAttribute(co,3));surface.setIndex(idx);surface.computeVertexNormals()
 sculptExpression(surface)
 const complexion=new T.MeshStandardMaterial({vertexColors:true,roughness:.61})
 // The warm bounce from the cheeks remains subtle in helmet shadow.
 // Fine grain is evaluated in head space so a seek cannot cause crawling.
 complexion.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 facePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facePoint=position;')
  shader.fragmentShader='varying vec3 facePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=facePoint*742.;
   float fade=1.-smoothstep(.35,1.35,length(fwidth(cell)));
   vec3 p=fract(floor(cell)*vec3(.1031,.1030,.0973));
   p+=dot(p,p.yzx+33.33);
   float pore=fract((p.x+p.y)*p.z)-.5;
   vec2 cheek=vec2(abs(facePoint.z)-.044,facePoint.y+.023);
   float cheekbone=exp(-dot(cheek,cheek)*1850.);
   vec2 bridge=vec2(facePoint.z,facePoint.y+.026);
   float nose=exp(-dot(bridge,bridge)*3600.);
   float face=smoothstep(.02,.066,facePoint.x);
   float temple=smoothstep(.047,.076,abs(facePoint.z));
   float lip=1.-smoothstep(.65,1.,length(vec2(facePoint.z/.026,(facePoint.y+.058)/.009)));
   float freckle=fade*smoothstep(.37,.485,pore)*(cheekbone+.45*nose);
   float az=abs(facePoint.z);
   vec2 orbit=vec2(az-.032,facePoint.y+.002);
   float socket=exp(-dot(orbit*vec2(40.,71.),orbit*vec2(40.,71.)));
   float lidFold=facePoint.y-.0065+.006*pow(abs(az-.033)*61.,2.);
   float crease=exp(-lidFold*lidFold*420000.)*socket;
   float templeShadow=smoothstep(.051,.079,az)*smoothstep(-.05,.011,facePoint.y);
   float under=exp(-pow(abs(facePoint.y+.008)*175.,2.))*socket;
   float visor=smoothstep(-.021,.018,facePoint.y-.13*az)*face;
   // Local variation in pigment breaks up the smooth underlying ramps.
   // Anchor it to the bind surface so expressions carry it with the skin.
   vec2 tissue=facePoint.zy+vec2(.16,-.19)*facePoint.x;
   float stain=sin(tissue.x*361.+cos(tissue.y*703.))*sin(tissue.y*433.+sin(tissue.x*183.));
   float warm=sin(tissue.y*244.+tissue.x*94.)*cos(tissue.x*316.-tissue.y*139.);
   float skinDetail=1.-smoothstep(.0008,.0031,length(fwidth(tissue)));
   float pigment=skinDetail*(.55*stain+.45*warm)*face;
   vec2 cheekLow=vec2((az-.05)*52.,(facePoint.y+.044)*66.);
   float hollow=exp(-dot(cheekLow,cheekLow));
   float cleft=exp(-pow(abs(facePoint.y+.067)*218.,2.)-pow(az*57.,2.));
   float corner=exp(-pow(abs(facePoint.y+.053)*255.,2.)-pow(abs(az-.022)*272.,2.));
   float vermilion=exp(-pow(abs(facePoint.y+.055)*152.,2.)-pow(az*46.,4.));
   float lipLine=sin(facePoint.z*2880.+3.*sin(212.*facePoint.y))*fade*vermilion;
   diffuseColor.rgb*=1.+pigment*vec3(.05,.084,.102);
   diffuseColor.rgb*=1.-face*(.157*hollow+.24*cleft+.33*corner+.063*lipLine);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.074,.884,.888),vermilion*face);
   diffuseColor.rgb*=1.-vec3(.12,.092,.05)*visor;
   diffuseColor.rgb*=1.-face*vec3(.074,.125,.083)*socket;

   diffuseColor.rgb*=1.-.135*temple-.215*visor-.104*templeShadow+.102*fade*pore;
   diffuseColor.rgb*=1.-face*(.24*crease+.12*under)*vec3(.76,1.,.91);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.83,.681,.56),freckle*face);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor-=face*(.17*nose+.115*cheekbone+.209*lip-.061*fade*pore);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 skinSlope=vec3(dFdx(pore),dFdy(pore),0.);
   vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
   vec3 tx=cross(dy,normal),ty=cross(normal,dx);
   float area=dot(dx,tx);
   vec2 grain=skinSlope.xy*fade+.33*vec2(dFdx(pigment),dFdy(pigment));
   normal=normalize(normal-.000026*sign(area)*(grain.x*tx+grain.y*ty)/max(abs(area),1e-9));
  `).replace('#include <opaque_fragment>',`
   float grazing=1.-max(0.,dot(normal,normalize(vViewPosition)));
   outgoingLight+=vec3(.095,.037,.024)*grazing*grazing*(1.-visor);
   outgoingLight+=vec3(.028,.012,.008)*face*(cheekbone+.28*lip);
   vec3 skyReflection=reflect(-normalize(vViewPosition),normal);
   float skyFalloff=smoothstep(-.05,.9,inverseTransformDirection(skyReflection,viewMatrix).y);
   outgoingLight+=face*vec3(.84,.91,1.)*skyFalloff*(.016*cheekbone+.027*nose+.024*lip)*(1.-visor);
   #include <opaque_fragment>
  `)
 }
 const skinMesh=mesh(face,surface,complexion)
 skinMesh.name='Complexion'
 const blinkers:((amount:number,turn:number,effort:number)=>void)[]=[]
 const brows=group(face)
 const strand=rand(214+which)
 for(const side of [-1,1]){
  const z=(v:number)=>side*v
  // The helix wraps a darker concha, separating the lobe from the ear rim.
  oval(hat,skin,.0005,-.013,z(.075),.0155,.027,.012).rotation.z=-.21
  oval(hat,new T.Color(base).multiplyScalar(.25).getHex(),.001,-.011,z(.085),.009,.016,.0026)
  const ear=(points:number[][],width:number)=>curve(hat,skin,points.map(([x,y,a])=>[x,y,z(a)]),width,14,6)
  ear([[.011,-.008,.084],[.009,.004,.085],[0,.009,.085],[-.011,.003,.086],[-.013,-.01,.087],[-.007,-.023,.086],[.001,-.031,.084]],.0033)
  ear([[.002,-.022,.087],[-.005,-.01,.088],[.001,.001,.088]],.0023)
  ear([[-.005,-.009,.087],[-.005,.001,.087]],.0017)
  oval(hat,skin,.009,-.014,z(.086),.004,.006,.003)
  oval(hat,skin,.002,-.031,z(.081),.007,.008,.005)
  const nostril=.0098+[0,.0012,-.0006][which]
  const hollow=oval(hat,0x41201a,xAt(-.0338,nostril)+.0013,-.0338,z(nostril),.00125,.00143,.0037)
  hollow.rotation.set(side*.16,side*.34,.35)
  // Follow the upper orbital ridge with a fan of overlapping, tapering hairs.
  const hairs=low?18:60
  for(let j=0;j<hairs;j++){
   const u=j/hairs,y0=.0125+.0042*sin(u*PI*.89)-.0014*u+(side>0?.0004:0)
   const a=.014+.041*u+.001*strand(),width=(1-u*.79)*(.0046+.0036*strand())
   const row=Array.from({length:4},(_,k)=>{
    const t=k/3,l=a+t*(.004+.004*u),y=y0+width*(.86*t-.55+strand()*.24)-t*.0035*u*u
    return [xAt(y,l)+.00066,y,z(l)]
   })
   curve(brows,j%3===0?0x70483a:hair,row,(low?.00104:.00063)*(1.24-.59*u),4,4)
  }
  const cols=low?22:48,rows=low?12:24,stride=rows+1
  const v=new Float32Array((cols+1)*stride*3),col=new Float32Array(v.length),indices=[]
  const iris=new T.Color([0x754830,0x4e3022,0x4c6454][which])
  const white=new T.Color(0xe2d7c9),rim=new T.Color(0x311c18)
  const lower=new T.Color(base).multiplyScalar(.48),pupil=new T.Color(0x120e0d)
  const pink=new T.Color(0xa66755),shade=new T.Color()
  for(let i=1;i<=cols;i++)for(let j=1;j<=rows;j++){
   const k=i*stride+j
   if(side>0)indices.push(k-stride-1,k-stride,k,k,k-1,k-stride-1)
   else indices.push(k-stride-1,k-1,k,k,k-stride,k-stride-1)
  }
  const geometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(v,3),pigment=new T.BufferAttribute(col,3)
  geometry.setAttribute('position',positions);geometry.setAttribute('color',pigment);geometry.setIndex(indices)
  const uv=new T.BufferAttribute(new Float32Array(v.length/3*2),2)
  const wet=new T.BufferAttribute(new Float32Array(v.length/3),1)
  geometry.setAttribute('uv',uv);geometry.setAttribute('wetness',wet)
  const eye=mesh(face,geometry,cornea())
  eye.name=side>0?'Right eyelids':'Left eyelids'
  eye.castShadow=false
  // The eye moves over a fixed surface. Cache the socket in half-millimetre
  // steps so the full face sculpt never has to be evaluated during a turn.
  const samples=57
  const socket=Float32Array.from({length:(cols+1)*samples},(_,j)=>
   xAt((j%samples-28)*.0005,.032+.0158*(2*Math.floor(j/samples)/cols-1)))
  const detailsAtLid=Array.from({length:cols+1},(_,i)=>{
   const a=.032+.0158*(2*i/cols-1)
   return color.clone().multiplyScalar(.82*details(.008,a).shade)
  })
  let last=-1,gaze=0,lift=0
  function lid(amount:number,turn:number,effort:number){
   const direction=clip(turn,-1,1)
   const focus=clip(effort)
   if(last===amount&&gaze===direction&&focus===lift)return
   last=amount;gaze=direction;lift=focus
   for(let i=0;i<=cols;i++){
    const u=2*i/cols-1,arch=Math.max(.0001,1-u*u),a=.032+.0158*u
    const y0=.00014+.00094*u-.00279*arch+.00062*u*arch
    const aperture=.00865*(1-.12*u)*(1-.163*focus)
    const bottom=y0+arch*(.0014*amount+.00052*focus)
    const top=bottom+arch*(aperture*(1-amount)+.00038)
    const irisCentre=.03145+side*.00253*gaze
    for(let j=0;j<=rows;j++){
     // Continuous skin strips track both sides of a curved eye opening.
     // The iris stays still in the socket as the upper lid passes over it.
     const b=j/rows,edge=b<1/6?6*b-1:b>2/3?3*b-2:0
     const fraction=clip((b-1/6)*2)
     const y=bottom+(top-bottom)*fraction+arch*edge*(edge<0?.0046:.0056)
     const k=i*stride+j,dy=y-.00162+.00041*focus,dx=a-irisCentre,r=Math.hypot(dx,dy)
     const irisFade=clip((.00633-r)/.00075)
     shade.copy(white).multiplyScalar(.51-.215*u*u-.236*fraction*fraction)
     shade.lerp(iris,irisFade).multiplyScalar(1-.58*bell(r-.00569,.0006)+irisFade*.095*sin(19*Math.atan2(dy,dx)))
     shade.lerp(pupil,clip((.00323-r)/.00071))
     uv.setXY(k,dy/.0119,side*dx/.0119)
     wet.setX(k,edge===0?(1-amount)*clip(fraction*8)*clip((1-fraction)*7):0)
     shade.lerp(pink,clip((-u-.74)*5))
     if(edge<0)shade.copy(color).multiplyScalar(.51+.24*-edge).lerp(pink,.29*(1+edge))
     else if(edge>0)shade.copy(lower).multiplyScalar(1+.32*edge-.22*bell(edge-.78,.19))
     else shade.lerp(lower,clip(1-fraction*8)).lerp(rim,clip((fraction-.85)*9+amount))
     if(b>=2/3&&b<.75)shade.lerp(rim,.94)
     if(edge>0)shade.multiplyScalar(1-.32*bell(edge-.63,.12))
     if(edge!==0){
      const local=detailsAtLid[i]
      shade.lerp(local,clip((abs(edge)-.61)*2.56))
     }
     if(edge<0)shade.multiplyScalar(.88+.12*abs(edge))
     const bulge=arch*(.0025+.00068*sin(PI*fraction))*(1-Math.abs(edge)**1.4)
     const height=clip(y*2000+28,0,samples-1.001),row=Math.floor(height),offset=i*samples+row
     const surface=socket[offset]+(socket[offset+1]-socket[offset])*(height-row)
     positions.setXYZ(k,surface+.00028+bulge,y,z(a))
     pigment.setXYZ(k,shade.r,shade.g,shade.b)
    }
   }
   uv.needsUpdate=wet.needsUpdate=positions.needsUpdate=pigment.needsUpdate=true
   geometry.computeVertexNormals()
  }
  lid(0,0,0);blinkers.push(lid)
  // Upper lashes grow from the mobile margin. The tips fan outward,
  // curl up and follow the blink. Keep the roots inside the wet line.
  if(!low){
   const count=42,verts=new T.BufferAttribute(new Float32Array(count*9),3)
   const fan=new T.BufferGeometry()
   fan.setAttribute('position',verts.setUsage(T.DynamicDrawUsage))
   const lashes=mesh(face,fan,new T.MeshBasicMaterial({color:0x281a17,side:T.DoubleSide}))
   lashes.name=side>0?'Right lashes':'Left lashes'
   lashes.frustumCulled=false;lashes.castShadow=false
   const curveSeed=rand(871+which)
   const lengths=Array.from({length:count},()=>.0031+.0028*curveSeed())
   let stamp=-1
   function comb(amount:number){
    if(stamp===positions.version)return
    stamp=positions.version
    for(let j=0;j<count;j++){
     const u=(j+.5)/count,f=.08+.86*u,i=Math.round(f*cols)
     const index=i*stride+2*rows/3
     const x=positions.getX(index),y=positions.getY(index),h=positions.getZ(index)
     const reach=lengths[j]*(.42+.58*sin(PI*u))
     verts.setXYZ(3*j,x,y,h-side*.00039)
     verts.setXYZ(3*j+1,x,y+.0004,h+side*.00039)
     verts.setXYZ(3*j+2,x+reach*(.85-.42*u),y+reach*(.41-.91*amount),h+side*reach*(u-.22))
    }
    verts.needsUpdate=true
   }
   comb(0);blinkers.push(comb)
  }
  // Flat webbing runs down from the brim and joins behind the jaw.
  // Carry the chin piece continuously through the midline.
  const strap=(path:number[][],w:number)=>{
   const points=path.map(([x,y,a])=>V(x,y,z(a)))
   const spline=new T.CatmullRomCurve3(points)
   const pos:number[]=[],idx:number[]=[]
   const n=low?15:32
   for(let i=0;i<=n;i++){
    const t=i/n,p=spline.getPoint(t),d=spline.getTangent(t)
    const out=V(.22,-clip((-p.y-.05)*20),side*clip(p.z*side*22)).normalize()
    const width=V().crossVectors(d,out).normalize().multiplyScalar(w)
    const thickness=V().crossVectors(width,d).normalize().multiplyScalar(.00145)
    for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]])pos.push(...p.clone().addScaledVector(width,a).addScaledVector(thickness,b).toArray())
    if(i)for(let j=0;j<4;j++){
     const a=(i-1)*4+j,b=(i-1)*4+(j+1)%4
     idx.push(a,a+4,b,b,a+4,b+4)
    }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
   mesh(hat,g,black)
  }
  strap([[.023,.044,.087],[.022,.01,.081],[.021,-.013,.078],[.018,-.037,.074],[.026,-.066,.058],[.04,-.087,.038],[.048,-.099,.021],[.049,-.101,-.001]],.0061)
  strap([[-.073,.043,.084],[-.047,-.011,.083],[-.015,-.036,.077],[.018,-.038,.074]],.0051)
  oval(hat,0x302c2c,.018,-.039,z(.075),.009,.009,.004)
  oval(hat,0x8d7e6c,.018,-.039,z(.079),.0025,.0025,.0014)
  if(!low)for(let i=0;i<14;i++)curve(hat,i%3?hair:0x513329,[[.018-i*.0016,.038,z(.081)],[.003-.002*i,.012,z(.082)],[-.025-.001*i,-.018+i*.002,z(.082)],[-.069,-.044+i*.003,z(.06)],[-.108,-.052,z(.032)]],.0012,10,4)
 }
 oval(hat,hair,-.048,.012,0,.073,.091,.084)
 oval(hat,hair,-.109,-.051,0,.05,.044,.051)
 if(!low)for(let i=0;i<9;i++){
  const a=i*PI*2/9
  curve(hat,i%3?hair:0x452f29,[[-.073,-.051+.031*cos(a),.038*sin(a)],[-.106,-.051+.045*cos(a+.39),.05*sin(a+.39)],[-.149,-.051+.019*cos(a+.55),.026*sin(a+.55)]],.004,9,4)
 }
 if(!low&&!field)shell(face)
 else{
  loft(hat,helmet,[[.026,.123,.104,-.012],[.04,.13,.108,-.012],[.076,.13,.109,-.013],[.111,.12,.102,-.017],[.136,.102,.084,-.019],[.155,.073,.062,-.018],[.168,.04,.037,-.018],[.173,.002,.002,-.016]],36)
  oval(hat,helmet,.087,.043,0,.099,.007,.114).rotation.z=-.072
  oval(hat,black,.081,.039,0,.102,.006,.113).rotation.z=-.073
  oval(hat,0x554839,-.018,.174,0,.012,.005,.012)
  for(let i=0;i<6;i++){
   const a=PI*i/3
   curve(hat,field?0x284467:0x213049,[[-.018,.172,0],[.064*cos(a)-.018,.16,.057*sin(a)],[.111*cos(a)-.018,.124,.095*sin(a)],[.13*cos(a)-.013,.076,.109*sin(a)],[.127*cos(a)-.012,.039,.107*sin(a)]],.0015,15,4)
  }
 }
 bake(hat,true)
 bake(brows,true)
 brows.name='Brows'
 return (t:number,turn=0,effort=0,contact=Infinity,pace=0)=>{
  const {focus,exhale}=expressionAt(t,which,effort,contact,pace)
  skinMesh.morphTargetInfluences![0]=focus
  skinMesh.morphTargetInfluences![1]=exhale
  brows.position.y=-.00148*focus+.00046*exhale
  brows.position.x=.00048*focus
  brows.scale.z=1-.019*focus
  const closed=clip((cos(t*1.327+1.41+which)-.996)/.004)
  for(const blink of blinkers)blink(closed*closed*(3-2*closed),turn,focus)
 }
}
