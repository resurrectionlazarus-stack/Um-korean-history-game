"""R41 P5-V — 터치 방향 패드 · 패드 뒤 주인공(2026-12-07 iOS 빌드 7 실기 제보: 「김유신 마지막 소정방전에서 오른쪽 끝에 갇혀 못 나온다」)
(r41_p5.py 끝에서 P5-U 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 밀어 바꾸는 방향 패드: ◀ ▶ ▲ ▼ 는 누른 칸에 포인터 캡처가 묶여서, ▶ 를 누른 채 손가락을 떼지 않고 ◀ 로 밀면
    keys.right 가 그대로 남아 계속 오른쪽으로 달렸다(◀ 는 pointerdown 을 받지 못한다). 한 화면짜리 보스 아레나(Z4)에서는 곧바로
    오른쪽 벽에 붙어 「갇힘」이 된다 — 손가락을 떼고 ◀ 를 다시 눌러야만 빠져나왔다. 헤드리스 실터치(CDP Input.dispatchTouchEvent)로 재현.
    → 누름 줄(캡처 · 키 · _dirT)은 글자 그대로 두고(check39 정적 검사 · 끝에 r41vPadDown 만), 캡처된 칸의 pointermove 에서 손가락 밑의 방향 칸(data-r41dir)을 찾아 방향을 옮긴다.
      방향 칸이 아닌 곳(가운데 방향 표시 · ⇄ · 점프 · 패드 밖)으로 밀면 마지막 방향을 그대로 쥔다. 떼면(up · cancel · 캡처 잃음) 놓는다.
[2] 패드 뒤 주인공: 가로 폰(932×430)에서 아레나 오른쪽 끝(x = WORLD − 75)의 주인공이 공격 · 돌진 · 막기 버튼에 통째로 가려졌다.
    주인공 몸(발 · 가슴 · 머리 세 점)이 화면 위 패드(방향 · 공격 · 아이템 줄) 안에 들어가면 그 패드만 옅게(data-r41under · r41_css.css).
    6틱마다 사각형만 비교 — 세로 레이아웃(패드가 화면 아래)에서는 겹치지 않으니 아무 일도 없다.
[3] 이어하기 원화 관문(같은 날 제보: 「이어하기로 STAGE 4 에 가면 미술팀 그림이 1초쯤 벗겨진다 — 차라리 로딩바를」):
    P5-D 원화 관문(수묵 가림막 + 진행 막대)은 시대 묶음 · 스테이지 묶음만 기다렸다. 스테이지 낱장(오프닝 컷씬 원화 · 상자 · 유적 · 컷인 · 보스 배너)은
    관문이 열린 뒤 첫 틱(r41P5Tick)에야 요청돼서, 오프닝 컷씬이 원화 대신 검은 화면 / 코드 그림으로 시작했다.
    → (가) 관문이 닫힐 때 그 스테이지 낱장을 바로 요청하고, 낱장이 다 올 때까지 가림막(진행 막대)을 유지한다(관문 최대 20초 그대로)
      (나) 이어하기 · 출격 버튼을 누르는 순간 시대 · 스테이지 묶음과 함께 낱장도 요청 · 타이틀에서는 1스테이지 낱장을 미리 받는다(새 판의 가림막이 깜빡이지 않게)
      (다) 컷씬은 이미 받아 둔 낱장(R41_IMG)을 그대로 쓴다(같은 그림을 새 Image 로 다시 받는 동안의 검은 화면 0)
[4] 타이틀 곡 메모리: v1.0 타이틀 곡(41)을 판 내내 디코딩해 들고 있던 것 → 스테이지 곡이 시작되면 놓는다(run_all qa_p4 가 잡은 동시 3곡)
"""

