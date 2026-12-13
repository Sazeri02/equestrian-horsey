"""Rebuild the original warmblood mesh. Metres, forward X, up Y, right Z.
Field sculpt > iso surface > edge decimation > joint envelopes > binary glTF.
The named bones use absolute model-space deformation matrices at runtime.
"""
import json,struct,math,sys
lite="--lite" in sys.argv
import numpy as np
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
import fast_simplification as fs
import trimesh
d=.009
origin=np.array([-1.27,-.05,-.52])
xs,ys,zs=[np.arange(a,b,d,dtype='f') for a,b in zip(origin,[1.79,2.36,.52])]
field=np.full((len(xs),len(ys),len(zs)),.6,dtype='f')
def volume(a,b,c,l,h,w,angle=0,k=.045,sub=False):
    r=math.radians(angle); C,S=math.cos(r),math.sin(r)
    def window(axis,t,span):
        return slice(*np.searchsorted(axis,[t-span-k*2,t+span+k*2]))
    i,j,e=window(xs,a,l*abs(C)+h*abs(S)),window(ys,b,l*abs(S)+h*abs(C)),window(zs,c,w)
    x,y,z=xs[i,None,None]-a,ys[None,j,None]-b,zs[None,None,e]-c
    u,v=(x*C+y*S)/l,(y*C-x*S)/h
    g=(np.sqrt(u*u+v*v+(z/w)**2)-1)*min(l,h,w)
    f=field[i,j,e]
    sign=-1 if sub else 1
    f[:]=sign*(np.minimum(sign*f,g)-np.square(np.maximum(k-np.abs(sign*f-g),0))/(4*k))
def both(a,b,c,*args):
    for s in (-1,1):volume(a,b,c*s,*args)
# Barrel, loin, breast, scapula and croup
volume(.015,1.197,0,.799,.39,.353,1,.04)
volume(-.395,1.315,0,.56,.283,.322,-2,.082)
volume(-.644,1.306,0,.4,.318,.32,7,.067)
volume(.41,1.308,0,.344,.343,.297,-4,.087)
volume(.61,1.177,0,.245,.291,.247,8,.063)
volume(.396,1.585,0,.3,.083,.131,10,.033)
both(.488,1.329,.179,.159,.34,.13,17,.037)
both(.594,1.153,.117,.155,.242,.135,-20,.041)
both(.402,1.328,.292,.058,.202,.022,23,.03)
both(-.701,1.336,.162,.297,.298,.183,7,.046)
both(-.798,1.201,.168,.198,.342,.152,-15,.025)
both(-.572,1.155,.207,.179,.297,.119,18,.041)
both(-.477,1.426,.279,.094,.103,.056,0,.03)
both(-.873,1.218,.225,.105,.263,.076,-13,.024)
# Neck and poll. Narrow upper crest and throat latch
volume(.767,1.605,0,.541,.221,.179,46,.092)
volume(.733,1.776,0,.41,.152,.132,36,.059)
volume(.902,1.888,0,.28,.105,.099,27,.04)
volume(1.008,1.934,0,.17,.098,.097,32,.04)
both(.794,1.594,.11,.33,.057,.065,54,.034)
both(.86,1.699,.116,.276,.051,.04,62,.028)
volume(.746,1.45,0,.315,.158,.129,54,.044)
# Face plane, jaw, nasal bone, muzzle
volume(1.15,1.909,0,.219,.147,.136,-54,.03)
both(1.112,1.839,.068,.159,.128,.083,-38,.024)
volume(1.302,1.754,0,.279,.104,.1,-59,.028)
volume(1.37,1.792,0,.206,.055,.069,-62,.017)
volume(1.304,1.649,0,.191,.058,.079,-45,.025)
volume(1.454,1.545,0,.117,.089,.104,-56,.026)
volume(1.485,1.502,0,.081,.071,.09,-47,.018)
volume(1.415,1.465,0,.064,.048,.076,-30,.012)
both(1.234,1.941,.107,.073,.05,.043,8,.017)
both(1.253,1.901,.128,.045,.026,.029,18,.011,True)
both(1.232,1.831,.105,.094,.022,.026,-43,.02)
both(1.484,1.569,.071,.059,.056,.043,-55,.016)
both(1.515,1.571,.106,.038,.026,.033,-64,.01,True)
# Forelegs, hindlegs, fetlocks and pasterns
for s in (-.167,.167):
 def seg(a,b,w,t=None,k=.021):
    x,y=a; u,v=b
    volume((x+u)/2,(y+v)/2,s,math.hypot(u-x,v-y)*.64,w,t or w,math.degrees(math.atan2(v-y,u-x)),k)
 seg((.62,1.157),(.431,.91),.114,.106)
 seg((.46,1),(.595,.589),.091,.079)
 seg((.529,.868),(.62,.526),.062,.054)
 volume(.62,.544,s,.062,.086,.057,7,.016)
 seg((.625,.525),(.62,.161),.038,.037,.012)
 seg((.59,.515),(.588,.176),.023,.026,.009)
 seg((-.708,1.34),(-.46,.92),.146,.129,.063)
 volume(-.477,.945,s,.118,.145,.12,5,.034)
 seg((-.526,.951),(-.845,.606),.105,.091,.034)
 seg((-.675,.895),(-.876,.581),.067,.056,.021)
 seg((-.772,.881),(-.903,.624),.035,.03,.017)
 volume(-.859,.586,s,.073,.097,.061,-19,.025)
 seg((-.853,.56),(-.784,.176),.042,.038,.013)
 seg((-.894,.542),(-.814,.176),.024,.027,.009)
 for x in (.62,-.784):
    volume(x,.179,s,.061,.066,.053,0,.013)
    seg((x,.182),(x+.069,.075),.045,.046,.017)
    volume(x+.058,.084,s,.059,.044,.06,0,.009)
