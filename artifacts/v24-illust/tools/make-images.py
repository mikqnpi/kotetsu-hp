# v24 イラスト差し替え案の画像を作る。素材（kotetsu_sozai）は読むだけ。出力は ../img/ の WebP。
#   python -X utf8 -I artifacts/v24-illust/tools/make-images.py
#   yejji.net と同じ考え方：表示する大きさごとの縮小版を先に作り、srcset で選ばせる。
#   透過の立ち絵は、透明な余白を切ってから縮める（4000×8800 の大半は空白）。
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
SRC = r'C:\Users\mshio\Desktop\kotetsu_sozai'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'img')
# 既定は tools/manifest.json → img/dims.json。f10 の各案は --manifest f10/<id>.assets.json --dims dims-<id>.json <id>- で、自分の絵と自分の dims だけを書く
def _opt(k, d):
    if k not in sys.argv:
        return d
    if sys.argv.index(k) + 1 >= len(sys.argv):
        raise SystemExit(f'{k} の後に値が要る')
    return sys.argv[sys.argv.index(k) + 1]


MANIFEST = os.path.abspath(_opt('--manifest', os.path.join(HERE, 'manifest.json')))
DIMS = _opt('--dims', 'dims.json')


def trim(im):
    if im.mode != 'RGBA':
        return im
    box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(box) if box else im


def crop_frac(im, f):
    # f = [left, top, right, bottom]（0〜1、余白を切ったあとの絵に対する割合）
    w, h = im.size
    return im.crop((round(f[0] * w), round(f[1] * h), round(f[2] * w), round(f[3] * h)))


PAW = [(12, 16.2, 6.2, 5.2), (5.2, 10.6, 2.3, 3.1), (9.6, 6.4, 2.5, 3.3), (14.4, 6.4, 2.5, 3.3), (18.8, 10.6, 2.3, 3.1)]


ONLY = [a for i, a in enumerate(sys.argv[1:]) if a and not a.startswith('--') and not sys.argv[i].startswith('--')]


def wanted(key):
    return not ONLY or any(key.startswith(p) for p in ONLY)


def cursors(spec):
    # カーソル用の小さい PNG（WebP のカーソルは効かない環境がある）。素材を縮めるか、肉球を描く
    for key, s in spec.items():
        if key.startswith('_') or not wanted(key):
            continue
        n = s.get('size', 32)
        if 'src' in s:
            im = Image.open(os.path.join(SRC, s['src'])).convert('RGBA')
            im = trim(im)
            side = max(im.size)
            sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
            sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
            ring = s.get('ring', 0)
            if ring:  # 白ふち：絵を少し小さくして、まわりに白をにじませる（どの地の上でも見える）
                from PIL import ImageFilter
                k = 4
                inner = n - round(ring * 2) - 2
                big = Image.new('RGBA', (n * k, n * k), (0, 0, 0, 0))
                art = sq.resize((inner * k, inner * k), Image.LANCZOS)
                big.paste(art, ((n - inner) * k // 2, (n - inner) * k // 2))
                edge = big.getchannel('A').filter(ImageFilter.MaxFilter(int(ring * k) * 2 + 1))
                white = Image.new('RGBA', big.size, (255, 255, 255, 0))
                white.putalpha(edge)
                out = Image.alpha_composite(white, big).resize((n, n), Image.LANCZOS)
            else:
                out = sq.resize((n, n), Image.LANCZOS)
        else:
            k = 8  # 8 倍で描いてから縮める
            big = Image.new('RGBA', (n * k, n * k), (0, 0, 0, 0))
            d = ImageDraw.Draw(big)
            sc, off = n * k * 1.2 / 32, n * k * 1.6 / 32
            for grow, col in ((1.5, s['edge']), (0, s['fill'])):
                for cx, cy, rx, ry in PAW:
                    d.ellipse([(cx - rx - grow) * sc + off, (cy - ry - grow) * sc + off, (cx + rx + grow) * sc + off, (cy + ry + grow) * sc + off], fill=col)
            out = big.resize((n, n), Image.LANCZOS)
        out.save(os.path.join(OUT, key + '.png'), 'PNG', optimize=True)
        print(key, os.path.getsize(os.path.join(OUT, key + '.png')), 'B', flush=True)


def anims(spec, dims):
    # 動く絵（透過の mov など）→ アニメーション WebP ＋ 最初のコマの静止画（ポスター）。元ファイルは置かない。
    #   ffmpeg（PATH にあるもの。入れ直さない）でコマを間引いて書き出し、全コマの絵の範囲で余白を切ってから、表示する大きさまで縮める。
    #   ページ側は、画面に入っている間だけポスターを動く版に差し替える（reduced-motion では差し替えない）。
    import shutil, subprocess, tempfile, glob
    ff = shutil.which('ffmpeg')
    for key, s in spec.items():
        if key.startswith('_') or not wanted(key):
            continue
        if not ff:  # 動く絵を作れないまま dims.json を書くと、ページ側が古い絵や欠けた絵を出す。黙って飛ばさない
            raise RuntimeError(f'ffmpeg が PATH にない（動く絵 {key} を作れない）')
        tmp = tempfile.mkdtemp(prefix='kanim-')
        try:
            pre = s.get('pre', 480)
            cmd = [ff, '-v', 'error', '-y'] + (['-ss', str(s['ss'])] if 'ss' in s else []) + (['-t', str(s['t'])] if 't' in s else []) + ['-i', os.path.join(SRC, s['src']), '-vf', f"fps={s.get('fps', 10)},scale={pre}:-1:flags=lanczos", '-pix_fmt', 'rgba', os.path.join(tmp, 'f%04d.png')]
            subprocess.run(cmd, check=True)
            frames = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(tmp, 'f*.png')))]
            box = None
            for im in frames:
                b = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
                if b:
                    box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
            w = s['width']
            frames = [im.crop(box) for im in frames]
            h = round(frames[0].height * w / frames[0].width)
            frames = [im.resize((w, h), Image.LANCZOS) for im in frames]
            name, poster = f'{key}-{w}.webp', f'{key}-poster-{w}.webp'
            frames[0].save(os.path.join(OUT, poster), 'WEBP', quality=80, method=6)
            frames[0].save(os.path.join(OUT, name), 'WEBP', save_all=True, append_images=frames[1:], duration=round(1000 / s.get('fps', 10)), loop=0, quality=s.get('q', 60), method=4, minimize_size=True)
            kb = lambda n: round(os.path.getsize(os.path.join(OUT, n)) / 1024, 1)
            dims[key] = {'ratio': round(w / h, 4), 'alpha': True, 'anim': {'file': name, 'kb': kb(name), 'frames': len(frames), 'ms': len(frames) * round(1000 / s.get('fps', 10))}, 'files': [{'w': w, 'h': h, 'file': poster, 'kb': kb(poster)}]}
            print(key, (w, h), len(frames), 'frames', kb(name), 'KB / poster', kb(poster), 'KB', flush=True)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


