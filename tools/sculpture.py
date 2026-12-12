"""Relight the public domain SMK KAS65 scan. The triangles are unmodified."""
from pathlib import Path
import hashlib,numpy as np,trimesh,requests
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
p=Path('work/scan.glb')
if not p.exists():
 r=requests.get('https://ktszbzpwkjhqunhwjurq.supabase.co/storage/v1/object/public/model-media/smk/kas65/augustus-of-prima-porta.glb',timeout=90)
 r.raise_for_status();p.write_bytes(r.content)
assert hashlib.sha256(p.read_bytes()).hexdigest()=='0766f0220d4445ef4d88632214ee1fa6674e012630541d209b0cfe9251ceed92'
m=trimesh.load(p,force='mesh',process=False)
v=np.ascontiguousarray(m.vertices,dtype='f')
n=np.ascontiguousarray(m.vertex_normals,dtype='f')
f=np.ascontiguousarray(m.faces,dtype=np.int32)
scene=rtcore_scene.EmbreeScene()
geo=TriangleMesh(scene,v,f)
# Cosine-weighted ambient visibility, fixed Fibonacci directions.
occ=np.zeros(len(v));wt=occ.copy()
for i in range(144):
 y=2*(i+.5)/144-1
 r=(1-y*y)**.5
 a=2.39996323*i
 d=np.array([np.cos(a)*r,y,np.sin(a)*r],dtype='f')
 w=(n*d).sum(axis=1)
 keep=w>.025
 rays=np.tile(d,(keep.sum(),1))
 hit=scene.run(v[keep]+n[keep]*.0016,rays,query='DISTANCE')
 occ[keep]+=w[keep]*np.exp(-np.maximum(hit,0)*5.6)
 wt[keep]+=w[keep]
ao=np.clip(1-occ/np.maximum(wt,1),.07,1)
# Average only across neighboring vertices to suppress sampling noise.
for k in range(2):
 ids=np.ravel(f);neigh=ao[np.roll(f,1,axis=1)].ravel()
 ao=.63*ao+.37*np.bincount(ids,neigh,minlength=len(v))/np.maximum(1,np.bincount(ids,minlength=len(v)))
m.visual=trimesh.visual.ColorVisuals(mesh=m,vertex_colors=np.uint8(np.column_stack([np.tile(np.power(ao,1.55)[:,None],(1,3)),np.ones(len(v))])*255))
m.export('public/augustus.glb',include_normals=True)
print(m,ao.min(),ao.mean(),ao.max())
