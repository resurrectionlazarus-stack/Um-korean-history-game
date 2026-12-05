// R41 PHASE 5-M smoke - final: 22 new recordings (MP3) wired by role (armor / deflect / burst / bow taut + arrow whistle / relic / wave / pulse / shard / seal / band /
// gatling / civilian panic / portals), Yi Seong-gye draw1-3 + arrow sprite, Ugeumchi gatling nest art, ink UI 4, ending 2026 cuts (60.3 s), Song 228, Wang Geon run.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5m_smoke.js --out tools/r41/evidence/qa_p5m_smoke_final.json
const Q = X.Q;
try { performance.setResourceTimingBufferSize(8000); } catch (e) {} // default 250 entries fill up before the Ugeumchi nest art loads
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " - exception", false, String(e && e.stack || e).slice(0, 500)); } };
const M = () => D.r41p5m();
const CS = () => D.r40cineState();
const cineOn = (on) => { D.r40noCine(!on); D.r31autoQuiz(!on); };
const skipAll = async () => { for (let i = 0; i < 60 && T.state() !== "PLAYING"; i++) { if (T.state() === "CINEMA" || T.state() === "SNIPE") D.r41finSkip(); await T.sleep(60); await T.frames(3); } };
const NUM = {};
X.auto = true;

// 1. static tables
await sec("static", async () => {
  await Q.stage(1); await T.ticks(10);
  const k = M();
  NUM.static = { secs: k.secs, lib: k.lib, trib: k.trib, songFc: k.songFc, run: k.run, pdx: k.pdx, bow: k.bow.f, live: k.live, mark: k.mark, warm: k.warm };
  ck("[P5-M] SMP 22 MP3 keys + R41_SND roles (guard / guardShield = armor variants, guardDeflect / parryJust = deflect 01 / 02, breath = combo5 burst)",
    Object.keys(k.smp).length === 20 && Object.values(k.smp).every((f) => /\.mp3$/.test(f)) && k.live.guard && /^thud/.test(k.live.guard.to) && /^thud/.test(k.live.guardShield.to) /* [P5-N] 막힘 계열 쇳소리 0 = 둔탁음(qa_p5n_smoke) */ && k.live.breath && k.live.breath.vs.join() === "combo5Burst1,combo5Burst2", { smp: k.smp, live: k.live });
  ck("[P5-M] bow: draw = sfx_bow_draw_taut.mp3 · fly = sfx_r41_arrow_whistle.mp3 (rate 1 · 30 ms) · cut 25 ms", /sfx_bow_draw_taut\.mp3$/.test(k.bow.f.draw) && /sfx_r41_arrow_whistle\.mp3$/.test(k.bow.f.fly) && k.bow.cfg.cut === 0.025 && k.bow.cfg.flyR === 1, k.bow);
  const L = k.lib, w = L.findIndex((s) => s.wipe);
  ck("[P5-M] ending: wipe(1950 -> 2026) -> semicon 2.9 s -> kpop 2.9 s (carry to tribute) · total 60.3 s · tribute unchanged",
    k.secs === 64.6 /* [P5-N] 엔딩 ×1.08 박 정렬 */ && L.length === 6 && w === 3 && L[4].m === "semicon" && L[5].m === "kpop" && L[4].d === 3113 && L[5].d === 3113 && L[5].carry && !L[3].carry && /end_semicon_2026/.test(L[4].art) && /end_kpop_2026/.test(L[5].art) &&
    L[4].cap === "폐허 위에 세운 기술 — 무역 1조 달러, 세계를 움직이는 K-반도체." && L[5].cap === "우리의 노래가 세계의 함성이 되어 울려 퍼진다." && k.trib.join() === "4669,5447,5837,9339,12840", { secs: k.secs, lib: L, trib: k.trib });
  ck("[P5-M] ✦ marks + warm list for the two 2026 cuts", Array.isArray(k.mark.semicon) && Array.isArray(k.mark.kpop) && k.warm.some((p) => /semicon/.test(p)) && k.warm.some((p) => /kpop/.test(p)), { mark: k.mark, warm: k.warm });
  ck("[P5-M] Song Sang-hyeon pose table removed (idle / rally / defend all 228)", k.songFc.idle === 228 && k.songFc.rally === 228 && k.songFc.defend === 228, k.songFc);
  ck("[P5-M] Wang Geon run: 8 frames · 4 ticks · new poseDX table", k.run && k.run.names.length === 8 && k.run.cycle === 32 && k.run.stance === 4 && k.run.amp <= 2 /* [P5-N] 권율 기준 amp 1 · poseDX 원화에 굽기 */ && (k.pdx.run3 === -22 && k.pdx.run8 === 20 || k.pdx.run3 === 0 && k.pdx.run8 === 0), { run: k.run, pdx: k.pdx });
});