def main():
    spec = json.load(open(MANIFEST, encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    # 引数にキーの頭（例：f10 の案の id「tray-」）を渡すと、その頭で始まるキーだけを作り直す。ほかのキーは今の dims.json のまま残す
    dims = json.load(open(os.path.join(OUT, DIMS), encoding='utf-8')) if ONLY and DIMS == 'dims.json' and os.path.exists(os.path.join(OUT, DIMS)) else {}
    if DIMS != 'dims.json':  # 案の絵：キーは必ず案の id で始める（ほかの案・共通の絵とぶつからないように）
        if len(ONLY) != 1 or not ONLY[0].endswith('-'):
            raise RuntimeError('--dims を使うときは、キーの頭（<id>-。- で終わる）を 1 つ渡す')
        for sect in ('images', 'anims', 'cursors'):
            for key in spec.get(sect, {}):
                if not key.startswith('_') and not key.startswith(ONLY[0]):
                    raise RuntimeError(f'{key}: キーは {ONLY[0]} で始める')
    total = 0
    boxes = {}
    ref_sizes = {}
    for key, s in spec.get('images', {}).items():
        if key.startswith('_') or not wanted(key):
            continue
        path = os.path.join(SRC, s['src'])
        im = Image.open(path)
        im.load()
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        if 'trim_box' in s:  # 表情差分：元絵の画素で範囲を直接決めて切る（基準の絵より頭が高い差分を、頭まで入れて同じ位置で切るため）
            bx = s['trim_box']
            if not (0 <= bx[0] < bx[2] <= im.size[0] and 0 <= bx[1] < bx[3] <= im.size[1]):  # 箱が絵からはみ出すと、黙って余白が足されて表情の位置がずれる
                raise RuntimeError(f"{key}: trim_box {bx} が絵 {im.size} からはみ出す")
            im = im.crop(tuple(bx))
        elif 'trim_as' in s:  # 表情差分：基準の絵と同じ範囲で切る（差し替えたときに位置がずれないように）
            if s['trim_as'] not in boxes:
                ref = Image.open(os.path.join(SRC, s['trim_as'])).convert('RGBA')
                boxes[s['trim_as']] = ref.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
                ref_sizes[s['trim_as']] = ref.size
            if im.size != ref_sizes[s['trim_as']]:  # 大きさが違う絵を同じ範囲で切ると、差し替えたときに位置がずれる
                raise RuntimeError(f"{key}: trim_as の基準 {s['trim_as']} {ref_sizes[s['trim_as']]} と大きさが違う {im.size}")
            im = im.crop(boxes[s['trim_as']])
        elif s.get('trim', True):  # "trim": false＝余白を切らない（背景・一枚絵のように、元の画面の比のまま使う絵）
            im = trim(im)
        if 'crop' in s:
            im = crop_frac(im, s['crop'])
        alpha = im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 250
        if not alpha:
            im = im.convert('RGB')
        out = []
        for w in s['widths']:
            if w > im.width:
                w = im.width
            if any(o['w'] == w for o in out):
                continue
            h = round(im.height * w / im.width)
            r = im.resize((w, h), Image.LANCZOS)
            if 'blur' in s:  # 奥の絵を少しぼかす（F7b の窓の中の台所）。縮めた後に、出力の幅に比例した半径で掛ける（縮める前に掛けると縮小で消える）
                if alpha:  # 透過の絵にぼかしを掛けると縁に色がにじむ（今は透過のない絵だけに使う）
                    raise RuntimeError(f'{key}: blur は透過のない絵だけ')
                r = r.filter(ImageFilter.GaussianBlur(s['blur'] * w))
            name = f'{key}-{w}.webp'
            r.save(os.path.join(OUT, name), 'WEBP', quality=s.get('q', 78), method=6)
            size = os.path.getsize(os.path.join(OUT, name))
            total += size
            out.append({'w': w, 'h': h, 'file': name, 'kb': round(size / 1024, 1)})
        dims[key] = {'ratio': round(im.width / im.height, 4), 'alpha': alpha, 'files': out}
        print(key, im.size, [f"{o['w']}:{o['kb']}KB" for o in out], flush=True)
    anims(spec.get('anims', {}), dims)
    cursors(spec.get('cursors', {}))
    # 書きかけの dims を build.mjs が読まないよう、別名で書いてから入れ替える
    tmp = os.path.join(OUT, DIMS + '.tmp')
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(dims, f, ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(OUT, DIMS))
    print('total', round(total / 1024), 'KB')


if __name__ == '__main__':
    sys.exit(main())
