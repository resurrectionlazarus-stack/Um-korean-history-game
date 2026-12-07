"""R41 P5-U — 타이틀 손맛(2026-12-07 오너 지시): 타이틀 곡 · 첫 터치 오디오 깨우기 · 타이틀 메뉴 칸 통일 · 로딩 막대 · 2단계 누름
(r41_p5.py 끝에서 P5-T 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 타이틀 곡: 타이틀에는 곡이 없었다(syncBgm 이 TITLE 에서 want = null). 스테이지 전용 곡(st01 ~ st11)이 생긴 뒤 쓰지 않던
    시대 곡 6번 「광복 행진곡」(era6_march)을 타이틀 곡으로 건다 — 로드 직후 곡을 미리 받고, AudioContext 가 깨어 있으면(running) 바로 튼다.
    합성 BGM 으로 때우지 않는다(받는 중 · 실패 = 무음).
    첫 터치 깨우기: 예전엔 pointerdown 에서만 unlock — 터치의 pointerdown 은 브라우저 「사용자 활성화」가 아니라 아이폰에서 소리가 안 깨어났다.
    pointerup · touchend · click 에서도 unlock(AudioContext.resume).
[2] 타이틀 메뉴: 이어하기 · [캠페인 | 수장고] · [스토리 모드 | 단비의 역사 훈련장] 칸의 높이 · 여백 · 테두리 · 글자 계층을 하나로(r41_css.css P5-U).
    맨 아래 금색 START 버튼이 받는 동안 「불러오는 중 · N%」 를 버튼 글씨로 보이던 것 → 받는 동안은 버튼이 아닌 진행 막대(role=progressbar), 다 받으면 START.
[3] 2단계 누름: 타이틀 · 메뉴 · 창 버튼(플레이 중 · 저격 중 · 패드 빼고) — 누를 때 0.96 + 「틱」, 뗄 때 탄성 곡선(cubic-bezier(.34,1.56,.64,1)) + 「쿵 · 찰칵」.
    소리는 훈련장과 같은 원본(../shinsi-study/audio/sfx_press_in · out.mp3 — 오너 일레븐랩스 원본에서 tools/study/build_study_sfx.py 가 만든다)을
    본편 엔진의 AudioContext 로 튼다(uiPress). 누른 직후의 예전 "ui" 클릭음은 겹치지 않게 0.5초 동안 끈다.
"""

OLD_PLAY = '            const end41 = arg === "ending"; // [R41 P5] 광복 엔딩 · 크레딧 곡\n            if (end41) bgmEra = R41_BGM_END;'
NEW_PLAY = ('            const end41 = arg === "ending"; // [R41 P5] 광복 엔딩 · 크레딧 곡\n'
            '            const ttl41 = arg === "title"; // [R41 P5] P5-U 타이틀 곡\n'
            '            if (end41) bgmEra = R41_BGM_END;\n'
            '            else if (ttl41) bgmEra = R41U_TITLE_BGM;')
OLD_SEC = 'const sec = arg === "boss" ? "b" : m || end41 ? "a" : null;'
NEW_SEC = 'const sec = arg === "boss" ? "b" : m || end41 || ttl41 ? "a" : null;'
OLD_SYN = 'if (!end41) { r41jSyn(String(arg), "bgm-synth"); bgmSeq.play(arg); }'
NEW_SYN = 'if (!end41 && !ttl41) { r41jSyn(String(arg), "bgm-synth"); bgmSeq.play(arg); } // [R41 P5] P5-U 타이틀 곡은 합성으로 때우지 않는다'
OLD_FAIL = '          if (bgmWant !== "ending" && bgmSeq) { r41jSyn(String(bgmWant), "bgm-synth"); bgmSeq.play(bgmWant); }'
NEW_FAIL = '          if (bgmWant !== "ending" && bgmWant !== "title" && bgmSeq) { r41jSyn(String(bgmWant), "bgm-synth"); bgmSeq.play(bgmWant); }'

