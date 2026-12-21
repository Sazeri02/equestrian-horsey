import {broadcloth} from './weave'
import * as T from 'three'
import {velvet} from './stock'
import {canvasTexture,mesh,mix,rand} from './mesh'

// The back faces -X. A spectator behind the rider sees +Z on the right.
// Sample the waist more densely where the skirt takes over from the coat.
const sections=[
 [-.091,.107,.137,0],[.041,.128,.165,0],[.092,.113,.155,0],
 [.128,.103,.147,0],[.16,.098,.143,0],[.195,.1,.146,.001],
 [.233,.108,.155,.004],[.285,.12,.169,.011],[.32,.125,.177,.014],
 [.375,.122,.184,.01],[.414,.115,.189,.006],[.43,.112,.189,.005],
 [.451,.103,.181,.003],[.465,.092,.163,.001],[.474,.082,.142,0],[.485,.054,.075,0]]
const vest=[
 [-.091,.107,.137,0],[.041,.128,.165,0],[.045,.135,.175,0],
 [.28,.145,.195,0],[.445,.132,.184,0],[.463,.117,.158,0],[.476,.089,.109,0],[.485,.054,.075,0]]
// Along the centre front the back folds and the waistband inset vanish.
// Use the same straight segments as the cloth so fasteners can be baked
// into the thoracic skin without a second set of chest measurements.
export function coatButtons(){
 return [.102,.158,.214,.27].map(y=>{
  const j=sections.findIndex(row=>row[0]>=y),a=sections[j-1],b=sections[j]
  const t=(y-a[0])/(b[0]-a[0])
  return {x:mix(a[1]+a[3],b[1]+b[3],t),y}
 })
}

