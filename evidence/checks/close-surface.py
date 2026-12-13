"""Probe the 350k close-up surface on the current 21-joint bind pose.

Run from the project root with Python and NumPy. Pass --save to write an
inspection mesh in the sibling review folder. This is a geometry test.
The production weights, corrective joints and coat stay with the game.
"""
from pathlib import Path
import numpy as np
import json,struct,sys
data=Path('public/thalia.glb').read_bytes()
end=20+struct.unpack_from('<I',data,12)[0]
g=json.loads(data[20:end])
def array(i,dtype,n):
 m=g['bufferViews'][i];return np.frombuffer(data,dtype=dtype,offset=end+8+m['byteOffset'],count=m['byteLength']//np.dtype(dtype).itemsize).reshape(-1,n)
pos=array(0,'f',3).astype(float);N=array(1,'f',3).astype(float)
tri=array(8,'H',3).astype(np.int32)
edges=np.sort(tri[:,[[0,1],[1,2],[2,0]]],axis=-1)
unique,reverse,counts=np.unique(edges.reshape(-1,2),axis=0,return_inverse=True,return_counts=True)
assert counts.min()==counts.max()==2
a,b=unique.T
adj=pos[b]-pos[a]
offset=.125*((adj*N[b]).sum(1)[:,None]*N[b]-(adj*N[a]).sum(1)[:,None]*N[a])
# The displacement averages the projections of the chord onto the
# tangent planes at each end. Test the winding relative to the parent.
assert len(pos)==40002 and len(tri)==80000
x,y,z=tri.T
i,j,k=reverse.reshape(-1,3).T+len(pos)
T=np.stack([[x,i,k],[i,y,j],[k,j,z],[i,j,k]],axis=0).transpose(0,2,1).reshape(-1,3)
def normals(points,faces):
 a,b,c=points[faces.T]
 return np.cross(b-a,c-a)
def norm(d):return np.linalg.norm(d,axis=-1)
old=normals(pos,tri)
for factor in (1,.75,.5,0):
 p=np.vstack([pos,(pos[a]+pos[b])*.5+factor*offset])
 new=normals(p,T)
 dot=(new*np.tile(old,(4,1))).sum(1)
 if factor==.5:assert (dot>0).all()
 print(factor,'Flips',sum(dot<=0),'min area',norm(new).min()/2,'max rise mm',norm(offset).max()*factor*1000)
print(len(p),len(T),'welded base')
# Split the most curved long edges, at most one per triangle. Each
# conforming edge increases face count by two and adds one vertex.
tri2=T
e2=np.sort(tri2[:,[[0,1],[1,2],[2,0]]],axis=-1)
edges,idx,n=np.unique(e2.reshape(-1,2),axis=0,return_inverse=True,return_counts=True)
assert (n==2).all()
faces=np.argsort(idx).reshape(-1,2)//3
p=np.vstack([pos,(pos[a]+pos[b])*.5+.5*offset])
normal=normals(p,tri2);normal/=norm(normal)[:,None]
l,r=edges.T
cost=norm(p[l]-p[r])*(.33+norm(normal[faces[:,0]]-normal[faces[:,1]]))
centre=(p[l]+p[r])*.5
cost*=1+1.8*(centre[:,0]>1.06)+.75*(centre[:,1]<.68)
used=np.zeros(len(T),bool)
chosen=[]
for index in np.argsort(-cost,kind='stable'):
 f,g=faces[index]
 if used[f] or used[g]:continue
 chosen.append(index)
 used[f]=used[g]=True
 if len(chosen)==15000:break
chosen=np.array(chosen)
slots=np.full(len(edges),-1)
slots[chosen]=np.arange(len(chosen))+len(p)
mids=slots[idx].reshape(-1,3)
rows,columns=np.nonzero(mids!=-1)
u,v,w=[tri2[rows,(columns+j)%3]for j in range(3)]
m=mids[rows,columns]
tri3=np.vstack([T[~used],np.stack([u,m,w],axis=1),np.stack([m,v,w],axis=1)])
points=np.vstack([p,centre[chosen]])
assert len(tri3)==350000 and len(points)==175002
e3=np.sort(tri3[:,[[0,1],[1,2],[2,0]]],axis=-1)
un,count=np.unique(e3.reshape(-1,2),axis=0,return_counts=True)
assert (count==2).all() and len(points)-len(un)+len(tri3)==2
# Require opposite traversal of every shared edge and positive area
# after quantising the positions for browser rendering.
directed=tri3[:,[[0,1],[1,2],[2,0]]].reshape(-1,2).astype(np.int64)
assert np.array_equal(np.sort(directed@np.array([len(points),1])),np.sort(directed@np.array([1,len(points)])))
rounded=points.astype('<f4')
parent=np.vstack([normal[~used],normal[rows],normal[rows]])
assert ((normals(rounded,tri3)*parent).sum(axis=1)>0).all()
if '--save' in sys.argv:
 out=Path('../review/close-surface.npz')
 out.parent.mkdir(parents=True,exist_ok=True)
 np.savez_compressed(out,positions=rounded,triangles=tri3.astype('<u4'),midpoints=unique,detail=edges[chosen])
print('Closed orientable candidate',len(points),'vertices',len(tri3),'triangles','min face area mm2',norm(normals(points,tri3)).min()*500000)
