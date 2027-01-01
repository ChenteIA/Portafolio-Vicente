# Junta los recortes en una sola imagen y escribe las posiciones para el componente
import json, math, sys, os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]  # raíz del portafolio
M=json.load(open(f'{D}/out/meta.json')); W,H=M['W'],M['H']; os.makedirs(f'{OUT}/public/teclado',exist_ok=True)
b=Image.open(f'{D}/out/base.png').convert('RGBA')
# la sombra se desvanece antes del borde de la imagen
f=Image.new('L',(W,H)); px=[min(1,x/60,(W-1-x)/60) for x in range(W)]; row=Image.new('L',(W,1)); row.putdata([int(255*v) for v in px]); col=Image.new('L',(1,H)); col.putdata([int(255*min(1,y/60,(H-1-y)/60)) for y in range(H)])
from PIL import ImageChops
f=ImageChops.multiply(row.resize((W,H)),col.resize((W,H))); b.putalpha(ImageChops.multiply(b.getchannel('A'),f)); b.save(f'{OUT}/public/teclado/base.webp',quality=86,alpha_quality=80,method=6)
S=[Image.open(f'{D}/out/k{i}.png').convert('RGBA') for i in range(len(M['keys']))]
AW=1100; x=y=h=0; P=[]
order=sorted(range(len(S)),key=lambda i:-S[i].height)
pl={}
for i in order:
    w,hh=S[i].size
    if x+w>AW: x=0; y+=h+2; h=0
    pl[i]=(x,y); x+=w+2; h=max(h,hh)
A=Image.new('RGBA',(AW,y+h))
for i,s in enumerate(S): A.paste(s,pl[i])
A.save(f'{OUT}/public/teclado/teclas.webp',quality=90,alpha_quality=95,method=6)
def hull(p):
    p=sorted(set(p)); c=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def half(q):
        r=[]
        for v in q:
            while len(r)>1 and c(r[-2],r[-1],v)<=0: r.pop()
            r.append(v)
        return r[:-1]
    return half(p)+half(p[::-1])
# contorno de la bandeja (para que la luz no se salga): homografía plano -> imagen con 4 teclas conocidas
import numpy as np
ref=[((-2.5,2.5),0),((2.5,2.5),5),((2.5,-1.5),29),((-2.5,-2.5),30)]; Q=[];R_=[]
for (X,Y),i in ref:
    u,v=M['keys'][i]['c']; Q+=[[X,Y,1,0,0,0,-u*X,-u*Y],[0,0,0,X,Y,1,-v*X,-v*Y]]; R_+=[u,v]
hm=np.append(np.linalg.solve(np.array(Q),np.array(R_)),1).reshape(3,3)
def pj(X,Y): q=hm@np.array([X,Y,1]); return q[0]/q[2],q[1]/q[2]
t=3.06; TRAY=', '.join('%.2f%% %.2f%%'%(a*100,b_*100) for a,b_ in (pj(-t,t),pj(t,t),pj(t,-t),pj(-t,-t)))
n=lambda v:round(v,4); L=[]
for i,(k,s) in enumerate(zip(M['keys'],S)):
    x0,y0=k['box'][0],k['box'][1]; w,h=s.size
    hp=hull([((a*W-x0)/w,(c*H-y0)/h) for a,c in k['top']+k['bot']]); hit=', '.join(f'{a*100:.1f}% {c*100:.1f}%' for a,c in hp)
    r,co=divmod(i,6); last=i==len(S)-1
    if last: r,co=5,3
    L.append(dict(x=n(x0/W),y=n(y0/H),w=n(w/W),h=n(h/H),z=(r+1)*10-co,dx=n(k['press'][0]*W/w),dy=n(k['press'][1]*H/h),order=r+co,gx=n(k['c'][0]),gy=n(k['c'][1]),s=[*pl[i],w,h],hit=hit))
open(f'{OUT}/src/components/keyboardSprites.ts','w').write('// Generado por tools/teclado/pack.py: no editar a mano\nexport const ATLAS = '+json.dumps(dict(src='/teclado/teclas.webp',w=A.width,h=A.height))+';\nexport const BOARD_RATIO = '+f'"{W} / {H}"'+';\nexport const TRAY = '+json.dumps(f'polygon({TRAY})')+';\ntype KeySprite = { x: number; y: number; w: number; h: number; z: number; dx: number; dy: number; order: number; gx: number; gy: number; s: [number, number, number, number]; hit: string };\nexport const KEYS: KeySprite[] = [\n'+''.join('  '+json.dumps(l)+',\n' for l in L)+'];\n')
print(A.size,[os.path.getsize(f'{OUT}/public/teclado/{q}')//1024 for q in('base.webp','teclas.webp')])
