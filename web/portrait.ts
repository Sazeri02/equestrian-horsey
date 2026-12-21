import {diffusion} from './diffusion'
import {complexionBase} from './dermis'
import {retention} from './harness'
import {transmission,skinLight} from './skin-light'
import {webbing,splitter} from './webbing'
import {pigment as grainMap} from './coat'
import {eyeline} from './eyeline'
import {chignon} from './chignon'
import {ramp} from './grip'
import {shape as head} from './mandible'
import {browMap} from './brows'
import {auricles} from './auricle'
import {shell,helmetRibbon,compactPeak} from './equipment'
import {wingOffset,mouthWidth,cornerRise,lipRise,lipSeam,sculptExpression,expressionAt,cornea,globeRadius} from './expression'
import * as T from 'three'
import {V,mesh,oval,curve,loft,withDetail,material,group,bake,clip,rand} from './mesh'
const {abs,sqrt,cos,sin,PI,exp}=Math
// Head local axes match the horse. Cross-sections are defined from the chin
// up. A second surface for each eye follows the orbital contour exactly.
export function portrait(face:T.Group,which:number,low:boolean,silk:T.Material,field:boolean){
 const hat=group(face)
 const base=complexionBase[which]
 const hair=[0x331e17,0x211913,0x653525][which]
 const black=0x191717
 const helmet=field?silk:material(0x10192c,.66)
 const shape=(y:number)=>head(y,which)
 const bell=(v:number,w:number)=>exp(-v*v/(w*w))
 function details(y:number,z:number){
  const a=abs(z)
  // Build the nasal bridge, tip cartilages and nostril rims around a
  // slightly curved septum. Keep the wings lower and behind the tip.
  // Blend the small difference in height between the two wings
  // across the septum. A step here leaves a vertical specular seam.
  const side=Math.tanh(z/.008)
  const bridge=z-[.00054,-.00084,.00061][which]*bell(y+.017,.018)
  const radius=Math.hypot(bridge,.00056)
  const ala=wingOffset[which]
  const bore=ala-.00328
  const h=y-[0,-.00137,.00098][which]-.00047*side
  const nostrilLine=h+.03465-.293*(radius-bore)+.00077*bell(radius-bore+.0011,.0031)
  const nostril=bell(radius-bore,.0042)*bell(nostrilLine,.0019)
  const rim=bell(radius-bore,.005)*bell(nostrilLine-.00265,.00178)
  const wing=bell(radius-ala,.00589)*bell(h+.0303,.00591)
  const sulcus=bell(radius-ala-.005+.0016*bell(h+.024,.0028),.0024)*bell(h+.029,.0063)
  const fold=bell(a-(.017-.59*(y+.032)),.0044)*bell(y+.042,.013)
  // Round the bridge into the tip, with a wider dorsum on Marcus
  // and a slight hollow above the tip on Elena.
  const dorsum=[.0117,.0116,.0139][which]
  // Roll the crest into two sloped planes. A narrow Gaussian alone
  // makes the bridge look like a sharp vertical ridge in side light.
  const widthNose=[.0115,.0132,.012][which]+.0024*bell(y-.008,.014)
  const arch=(w:number)=>{
   const t=bridge/w
   return Math.exp(-t*t*(.64+.26*t*t))
  }
  const root=dorsum*arch(widthNose)*bell(y+.014,.026)
   -.0027*arch(.0109)*bell(y-.002,.009)
   +[.00173,.0022,.00279][which]*bell(bridge,.016)*bell(y+.013,.018)
  const bulb=[.01067,.01012,.00943][which]*arch([.0104,.01157,.01002][which])*bell(h+.0263,.0081)
  // Paired lower cartilages, with space between their outer legs
  // and the curve of the ala. Carry the roll under the tip before
  // receding into the narrow column above the philtrum.
  const cartilage=(z:number)=>bell(z,.0055)
  const dome=bulb+.00198*(cartilage(bridge-.00385)+cartilage(bridge+.00385))*bell(h+.027,.00596)
   -.00082*bell(radius-.0096,.0031)*bell(h+.0266,.0053)
  const septum=.00596*arch(.00485)*bell(h+.034,.0045)
   -.00287*bell(bridge,.0093)*bell(h+.0391,.0053)
  const nose=root+dome+septum+.01068*wing+.00117*rim-.00328*nostril-.00178*sulcus
  const eye=bell(a-.032,.022)*bell(y-.001,.014)
  const cheek=bell(a-.043,.021)*bell(y+.021,.018)
  const brow=bell(a-.032,.027)*bell(y-.014-.00051*side+.12*(a-.032),.008)
  // The orbit projects at the globe and turns back at the temples.
  // Support the outer corner with the zygoma, behind the corneal apex.
  // A narrow arc below the orbital rim. The upper crease follows
  // the eyelid fold and turns down around both corners of the eye.
  const arc=(a-.0315)/.0178
  const upperFold=bell(y-.0097+.0071*arc*arc+.00037*arc-.00032*side,.00139)*bell(arc,.96)
  const lowerFold=bell(y+.0086-.005*arc*arc+.00049*arc,.00171)*bell(arc,1.11)
  const orbit=.0063*bell(a-.046,.018)*bell(y+.002,.017)
    +[.0039,.0024,.0041][which]*bell(a-.033,.0125)*bell(y-.001,.009)
    -.0024*bell(a-.017,.0062)*bell(y+.001,.0084)
    -.00094*bell(a-.027,.014)*bell(y-.0071+.002*bell(a-.043,.009),.0028)
    +.00184*bell(a-.034,.016)*bell(y+.0052,.0036)
    -.00088*upperFold-.00051*lowerFold
    -.0013*bell(a-.052,.011)*bell(y-.009,.011)
  const trough=bell(a-.03,.015)*bell(y+.008-.002*bell(a-.016,.007),.0035)
  const jaw=bell(a-.043,.021)*bell(y+.047,.018)
  const philtrum=bell(a-.0046+.15*(y+.044),.0024)*bell(y+.042,.006)
  const lipZ=z/mouthWidth[which],edge=abs(lipZ),lipY=y-lipRise(edge,which)
  const seam=lipSeam(lipY,lipZ)
  const lipVolume=[1,1.17,.89][which]
  // Narrow the lower roll towards the corners. The upper border
  // rises on either side of the philtrum and dips at the centre.
  const width=1-ramp(edge,.011,.027)
  const bow=bell(edge-.0057,.0039)-.79*bell(edge,.003)
  const lobe=bell(edge-.005,.0046)
  const top=width*bell(seam-.00286-.00128*bow,.00332+.00058*bow)
  const bottom=width*bell(seam+.0038,.00396+.00081*lobe)*(1-.28*ramp(edge,.005,.018))
  const split=bell(seam,.00112)*clip((.024-edge)/.005)
  const corner=bell(edge-.022,.0039)*bell(lipY+.053,.0035)
  const lips=lipVolume*(.00299*top+.00346*bottom+.00044*lobe*bottom)
    -.00129*split+.00237*width*bell(seam,.012)+.00058*bell(z,.0047)*bell(seam-.0012,.0022)
  // Recede from the lower lip to the chin. Soften the plane below
  // the mouth without moving the contact under the chin strap.
  const muzzle=.0028*bell(y+.046,.016)*bell(z,.026)
    -[.0058,.0047,.0067][which]*bell(y+.081,.0125)*bell(z,.031)
    -.0012*bell(y+.065,.023)*bell(a-.026,.012)
    +[.00094,.0047,.00029][which]*bell(y+.04,.022)*bell(a-.049,.018)
  // Support the lower lip on a rounded chin pad. Bring the central
  // profile forward, leaving a shallow groove at the labiomental fold.
  // Fade out well before the webbing passes under the jaw.
  const pad=[.0092,.0076,.0102][which]*bell(y+.079,.0145)*bell(z,.024)
  const chin=.005*bell(y+.084,.013)*bell(z,.021)+ramp(y,-.097,-.084)*(
    pad+.0028*bell(y+.061,.008)*bell(z,.021)-.00186*bell(y+.067,.0055)*bell(z,.016))
  // The ridge beneath the eye blends into the broader zygoma. Keep
  // the hollows off the eyelid seam, where the cornea meets the skin.
  const midFace=[.0023,.0018,.00284][which]*bell(a-.045,.016)*bell(y+.015-.21*(a-.044),.009)
    +.00138*bell(a-.054,.012)*bell(y+.018,.016)
    +.00068*side*bell(a-.047,.018)*bell(y+.031,.021)
    -.00118*bell(a-.026,.007)*bell(y+.032,.009)
    +.00154*bell(a-.034,.016)*bell(y+.037+.28*(a-.032),.012)
    -.00118*bell(a-.019,.004)*bell(y+.038+.86*(a-.019),.008)
    -.0018*bell(a-.053,.017)*bell(y+.046,.015)
    -.0011*bell(a-.023,.0035)*bell(y+.054,.0031)
    +.0012*bell(a-.017,.008)*bell(y+.06,.006)
    -.0012*bell(a-.014,.011)*bell(y+.07,.005)
    +.00073*bell(z-.002,.009)*bell(y+.081,.012)
  // Change the width of the chin pad and the plane leading from
  // the cheekbone to the angle of the jaw. Leave the central lip
  // profile and the base of the chin on their fitting landmarks.
  const contour=ramp(a,.004,.024)*(
    [.0011,.0056,-.0017][which]*bell(a-.027,.017)*bell(y+.079,.015)
   +[.0012,.0035,-.0018][which]*bell(a-.044,.018)*bell(y+.067,.018)
   +[.0018,-.0016,.0003][which]*bell(a-.042,.018)*bell(y+.034,.014)
   +[.0002,.0006,.0025][which]*bell(a-.045,.017)*bell(y+.013,.011)
   +[.0013,.0025,.0009][which]*bell(a-.023,.009)*bell(y+.052,.006)
   +[.0009,.0012,.001][which]*corner)
  const dx=contour+midFace+muzzle+nose+orbit-.0102*eye+[.006,.0054,.0069][which]*cheek+[.0048,.0064,.0042][which]*brow-.00088*trough-[.0034,.0017,.0042][which]*jaw+.0011*philtrum+lips+chin-.00122*fold+.002*bell(a-.022,.016)*bell(y+.045,.01)
  const shade=1-.33*upperFold-.109*lowerFold-.37*eye-.126*brow-.105*trough-.36*bell(y+.035,.0043)*bell(a,.015)-.175*fold-.29*sulcus-.99*nostril-.095*bell(nostrilLine,.0035)*bell(radius-bore,.005)
   -.11*bell(a-.017,.003)*bell(y+.031,.005)-.092*bell(y+.065,.0058)*bell(a,.017)-[.245,.26,.21][which]*corner
  return {dx,shade:Math.max(.037,shade),cheek,top,bottom,split,wing,eye,trough}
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
   const lip=front>0?(.94*q.top+.74*q.bottom):0
   const mottling=sin(181*z+92*y+which*2.81)*sin(277*z-243*y-which*1.48)
   const fleck=Math.max(0,sin(990*z+450*y+1.4*mottling)*cos(669*z-811*y))**10
   const blush=front>0?[.63,.53,.82][which]*q.cheek+.58*q.wing+.29*q.trough:0
   const hollow=bell(abs(z)-.054,.014)*bell(y+.047,.016)
   const socket=bell(abs(z)-.034,.024)*bell(y+.004,.014)
   const tone=shade*(1-(front>0?.86*q.split:0))*(1+.021*mottling-.082*fleck*blush-.083*hollow-.057*socket)
   co.push(color.r*tone*(1+.066*blush-.22*lip),color.g*tone*(1-.129*blush-.63*lip),color.b*tone*(1-.066*blush-.47*lip))
   const a=i*nx+j,b=i*nx+(j+1)%nx
   if(i)idx.push(a-nx,a,b,b,b-nx,a-nx)
  }
 }
 auricles(pos,co,idx,color,which,low)
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));surface.setAttribute('color',new T.Float32BufferAttribute(co,3));surface.setIndex(idx);surface.computeVertexNormals()
 diffusion(surface,ny+1,nx)
 transmission(surface,(ny+1)*nx)
 sculptExpression(surface,which)
 const opening=V(0,mouthWidth[which],cornerRise[which])
 const complexion=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,map:browMap(surface,which,hair,low)})
 // The warm bounce from the cheeks remains subtle in helmet shadow.
 // Fine grain is evaluated in head space so a seek cannot cause crawling.
 complexion.onBeforeCompile=shader=>{
  skinLight(shader)
  shader.vertexShader='varying vec3 facePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facePoint=position;')
  shader.uniforms.lipOpening={value:opening}
  shader.uniforms.grainMap={value:grainMap}
  shader.fragmentShader='uniform vec3 lipOpening; uniform sampler2D grainMap; varying vec3 facePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=facePoint*742.;
   float fade=1.-smoothstep(.35,1.35,length(fwidth(cell)));
   // Reuse the neutral noise tile. Two different projections keep
   // pores from stretching across the nose or side of the jaw.
   vec2 patchA=vec2(dot(cell,vec3(.39,1.23,.56)),dot(cell,vec3(-.61,-.37,1.26)));
   vec2 patchB=vec2(dot(cell,vec3(1.82,-.46,.33)),dot(cell,vec3(-.14,1.76,-.85)));
   float pore=.91*(texture2D(grainMap,patchA/256.).r-.5)+.78*(texture2D(grainMap,patchB/256.).r-.5);
   vec2 cheek=vec2(abs(facePoint.z)-.044,facePoint.y+.023);
   float cheekbone=exp(-dot(cheek,cheek)*1850.);
   vec2 bridge=vec2(facePoint.z,facePoint.y+.026);
   float nose=exp(-dot(bridge,bridge)*3600.);
   float face=smoothstep(.02,.066,facePoint.x);
   float temple=smoothstep(.047,.076,abs(facePoint.z));
   float lipZ=facePoint.z/lipOpening.y;
   float extent=abs(lipZ);
   float lipY=facePoint.y-lipOpening.z*smoothstep(.006,.022,extent);
   float lip=1.-smoothstep(.65,1.,length(vec2(lipZ/.026,(lipY+.058)/.009)));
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
   float corner=exp(-pow(abs(lipY+.053)*255.,2.)-pow(abs(extent-.022)*272.,2.));
   float vermilion=exp(-pow(abs(lipY+.055)*152.,2.)-pow(extent*46.,4.));
   float lipLine=sin(facePoint.z*2880.+1.43*sin(212.*facePoint.y)+1.61*cos(631.*facePoint.z))*fade*vermilion;
   diffuseColor.rgb*=1.+pigment*vec3(.029,.055,.073);
   diffuseColor.rgb*=1.-face*(.157*hollow+.24*cleft+.33*corner+.063*lipLine);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.074,.884,.888),vermilion*face);
   diffuseColor.rgb*=1.-vec3(.12,.092,.05)*visor;
   diffuseColor.rgb*=1.-face*vec3(.074,.125,.083)*socket;

   diffuseColor.rgb*=1.-.135*temple-.215*visor-.104*templeShadow+.078*fade*pore;
   diffuseColor.rgb*=1.-face*(.24*crease+.12*under)*vec3(.76,1.,.91);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor-=face*(.115*nose+.081*cheekbone+.168*lip-.061*fade*pore);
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
   outgoingLight+=face*vec3(.84,.91,1.)*skyFalloff*(.010*cheekbone+.013*nose+.019*lip)*(1.-visor);
   // Approximate occlusion inside the parted lips, including specular
   // light. Fade before the new shadow becomes smaller than one pixel.
   float seam=lipY+.053+.00076*exp(-pow(abs(extent-.011)/.006,2.))-.00029*exp(-pow(abs(extent-.023)/.005,2.))
    +.00034*sin(lipZ*157.)-.00041*exp(-pow(extent/.0037,2.));
   float gap=1.-smoothstep(.00058,.00162,abs(seam));
   float occlusion=face*gap*(1.-smoothstep(.008,.019,extent))*lipOpening.x*(1.-smoothstep(.0016,.0045,fwidth(seam)));
   outgoingLight*=1.-vec3(.85,.916,.89)*occlusion;
   #include <opaque_fragment>
  `)
 }
 const skinMesh=mesh(face,surface,complexion)
 skinMesh.name='Complexion'
 skinMesh.userData.opening=opening
 const blinkers:((amount:number,turn:number,effort:number,elevation:number,narrow:number)=>void)[]=[]
 for(const side of [-1,1]){
  const z=(v:number)=>side*v
  const cols=low?22:48,rows=low?12:24,stride=rows+1
  const v=new Float32Array((cols+1)*stride*3),col=new Float32Array((cols+1)*stride*4),indices=[]
  const iris=new T.Color([0x573726,0x41291c,0x3e4f4b][which])
  const white=new T.Color(0xd9cdc2),rim=new T.Color(0x3e241c)
  const lower=new T.Color(base).multiplyScalar(.45),pupil=new T.Color(0x120e0d)
  const pink=new T.Color(0x9b534b),ductColor=new T.Color(0x913d35),shade=new T.Color()
  for(let i=1;i<=cols;i++)for(let j=1;j<=rows;j++){
   const k=i*stride+j
   if(side>0)indices.push(k-stride-1,k-stride,k,k,k-1,k-stride-1)
   else indices.push(k-stride-1,k-1,k,k,k-stride,k-stride-1)
  }
  const geometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(v,3),pigment=new T.BufferAttribute(col,4)
  geometry.setAttribute('position',positions);geometry.setAttribute('color',pigment);geometry.setIndex(indices)
  const uv=new T.BufferAttribute(new Float32Array(v.length/3*2),2)
  const wet=new T.BufferAttribute(new Float32Array(v.length/3),1)
  const stroma=new T.BufferAttribute(new Float32Array(v.length/3*4),4)
  geometry.setAttribute('stroma',stroma)
  geometry.setAttribute('uv',uv);geometry.setAttribute('wetness',wet)
  const axis=new T.Vector2()
  const eye=mesh(face,geometry,cornea(axis))
  eye.userData.eyeAxis=axis
  eye.name=side>0?'Right eyelids':'Left eyelids'
  eye.castShadow=false
  // The eye moves over a fixed surface. Cache the socket in half-millimetre
  // steps so the full face sculpt never has to be evaluated during a turn.
  const samples=57
  const socket=Float32Array.from({length:(cols+1)*samples},(_,j)=>
   xAt((j%samples-28)*.0005,z(.032+.0158*(2*Math.floor(j/samples)/cols-1))))
  const detailsAtLid=Array.from({length:cols+1},(_,i)=>{
   const a=.032+.0158*(2*i/cols-1)
   // Match the skin at the two margins, with a warmer lower lid.
   return [-.007,.01].map(y=>{
    const q=details(y,z(a)),tone=q.shade*(.99-.56*clip((y+.016)/.051))*(1-.057*bell(a-.034,.024)*bell(y+.004,.014))
    return color.clone().multiplyScalar(tone)
   })
  })
  let last=-1,gaze=0,lift=0,pitch=0,tension=0
  function lid(amount:number,turn:number,effort:number,elevation=0,narrow=0){
   const direction=clip(turn,-1,1)
   const focus=clip(effort)
   if(last===amount&&gaze===direction&&focus===lift&&pitch===elevation&&tension===narrow)return
   last=amount;gaze=direction;lift=focus;pitch=elevation;tension=narrow
   // The axis is shared by the iris and the corneal reflection. Store
   // its vertical and lateral components in head space for both eyes.
   const rise=pitch-.00041*focus,shift=.00253*gaze
   axis.set(rise,shift).divideScalar(globeRadius)
   const irisCentre=.03145+side*shift
   for(let i=0;i<=cols;i++){
    const u=2*i/cols-1,arch=Math.max(.0001,1-u*u),a=.032+.0158*u
    // The upper lid reaches its high point towards the nose. The
    // lowest point of the lower margin sits slightly farther out.
    // Tuck the tear duct into the inner corner, clear of the globe.
    const duct=bell(u+.82,.174)
    // Round the temporal corner and leave a narrower crescent
    // of pink conjunctiva on the nasal side of the eye.
    const taper=1-.31*ramp(abs(u),.65,.946)
    const opening=arch**([.63,.73,.59][which]+.052*u)*(1-.286*duct)*taper
    const released=1-amount
    const sweep=arch*(.00149*u*u-.00118*u-.00055+.000123*side*u)
    const y0=[-.00039,-.00058,-.00029][which]+[.00101,.00027,.00149][which]*u-.00058*bell(u-.83,.19)-.00352*arch**(.91+.09*u)+.00022*u*arch+.00053*arch*arch
      +released*(sweep+.00038*duct)
    const aperture=[.00792,.00784,.00802][which]*(1-.172*u-.113*u*u+.018*side*u)*(1-.149*focus)
    // Draw the lower rim upward below the pupil, tapering toward
    // both corners. Let the upper margin take up less of the motion.
    // At full closure the two lids still meet on the old seam.
    const brace=tension*(1-amount)*(1+.095*side)*(.76+.24*arch)
    const bottom=y0+arch*(.00239*amount+.00052*focus+.19*pitch+.00117*brace)
    const top=bottom+opening*((aperture+.00134+.36*pitch)*(1-amount)+.00038-.00182*brace)
    for(let j=0;j<=rows;j++){
     // Continuous skin strips track both sides of a curved eye opening.
     // The iris stays still in the socket as the upper lid passes over it.
     const b=j/rows,edge=b<1/6?6*b-1:b>2/3?3*b-2:0
     const fraction=clip((b-1/6)*2)
     const y=bottom+(top-bottom)*fraction+opening*edge*(edge<0?.0063:.0083)
     const k=i*stride+j,dy=y-.00162-rise,dx=a-irisCentre,r=Math.hypot(dx,dy)
     // The top lid occludes the iris as well as the sclera. Stretch
     // the shadow across the aperture so it follows the moving lid.
     const irisFade=clip((.00633-r)/.00075)
     const angle=Math.atan2(dy,dx)
     const filaments=.066*sin(19*angle+531*r)+.043*sin(11*angle-807*r+side)+.031*sin(28*angle+which)
     const inner=bell(r-.00355,.00074)
     shade.copy(white).multiplyScalar(.44-.235*u*u-.141*fraction*fraction)
     shade.lerp(iris,irisFade).multiplyScalar(1-.53*bell(r-.00569,.00071)+irisFade*(filaments+.22*inner))
     shade.lerp(pupil,clip((.00323-r)/.00071))
     const overhead=1.04-.67*ramp(fraction,.32,.91)-.18*abs(u)
     shade.multiplyScalar(overhead)
     // Keep the waterline and eyelid pigment outside the iris. The
     // projected radius stays fixed as the lid moves over the pupil.
     const visible=edge===0?clip(fraction*10)*clip((.94-fraction)*9)*(1-ramp(amount,.31,.96)):0
     stroma.setXYZW(k,iris.r*overhead,iris.g*overhead,iris.b*overhead,visible)
     uv.setXY(k,dy/globeRadius,side*dx/globeRadius)
     wet.setX(k,edge===0?(1-amount)*clip(fraction*8)*clip((1-fraction)*7):0)
     // Wrap the moist corners into the lid instead of leaving a
     // white wedge at either end of the opening.
     shade.lerp(pink,clip(.72*duct+.57*ramp(-u,.64,.96)+.42*ramp(u,.71,.96)))
     shade.multiplyScalar(1-.42*ramp(abs(u),.47,.91))
     const caruncle=bell(u+.771,.119)*bell(fraction-.41,.393)
     if(edge===0)shade.lerp(ductColor,.86*caruncle)
     const lashLine=ramp(u,-.85,-.41)*(1-.29*ramp(u,.70,.95))
     const crease=bell(edge-[.62,.53,.7][which]+.123*u,.163)
     const roll=bell(edge+.135,.196)
     if(edge<0){
      shade.copy(color).multiplyScalar(.49+.18*roll-.037*bell(edge+.63,.16))
      shade.lerp(pink,.24*bell(edge+.11,.24))
     }
     else if(edge>0)shade.copy(lower).multiplyScalar(.92+.29*bell(edge-.30,.19)-.29*bell(edge-.68,.21))
     else{
      // Keep a thin pink waterline inside the lash margin. A
      // highlight rides the open eye and vanishes with the blink.
      shade.lerp(pink,.83*clip(1-fraction*10))
      shade.lerp(rim,clip((fraction-.85)*9+amount)*lashLine)
     }
     if(b>=2/3&&b<.75)shade.lerp(rim,.72*lashLine)
     if(edge>0)shade.multiplyScalar(1-.76*crease)
     if(edge!==0){
      const local=detailsAtLid[i][edge>0?1:0]
      shade.lerp(local,ramp(abs(edge),.65,.98))
     }
     if(edge<0)shade.multiplyScalar(.90+.1*abs(edge)-.16*bell(edge+.51,.157))
     // Moist lower margin. Taper the reflection before the corners.
     if(edge===0){
      const tear=.26*duct+.46*bell(u+.21,.168)+.18*bell(u-.34,.12)
      shade.lerp(white,tear*bell(fraction,.038)*released)
     }
     // The lash roots cast a narrow shadow. As the lids meet, round
     // off the ridge that would otherwise catch the whole skylight.
     const closure=ramp(amount,.24,.93)
     shade.multiplyScalar(1-(.48+.28*closure)*bell(edge-.10,.19)*ramp(b,.56,.67))
     if(edge<0)shade.multiplyScalar(1-.32*closure*bell(edge+.15,.36))
     // Use a convex vertical section of the globe, independent of
     // the moving eyelid margins. The corneal cap sits on the globe
     // and the palpebral skin rolls over it as the rider blinks.
     const height=clip(y*2000+28,0,samples-1.001),row=Math.floor(height),offset=i*samples+row
     const surface=socket[offset]+(socket[offset+1]-socket[offset])*(height-row)
     const dy0=y-.00115,z0=a-.03145
     const sag=globeRadius-sqrt(Math.max(0,globeRadius*globeRadius-dy0*dy0))
     const cap=.00117*bell(z0,.0063)*bell(dy0,.0064)
     const centre=socket[i*samples+30]
     const globe=centre+opening*(.00309+.00118*arch)-sag+cap
     const wrap=1-ramp(abs(edge),.045,edge<0?.86:.92)
     const pad=.00114*roll+.00168*bell(edge-.168,.232)-.00029*crease
     const ductRim=.00079*caruncle
     const border=bell(fraction,.065)*.00031+bell(fraction-1,.071)*.00053
     const layer=wrap*Math.max(0,globe-surface)+opening*((edge===0?border:pad)+ductRim)
     positions.setXYZ(k,surface+.00013+Math.max(0,layer),y,z(a))
     // Feather only the lid borders over the underlying skin.
     const coverage=(1-ramp(abs(edge),edge<0?.063:.37,edge<0?.76:.99))*ramp(arch,.122,.382)
     pigment.setXYZW(k,shade.r,shade.g,shade.b,coverage)
    }
   }
   stroma.needsUpdate=uv.needsUpdate=wet.needsUpdate=positions.needsUpdate=pigment.needsUpdate=true
   geometry.computeVertexNormals()
  }
  lid(0,0,0);blinkers.push(lid)
  // A soft ribbon per hair. Interpolate between adjacent
  // lid vertices so the roots stay on the mobile margins in a blink.
  if(!low){
   const seed=rand(771+87*which+side)
   const upper=[88,72,95][which],count=upper+34
   const sections=5,per=sections*3
   const verts=new T.BufferAttribute(new Float32Array(count*per*3),3)
   const fan=new T.BufferGeometry(),triangles:number[]=[],tints:number[]=[]
   const strands=Array.from({length:count},(_,j)=>{
    const lower=j>=upper
    const u=((lower?j-upper:j)+.22+.56*seed())/(lower?count-upper:upper)
    const column=(lower?.21+.66*u:.13+.8*u)*cols
    const from=Math.floor(column)*stride+(lower?rows/6:2*rows/3)
    // A second, shorter row fills the roots. A few locks share
    // an inclination, but the tips spread at the temple.
    const lock=Math.sin(u*61+side)
    const length=(lower?.00132+.00193*seed():.00487+.00333*seed())*(.23+.77*sin(2.66*u))*(j%3===0?.74:1)
    const slant=(u-.2)*1.12+.104*(seed()-.5)-.055*lock
    const curl=.286+.28*seed()+.081*lock
    const width=(lower?.000073:.000145)*(.61+.84*seed())
    const tint=new T.Color(hair).multiplyScalar(.41+seed()*.56)
    if(lower)tint.lerp(color,.113+.14*seed())
    // An opaque hair only a fraction of a pixel wide flashes as the lid
    // moves. Spread the same integrated width over a triangular opacity
    // profile. Keep a finite footprint right through the tapered tip.
    const half=lower?.00025:.00039
    for(let i=0;i<sections;i++){
     const u=i/(sections-1),k=j*per+i*3
     const alpha=Math.min(.91,1.64*width*(1-.98*u*u)/half)
     for(const opacity of [0,alpha,0])tints.push(tint.r,tint.g,tint.b,opacity)
     if(i>0)triangles.push(k-3,k-2,k,k-2,k+1,k,k-2,k-1,k+1,k-1,k+2,k+1)
    }
    return {from,t:column%1,lower,length,slant,curl,half}
   })
   fan.setAttribute('position',verts.setUsage(T.DynamicDrawUsage))
   fan.setAttribute('color',new T.Float32BufferAttribute(tints,4))
   fan.setIndex(triangles)
   const fringe=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
   fringe.forceSinglePass=true
   const lashes=mesh(face,fan,fringe)
   lashes.renderOrder=eye.renderOrder+1
   lashes.name=side>0?'Right lashes':'Left lashes'
   lashes.frustumCulled=false;lashes.castShadow=false
   let stamp=-1
   function comb(amount:number){
    if(stamp===positions.version)return
    stamp=positions.version
    for(let j=0;j<count;j++){
     const {from,t,lower,length,slant,curl,half}=strands[j]
     const x=positions.getX(from)*(1-t)+positions.getX(from+stride)*t
     const y=positions.getY(from)*(1-t)+positions.getY(from+stride)*t
     const z=positions.getZ(from)*(1-t)+positions.getZ(from+stride)*t
     for(let i=0;i<sections;i++){
      const u=i/(sections-1),k=j*per+3*i
      const reach=u*length
      const forward=x+reach*(.94-.29*u-.16*slant)
      const up=y+reach*(lower?-.33-.26*u:.11+curl*u-.925*amount)
      const out=z+side*reach*slant
      // Tilt the cross-section away from the sweep at the temple.
      // Use a fixed plane for the blink, even where the curl reverses.
      const dy=-slant*(lower?-.69:.85)
      const h=half/Math.sqrt(1+dy*dy)
      verts.setXYZ(k,forward,up-dy*h,out-side*h)
      verts.setXYZ(k+1,forward,up,out)
      verts.setXYZ(k+2,forward,up+dy*h,out+side*h)
     }
    }
    verts.needsUpdate=true
   }
   comb(0);blinkers.push(comb)
  }
  if(low){
   mesh(hat,webbing(side,low,true,which),black)
   mesh(hat,webbing(side,low,false,which),black)
   const {x,y,z:stand,radius}=splitter
   oval(hat,0x302c2c,x,y,z(stand+.001),radius,radius,.004)
   oval(hat,0x8d7e6c,x,y,z(stand+.005),.0025,.0025,.0014)
  }
 }
 if(!low)retention(face,which)
 chignon(face,hair,which,low)
 if(!low&&!field)shell(face,which)
 else{
  const rings=[[.026,.123,.104,-.012],[.04,.13,.108,-.012],[.076,.13,.109,-.013],[.111,.12,.102,-.017],[.136,.102,.084,-.019],[.155,.073,.062,-.018],[.168,.04,.037,-.018],[.173,.002,.002,-.016]]
  // Twelve sides let the tape float across the gap between
  // neighbouring facets. Keep the binding close to the front panel.
  if(field){
   loft(hat,helmet,rings,36)
   oval(hat,helmet,.087,.043,0,.099,.007,.114).rotation.z=-.072
   oval(hat,black,.081,.039,0,.102,.006,.113).rotation.z=-.073
  }else{
   withDetail(false,()=>loft(hat,helmet,rings,36))
   helmetRibbon(hat,rings,which)
   mesh(hat,compactPeak(),0xffffff)
   face.userData.boundPeak=true
  }
  oval(hat,0x554839,-.018,.174,0,.012,.005,.012)
  for(let i=field?0:1;i<6;i++){
   const a=PI*i/3
   curve(hat,field?0x284467:0x213049,[[-.018,.172,0],[.064*cos(a)-.018,.16,.057*sin(a)],[.111*cos(a)-.018,.124,.095*sin(a)],[.13*cos(a)-.013,.076,.109*sin(a)],[.127*cos(a)-.012,.039,.107*sin(a)]],.0015,15,4)
  }
 }
 bake(hat,true)
 return (t:number,turn=0,effort=0,contact=Infinity,pace=0,prepared=0)=>{
  const {focus,exhale}=expressionAt(t,which,effort,contact,pace)
  skinMesh.morphTargetInfluences![0]=focus
  skinMesh.morphTargetInfluences![1]=exhale
  opening.x=ramp(exhale,0,1)
  const eyes=eyeline(t,which,turn,effort,contact,pace,prepared)
  for(const blink of blinkers)blink(eyes.closed,eyes.horizontal,focus,eyes.vertical,eyes.narrow)
 }
}
