"""R41 P5-T — 훈련장 · 수장고 = 본편 위 전체 화면 오버레이(iframe) · PWA 매니페스트 · 표준 문서 선언(2026-12-06 오너 지시 · 전수 검사 결과)
(r41_p5.py 끝에서 P5-S 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] r41sGo(url): 예전엔 #r41s-cover 로 덮고 location.href 로 페이지를 떠났다 → iOS 인앱 브라우저가 새 창으로 튕기거나, 뒤로 오면 덮개가 남아 먹통.
    이제 #r41s-study-modal(position fixed · 안전 영역 패딩) 안에 #r41s-study-frame(iframe)으로 연다. 열린 동안 본편 오디오(AudioContext)를 멈추고
    탭 복귀 · 일시정지 해제의 resumeAudio 도 막는다(R41T_HOLD). 훈련장이 { type: 'SHINSI_STUDY_CLOSE' } 를 보내면(그 iframe 에서 온 것만)
    0.26초 페이드로 닫고 → shinsi.save.v1 다시 읽기(끼운 성물) → App 다시 그리기(r40Bump — 부적 수 r41pTalisman 은 그릴 때 읽는다) → 오디오 재개.
    iframe 을 못 만들면 예전 덮개 + 이동(폴백). pageshow · visibilitychange 때 남은 #r41s-cover 는 지운다.
[2] 문서 맨 위 <!DOCTYPE html><html lang="ko"><head> · 루트 manifest.webmanifest · apple-touch-icon 연결
"""

OLD_GO = '''  // 훈련장 · 수장고로 넘어갈 때 한지색으로 덮고 간다(흰 화면 깜빡임 대신 장면 전환)
  var r41sGo = (url) => {
    try {
      const c = r41sEl("div");
      c.id = "r41s-cover";
      document.body.appendChild(c);
      requestAnimationFrame(() => c.classList.add("on"));
    } catch (e) {}
    setTimeout(() => { window.location.href = url; }, 260);
  };'''
NEW_GO = '''  // [R41 P5] P5-T 훈련장 · 수장고 = 본편 위 전체 화면 오버레이(iframe) — 페이지를 떠나지 않는다(iOS 인앱 브라우저 이탈 · 덮개 먹통 방지)
  var R41T_HOOK = { bump: null, sfx: null }; // App 이 그릴 때마다 채운다
  var R41T_HOLD = false; // 오버레이가 열린 동안 본편 오디오 재개 금지
  var R41T_STAT = { open: 0, close: 0, fallback: 0, swept: 0, reload: 0, idle: 0 };
  var r41tSweep = () => { document.querySelectorAll("#r41s-cover").forEach((c) => { c.remove(); R41T_STAT.swept++; }); };
  window.addEventListener("pageshow", r41tSweep);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) r41tSweep(); });
  var r41tFallback = (url) => { // 예전 방식(덮고 이동) — iframe 을 못 만들 때만
    R41T_STAT.fallback++;
    try { const c = r41sEl("div"); c.id = "r41s-cover"; document.body.appendChild(c); requestAnimationFrame(() => c.classList.add("on")); } catch (e) {}
    setTimeout(() => { window.location.href = url; }, 260);
  };
  var r41tClose = () => {
    const m = document.getElementById("r41s-study-modal");
    if (!m || m.getAttribute("data-closing")) return;
    m.setAttribute("data-closing", "1");
    R41T_STAT.close++;
    try { R40_SV = r40Load(); R40_SV_REV++; R41T_STAT.reload++; } catch (e) {} // 수장고에서 바꾼 끼운 성물
    R41T_HOLD = false;
    document.documentElement.classList.remove("r41t-hide"); // 본편 화면 다시 보이기(페이드 아래에서) · 래퍼는 다시 fixed
    m.style.top = "";
    try { if (R41T_HOOK.sfx) R41T_HOOK.sfx.resumeAudio(); } catch (e) {}
    try { if (R41T_HOOK.bump) R41T_HOOK.bump(); } catch (e) {} // 부적 수 · 성물 줄 다시 그리기
    m.classList.remove("on");
    setTimeout(() => { m.remove(); document.documentElement.classList.remove("r41t-lock"); }, 260);
  };
  window.addEventListener("message", (e) => {
    const f = document.getElementById("r41s-study-frame");
    if (!f || e.source !== f.contentWindow || !e.data || e.data.type !== "SHINSI_STUDY_CLOSE") return;
    r41tClose();
  });
  var r41sGo = (url) => {
    if (document.getElementById("r41s-study-modal")) return;
    try {
      const m = r41sEl("div");
      m.id = "r41s-study-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-label", "단비의 역사 훈련장");
      const f = r41sEl("iframe");
      f.id = "r41s-study-frame";
      f.title = "단비의 역사 훈련장";
      f.setAttribute("allow", "autoplay");
      f.src = url;
      m.appendChild(f);
      document.body.appendChild(m);
      document.documentElement.classList.add("r41t-lock");
      setTimeout(() => { // 덮인 뒤: 본편 화면을 그리지 않고(아이폰 버벅임) · 래퍼를 fixed → absolute 로(아이폰은 fixed 상자 안 iframe 을 제때 다시 그리지 않는다)
        if (!R41T_HOLD) return;
        m.style.top = (window.scrollY || 0) + "px";
        document.documentElement.classList.add("r41t-hide");
      }, 280);
      R41T_STAT.open++;
      R41T_HOLD = true;
      try { if (R41T_HOOK.sfx) R41T_HOOK.sfx.suspendAudio(); } catch (e) {}
      requestAnimationFrame(() => m.classList.add("on"));
    } catch (e) { r41tFallback(url); }
  };'''