OLD_TOUCH = '  var R41J_TOUCH = { on: false, why: "" };\n'
NEW_TOUCH = OLD_TOUCH + r'''  // [R41 P5] P5-V 밀어 바꾸는 방향 패드 — ▶ 를 누른 채 ◀ 로 밀어도 방향이 바뀐다(예전: 처음 누른 칸에 묶여 오른쪽 벽에 「갇힘」)
  var R41V_PAD = { by: {}, stat: { down: 0, slide: 0, up: 0 } };
  var r41vDirAt = (x, y) => {
    const el = typeof document !== "undefined" && document.elementFromPoint ? document.elementFromPoint(x, y) : null;
    const d = el && el.closest ? el.closest("[data-r41dir]") : null;
    return d ? d.getAttribute("data-r41dir") : null;
  };
  var r41vPadSet = (gr, face, pid, dir) => {
    const g = gr.current, K = g.keys, cur = R41V_PAD.by[pid] || null;
    if (cur === dir) return;
    if (cur) K[cur] = false;
    if (!dir) { delete R41V_PAD.by[pid]; return; }
    R41V_PAD.by[pid] = dir;
    K[dir] = true;
    if (dir === "left" || dir === "right") { K._dirT = g.tick; face(dir === "left" ? -1 : 1); }
  };
  var r41vPadDown = (e, dir) => { R41V_PAD.stat.down++; if (e.pointerId != null) R41V_PAD.by[e.pointerId] = dir; }; // 누름 자체는 원래 줄(캡처 · 키 · _dirT · 방향)이 한다
  var r41vPad = (dir, gr, face) => { // 밀기(move) · 떼기(up · cancel · 캡처 잃음)
    const off = (e) => { if (e.pointerId != null && R41V_PAD.by[e.pointerId]) { R41V_PAD.stat.up++; r41vPadSet(gr, face, e.pointerId, null); } gr.current.keys[dir] = false; };
    return {
      "data-r41dir": dir,
      onPointerMove: (e) => {
        const cur = R41V_PAD.by[e.pointerId];
        if (!cur) return;
        const d = r41vDirAt(e.clientX, e.clientY);
        if (d && d !== cur) { R41V_PAD.stat.slide++; r41vPadSet(gr, face, e.pointerId, d); }
      },
      onPointerUp: off,
      onPointerCancel: off,
      onLostPointerCapture: off,
      onTouchCancel: () => { for (const k in R41V_PAD.by) r41vPadSet(gr, face, k, null); R41V_PAD.by = {}; gr.current.keys[dir] = false; }
    };
  };
  // [R41 P5] P5-V 주인공이 화면 위 터치 패드 뒤로 들어가면 그 패드를 옅게(가로 폰 · 아레나 오른쪽 끝 = 공격 · 돌진 · 막기 버튼 밑)
  var R41V_FADE = { t: 0, n: 0, ids: ["pad-dir", "pad-action", "pad-items"] };
  var r41vPadFade = (g, cv) => {
    const F = R41V_FADE, p = g.player;
    if (++F.t % 6 || !cv || !p || typeof document === "undefined") return;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const k = Math.max(r.width / VIEW_W, r.height / VIEW_H), ox = r.left + (r.width - VIEW_W * k) / 2, oy = r.top + (r.height - VIEW_H * k) / 2; // object-cover
    const sx = ox + (p.x - g.cameraX) * k, fy = oy + (p.z - p.y) * k;
    const pts = [fy - 10 * k, fy - 60 * k, fy - 110 * k];
    for (let i = 0; i < F.ids.length; i++) {
      const el = document.querySelector('[data-testid="' + F.ids[i] + '"]');
      if (!el) continue;
      const b = el.getBoundingClientRect();
      const under = b.width > 0 && sx > b.left - 6 && sx < b.right + 6 && pts.some((y) => y > b.top - 6 && y < b.bottom + 6);
      if (under !== (el.getAttribute("data-r41under") === "1")) {
        if (under) { el.setAttribute("data-r41under", "1"); F.n++; } else el.removeAttribute("data-r41under");
      }
    }
  };
'''

_IND = "            "
def _old_dir(d, extra_down=""):
    return (_IND + "onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); " + extra_down + "},\n"
            + _IND + "onPointerUp: () => gameRef.current.keys.%s = false,\n" % d
            + _IND + "onPointerCancel: () => gameRef.current.keys.%s = false,\n" % d
            + _IND + "onTouchCancel: () => gameRef.current.keys.%s = false,\n" % d)

OLD_UP = _old_dir("up", "gameRef.current.keys.up = true; ")
OLD_DOWN = _old_dir("down", "gameRef.current.keys.down = true; ")
OLD_LEFT = _old_dir("left", "gameRef.current.keys._dirT = gameRef.current.tick; gameRef.current.keys.left = true; setPlayerFacing(-1); ")
OLD_RIGHT = _old_dir("right", "gameRef.current.keys._dirT = gameRef.current.tick; gameRef.current.keys.right = true; setPlayerFacing(1); ")
# 누름 줄(onPointerDown · 캡처 · 키 · _dirT)은 글자 그대로 두고(check39 정적 검사) 끝에 r41vPadDown 만 붙인다 · 떼기 세 줄 → r41vPad(밀기 · 떼기)
def NEW_DIR(d, old):
    down = old.split("\n")[0]
    assert down.endswith(" },")
    return (down[:-2] + 'r41vPadDown(e, "%s"); },\n' % d
            + _IND + '...r41vPad("%s", gameRef, setPlayerFacing), // [R41 P5] P5-V 밀어 바꾸는 방향 패드\n' % d)

OLD_TICK = "        r38LockWatch(g, p); // [R38-2A]"
NEW_TICK = "        r41vPadFade(g, canvasRef.current); // [R41 P5] P5-V 패드 뒤 주인공 → 그 패드를 옅게\n" + OLD_TICK

OLD_DEV = '          r41jTouch: (on) => { R41J_TOUCH.on = !!on; R41J_TOUCH.why = "dev"; return R41J_TOUCH.on; },\n'
NEW_DEV = OLD_DEV + '          r41v: () => ({ pad: { by: Object.assign({}, R41V_PAD.by), stat: Object.assign({}, R41V_PAD.stat) }, fade: { n: R41V_FADE.n, on: R41V_FADE.ids.filter((id) => { const e = document.querySelector(\'[data-testid="\' + id + \'"]\'); return !!(e && e.getAttribute("data-r41under") === "1"); }) } }), // [R41 P5] P5-V 검증\n'