field=gaussian_filter(field,.84)
p,f,*_=marching_cubes(field,0,spacing=(d,d,d),allow_degenerate=False)
p=p+origin
p,f=fs.simplify(p,f,target_count=18000 if lite else 80000)
mesh=trimesh.Trimesh(p,f,process=True)
mesh.fix_normals()
trimesh.smoothing.filter_taubin(mesh, lamb=.53,nu=.455,iterations=8)
p=mesh.vertices.view(np.ndarray); f=mesh.faces
x,y,z=p.T
y-=.039*np.exp(-((x-.42)/.29)**2)*np.clip((y-1.3)/.35,0,1)
mesh.vertices=p.copy()
print('surface',len(p),len(f),'bounds',mesh.bounds,'withers',y[(x>.18)&(x<.45)].max(),mesh.is_watertight)
def ease(a,b,v):
 t=np.clip((v-a)/(b-a),0,1)
 return t*t*(3-2*t)
# longitudinal pigmentation, muzzle, points and star. Linear sRGB.
rng=np.random.default_rng(2004)
hue=.76+.3*np.sin(x*4.8+y*3)**2+.105*np.cos(y*8+x*9)+rng.normal(0,.025,len(x))
col=hue[:,None]*np.array([.217,.059,.026])
def shade(t,c): col[:]=col*(1-t[:,None])+np.array(c)*t[:,None]
shade(.48*ease(.23,.38,abs(z))*ease(1.53,.95,y),[.31,.072,.024])
shade(ease(.793,.471,y+np.cos(x*31+z*13)*.032),[.013,.009,.009])
shade(ease(1.262,1.468,x)*ease(1.91,1.61,y),[.057,.039,.034])
shade(ease(.11,.051,np.hypot(x-1.25,y-1.9)),[.032,.016,.013])
shade(ease(.03,.016,abs(z+.006+np.sin(128*y)*.003)+abs(y-1.952)*.33+rng.normal(0,.002,len(x)))*ease(1.17,1.24,x),[.86,.8,.655])
shade((x<0)*(z<0)*ease(.223,.197,y+np.sin(x*55)*.016+z*.026),[.75,.69,.61])
bones=['Spine','Neck','Poll']
w=np.zeros((len(x),19)); n=ease(.55,.93,x+(y-1.61)*.235)*ease(1.11,1.52,y)
head=ease(.915,1.091,x+(1.93-y)*.25)
w[:,0]=1-n;w[:,1]=n*(1-head);w[:,2]=n*head
for i,side in enumerate(('LH','LF','RH','RF')):
 fore=i%2
 bones += [side+t for t in ['Upper','Lower','Cannon','Foot']]
 m=(x>0 if fore else x<0)*(z<0 if i<2 else z>=0)*ease(1.39,1.041,y)*ease(.23,.47,abs(x))
 m*=1 if fore else ease(-1.04,-.656,x+(.929-y)*1.4)
 m*=np.maximum(ease(.067,.19,abs(z)),ease(1.02,.827,y))
 a=ease(1.12,.82,y);b=ease(.635,.476,y) if fore else ease(.66,.512,y);c=ease(.247,.128,y)
 w[:,:3]*=1-m[:,None];w[:,3+i*4:7+i*4]=np.stack([m*(1-a),m*(a-b),m*(b-c),m*c],1)