OLD_SYNC = '        if (g.bgmCur === "__jingle" && want === null) return;\n        const actual = S.bgmStats ? S.bgmStats.track : null;'
NEW_SYNC = ('        if (state2 === "TITLE") { // [R41 P5] P5-U 타이틀 곡 — 로드 직후 미리 받고, 오디오가 깨어 있으면(첫 터치 뒤) 튼다\n'
            '          if (!g._ttl41 && S.bgmPreload) { g._ttl41 = true; S.bgmPreload(R41U_TITLE_BGM); }\n'
            '          if (S.audioState === "running") want = "title";\n'
            '        }\n' + OLD_SYNC)

OLD_UNLOCK = '      window.addEventListener("pointerdown", unlockAudio);\n'
NEW_UNLOCK = (OLD_UNLOCK + '      ["pointerup", "touchend", "click"].forEach((ev) => window.addEventListener(ev, unlockAudio, true)); '
              '// [R41 P5] P5-U 터치의 pointerdown 은 사용자 활성화가 아니다 — 아이폰은 떼는 순간에야 소리를 깨울 수 있다\n')
OLD_UNLOCK2 = '        window.removeEventListener("pointerdown", unlockAudio);\n'
NEW_UNLOCK2 = OLD_UNLOCK2 + '        ["pointerup", "touchend", "click"].forEach((ev) => window.removeEventListener(ev, unlockAudio, true));\n'

OLD_ENG = '      // [R41 P5] P5-T 훈련장 오버레이가 열리면 본편 소리를 통째로 멈춘다\n      suspendAudio() {'
NEW_ENG = ('      // [R41 P5] P5-U 2단계 누름 소리(in = 틱 · out = 쿵 + 찰칵) — 훈련장 audio 의 같은 파일 · 처음 부를 때 받는다\n'
           '      uiPress(kind) {\n'
           '        const P = R41U_PRESS, B = P.buf;\n'
           '        if (!P.raw) { P.raw = {}; ["in", "out"].forEach((k) => { P.raw[k] = fetch(P.dir + "sfx_press_" + k + ".mp3").then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status)); }); } // s29 파일은 타이틀에서 미리(오디오 문맥 없이)\n'
           '        if (kind === "pre") return false;\n'
           '        if (!ensure()) return false;\n'
           '        if (!P.load) {\n'
           '          P.load = 1;\n'
           '          ["in", "out"].forEach((k) => P.raw[k].then((a) => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).then((b) => { B[k] = b; }, () => { P.fail++; }));\n'
           '        }\n'
           '        if (muted || !B[kind] || ac.state !== "running") return false;\n'
           '        const src = ac.createBufferSource(), gn = ac.createGain();\n'
           '        src.buffer = B[kind];\n'
           '        gn.gain.value = P.vol[kind] || 0.5;\n'
           '        src.connect(gn);\n'
           '        gn.connect(master || ac.destination);\n'
           '        src.start();\n'
           '        P.n[kind] = (P.n[kind] || 0) + 1;\n'
           '        return true;\n'
           '      },\n' + OLD_ENG)

OLD_SFX = 'const sfx = (name, o) => r41kMuted(name) ? void 0 : sfxRef.current && sfxRef.current.play(name, o);'
NEW_SFX = 'const sfx = (name, o) => r41kMuted(name) || (name === "ui" && performance.now() - R41U_PRESS.last < 500) ? void 0 : sfxRef.current && sfxRef.current.play(name, o); /* [R41 P5] P5-U 누름 소리 뒤의 클릭음 겹침 끔 */'

OLD_HOOK = '    R41T_HOOK.bump = r40Bump; // [R41 P5] P5-T 훈련장 오버레이를 닫으면 다시 그린다\n'
NEW_HOOK = OLD_HOOK + '    R41U_HOOK.state = () => syncRef.current.gameState; // [R41 P5] P5-U 플레이 중에는 2단계 누름 끔\n'
OLD_HOOK2 = '      R41T_HOOK.sfx = sfxRef.current; // [R41 P5] P5-T\n'
NEW_HOOK2 = OLD_HOOK2 + '      R41U_HOOK.sfx = sfxRef.current; // [R41 P5] P5-U\n'

