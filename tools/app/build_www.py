#!/usr/bin/env python3
"""신시 iOS 앱(Capacitor) 웹 묶음 — 저장소의 게임 파일을 app-ios/www/ 로 모아 '인터넷 없이' 돌아가게 만든다.

앱스토어 심사 4.2(웹사이트 감싸기 금지) 대비: 웹 주소를 띄우지 않고, 게임 전체를 앱 안에 넣는다.
  · 루트(index.html · manifest · 아이콘) + shinsi-R41/ + shinsi-study/ 를 복사(설명서 · 점검 페이지 · 썸네일은 뺀다)
  · 본편의 React(CDN) 두 파일을 받아 www/vendor/ 에 넣고 주소를 바꾼다
  · 훈련장의 글꼴(Pretendard · Noto Serif KR — CDN CSS)을 CSS 와 woff2 까지 받아 www/vendor/fonts/ 에 넣고 주소를 바꾼다
  · 앱 안에서만 필요한 보정(폴더 주소 → index.html · 미디어 fetch 상태 0)을 복사본에 넣는다
  · 저장소 원본은 건드리지 않는다(복사본만 고친다) · GitHub Pages 판은 지금 그대로

사용(Codemagic 맥 · 이 PC 둘 다):  python3 tools/app/build_www.py            → app-ios/www/
                                   python3 tools/app/build_www.py --offline  → 내려받기 없이 복사만(빠른 점검)
끝에 www 안의 'http(s)://' 남은 참조를 세어 보고, 런타임 참조(script src · link href · fetch)가 남아 있으면 실패(종료 코드 1).
"""
import os
import re
import shutil
import sys
import hashlib
import urllib.request
import urllib.parse

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(REPO, "app-ios", "www")
OFFLINE = "--offline" in sys.argv
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"  # 구글 글꼴이 woff2 를 주게

