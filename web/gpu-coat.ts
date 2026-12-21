import {dapples} from './dapple'
import {fwidth,texture3D} from 'three/tsl'
import {aqueous,chamber} from './equine-eye'
import {MeshLambertNodeMaterial,MeshStandardNodeMaterial,MeshPhysicalNodeMaterial} from 'three/webgpu'
import {modelWorldMatrixInverse,positionLocal,cameraPosition,sheen,sheenRoughness,diffuseColor,anisotropyT,anisotropyB,alphaT,roughness,output,positionViewDirection,uv,vertexColor,cameraWorldMatrix,materialSheen,vec4,normalView,normalViewGeometry,dFdx,dFdy,positionView,attribute,materialColor,positionGeometry,texture,vec2,vec3,uniform,mix,float,smoothstep} from 'three/tsl'
import type {Group,Mesh,SkinnedMesh,MeshLambertMaterial,MeshStandardMaterial,MeshPhysicalMaterial,Vector3,Vector4} from 'three'
import {pigment} from './coat'

// The hair field and positions are bind-space attributes. Use the same
// projections and sampling distances on the two backends so a stroke
// remains on its original patch of skin as the joints rotate.
export function groom(horse:SkinnedMesh,motion:Vector3,low:boolean,mount:number){
 const base=horse.material as MeshStandardMaterial
 const m=low?new MeshStandardNodeMaterial():new MeshPhysicalNodeMaterial()
 // Apply the dyed hair before the white markings. Multiplying
 // a second time in setupDiffuseColor would darken the blaze.
 m.vertexColors=false
 m.color.copy(base.color)
 if(m instanceof MeshPhysicalNodeMaterial){
  const rich=base as MeshPhysicalMaterial
  m.ior=rich.ior
  m.sheen=rich.sheen;m.sheenColor.copy(rich.sheenColor);m.sheenRoughness=rich.sheenRoughness
 }
 const h=positionGeometry,hide=attribute('_hide','vec4'),g=attribute('_groom','vec4')
 const comb=g.xyz.mul(2).sub(1)
 const noise=(p:Parameters<typeof texture>[1])=>texture(pigment,p).r
 const p0=h.xy.add(vec2(.68,-.58).mul(h.z)).mul(2.28)
 const ds=comb.xy.add(vec2(.68,-.58).mul(comb.z)).mul(g.w.mul(.0054))
 const p1=h.yz.add(vec2(.28,.72).mul(h.x)).mul(1.02)
 const dt=comb.yz.add(vec2(.28,.72).mul(comb.x)).mul(g.w.mul(.0038))
 const pore=noise(h.xy.add(vec2(.62,-.73).mul(h.z)).mul(2.8)).sub(.5)
 const coarse=noise(p1.sub(dt)).add(noise(p1.add(dt))).mul(.25).add(noise(p1).mul(.5)).sub(.5)
 const fine=low?float(0):noise(p0).mul(.21)
  .add(noise(p0.sub(ds.mul(2.4))).mul(.08)).add(noise(p0.sub(ds.mul(1.6))).mul(.13))
  .add(noise(p0.sub(ds.mul(.8))).mul(.17)).add(noise(p0.add(ds.mul(.8))).mul(.18))
  .add(noise(p0.add(ds.mul(1.6))).mul(.14)).add(noise(p0.add(ds.mul(2.4))).mul(.09)).sub(.5)
 const sweat=uniform(motion).y.mul(hide.z).clamp(0,.82)
 const grain=mix(coarse.mul(.21).add(fine.mul(.84).mul(sweat.mul(.35).oneMinus())),pore.mul(.32),hide.w)
 const fleck=noise(h.xy.mul(.126).add(h.z.mul(.08))).sub(.5)
 const which=uniform(mount)
 const polishGain=which.equal(3).select(float(.42),float(1))
 const band=attribute('polish','float').mul(hide.w.oneMinus()).mul(fleck.mul(.32).add(.93)).mul(polishGain)
 const relief=hide.y.sub(.59).mul(.12)
 const shoulder=h.xy.sub(vec2(.53,1.33)).mul(3.85),bowl=h.xy.sub(vec2(-.57,1.19))
 const neck=smoothstep(.4,1,h.x).mul(smoothstep(1.26,1.8,h.y))
 const bloom=shoulder.dot(shoulder).negate().exp().mul(.72)
  .add(bowl.dot(bowl).mul(-36).exp().mul(.38)).add(neck.mul(.2)).mul(hide.w.oneMinus())
 const tint=float(1).add(grain).add(fleck.mul(.13)).add(relief).add(bloom.mul(.088)).add(band.mul(.117)).sub(sweat.mul(.33)).clamp(.41,1.58)
 const muzzle=smoothstep(1.355,1.49,h.x).mul(smoothstep(0,.15,float(1.73).sub(h.y)))
 const socket=h.xy.sub(vec2(1.254,1.902))
 const orbit=socket.dot(socket).mul(-222).exp().mul(.23).oneMinus()
 let hair=materialColor.rgb.mul(vertexColor().rgb).mul(tint).mul(orbit).mul(mix(vec3(1),vec3(.67,.77,.87),muzzle))
 if(mount===3){
  const scale=h.mul(vec3(1.95,2.03,1.99))
  const cell=scale.add(scale.zxy.mul(6.1).add(scale.yzx.mul(.86)).sin().mul(.052))
   .add(scale.yzx.mul(19.7).cos().mul(.018)).add(comb.mul(fleck).mul(.021))
  const cloud=texture3D(dapples(),cell,float(0)).r
  const mottling=texture3D(dapples(),cell.zxy.mul(2.97),float(0)).r
  const detail=cloud.mul(mottling.mul(.20).add(.92)).add(mottling.sub(.39).mul(.23)).add(coarse.mul(.13)).add(fine.mul(.19))
  const weight=smoothstep(.39,1.09,h.x).oneMinus().mul(smoothstep(.76,1.16,h.y))
  const clarity=smoothstep(.024,.071,fwidth(h).length()).oneMinus()
  const depth=smoothstep(-.61,.21,h.x).oneMinus().mul(.5).add(.5).mul(weight).mul(clarity)
  hair=hair.mul(detail.mul(.54).sub(.298).add(fleck.mul(.115)).mul(depth).add(1))
 }
 // Individual markings follow the poll, using the same rest-space
 // contours as the WebGL coat. The uniform keeps one graph per LOD.
 const marking=h.z.add(.008).add(h.y.mul(134).sin().mul(.003)).add(fine.mul(.003))
 const star=marking.abs().add(h.y.sub(1.94).abs().mul(.294)).add(coarse.mul(.004))
 const patch=smoothstep(.017,.021,star).oneMinus().mul(smoothstep(1.24,1.30,h.x))
 const bridge=smoothstep(1.28,1.37,h.x).mul(smoothstep(1.56,1.6,h.y))
 const blaze=h.z.add(h.y.mul(32).sin().mul(.008)).add(coarse.mul(.005)).add(fine.mul(.003)).abs()
 const crown=h.y.sub(1.932)
 const width=crown.mul(crown).mul(-120).exp().mul(.025).add(.013).add(muzzle.mul(.007))
 const stripe=bridge.mul(smoothstep(width.sub(.003),width.add(.002),blaze).oneMinus()).mul(smoothstep(1.97,2.03,h.y).oneMinus())
 const snip=vec2(h.z.sub(.014),h.y.sub(1.618).mul(.59)).length().add(coarse.mul(.004))
 const spot=bridge.mul(smoothstep(.015,.019,snip).oneMinus())
 const mask=which.equal(0).select(patch,which.equal(2).select(stripe,which.equal(5).select(spot,float(0))))
 m.colorNode=mix(hair,vec3(.64,.61,.53).mul(grain.add(1)),mask)
 m.roughnessNode=float(base.roughness).add(muzzle.mul(.065)).sub(sweat.mul(.105)).add(grain.mul(.08))
  .sub(bloom.mul(.064)).sub(hide.w.oneMinus().mul(.024)).sub(band.mul(.094)).clamp(.29,.65)
 let coatNormal:NonNullable<typeof m.normalNode>=normalViewGeometry
 if(!low){
  // Pull the comb direction into the current view using the two
  // surface differentials. No UV tangent or second skinning pass.
  const u=dFdx(h),v=dFdy(h),axis=u.cross(v)
  const du=v.cross(axis).dot(comb),dv=axis.cross(u).dot(comb)
  const stroke=dFdx(positionView).mul(du).add(dFdy(positionView).mul(dv))
  const n=normalViewGeometry
  const t=stroke.sub(n.mul(n.dot(stroke)))
  const along=t.div(t.length().max(1e-18))
  const groomed=n.add(n.cross(along).mul(grain.mul(.265))).add(along.mul(pore.mul(.052))).normalize()
  coatNormal=groomed
  m.normalNode=groomed
  // A clipped coat returns more light at grazing angles across the
  // lay of the hair. Tint diffuse only, leaving the specular lobe alone.
  const edge=groomed.dot(positionViewDirection).clamp(0,1).oneMinus().pow(2.15)
  const across=along.dot(positionViewDirection).abs().clamp(0,1).oneMinus()
  const velvet=edge.mul(across.mul(across).mul(.76).add(.24))
   .mul(hide.w.oneMinus()).mul(g.w.mul(.5).add(.5)).mul(hide.x).mul(.41)
  m.colorNode=vec3(m.colorNode).mul(velvet.add(1))
  if(m instanceof MeshPhysicalNodeMaterial){
   // The stock anisotropy node expects texture coordinates. Build the
   // direct GGX axes from the deformed comb instead. At whorls the
   // projection can vanish, so fade to isotropic with a valid basis.
   m.sheenNode=materialSheen.mul(band.mul(.57).add(1))
   const lateral=groomed.cross(along)
   const axisLen=lateral.dot(lateral)
   const fallback=groomed.cross(groomed.y.abs().lessThan(.9).select(vec3(0,1,0),vec3(1,0,0)))
   const b=axisLen.lessThan(.00001).select(fallback,lateral).normalize()
   const a=smoothstep(.00001,.01,axisLen).mul(hide.w.oneMinus()).mul(g.w.mul(.28).add(.34))
   const variants=m.setupVariants.bind(m),lighting=m.setupLightingModel.bind(m)
   m.setupVariants=builder=>{
    variants(builder)
    alphaT.assign(mix(roughness.mul(roughness),1,a.mul(a)))
    anisotropyT.assign(b.cross(groomed))
    anisotropyB.assign(b)
   }
   m.setupLightingModel=()=>{
    const model=lighting()
    model.anisotropy=true
    // Match hairReturn in the WebGL coat. Use the light colour
    // after the shadow and canopy multipliers.
    const direct=model.direct.bind(model)
    model.direct=(light,builder)=>{
     // In r180 the WebGPU direct sheen divides by zero when both
     // clamped cosines vanish. This can happen on a visible edge
     // where the combed normal faces away from the camera. Replace
     // only that term, retaining environment sheen and energy balance.
     const useSheen=model.sheen
     model.sheen=false
     try{direct(light,builder)}finally{model.sheen=useSheen}
     const L=vec3(light.lightDirection),half=L.add(positionViewDirection)
     const H=half.mul(half.dot(half).max(1e-7).inverseSqrt())
     if(useSheen){
      // Charlie distribution and Neubelt visibility. Limit visibility
      // to one as in WebGL, bounding the denominator before division.
      const nl=normalView.dot(L).clamp(),nv=normalView.dot(positionViewDirection).clamp()
      const nh=normalView.dot(H).clamp()
      const power=sheenRoughness.pow2().reciprocal()
      const distribution=nh.pow2().oneMinus().max(1/128).pow(power.mul(.5)).mul(power.add(2)).div(2*Math.PI)
      const denominator=nl.add(nv).sub(nl.mul(nv)).mul(4).max(1)
      const reflected=model.sheenSpecularDirect as typeof anisotropyT
      reflected.addAssign(vec3(light.lightColor).mul(sheen).mul(distribution).mul(nl.div(denominator)))
     }
     const longitudinal=H.dot(along).sub(.115),crosswise=H.dot(lateral)
     const lobe=longitudinal.mul(longitudinal).mul(-29).sub(crosswise.mul(crosswise).mul(10)).exp2()
     const weight=hide.w.oneMinus().mul(polishGain).mul(hide.x).mul(band.mul(.168).add(.076).add(bloom.mul(.056)))
     const tint=diffuseColor.rgb.max(0).sqrt()
     const specular=light.reflectedLight.directSpecular as typeof anisotropyT
     specular.addAssign(vec3(light.lightColor).mul(tint).mul(weight).mul(lobe).mul(groomed.dot(L).max(0)))
    }
    return model
   }
  }
 }
 // Compact horses carry the same visibility bake on their vertices.
 const sky=cameraWorldMatrix.mul(vec4(coatNormal,0)).y
 m.aoNode=mix(.23,1,hide.x).mul(mix(.69,1,smoothstep(-.6,.6,sky)))
 horse.material=m
 base.dispose()
}

