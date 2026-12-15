import {MeshStandardNodeMaterial,MeshPhysicalNodeMaterial} from 'three/webgpu'
import {attribute,materialColor,positionGeometry,texture,vec2,vec3,uniform,mix,float,smoothstep} from 'three/tsl'
import type {SkinnedMesh,MeshStandardMaterial,MeshPhysicalMaterial,Vector3} from 'three'
import {pigment} from './coat'

// The hair field and positions are bind-space attributes. Use the same
// projections and sampling distances on the two backends so a stroke
// remains on its original patch of skin as the joints rotate.
export function groom(horse:SkinnedMesh,motion:Vector3,low:boolean){
 const base=horse.material as MeshStandardMaterial
 const m=low?new MeshStandardNodeMaterial():new MeshPhysicalNodeMaterial()
 m.vertexColors=true
 m.color.copy(base.color)
 if(m instanceof MeshPhysicalNodeMaterial){
  const rich=base as MeshPhysicalMaterial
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
 const relief=hide.y.sub(.59).mul(.12)
 const tint=float(1).add(grain).add(fleck.mul(.13)).add(relief).sub(sweat.mul(.33)).clamp(.41,1.58)
 const muzzle=smoothstep(1.355,1.49,h.x).mul(smoothstep(0,.15,float(1.73).sub(h.y)))
 const socket=h.xy.sub(vec2(1.254,1.902))
 const orbit=socket.dot(socket).mul(-222).exp().mul(.23).oneMinus()
 const hair=materialColor.rgb.mul(tint).mul(orbit).mul(mix(vec3(1),vec3(.67,.77,.87),muzzle))
 m.colorNode=hair
 m.roughnessNode=float(base.roughness).add(muzzle.mul(.065)).sub(sweat.mul(.105)).add(grain.mul(.08)).clamp(.3,.65)
 horse.material=m
 base.dispose()
}
