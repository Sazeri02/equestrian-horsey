"""Author Thalia's coat in metric bind space. No real horse scan is used."""
import numpy as np
from scipy.ndimage import map_coordinates

def ease(a,b,x):
 u=np.clip((x-a)/(b-a),0,1)
 return u*u*(3-2*u)

def unit(x):
 return x/np.maximum(1.e-12,np.linalg.norm(x,axis=1,keepdims=True))

def encode(v):
 return np.rint(np.clip(v,0,1)*255).astype('u1')

def bake(points,faces,normals,origin,spacing,field):
 x,y,z=points.T
 n=unit(normals)
 # Signed convexity from normal change along incident mesh edges.
 a,b=np.vstack([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]]).T
 e=points[b]-points[a]
 curve=np.sum(e*(n[b]-n[a]),axis=1)/np.maximum(np.sum(e**2,axis=1),1.e-6)
 curve=np.bincount(a,weights=curve)/np.maximum(np.bincount(a),1)
 curve=.5+.5*np.tanh(curve*.06)
 # Short-range visibility of the sculpt. Restore the pre-withers surface
 # before sampling. Degrees of occlusion are kept separate from pigment.
 source=points.copy()
 source[:,1]+=.039*np.exp(-((x-.42)/.29)**2)*np.clip((y-1.3)/.35,0,1)
 source=(source-origin+.011*n)/spacing
 loss=np.zeros(len(points));total=loss.copy()
 for j in range(64):
  c=1-2*(j+.5)/64
  r=(1-c*c)**.5;phi=j*2.399963229728653
  d=np.array([r*np.cos(phi),c,r*np.sin(phi)])
  weight=n@d
  sel=weight>0
  total[sel]+=weight[sel]
  occ=np.zeros(sel.sum())
  for distance in (.025,.043,.069,.097,.136,.181,.24,.32,.42):
   sample=map_coordinates(field,(source[sel]+d*(distance/spacing)).T,order=1,mode='constant',cval=1.)
   occ=np.maximum(occ,ease(.007,-.004,sample)/(1+4*distance))
  loss[sel]+=occ*weight[sel]
 ao=1-loss/total

 # Stroke direction changes continuously across the scapula and flank.
 # The blaze and forehead use a separate spiral in the tangent plane.
 def bell(u,v,w,h):
  return np.exp(-((x-u)/w)**2-((y-v)/h)**2)
 shoulder=bell(.512,1.324,.25,.36)
 flank=bell(-.475,1.182,.23,.245)
 neck=ease(.355,.92,x)*ease(1.16,1.57,y)
 cheek=ease(1.0,1.195,x)
 leg=ease(1.18,.755,y)
 muzzle=ease(1.346,1.482,x)*ease(1.78,1.57,y)
 eye=bell(1.254,1.902,.095,.07)
 side=np.tanh(z*35)
 flow=np.stack([-.94+.43*shoulder+.52*flank,-.35-.72*shoulder+.90*flank,side*(.12+.32*ease(1.23,1.55,y))],1)
 def comb(v,t):
  flow[:]+=(v-flow)*t[:,None]
 comb(np.stack([-.61-.16*(y-1.6),-.84+.28*neck,.38*side],1),neck)
 comb(np.stack([.72+.32*eye,-.87+.4*eye,side*.15],1),cheek)
 comb(np.stack([.25*np.tanh(x*7),-np.ones_like(x),.08*side],1),leg)
 dy=y-1.941;dz=z+.006
 whorl=ease(.117,.014,np.hypot(dy,dz))*ease(.25,.046,np.abs(z))*ease(1.257,1.309,x)
 spiral=unit(np.stack([-dy+.84*dz,dy-.84*dz,dz+1.18*dy],1))
 comb(spiral,whorl)
 tangent=flow-n*np.sum(flow*n,axis=1)[:,None]
 fallback=np.cross(n,np.eye(3)[np.argmin(abs(n),axis=1)])
 tangent=unit(np.where(np.linalg.norm(tangent,axis=1,keepdims=True)<.001,fallback,tangent))
 length=(1-.53*leg)*(1-.8*muzzle)*(1-.75*eye)*(.93+.07*shoulder)
 damp=np.clip(.55*neck+.58*shoulder+ease(.42,.235,abs(x))*ease(1.13,1.26,y),0,1)
 masks=encode(np.stack([ao,curve,damp,np.maximum(muzzle,eye)],1))
 groom=encode(np.c_[.5+.5*tangent,length])
 print('Visibility, convexity, moisture and skin percentile bytes',np.percentile(masks,[0,10,50,90,100],axis=0))
 return groom,masks
