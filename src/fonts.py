"""Subsets the web fonts. Run after changing Chinese headings:  python src/fonts.py <folder with the source fonts>
Needs fonttools and brotli. Sources (all SIL Open Font License, github.com/google/fonts):
Grenze.ttf, AlegreyaSans-Regular.ttf, AlegreyaSans-Bold.ttf, NotoSerifSC.ttf (variable)"""
import glob, os, re, sys, html
from fontTools import subset; from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
SRC = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + '/assets/fonts/'; os.makedirs(OUT, exist_ok=True)
LATIN = ''.join(map(chr, [*range(32, 127), *range(160, 256)])) + '–—‘’“”…×•€'
def save(font, chars, name, feats=('kern', 'liga', 'lnum', 'onum', 'pnum', 'tnum', 'mark', 'mkmk', 'ccmp', 'locl')):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = list(feats); o.hinting = False; o.notdef_outline = True; s = subset.Subsetter(o); s.populate(text=chars); s.subset(font); subset.save_font(font, OUT + name, o); print(name, os.path.getsize(OUT + name) // 1024, 'KB')
if __name__ == '__main__':
    g = TTFont(SRC + '/Grenze.ttf'); instancer.instantiateVariableFont(g, {'wght': (400, 900)}, inplace=True); save(g, LATIN, 'grenze.woff2')
    for w, n in (('Regular', 400), ('Bold', 700)): save(TTFont(f'{SRC}/AlegreyaSans-{w}.ttf'), LATIN, f'alegreya-sans-{n}.woff2')
    t = ''
    for f in glob.glob(ROOT + '/zh/**/index.html', recursive=True) + [ROOT + '/404.html']:
        h = open(f, encoding='utf-8').read(); t += ''.join(re.findall(r'<(?:h1|h2|h3|b|dt)[^>]*>(.*?)</(?:h1|h2|h3|b|dt)>', h, re.S)) + ''.join(re.findall(r'<nav class="strip".*?</nav>', h, re.S)) + ''.join(re.findall(r'class="entry-title">(.*?)</span>', h))
    zh = ''.join(sorted({c for c in html.unescape(re.sub(r'<[^>]+>', '', t)) if ord(c) > 0x2e7f})); print(len(zh), 'Chinese glyphs')
    n = TTFont(SRC + '/NotoSerifSC.ttf'); instancer.instantiateVariableFont(n, {'wght': 900}, inplace=True); save(n, zh + '，。：；！？、（）《》', 'song-900.woff2', ('kern', 'ccmp', 'locl'))
