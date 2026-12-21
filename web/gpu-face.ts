import {diffuseShare} from './diffusion'
import {diffuseColor,normalView} from 'three/tsl'
import {scatter,distortion,power} from './skin-light'
import {pigment as grainMap} from './coat'
import {chamber,indexRatio,corneaRadius,globeRadius,glintVariance,irisDetail} from './expression'
import {MeshSSSNodeMaterial,MeshStandardNodeMaterial} from 'three/webgpu'
import {output,uniform,texture,vertexColor,lightPosition,lightTargetPosition,attribute,cameraPosition,cameraWorldMatrix,dFdx,dFdy,float,fwidth,materialColor,mix,modelWorldMatrixInverse,normalViewGeometry,positionGeometry,positionLocal,positionView,positionViewDirection,smoothstep,uv,vec2,vec3,vec4} from 'three/tsl'
import type {Vector3,Vector2,Matrix4,DirectionalLight,Group,Mesh,MeshStandardMaterial} from 'three'

// Retain the physical specular response and the through-light term.
// Correct only the diffuse cosine, after the shadow and cover filters.
class Skin extends MeshSSSNodeMaterial{
 override setupLightingModel(){
  const model=super.setupLightingModel()
  const direct=model.direct.bind(model)
  model.direct=(input,builder)=>{
   direct(input,builder)
   const {lightColor,lightDirection:l,reflectedLight}=input
   const local=modelWorldMatrixInverse.mul(cameraWorldMatrix.mul(vec4(l,0))).xyz.normalize()
   const d=normalViewGeometry.dot(l).add(attribute('skinMean','vec4').xyz.dot(local).mul(2))
   const variance=local.mul(local).dot(attribute('skinSpread','vec4').xyz)
    .add(local.mul(local.yzx).dot(attribute('skinCross','vec4').xyz).mul(2))
   const half=variance.mul(3).max(.0000001).sqrt()
   const overlap=half.sub(d.abs()).max(0)
   const irradiance=d.max(0).add(overlap.mul(overlap).mul(.25).div(half))
   const shift=irradiance.sub(normalView.dot(l).max(0))
   const diffuse=reflectedLight.directDiffuse as typeof normalView
   diffuse.addAssign(vec3(...diffuseShare).mul(shift).mul(lightColor).mul(diffuseColor.rgb).mul(1/Math.PI))
  }
  return model
 }
}

