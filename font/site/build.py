"""Rebuild the small Chinese fonts after the texts have changed.
    pip install fonttools brotli && python font/site/build.py
core = every character the site uses now, more = the other common characters. Writes font/site/*.woff2 and fonts.css; then raise ?v= of fonts.css in the pages."""
import glob, os, time
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.varLib import instancer
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')).rstrip('/')+'/'
txt=''.join(open(f,encoding='utf-8').read() for f in glob.glob(R+'*.html')+glob.glob(R+'*.js')+glob.glob(R+'*.css'))
used={ord(c) for c in txt if ord(c)>=0x2000 and not 0xd800<=ord(c)<=0xdfff}|set(range(0x20,0x7f))|set(range(0xa0,0x180))
gb=set()
for a in range(0xb0,0xd8):
    for b in range(0xa1,0xff):
        try: gb.add(ord(bytes((a,b)).decode('gb2312')))
        except Exception: pass
big=set()
for a in range(0xa4,0xc7):
    for b in list(range(0x40,0x7f))+list(range(0xa1,0xff)):
        try: big.add(ord(bytes((a,b)).decode('big5')))
        except Exception: pass
def ranges(s):
    s=sorted(s); o=[]; a=b=s[0]
    for c in s[1:]+[None]:
        if c is not None and c==b+1: b=c; continue
        o.append(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}'); a=b=c
    return ','.join(o)
css=[]
for fam,src,out,common in (('Noto Sans SC','font/Noto_Sans_SC/NotoSansSC-VariableFont_wght.ttf','sc',gb),('Noto Sans HK','font/Noto_Sans_HK/NotoSansHK-VariableFont_wght.ttf','hk',big)):
    full=set(TTFont(R+src).getBestCmap()); cjk={c for a,b in ((0x2e80,0x9fff),(0xf900,0xfaff),(0xff00,0xffef),(0x20000,0x2fa1f)) for c in range(a,b+1)}-(used-full) # never fetch the big file for a character it does not have
    css.append(f"@font-face {{ font-family: '{fam}'; src: url('{src}') format('truetype'); font-weight: 100 900; font-display: swap; unicode-range: {ranges(cjk)}; }}")
    for part,chars in (('more',common-used),('core',used)):
        t=time.time(); f=TTFont(R+src); have=set(f.getBestCmap()); keep=chars&have
        o=Options(); o.flavor='woff2'; o.layout_features=['kern','liga','lnum','tnum','palt','locl','ccmp','mark']; o.hinting=False; o.desubroutinize=True; o.name_IDs=['*']; o.notdef_outline=True
        s=Subsetter(o); s.populate(unicodes=keep); s.subset(f); f=instancer.instantiateVariableFont(f,{'wght':(400,400,800)}); f.flavor='woff2'; p=f'font/site/noto-{out}-{part}.woff2'; f.save(R+p); print(p,len(keep),'glyphs',os.path.getsize(R+p)//1024,'KB',f'{time.time()-t:.0f}s',flush=True)
        css.append(f"@font-face {{ font-family: '{fam}'; src: url('{p}') format('woff2'); font-weight: 100 900; font-display: swap; unicode-range: {ranges(keep)}; }}")
open(R+'fonts.css','w',encoding='utf-8').write("/* Fonts. The full files stay as a fallback for rare Chinese characters; the browser only downloads a file when the page needs a character from its range,\n   and a later rule wins where ranges overlap. core: every character on this site. more: other common characters (typed by visitors).\n   Made with fonttools from the files in font/. When new text brings new characters, they still show (from \"more\" or the full font). */\n"+'\n'.join(css)+"\n@font-face { font-family: 'Raleway'; src: url('font/Raleway/Raleway-VariableFont_wght.ttf') format('truetype'); font-weight: 100 900; font-display: swap; }\n")