// Both sides of a guard hair share the outward skin normal. A broad
// opaque shaft would leave dark speckles in the highlight at grazing
// incidence. Retain most of the layer only along the silhouette.
export function guardLight(root:Group){
 const hairs=root.getObjectByName('Guard hairs') as SkinnedMesh|undefined
 if(!hairs)return
 const base=hairs.material as MeshLambertMaterial
 const layer=new MeshLambertNodeMaterial()
 layer.color.copy(base.color)
 layer.vertexColors=true
 layer.side=base.side
 layer.transparent=true
 layer.depthWrite=false
 layer.forceSinglePass=true
 layer.normalNode=normalViewGeometry
 const facing=normalViewGeometry.dot(positionViewDirection).abs().clamp(0,1)
 const edge=facing.oneMinus()
 layer.opacityNode=edge.mul(edge).mul(.59).add(.24).mul(base.opacity)
 hairs.material=layer
 base.dispose()
}

// Keep the iris on the physical corneal shell. A reflection of the
// bright sky moves independently of the pigment in head coordinates.
// The upper lid hoods both the direct and reflected light.
export function corneas(head:Group){
 for(const name of ['Left cornea','Right cornea']){
  const lens=head.getObjectByName(name) as Mesh
  const base=lens.material as MeshPhysicalMaterial
  const eye=new MeshPhysicalNodeMaterial()
  eye.map=base.map;eye.side=base.side;eye.color.copy(base.color)
  eye.roughness=base.roughness;eye.clearcoat=base.clearcoat;eye.clearcoatRoughness=base.clearcoatRoughness
  const axis=uniform(lens.userData.sight as Vector4)
  const observer=modelWorldMatrixInverse.mul(vec4(cameraPosition,1)).xyz.sub(positionLocal)
  const view=vec3(observer.xy,observer.z.mul(positionLocal.z.sign())).normalize()
  const cap=uv().sub(.5).mul(vec2(2,.061/.027))
  const through=view.negate().refract(vec3(cap.mul(vec2(.026/.042,.018/.027)),1).normalize(),aqueous)
  const gap=float(chamber).sub(cap.mul(cap).dot(vec2(.013,.009))).max(0)
  const xy=cap.mul(vec2(.042,.027)).add(through.xy.mul(gap.div(through.z.negate().max(.27)))).sub(axis.xy)
  const c=axis.z.cos(),s=axis.z.sin()
  const pupil=vec2(xy.x.mul(c).sub(xy.y.mul(s)),xy.x.mul(s).add(xy.y.mul(c)))
  const opening=mix(axis.w,1,smoothstep(.004,.019,pupil.y.abs()))
  const address=pupil.div(vec2(.084,opening.mul(.061))).add(.5)
  eye.colorNode=texture(base.map!,address).mul(vec4(uniform(base.color),1))
  const u=uv().x.mul(2).sub(1)
  const arc=u.mul(u).oneMinus().max(0).pow(.68)
  const rim=arc.mul(u.mul(-.18).add(.627)).sub(u.mul(.118)).sub(uv().y.sub(.5).mul(2.25926))
  const hood=mix(.16,.84,smoothstep(0,.39,rim)).mul(mix(.36,1,smoothstep(0,.48,arc)))
  const ray=positionViewDirection.negate().reflect(normalViewGeometry)
  const world=cameraWorldMatrix.mul(vec4(ray,0)).xyz
  const sky=smoothstep(.08,.41,world.y).mul(smoothstep(.78,.92,world.y).oneMinus())
  const shine=world.dot(vec3(.45,.52,.72).normalize()).clamp().pow(180)
  const light=vec3(.43,.54,.67).mul(shine.add(sky.mul(.048)))
  eye.outputNode=vec4(output.rgb.add(light).mul(hood),output.a)
  lens.material=eye
  base.dispose()
 }
}

