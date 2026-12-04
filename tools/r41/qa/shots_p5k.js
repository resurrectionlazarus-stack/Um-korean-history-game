// PHASE 5-K iPhone landscape check (844×390, touch): capsule top bar · pause / mute · pad labels · revive exam 2-column · Seo Hui cards · liberation report 2-column.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5k.js --dir <OUT> --size 844x390 --query "&touch=1"
X.v.stop = () => { X.auto = false; };
X.v.box = (s) => { const el = typeof s === "string" ? document.querySelector(s) : s; if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
X.v.txt = (s) => { const el = document.querySelector(s); return el ? el.innerText.replace(/\s+/g, " ").trim() : null; };
X.v.over = (a, b) => !!(a && b && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b);
// ── 1. ST.1 전투 상단 바(캡슐 · 일시정지 · 음소거 · K.O.)
X.auto = true; await X.Q.stage(1); T.safe(true, true); await T.engage(0); await T.ticks(90);
{
  const hdr = document.querySelector('[data-testid="top-header"]'), cap = document.querySelector("[data-r41k-cap]");
  const btns = [...document.querySelectorAll('[aria-label="일시정지"],[aria-label="음소거"],[aria-label="소리 켜기"],[data-r41k-ctl] button')].map((b) => X.v.box(b));
  const ko = document.querySelector('[data-testid="ko-badge"],[data-r41k-ko]');
  X.v.ret = { hdr: X.v.txt('[data-testid="top-header"]'), hdrBox: X.v.box(hdr), cap: cap ? cap.innerText.replace(/\s+/g, " ") : null, capBox: X.v.box(cap), capMaxVw: cap ? +(cap.getBoundingClientRect().width / innerWidth * 100).toFixed(1) : null, btns, ko: ko ? X.v.box(ko) : null, vw: innerWidth, vh: innerHeight, mob: document.querySelector("[data-r41ui]").getAttribute("data-r41mob") };
}
X.v.stop();
//# SHOT k01_topbar_st1
// ── 2. ST.8 2부(양요 · 포수) 패드 글자(사격 · 구르기 · 폭약)
X.auto = true; await X.Q.stage(12); T.safe(true, true); await T.ticks(40);
{
  const L = ["pad-atk", "pad-dash", "pad-upper", "pad-guard", "pad-jump"].map((k) => { const el = document.querySelector('[data-testid="' + k + '"]'); return el ? { k, t: el.innerText, w: el.scrollWidth, cw: el.clientWidth, box: X.v.box(el), clip: el.scrollWidth > el.clientWidth + 1 } : null; }).filter(Boolean);
  const all = [...document.querySelectorAll('[data-testid="pad-action"] button span, [data-testid="pad-items"] button span')].map((s) => ({ t: s.innerText, sw: s.scrollWidth, cw: s.clientWidth })).filter((s) => s.t && s.sw > s.cw + 1);
  X.v.ret = { pad: L, clipped: all, cap: X.v.txt("[data-r41k-cap]") };
}
X.v.stop();
//# SHOT k02_pad_gun
// ── 3. ST.6 근접 영웅 패드(공격 · 돌진 · 어퍼 · 각성 · 막기)
X.auto = true; await X.Q.stage(6); T.safe(true, true); await T.ticks(40);
{
  const all = [...document.querySelectorAll('[data-testid="pad-action"] button, [data-testid="pad-items"] button')].map((b) => ({ t: b.innerText.replace(/\s+/g, " "), box: X.v.box(b), clip: [...b.querySelectorAll("span")].some((s) => s.innerText && s.scrollWidth > s.clientWidth + 1) }));
  X.v.ret = { btns: all, cap: X.v.txt("[data-r41k-cap]") };
}
X.v.stop();
//# SHOT k03_pad_melee
// ── 4. 서희의 담판(카드 3장 · 안내 한 줄)
X.auto = true; D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(200);
D.r41mini(); await T.frames(20);
for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
await T.frames(40); await T.sleep(500); await T.frames(4);
{
  const cv = document.querySelector('[data-testid="cinema-canvas"]'), cap = document.querySelector('[data-testid="cinema-cap"]'), mc = document.querySelector('[data-testid="mini-cards"]');
  const cb = X.v.box(cv), kb = X.v.box(cap);
  const cardTop = cb ? cb.y + cb.h * 366 / 540 : null;
  X.v.ret = { canvas: cb, cap: kb, capTxt: cap ? cap.innerText.replace(/\s+/g, " ") : null, capLines: cap ? Math.round(cap.getBoundingClientRect().height / parseFloat(getComputedStyle(cap).lineHeight || 20)) : null, cardTop, capOverCards: !!(kb && cardTop != null && kb.y < cb.b && kb.b > cardTop && kb.x < cb.r && kb.r > cb.x), domCards: mc ? { box: X.v.box(mc), vis: getComputedStyle(mc).position, n: mc.children.length } : null, vh: innerHeight };
}
X.v.stop();
//# SHOT k04_seohui
X.auto = true; D.r41miniPick("ok"); await T.sleep(300); await T.frames(6); X.v.ret = { phase: D.r41miniState() && D.r41miniState().phase, capTxt: X.v.txt('[data-testid="cinema-cap"]') }; X.v.stop();
//# SHOT k04b_seohui_right
X.auto = true; D.r40cineSkip(); await T.frames(12); await T.sleep(300);
// ── 5. 광복 엔딩 결과(2열 · 태극기 · 처음부터 다시)
X.auto = true; await X.Q.stage(10); X.Q.deployHero(3); T.safe(true, true); D.r40noCine(false); D.r31autoQuiz(true); await T.sleep(150); await T.frames(4);
await X.Q.toBoss(); await T.ticks(30);
D.r41clearStage();
await T.waitFor(() => T.state() === "CINEMA" || T.state() === "VICTORY", 60000);
for (let i = 0; i < 400 && T.state() !== "VICTORY"; i++) { if (T.state() === "CINEMA") D.r41finSkip(); if (T.state() === "R40_RESULT") T.tap("Enter"); await T.sleep(120); await T.frames(2); }
await T.sleep(1500); await T.frames(4);
{
  const vb = document.querySelector("[data-r41k-vbox]") || document.querySelector(".fixed.inset-0.z-50 .max-w-md");
  const btn = [...document.querySelectorAll("button")].find((b) => /처음부터 다시/.test(b.innerText));
  const flag = vb ? vb.firstElementChild : null, rep = document.querySelector("[data-r41k-report]");
  X.v.ret = { state: T.state(), vbox: X.v.box(vb), cols: vb ? getComputedStyle(vb).gridTemplateColumns : null, flag: X.v.box(flag), report: X.v.box(rep), btn: X.v.box(btn), btnIn: btn ? btn.getBoundingClientRect().bottom <= innerHeight && btn.getBoundingClientRect().top >= 0 : null, flagIn: flag ? flag.getBoundingClientRect().top >= 0 : null, scrollH: vb ? vb.scrollHeight : null, clientH: vb ? vb.clientHeight : null, vh: innerHeight };
}
X.v.stop();
//# SHOT k06_victory
// ── 6. 부활 시험(5문항 · 4지선다 2열)
X.auto = true; D.r31autoQuiz(false); await X.Q.stage(3); T.safe(false, false); await T.ticks(10);
{ const g = G(); g.stats.lives = 0; g.player.downTimer = 2; }
await T.waitFor(() => T.state() === "GAMEOVER", 8000); await T.sleep(1200); await T.frames(4);
{ const b = [...document.querySelectorAll("button")].find((x) => /부활/.test(x.innerText) && !x.disabled); if (b) b.click(); }
await T.waitFor(() => T.state() === "REVIVE_EXAM", 6000); await T.sleep(1500); await T.frames(4);
{
  const box = document.querySelector('[data-testid="revive-box"]') || [...document.querySelectorAll(".fixed.inset-0.z-50 > div")].pop();
  const opts = document.querySelector('[data-testid="revive-opts"]') || (box ? box.querySelector(".grid.gap-1\\.5") : null);
  X.v.ret = { state: T.state(), box: X.v.box(box), scrollH: box ? box.scrollHeight : null, clientH: box ? box.clientHeight : null, ovf: box ? getComputedStyle(box).overflowY : null, cols: opts ? getComputedStyle(opts).gridTemplateColumns : null, opts: opts ? [...opts.children].map((c) => X.v.box(c)) : null, vh: innerHeight, last: opts && opts.lastElementChild ? X.v.box(opts.lastElementChild).b <= innerHeight : null };
}
X.v.stop();
//# SHOT k05_revive
X.auto = true; for (let i = 0; i < 12 && T.state() === "REVIVE_EXAM"; i++) { const bt = document.querySelector('[data-testid="revive-opts"] button, .grid.gap-1\\.5 button'); if (bt) bt.click(); await T.sleep(1300); await T.frames(2); }
await T.sleep(2500);
