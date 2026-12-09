# Cover 1080x1920 for Reels/TikTok/Shorts/FB: a strong frame from the film + title + siapnikah.id
# usage: python cover.py <film.mp4 | clean still .jpg> <seconds> "<Judul baris 1>|<baris 2>" <out.jpg>
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
film, t, title, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
HERE = os.path.dirname(os.path.abspath(__file__))
src = film if film.endswith(('.jpg', '.png')) else '/tmp/_cover.png'
if src == '/tmp/_cover.png': subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', t, '-i', film, '-frames:v', '1', src], check=True)
im = Image.open(src).convert('RGB').resize((1080, 1920))
# darken the top for the title
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(0, 900): d.line([(0, y), (1080, y)], fill=(8, 4, 20, int(215 * (1 - y / 900) ** 1.2)))
for y in range(1500, 1920): d.line([(0, y), (1080, y)], fill=(8, 4, 20, int(200 * ((y - 1500) / 420) ** 1.3)))
im = Image.alpha_composite(im.convert('RGBA'), ov)
F = lambda n, s: ImageFont.truetype(os.path.join(HERE, 'fonts', n), s)
d = ImageDraw.Draw(im)
fk = F('Kanit-BlackItalic.ttf', 118); fs = F('BarlowSemiCondensed-Bold.ttf', 54)
y = 150
for i, line in enumerate(title.split('|')):
    col = (255, 240, 160) if i == 0 else (143, 244, 255)
    w = d.textlength(line, font=fk); x = (1080 - w) / 2
    d.text((x, y), line, font=fk, fill=col, stroke_width=10, stroke_fill=(10, 6, 20))
    y += 140
w = d.textlength('siapnikah.id', font=fs); d.text(((1080 - w) / 2, 1760), 'siapnikah.id', font=fs, fill=(255, 255, 255), stroke_width=6, stroke_fill=(16, 92, 67))
im.convert('RGB').save(out, quality=92); print(out)
