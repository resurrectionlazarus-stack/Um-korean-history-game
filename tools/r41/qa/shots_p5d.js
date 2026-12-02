// PHASE 5-D visual check — unlock callout · battle HUD (K.O. emblem with the hit count, combo chips, pads) · pause popup · stage art gate.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5d.js --dir <OUT> [--size 430x900]
X.v.stop = () => { X.auto = false; };
X.v.dom = (id) => { const el = document.querySelector('[data-testid="' + id + '"]'); return el ? el.innerText.replace(/\s+/g, " ").trim() : null; };
{ const st = document.createElement("style"); st.id = "qa-freeze"; st.textContent = ".r41-ko-flag,.r41-call,.r41-call-ink,.r24-bn{animation-delay:-.5s!important;animation-play-state:paused!important}"; document.head.appendChild(st); }
// ── 1. 4단 해금 콜아웃(ST.6 척준경 · 전투 중)
X.auto = true; await X.Q.stage(6); T.safe(true, true); await T.engage(1); await T.sleep(2100); X.Q.botOn(); await T.ticks(200); X.Q.botOff();
D.r41lv1(); await T.ticks(3); D.r41kills(26); await T.ticks(8); await T.frames(4); await T.sleep(80);
X.v.ret = { call: X.v.dom("unlock-callout"), next: X.v.dom("hud-combo-next"), ko: X.v.dom("hud-ko"), fight: document.querySelector("[data-r41ui]").getAttribute("data-r41fight"), layout: document.querySelector("[data-layout]").dataset.layout }; X.v.stop();
//# SHOT d01_unlock4
// ── 2. 전투 HUD(콜아웃이 지나간 뒤)
X.auto = true; await T.sleep(2700); X.Q.botOn(); await T.ticks(160); X.Q.botOff(); await T.frames(4);
X.v.ret = { ko: X.v.dom("hud-ko"), steps: X.v.dom("hud-combo-steps"), next: X.v.dom("hud-combo-next"), pop: D.r41p5d().pop }; X.v.stop();
//# SHOT d02_hud_battle
// ── 3. 5단 해금 콜아웃
X.auto = true; D.r41kills(50); await T.ticks(8); await T.frames(4); await T.sleep(80);
X.v.ret = { call: X.v.dom("unlock-callout") }; X.v.stop();
//# SHOT d03_unlock5
// ── 4. 일시정지 팝업
X.auto = true; await T.sleep(2700); T.clearEnemies(); G().waves = []; await T.ticks(20); T.tap("p"); await T.frames(6); await T.sleep(200);
X.v.ret = { state: T.state() }; X.v.stop();
//# SHOT d04_popup_pause
X.auto = true; T.tap("p"); await T.frames(6);
// ── 5. 스테이지 원화 관문(이번 실행에서 한 번도 받지 않은 스테이지로 건너뛴 직후)
X.auto = true; D.r39stage(9); await T.frames(8); await T.sleep(150);
X.v.ret = { gate: D.r41p5d().gate, art: D.r41p5d().art }; X.v.stop();
//# SHOT d05_gate_curtain