# [3] 원화 관문이 스테이지 낱장까지 기다린다
OLD_BUSY = '    if (stageArtAny(stage, dpr)) return false;\n'
NEW_BUSY = ('    if (r41vSinglesBusy(stage)) return true; // [R41 P5] P5-V 낱장(오프닝 컷씬 원화 · 상자 · 유적 · 컷인 · 보스 배너)도 다 온 뒤에 연다\n'
            + OLD_BUSY)
OLD_GATEVAR = '  var r41EraOf = (st) => (R39_STAGES[st] || {}).era || 0;\n'
NEW_GATEVAR = OLD_GATEVAR + r'''  // [R41 P5] P5-V 스테이지 낱장 관문: 관문이 닫힐 때 그 스테이지 낱장을 요청하고(한 번), 받는 중인 낱장이 있으면 가림막을 유지한다
  var R41V_WARM = { stage: 0, n: 0, wait: 0, title: false };
  var r41vSinglesBusy = (stage) => {
    if (!state.manifest) return false;
    if (R41V_WARM.stage !== stage) { R41V_WARM.stage = stage; R41V_WARM.n++; r41WarmStage(stage); }
    for (const k in R41_IMG) if (R41_IMG[k].st === "loading") { R41V_WARM.wait++; return true; }
    return false;
  };
'''
# 타이틀에서 1스테이지 낱장을 미리(새 판의 관문이 낱장 때문에 깜빡이지 않게)
OLD_TITLE = '  function titleGate() {\n    const L = eraLoadInfo(1);\n'
NEW_TITLE = ('  function titleGate() {\n'
             '    if (typeof R41V_WARM !== "undefined" && !R41V_WARM.title && state.manifest) { R41V_WARM.title = true; r41WarmStage(1); } // [R41 P5] P5-V 1스테이지 낱장 미리 받기\n'
             '    const L = eraLoadInfo(1);\n')
# 이어하기 · 출격: 누르는 순간 낱장도
OLD_START = 'if (st6) { loadStageArt(st6, r40Dpr()); loadEraAssets(r41EraOf(st6), r40Dpr()); } }'
NEW_START = 'if (st6) { loadStageArt(st6, r40Dpr()); loadEraAssets(r41EraOf(st6), r40Dpr()); r41WarmStage(st6); /* [R41 P5] P5-V 낱장도 */ } }'
# 컷씬: 이미 받아 둔 낱장을 그대로 쓴다
OLD_CART = '    const r40CineArt = (path) => {\n'
NEW_CART = OLD_CART + '      { const w41 = R41_IMG[path]; if (w41 && w41.img) return w41.img; } // [R41 P5] P5-V 미리 받은 낱장(R41_IMG)을 그대로 — 새로 받는 동안의 검은 화면 0\n'
# [4] 타이틀 곡(v1.0 · 41 title_main · 3분 풀트랙 = 디코딩 약 60MB)은 P5-U 가 미리 받으며 pin41 로 묶어 판 내내 놓지 않았다
#     → 마지막 보스에서 디코딩 곡 3개(31 · 40 · 41 — qa_p4 「동시 2곡 상한(모바일 메모리)」 실패). 스테이지 곡이 시작되면 타이틀 곡 묶음을 푼다
#     (타이틀로 돌아오면 syncBgm 이 다시 받아 튼다 — 받는 동안은 무음, 합성으로 때우지 않는다)
OLD_PIN = '        if (pin41 === era) pin41 = 0;\n        prune(era);\n'
NEW_PIN = ('        if (pin41 === era || pin41 === R41U_TITLE_BGM) pin41 = 0; // [R41 P5] P5-V 타이틀 곡 묶음은 판이 시작되면 푼다(디코딩 곡 동시 2개 상한)\n'
           '        prune(era);\n')
OLD_DEV2 = '          r41v: () => ({ pad: '
NEW_DEV2 = '          r41v: () => ({ warm: Object.assign({}, R41V_WARM), img: r41ImgState(), pad: '


def apply_v(B):
    B.rep(OLD_TOUCH, NEW_TOUCH)
    for d, o in (("up", OLD_UP), ("left", OLD_LEFT), ("right", OLD_RIGHT), ("down", OLD_DOWN)):
        B.rep(o, NEW_DIR(d, o))
    B.rep(OLD_TICK, NEW_TICK)
    B.rep(OLD_DEV, NEW_DEV)
    for o, n in ((OLD_GATEVAR, NEW_GATEVAR), (OLD_BUSY, NEW_BUSY), (OLD_TITLE, NEW_TITLE), (OLD_START, NEW_START), (OLD_CART, NEW_CART), (OLD_DEV2, NEW_DEV2), (OLD_PIN, NEW_PIN)):
        B.rep(o, n)