// 2. every new recording decodes and plays through its role name (variants alternate)
await sec("recordings", async () => {
  await Q.stage(1); Q.deployHero(1); T.safe(true, true); await T.ticks(20);
  await T.waitFor(() => Object.keys(M().stat.ready).length >= 20, 20000);
  const names = ["guard", "guard", "guardShield", "guardDeflect", "parryJust", "breath", "breath", "relicManifest", "swordWave", "swordWave", "culturePulse", "fireShard", "sealShield", "sealShield", "generalBand", "gatlingBurst", "gatlingBurst", "civilianPanic", "portalOpen1", "portalOpen2"];
  const s0 = M().r41snd.sent;
  const wait = { guard: 120, breath: 120, swordWave: 160, sealShield: 480, gatlingBurst: 450 };
  for (const n of names) { D.r41mPlay(n, {}); await T.sleep(wait[n] || 40); }
  await T.sleep(200);
  const k = M(), s1 = k.r41snd.sent, d = {};
  for (const x of Object.keys(s1)) if (s1[x] - (s0[x] || 0)) d[x] = s1[x] - (s0[x] || 0);
  NUM.rec = { d, ready: Object.keys(k.stat.ready), loaded: k.loaded, failed: k.failed, pick: k.stat.pick, soft: k.stat.soft, miss: k.stat.miss };
  const keys = Object.keys(k.smp);
  ck("[P5-M] all 20 new SMP keys (22 MP3 incl. bow) decoded and sent through the R41_SND role names (armor 01/02 alternate · burst 01/02 · wave 01/02 · seal 01/02 · gatling 01/02)",
    Object.keys(M().stat.ready).length === 20 && keys.every((x) => d[x] > 0 || /^civilianPanic|^armorHit|^guardDeflect|^sealShield/.test(x) /* [P5-N] 막힘 계열 = 둔탁음으로 이관 */) && (d.civilianPanic1 || 0) + (d.civilianPanic2 || 0) === 1 && d.thudHit1 > 0 && !d.armorHit1 && !d.armorHit2 && k.stat.miss === 0, NUM.rec);
  ck("[P5-M] repeated armor hits within 280 ms are softened (soft > 0)", k.stat.soft >= 1, NUM.rec);
});

// 3. Yi Seong-gye: aim -> draw1 -> draw2 -> draw3 (taut) -> fire + arrow whistle · arrow sprite + trail
await sec("snipe", async () => {
  await Q.stage(6); Q.deployHero(2); T.safe(true, true); await T.ticks(10);
  await T.waitFor(() => M().ui.img.length > 0, 2000);
  const s0 = JSON.parse(JSON.stringify(M().stat.snipe)), b0 = M().bow.stat, a0 = M().stat.arrow;
  cineOn(true); await T.sleep(200); await T.frames(4); X.auto = true;
  D.r40cine("ending");
  await T.waitFor(() => CS() && CS().key === "ajibaldo", 6000);
  for (let i = 0; i < 40 && !(CS() && CS().snipe); i++) { D.r40cineNext(); await T.sleep(100); await T.frames(2); }
  await T.waitFor(() => CS().snipe && CS().snipe.phase === "run", 8000);
  const seq = [];
  for (let i = 0; i < 40; i++) { const l = M().snipe; if (l && seq[seq.length - 1] !== l) seq.push(l); await T.sleep(50); await T.frames(1); }
  const b1 = M().bow.stat;
  D.r40snipePress(10.02); await T.frames(4); await T.sleep(400); await T.frames(4);
  const l2 = M().snipe;
  await T.waitFor(() => CS() && CS().key === "snipe_hit", 6000);
  await T.sleep(2500); await T.frames(4);
  const k = M(), b2 = k.bow.stat;
  await skipAll(); cineOn(false);
  NUM.snipe = { seq, after: l2, s0, s1: k.stat.snipe, b0, b1, b2, buf: k.bow.buf, arrow: k.stat.arrow, a0 };
  ck("[P5-M] snipe foreground: draw1 -> draw2 -> draw3 during the first second of the run (art 512 · same frame as aim)", seq.join(">").indexOf("draw1>draw2>draw3") >= 0 && k.stat.snipe.aim > s0.aim, NUM.snipe);
  ck("[P5-M] release = fire frame · taut draw cut + shoot + arrow whistle (bow buffers draw / shoot / fly)", l2 === "fire" && b1.draw > b0.draw && b2.shoot > b1.shoot && b2.stop > b1.stop && b2.fly > b1.fly && b2.miss === 0 && ["draw", "shoot", "fly"].every((x) => k.bow.buf.indexOf(x) >= 0), NUM.snipe);
  ck("[P5-M] arrow = sprite (256x64) + additive trail · code-arrow fallback 0 once loaded", k.stat.arrow.sprite - a0.sprite > 5 && k.stat.arrow.trail - a0.trail > 5 && k.stat.arrow.fb === a0.fb, NUM.snipe);
});

