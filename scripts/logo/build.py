"""メルーソフトのロゴ（芽つきのループ）を SVG で書き出す。

  python3 scripts/logo/build.py      … public/logo/*.svg と public/favicon.svg を作る
  node scripts/logo/png.mjs          … そのあと PNG（apple-touch-icon・SNS のアイコン）を作る

元の絵は gaku が ChatGPT で作った案（2026-12-16、右下の「芽つきループ」）。それを幾何学で描き直したもの。
- 輪：中心線は極座標 r = R(1 + A·cos4θ)（上下左右が張り出し、斜めがくびれる）を幅 W で太らせた帯
- 青の輪の上に、紺の帯を上の少し左から時計回りに右下まで重ねる。紺の始まりは内側から、終わりは外側から細くなる
- 右の水色の点は「自動で動き続けるもの（AI）」、内側の芽は「小さく生まれて、ひとりでに育つ」
- 文字つき（logo*.svg）の「MeruSoft」は Outfit（OFL）の字形を線に直したもの。fonttools・brotli が要る（pip install fonttools brotli）
"""
import math
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'logo')
R, A, W = 31.0, 0.16, 16.0
NAVY, BLUE, SKY = '#0a2149', '#1560d4', '#6ec3f2'
# 紺の背景（フッター等）で使う白抜き版の色
REVERSE = {'navy': '#ffffff', 'blue': '#4d94ff', 'sky': SKY, 'stem': '#ffffff'}


def pt(th):
    r = R * (1 + A * math.cos(4 * th))
    return r * math.cos(th), r * math.sin(th)


def normal(t):
    """角度 t（ラジアン）での中心線上の点と、内向きの単位法線"""
    x, y = pt(t)
    e = 1e-5
    x2, y2 = pt(t + e)
    x1, y1 = pt(t - e)
    tx, ty = x2 - x1, y2 - y1
    n = math.hypot(tx, ty)
    nx, ny = -ty / n, tx / n
    if nx * x + ny * y > 0:
        nx, ny = -nx, -ny
    return x, y, nx, ny


def ease(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def band(th0, th1, edges, steps=80, closed=False):
    """角度 th0→th1（度。y が下向きなので時計回り）で中心線を辿り、edges(a) が返す（内側の縁, 外側の縁）で帯を作る。
    closed=True なら一周の輪（内側と外側の2本の閉じた線）"""
    left, right = [], []
    for i in range(steps + (0 if closed else 1)):
        a = th0 + (th1 - th0) * i / steps
        x, y, nx, ny = normal(math.radians(a))
        inner, outer = edges(a)
        left.append((50 + x + nx * inner, 50 + y + ny * inner))
        right.append((50 + x + nx * outer, 50 + y + ny * outer))
    if closed:
        return smooth(left, True) + smooth(right[::-1], True)
    return smooth(left) + ' L' + smooth(right[::-1])[1:] + 'Z'


def smooth(pts, closed=False):
    """点列を Catmull-Rom で滑らかな3次ベジェにする（少ない点でも拡大して角が出ない）"""
    n = len(pts)
    f = lambda v: f'{v:.2f}'
    get = (lambda i: pts[i % n]) if closed else (lambda i: pts[max(0, min(n - 1, i))])
    d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    for i in range(n if closed else n - 1):
        p0, p1, p2, p3 = get(i - 1), get(i), get(i + 1), get(i + 2)
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}'
    return d + ('Z' if closed else '')


def mark(colors=None):
    c = {'navy': NAVY, 'blue': BLUE, 'sky': SKY, 'stem': NAVY}
    if colors:
        c.update(colors)
    blue = band(0, 360, lambda a: (W / 2, -W / 2), steps=64, closed=True)
    n0, n1, t_in, t_out = 232, 426, 40, 48
    navy = band(n0, n1, lambda a: (-W / 2 + W * ease((a - n0) / t_in), -W / 2 + W * (1 - ease((n1 - a) / t_out))))
    return (
        f'<path d="{blue}" fill="{c["blue"]}" fill-rule="evenodd"/>'
        f'<path d="{navy}" fill="{c["navy"]}"/>'
        f'<path d="M50 77 V66" stroke="{c["stem"]}" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
        f'<path d="M49.4 65.2 C41.5 66.2 36.8 60.6 37.2 54.6 C44.6 54.4 49.6 58.6 49.4 65.2Z" fill="{c["blue"]}"/>'
        f'<path d="M50.6 65.2 C51.4 57.6 57.2 53.4 64.6 54.2 C64.6 61.0 58.6 66.0 50.6 65.2Z" fill="{c["sky"]}"/>'
        f'<circle cx="87.6" cy="44.6" r="6.4" fill="{c["sky"]}"/>'
    )


def svg(inner, vb='0 0 100 100', title='MeruSoft'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}"><title>{title}</title>{inner}</svg>\n'


def wordmark(color, x0, cap_mid, cap_h):
    """「MeruSoft」を Outfit 600 の字形で線にする。cap_mid＝大文字の高さの中央の y、cap_h＝大文字の高さ"""
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    font = TTFont(os.path.join(ROOT, 'node_modules/@fontsource/outfit/files/outfit-latin-600-normal.woff2'))
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    upm = font['head'].unitsPerEm
    cap = getattr(font['OS/2'], 'sCapHeight', 0) or 700
    k = cap_h / cap
    base = cap_mid + cap_h / 2
    x = x0
    pen = SVGPathPen(gs)
    track = 0.01 * upm  # 字間を少しだけ空ける
    for ch in 'MeruSoft':
        g = cmap[ord(ch)]
        tp = TransformPen(pen, (k, 0, 0, -k, x, base))
        gs[g].draw(tp)
        x += (gs[g].width + track) * k
    return f'<path d="{pen.getCommands()}" fill="{color}"/>', x


def main():
    os.makedirs(OUT, exist_ok=True)
    files = {
        'mark.svg': svg(mark()),
        'mark-white.svg': svg(mark(REVERSE)),
    }
    for name, colors, text in (('logo.svg', None, NAVY), ('logo-white.svg', REVERSE, '#ffffff')):
        word, end = wordmark(text, 116, 50, 34)
        files[name] = svg(mark(colors) + word, vb=f'0 0 {end + 6:.0f} 100')
    for name, body in files.items():
        with open(os.path.join(OUT, name), 'w') as f:
            f.write(body)
        print(f'public/logo/{name}')
    with open(os.path.join(ROOT, 'public', 'favicon.svg'), 'w') as f:
        f.write(files['mark.svg'])
    print('public/favicon.svg')


if __name__ == '__main__':
    main()