# 모듈 범위: P5-T 블록 앞에
OLD_MOD = '  // [R41 P5] P5-T 훈련장 · 수장고 = 본편 위 전체 화면 오버레이(iframe)'
NEW_MOD = '''  // ═══════════ [R41 P5] P5-U 타이틀 곡 · 2단계 누름(누를 때 0.96 + 틱 → 뗄 때 탄성 복귀 + 쿵 · 찰칵) ═══════════
  var R41U_TITLE_BGM = 41; // v1.0 타이틀 오프닝 곡(title_main · 오너 2026-12-07) — 전에는 시대 곡 6번 「광복 행진곡」
  var R41U_PRESS = { dir: "../shinsi-study/audio/", buf: {}, load: 0, fail: 0, n: {}, vol: { in: 0.55, out: 0.7 }, last: 0, ev: { down: 0, up: 0, cancel: 0 } };
  try { if (window.fetch) { R41U_PRESS.raw = {}; ["in", "out"].forEach((k) => { R41U_PRESS.raw[k] = fetch(R41U_PRESS.dir + "sfx_press_" + k + ".mp3").then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status)); R41U_PRESS.raw[k].catch(() => {}); }); } } catch (e) {} // s29 첫 탭부터 소리 나게 — 파일(4KB)은 페이지를 열 때 받아 둔다(해석은 첫 터치 때)
  var R41U_HOOK = { sfx: null, state: null };
  (function () {
    let pr = null;
    const live = (t) => {
      if (!t || t.disabled) return false;
      const st = R41U_HOOK.state ? R41U_HOOK.state() : "TITLE";
      if (st === "PLAYING" || st === "SNIPE") return false; // 전투 중 패드 · 단축 버튼은 손대지 않는다
      return !t.closest('[data-testid^="pad"],[data-r41u-off]');
    };
    const play = (k) => { const S = R41U_HOOK.sfx; if (S && S.uiPress && S.uiPress(k)) R41U_PRESS.last = performance.now(); };
    const unpress = () => { if (!pr) return; clearTimeout(pr.tick); pr.el.classList.remove("r41u-press"); pr = null; };
    addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      const t = e.target && e.target.closest ? e.target.closest("button") : null;
      unpress();
      if (!live(t)) return;
      R41U_PRESS.ev.down++;
      t.classList.add("r41u-b", "r41u-press");
      const S = R41U_HOOK.sfx;
      if (S && S.uiPress && !R41U_PRESS.load) S.uiPress("in"); // 처음 한 번: 받기 시작
      const p = (pr = { el: t, x: e.clientX, y: e.clientY });
      if (e.pointerType === "mouse") { p.fired = true; play("in"); }
      else p.tick = setTimeout(() => { if (pr === p) { p.fired = true; play("in"); } }, 40); // 터치는 40ms 기다린다(스크롤하려고 댄 손가락엔 소리 없음)
    }, true);
    addEventListener("pointermove", (e) => { if (pr && Math.abs(e.clientX - pr.x) + Math.abs(e.clientY - pr.y) > 10) { R41U_PRESS.ev.cancel++; unpress(); } }, true);
    addEventListener("pointerup", () => { if (!pr) return; const p = pr; R41U_PRESS.ev.up++; unpress(); setTimeout(() => play("out"), 0); }, true); // 뗀 손으로 오디오가 깨어난 뒤(unlock) 튼다 · 40ms 안에 뗀 짧은 탭은 틱 없이 쿵만(겹침 방지 · s29)
    addEventListener("pointercancel", () => { if (pr) { R41U_PRESS.ev.cancel++; unpress(); } }, true);
  })();
''' + OLD_MOD

# 맨 아래 START: 받는 동안은 진행 막대(버튼 아님)
OLD_START = '''        /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: startGame,
            className: "w-full max-w-xs py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-slate-950 font-black text-base tracking-[0.3em] shadow-lg active:scale-95"
          },
          titleLoad ? (titleLoad.pend ? "곧 시작 · " : "불러오는 중 · ") + titleLoad.p + "%" : "START"
        ),'''