// 4. Ugeumchi gatling nest art + gatling burst · Cheongsanri unchanged art
await sec("gatling", async () => {
  await Q.stage(8); Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(30);
  const m0 = M().stat.mg;
  await T.ticks(900, () => D.r41p5l().stat.mg.spawn >= 2 && M().stat.mg.burst - m0.burst >= 2);
  await T.ticks(120);
  const g = G(), k = M();
  const mg = g.enemies.filter((e) => e.unit === "MG_NEST" && e.state !== "DYING").map((e) => ({ af: e._assetFrame || null }));
  NUM.mg = { plan: k.mgPlan, files: k.mgFiles, res: k.mgRes, art: k.stat.mgArt, mg, stat: k.stat.mg, m0, sent: k.r41snd.sent };
  ck("[P5-M] Ugeumchi (internal 8) MG_NEST = st08_mg_nest (1894 gatling) idle / walk / atk .webp · drawn from art · era6 (1920) art not fetched", k.stat.mgArt >= 1 && ["idle", "walk", "atk"].every((p) => k.mgRes.indexOf("st08_mg_nest_" + p + ".webp") >= 0) && !k.mgRes.some((n) => /era6_mg_nest/.test(n)) && mg.length >= 1 && mg.every((m) => !!m.af), NUM.mg);
  ck("[P5-M] gatling fire = gatling_burst once per burst (held shots muted · cooldown)", k.stat.mg.burst - m0.burst >= 1 && k.stat.mg.hold - m0.hold >= 3 && ((k.r41snd.sent.gatlingBurst1 || 0) + (k.r41snd.sent.gatlingBurst2 || 0)) >= 1, NUM.mg);
});

// 5. civilian panic: Byeongja (internal 11 zone 3) entry · Dongnae siege
await sec("panic", async () => {
  const p0 = JSON.parse(JSON.stringify(M().stat.panic));
  await Q.stage(11); Q.deployHero(1); T.safe(true, true); await T.engage(2); await T.ticks(60);
  const p1 = JSON.parse(JSON.stringify(M().stat.panic));
  await Q.stage(7); Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(900, () => M().stat.panic.siege > p1.siege); await T.ticks(10);
  const p2 = M().stat.panic;
  NUM.panic = { p0, p1, p2, sent: M().r41snd.sent };
  ck("[P5-M] civilian panic: Byeongja zone entry + Dongnae siege (v 0.5 · gap 6 s)", p1.zone > p0.zone && p2.siege > p1.siege && ((NUM.panic.sent.civilianPanic1 || 0) + (NUM.panic.sent.civilianPanic2 || 0)) >= 1 && M().snd.civilianPanic.v === 0.5 && M().snd.civilianPanic.gap === 6000, NUM.panic);
});

// 6. Danbi assemble portals
await sec("portals", async () => {
  await Q.stage(10); Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
  const ok = await Q.toBoss(); await T.ticks(30);
  const b = G().boss, p0 = JSON.parse(JSON.stringify(M().stat.portal));
  b.hp = Math.round(b.maxHp * 0.32); await T.ticks(70);
  b.hp = Math.round(b.maxHp * 0.24); await T.ticks(260);
  const k = M();
  NUM.portal = { ok, p0, p1: k.stat.portal, sent: { a: k.r41snd.sent.portalOpen1 || 0, b: k.r41snd.sent.portalOpen2 || 0 } };
  ck("[P5-M] assemble: first large portal (portal_open_01) once + relay summon portals (portal_open_02) per hero", ok && k.stat.portal.open - p0.open === 1 && k.stat.portal.hero - p0.hero >= 3 && NUM.portal.sent.a >= 1 && NUM.portal.sent.b >= 2, NUM.portal);
});

