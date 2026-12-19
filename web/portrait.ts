import {webbing} from './webbing'
import {pigment as grainMap} from './coat'
import {eyeline} from './eyeline'
import {chignon} from './chignon'
import {ramp} from './grip'
import {shape as head} from './mandible'
import {browMap} from './brows'
import {auricles} from './auricle'
import {shell,helmetRibbon,compactPeak} from './equipment'
import {lipSeam,sculptExpression,expressionAt,cornea,globeRadius} from './expression'
import * as T from 'three'
import {V,mesh,oval,curve,loft,withDetail,material,group,bake,clip,rand} from './mesh'
const {abs,sqrt,cos,sin,PI,exp}=Math
// Head local axes match the horse. Cross-sections are defined from the chin
// up. A second surface for each eye follows the orbital contour exactly.
export function portrait(face:T.Group,which:number,low:boolean,silk:T.Material,field:boolean){
 const hat=group(face)
 const base=[0xe4a889,0xae6c51,0xe0ab93][which]
 const hair=[0x331e17,0x211913,0x653525][which]
 const black=0x191717
 const helmet=field?silk:material(0x10192c,.66)
 const shape=(y:number)=>head(y,which)
 const bell=(v:number,w:number)=>exp(-v*v/(w*w))
 function details(y:number,z:number){
  const a=abs(z)
  const ala=.01225+[0,.0016,-.0009][which]
  const nasalWidth=.0097+[0,.0014,-.0003][which]
  const bore=ala-.0023
  const nostril=bell(a-bore,.0042)*bell(y+.0345-.32*(a-bore)+.0006*bell(a-bore,.003),.0021)
  const wing=bell(a-ala,.0058)*bell(y+.029,.0063)
  const sulcus=bell(a-ala-.005,.0027)*bell(y+.029,.0063)
  const fold=bell(a-(.017-.44*(y+.032)),.0038)*bell(y+.043,.012)
  const dorsum=[.0157,.0138,.0179][which],tip=[.0109,.0121,.0096][which]
  const nose=dorsum*bell(z,nasalWidth)*bell(y+.013,.029)+tip*bell(z,.0107)*bell(y+.025,.009)
   +.0117*wing+.004*bell(z,.0045)*bell(y+.031,.0058)
   -.0026*bell(z,.008)*bell(y+.039,.005)-.0039*nostril-.0013*sulcus
  const eye=bell(a-.032,.022)*bell(y-.001,.014)
  const cheek=bell(a-.043,.021)*bell(y+.021,.018)
  const brow=bell(a-.033,.026)*bell(y-.015,.008)
  const trough=bell(a-.03,.015)*bell(y+.008-.002*bell(a-.016,.007),.0035)
  const jaw=bell(a-.043,.021)*bell(y+.047,.018)
  const philtrum=bell(a-.004,.0026)*bell(y+.042,.006)
  const seam=lipSeam(y,z)
  const lipVolume=[1,1.17,.89][which]
  // Narrow the lower roll towards the corners. The upper border
  // rises on either side of the philtrum and dips at the centre.
  const width=1-ramp(a,.009,.027)
  const bow=bell(a-.0057,.0033)-.52*bell(a,.003)
  const lobe=bell(a-.005,.0046)
  const top=width*bell(seam-.0026-.00082*bow,.00295+.00067*bow)
  const bottom=width*bell(seam+.0036,.0034+.00069*lobe)*(1-.28*ramp(a,.005,.018))
  const split=bell(seam,.00112)*clip((.024-a)/.005)
  const corner=bell(a-.022,.0039)*bell(y+.053,.0035)
  const lips=lipVolume*(.0026*top+.00342*bottom+.00044*lobe*bottom)
    -.00094*split+.00246*width*bell(seam,.012)+.00058*bell(z,.0047)*bell(seam-.0012,.0022)
  // Recede from the lower lip to the chin. Soften the plane below
  // the mouth without moving the contact under the chin strap.
  const muzzle=.0028*bell(y+.046,.016)*bell(z,.026)
    -[.0058,.0047,.0067][which]*bell(y+.081,.0125)*bell(z,.031)
    -.0012*bell(y+.065,.023)*bell(a-.026,.012)
    +[.0012,.0028,.0006][which]*bell(y+.04,.022)*bell(a-.049,.018)
  // Support the lower lip on a rounded chin pad. Bring the central
  // profile forward, leaving a shallow groove at the labiomental fold.
  // Fade out well before the webbing passes under the jaw.
  const pad=[.0092,.0076,.0102][which]*bell(y+.079,.0145)*bell(z,.024)
  const chin=.005*bell(y+.084,.013)*bell(z,.021)+ramp(y,-.097,-.084)*(
    pad+.0028*bell(y+.061,.008)*bell(z,.021)-.00186*bell(y+.067,.0055)*bell(z,.016))
  // The ridge beneath the eye blends into the broader zygoma. Keep
  // the hollows off the eyelid seam, where the cornea meets the skin.
  const midFace=.0019*bell(a-.042,.017)*bell(y+.015-.21*(a-.044),.008)
    -.0018*bell(a-.053,.017)*bell(y+.046,.015)
    -.0011*bell(a-.023,.0035)*bell(y+.054,.0031)
    +.0012*bell(a-.017,.008)*bell(y+.06,.006)
    -.0012*bell(a-.014,.011)*bell(y+.07,.005)
    +.00073*bell(z-.002,.009)*bell(y+.081,.012)
  const dx=midFace+muzzle+nose-.0102*eye+[.006,.0054,.0069][which]*cheek+.0046*brow-.0013*trough-.003*jaw+.0011*philtrum+lips+chin-.0011*fold+.002*bell(a-.022,.016)*bell(y+.045,.01)
  const shade=1-.38*eye-.126*brow-.105*trough-.36*bell(y+.035,.0043)*bell(a,.015)-.175*fold-.19*sulcus-.81*nostril
   -.11*bell(a-.017,.003)*bell(y+.031,.005)-.092*bell(y+.065,.0058)*bell(a,.017)-.33*corner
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
   const lip=front>0?(.87*q.top+.66*q.bottom):0
   const mottling=sin(181*z+92*y)*sin(277*z-243*y)
   const fleck=Math.max(0,sin(990*z+450*y+1.4*mottling)*cos(669*z-811*y))**10
   const blush=front>0?.74*q.cheek+.58*q.wing+.29*q.trough:0
   const hollow=bell(abs(z)-.054,.014)*bell(y+.047,.016)
   const socket=bell(abs(z)-.034,.024)*bell(y+.004,.014)
   const tone=shade*(1-(front>0?.79*q.split:0))*(1+.025*mottling-.15*fleck*blush-.083*hollow-.057*socket)
   co.push(color.r*tone*(1+.066*blush-.19*lip),color.g*tone*(1-.129*blush-.59*lip),color.b*tone*(1-.066*blush-.43*lip))
   const a=i*nx+j,b=i*nx+(j+1)%nx
   if(i)idx.push(a-nx,a,b,b,b-nx,a-nx)
  }
 }
 auricles(pos,co,idx,color,which,low)
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));surface.setAttribute('color',new T.Float32BufferAttribute(co,3));surface.setIndex(idx);surface.computeVertexNormals()
 sculptExpression(surface)
 const opening=new T.Vector2()
 const complexion=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,map:browMap(surface,which,hair,low)})
 // The warm bounce from the cheeks remains subtle in helmet shadow.
 // Fine grain is evaluated in head space so a seek cannot cause crawling.
 complexion.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 facePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facePoint=position;')
  shader.uniforms.lipOpening={value:opening}
  shader.uniforms.grainMap={value:grainMap}
  shader.fragmentShader='uniform vec2 lipOpening; uniform sampler2D grainMap; varying vec3 facePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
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
   float lip=1.-smoothstep(.65,1.,length(vec2(facePoint.z/.026,(facePoint.y+.058)/.009)));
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
   // Approximate occlusion inside the parted lips, including specular
   // light. Fade before the new shadow becomes smaller than one pixel.
   float seam=facePoint.y+.053+.00076*exp(-pow(abs(az-.011)/.006,2.))-.00029*exp(-pow(abs(az-.023)/.005,2.))
    +.00034*sin(facePoint.z*157.)-.00041*exp(-pow(az/.0037,2.));
   float gap=1.-smoothstep(.00058,.00162,abs(seam));
   float occlusion=face*gap*(1.-smoothstep(.008,.019,az))*lipOpening.x*(1.-smoothstep(.0016,.0045,fwidth(seam)));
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
   xAt((j%samples-28)*.0005,.032+.0158*(2*Math.floor(j/samples)/cols-1)))
  const detailsAtLid=Array.from({length:cols+1},(_,i)=>{
   const a=.032+.0158*(2*i/cols-1)
   // Match the skin at the two margins, with a warmer lower lid.
   return [-.007,.01].map(y=>{
    const q=details(y,a),tone=q.shade*(.99-.56*clip((y+.016)/.051))*(1-.057*bell(a-.034,.024)*bell(y+.004,.014))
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
    const duct=bell(u+.808,.124)
    const opening=arch**(.87+.09*u)*(1-.215*duct)
    const released=1-amount
    const sweep=arch*(.00169*u*u-.00114*u-.00046+.00013*side*u)
    const y0=-.00032+.00108*u-.00352*arch**(.91+.09*u)+.00022*u*arch+.00021*arch*arch
      +released*(sweep-.00039*duct)
    const aperture=[.00814,.00802,.0082][which]*(1-.195*u-.181*u*u+.018*side*u)*(1-.149*focus)
    // Draw the lower rim upward below the pupil, tapering toward
    // both corners. Let the upper margin take up less of the motion.
    // At full closure the two lids still meet on the old seam.
    const brace=tension*(1-amount)*(1+.095*side)*(.76+.24*arch)
    const bottom=y0+arch*(.00241*amount+.00052*focus+.19*pitch+.00117*brace)
    const top=bottom+opening*((aperture+.00134+.36*pitch)*(1-amount)+.00038-.00182*brace)
    for(let j=0;j<=rows;j++){
     // Continuous skin strips track both sides of a curved eye opening.
     // The iris stays still in the socket as the upper lid passes over it.
     const b=j/rows,edge=b<1/6?6*b-1:b>2/3?3*b-2:0
     const fraction=clip((b-1/6)*2)
     const y=bottom+(top-bottom)*fraction+opening*edge*(edge<0?.0063:.0067)
     const k=i*stride+j,dy=y-.00162-rise,dx=a-irisCentre,r=Math.hypot(dx,dy)
     // The top lid occludes the iris as well as the sclera. Stretch
     // the shadow across the aperture so it follows the moving lid.
     const irisFade=clip((.00633-r)/.00075)
     const angle=Math.atan2(dy,dx)
     const filaments=.066*sin(19*angle+531*r)+.043*sin(11*angle-807*r+side)+.031*sin(28*angle+which)
     const inner=bell(r-.00355,.00074)
     shade.copy(white).multiplyScalar(.42-.204*u*u-.135*fraction*fraction)
     shade.lerp(iris,irisFade).multiplyScalar(1-.53*bell(r-.00569,.00071)+irisFade*(filaments+.22*inner))
     shade.lerp(pupil,clip((.00323-r)/.00071))
     const overhead=1-.53*ramp(fraction,.44,.96)-.08*abs(u)
     shade.multiplyScalar(overhead)
     // Keep the waterline and eyelid pigment outside the iris. The
     // projected radius stays fixed as the lid moves over the pupil.
     const visible=edge===0?clip(fraction*10)*clip((.94-fraction)*9)*(1-ramp(amount,.31,.96)):0
     stroma.setXYZW(k,iris.r*overhead,iris.g*overhead,iris.b*overhead,visible)
     uv.setXY(k,dy/globeRadius,side*dx/globeRadius)
     wet.setX(k,edge===0?(1-amount)*clip(fraction*8)*clip((1-fraction)*7):0)
     // Wrap the moist corners into the lid instead of leaving a
     // white wedge at either end of the opening.
     shade.lerp(pink,clip(.71*duct+.22*ramp(-u,.65,.96)+.31*ramp(u,.74,.96)))
     const lashLine=ramp(u,-.93,-.58)*(1-.29*ramp(u,.70,.95))
     const crease=bell(edge-.67,.171)
     const roll=bell(edge+.31,.245)
     if(edge<0){
      shade.copy(color).multiplyScalar(.56+.092*roll-.057*bell(edge+.61,.17))
      shade.lerp(pink,.39*bell(edge+.13,.26))
     }
     else if(edge>0)shade.copy(lower).multiplyScalar(1+.32*edge-.22*bell(edge-.78,.19))
     else{
      // Keep a thin pink waterline inside the lash margin. A
      // highlight rides the open eye and vanishes with the blink.
      shade.lerp(pink,.83*clip(1-fraction*10))
      shade.lerp(rim,clip((fraction-.85)*9+amount)*lashLine)
     }
     if(b>=2/3&&b<.75)shade.lerp(rim,.94*lashLine)
     if(edge>0)shade.multiplyScalar(1-.39*crease)
     if(edge!==0){
      const local=detailsAtLid[i][edge>0?1:0]
      shade.lerp(local,ramp(abs(edge),.43,.97))
     }
     if(edge<0)shade.multiplyScalar(.90+.1*abs(edge)-.16*bell(edge+.51,.157))
     // Moist lower margin. Taper the reflection before the corners.
     if(edge===0){
      const tear=.34*duct+.31*bell(u+.09,.58)+.08*bell(u-.47,.18)
      shade.lerp(white,tear*bell(fraction,.038)*released)
     }
     // The lash roots cast a narrow shadow. As the lids meet, round
     // off the ridge that would otherwise catch the whole skylight.
     const closure=ramp(amount,.24,.93)
     shade.multiplyScalar(1-(.37+.28*closure)*bell(edge-.10,.19)*ramp(b,.56,.67))
     if(edge<0)shade.multiplyScalar(1-.32*closure*bell(edge+.15,.36))
     // The upper lid wraps forward over the cornea. Ease both borders
     // back into the orbit with a horizontal tangent at the skin.
     const bulge=opening*((.00221+.00084*(1-closure)*sin(PI*fraction))*(1-ramp(abs(edge),.02,1))
       +.00051*roll+.00061*bell(edge-.17,.16)-.00034*crease)
     const height=clip(y*2000+28,0,samples-1.001),row=Math.floor(height),offset=i*samples+row
     const surface=socket[offset]+(socket[offset+1]-socket[offset])*(height-row)
     positions.setXYZ(k,surface+.00013+bulge,y,z(a))
     // Feather only the lid borders over the underlying skin.
     const coverage=(1-ramp(abs(edge),edge<0?.03:.21,edge<0?.79:.99))*ramp(arch,0,.15)
     pigment.setXYZW(k,shade.r,shade.g,shade.b,coverage)
    }
   }
   stroma.needsUpdate=uv.needsUpdate=wet.needsUpdate=positions.needsUpdate=pigment.needsUpdate=true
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
     const u=(j+.5)/count,f=.13+.81*u,i=Math.round(f*cols)
     const index=i*stride+2*rows/3
     const x=positions.getX(index),y=positions.getY(index),h=positions.getZ(index)
     const reach=lengths[j]*(.22+.78*sin(2.74*u))
     const slant=u-.1+.12*sin(1.44*j+which)
     verts.setXYZ(3*j,x,y,h-side*.00039)
     verts.setXYZ(3*j+1,x,y+.0004,h+side*.00039)
     verts.setXYZ(3*j+2,x+reach*(.85-.42*u),y+reach*(.41+.084*cos(1.8*j)-.91*amount),h+side*reach*slant)
    }
    verts.needsUpdate=true
   }
   comb(0);blinkers.push(comb)
  }
  mesh(hat,webbing(side,low,true),black)
  mesh(hat,webbing(side,low,false),black)
  oval(hat,0x302c2c,.018,-.039,z(.075),.009,.009,.004)
  oval(hat,0x8d7e6c,.018,-.039,z(.079),.0025,.0025,.0014)
 }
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
