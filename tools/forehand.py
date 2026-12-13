"""Fit shoulder envelopes and distribute carpal flexion for the two GLBs."""
import numpy as np
from scipy import sparse as sp
def rotation(degrees):
 a=np.radians(degrees)
 return np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
def excursions():
 # Fourteen authored ranges in the thorax frame. Units are metres
 # for translation, degrees for rotations. These are generic load,
 # protraction and fold cases, independent of the rides in tests/.
 # [fore shift, rise, upper, radius, neck, lateral shift]
 examples=[
 (-.108,-.045,-21,-38,1,0),(-.092,.018,-41,-8,5,0),(-.068,-.037,25,-18,-1,.006),
 (.044,.044,-28,17,-3,.012),(.083,.029,0,46,-6,.016),(.071,.017,26,22,7,.002),
 (.088,.012,38,21,-3,.008),(.11,.039,-24,24,-19,.02),(.136,.056,-12,51,-20,.024),
 (.139,.035,14,77,-10,.027),(.117,.026,23,95,-13,.02),(.11,.01,35,76,-6,0),(.075,.02,46,62,-3,0),(.101,-.108,35,28,2,.008)]
 values=[]
 for i in range(len(examples)):
  for offset in [0,1,4,9]:
   m=np.tile(np.eye(4),(19,1,1))
   m[1,:3,:3]=rotation(examples[i][4])
   pivot=np.array([.575,1.46,0])
   m[1,:3,3]=pivot-m[1,:3,:3]@pivot
   for k,index,side in [(7,i,-1),(15,(i+offset)%len(examples),1)]:
    x,y,a,b,n,z=examples[index]
    eye=np.array([.569,1.238,side*.167]);joint=np.array([.442,.965,side*.167])
    m[k,:3,:3]=rotation(a)
    m[k,:3,3]=eye+np.array([x,y,side*z*.32])-m[k,:3,:3]@eye
    m[k+1,:3,:3]=rotation(b)
    m[k+1,:3,3]=m[k,:3,3]+(m[k,:3,:3]-m[k+1,:3,:3])@joint
   values.append(m)
 return np.array(values)

def fit(p,f,W,compact):
 reg=.00026
 iterations=170
 mats=excursions()
 # Differential skin weights. The derivative of a moving material edge 
 # should follow its average bone rotation. Minimise the energy of the
 # residual term from the spatial gradient of the weights.
 x,y,z=p.T
 def ease(a,b,v):
  u=np.clip((v-a)/(b-a),0,1)
  return u*u*(3-2*u)
 mobile=ease(.62,.74,y)*ease(1.515,1.28,y)*ease(.068,.242,x)
 m=mobile>0
 a,b=np.unique(np.sort(np.vstack((f[:,[0,1]],f[:,[1,2]],f[:,[2,0]])),axis=1),axis=0).T
 sel=m[a]|m[b]
 verts,edges=np.unique([a[sel],b[sel]],return_inverse=True)
 a,b=edges.reshape(2,-1)
 mobile=mobile[verts];P=p[verts]
 # Follows original strongest joint and limits changes at the edge of the patch.
 ids=[1,7,8,15,16]
 base=W[verts][:,ids].copy()
 cap=base.sum(1)+W[verts,0]
 mask=np.zeros_like(base)
 mask[:,0]=np.clip(base[:,0]*70,0,1)
 for k,side in [(1,-1),(3,1)]:
  mask[:,k]=ease(-.01,.065,P[:,2]*side)
  mask[:,k+1]=mask[:,k]*ease(1.26,1.04,P[:,1])
 mask=np.maximum(mask,base)
 N=len(P)
 mid=np.c_[(P[a]+P[b])*.5,np.ones(len(a))]
 tr=mats[:,ids,:3]-mats[:,0:1,:3]
 tr=tr.transpose(1,3,0,2).reshape(len(ids)*4,-1)
 tensor=(tr@tr.T/len(mats)).reshape(len(ids),4,len(ids),4)
 G=np.einsum('iajb,ea,eb->eij',tensor,mid,mid,optimize=True)
 length2=np.sum((P[a]-P[b])**2,axis=1)
 G*=((.016 if not compact else .033)**2/np.maximum(.000048,length2))[:,None,None]
 reg=(reg*(4.2 if compact else 1)+.29*(1-mobile)**2)[:,None]
 incident=sp.csr_matrix((np.r_[np.ones(len(a)),-np.ones(len(a))],(np.r_[a,b],np.tile(np.arange(len(a)),2))),shape=(N,len(a)))
 D=abs(incident)@G.reshape(-1,len(ids)**2)
 diag=np.maximum(np.sum(abs(D.reshape(N,len(ids),len(ids))),axis=2),.0001)
 step=.48/(diag+reg)
 q=base.copy();last=base.copy()
 for k in range(iterations):
  delta=incident.T@q
  grad=incident@np.einsum('eij,ej->ei',G,delta)+reg*(q-base)
  s=np.minimum(np.maximum(q-step*grad,0),mask)
  den=s.sum(1)
  s*=np.minimum(1,cap/np.maximum(den,1e-10))[:,None]
  s[mobile==0]=base[mobile==0]
  q=s+(k/(k+4))*(s-last);last=s
 r=W.copy()
 r[np.ix_(verts,ids)]=last
 r[verts,0]=np.maximum(0,cap-last.sum(1))
 return r

def carpal_band(p,W,compact):
 # Lift the crease away from the posterior wall as the forearm and
 # cannon fold. A third rotation passes through the carpal centre.
 # Split only the original forearm and cannon budget.
 q=np.pad(W,((0,0),(0,2)))
 x,y,z=p.T
 def ease(a,b,v):
  u=np.clip((v-a)/(b-a),0,1)
  return u*u*(3-2*u)
 along=y-.544+np.clip(x-.62,-.053,.05)*.12
 blend=ease(-.04,.04,along)
 span=.197+.017*blend-(.46+.04*blend)*np.clip(.62-x,0,.079)
 t=ease(1,0,abs(along/span))
 mix=ease(.064,-.064,along)
 for k,h in [(8,19),(16,20)]:
  # Match a smooth forearm ramp to the shoulder solve. The compact
  # topology has a slightly wider influence from its coarser spacing.
  # Respect existing chest and hindleg weights outside this band.
  selected=(x>.32)&(y>.42)&(z*(-1 if k==8 else 1)>0)&(q[:,k]+q[:,k+1]>.001)
  goal=(.097 if compact else .064)*np.clip((y-.506)/.224,0,2)**2
  release=selected*ease(.782,.643,y)*(q[:,0]-goal)
  q[:,0]-=release
  total=q[:,k]+q[:,k+1]+release
  assert np.min(total)>=-1e-10
  q[:,h]=total*t
  q[:,k+1]=total*(1-t)*mix
  q[:,k]=total*(1-t)*(1-mix)
 return q
