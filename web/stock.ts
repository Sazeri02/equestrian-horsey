import * as T from 'three'
import {loft,mesh,oval,curve,material} from './mesh'

// Competition colours. Keep the cross-country vest clear of facings.
export function velvet(coat:number){
 return coat===0x12284d?0xb92226:coat===0x822733?0x142542:0xc8a362
}

// Folded fabric is fitted in the bind pose. Bake all panels into the
// jacket before calculating thoracic weights so the edges move together.
export function tailoring(root:T.Group,silk:T.Material,ivory:T.Material,brass:T.Material,xc:boolean,low:boolean){
 const lining=material(0xcac1b1,.93)
 const outer=(silk as T.MeshStandardMaterial).color
 const facing=material(outer.clone().multiplyScalar(1.45).getHex(),.8)
 const inset=material(outer.clone().multiplyScalar(.54).getHex(),.95)
 const linen=material(0xebe5d7,.88)
 loft(root,ivory,[[.449,.092,.093,.009],[.47,.09,.091,.01],[.49,.081,.081,.013],[.51,.077,.075,.016],[.513,.075,.073,.016],[.514,.071,.068,.016]],36)
 loft(root,lining,[[.514,.071,.068,.016],[.493,.071,.07,.015],[.479,.057,.055,.014]],36)
 // The inner and outer edges of each band are sampled in the same
 // order up the chest. Tuck the return under its neighbour at the notch.
 function band(mat:T.Material,side:number,rows:number[][],roll:number,folds=0,n=low?10:22){
  const position=[],uv=[],index=[]
  for(let j=0;j<rows.length;j++){
   const [x,y,z,X,Y,Z]=rows[j]
   for(let i=0;i<=n;i++){
    const f=i/n,t=j/(rows.length-1)
    const ridge=Math.sin(Math.PI*f)*(roll+folds*Math.sin(13*f+1.1*t))
    position.push(x+(X-x)*f+ridge,y+(Y-y)*f,side*(z+(Z-z)*f))
    uv.push(f,t)
    if(j&&i){
     const p=j*(n+1)+i,a=p-n-2,b=p-n-1,c=p-1
     if(side===1)index.push(a,c,p,a,p,b)
     else index.push(a,p,c,a,b,p)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  mesh(root,g,mat)
 }
 const lift=xc?.022:0
 for(const s of [-1,1]){
  const panel=(mat:T.Material,rows:number[][],roll:number,folds=0)=>{
   if(xc)for(const row of rows){
    const fit=(y:number)=>lift*Math.min(1,Math.max(0,(.492-y)/.05))
    row[0]+=fit(row[1]);row[3]+=fit(row[4])
   }
   band(mat,s,rows,roll,folds)
  }
  panel(ivory,[
   [.146,.296,-.002,.142,.3,.009],
   [.148,.323,-.003,.143,.332,.034],
   [.144,.383,-.003,.13,.39,.062],
   [.133,.422,-.003,.111,.436,.068],
   [.115,.462,-.002,.089,.464,.057],
   [.098,.478,-.002,.075,.48,.046]
  ],.003,.0032)
  // A folded wrap follows the collar, disappearing beneath the
  // lapel on each side. Its lower edge returns into the shirt.
  panel(linen,[
   [.12,.45,0,.082,.463,.061],
   [.127,.454,0,.087,.465,.063],
   [.123,.461,0,.084,.47,.064],
   [.114,.469,0,.08,.478,.061],
   [.112,.474,0,.077,.484,.057],
   [.104,.482,0,.072,.49,.055],
   [.1,.484,0,.07,.492,.055],
   [.091,.484,0,.063,.491,.055]
  ],.008,.0007)
  if(xc)continue
  const lapel=[
   [.142,.286,.001,.14,.289,.009],
   [.15,.319,.014,.137,.324,.055],
   [.147,.37,.039,.112,.378,.092],
   [.137,.412,.052,.093,.422,.109],
   [.125,.44,.055,.086,.434,.114],
   [.112,.46,.057,.09,.449,.094]
  ]
  panel(inset,lapel.map(([x,y,z,X,Y,Z])=>[x-.003,y-.001,z,X-.002,Y-.003,Z+.004]),.006)
  panel(facing,lapel,.008)
  // Roll the upper collar over the shoulder seam and join the
  // opposite half at the nape. The outer edge sits over the lapel.
  const roll=[
   [.125,.444,.054,.101,.432,.108],
   [.117,.459,.055,.088,.448,.118],
   [.097,.475,.062,.066,.467,.122],
   [.069,.487,.072,.036,.479,.12],
   [.039,.494,.081,0,.484,.116],
   [.009,.496,.083,-.033,.482,.111],
   [-.023,.497,.079,-.067,.477,.095],
   [-.054,.498,.063,-.088,.472,.067],
   [-.071,.499,.035,-.096,.47,.036],
   [-.076,.499,0,-.099,.47,0]
  ]
  const cloth=material(velvet(outer.getHex()),.91)
  panel(cloth,roll,.006)
  // Turn both edges under. The stock narrows toward the nape and
  // the outer return needs to reach below the curve of the shoulder.
  const under=(x:number,y:number,z:number,k:number)=>[
   .014+(x-.014)*k,y-.016,z*k
  ]
  band(inset,s,roll.map(([x,y,z])=>[...under(x,y,z,.74),x,y,z]),0,0,2)
  band(inset,s,roll.map(([,,,x,y,z])=>[x,y,z,...under(x,y,z,.93)]),0,0,2)
  curve(root,linen,roll.map(([,,,x,y,z])=>[x,y,z*s]),.0015,28,5)
  // Bring the inside edge back down to the shirt. A turned edge
  // has depth in profile even when the front face is edge-on.
  band(inset,s,lapel.map(([x,y,z])=>[x-.011,y,z-.0004,x,y,z]),.0002,0,2)
  curve(root,silk,lapel.map(([x,y,z])=>[x-.0003,y,(z+.0007)*s]),.00155,20,5)
  curve(root,inset,[[.101,.432,.109*s],[.119,.437,.085*s],[.125,.444,.054*s]],.0012,9,5)
 }
 // The rolled upper edge returns into the wrap. A narrow pleat
 // running down one side keeps the silk from reading as a solid bead.
 const fold=loft(root,linen,[
  [.436,.005,.011,.123+lift],[.439,.01,.014,.125+lift],
  [.442,.015,.016,.126+lift],[.451,.016,.019,.124+lift],
  [.463,.015,.024,.12+.7*lift],[.473,.014,.026,.114+.46*lift],
  [.48,.011,.024,.109+.28*lift],[.483,.008,.021,.106+.16*lift],
  [.486,.007,.018,.106+.12*lift],[.483,.004,.017,.098+.12*lift]
 ],48)
 const knot=fold.geometry.attributes.position
 for(let i=0;i<knot.count;i++){
  const y=knot.getY(i),z=knot.getZ(i),t=(y-.437)/.047
  const pleat=(z+.007-.004*t)/.0041
  const grip=Math.max(0,Math.min(1,(knot.getX(i)-.129+.028*t-lift*(1-t))/.009))
  knot.setXYZ(i,knot.getX(i)-grip*.0038*Math.exp(-pleat*pleat),
   y+.091*z-.0016*Math.sin(z*151+t)*t,z+.002-.004*t)
 }
 fold.geometry.computeVertexNormals()
 curve(root,brass,[[.132+lift,.402,-.029],[.139+lift,.402,-.025],[.141+lift,.402,0],
  [.139+lift,.402,.025],[.132+lift,.402,.029]],.00165,16,5)
 oval(root,brass,.143+lift,.402,0,.004,.0058,.0061)
 oval(root,ivory,.146+lift,.402,0,.003,.0036,.0036)
}