OLD_RESUME = '''      resumeAudio() {
        resumeCalls++;
        if (ac && ac.state === "suspended") {'''
NEW_RESUME = '''      // [R41 P5] P5-T 훈련장 오버레이가 열리면 본편 소리를 통째로 멈춘다
      suspendAudio() {
        if (ac && ac.state === "running") ac.suspend();
      },
      resumeAudio() {
        resumeCalls++;
        if (R41T_HOLD) return; // [R41 P5] P5-T 오버레이가 열린 동안은 깨우지 않는다
        if (ac && ac.state === "suspended") {'''

OLD_BUMP = '    const r40Bump = () => setR40Rev((v) => v + 1);\n'
NEW_BUMP = OLD_BUMP + '    R41T_HOOK.bump = r40Bump; // [R41 P5] P5-T 훈련장 오버레이를 닫으면 다시 그린다\n'
OLD_SFX = '      sfxRef.current = createSfxEngine();\n'
NEW_SFX = OLD_SFX + '      R41T_HOOK.sfx = sfxRef.current; // [R41 P5] P5-T\n'

OLD_FRAME = 'const frame = (now) => {\n        animId = requestAnimationFrame(frame);\n        let dt = now - last;\n        last = now;\n'
NEW_FRAME = OLD_FRAME + '        if (R41T_HOLD) { R41T_STAT.idle++; return; } // [R41 P5] P5-T 훈련장 오버레이가 열린 동안 본편 루프 쉼(아이폰에서 훈련장이 버벅이던 원인)\n'

OLD_DEV = '          r41p5s: (o) => {'
NEW_DEV = ('          r41p5t: () => ({ stat: Object.assign({}, R41T_STAT), hold: R41T_HOLD, modal: !!document.getElementById("r41s-study-modal"), cover: !!document.getElementById("r41s-cover"), '
           'audio: sfxRef.current ? sfxRef.current.audioState : "none", eq: R40_SV.equippedRelics.slice(), talisman: r41pTalisman() }), // [R41 P5] P5-T 검증\n'
           + OLD_DEV)

OLD_HEAD = '<meta charset="utf-8">\n<meta name="viewport"'
NEW_HEAD = '<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport"'
OLD_ICON = '<link rel="icon" href="favicon.ico" sizes="any">\n'
NEW_ICON = OLD_ICON + '<link rel="manifest" href="../manifest.webmanifest">\n<link rel="apple-touch-icon" href="../apple-touch-icon.png">\n'


def apply_t(B):
    assert B.s.startswith(OLD_HEAD), "문서 첫 줄이 바뀌었다"
    for o, n in ((OLD_GO, NEW_GO), (OLD_RESUME, NEW_RESUME), (OLD_BUMP, NEW_BUMP), (OLD_SFX, NEW_SFX), (OLD_DEV, NEW_DEV), (OLD_FRAME, NEW_FRAME), (OLD_HEAD, NEW_HEAD), (OLD_ICON, NEW_ICON)):
        B.rep(o, n)
