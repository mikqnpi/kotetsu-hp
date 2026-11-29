# 撮った絵を縮めて 1 枚に並べる。python -X utf8 -I artifacts/v24-illust/tools/f5-sheet.py <cmd> ...
#   full  <tag> <幅>            … renders/<tag>-full-<幅>.png を、縦長の列に折って renders/<tag>-full-<幅>.jpg に（1 枚で見渡せる大きさ）
#   row   <out.jpg> <高さ> a.jpg b.jpg …  … 横に並べる（高さをそろえる）
#   blur  <in> <out.jpg>        … ぼかして縮める（最初に目に入るものが 1 つかを見る）
import sys, os
from PIL import Image, ImageFilter, ImageDraw

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'renders')

def full(tag, w):
    im = Image.open(os.path.join(R, f'{tag}-full-{w}.png')).convert('RGB')
    W, H = im.size
    cw = 480 if W > 700 else 260  # 1 列の幅
    s = cw / W
    im = im.resize((cw, round(H * s)), Image.LANCZOS)
    colh = 1500
    n = -(-im.height // colh)
    out = Image.new('RGB', (n * cw + (n - 1) * 12, colh), (60, 60, 60))
    for i in range(n):
        out.paste(im.crop((0, i * colh, cw, min(im.height, (i + 1) * colh))), (i * (cw + 12), 0))
    out.save(os.path.join(R, f'{tag}-full-{w}.jpg'), quality=82)
    print('WROTE', f'{tag}-full-{w}.jpg', out.size, 'page', (W, H))

def row(out, h, files, labels=None):
    ims = []
    for f in files:
        im = Image.open(f).convert('RGB')
        ims.append(im.resize((round(im.width * h / im.height), h), Image.LANCZOS))
    gap = 12
    out_im = Image.new('RGB', (sum(i.width for i in ims) + gap * (len(ims) - 1), h), (60, 60, 60))
    x = 0
    for im in ims:
        out_im.paste(im, (x, 0)); x += im.width + gap
    out_im.save(out, quality=84)
    print('WROTE', out, out_im.size)

def blur(src, out):
    im = Image.open(src).convert('RGB')
    im = im.resize((im.width // 6, im.height // 6), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
    im.save(out, quality=85)
    print('WROTE', out, im.size)

cmd = sys.argv[1]
if cmd == 'full': full(sys.argv[2], sys.argv[3])
elif cmd == 'row': row(sys.argv[2], int(sys.argv[3]), sys.argv[4:])
elif cmd == 'blur': blur(sys.argv[2], sys.argv[3])
else: raise SystemExit('unknown ' + cmd)
