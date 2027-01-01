import bpy, bmesh, json, math, sys, os, time
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
D=os.path.dirname(os.path.abspath(__file__))+'/'; mode=sys.argv[1]; W=int(sys.argv[2]); SPP=int(sys.argv[3])
K=json.load(open(D+'keys.json'))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def lin(h):
    f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); n=int(h[1:],16)
    return (f((n>>16)/255),f((n>>8&255)/255),f((n&255)/255),1)
def ring(hx,hy,r,z,seg=8):
    r=min(r,hx,hy); P=[]
    for cx,cy,a0 in((hx-r,hy-r,0),(-hx+r,hy-r,90),(-hx+r,-hy+r,180),(hx-r,-hy+r,270)):
        for i in range(seg+1):
            a=math.radians(a0+90*i/seg); P.append((cx+r*math.cos(a),cy+r*math.sin(a),z))
    return P
def skin(name,rings,mat,cap=True,loc=(0,0,0)):
    bm=bmesh.new(); V=[[bm.verts.new(p) for p in R] for R in rings]; n=len(V[0])
    for a,b in zip(V,V[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    if cap: bm.faces.new(V[-1])
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    o=bpy.data.objects.new(name,me); o.location=loc; sc.collection.objects.link(o); return o
def mat(name,color,rough=.4,metal=0,coat=0,emis=None,es=0,img=None,isz=(.44,.44)):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF'] if 'Principled BSDF' in nt.nodes else [n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]
    b.inputs['Base Color'].default_value=color; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15
    if emis: b.inputs['Emission Color'].default_value=emis; b.inputs['Emission Strength'].default_value=es
    if img:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); tx=nt.nodes.new('ShaderNodeTexImage'); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'
        mp.inputs['Scale'].default_value=(1/isz[0],1/isz[1],1); mp.inputs['Location'].default_value=(.5,.5,0)
        tx.image=bpy.data.images.load(img); tx.extension='CLIP'; tx.interpolation='Cubic'
        nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],tx.inputs[0]); nt.links.new(tx.outputs['Alpha'],mx.inputs[0])
        ci=[s for s in mx.inputs if s.type=='RGBA']; ci[0].default_value=color; nt.links.new(tx.outputs['Color'],ci[1]); nt.links.new([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color'])
    return m
H=.5
def cap_rings(w):  # w = ancho en unidades
    ex=(w-1)/2; R=[]
    R.append(ring(.44+ex,.44,.07,0)); R.append(ring(.462+ex,.462,.085,.012)); R.append(ring(.465+ex,.465,.09,.04))
    for i in range(1,9):
        t=i/8; s=.465-.085*(t**.85); R.append(ring(s+ex,s,.09+.05*t,.04+(H-.1)*t))
    bz=.04+H-.1; 
    for i in range(1,6):
        a=math.radians(90*i/5); s=.38-.05*(1-math.cos(a)); R.append(ring(s+ex,s,.14-.03*(1-math.cos(a)),bz+.05*math.sin(a)))
    top=bz+.05
    for f in(.93,.82,.68,.5,.3,.12):
        dy=.33*f; R.append(ring(max(.33+ex-.33*(1-f),.01),dy,.11*f+.005,top-.045*(1-f*f)))
    return R,top
COLS,ROWS=6,6
pos=[]; 
for i in range(33): pos.append((i%6-2.5,2.5-i//6,1))
pos.append((1.0+.0,2.5-5,3))   # barra: ocupa columnas 3..5
pos[-1]=(1.5,-2.5,3)
keys=[]; TOP=0
Z0=.06
for i,(x,y,w) in enumerate(pos):
    R,TOP=cap_rings(w)
    c=K[i]['color']; c='#23262f' if c=='#1f2128' else c
    m=mat(f'k{i}',lin(c),.36,0,.35,img=D+f'icons/{i}.png',isz=(.52,.52) if w==1 else (1.5,.5))
    keys.append(skin(f'key{i}',R,m,loc=(x,y,Z0)))
# base
pearl=mat('pearl',lin('#e9e4db'),.32,.15,.4); floor=mat('floor',lin('#0b1233'),.5,emis=lin('#ff5a12'),es=float(os.environ.get('GLOW','0')))
A=3.0; m_=.13; rim=.34
case=[]
B=-.62
case.append(ring(A+rim-.06,A+rim-.06,.4,B)); 
for i in range(6):
    a=math.radians(90*i/5); case.append(ring(A+rim-.06+.06*math.sin(a),A+rim-.06+.06*math.sin(a),.42,B+.06*(1-math.cos(a))))
for i in range(6):
    a=math.radians(90*i/5); case.append(ring(A+rim-.09*(1-math.cos(a)),A+rim-.09*(1-math.cos(a)),.42-.05*(1-math.cos(a)),.02-.09+.09*math.sin(a)))
case.append(ring(A+m_-.06+.03,A+m_-.06+.03,.2,.02)); case.append(ring(A+m_-.06,A+m_-.06,.19,-.01)); case.append(ring(A+m_-.06,A+m_-.06,.19,-.2))
co=skin('case',case,pearl,cap=False)
strip=skin('strip',[ring(A+rim+.004,A+rim+.004,.424,-.33),ring(A+rim+.004,A+rim+.004,.424,-.27)],mat('st',lin('#ff5a12'),.4,emis=lin('#ff5a12'),es=1.6),cap=False)
fl=skin('floor',[ring(A+.1,A+.1,.2,-.1)],floor)
gp=skin('ground',[ring(40,40,1,B-.02)],mat('g',(.3,.3,.3,1),1)); gp.is_shadow_catcher=True
# luces
def area(loc,size,e,col,tgt=(0,0,0)):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-6,3,9),5,1150,(1,.97,.92)); area((7,6,5),4,420,(.55,.68,1)); area((2,-9,5),6,420,(1,.9,.82))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0]; bg.inputs[0].default_value=(.35,.42,.7,1); bg.inputs[1].default_value=.35
# cámara
ROT=math.radians(float(os.environ.get('ROT','-25'))); EL=math.radians(float(os.environ.get('EL','52'))); dist=26
cam=bpy.data.cameras.new('c'); cam.lens=85; co_=bpy.data.objects.new('c',cam); sc.collection.objects.link(co_); sc.camera=co_
d=Vector((math.sin(ROT)*math.cos(EL),-math.cos(ROT)*math.cos(EL),math.sin(EL)))*dist; tgt=Vector((0,0,-.1))
co_.location=d+tgt; co_.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
AS=float(os.environ.get('AS','.88'))
sc.render.resolution_x=W; sc.render.resolution_y=int(W*AS); sc.render.resolution_percentage=100
cam.lens=float(os.environ.get('LENS','93')); cam.shift_y=float(os.environ.get('SY','-0.02'))
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=6; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'; r.threads_mode='AUTO'; r.use_persistent_data=True
bpy.context.view_layer.update()
def P(v): q=w2c(sc,co_,Vector(v)); return (q.x,1-q.y)
t=time.time()
if mode=='test':
    r.filepath=D+'test.png'; bpy.ops.render.render(write_still=True)
else:
    for k in keys: k.visible_camera=False
    r.filepath=D+'out/base.png'; bpy.ops.render.render(write_still=True); print('base',time.time()-t)
    for o in(co,strip,fl,gp): o.visible_camera=False
    gp.hide_render=True
    meta=[]
    for i,k in enumerate(keys):
        k.visible_camera=True
        q=[P(k.matrix_world@v.co) for v in k.data.vertices]
        pad=5/W; x0,x1=min(a for a,_ in q)-pad,max(a for a,_ in q)+pad; y0,y1=min(b for _,b in q)-pad/AS,max(b for _,b in q)+pad/AS
        HH=sc.render.resolution_y
        px=[math.floor(x0*W),math.floor(y0*HH),math.ceil(x1*W),math.ceil(y1*HH)]
        r.use_border=True; r.use_crop_to_border=True; r.border_min_x=px[0]/W; r.border_max_x=px[2]/W; r.border_min_y=1-px[3]/HH; r.border_max_y=1-px[1]/HH
        r.filepath=D+f'out/k{i}.png'; bpy.ops.render.render(write_still=True); k.visible_camera=False
        x,y,w_=pos[i]; ex=(w_-1)/2; s=.4
        tp=[P((x+a*(s+ex),y+b*s,Z0+TOP)) for a,b in((-1,1),(1,1),(1,-1),(-1,-1))]; bt=[P((x+a*(.46+ex),y+b*.46,Z0)) for a,b in((1,-1),(-1,-1),(-1,1),(1,1))]
        c0=P((x,y,Z0+TOP)); c1=P((x,y,Z0+TOP-.2)); cb=P((x,y,0))
        meta.append({'box':px,'top':tp,'bot':bt,'press':[c1[0]-c0[0],c1[1]-c0[1]],'c':cb})
    json.dump({'W':W,'H':sc.render.resolution_y,'keys':meta},open(D+'out/meta.json','w'))
print('t',time.time()-t)
