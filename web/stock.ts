import * as T from 'three'
import {loft,mesh,oval,curve,material} from './mesh'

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
 function band(mat:T.Material,side:number,rows:number[][],roll:number,folds=0){
  const n=low?6:12,position=[],uv=[],index=[]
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
   [.115,.462,-.002,.092,.47,.056],
   [.096,.492,-.002,.085,.492,.043]
  ],.003,.0032)
  panel(linen,[
   [.12,.452,-.002,.1,.462,.053],
   [.117,.466,-.002,.096,.476,.056],
   [.101,.483,-.002,.088,.494,.04]
  ],.004)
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
  panel(facing,[
   [.123,.441,.053,.086,.448,.099],
   [.112,.463,.054,.071,.452,.119],
   [.091,.477,.063,.041,.476,.103],
   [.062,.484,.073,-.01,.485,.088]
  ],.006)
  curve(root,silk,lapel.map(([x,y,z])=>[x+.0008,y,z*s]),.00155,14,5)
  curve(root,inset,[[.084,.447,.1*s],[.11,.448,.083*s],[.119,.446,.063*s]],.0011,6,5)
 }
 // A folded knot sits above the horizontal stock pin.
 loft(root,linen,[[.439,.005,.012,.129+lift],[.449,.009,.023,.124+lift],[.467,.011,.029,.114+.58*lift],[.479,.007,.022,.101+.31*lift]],20)
 curve(root,brass,[[.148+lift,.402,-.029],[.15+lift,.402,0],[.148+lift,.402,.029]],.00175,8,5)
 oval(root,brass,.152+lift,.402,0,.004,.0058,.0061)
 oval(root,ivory,.155+lift,.402,0,.003,.0036,.0036)
}
