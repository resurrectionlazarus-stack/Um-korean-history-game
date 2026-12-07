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
           '        if (!ensure()) return false;\n'
           '        const P = R41U_PRESS, B = P.buf;\n'
           '        if (!P.load) {\n'
           '          P.load = 1;\n'
           '          ["in", "out"].forEach((k) => fetch(P.dir + "sfx_press_" + k + ".mp3").then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status))\n'
           '            .then((a) => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).then((b) => { B[k] = b; }, () => { P.fail++; }));\n'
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
  var R41U_TITLE_BGM = 6; // 시대 곡 6번 「광복 행진곡」(스테이지 전용 곡이 생긴 뒤 비어 있던 곡)
  var R41U_PRESS = { dir: "../shinsi-study/audio/", buf: {}, load: 0, fail: 0, n: {}, vol: { in: 0.55, out: 0.7 }, last: 0, ev: { down: 0, up: 0, cancel: 0 } };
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
    addEventListener("pointerup", () => { if (!pr) return; const p = pr; R41U_PRESS.ev.up++; unpress(); setTimeout(() => { if (!p.fired) play("in"); play("out"); }, 0); }, true); // 뗀 손으로 오디오가 깨어난 뒤(unlock) 튼다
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


def apply_u(B):
    for o, n in ((OLD_PLAY, NEW_PLAY), (OLD_SEC, NEW_SEC), (OLD_SYN, NEW_SYN), (OLD_FAIL, NEW_FAIL), (OLD_SYNC, NEW_SYNC), (OLD_UNLOCK, NEW_UNLOCK), (OLD_UNLOCK2, NEW_UNLOCK2),
                 (OLD_ENG, NEW_ENG), (OLD_SFX, NEW_SFX), (OLD_HOOK, NEW_HOOK), (OLD_HOOK2, NEW_HOOK2), (OLD_MOD, NEW_MOD), (OLD_START, NEW_START), (OLD_MENU, NEW_MENU), (OLD_MENU2, NEW_MENU2),
                 (OLD_DEV, NEW_DEV), (OLD_HERO, NEW_HERO)):
        B.rep(o, n)
