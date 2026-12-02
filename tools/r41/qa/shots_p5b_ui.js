// PHASE 5-B visual check — UI skin in the other layouts / popups (run once per viewport: --size 430x900 portrait · --size 844x390 phone landscape · default 1280x720).
X.v.stop = () => { X.auto = false; };
X.v.dom = (id) => { const el = document.querySelector('[data-testid="' + id + '"]'); return el ? el.innerText.replace(/\s+/g, " ").trim() : null; };
{ const st = document.createElement("style"); st.id = "qa-freeze"; st.textContent = ".r41-ko-flag,.r41-ko-mile,.r41-ko-mile::after,.r41-ko-mile .r41-ko-em,.r41-call,.r41-call-ink,.r24-bn{animation-delay:-.5s!important;animation-play-state:paused!important}"; document.head.appendChild(st); }
// ── 1. battle HUD (ST.6 척준경 · Lv.11 · TI.1: 4단 open, 5단 locked)
X.auto = true; await X.Q.stage(6); T.safe(true, true); X.Q.deployHero(1); await T.engage(1); await T.sleep(2100); X.Q.botOn(); await T.ticks(300); X.Q.botOff(); await T.frames(4);
X.v.ret = { ko: X.v.dom("hud-ko"), steps: X.v.dom("hud-combo-steps"), layout: document.querySelector("[data-layout]").dataset.layout, vw: innerWidth, vh: innerHeight }; X.v.stop();
//# SHOT u01_hud_battle
// ── 2. stage callout
X.auto = true; D.r41callout(); await T.frames(3); await T.sleep(60);
X.v.ret = { dom: X.v.dom("stage-callout") }; X.v.stop();
//# SHOT u02_callout
// ── 3. K.O. milestone flag
X.auto = true; await T.sleep(2100); { const g = G(); T.clearEnemies(); g.waves = []; g.stats.ko = 197; g.r41mile = null; await T.ticks(8); D.r41ko(3); } await T.ticks(10); await T.frames(4); await T.sleep(60);
X.v.ret = { ko: X.v.dom("hud-ko"), flag: X.v.dom("hud-ko-mile") }; X.v.stop();
//# SHOT u03_ko_milestone
// ── 4. quiz popup (mid quiz after a zone clear)
X.auto = true; D.r31autoQuiz(false); await T.sleep(300); { const g = G(); T.clearEnemies(); g.waves = []; g.spawnQ = []; } await T.waitFor(() => T.state() === "SPEED_QUIZ", 12000); await T.frames(6); await T.sleep(300);
X.v.ret = { state: T.state() }; X.v.stop();
//# SHOT u04_popup_quiz
X.auto = true; T.skipQuiz(); await T.sleep(300); await T.frames(6); D.r31autoQuiz(true); await T.sleep(200);
// ── 5. pause popup
X.auto = true; await T.waitFor(() => T.state() === "PLAYING", 8000); T.tap("p"); await T.frames(6); await T.sleep(200);
X.v.ret = { state: T.state() }; X.v.stop();
//# SHOT u05_popup_pause
X.auto = true; T.tap("p"); await T.frames(6);