// WebGPU does not execute the WebGL onBeforeCompile hook. Sample the
// same bind-space fields so that pigment follows the expression morphs.
export function complexion(face:Group,key:DirectionalLight){
 const skin=face.getObjectByName('Complexion') as Mesh
 const base=skin.material as MeshStandardMaterial
 const m=new Skin()
 m.thicknessColorNode=vec3(...scatter).mul(attribute('transmissionWeight','float'))
 m.thicknessDistortionNode.value=distortion
 m.thicknessPowerNode.value=power
 m.thicknessScaleNode.value=1
 m.thicknessAttenuationNode.value=1
 m.vertexColors=true
 m.map=base.map
 const h=positionGeometry,az=h.z.abs()
 const mask=smoothstep(.02,.066,h.x)
 const visor=smoothstep(-.021,.018,h.y.sub(az.mul(.13))).mul(mask)
 const cheek=vec2(az.sub(.044),h.y.add(.023)),nose=h.zy.add(vec2(0,.026))
 const c=cheek.dot(cheek).mul(-1850).exp(),n=nose.dot(nose).mul(-3600).exp()
 const mouth=uniform(skin.userData.opening as Vector3)
 const lipZ=h.z.div(mouth.y),extent=lipZ.abs()
 const lipY=h.y.sub(smoothstep(.006,.022,extent).mul(mouth.z))
 const lip=smoothstep(.65,1,vec2(lipZ.div(.026),lipY.add(.058).div(.009)).length()).oneMinus()
 const orbit=vec2(az.sub(.032),h.y.add(.002)).mul(vec2(40,71))
 const socket=orbit.dot(orbit).negate().exp()
 const lid=h.y.sub(.0065).add(az.sub(.033).abs().mul(61).pow(2).mul(.006))
 const crease=lid.mul(lid).mul(-420000).exp().mul(socket)
 const under=h.y.add(.008).abs().mul(175).pow(2).negate().exp().mul(socket)
 const temple=smoothstep(.047,.076,az)
 const shade=smoothstep(.051,.079,az).mul(smoothstep(-.05,.011,h.y))
 const cell=h.mul(742),fade=smoothstep(.35,1.35,fwidth(cell).length()).oneMinus()
 const patchA=vec2(cell.dot(vec3(.39,1.23,.56)),cell.dot(vec3(-.61,-.37,1.26)))
 const patchB=vec2(cell.dot(vec3(1.82,-.46,.33)),cell.dot(vec3(-.14,1.76,-.85)))
 const pore=texture(grainMap,patchA.div(256)).r.sub(.5).mul(.91)
  .add(texture(grainMap,patchB.div(256)).r.sub(.5).mul(.78))
 const tissue=h.zy.add(vec2(.16,-.19).mul(h.x))
 const stain=tissue.x.mul(361).add(tissue.y.mul(703).cos()).sin().mul(tissue.y.mul(433).add(tissue.x.mul(183).sin()).sin())
 const warm=tissue.y.mul(244).add(tissue.x.mul(94)).sin().mul(tissue.x.mul(316).sub(tissue.y.mul(139)).cos())
 const pigment=smoothstep(.0008,.0031,fwidth(tissue).length()).oneMinus().mul(mask).mul(stain.mul(.55).add(warm.mul(.45)))
 const low=vec2(az.sub(.05).mul(52),h.y.add(.044).mul(66))
 const hollow=low.dot(low).negate().exp()
 const cleft=h.y.add(.067).abs().mul(218).pow(2).add(az.mul(57).pow(2)).negate().exp()
 const corner=lipY.add(.053).abs().mul(255).pow(2).add(extent.sub(.022).abs().mul(272).pow(2)).negate().exp()
 const red=lipY.add(.055).abs().mul(152).pow(2).add(extent.mul(46).pow(4)).negate().exp()
 const line=h.z.mul(2880).add(h.y.mul(212).sin().mul(1.43)).add(h.z.mul(631).cos().mul(1.61)).sin().mul(fade).mul(red)
 // The mouth darkens as the lower roll drops away from the upper.
 const opening=mouth.x
 const seam=lipY.add(.053).add(extent.sub(.011).abs().div(.006).pow(2).negate().exp().mul(.00076))
  .sub(extent.sub(.023).abs().div(.005).pow(2).negate().exp().mul(.00029))
  .add(lipZ.mul(157).sin().mul(.00034)).sub(extent.div(.0037).pow(2).negate().exp().mul(.00041))
 const gap=smoothstep(.00058,.00162,seam.abs()).oneMinus()
 const inside=mask.mul(gap).mul(smoothstep(.008,.019,extent).oneMinus()).mul(opening)
  .mul(smoothstep(.0016,.0045,fwidth(seam)).oneMinus())
 m.colorNode=materialColor.rgb.mul(vec3(.029,.055,.073).mul(pigment).add(1))
  .mul(hollow.mul(.157).add(cleft.mul(.24)).add(corner.mul(.33)).add(line.mul(.063)).mul(mask).oneMinus())
  .mul(mix(vec3(1),vec3(1.074,.884,.888),red.mul(mask)))
  .mul(vec3(.12,.092,.05).mul(visor).oneMinus())
  .mul(vec3(.074,.125,.083).mul(socket).mul(mask).oneMinus())
  .mul(temple.mul(.135).add(visor.mul(.215)).add(shade.mul(.104)).sub(fade.mul(pore).mul(.078)).oneMinus())
  .mul(vec3(.76,1,.91).mul(crease.mul(.24).add(under.mul(.12))).mul(mask).oneMinus())
 m.outputNode=output.mul(vec4(vec3(.85,.916,.89).mul(inside).oneMinus(),1))
 m.roughnessNode=float(base.roughness).sub(mask.mul(n.mul(.115).add(c.mul(.081)).add(lip.mul(.168)).sub(fade.mul(pore).mul(.061))))
 const dx=dFdx(positionView),dy=dFdy(positionView),normal=normalViewGeometry
 const tx=dy.cross(normal),ty=normal.cross(dx),area=dx.dot(tx)
 const sx=dFdx(pore).mul(fade).add(dFdx(pigment).mul(.33)),sy=dFdy(pore).mul(fade).add(dFdy(pigment).mul(.33))
 const slope=tx.mul(sx).add(ty.mul(sy)).mul(.000026).mul(area.sign()).div(area.abs().max(1e-9))
 const bent=normal.sub(slope).normalize()
 m.normalNode=bent
 const grazing=bent.dot(positionViewDirection).clamp().oneMinus()
 const sky=cameraWorldMatrix.mul(vec4(positionViewDirection.negate().reflect(bent),0)).y
 m.emissiveNode=vec3(.095,.037,.024).mul(grazing.mul(grazing)).mul(visor.oneMinus())
  .add(vec3(.028,.012,.008).mul(mask).mul(c.add(lip.mul(.28))))
  .add(vec3(.84,.91,1).mul(mask).mul(smoothstep(-.05,.9,sky)).mul(c.mul(.010).add(n.mul(.013)).add(lip.mul(.019))).mul(visor.oneMinus()))
 // A 28 m shadow map cannot resolve the few centimetres between
 // visor and brow. Intersect a head-local sun ray with the underside
 // of the peak and the crown. Retain a little of the scene shadow.
 const ray=modelWorldMatrixInverse.mul(vec4(lightPosition(key).sub(lightTargetPosition(key)),0)).xyz.normalize()
 const bound=face.userData.boundPeak===true||!!face.getObjectByName('Bound peak')
 function occlusion(point:typeof positionLocal,ray:typeof positionLocal){
  const height=point.y.negate().add(bound?.027:.032).max(0)
  const hit=point.xz.add(ray.xz.mul(height.div(ray.y.max(.035))))
  const brim=hit.sub(vec2(bound?.066:.077,0)).div(bound?vec2(.115,.107):vec2(.112,.114)).length()
  const crown=hit.add(vec2(.012,0)).div(vec2(.124,.106)).length()
  const edge=height.mul(bound?1.87:1.36).add(bound?.062:.047)
  return smoothstep(edge.negate().add(1),edge.add(1),brim.min(crown)).oneMinus()
   .mul(smoothstep(.008,.146,ray.y))
 }
 const shadow=occlusion(positionLocal,ray)
 const neck=face.parent?.getObjectByName('Rider neck') as Mesh|undefined
 if(neck){
  const fromRider=uniform(neck.userData.toHead as Matrix4)
  const local=fromRider.mul(vec4(positionLocal,1)).xyz
  const direction=fromRider.mul(vec4(ray,0)).xyz
  const blend=smoothstep(-.141,-.093,local.y)
  const shade=occlusion(local,direction)
  const throat=new MeshStandardNodeMaterial()
  throat.vertexColors=true
  throat.roughness=(neck.material as MeshStandardMaterial).roughness
  throat.receivedShadowNode=(incoming=vec3(1))=>mix(incoming,vec3(shade.mul(.80).oneMinus()),blend.mul(.84))
  const edge=normalViewGeometry.dot(positionViewDirection).clamp().oneMinus()
  throat.emissiveNode=vec3(.095,.037,.024).mul(edge.mul(edge)).mul(blend)
  ;(neck.material as MeshStandardMaterial).dispose()
  neck.material=throat
 }
 const filter=(incoming=vec3(1))=>incoming.mul(.16).add(shadow.mul(.80).oneMinus().mul(.84))
 m.receivedShadowNode=filter
 skin.material=m
 base.dispose()
 for(const side of ['Left','Right']){
  const eye=face.getObjectByName(side+' eyelids') as Mesh
  const old=eye.material as MeshStandardMaterial
  const coat=new MeshStandardNodeMaterial()
  coat.roughnessNode=float(.63).sub(attribute('wetness','float').mul(.12));coat.transparent=true;coat.vertexColors=false;coat.depthWrite=false
  const view=modelWorldMatrixInverse.mul(vec4(cameraPosition,1)).xyz.sub(positionLocal).normalize()
  const at=uv(),sphere=vec3(at.dot(at).oneMinus().max(.03).sqrt(),at).normalize()
  // Match the fragment-space pupil and limbal ring in cornea().
  const tint=attribute('stroma','vec4'),baseTint=vertexColor()
  const axis=uniform(eye.userData.eyeAxis as Vector2)
  const arc=at.mul(globeRadius/corneaRadius),apex=arc.dot(arc).oneMinus().max(.021).sqrt()
  const cap=vec3(apex.sub(arc.dot(axis)),arc.add(axis.mul(apex))).normalize()
  const forward=vec3(1,axis).normalize()
  const through=view.negate().refract(cap,indexRatio)
  const gap=float(chamber).sub(apex.oneMinus().mul(corneaRadius/globeRadius)).max(0)
  const travel=gap.div(through.dot(forward).negate().max(.19)).min(.38)
  const lens=at.add(through.yz.mul(travel))
  const radius=lens.length(),pixel=fwidth(radius).mul(.56).max(.023)
  const fibreUV=mix(lens,vec2(lens.y.negate(),lens.x),positionGeometry.z.sign().add(1).mul(.5))
  const fill=float(1.19).sub(smoothstep(-.21,.24,at.x.add(axis.x)).mul(.63))
  const iris=tint.rgb.mul(texture(irisDetail,fibreUV.div(1.12).add(.5)).rgb).mul(fill.mul(2))
  const pupil=mix(iris,vec3(.0057,.0042,.0039),smoothstep(float(.222).sub(pixel),pixel.add(.222),radius).oneMinus())
  const weight=tint.w.mul(smoothstep(float(.49).sub(pixel),pixel.add(.54),radius).oneMinus())
  const white=baseTint.rgb.mul(mix(float(1),fill,tint.w))
  coat.colorNode=vec4(mix(white,pupil,weight),baseTint.a)
  const halfRay=view.add(vec3(.92,.32,-.42).normalize()).normalize()
  const spot=at.mul(globeRadius/corneaRadius).add(axis).sub(halfRay.yz)
  const delta=vec2(spot.x.add(spot.y.mul(.21)),spot.y)
  const dxEye=dFdx(delta),dyEye=dFdy(delta)
  const source=vec2(...glintVariance)
  const variance=dxEye.mul(dxEye).add(dyEye.mul(dyEye)).div(12).add(source)
  const ratio=source.div(variance)
  const core=delta.dot(delta.div(variance)).mul(-.5).exp().mul(ratio.x.mul(ratio.y).sqrt())
  const haze=delta.sub(vec2(-.018,.074)).mul(vec2(9,4.7))
  const gloss=core.mul(1.86).add(haze.dot(haze).negate().exp().mul(.042)).mul(smoothstep(.43,.54,radius).oneMinus())
  const light=view.negate().reflect(sphere).y.max(0)
  const wet=smoothstep(-.11,.24,view.x).mul(attribute('wetness','float'))
  coat.emissiveNode=vec3(.84,.93,1).mul(gloss.add(light.mul(light).mul(.044))).mul(wet)
  coat.receivedShadowNode=filter
  eye.material=coat
  old.dispose()
 }
}
