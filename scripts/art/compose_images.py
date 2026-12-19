"""Builds public/assets/img and bg from renders and the emoji pack.
npm i --no-save @lobehub/fluent-emoji-3d && CHROME=/path/to/chrome node scripts/art/render.mjs /tmp/art && python scripts/art/compose_images.py /tmp/art"""
import json,glob,os,sys
from PIL import Image,ImageDraw,ImageFilter
P=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/';O=P+'public/assets/img/';A=sys.argv[1].rstrip('/')+'/';F=P+'node_modules/@lobehub/fluent-emoji-3d/assets/'
os.makedirs(O,exist_ok=True)
emo=lambda c:Image.open(F+c+'.webp').convert('RGBA')
def put(b,i,cx,cy,s,r=0):
    i=i.resize((s,s),Image.LANCZOS)
    if r:i=i.rotate(r,Image.BICUBIC,expand=True)
    b.alpha_composite(i,(max(0,int(cx-i.width/2)),max(0,int(cy-i.height/2))))
blank=lambda n=384:Image.new('RGBA',(n,n),(0,0,0,0))
save=lambda i,n:i.save(O+n+'.webp',quality=88,method=6)
for f in glob.glob(P+'content/*.json'):
    c=os.path.basename(f)[:-5]
    if 'voice' in c: continue
    for it in json.load(open(f)):
        e=it['image'];id=it['id'];n=c+'-'+id if not id.startswith(('l-','s-')) else id
        if e=='r':
            k={'orange':'c-orange','raspberry':'c-raspberry'}.get(id,id) if c=='colors' else id
            im=Image.open(A+k+'.png').convert('RGBA').resize((360,360),Image.LANCZOS);b=blank();b.alpha_composite(im,(12,12));im=b
        elif e.startswith('c:'):
            im=blank();ap=emo('1f34e')
            if e=='c:many': 
                for x,y in((80,90),(192,80),(304,90),(120,190),(264,190),(192,200),(80,300),(192,310),(304,300)): put(im,ap,x,y,118)
            elif e=='c:few': put(im,ap,130,200,118);put(im,ap,255,200,118)
            else:
                code,k=e[2:].split('*');s=int(370*float(k));put(im,emo(code),192,378-s/2,s)
        else: im=emo(e)
        save(im,n)
        if 'lookalike' in it: save(emo(it['lookalike']),'like-'+id)
cats=dict(colors=['colors-red','colors-yellow','colors-blue'],fruits=['fruits-banana','fruits-watermelon','fruits-strawberry'],vegetables=['vegetables-corn','vegetables-carrot','vegetables-tomato'],animals=['animals-giraffe','animals-bear','animals-fox'],objects=['objects-umbrella','objects-teddy','objects-car'],shapes=['shapes-triangle','shapes-cube','shapes-star'],numbers=['numbers-n2','numbers-n1','numbers-n3'],sounds=['s-guitar','s-drum','s-trumpet'],logic=['x:1f9e9','x:1f4a1','x:1f9f8'])
for c,l in cats.items():
    b=blank(512);im=[emo(x[2:]) if x[:2]=='x:' else Image.open(O+x+'.webp').convert('RGBA') for x in l]
    put(b,im[0],165,165,270,8);put(b,im[1],352,180,280,-6);put(b,im[2],256,345,310);save(b,'menu-'+c)
for n,c in dict(basket='1f9fa',house='1f3e1',forest='1f332',ear='1f442',speaker='1f50a',bubbles='1fae7',star='2b50',party='1f389',puzzle='1f9e9',magnifier='1f50d',hat='1f3a9',toybox='1f9f8',wardrobe='1f455',question='2753').items():
    if os.path.exists(F+c+'.webp'): save(emo(c),'ui-'+n)
    else: print('no',n)
for m in('saidosh','lola','robik'):
    for k in('idle','greet','happy'): save(Image.open(A+f'{m}-{k}.png').convert('RGBA').resize((512,512),Image.LANCZOS),f'{m}-{k}')
os.makedirs(P+'public/assets/bg',exist_ok=True)
for f in glob.glob(A+'bg-*.png'): Image.open(f).convert('RGB').save(P+'public/assets/bg/'+os.path.basename(f)[3:-4]+'.webp',quality=80,method=6)
# app icons
def icon(n,pad,name):
    b=Image.open(A+'bg-menu.png').convert('RGBA').crop((300,0,1500,1200)).resize((n,n),Image.LANCZOS)
    m=Image.open(A+'icon-saidosh.png').convert('RGBA').resize((int(n*pad),)*2,Image.LANCZOS);b.alpha_composite(m,((n-m.width)//2,n-m.height));b.convert('RGB').save(P+'public/'+name)
icon(512,1.0,'icon-512.png');icon(192,1.0,'icon-192.png');icon(512,.8,'icon-maskable.png');icon(180,1.0,'apple-touch-icon.png')
print(len(os.listdir(O)),sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