// Share the shadowed direct diffuse term across pale fibres, as in
// the WebGL lock material. Let the original specular term pass through.
export function paleLocks(tail:Mesh){
 for(const part of [tail,tail.children[0] as Mesh]){
  const base=part.material as MeshStandardMaterial
  if(!base.userData.paleLock)continue
  const m=new MeshStandardNodeMaterial()
  m.vertexColors=true;m.map=base.map;m.roughness=base.roughness
  m.side=base.side;m.transparent=base.transparent;m.depthWrite=base.depthWrite
  m.alphaMap=base.alphaMap;m.forceSinglePass=base.forceSinglePass
  const scatter=smoothstep(.025,.395,vertexColor().r).mul(.76/Math.PI)
  const lighting=m.setupLightingModel.bind(m)
  m.setupLightingModel=()=>{
   const model=lighting(),direct=model.direct.bind(model)
   model.direct=(light,builder)=>{
    direct(light,builder)
    const lambert=normalView.dot(vec3(light.lightDirection)).clamp()
    const delta=vec3(light.lightColor).mul(diffuseColor.rgb).mul(scatter).mul(float(.415).sub(lambert))
    const term=light.reflectedLight.directDiffuse as typeof anisotropyT
    term.addAssign(delta)
   }
   return model
  }
  part.material=m
  base.dispose()
 }
}