ROOT_FILES = ["index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "favicon.ico"]
SKIP = {  # 앱에는 필요 없는 것(설명서 · 소리 점검 페이지 · 썸네일)
    "shinsi-R41": {"README-배포.txt", "sound-check.html", "thumb.jpg"},
    "shinsi-study": {"README.md"},
}
REACT = [
    ("https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js", "react.production.min.js"),
    ("https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js", "react-dom.production.min.js"),
]
FONT_CSS = [
    ("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css", "pretendard"),
    ("https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600&display=swap", "noto-serif-kr"),
]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        if r.status != 200:
            raise RuntimeError("%s → HTTP %s" % (url, r.status))
        return r.read()


def put(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)


def copy_tree():
    os.makedirs(OUT, exist_ok=True)
    for x in os.listdir(OUT):  # 폴더는 두고 안만 비운다(Windows 는 방금 쓴 폴더 자체를 지우지 못할 때가 있다)
        p = os.path.join(OUT, x)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    for f in ROOT_FILES:
        shutil.copy2(os.path.join(REPO, f), os.path.join(OUT, f))
    n = 0
    for d, skip in SKIP.items():
        src = os.path.join(REPO, d)
        for base, dirs, files in os.walk(src):
            dirs[:] = [x for x in dirs if not x.startswith(".")]
            rel = os.path.relpath(base, src)
            for f in files:
                if rel == "." and f in skip:
                    continue
                dst = os.path.join(OUT, d, rel, f)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(os.path.join(base, f), dst)
                n += 1
    return n


def edit(path, pairs):
    with open(path, encoding="utf-8") as f:
        s = f.read()
    for old, new in pairs:
        if s.count(old) != 1:
            raise RuntimeError("%s: '%s' 가 %d번 나온다(1번이어야)" % (path, old[:80], s.count(old)))
        s = s.replace(old, new)
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(s)


def vendor_react():
    pairs = []
    for url, name in REACT:
        data = get(url)
        if len(data) < 5000:
            raise RuntimeError("React 파일이 너무 작다: %s %d" % (url, len(data)))
        put(os.path.join(OUT, "vendor", name), data)
        pairs.append(('<script src="%s"></script>' % url, '<script src="../vendor/%s"></script>' % name))
    edit(os.path.join(OUT, "shinsi-R41", "index.html"), pairs)
    return len(REACT)


def vendor_fonts():
    pairs, nfiles = [], 0
    for url, name in FONT_CSS:
        css = get(url).decode("utf-8")
        seen = {}

        def swap(m):
            nonlocal nfiles
            raw = m.group(1).strip("'\"")
            full = urllib.parse.urljoin(url, raw)
            if full not in seen:
                ext = os.path.splitext(urllib.parse.urlparse(full).path)[1] or ".woff2"
                fn = hashlib.sha1(full.encode()).hexdigest()[:16] + ext
                put(os.path.join(OUT, "vendor", "fonts", name, fn), get(full))
                seen[full] = fn
                nfiles += 1
            return "url(%s)" % seen[full]

        css = re.sub(r"url\(([^)]+)\)", swap, css)
        put(os.path.join(OUT, "vendor", "fonts", name, "font.css"), css.encode("utf-8"))
        pairs.append(('<link rel="stylesheet" href="%s">' % url, '<link rel="stylesheet" href="../vendor/fonts/%s/font.css">' % name))
    # 미리 연결(preconnect)은 앱에서 쓸모가 없다
    for line in ('<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>\n', '<link rel="preconnect" href="https://fonts.googleapis.com">\n', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'):
        pairs.append((line, ""))
    edit(os.path.join(OUT, "shinsi-study", "index.html"), pairs)
    return nfiles


def app_links():
    """앱(capacitor://localhost)은 폴더 주소(…/shinsi-R41/)를 index.html 로 풀지 않고 루트 index.html 을 다시 내준다
    → 루트의 「신시 플레이 ▶」 새로고침이 끝없이 반복된다(빌드 3 실기기). 앱 묶음 안에서만 index.html 을 붙인다(웹판은 그대로)."""
    edit(os.path.join(OUT, "index.html"), [
        ('content="0; url=shinsi-R41/"', 'content="0; url=shinsi-R41/index.html"'),
        ('<a href="shinsi-R41/">', '<a href="shinsi-R41/index.html">'),
    ])
    edit(os.path.join(OUT, "shinsi-R41", "index.html"), [('var R41P_STUDY_URL = "../shinsi-study/";', 'var R41P_STUDY_URL = "../shinsi-study/index.html";')])
    edit(os.path.join(OUT, "shinsi-study", "js", "ui.js"), [("var GAME_URL = '../shinsi-R41/';", "var GAME_URL = '../shinsi-R41/index.html';")])
    return 4


def app_shim():
    """앱 전용 fetch 보정(tools/app/app_fetch.js)을 www/vendor/ 에 넣고 본편 · 훈련장 맨 앞 스크립트로 건다.
    Capacitor iOS 가 mp3 · wav 를 상태 0 으로 내줘 r.ok 가 false → 음악 · 효과음이 전부 실패하던 것(빌드 4 실기기)."""
    with open(os.path.join(REPO, "tools", "app", "app_fetch.js"), "rb") as f:
        put(os.path.join(OUT, "vendor", "app-fetch.js"), f.read())
    tag = '<meta charset="utf-8">'
    for d in ("shinsi-R41", "shinsi-study"):
        edit(os.path.join(OUT, d, "index.html"), [(tag, tag + chr(10) + '<script src="../vendor/app-fetch.js"></script>')])
    # 앱스토어판에는 개발자 기능을 두지 않는다 — 심사 2.2(테스트용 기능) 대비. 웹판은 그대로.
    #  · 개발자 버튼(일시정지 창 DEV · 상단 DEV)을 숨긴다
    #  · 외장 키보드의 ` 키(개발자 모드 켜기)를 맨 앞(window 캡처)에서 막는다
    #  · 일시정지 조작표: 아이폰(터치)에서는 키 이름이 터치 용어로 바뀌어 「공격 / 점프 = 공격 / 점프」처럼 같은 말이 된다
    #    → 쓸모 있는 5 · 6행(갈래 기술 · 기술 해금)만 남긴다(네온 검수 C3)
    app_css = ('[data-testid="pause-dev"],[data-r41j-dev]{display:none!important}'
               '[data-r41j-pause] table tbody tr:not(:nth-child(5)):not(:nth-child(6)){display:none!important}')
    app_js = 'window.addEventListener("keydown",function(e){if(e.key==="`"){e.stopImmediatePropagation();e.preventDefault();}},true);'
    edit(os.path.join(OUT, "shinsi-R41", "index.html"), [('<script src="../vendor/app-fetch.js"></script>', '<script src="../vendor/app-fetch.js"></script>' + chr(10) + '<style>' + app_css + '</style>' + chr(10) + '<script>' + app_js + '</script>')])
    return 2


def leftovers():
    """www 안의 인터넷 주소. 런타임 참조(src= · href= · fetch( · url( 바로 뒤)만 문제로 본다(주석 · svg 네임스페이스는 괜찮다)."""
    bad = []
    pat = re.compile(r"""(?:src=|href=|fetch\(|url\()\s*["']?(https?://[^"')\s]+)""")
    for base, _, files in os.walk(OUT):
        for f in files:
            if not f.endswith((".html", ".js", ".css", ".webmanifest")):
                continue
            p = os.path.join(base, f)
            if os.sep + "vendor" + os.sep in p:
                continue
            with open(p, encoding="utf-8", errors="replace") as fh:
                for i, line in enumerate(fh, 1):
                    for m in pat.finditer(line):
                        if "w3.org" in m.group(1):
                            continue
                        bad.append("%s:%d %s" % (os.path.relpath(p, OUT), i, m.group(1)))
    return bad


def size_mb():
    t = 0
    for base, _, files in os.walk(OUT):
        for f in files:
            t += os.path.getsize(os.path.join(base, f))
    return t / 1048576


if __name__ == "__main__":
    n = copy_tree()
    print("복사 %d개 + 루트 %d개 → %s" % (n, len(ROOT_FILES), OUT))
    if OFFLINE:
        print("--offline: 내려받기를 건너뛰었다(이 묶음은 앱에 넣지 말 것)")
    else:
        print("React %d개 · 글꼴 파일 %d개 → www/vendor/" % (vendor_react(), vendor_fonts()))
    print("앱 안 폴더 주소 → index.html %d곳" % app_links())
    print("앱 전용 fetch 보정 %d쪽" % app_shim())
    bad = leftovers()
    print("www 크기 %.1fMB · 남은 인터넷 참조 %d건" % (size_mb(), len(bad)))
    for b in bad[:20]:
        print("  ", b)
    sys.exit(1 if bad and not OFFLINE else 0)