NEW_START = '''        /* [R41 P5] P5-U 받는 동안 = 진행 막대(버튼 아님) · 다 받으면 START */ titleLoad ? React.createElement("div", { className: "r41u-load", role: "progressbar", "aria-label": "불러오는 중", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": titleLoad.p, "data-testid": "title-load", "data-pend": titleLoad.pend ? "1" : "0" },
          React.createElement("i", { style: { width: Math.max(4, Math.min(100, titleLoad.p)) + "%" } }),
          React.createElement("span", null, (titleLoad.pend ? "곧 시작 · " : "불러오는 중 · ") + titleLoad.p + "%")) : /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: startGame,
            "data-testid": "start-btn",
            className: "w-full max-w-xs py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-slate-950 font-black text-base tracking-[0.3em] shadow-lg active:scale-95"
          },
          "START"
        ),'''

OLD_MENU = '"data-testid": "mode-select" },'
NEW_MENU = '"data-testid": "mode-select", "data-r41u": "menu" },'
OLD_MENU2 = '"data-r41s": "menu-top" },'
NEW_MENU2 = '"data-r41s": "menu-top", "data-r41u": "menu" },'

OLD_DEV = '          r41p5t: () => ({'
NEW_DEV = ('          r41p5u: () => ({ press: JSON.parse(JSON.stringify(Object.assign({}, R41U_PRESS, { buf: Object.keys(R41U_PRESS.buf) }))), audio: sfxRef.current ? sfxRef.current.audioState : "none", '
           'bgm: sfxRef.current && sfxRef.current.bgmStats ? sfxRef.current.bgmStats.track || null : null, load: !!document.querySelector(\'[data-testid="title-load"]\'), start: !!document.querySelector(\'[data-testid="start-btn"]\') }), // [R41 P5] P5-U 검증\n'
           + OLD_DEV)

# 위쪽(그림 속) PRESS START 버튼은 아래 START · 진행 막대와 겹친다 — 가로 화면에서 메뉴 뒤에 묻혀 보임 → 뺀다(아래 START 하나만)
OLD_HERO = """/* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: startGame,
            style: r41TitleBtn(),
            className: "rh-blink mt-5 px-8 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm tracking-[0.25em] shadow-lg active:scale-95"
          },
          titleLoad ? (titleLoad.pend ? "곧 시작 " : "불러오는 중 ") + titleLoad.p + "%" : "PRESS START"
        ), /* @__PURE__ */ React.createElement("div", { className: "mt-3 text-[11px] font-black text-slate-200 tabular-nums" }, "HI-SCORE ","""
NEW_HERO = """/* [R41 P5] P5-U 위쪽 PRESS START 뺌(아래 START 하나) */ React.createElement("div", { style: r41TitleBtn(), className: "mt-3 text-[11px] font-black text-slate-200 tabular-nums" }, "HI-SCORE ","""

# s29 · 네온 QA 반영 ─────────────────────────────────────────────
# A2-1 아이폰 'interrupted' 상태도 깨운다 · A3-1 오버레이가 열린 동안은 어떤 경로로도 깨우지 않는다
RUN_OK = 'ac.state !== "running" && ac.state !== "closed" && !R41T_HOLD'
OLD_RES3 = 'if (ac.state === "suspended") ac.resume();'
NEW_RES3 = 'if (' + RUN_OK + ') ac.resume(); /* [R41 P5] s29 */'
OLD_RES1 = 'if (ensure() && ac.state === "suspended") ac.resume();'
NEW_RES1 = 'if (ensure() && ' + RUN_OK + ') ac.resume(); /* [R41 P5] s29 */'
OLD_SUS = '        if (ac && ac.state === "running") ac.suspend();'
NEW_SUS = '        if (ac && ac.state !== "closed") ac.suspend(); // [R41 P5] s29 깨우는 중(resume 대기)이어도 멈춘다 — 첫 터치로 바로 열 때 타이틀 곡 겹침 방지'
OLD_RSM = '        if (ac && ac.state === "suspended") {\n          resumeHits++;'
NEW_RSM = '        if (ac && ac.state !== "running" && ac.state !== "closed") { // [R41 P5] s29 interrupted 포함\n          resumeHits++;'
# A3-2 닫는 중(0.26초)에 다시 누르면 무시되던 것 · 닫은 뒤 첫 터치로 소리 다시 깨우기(postMessage 는 사용자 동작이 아니다)
OLD_GO = '  var r41sGo = (url) => {\n    if (document.getElementById("r41s-study-modal")) return;'
NEW_GO = ('  var r41sGo = (url) => {\n    const old41 = document.getElementById("r41s-study-modal");\n'
          '    if (old41 && !old41.getAttribute("data-closing")) return;\n    if (old41) old41.remove(); // [R41 P5] s29 닫히는 중이면 바로 치우고 새로 연다')