// 7. ink UI art: seal stamp · band brush · [史] badge · ruby heart (empty = grey)
await sec("ui", async () => {
  await Q.stage(3); Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(20); T.clearEnemies(); G().waves = [];
  await T.sleep(1500);
  const u0 = JSON.parse(JSON.stringify(M().stat.ui));
  D.r41lAwaken("era3_hwarang_sword"); await T.ticks(2); await T.sleep(500); await T.frames(3);
  const u1 = JSON.parse(JSON.stringify(M().stat.ui));
  D.r41lKill(); await T.ticks(3);
  await Q.stage(3); Q.deployHero(1); T.safe(true, true); await T.engage(3); await T.ticks(400, () => M().stat.ui.band > u1.band); await T.ticks(4);
  const u2 = M().stat.ui;
  const span = document.createElement("span"); span.className = "r41l-ht"; document.body.appendChild(span);
  const em = document.createElement("i"); const span2 = document.createElement("span"); span2.className = "r41l-ht"; em.appendChild(span2); document.body.appendChild(em);
  const shi = document.createElement("span"); shi.className = "r41l-shi"; shi.textContent = "史"; document.body.appendChild(shi);
  const cs = getComputedStyle(span), cs2 = getComputedStyle(span2), cs3 = getComputedStyle(shi);
  NUM.ui = { u0, u1, u2, img: M().ui.img, heart: cs.backgroundImage, empty: { bg: cs2.backgroundImage, filter: cs2.filter, op: cs2.opacity }, shi: { bg: cs3.backgroundImage, col: cs3.color } };
  span.remove(); em.remove(); shi.remove();
  ck("[P5-M] relic manifestation 印 = r41_seal_in art · enemy-general band = r41_band_brush art", u1.seal > u0.seal && u2.band > u1.band, NUM.ui);
  ck("[P5-M] CSS: heart = r41_heart_ruby (empty = grayscale · low opacity) · [史] = r41_badge_shi", /r41_heart_ruby\.webp/.test(NUM.ui.heart) && /r41_heart_ruby\.webp/.test(NUM.ui.empty.bg) && /grayscale/.test(NUM.ui.empty.filter) && +NUM.ui.empty.op < 0.5 && /r41_badge_shi\.webp/.test(NUM.ui.shi.bg), NUM.ui);
});

// 8. ending playback: the two 2026 cuts are painted (Ken Burns · ✦ mark vignette · caption)
await sec("ending", async () => {
  await Q.stage(10); await T.ticks(6);
  await T.waitFor(() => D.r41p5h().img.every((s) => /:ready$/.test(s)), 15000);
  const img = D.r41p5h().img;
  D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
  const e0 = JSON.parse(JSON.stringify(M().stat.end)), h0 = D.r41p5h().stat;
  D.r40cine("liberation1945");
  await T.waitFor(() => T.state() === "CINEMA" && D.r41cine().key === "liberation1945", 6000);
  await T.sleep(300);
  D.r41gCineAt(4, 1.2); await T.sleep(700);
  const e1 = JSON.parse(JSON.stringify(M().stat.end));
  D.r41gCineAt(5, 1.2); await T.sleep(700);
  const e2 = M().stat.end, h2 = D.r41p5h().stat, seen = D.r41cine().seen;
  for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { D.r41finSkip(); await T.sleep(80); }
  NUM.end = { img, e0, e1, e2, mark: h2.mark - h0.mark, type: h2.type - h0.type, seen: { l4: seen["liberation1945:4"] || 0, l5: seen["liberation1945:5"] || 0 } };
  ck("[P5-M] warm list: 13 ending images ready (8 + taegeuk + 2026 x 2 + semicon + kpop)", img.length === 13 && img.some((s) => /r41_end_semicon_2026\.webp:ready/.test(s)) && img.some((s) => /r41_end_kpop_2026\.webp:ready/.test(s)), img);
  ck("[P5-M] semicon / kpop cuts painted with Ken Burns + ✦ vignette + caption", e1.semicon > e0.semicon && e2.kpop > e1.kpop && NUM.end.mark > 5 && NUM.end.type > 3, NUM.end);
});

X.auto = false;
const fail = R.filter((r) => !r.ok);
return { pass: fail.length === 0, n: R.length, fail: fail.map((f) => f.name), checks: R, num: NUM };