// Follow the curved side seam on the pattern below. Invert its
// vertical Bezier coordinate once per ring, in full-size texels.
function sideSeam(h:number){
 const y=485-1000*h
 let t=y/328
 for(let i=0;i<3;i++){
  t-=(t*(381+t*(-294+241*t))-y)/(381+t*(-588+723*t))
 }
 return 179+t*(-6+t*(-255+159*t))
}
export function habitShape(xc:boolean,low:boolean){
 const p=[],uv=[],idx=[],n=low?24:56,rows=xc?vest:sections
 let row=0
 for(let i=1;i<rows.length;i++){
  const start=rows[i-1],end=rows[i]
  const pitch=!xc&&start[0]>=.195&&start[0]<.414?(low?.017:.011):(low?.049:.019)
  const steps=Math.ceil((end[0]-start[0])/pitch)
  for(let l=i===1?0:1;l<=steps;l++,row++){
   const [h,rx,rz,cx]=start.map((a,j)=>mix(a,end[j],l/steps))
   const tailored=!xc&&h>.202&&h<.451
   const dart=tailored?sideSeam(h):0
   for(let j=0;j<=n;j++){
    const a=j/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a)
    const gauss=(x:number)=>Math.exp(-x*x)
    // The upper back curves over two shoulder blades. A shallow
    // hollow follows the centre seam between them.
    const rear=Math.max(0,-c),z=rz*s
    const blade=gauss((h-.368-.13*Math.abs(z))/.067)
    const fold=blade*rear*(.0115*gauss((Math.abs(z)-.081)/.047)-.004*gauss(z/.038))
    const d=xc?0:fold
    // The back yoke rolls over the body panel. Give the cloth a
    // little fullness inside each curved side seam and pinch it at
    // the stitching. Only displace the back, clear of collar and hem.
    let panel=0
    if(tailored&&rear>0&&Math.abs(z)<.15){
     const u=1024*Math.abs(j/n-.5)
     const yoke=.4135+.0235*(u/198)**2-h
     const rim=.0038*gauss((yoke+.012)/.017)-.0034*gauss((yoke-.009)/.015)
     const cut=.0032*gauss((u-dart+29)/39)-.0029*gauss((u-dart)/22)
     const centre=.0031*gauss(u/27)*gauss((h-.305)/.087)
     const fade=Math.min(1,(h-.202)/.037,(.451-h)/.027,(.15-Math.abs(z))/.035)
     panel=(rim+cut-centre)*fade*fade*(3-2*fade)
    }
    const inset=rear*Math.max(0,(.041-h)/.132)
    // The lower jacket tucks into the waistband under the moving hem.
    const tuck=Math.max(0,(.041-h)/.132)**2
    p.push(cx+(rx+d-.023*tuck)*c+.021*inset-panel,h+.042*inset+.019*tuck,(rz+d-.022*tuck)*s)
    uv.push(1-j/n,(h+.091)/.576)
    const k=row*(n+1)+j
    if(row&&j)idx.push(k-n-2,k-1,k,k,k-n-1,k-n-2)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const norm=g.getAttribute('normal'),v=new T.Vector3(),w=v.clone()
 for(let i=0;i<row;i++){
  const k=i*(n+1)
  v.fromBufferAttribute(norm,k).add(w.fromBufferAttribute(norm,k+n)).normalize()
  for(const j of [k,k+n])norm.setXYZ(j,v.x,v.y,v.z)
 }
 return g
}

export function habit(root:T.Group,silk:T.Material,xc:boolean,low:boolean,number:number,circuit:boolean){
 const base=(silk as T.MeshStandardMaterial).color
 const map=canvasTexture(low?512:1024,low?288:576,c=>{
  if(low)c.scale(.5,.5)
  c.fillStyle=xc?'#102141':'#'+base.getHexString()
  c.fillRect(0,0,1024,576)
  const rng=rand(39)
  c.fillStyle='rgba(255,250,226,.037)'
  for(let i=0;i<21000;i++)c.fillRect(rng()*1024,rng()*576,2,1)
  function seam(path:Path2D,width=3){
   c.save()
   c.lineWidth=width;c.strokeStyle='rgba(0,0,6,.52)';c.stroke(path)
   c.translate(1.6,1.7);c.lineWidth=1.45;c.strokeStyle='rgba(211,226,245,.22)';c.stroke(path)
   c.translate(2.3,1);c.setLineDash([2,3]);c.lineWidth=1;c.stroke(path)
   c.restore()
  }
  if(xc){
   for(let y=116;y<403;y+=58)seam(new Path2D('M0 '+y+' h1024'),7)
   c.fillStyle='#f4f1dd';c.fillRect(411,67,202,207)
   c.fillStyle='#163667';c.fillRect(411,67,202,51)
   c.fillStyle='#fff';c.font='bold 25px sans-serif';c.textAlign='center'
   c.fillText(circuit?'GRAND PRIX':'ATHENS 04',512,102)
   c.fillStyle='#142333';c.font='bold 100px sans-serif';c.fillText(String(number),512,228)
  }else{
   // A small embroidered horseshoe on the left breast. It moves with
   // the coat UVs, including the outer shoulder as the reins come forward.
   c.save()
   c.translate(126,132)
   const shield=new Path2D('M-22 -19 Q0 -15 22 -19 L21 1 Q18 15 0 24 Q-18 15 -21 1 Z')
   c.lineJoin='round'
   c.fillStyle='#10203a';c.fill(shield)
   c.lineWidth=5;c.strokeStyle='#0c1221';c.stroke(shield)
   c.lineWidth=2.3;c.strokeStyle='#e4c18b';c.stroke(shield)
   c.clip(shield)
   c.fillStyle='#'+velvet(base.getHex()).toString(16).padStart(6,'0')
   c.fillRect(-20,-17,40,9)
   c.strokeStyle='#fff1cb';c.lineWidth=4.8
   c.stroke(new Path2D('M-9 -5 C-18 17 18 17 9 -5'))
   c.strokeStyle='rgba(239,221,181,.32)';c.lineWidth=.85
   for(let j=-44;j<=44;j+=2.7)c.stroke(new Path2D('M'+j+' -25 l20 50'))
   c.restore()
   // Diffuse occlusion in the centre seam and under the armholes.
   // Keep it in the existing cloth map so it filters with the stitches.
   function shade(x:number,y:number,w:number,h:number,angle:number,strength:number,light=false){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    const ink=light?'203,219,245':'1,3,11'
    g.addColorStop(0,'rgba('+ink+','+strength+')')
    g.addColorStop(.5,'rgba('+ink+','+.42*strength+')')
    g.addColorStop(1,'rgba('+ink+',0)')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   shade(512,30,139,46,0,.49)
   shade(512,142,35,153,0,.23)
   shade(512,305,222,44,0,.43)
   for(const side of [-1,1]){
    const at=(x:number,y:number,w:number,h:number,a:number,k:number,lit=false)=>
     shade(512+side*x,y,w,h,side*a,k,lit)
    at(76,96,62,86,.31,.063,true)
    at(197,152,71,159,.26,.58)
    at(132,179,81,14,-.64,.37)
    at(132,168,77,11,-.64,.052,true)
    at(145,208,80,13,-.54,.31)
    at(144,199,66,13,-.54,.047,true)
    at(83,283,81,16,-.27,.27)
    at(75,273,80,11,-.27,.047,true)
   }
   seam(new Path2D('M512 0 L512 365'))
   // The wrap crosses the centre-front UV join. Repeat the fastenings
   // on both ends of the texture so they meet under the domes.
   seam(new Path2D('M25 189 Q15 208 15 342'))
   for(const {y} of coatButtons())for(const x of [0,1024]){
    const h=485-1000*y
    const shade=c.createRadialGradient(x,h+3,3,x,h+3,17)
    shade.addColorStop(0,'rgba(1,3,10,.85)')
    shade.addColorStop(1,'rgba(1,3,10,0)')
    c.fillStyle=shade;c.fillRect(x-18,h-15,36,36)
    c.fillStyle='#0b1223';c.fillRect(x-13,h-1,17,2)
   }
   // Let the shadow at the pressed seams survive mip filtering.
   // Highlights come from the moving surface on either side.
   function pressed(path:Path2D){
    c.save()
    c.strokeStyle='rgba(1,3,11,.054)'
    for(const width of [32,20,11]){c.lineWidth=width;c.stroke(path)}
    c.restore()
    seam(path,4)
   }
   pressed(new Path2D('M314 48 Q512 95 710 48'))
   for(const side of [-1,1]){
    c.save();c.translate(512,0);c.scale(side,1)
    pressed(new Path2D('M179 0 C177 127 90 156 77 328 L124 456'))
    seam(new Path2D('M213 15 Q178 133 249 207 L247 395'))
    c.restore()
   }
  }
 })
 const mat=xc||low?new T.MeshStandardMaterial({map,roughness:xc?.78:.86}):broadcloth('back',base,map)
 mat.name=xc?'Numbered vest':'Competition coat'
 return mesh(root,habitShape(xc,low),mat)
}

// Both tails use the same pattern, mirrored at the vent. The UVs
// follow the cloth even where the thigh pushes it outward.
export function tailPattern(silk:T.Material,low:boolean){
 const base=(silk as T.MeshStandardMaterial).color
 return canvasTexture(low?256:512,low?128:256,c=>{
  if(low)c.scale(.5,.5)
  c.fillStyle='#'+base.getHexString()
  c.fillRect(0,0,512,256)
  const rng=rand(5124)
  c.fillStyle='rgba(255,250,226,.037)'
  for(let i=0;i<4700;i++)c.fillRect(rng()*512,rng()*256,2,1)
  for(const line of ['M9 0 L9 248 Q9 250 14 250 H512','M107 -4 C118 87 159 145 169 252','M0 11 Q240 18 512 5']){
   const path=new Path2D(line)
   c.save()
   c.strokeStyle='rgba(1,3,8,.43)';c.lineWidth=3;c.stroke(path)
   c.translate(1.7,-1.7);c.strokeStyle='rgba(211,226,245,.21)'
   c.lineWidth=1.4;c.stroke(path)
   c.translate(2.6,-2);c.setLineDash([2,3]);c.lineWidth=.95;c.stroke(path)
   c.restore()
  }
 })
}