OLD_CLS = '    try { if (R41T_HOOK.sfx) R41T_HOOK.sfx.resumeAudio(); } catch (e) {}\n    try { if (R41T_HOOK.bump) R41T_HOOK.bump(); } catch (e) {} // 부적 수 · 성물 줄 다시 그리기'
NEW_CLS = ('    try { if (R41T_HOOK.sfx) R41T_HOOK.sfx.resumeAudio(); } catch (e) {}\n'
           '    { const w41 = () => { ["pointerup", "touchend"].forEach((n) => removeEventListener(n, w41, true)); try { if (R41T_HOOK.sfx) R41T_HOOK.sfx.resumeAudio(); } catch (e) {} }; // [R41 P5] s29 아이폰: 닫은 뒤 첫 터치에서 확실히 깨운다\n'
           '      ["pointerup", "touchend"].forEach((n) => addEventListener(n, w41, true)); }\n'
           '    try { if (R41T_HOOK.bump) R41T_HOOK.bump(); } catch (e) {} // 부적 수 · 성물 줄 다시 그리기')


# s30(네온 2차): 타이틀로 나갈 때 출격 배너 · 발동 카드 정리 / 가로→세로 회전 때 오버레이 위치 다시 맞춤 / 보스러시 안내 「한능검」 글자 뺌
OLD_GT = '    const goTitle = () => {\n      commitHiScore(gameRef.current.stats.score);'
NEW_GT = ('    const goTitle = () => {\n      ["r41s-banner", "r41s-fx"].forEach((id) => { const e = document.getElementById(id); if (e) e.remove(); }); /* [R41 P5] s30 출격 배너 · 발동 카드가 타이틀에 남지 않게 */\n'
          '      commitHiScore(gameRef.current.stats.score);')
OLD_ROT = '  window.addEventListener("message", (e) => {\n    const f = document.getElementById("r41s-study-frame");'
NEW_ROT = ('  window.addEventListener("resize", () => { const m = document.getElementById("r41s-study-modal"); if (m && document.documentElement.classList.contains("r41t-hide")) m.style.top = (window.scrollY || 0) + "px"; }); // [R41 P5] s30 회전해도 오버레이가 화면 위에 붙게\n'
           + OLD_ROT)
OLD_HNG = '"한능검 핵심 사건 쌍 " + R40_PAIRS.length'
NEW_HNG = '"핵심 사건 쌍 " + R40_PAIRS.length'


# 새 아이콘(2026-12-07 · icon-master.png) — 아이폰 홈 화면이 옛 그림을 붙들지 않게 주소에 ?v=v1(파비콘은 check40 P8 이 원래 주소를 본다 · 파일만 바뀜)
OLD_ICO = '<link rel="icon" href="favicon.ico" sizes="any">\n<link rel="manifest" href="../manifest.webmanifest">\n<link rel="apple-touch-icon" href="../apple-touch-icon.png">\n'
NEW_ICO = '<link rel="icon" href="favicon.ico" sizes="any">\n<link rel="manifest" href="../manifest.webmanifest?v=v1">\n<link rel="apple-touch-icon" href="../apple-touch-icon.png?v=v1">\n'


