# Gera ../src/scripts/geo.json: pontos ao longo dos sulcos e nas dobras, tudo conectado.
# O argumento é a distância entre pontos em mm: menor = mais pontos. A versão do site usa 10 (1.052 pontos).
import numpy as np, json, sys, nibabel as nb, nilearn
from pathlib import Path
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
from skimage import measure
import fast_simplification as fs
AQUI=Path(__file__).parent; out=AQUI.parent/'src/scripts/geo.json'
ESP=float(sys.argv[1]) if len(sys.argv)>1 else 10
PROF,MIN=3,28   # mm: quanto o sulco afunda; comprimento mínimo de um sulco desenhado
YAW,PITCH=.4,.26   # vista inicial: igual a CASA em brain.js
z=np.load(AQUI/'partes.npz'); L=z['L']; org=z['org']
p=str(Path(nilearn.__file__).parent)+'/datasets/data/mni_icbm152_%s_tal_nlin_sym_09a_converted.nii.gz'
ga,wa=[nb.load(p%k).get_fdata().astype('f4') for k in('gm','wm')]; T=nd.gaussian_filter(ga/ga.max()+wa/wa.max(),.5)
X,Y,Z=np.meshgrid(*[np.arange(s)+o for s,o in zip(L.shape,org)],indexing='ij')
L=np.where((L==2)&(Z>-6-.36*np.abs(X)),1,L)
def normais(v,f):
    t=v[f]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); N=np.zeros_like(v)
    for k in range(3): np.add.at(N,f[:,k],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
def peca(mask,fecha,sig,esp,sulcos):
    P=14; m=np.pad(mask,P); m=nd.distance_transform_edt(~m)<fecha; m=nd.distance_transform_edt(m)>fecha
    v,f,_,_=measure.marching_cubes(nd.gaussian_filter(m.astype('f4'),sig),.5); v=(v-P+org).astype('f4')
    f=f.astype('i4')
    if len(f)>36000: v,f=fs.simplify(v,f,target_count=36000,agg=2)
    def grafo(v,f):
        i=np.r_[f[:,0],f[:,1],f[:,2]];j=np.r_[f[:,1],f[:,2],f[:,0]]
        w=np.linalg.norm(v[i]-v[j],axis=1)+1e-4; return coo_matrix((np.r_[w,w],(np.r_[i,j],np.r_[j,i])),shape=(len(v),)*2).tocsr()
    _,c=connected_components(grafo(v,f)); k=np.bincount(c).argmax(); keep=c==k; mp=np.cumsum(keep)-1; f=mp[f[keep[f[:,0]]]]; v=v[keep]
    N=normais(v,f)
    if np.einsum('ij,ij->',v-v.mean(0),N)<0: f=f[:,::-1]; N=-N
    G=grafo(v,f); G1=(G>0).astype('f4'); G1=G1.multiply(1/np.maximum(np.asarray(G1.sum(1)),1)).tocsr()
    s=np.zeros(len(v))
    if sulcos:   # quanto falta de tecido logo abaixo da casca, comparado com a vizinhanca: e onde ha sulco
        x=1-np.mean([nd.map_coordinates(T,(v-N*h-org).T,order=1) for h in(1,2,3)],0); m=x.copy()
        for _ in range(25): m=G1@m
        s=np.clip((G1@(x-m)-.02)/.09,0,1); s[np.abs(v[:,0])<(5 if fecha>8 else 0)]=0
    ordem=np.r_[np.argsort(-s)[:(s>.25).sum()],np.random.default_rng(3).permutation(np.flatnonzero(s<=.25))]
    livre=np.ones(len(v),bool); sem=[]
    from scipy.spatial import cKDTree
    kd=cKDTree(v)
    for i in ordem:
        if livre[i]:
            sem.append(i); q=np.array(kd.query_ball_point(v[i],esp*(.8 if s[i]>.25 else 1))); livre[q[(N[q]@N[i])>0]]=False
    sem=np.array(sem)
    _,_,src=dijkstra(G,directed=False,indices=sem,min_only=True,return_predecessors=True)
    idx=np.full(len(v),-1); idx[sem]=np.arange(len(sem)); r=idx[src]
    t=r[f]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    _,u=np.unique(np.sort(t,1),axis=0,return_index=True); t=t[u]
    # sulcos como caminhos continuos: liga primeiro onde o sulco e mais claro, so fecha voltas largas e descarta pedacos curtos
    P=v[sem]; ar=np.unique(np.sort(np.r_[t[:,:2],t[:,1:],t[:,[2,0]]],1),axis=0); a,b=ar.T
    mn=np.min([s[kd.query(P[a]*(1-k)+P[b]*k)[1]] for k in(0,.2,.4,.6,.8,1)],0); comp=np.linalg.norm(P[a]-P[b],axis=1)
    viz2={i:set() for i in range(len(P))}
    def dist(x,y,lim):
        vis={x}; fr={x}
        for n in range(1,lim+1):
            fr={q for p_ in fr for q in viz2[p_]}-vis
            if y in fr: return n
            vis|=fr
        return 99
    for e in np.argsort(-mn):
        if mn[e]<=.06: break
        x,y=int(a[e]),int(b[e])
        if dist(x,y,5)==99: viz2[x].add(y); viz2[y].add(x)
    visto=set(); boas=set()
    for r0 in viz2:
        if r0 in visto or not viz2[r0]: continue
        g,pil={r0},[r0]
        while pil:
            for q in viz2[pil.pop()]-g: g.add(q); pil.append(q)
        visto|=g
        if sum(np.linalg.norm(P[x]-P[y]) for x in g for y in viz2[x])/2>=MIN: boas|={(x,y) for x in g for y in viz2[x]}
    forte=np.array([sum(1<<e for e in range(3) if (int(f_[e]),int(f_[(e+1)%3])) in boas) for f_ in t])
    return P-N[sem]*(s[sem]*PROF)[:,None],t,s[sem],forte
parts=[peca((L==1)&(X<-1),9,1.8,ESP,True),peca((L==1)&(X>1),9,1.8,ESP,True),peca(L==2,6,1.8,ESP*.85,True),peca((L==3)&(Z>-66),2,1.8,ESP,False)]
parts[0][0][:,0]-=2; parts[1][0][:,0]+=2
V=np.concatenate([a for a,*_ in parts]); S=np.concatenate([a for _,_,a,_ in parts]); o=np.cumsum([0]+[len(a) for a,*_ in parts]); F=np.concatenate([f+k for (_,f,*_),k in zip(parts,o)])
c=np.array([0,-18,2.]); A=np.stack([-(V-c)[:,1],(V-c)[:,2],-(V-c)[:,0]],1)
if np.linalg.det([[0,-1,0],[0,0,1],[-1,0,0]])<0: F=F[:,::-1]
N=normais(A,F)
def R(v,y,p): b=v[:,2]*np.cos(y)-v[:,0]*np.sin(y); return np.stack([v[:,0]*np.cos(y)+v[:,2]*np.sin(y),v[:,1]*np.cos(p)-b*np.sin(p),v[:,1]*np.sin(p)+b*np.cos(p)],1)
vis=np.min([R(N,YAW+dy,PITCH+dp)[:,2] for dy in(-.5,0,.5) for dp in(-.25,.25)],0); q=R(A,YAW,PITCH)[:,:2]
c=np.array([i for i in range(o[2]) if vis[i]>.1 and A[i,2]>20 and S[i]<.1])
# pontos com nome: de frente em todo o giro permitido, perto destes alvos na tela
nos=[]
for alvo in[(-48,22),(2,55),(42,14),(-4,-36)]: nos.append(int(c[np.argmin(np.linalg.norm(q[c]-alvo,axis=1))]))
json.dump({'v':np.round(A*10).astype(int).ravel().tolist(),'f':F.ravel().tolist(),'s':np.concatenate([p[3] for p in parts]).tolist(),'nos':nos},open(out,'w'),separators=(',',':'))
e=np.unique(np.sort(np.r_[F[:,:2],F[:,1:],F[:,[2,0]]],1),axis=0)
print(out,np.diff(o),'pontos',len(A),'faces',len(F),'arestas',len(e),'sem ligacao',len(set(range(len(A)))-set(e.ravel())),'no sulco',int((S>.4).sum()),'nos',q[nos].round().tolist(),vis[nos].round(2))
