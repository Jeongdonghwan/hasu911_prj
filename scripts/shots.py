"""로컬 미리보기 캡처 → .shots/  (python -m http.server 8911 --directory out 를 먼저 띄운다)
   python -I scripts/shots.py        홈·시 허브·동 허브·키워드 페이지를 1280px·390px 로
390px 은 헤드리스 창 최소 폭 때문에 iframe 으로 감싸 찍는다(web-design references/motion.md)."""
import pathlib, subprocess, urllib.parse
from PIL import Image, ImageChops
CH = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
S = pathlib.Path(__file__).resolve().parent.parent / '.shots'
S.mkdir(exist_ok=True)
PAGES = {'home': '/', 'city': '/area/영주/', 'dong': '/area/영주/풍기읍/', 'kw': '/영주-하수구막힘/'}
H = 16000
def trim(path, w):  # 아래쪽 빈 흰 줄 잘라 내기
    im = Image.open(path).convert('RGB').crop((0, 0, w, H))
    body = im.crop((0, 0, w, H - 200))  # 맨 아래 고정 바(창 바닥에 붙는다)는 빼고 잰다
    box = ImageChops.difference(body, Image.new('RGB', body.size, 'white')).getbbox()
    im.crop((0, 0, w, box[3] if box else H)).save(path)
    return Image.open(path).size
def shot(win, out, url):
    subprocess.run([CH, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-prefers-reduced-motion', '--virtual-time-budget=9000', f'--window-size={win},{H}', f'--screenshot={out}', url], capture_output=True, timeout=180)
for name, path in PAGES.items():
    url = 'http://127.0.0.1:8911' + urllib.parse.quote(path)
    a = S / f'{name}-1280.png'; shot(1280, a, url)
    fr = S / f'_{name}.html'
    fr.write_text(f'<!doctype html><meta charset=utf-8><body style="margin:0"><iframe src="{url}" style="width:390px;height:{H}px;border:0"></iframe>', encoding='utf-8')
    b = S / f'{name}-390.png'; shot(600, b, fr.as_uri()); fr.unlink()
    print(name, trim(a, 1280), trim(b, 390))
