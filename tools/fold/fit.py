"""Offline least-squares fit of the carpal band in exported glTF coordinates.
Use the original 0.9.5 world transforms, or regenerate the reference with
tests/foreleg.mjs. Only the inverse-free identity-bind rig from sculpt.py is used.
"""
import numpy as np,json,sys,struct
from pathlib import Path
D=Path(__file__).resolve().parent
def load(p):
 b=Path(p).read_bytes()
 end=20+struct.unpack_from('<I',b,12)[0]
 m=json.loads(b[20:end])
 def col(k,d,n):
  v=m['bufferViews'][k]
  return np.frombuffer(b[end+8+v['byteOffset']:end+8+v['byteOffset']+v['byteLength']],d).reshape(-1,n)
 return col(0,'f',3).astype(float),col(1,'f',3),col(3,'B',4),col(4,'f',4).astype(float),col(8,'H',3)
from scipy.optimize import minimize
norm=lambda x:np.linalg.norm(x,axis=-1)
def solve(path,poses):
 p,n,j,w,tri=load(path)
 xf=np.array([row['xf'] for row in poses]).reshape(len(poses),21,4,4).transpose(0,1,3,2)
 x,y,z=p.T
 mask=(x>.44)&(x<.709)&(y>.448)&(y<.661)&(abs(z)>.05)
 mask[tri[y[tri].mean(1)>=.66].ravel()]=False
 it=mask[tri].any(1)
 verts,f=np.unique(tri[it],return_inverse=True)
 f=f.reshape(-1,3)
 r=p[verts];W=w[verts];J=j[verts]
 a,b,c=f.T
 area=norm(np.cross(r[b]-r[a],r[c]-r[a]))
 ok=area>2.5e-5
 a,b,c,area=a[ok],b[ok],c[ok],area[ok]
 T=np.einsum('tnijk,ni->tnjk',xf[:,J,:3],W)
 base=np.einsum('tnij,nj->tni',T,np.c_[r,np.ones(len(r))])
 normal=np.einsum('tnij,nj->tni',T[:,:,:,:3],n[verts])
 ref=normal[:,a]+normal[:,b]+normal[:,c]
 ref=ref/norm(ref)[:,:,None]/area[None,:,None]
 h=np.where(r[:,2]<0,19,20);l=np.where(r[:,2]<0,8,16)+(r[:,1]<.544)
 delta=np.einsum('tnij,nj->tni',xf[:,h,:3]-xf[:,l,:3],np.c_[r,np.ones(len(r))])
 # Preserve the chest. Transfer weight between the carpus and its neighbour
 # on the same side of the joint. Never change the number of influences.
 rate=(J==h[:,None]).astype(int)-(J==l[:,None]).astype(int)
 elig=mask[verts]&((W*(rate>0)).sum(1)>.045)&((W*(rate<0)).sum(1)>.045)
 u,v=base[:,b]-base[:,a],base[:,c]-base[:,a]
 s=np.sum(np.cross(u,v)*ref,2)
 bad=(s.min(0)<.45)|(s.max(0)>1.48)
 use=np.intersect1d(np.where(elig)[0],np.r_[a[bad],b[bad],c[bad]])
 print(path,'variable',len(use),'faces',len(a),'min signed',s.min(),'negative',np.sum(s<0))
 def func(d,report=False):
  z=np.zeros(len(r))
  z[use]=d
  P=base+delta*z[None,:,None]
  u,v=P[:,b]-P[:,a],P[:,c]-P[:,a]
  cross=np.cross(u,v)
  signed=np.sum(cross*ref,2)
  ratio=norm(cross)/area
  if report:
   print('signed min',signed.min(),'area min',ratio.min(),'flat',np.sum(ratio<.2),'err',np.sum(abs(ratio-1)>.5),'max displacement mm',norm(P-base).max()*1000)
  err=signed-np.clip(signed,.382,1.65)
  bias=ratio-np.clip(ratio,.541,1.465)
  scale=np.clip(1+(np.mean(abs(s-1)>.5,axis=1)**2)*65,1,5)[:,None]
  g=np.where(err<0,err*1.7,err)
  grad=ref*g[:,:,None]+cross*(scale*bias/(ratio*area**2))[:,:,None]
  gb=np.cross(v,grad);gc=np.cross(grad,u)
  dg=np.zeros(len(r))
  for ix,gx in [(b,gb),(c,gc),(a,-gb-gc)]:
   np.add.at(dg,ix,np.einsum('tni,tni->n',gx,delta[:,ix]))
  return .5*np.sum(g*err+scale*bias*bias)+18*(d@d),dg[use]+36*d
 d=np.zeros(len(use));func(d,True)
 res=minimize(func,d,jac=True,bounds=[(-.04,.04)]*len(d),method='L-BFGS-B',options={'maxiter':175,'ftol':1e-10})
 print(res.message);func(res.x,True)
 dw=rate[use,:]*res.x[:,None]
 w[verts[use]]+=dw
 assert np.min(w)>=0
 raw=bytearray(path.read_bytes())
 end=20+struct.unpack_from('<I',raw,12)[0]
 doc=json.loads(raw[20:end]);vw=doc['bufferViews'][4]
 start=end+8+vw['byteOffset'];raw[start:start+vw['byteLength']]=w.astype('<f4').tobytes()
 if not res.success:
  raise RuntimeError(res.message)
 path.write_bytes(raw)

def finish(path,lite):
 rows=[r for r in json.loads((D/'poses.json').read_text()) if r['low']==lite]
 assert len(rows)==45
 solve(Path(path),rows)
