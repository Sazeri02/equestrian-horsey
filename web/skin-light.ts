import {diffuseShare} from './diffusion'
import * as T from 'three'
import {ramp} from './grip'

// Thin areas scatter warm light through to the opposite side. Approximate
// the path length in the undeformed head, carried by the same vertices as
// the expression. Derive the helix from the ear chart, clear of the skull.
export function transmission(g:T.BufferGeometry,earStart:number){
 const p=g.attributes.position
 const values=new Float32Array(p.count)
 const bell=(x:number,width:number)=>Math.exp(-x*x/(width*width))
 for(let i=0;i<p.count;i++){
  const x=1000*p.getX(i),y=1000*p.getY(i),a=1000*Math.abs(p.getZ(i))
  if(i>=earStart){
   values[i]=ramp(a,76,86)*(.59+.35*bell(y+7,15)+.24*bell(y+32,7))
   continue
  }
  if(x<32)continue
  const tip=bell(a,8)*bell(y+28,7.8)
  const wing=bell(a-12,5)*bell(y+30,5)
  const mouth=bell(a,17)*bell(y+54,6)
  const cheek=bell(a-43,19)*bell(y+24,22)
  values[i]=ramp(x,32,66)*(.05+.48*tip+.37*wing+.24*mouth+.07*cheek)
 }
 g.setAttribute('transmissionWeight',new T.BufferAttribute(values,1))
}

// Use the same distorted back-light lobe as MeshSSSNodeMaterial. Feed it
// the incident radiance after shadowing, including the fitted visor.
export const scatter=[.102,.022,.011] as const
export const distortion=.37,power=3.5
export function skinLight(shader:T.WebGLProgramParametersWithUniforms){
 const relay=`
  varying float skinWeight;
  varying vec3 skinDelta,skinDiagonal,skinMixed;
 `
 shader.vertexShader='attribute float transmissionWeight; attribute vec4 skinMean,skinSpread,skinCross;\n'+relay+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  skinWeight=transmissionWeight;
  mat3 basis=mat3(normalize(normalMatrix[0]),normalize(normalMatrix[1]),normalize(normalMatrix[2]));
  skinDelta=basis*(2.*skinMean.xyz);
  mat3 cov=basis*mat3(skinSpread.x,skinCross.x,skinCross.z,
                      skinCross.x,skinSpread.y,skinCross.y,
                      skinCross.z,skinCross.y,skinSpread.z)*transpose(basis);
  skinDiagonal=vec3(cov[0].x,cov[1].y,cov[2].z);
  skinMixed=vec3(cov[0].y,cov[1].z,cov[2].x);
 `)
 shader.fragmentShader=relay+shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',`
  #include <lights_physical_pars_fragment>
  #undef RE_Direct
  void RE_Skin(const in IncidentLight light, const in vec3 point, const in vec3 n, const in vec3 view,
               const in vec3 coatNormal, const in PhysicalMaterial skinMaterial, inout ReflectedLight lightSum) {
   RE_Direct_Physical(light,point,n,view,coatNormal,skinMaterial,lightSum);
   // Match the first two moments with a uniform distribution of
   // incident cosines. Its clipped mean is quadratic at the terminator.
   vec3 l=light.direction;
   float d=dot(normalize(vNormal)+skinDelta,l);
   float variance=dot(l*l,skinDiagonal)+2.*dot(l*l.yzx,skinMixed);
   float halfSpan=sqrt(max(.0000001,3.*variance));
   float overlap=max(0.,halfSpan-abs(d));
   float irradiance=max(0.,d)+.25*overlap*overlap/halfSpan;
   float shift=irradiance-max(0.,dot(n,l));
   lightSum.directDiffuse+=vec3(${diffuseShare})*shift*light.color*BRDF_Lambert(skinMaterial.diffuseColor);
   vec3 transmit=normalize(light.direction+n*${distortion});
   float through=pow(clamp(dot(view,-transmit),0.,1.),${power});
   lightSum.directDiffuse+=vec3(${scatter})*skinWeight*through*light.color;
  }
  #define RE_Direct RE_Skin
 `)
}