# v1.0 타이틀 오프닝 곡: 오너가 준 영상(gemini_generated_video_15D190DE.mp4)의 소리 → title_main.mp3(192kbps · 44.1kHz 로 디코드 · 180.07초)
#   g = 브라우저 디코더로 잰 -11.78 LUFS 를 -16 LUFS 에 맞춘 배율(다른 풀트랙과 같은 방식 · 같은 자리에서 st01 = -12.76 → 0.689 재확인)
OLD_TBGM = '  var R41_BGM_END = 40; // 광복 엔딩 · 크레딧 전용'
NEW_TBGM = OLD_TBGM + '\n  R35_BGM[41] = { f: "title_main", t: "타이틀", full: true, g: 0.615, len: 180.07 }; // [R41 P5] v1.0 타이틀 오프닝 곡'


# v1.1(2026-12-07 · 앱 실기기 오너 피드백 · 시안 B): 「스토리 모드」를 눌러도 시작이 안 됐다 — P5-R 뒤로 모드는 늘 정사라 그 칸은 고르기만 하는 빈 버튼이었다.
#   → 그 칸을 빼고, 맨 아래 START 를 「스토리 모드 / 아케이드 액션」 큰 금색 버튼으로(data-testid start-btn · startGame 그대로 · 받는 중엔 진행 막대).
#   순서 · 훈련장 칸 넓히기는 r41_css.css v1.1: 이어하기 → 스토리 모드 → [캠페인 | 수장고] → [단비의 역사 훈련장] → 고지.
OLD_STORY = 'Object.values(R39_MODES).map((M) => M.key === "musou" ? React.createElement("button", { key: "study",'
NEW_STORY = 'Object.values(R39_MODES).filter((M) => M.key === "musou") /* [R41 P5] v1.1 스토리 모드 칸 뺌(큰 버튼으로) */ .map((M) => M.key === "musou" ? React.createElement("button", { key: "study",'
OLD_STXT = '            "data-testid": "start-btn",' + chr(10) + '            className: "w-full max-w-xs py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-slate-950 font-black text-base tracking-[0.3em] shadow-lg active:scale-95"' + chr(10) + '          },' + chr(10) + '          "START"' + chr(10)
NEW_STXT = OLD_STXT.replace('          "START"' + chr(10), '          /* [R41 P5] v1.1 START → 스토리 모드 */ React.createElement("div", { "data-r41v": "story-t" }, "스토리 모드"), React.createElement("div", { "data-r41v": "story-s" }, "아케이드 액션")' + chr(10))


# v1.1: 게임이 끝난 화면에서 「타이틀로」가 안 보였다(앱 실기기 오너 피드백).
#   GAME OVER = 카운트다운 10초 동안은 [부활 시험 도전] · [처음부터] 뿐(타이틀로는 카운트가 끝나야 나옴) → [처음부터 | 타이틀로] 한 줄.
#   광복 결과(VICTORY) = [처음부터 다시] 뿐 → [처음부터 다시 | 타이틀로] 한 줄(가로 2열 배치의 줄 수는 그대로 · r41_css.css 에서 높이만 맞춤).
OLD_GOV = r'''/* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => {
            sfx("ui");
            engineReset();
          },
          disabled: goLocked,
          className: `w-full mt-2 py-2.5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-black text-xs rounded-xl active:scale-95 ${goLocked ? "opacity-40" : ""}`
        },
        "처음부터"
      )) : '''
NEW_GOV = r'''/* [R41 P5] v1.1 처음부터 | 타이틀로 */ React.createElement("div", { className: "w-full mt-2 grid grid-cols-2 gap-2", "data-r41v": "go-row" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => {
            sfx("ui");
            engineReset();
          },
          disabled: goLocked,
          className: `w-full py-2.5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-black text-xs rounded-xl active:scale-95 ${goLocked ? "opacity-40" : ""}`
        },
        "처음부터"
      ), React.createElement("button", { onClick: () => { sfx("ui"); goTitle(); }, disabled: goLocked, "data-r41v": "go-title", className: `w-full py-2.5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-black text-xs rounded-xl active:scale-95 ${goLocked ? "opacity-40" : ""}` }, "타이틀로"))) : '''
