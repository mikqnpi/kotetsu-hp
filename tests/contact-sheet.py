from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / 'artifacts'
font_path = 'C:/Windows/Fonts/YuGothM.ttc'
font = ImageFont.truetype(font_path, 23)
small = ImageFont.truetype(font_path, 18)
large = ImageFont.truetype(font_path, 42)
canvas = Image.new('RGB', (1640, 1940), '#fffaf3')
draw = ImageDraw.Draw(canvas)
draw.text((38, 20), 'KOTETSU / 5 DESIGN DIRECTIONS', font=large, fill='#7d4056')
draw.text((40, 81), 'こてつ ホームページ ｜ 方向性比較・仮素材使用', font=small, fill='#73555c')
designs = [
 ('ribbon','01 リボンのアトリエ','かわいさ × 上品さ。全活動をバランスよく。'),
 ('editorial','02 余白と、こてつ。','雑誌のような文字組み。世界観・人物紹介に。'),
 ('streaming','03 こてつ放送局','動画が主役。配信・歌への入口をすぐに。'),
 ('scrapbook','04 すきの切り抜き','写真とメモのコラージュ。親しみやすく。'),
 ('moonlight','05 月あかりの部屋','静かな夜と淡いピンク。歌・ボイスに。'),
]
for i, (slug,title,desc) in enumerate(designs):
 x=40+(i%2)*810
 y=140+(i//2)*590
 im=Image.open(out / f'{slug}-desktop.png').convert('RGB')
 im=im.resize((750,521), Image.Resampling.LANCZOS)
 canvas.paste(im,(x,y))
 draw.rectangle((x,y,x+750,y+521),outline='#e3d1cd',width=1)
 draw.text((x,y+528),title,font=font,fill='#7d4056')
 draw.text((x,y+560),desc,font=small,fill='#73555c')
x,y=850,1320
draw.text((x,y+50),'かわいい。でも、見やすい。',font=large,fill='#a34769')
for j,line in enumerate(['全案共通：','配信 / 歌 / ボイス / プロフィール / お仕事 / 動画','PC・スマートフォン対応','動画プレイヤー・お問い合わせはデモ','', 'おすすめの出発点：01の世界観＋03の動画導線','気に入った部分を組み合わせて本制作へ。']):
 draw.text((x,y+145+j*42),line,font=small,fill='#73555c')
canvas.save(out / 'design-comparison.jpg',quality=92)
print(out / 'design-comparison.jpg')
