"""Builds the dark theme. Run after changing any CSS:  python3 tools/dark.py
For each page it reads that page's own CSS in cascade order, keeps only the colour rules, turns light colours
dark, and writes dark/<page>.css. That sheet loads last with media="screen", so printing always stays light and
turning it off (parent settings) brings the light look back untouched. Hand-written extras live in EXTRA."""
import re,math,os,hashlib
PROP=re.compile(r'^(--[\w-]+|color|background(-[\w]+)?|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration-color|filter|opacity)$')
SURF=dict(paper='#131614',surface='#1c201e',sunk='#262b28',t1='#e3e6e1',t2='#acb5af',t3='#939d97')
TOK={'--paper':SURF['paper'],'--surface':SURF['surface'],'--surface2':SURF['sunk'],'--sunk':SURF['sunk'],'--t1':SURF['t1'],'--t2':SURF['t2'],'--t3':SURF['t3'],
 '--hair':'rgba(255,255,255,.09)','--hair2':'rgba(255,255,255,.17)','--accent':'#8cc3a1','--accent-ink':'#a3d2b5','--accent-soft':'#22332a',
 '--acorn':'#d9ad7f','--acorn-soft':'#33291f','--margin':'#b87a6f','--bg':SURF['paper'],'--bg-deep':'#0f1210','--card':SURF['surface'],
 '--ink':SURF['t1'],'--soft':SURF['t2'],'--line':'#363c38','--line-dark':'#0c0e0d','--navy':'#dfe3ee','--navy2':'#c3cbe2','--navy-lip':'#0c0e0d',
 '--gold':'#e2a93f','--gold-lip':'#7a5510','--gold-soft':'#3a2f18','--fill':'#3b443f','--fill-ac':'#33724e','--muted':SURF['t3']}
def lin(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def gam(c):c=max(0,min(1,c));return 12.92*c if c<=.0031308 else 1.055*c**(1/2.4)-.055
def oklch(r,g,b):
    r,g,b=[lin(x/255) for x in(r,g,b)]
    l=(.4122214708*r+.5363325363*g+.0514459929*b)**(1/3);m=(.2119034982*r+.6806995451*g+.1073969566*b)**(1/3);s=(.0883024619*r+.2817188376*g+.6299787005*b)**(1/3)
    L=.2104542553*l+.793617785*m-.0040720468*s;A=1.9779984951*l-2.428592205*m+.4505937099*s;B=.0259040371*l+.7827717662*m-.808675766*s
    return L,math.hypot(A,B),math.atan2(B,A)
def rgb(L,C,h):
    while True:
        A,B=C*math.cos(h),C*math.sin(h);l=(L+.3963377774*A+.2158037573*B)**3;m=(L-.1055613458*A-.0638541728*B)**3;s=(L-.0894841775*A-1.291485548*B)**3
        v=(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s)
        if C<.002 or all(-.002<=x<=1.002 for x in v):return tuple(round(255*gam(x)) for x in v)
        C*=.94
HEX=re.compile(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b|rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)\s*(?:[,/]\s*([\d.]+)\s*)?\)')
def one(m,kind,onlight):
    if m.group(1):
        x=m.group(1);x=''.join(c*2 for c in x) if len(x)<5 else x;r,g,b=[int(x[i:i+2],16) for i in(0,2,4)];a=int(x[6:8],16)/255 if len(x)==8 else 1
    else:r,g,b=map(int,m.group(2,3,4));a=float(m.group(5) or 1)
    L,C,h=oklch(r,g,b)
    if kind=='shadow':
        if a<1:return 'rgba(0,0,0,%.2g)'%min(.6,a*2) if L<.6 else 'rgba(%d,%d,%d,%.2g)'%(r,g,b,a*.5)
        if L>.97:return SURF['surface']
        if L>.5:L,C=.24,min(C,.03)
        else:return m.group(0)
    elif kind=='text':
        if onlight or L>.78:return m.group(0)
        L=.80 if C>.05 else (.92-.25*max(0,L-.3)/.4);C=min(C,.115)
    elif kind=='border':
        if a<1:return 'rgba(255,255,255,%.2g)'%min(.3,a*1.1) if L<.6 else m.group(0)
        if L>.8:L,C=.36,min(C,.03)
        elif L<.45:L=.62
        else:return m.group(0)
    else: # background
        if a<1 and a<.35 and L<.5:return 'rgba(255,255,255,%.2g)'%a
        if a<1:return 'rgba(0,0,0,%.2g)'%max(a,.62) if L<.45 else m.group(0)
        if L>.995:return SURF['surface']
        if L>.82 and not(C>.11):L,C=.25+(1-L)*.55,min(C*.9,.045)
        elif L>.74:L=.74
        else:return m.group(0)
    v=rgb(L,C,h);return '#%02x%02x%02x'%v if a==1 else 'rgba(%d,%d,%d,%.2g)'%(*v,a)
