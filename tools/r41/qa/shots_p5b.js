// PHASE 5-B visual check — UI skin (HUD · K.O. emblem · combo steps · callout · popups) and the newly wired art / patterns.
X.v.go = async (st, zi, lv, tier) => { X.auto = true; await X.Q.stage(st); T.safe(true, true); X.Q.deployHero(tier || 1); if (lv) G().stats.level = lv; if (zi != null) await T.engage(zi); };
X.v.stop = () => { X.auto = false; };
X.v.P = () => D.r41p5b();
X.v.dom = (id) => { const el = document.querySelector('[data-testid="' + id + '"]'); return el ? el.innerText.replace(/\s+/g, " ").trim() : null; };
// CSS animations run on the real clock (the game clock is virtual): hold the one-shot UI animations at a visible frame for the capture
{ const st = document.createElement("style"); st.id = "qa-freeze"; st.textContent = ".r41-ko-flag,.r41-ko-mile,.r41-ko-mile::after,.r41-ko-mile .r41-ko-em,.r41-call,.r41-call-ink,.r24-bn{animation-delay:-.5s!important;animation-play-state:paused!important}"; document.head.appendChild(st); }
// ── 1. stage-start callout (ST.7 임진왜란)
X.auto = true; await X.Q.stage(7); T.safe(true, true); X.Q.deployHero(1); await T.ticks(30); await T.sleep(2100); D.r41callout(); await T.frames(3); await T.sleep(60);
X.v.ret = { call: X.v.P().calls.slice(-1)[0], dom: X.v.dom("stage-callout"), auto: X.v.P().calls.filter((c) => c.kind === "stage").length }; X.v.stop();
//# SHOT b01_callout_stage7
// ── 2. act callout on zone engage (ST.7 2막) + HUD
X.auto = true; await T.sleep(2100); await T.engage(1); await T.ticks(26); await T.frames(3);
X.v.ret = { call: X.v.P().calls.slice(-1)[0], dom: X.v.dom("stage-callout"), ko: X.v.dom("hud-ko"), steps: X.v.dom("hud-combo-steps") }; X.v.stop();
//# SHOT b02_callout_act
// ── 3. ST.7 battle HUD: K.O. emblem counting up, combo steps (Lv.13 = 5단 by level), pressure beat
X.auto = true; await T.sleep(2100); X.Q.botOn(); await T.ticks(420); X.Q.botOff(); await T.frames(4);
X.v.ret = { ko: X.v.dom("hud-ko"), steps: X.v.dom("hud-combo-steps"), pr: X.v.P().pr && { bars: X.v.P().pr.bars, cut: X.v.P().pr.cut, surges: X.v.P().pr.surges }, maxAtk: X.v.P().maxAtk }; X.v.stop();
//# SHOT b03_hud_battle_st7
// ── 4. K.O. milestone (100)
X.auto = true; { const k = G().stats.ko || 0; D.r41ko(Math.max(1, 100 - k)); } await T.ticks(14); await T.frames(3);
X.v.ret = { ko: X.v.dom("hud-ko"), flag: X.v.dom("hud-ko-mile") }; X.v.stop();
//# SHOT b04_ko_milestone
// ── 5. weapon tier 2 at a low level = early unlock banner (ST.3 · Lv.5)
await X.v.go(3, 0, 5, 1); await T.ticks(20); await T.sleep(2100); G().stats.weaponTier = 2; await T.ticks(12); await T.frames(4);
X.v.ret = { combo: X.v.P().combo, banner: X.v.dom("skill-banner"), steps: X.v.dom("hud-combo-steps") }; X.v.stop();
//# SHOT b05_combo_early_unlock
// ── 6. ST.6 척준경: 5th-hit signature + 청룡 3연 파동 (Lv.12 · TI.3 = resonance)
await X.v.go(6, 0, 12, 3); await T.ticks(40); await T.sleep(2100);
X.auto = true; { const g = G(); for (let i = 0; i < 5; i++) { T.tap("j"); await T.ticks(i < 3 ? 14 : 20); } await T.ticks(120, () => X.v.P().cheok.pulses >= 2); await T.ticks(3); }
X.v.ret = { cheok: X.v.P().cheok, steps: X.v.P().stepLog.map((s) => s.step + ":" + s.stop), stepFx: X.v.P().stepFx, frame: G().player._assetFrame }; X.v.stop();
//# SHOT b06_cheok_dragon_pulse
// ── 7. ST.7 3막 행주: 백성의 투석
await X.v.go(7, 2, 13, 1); await T.sleep(400); await T.ticks(400, () => X.v.P().stones > 0); await T.ticks(6); await T.frames(2);
X.v.ret = { stone: X.v.P().stone, stones: X.v.P().stones, allies: D.r41allies().map((a) => a.kind + ":" + a.pose) }; X.v.stop();
//# SHOT b07_haengju_stone
// ── 8. final commander (ST.11): 군도 일섬 예고 → 흑적 폭주
await X.v.go(10, null, 21, 2); await X.Q.toBoss(); await T.ticks(190);
X.auto = true; D.r41f45("f45slash"); await T.ticks(16); await T.frames(2);
X.v.ret = { f45: X.v.P().f45, hud: T.bossHud() }; X.v.stop();
//# SHOT b08_f45_slash_tele
X.auto = true; await T.ticks(16); await T.frames(2);
X.v.ret = { pose: X.v.P().f45.pose, fx: X.v.P().f45.fx }; X.v.stop();
//# SHOT b09_f45_slash_hit
X.auto = true; await T.ticks(60); D.r41f45("f45burst"); await T.ticks(47); await T.frames(2);
X.v.ret = { pose: X.v.P().f45.pose, fx: X.v.P().f45.fx, tele: X.v.P().f45.tele.length }; X.v.stop();
//# SHOT b10_f45_burst
X.auto = true; await T.ticks(70); D.r41f45("f45aim"); await T.ticks(30); await T.frames(2);
X.v.ret = { tele: X.v.P().f45.tele.map((t) => t.label) }; X.v.stop();
//# SHOT b11_f45_aim
// ── 9. pause popup
X.auto = true; T.clearEnemies(); G().bossActive = false; G().boss = null; await T.ticks(10); T.tap("p"); await T.frames(6); await T.sleep(200);
X.v.ret = { state: T.state() }; X.v.stop();
//# SHOT b12_popup_pause
X.auto = true; T.tap("p"); await T.frames(6);
// ── 10. 이성계 저격 전경 원화(ST.6 엔딩)
await X.v.go(6, null, 12, 2); await T.ticks(20);
X.auto = true; D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(250); await T.frames(4); X.v.end = D.r40cine("ending"); await T.waitFor(() => D.r40cineState().snipe && D.r40cineState().snipe.phase === "run", 9000); for (let i = 0; i < 40 && !D.r40cineState().snipe; i++) { D.r40cineNext(); await T.sleep(120); } await T.waitFor(() => D.r40cineState().snipe && D.r40cineState().snipe.phase === "run", 6000); await T.sleep(700); await T.frames(4);
X.v.ret = { end: X.v.end, snipe: X.v.P().snipe, st: D.r40cineState().snipe }; X.v.stop();
//# SHOT b13_snipe_aim
X.auto = true; D.r40snipePress(10.05); await T.sleep(420); await T.frames(4);
X.v.ret = { snipe: X.v.P().snipe, st: D.r40cineState().snipe }; X.v.stop();
//# SHOT b14_snipe_fire