OLD_VIC = r'''/* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => {
            sfx("ui");
            engineReset();
          },
          className: "w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-slate-950 font-black text-xs rounded-xl shadow-lg hover:brightness-110 flex items-center justify-center gap-2",
          "data-r41k-again": "1"
        },
        /* @__PURE__ */ React.createElement(RotateCcw, { className: "w-4 h-4" }),
        /* @__PURE__ */ React.createElement("span", null, "처음부터 다시")
      ))))'''
NEW_VIC = r'''/* [R41 P5] v1.1 처음부터 다시 | 타이틀로 */ React.createElement("div", { className: "w-full grid grid-cols-2 gap-2", "data-r41v": "vic-row" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => {
            sfx("ui");
            engineReset();
          },
          className: "w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-slate-950 font-black text-xs rounded-xl shadow-lg hover:brightness-110 flex items-center justify-center gap-2",
          "data-r41k-again": "1"
        },
        /* @__PURE__ */ React.createElement(RotateCcw, { className: "w-4 h-4" }),
        /* @__PURE__ */ React.createElement("span", null, "처음부터 다시")
      ), React.createElement("button", { onClick: () => { sfx("ui"); goTitle(); }, "data-r41v": "vic-title", className: "w-full py-3.5 bg-slate-900 border border-amber-400/50 text-amber-200 font-black text-xs rounded-xl active:scale-95" }, "타이틀로")))))'''


# 이 두 구간의 원본은 한글을 유니코드 이스케이프(역슬래시 + uXXXX)로 적어 두었다 → 위 문자열의 그 글자만 같은 꼴로 바꿔 맞춘다
_U = lambda t: "".join(c if ord(c) < 128 else chr(92) + "u%04X" % ord(c) for c in t)
OLD_GOV, NEW_GOV = [x.replace('"처음부터"\n', '"' + _U("처음부터") + '"\n') for x in (OLD_GOV, NEW_GOV)]
OLD_VIC, NEW_VIC = [x.replace('"처음부터 다시")', '"' + _U("처음부터 다시") + '")') for x in (OLD_VIC, NEW_VIC)]


def apply_u(B):
    B.rep(OLD_GOV, NEW_GOV)
    B.rep(OLD_VIC, NEW_VIC)
    for o, n in ((OLD_PLAY, NEW_PLAY), (OLD_SEC, NEW_SEC), (OLD_SYN, NEW_SYN), (OLD_FAIL, NEW_FAIL), (OLD_SYNC, NEW_SYNC), (OLD_UNLOCK, NEW_UNLOCK), (OLD_UNLOCK2, NEW_UNLOCK2),
                 (OLD_ENG, NEW_ENG), (OLD_SFX, NEW_SFX), (OLD_HOOK, NEW_HOOK), (OLD_HOOK2, NEW_HOOK2), (OLD_MOD, NEW_MOD), (OLD_START, NEW_START), (OLD_MENU, NEW_MENU), (OLD_MENU2, NEW_MENU2),
                 (OLD_DEV, NEW_DEV), (OLD_HERO, NEW_HERO), (OLD_RES1, NEW_RES1), (OLD_SUS, NEW_SUS), (OLD_RSM, NEW_RSM), (OLD_GO, NEW_GO), (OLD_CLS, NEW_CLS), (OLD_GT, NEW_GT), (OLD_ROT, NEW_ROT), (OLD_HNG, NEW_HNG), (OLD_ICO, NEW_ICO), (OLD_TBGM, NEW_TBGM)):
        B.rep(o, n)
    B.rep(OLD_RES3, NEW_RES3, 3)
    B.rep(OLD_STORY, NEW_STORY)  # v1.1 시안 B
    B.rep(OLD_STXT, NEW_STXT)
