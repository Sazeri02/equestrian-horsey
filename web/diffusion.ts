import {BufferGeometry,Int16BufferAttribute,Vector3} from 'three'

// Diffuse light returning from nearby points in the skin. Use a discrete
// convolution on the head itself. The world shadow map cannot resolve the
// scale of the kernel. Keep the central point's visibility and albedo.
export const sigma=.00335
export const diffuseShare=[.78,.49,.34] as const
export function diffusion(g:BufferGeometry,rows:number,cols:number){
 const {position:p,normal:n}=g.attributes
 const area=new Float32Array(rows*cols),tri=g.index!.array
 const a=new Vector3(),b=new Vector3(),c=new Vector3()
 // Area weights matter at the nose. The atlas has a much finer grid near
 // the midline than on the sides of the head.
 for(let i=0;i<tri.length;i+=3){
  const j=tri[i],k=tri[i+1],l=tri[i+2]
  if(j>=area.length)continue
  a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l)
  const w=b.sub(a).cross(c.sub(a)).length()
  area[j]+=w;area[k]+=w;area[l]+=w
 }
 const mean=new Int16BufferAttribute(new Int16Array(p.count*4),4,true)
 const spread=mean.clone(),cross=mean.clone()
 const cut=2.75*sigma,cut2=cut*cut,den=-.5/(sigma*sigma)
 for(let row=0;row<rows;row++){
  const y=p.getY(row*cols)
  if(y<-.092||y>.028)continue
  let lo=row,hi=row
  while(lo>0&&p.getY((lo-1)*cols)>y-cut)lo--
  while(hi+1<rows&&p.getY((hi+1)*cols)<y+cut)hi++
  for(let col=0;col<cols;col++){
   const i=row*cols+col,x=p.getX(i),z=p.getZ(i)
   if(x<.033)continue
   let total=0,sx=0,sy=0,sz=0,xx=0,yy=0,zz=0,xy=0,yz=0,zx=0
   for(let r=lo;r<=hi;r++)for(let k=col-12;k<=col+12;k++){
    const j=r*cols+(k+cols)%cols
    const d2=(x-p.getX(j))**2+(y-p.getY(j))**2+(z-p.getZ(j))**2
    if(d2>=cut2)continue
    const u=n.getX(j),v=n.getY(j),w=n.getZ(j)
    const mass=area[j]*Math.exp(d2*den)
    total+=mass
    sx+=mass*u;sy+=mass*v;sz+=mass*w
    xx+=mass*u*u;yy+=mass*v*v;zz+=mass*w*w
    xy+=mass*u*v;yz+=mass*v*w;zx+=mass*w*u
   }
   sx/=total;sy/=total;sz/=total
   // Store the difference from the local normal, so a grimace still
   // turns the whole lobe. The second moment resolves the direction of
   // the roll across the bridge of the nose or the curved upper lip.
   mean.setXYZ(i,(sx-n.getX(i))*.5,(sy-n.getY(i))*.5,(sz-n.getZ(i))*.5)
   spread.setXYZ(i,xx/total-sx*sx,yy/total-sy*sy,zz/total-sz*sz)
   cross.setXYZ(i,xy/total-sx*sy,yz/total-sy*sz,zx/total-sz*sx)
  }
 }
 g.setAttribute('skinMean',mean)
 g.setAttribute('skinSpread',spread)
 g.setAttribute('skinCross',cross)
}