# Smooth only where the legs meet the body. Weight propagation follows
# edges, never jumping between surfaces on opposite sides of the chest.
def fair_envelopes(p,f,w,lite):
 from scipy import sparse
 edges=np.unique(np.sort(np.vstack((f[:,[0,1]],f[:,[1,2]],f[:,[2,0]])),axis=1),axis=0)
 u,v=edges.T
 d2=np.sum((p[u]-p[v])**2,axis=1)
 avg=sparse.csr_matrix((1/np.sqrt(np.maximum(.000018,d2)),(u,v)),shape=(len(p),len(p)))
 avg=avg+avg.T
 avg=sparse.diags(1/np.asarray(avg.sum(axis=1)).reshape(-1))@avg
 x,y,z=p.T
 # Pin each rigid cannon and the insertions at the crest, saddle and dock.
 mobile=ease(.61,.78,y)*ease(1.52,1.29,y)*ease(.07,.24,abs(x))
 mobility=sparse.diags(mobile)
 source=w*(1-mobile[:,None])
 transport=mobility@avg
 for _ in range(58 if lite else 256):w=source+transport@w
 return w
w=fair_envelopes(p,f,w,lite)
from forehand import fit,carpal_band
w=carpal_band(p,fit(p,f,w,lite),lite)
bones+=['LFCarpus','RFCarpus']
j=np.argsort(-w,axis=1)[:,:4];v=np.take_along_axis(w,j,axis=1);v/=v.sum(1,keepdims=True)
# Keep the joint and weight accessor pairs canonical after float32 export.
# An influence that rounds to zero must not name an unused joint.
j=np.where(v.astype('<f4')==0,0,j)
# glTF skin with identity inverse bind matrices. Pivots are part of the procedural rig.
data=bytearray();views=[];access=[]
def block(a,dtype,typ,ct):
 a=np.asarray(a,dtype=dtype);raw=a.tobytes()
 views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(raw),target=34963 if typ=="SCALAR" else 34962))
 data.extend(raw);data.extend(b'\0'*(-len(raw)%4))
 access.append(dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=typ))
 if len(access)==1:access[-1].update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
 return len(access)-1
attr=dict(POSITION=block(p,'<f4','VEC3',5126),NORMAL=block(mesh.vertex_normals,'<f4','VEC3',5126),
 COLOR_0=block(col,'<f4','VEC3',5126),JOINTS_0=block(j,'u1','VEC4',5121),WEIGHTS_0=block(v,'<f4','VEC4',5126),
 TEXCOORD_0=block(np.stack([x+.3*z,y+z*.64],1),'<f4','VEC2',5126))
# Store comb direction and coat masks separately from colour and UVs.
from groom import bake
groom,masks=bake(p,f,mesh.vertex_normals,origin,d,field)
for attr_name,values in [('_GROOM',groom),('_HIDE',masks)]:
 attr[attr_name]=block(values,'u1','VEC4',5121)
 access[-1]['normalized']=True
idx=block(f.flatten(),'<u2','SCALAR',5123)
assert len(p)<65536 and np.allclose(v.sum(1),1)
g=dict(asset=dict(version='2.0',generator='The Last Stride · field sculpt'),scene=0,scenes=[dict(nodes=[0,1])],
 nodes=[dict(name='Thalia',mesh=0,skin=0),dict(name='Rig',children=list(range(2,len(bones)+2)))]+[dict(name=s) for s in bones],
 skins=[dict(joints=list(range(2,len(bones)+2)),skeleton=1)],meshes=[dict(primitives=[dict(attributes=attr,indices=idx)])],
 buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=access)
doc=json.dumps(g,separators=(',',':')).encode();doc+=b' '*(-len(doc)%4)
with open('public/thalia-lite.glb' if lite else 'public/thalia.glb','wb') as out:
 out.write(struct.pack('<4s4I',b'glTF',2,len(doc)+len(data)+28,len(doc),0x4E4F534A)+doc+struct.pack('<II',len(data),0x004E4942)+data)

# Fit at the exported precision. The correction is baked once, never applied at runtime.
from fold.fit import finish
finish('public/thalia-lite.glb' if lite else 'public/thalia.glb',lite)
