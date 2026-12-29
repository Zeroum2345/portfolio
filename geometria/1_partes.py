# Separa o atlas MNI ICBM152 (vem no nilearn) em cérebro, cerebelo e tronco. Rode antes de 2_malha.py.
import nibabel as nb, numpy as np, nilearn
from pathlib import Path
from scipy import ndimage as nd
from skimage.segmentation import watershed
p=str(Path(nilearn.__file__).parent)+'/datasets/data/mni_icbm152_%s_tal_nlin_sym_09a_converted.nii.gz'
g=nb.load(p%'gm');G=g.get_fdata().astype('f4');W=nb.load(p%'wm').get_fdata().astype('f4')
m=G/G.max()+W/W.max(); org=g.affine[:3,3]; print(m.shape,g.affine.tolist())
sm=nd.gaussian_filter(m,.8); solid=sm>.55
l,n=nd.label(solid); solid=l==(np.bincount(l.ravel())[1:].argmax()+1)
mk=np.zeros(m.shape,int); ix=lambda *q:tuple(np.round(np.array(q)-org).astype(int))
def ball(q,r,k):
    c=ix(*q); s=tuple(slice(a-r,a+r+1) for a in c); mk[s]=np.where(solid[s],k,mk[s])
for s in(-1,1):
    for q in[(30,30,20),(30,-30,40),(30,-80,10),(50,-20,-20),(40,0,-30),(30,-50,-8),(20,-95,-5),(35,-75,-8),(45,-60,-10),(25,-30,-18),(8,-80,8),(50,-50,-12)]: ball((s*q[0],q[1],q[2]),2,1)
    for q in[(25,-65,-40),(35,-60,-35),(15,-70,-25),(20,-50,-22),(38,-65,-30),(10,-80,-32),(25,-80,-32)]: ball((s*q[0],q[1],q[2]),2,2)
ball((0,-65,-20),2,2); ball((0,-28,-35),4,3); ball((0,-38,-52),2,3); ball((0,-30,-25),3,3)
d=nd.distance_transform_edt(solid)
L=watershed(-nd.gaussian_filter(d,.7),mk,mask=solid); print(np.bincount(L.ravel()))
np.savez_compressed(Path(__file__).parent/'partes.npz',L=L.astype('u1'),org=org)