GOLD=re.compile(r'--gold\)|--gold,|#ffb72b|#d99b26',re.I)
def decl(p,v,bgs,oak):
    if p in('opacity','filter'):return v
    if 'url(' in v:
        return v
    if p.startswith('--'):
        if p in TOK:return TOK[p] if not v.startswith('var(') else v
        m=HEX.fullmatch(v)
        if m and m.group(1) and len(m.group(1)) in(3,6):
            x=m.group(1);x=''.join(c*2 for c in x) if len(x)==3 else x;L,C,h=oklch(*[int(x[i:i+2],16) for i in(0,2,4)])
            if L>.88:return one(m,'bg',False)          # a pale tint: a background
            d=rgb(min(L,.52),C,h);return one(m,'text',False)+';%s-bg:#%02x%02x%02x'%(p,*d)   # text shade, plus a deeper one for fills under white text
        return HEX.sub(lambda m:one(m,'text',False),v)
    kind='text' if p in('color','fill','stroke','caret-color','accent-color','text-decoration-color') else 'shadow' if 'shadow' in p else 'border' if p.startswith(('border','outline')) else 'bg'
    if kind=='bg':
        v=re.sub(r'var\(--(t1|navy|ink)(?![\w-])[^()]*\)','var(--fill)',v)
        v=re.sub(r'var\(--(accent|green|leaf%s)(?![\w-])[^()]*\)'%('|gold' if oak else ''),'var(--fill-ac)',v)
        v=re.sub(r'#(2e6b47|397653|2f6b47|3c9d4e)\b','var(--fill-ac)',v,flags=re.I)
    if kind=='bg':v=re.sub(r'var\((--[\w-]+)\)',lambda m:'var(%s-bg)'%m.group(1) if m.group(1) in FILLS else m.group(0),v)
    if kind=='border' and p!='outline':v=re.sub(r'var\(--(navy|ink|t1)\)','var(--t3)',v)
    light=kind=='text' and not oak and bool(GOLD.search(bgs)) and p=='color'
    if light:v=re.sub(r'var\(--(navy|ink|t1)\)','#14204a',v)
    return HEX.sub(lambda m:one(m,kind,light),v)
FILLS=set()
def rules(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);i=0;out=[]
    while i<len(css):
        j=css.find('{',i);k=css.find(';',i)
        if j<0:break
        if 0<=k<j and css[i:k].strip().startswith('@'):i=k+1;continue
        sel=css[i:j].strip();d=1;e=j+1
        while d:d+=(css[e]=='{')-(css[e]=='}');e+=1
        out.append((sel,css[j+1:e-1]));i=e
    return out
def split(b):
    out=[];d=0;cur=''
    for c in b:
        d+=(c=='(')-(c==')')
        if c==';' and d==0:out.append(cur);cur=''
        else:cur+=c
    return [x for x in out+[cur] if ':' in x]
def conv(css,oak):
    o=[]
    for sel,b in rules(css):
        if sel.startswith('@media') or sel.startswith('@supports'):
            if 'print' in sel:continue
            x=conv(b,oak)
            if x:o.append(sel+'{'+x+'}')
        elif sel.startswith('@keyframes'):
            continue   # a second @keyframes with the same name would replace the first, motion and all
        elif sel.startswith('@') or re.search(r'\.ws\b|\.confetti|\.kb \.',sel):continue
        else:
            ds=[(x.split(':',1)[0].strip(),x.split(':',1)[1].strip()) for x in split(b)];bgs=' '.join(v for p,v in ds if p.startswith('background'))
            keep=[(p,decl(p,v,bgs,oak and not sel.startswith('.nk'))) for p,v in ds if PROP.match(p) and p not in('background-size','background-position','background-repeat')]
            if any(p not in('opacity','filter') for p,_ in keep):
                keep=[k for k in keep if k[0] not in('opacity','filter')];o.append(sel+'{'+';'.join(p+':'+v for p,v in keep)+'}')
    return '\n'.join(o)
def sheet(f):return open(f).read()
def owl():return re.search(r'const CSS=`(.*?)`;',sheet('owl.js'),re.S).group(1).replace('${FAB}','64')
def styles(f):return re.findall(r'<style[^>]*>(.*?)</style>|<link rel="stylesheet" href="([\w./-]+\.css)\?',sheet(f),re.S)
EXTRA=sheet('dark/extra.css') if os.path.exists('dark/extra.css') else ''
part=dict(re.findall(r'/\* == (\w+) == \*/\n(.*?)(?=/\* == \w+ == \*/|\Z)',EXTRA,re.S))
for name,f,oak in(('index','index.html',1),('math','math.html',1),('car','car.html',0),('train','train.html',0),('blocks','blocks.html',0),('piano','piano/index.html',1),('404','404.html',0)):
    css=''
    for a,b in styles(f):
        if 'dark/' in b:continue
        css+=(a or sheet(b))+'\n'
    if name in('index','math'):css+=owl()
    FILLS.clear();conv_=conv(css,oak);FILLS.update(re.findall(r'(--[\w-]+)-bg:#',conv_))
    root=':root{color-scheme:dark;--fill:%s;--fill-ac:%s}\n'%(TOK['--fill'],TOK['--fill-ac'])
    out='/* made by tools/dark.py: do not edit; hand rules go in dark/extra.css */\n'+root+conv(css,oak)+'\n'+part.get('all','')+part.get(name,'')
    os.makedirs('dark',exist_ok=True);open('dark/%s.css'%name,'w').write(out)
    v=int(hashlib.sha1(out.encode()).hexdigest()[:7],16);s=sheet(f);p='../' if '/' in f else ''
    if name=='404':p='/math-quest/'
    tag='<link rel="stylesheet" href="%sdark/%s.css?v=%d" media="screen" id="dark"><script>try{if(localStorage.getItem(\'oakSchool.theme\')===\'light\'){document.getElementById(\'dark\').media=\'not all\';var t=document.querySelector(\'meta[name=theme-color]\');if(t)t.content=\'#fff6e3\';}}catch(e){}</script>'%(p,name,v)
    s=re.sub(r'<link rel="stylesheet" href="[^"]*dark/[^>]*><script>.*?</script>\n?','',s);s=s.replace('</head>',tag+'\n</head>',1);open(f,'w').write(s);print(name,len(out))
