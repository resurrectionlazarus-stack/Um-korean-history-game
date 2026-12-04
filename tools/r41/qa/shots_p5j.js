// PHASE 5-J visual check at iPhone landscape (844×390, touch): top bar · quiz 2-column options · small unlock toast · Yi Seong-gye arrow.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5j.js --dir <OUT> --size 844x390 --query touch=1
X.v.stop = () => { X.auto = false; };
X.v.dom = (s) => { const el = document.querySelector(s); return el ? el.innerText.replace(/\s+/g, " ").trim() : null; };
X.v.box = (s) => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
// ── 1. 전투 중 상단 바(ST.7 임진왜란 · 동래성)
X.auto = true; await X.Q.stage(7); T.safe(true, true); await T.engage(0); await T.ticks(90);
X.v.ret = { touch: D.r41p5j().touch, mob: document.querySelector("[data-r41ui]").getAttribute("data-r41mob"), hdr: X.v.dom('[data-testid="top-header"]'), box: X.v.box('[data-testid="top-header"]'), size: [innerWidth, innerHeight] }; X.v.stop();
//# SHOT j01_topbar
// ── 2. 퀴즈 4지선다 2열(높이 390)
X.auto = true; D.r31autoQuiz(false); await T.sleep(200); await T.frames(4); D.openMidQuiz(1); await T.waitFor(() => T.state() === "SPEED_QUIZ", 4000); await T.sleep(1400); await T.frames(4);
{ const b = document.querySelector('[data-testid="quiz-box"]'), o = document.querySelector('[data-testid="quiz-opts"]'); X.v.ret = { box: X.v.box('[data-testid="quiz-box"]'), cols: o ? getComputedStyle(o).gridTemplateColumns : null, opts: o ? [...o.children].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }) : null, scrollH: b ? b.scrollHeight : null, clientH: b ? b.clientHeight : null, vh: innerHeight }; }
X.v.stop();
//# SHOT j02_quiz
X.auto = true; D.r31autoQuiz(true); for (let i = 0; i < 20 && T.state() === "SPEED_QUIZ"; i++) { const bt = document.querySelector('[data-testid="quiz-opts"] button'); if (bt) bt.click(); await T.sleep(400); await T.frames(2); }
// ── 2b. 전설 성물 시험(①~④ 4지선다) — 높이 390 에서 2열 · 94dvh 스크롤
X.auto = true; D.r31autoQuiz(false); await T.sleep(300); await T.frames(4); D.startLegend(); await T.waitFor(() => T.state() === "LEGEND_TRIAL", 4000); await T.sleep(1600); await T.frames(4);
{ const b = document.querySelector('[data-testid="legend-trial"] > div'), o = b ? b.querySelector('[class*="gap-1.5"]') : null; X.v.ret = { box: b ? X.v.box('[data-testid="legend-trial"] > div') : null, cols: o ? getComputedStyle(o).gridTemplateColumns : null, n: o ? o.children.length : 0, scrollH: b ? b.scrollHeight : null, clientH: b ? b.clientHeight : null, ovf: b ? getComputedStyle(b).overflowY : null }; }
X.v.stop();
//# SHOT j02b_legend_quiz
X.auto = true; for (let i = 0; i < 40 && T.state() === "LEGEND_TRIAL"; i++) { const bt = document.querySelector('[data-testid="legend-trial"] [class*="gap-1.5"] button'); if (bt) bt.click(); await T.sleep(500); await T.frames(2); }
// ── 3. 4단 해금 알림 = 상단 소형 토스트(ST.6 · 전투 중)
D.r41fGateOn(true); await X.Q.stage(6); T.safe(true, true); await T.engage(1); await T.ticks(30);
{ const st = document.createElement("style"); st.id = "qa-freeze"; st.textContent = ".r41-call,.r41-call-ink,.r24-bn{animation-delay:-.45s!important;animation-play-state:paused!important}"; document.head.appendChild(st); }
D.r41kills(26); await T.ticks(8); D.r41kills(D.r41p5f().combo.k4 - 26); await T.ticks(8); await T.frames(4); await T.sleep(60);
X.v.ret = { call: X.v.dom('[data-testid="unlock-callout"]'), callBox: X.v.box('[data-testid="unlock-callout"] .r41-call-title'), banner: X.v.dom('[data-testid="skill-banner"]'), bnBox: X.v.box('[data-testid="skill-banner"]'), vh: innerHeight }; X.v.stop();
//# SHOT j03_unlock_toast
{ const st = document.getElementById("qa-freeze"); if (st) st.remove(); }
// ── 4. 이성계 화살: 아지발도 저격 → 명중 컷씬(화살이 날아가는 순간)
X.auto = true; await T.sleep(400); D.r40noCine(false); D.r31autoQuiz(false); await X.Q.stage(6); T.safe(true, true); await T.ticks(10);
D.r40cine("ending");
await T.waitFor(() => D.r40cineState() && D.r40cineState().key === "ajibaldo", 6000);
for (let i = 0; i < 40 && !(D.r40cineState() && D.r40cineState().snipe); i++) { D.r40cineNext(); await T.sleep(100); await T.frames(2); }
await T.waitFor(() => D.r40cineState().snipe && D.r40cineState().snipe.phase === "run", 8000);
D.r40snipePress(10.02);
{ const a0 = D.r41p5j().arrow; await T.waitFor(() => D.r41p5j().arrow > a0 + 2, 6000); }
await T.frames(2);
X.v.ret = { key: D.r40cineState() && D.r40cineState().key, arrow: D.r41p5j().arrow, bow: D.r41p5j().bow }; X.v.stop();
//# SHOT j04_arrow
X.auto = true; await T.sleep(500); await T.frames(2); X.v.ret = { key: D.r40cineState() && D.r40cineState().key, arrow: D.r41p5j().arrow }; X.v.stop();
//# SHOT j05_arrow_hit
