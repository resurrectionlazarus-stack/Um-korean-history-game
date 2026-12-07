// R41 PHASE 5 QA — final build on the 289-file master art pack + R41-Patch-24 (14 redrawn hero poses · 10 new FX) + R41-Final-Art-30 (P5-E · 1 replaced the dragon FX) + R41-Ending-8 (P5-H · 8 new ending arts + 2 Kim Jwa-jin retouches) = 338 art files + R41-Grand-Finale-26 (P5-K · 15 replaced + 10 new) = 351
//  (+ 12 BGM tracks), the P5-B finish and the P5-C dedicated FX of Wang Geon (ST.5) / Cheok Jun-gyeong (ST.6).
//  A. assets  : all 351 art files are served, byte-exact against MANIFEST and decodable at the listed size · the 24 patch files · 12 BGM · every stage bundle ready
//  B. P5-A    : choreography · gun rigs · cut-ins · boss banners · portraits · props · relics 13 · weapon rewards
//  B2. P5-C   : redrawn poses (measured poseDX · gun rig) · dedicated FX on combo 3 / 4 / 5 · dash · great slash · ultimate · fallbacks
//  C. links   : Yi Seong-gye snipe foreground art · 1945 final commander (own patterns / labels) · Kim Jwa-jin walk · Haengju stone throw
//  D. combat  : combo step tiers 3 / 4 / 5 (hit-stop · shake · ink) · Cheok Jun-gyeong (ST.6) · stage pressure ST.6 / ST.7
//  E. combo   : level-based 3 -> 4 -> 5 unlock · weapon-tier early unlock · resonance · HUD steps · banners
//  F. UI      : skin · K.O. emblem (top right) · centre stage callout (no input block) · popups
//  G. core    : story-mode default · 20 s timeline seal on the two-leg stage · K.O. in the run checkpoint · negotiation cards as DOM buttons
// ARG.step = "a" (default: everything + leaves a leg-2 checkpoint for the resume test) | "b" (run with --nostart on the SAME --profile: auto-resume)
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); return !!ok; };
const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await T.frames(4); await T.sleep(50); try { if (fn()) return true; } catch (e) {} } return false; };
const done = () => ({ pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R });

if (ARG && ARG.step === "b") {
  // ── 자동 이어하기: 앞 실행이 남긴 중단 저장(8번 2부)을 타이틀의 [이어하기]로
  await T.waitFor(() => window.__RELIC_DEV && document.querySelector('[data-testid="library-btn"]'), 60000);
  const D0 = window.__RELIC_DEV;
  await T.waitFor(() => D0.assets.status(1) === "ready", 90000);
  const btn = document.querySelector('[data-testid="resume-btn"]');
  const run = D0.r40().run;
  ck("이어하기: 타이틀에 [이어하기] 버튼 · 화면 번호 STAGE 8(내부 12 = 2부)", !!btn && /STAGE 8/.test(btn.innerText) && !!run && run.stage === 12, { text: btn && btn.innerText.replace(/\s+/g, " "), run: run && { stage: run.stage, ko: run.stats.ko, level: run.stats.level } });
  const cs = btn ? getComputedStyle(btn) : null;
  ck("타이틀 메뉴 스킨(P5-U 메뉴 칸 통일): [이어하기] = 둥근 12px 칸 · 에메랄드 테두리", !!cs && cs.borderRadius === "12px" && /52, 211, 153/.test(cs.borderTopColor), cs && { radius: cs.borderRadius, border: cs.borderTopColor });
  if (btn) btn.click();
  await T.waitFor(() => window.__RELIC && window.__RELIC.player && window.__RELIC.tick > 20, 30000);
  D0.r40noCine(true); D0.r31autoQuiz(true);
  await until(() => D0.r41info().id === 12 && D0.r40art().status === "ready", 60000);
  const I = D0.r41info();
  ck("이어하기: 8번 2부(양요 · 포수)에서 다시 시작 · K.O. 누계 복원", I.id === 12 && I.no === 8 && I.leg === 2 && I.gun === "posu" && (window.__RELIC.stats.ko || 0) === (run ? run.stats.ko : -1), { id: I.id, no: I.no, leg: I.leg, gun: I.gun, ko: window.__RELIC.stats.ko, resumed: !!window.__RELIC.r40resumed });
  await until(() => !!document.querySelector('[data-testid="hud-ko"]'), 6000);
  const koEl = document.querySelector('[data-testid="hud-ko"]');
  ck("이어하기: 우측 상단 K.O. 엠블럼이 복원된 누계를 보여 준다", !!koEl && +koEl.dataset.ko === (window.__RELIC.stats.ko || 0) && (window.__RELIC.stats.ko || 0) > 0, koEl && { ko: koEl.dataset.ko, text: koEl.innerText.replace(/\s+/g, " ") });
  D0.r40reset();
  return done();
}

try { performance.setResourceTimingBufferSize(6000); } catch (e) {}
const P5 = () => D.r41p5();
const B5 = () => D.r41p5b();
const dom = (id) => document.querySelector('[data-testid="' + id + '"]');
const txt = (id) => { const el = dom(id); return el ? el.innerText.replace(/\s+/g, " ").trim() : null; };
const hold = () => { const g = G(); T.clearEnemies(); g.waves = []; g.spawnQ = []; g.waveSpawnCd = 0; };
const dummy = (dx, dz, unit) => { const g = G(), p = g.player; D.r41spawn({ unit: unit || "JP_BAYONET", keepPos: true }, dx, dz); const e = g.enemies[g.enemies.length - 1]; e.hp = e.maxHp = 9e8; e.hitStun = 9999; e.attackCooldown = 9999; e.speed = 0; e.state = "ACTIVE"; e.stateTimer = 0; e.x = p.x + dx; e.z = p.z + dz; return e; };
// _finRot = -1: the next last-hit is the classic one (the finisher otherwise rotates classic -> slam -> lunge between combos)
const reset = () => { const p = G().player; p.attackTimer = 0; p.comboStep = 0; p.comboResetTimer = 0; p.rush = null; p.pendingHit = null; p.cdDash = 0; p._finRot = -1; };

// ═════════ A. 에셋 — 아트 351장(마스터 289 + 패치 24장 − 대체 1 + 최종 30장 + 엔딩 10장 + [P5-K] 그랜드 피날레 25장 − 겹침) + BGM 12곡 ═════════
// MANIFEST files[경로].r41 = 그 바이트가 온 묶음. 패치로 바뀐 14장은 replaces 에 옛 묶음 이름을 남긴다.
const BASE41 = "R41-Ultimate-289", PATCH41 = "R41-Patch-24-DokkaebiBlue", FINAL41 = "R41-Final-Art-30", ENDING41 = "R41-Ending-8", GF41 = "R41-Grand-Finale-26", M22 = "R41-P5M-Final-22", B1 = "R41-P5M-B1-Align-3", P5O = "R41-P5O-HeroGM"; // [P5-O] 골드마스터 영웅 원화 233장(교체만 · MANIFEST r41Was = 앞 표식 · R40 원화 자리 133 = null) // [P5-M] 새 원화 22장(교체 8 + 새 14) + 송상현 정렬 3 // [P5-K] 그랜드 피날레 25장(교체 15 + 새 10) // [P5-H] 엔딩 10장(새 엔딩 원화 8 + 김좌진 atk1 / point R40 리터치 2) // [P5-E] 최종 30장(김좌진 idle = R40 원화 교체 · 왕건 용 FX 는 unify 로 대체되어 지움)
const isArt41 = (e) => e.r41 === BASE41 || e.r41 === PATCH41 || e.r41 === FINAL41 || e.r41 === ENDING41 || e.r41 === GF41 || e.r41 === M22 || e.r41 === B1 || e.r41 === P5O;
const lab41 = (e) => e.r41 === P5O ? e.r41Was : e.r41; // [P5-O] 옛 장부(패치별 장수)는 앞 표식으로 센다
// 패치 24장의 기대값(이름 · 실측 가로 보정 poseDX = idle 몸통 축 − 새 자세의 몸통 가운데)
const P24 = {
  hero: { era3_hero: ["atk_prep", "atk3", "atk4_heavy", "atk5_fin", "air_atk", "ult_cast"], st05_hero: ["atk_prep", "atk3", "atk4_heavy", "atk5_fin", "air_atk", "ult_cast"], st08_yangheonsu: ["atk1"], st10_hongbeomdo: ["hit"] },
  fx: ["r41_fx_wanggeon_combo3", "r41_fx_wanggeon_combo5", "r41_fx_wanggeon_shock", "r41_fx_wanggeon_slash_arc", "r41_fx_cheok_combo3", "r41_fx_cheok_charge", "r41_fx_cheok_cleave", "r41_fx_cheok_spark", "r41_ultfx_cheok_dragonfang"],
  dx: { era3_hero: { atk_prep: 1, atk3: 44, atk4_heavy: 39, atk5_fin: 62, air_atk: -60, ult_cast: 12 }, st05_hero: { atk_prep: 12, atk3: 14, atk4_heavy: 28, atk5_fin: 11, air_atk: -78, ult_cast: 14 }, st08_yangheonsu: { atk1: -2 }, st10_hongbeomdo: { hit: 15 } }
};
const sameDx = (got, want) => !!got && Object.keys(want).every((p) => got[p] === want[p]);
{
  const M = await (await fetch("assets/MANIFEST.json", { cache: "no-store" })).json();
  const F = M.files, R41 = M.r41 || {};
  const art = Object.keys(F).filter((k) => isArt41(F[k]));
  const bgm = Object.keys(F).filter((k) => k.indexOf("assets/bgm/") === 0 && F[k].r41);
  const cat = {}; art.forEach((k) => { const c = k.split("/")[1]; cat[c] = (cat[c] || 0) + 1; });
  const nBase = art.filter((k) => lab41(F[k]) === BASE41).length, pt = art.filter((k) => lab41(F[k]) === PATCH41), fin = art.filter((k) => lab41(F[k]) === FINAL41), end8 = art.filter((k) => lab41(F[k]) === ENDING41);
  const RP = R41.patch || {};
  const p5s = Object.keys(F).filter((k) => F[k].r41 === "R41-P5S-Relic-FX-15"); // [P5-S] 성물 발동 원화 15장(옛 R41 아트 506 묶음 밖 · 장부에는 더해진다)
  const gf = art.filter((k) => lab41(F[k]) === GF41), m22 = art.filter((k) => lab41(F[k]) === M22), b1 = art.filter((k) => lab41(F[k]) === B1), o5 = art.filter((k) => F[k].r41 === P5O);
  ck("MANIFEST: R41 아트 506장(옛 장부 373 = 마스터 289 중 265 · 패치 24장 중 23 · 최종 30장 중 29 · [P5-H] 엔딩 10장 중 9 · [P5-K] 그랜드 피날레 22장 · [P5-M] 새 원화 22 + 송상현 정렬 3 + [P5-O] R40 영웅 원화 리터치 133 · P5-O 교체 233) · 리터치 162 · BGM 12곡 · [P5-S] 성물 발동 원화 15장(새 파일 → 장부 아트 521 · 새 파일 359 · 패치 331 = 교체 253 + 새 78) · [v1.0] 타이틀 곡 1 · 전체 1126", art.length === 506 && o5.length === 233 && art.filter((k) => lab41(F[k]) == null).length === 133 && nBase === 265 && pt.length === 23 && fin.length === 29 && end8.length === 9 && gf.length === 22 && m22.length === 22 && b1.length === 3 && bgm.length === 12 && R41.art === 521 && R41.artNew === 359 && p5s.length === 15 && R41.retouched === 162 && R41.bgm === 12 && RP.files === 331 && RP.replaced === 253 && RP.added === 78 && RP.base === 289 && Object.keys(F).length === R41.totalFiles && R41.totalFiles === 1126 && cat.fx === 48 && cat.hero === 259 && cat.cine === 47 && cat.npc === 3 && !F["assets/fx/r41_ultfx_wanggeon_dragon.webp"], { art: art.length, p5s: p5s.length, ledger: { art: R41.art, artNew: R41.artNew, total: R41.totalFiles }, base: nBase, patch: pt.length, bgm: bgm.length, total: Object.keys(F).length, cat, r41patch: RP });
  // the 24 patch files by name: 14 redrawn hero poses (they replace 289-pack files) + 10 new FX (no predecessor)
  const wantHero = []; Object.keys(P24.hero).forEach((a) => P24.hero[a].forEach((p) => wantHero.push("assets/hero/" + a + "_" + p + ".webp")));
  const wantFx = P24.fx.map((n) => "assets/fx/" + n + ".webp");
  const rep = pt.filter((k) => F[k].replaces === BASE41).sort(), add = pt.filter((k) => !F[k].replaces).sort();
  ck("패치 24장의 이름: 교체 = 김유신 6 · 왕건 6 · 양헌수 atk1 · 홍범도 hit / 추가 = 왕건 FX 4(용 FX 는 P5-E 에서 unify 로 대체) · 척준경 FX 5", rep.join() === wantHero.slice().sort().join() && add.join() === wantFx.slice().sort().join() && wantFx.every((k) => F[k].kind === "fx" && F[k].alpha === true) && wantHero.every((k) => F[k].kind === "hero" && (F[k].groundY === 470 || F[k].pose === "air_atk" && F[k].groundY === null)), { replaced: rep.length, added: add.map((k) => k.split("/").pop()) });
  // every one of the 351: HTTP 200 · body length = MANIFEST bytes · decodes · decoded size = MANIFEST size
  const bad = []; let ok = 0, bytes = 0;
  const one = async (k) => {
    try {
      const r = await fetch(k, { cache: "no-store" });
      if (!r.ok) { bad.push(k + " http " + r.status); return; }
      const b = await r.blob();
      if (b.size !== F[k].bytes) { bad.push(k + " bytes " + b.size + " != " + F[k].bytes); return; }
      const im = await createImageBitmap(b);
      const sz = im.width + "x" + im.height; im.close();
      if (F[k].size && String(F[k].size).replace(/[\[\], ]+/g, "x").replace(/^x|x$/g, "") !== sz) { bad.push(k + " size " + sz + " != " + F[k].size); return; }
      ok++; bytes += b.size;
    } catch (e) { bad.push(k + " " + String(e).slice(0, 60)); }
  };
  for (let i = 0; i < art.length; i += 6) await Promise.all(art.slice(i, i + 6).map(one));
  ck("506장 전부: 요청 200 · 바이트 = MANIFEST · 디코딩 성공 · 크기 = MANIFEST", ok === 506 && !bad.length, { ok, mb: +(bytes / 1048576).toFixed(2), bad: bad.slice(0, 6) });
  // the patch files once more on their own: alpha really present (transparent corner) and the art sits where the metadata says (bottomOpaqueY)
  const pbad = [];
  for (const k of pt) {
    try {
      const im = await createImageBitmap(await (await fetch(k, { cache: "no-store" })).blob());
      const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); im.close();
      const d = x.getImageData(0, 0, c.width, c.height).data;
      let bottom = -1;
      for (let y = c.height - 1; y >= 0 && bottom < 0; y--) for (let q = 0; q < c.width; q++) if (d[(y * c.width + q) * 4 + 3] > 24) { bottom = y; break; }
      if (d[3] > 8 || d[(c.width - 1) * 4 + 3] > 8) pbad.push(k + " corner not transparent");
      else if (typeof F[k].bottomOpaqueY === "number" && Math.abs(bottom - F[k].bottomOpaqueY) > 3) pbad.push(k + " bottom " + bottom + " != " + F[k].bottomOpaqueY);
      c.width = c.height = 0;
    } catch (e) { pbad.push(k + " " + String(e).slice(0, 50)); }
  }
  ck("패치 24장: 투명 바탕(알파) · 아래 끝 = 메타데이터(영웅 12장은 접지선 469 / 470)", !pbad.length, { checked: pt.length, bad: pbad.slice(0, 6) });
  const bbad = [];
  for (const k of bgm) { try { const r = await fetch(k, { method: "HEAD", cache: "no-store" }); if (!r.ok || +r.headers.get("content-length") !== F[k].bytes) bbad.push(k + " " + r.status + " " + r.headers.get("content-length")); } catch (e) { bbad.push(k + " " + String(e).slice(0, 40)); } }
  ck("BGM 12곡: 요청 200 · 길이 = MANIFEST", !bbad.length, { bgm: bgm.map((k) => k.split("/").pop()), bad: bbad });
  // P5-C: the patch delivers the Hong Beom-do hit pose with its head and the Yang Heon-su aim pose with its fore-arm -> the two bake-time pastes (fix) are gone
  ck("총기 리그 4인 · 실측 poseDX 9 · 굽기 보정(erase 5 · fix 0 — [P5-O] 홍범도 atk1 / atk2 · 어재연 atk1 파편은 원화에서 지움) · 보폭 동기", Object.keys(R41.gun || {}).length === 4 && Object.keys(R41.poseDX || {}).length === 9 && Object.keys(R41.erase || {}).length === 5 && Object.keys(R41.fix || {}).length === 0 && !!(R41.sync && R41.sync.st04_hero), { gun: Object.keys(R41.gun || {}), fix: Object.keys(R41.fix || {}) });
  const PD = R41.poseDX || {}, GN = R41.gun || {};
  ck("교체된 14장의 파생 수치: poseDX(김유신 · 왕건 · 양헌수 atk1 · 홍범도 hit) = 다시 읽은 몸통 축", Object.keys(P24.dx).every((a) => sameDx(PD[a], P24.dx[a])), { era3: PD.era3_hero, st05: PD.st05_hero, yang: PD.st08_yangheonsu && PD.st08_yangheonsu.atk1, hong: PD.st10_hongbeomdo && PD.st10_hongbeomdo.hit });
  const ya = F["assets/hero/st08_yangheonsu_atk1.webp"], hb = F["assets/hero/st10_hongbeomdo_hit.webp"];
  const fy = GN.st08_yangheonsu && GN.st08_yangheonsu.frames.atk1, fh = GN.st10_hongbeomdo && GN.st10_hongbeomdo.frames.hit;
  ck("총기 gx / gy 정합: 홍범도 hit = 패치 메타(254, 223) 그대로 · 양헌수 atk1 = 다시 잰 방아쇠 손(242, 143 — 몸이 10px 옮겨졌다)", !!fy && !!fh && ya.gx === 271 && ya.gy === 194 && hb.gx === 254 && hb.gy === 223 && fh[0] === hb.gx && fh[1] === hb.gy && GN.st10_hongbeomdo.src.hit === "manifest" && fy[0] === 242 && fy[1] === 143 && GN.st08_yangheonsu.src.atk1 === "hand", { yang: fy, hong: fh, meta: [ya.gx, ya.gy, hb.gx, hb.gy] });
}
// 스테이지 묶음 12개(내부 id): 원화 준비 · 주인공 · HUD 초상화 · '임시 원화' 표기 없음(새 원화가 온 인물)
{
  const rows = [];
  for (const st of [1, 2, 3, 4, 5, 6, 7, 11, 12, 8, 9, 10]) {
    const r = await Q.stage(st); await T.ticks(12); await T.frames(4);
    const s = P5(), I = D.r41info();
    rows.push({ st, no: I.no, art: r.art, hero: s.hero ? s.hero.name : null, poses: s.hero ? s.hero.poses : 0, face: s.face, title: (D.r41texts().heroTitle || "") });
  }
  const badRows = rows.filter((r) => r.art !== "ready" && r.st !== 1 || !r.face || r.st >= 2 && !r.hero);
  ck("12개 스테이지 묶음: 원화 ready · 주인공 원화 · HUD 초상화", !badRows.length && rows.length === 12, rows.map((r) => r.st + ":" + r.art + ":" + r.hero + ":" + r.poses + ":" + r.face));
  ck("새 원화가 온 주인공에 '임시 원화' 표기 없음(양헌수 · 어재연 · 홍범도 · 김원봉)", rows.filter((r) => [12, 9, 10].includes(r.st)).every((r) => !/임시/.test(r.title)), rows.filter((r) => [12, 9, 10].includes(r.st)).map((r) => r.title));
}

// ═════════ B. P5-A 연결(회귀) ═════════
{
  const watch = async (n, taps, key) => { const L = []; for (let i = 0; i < n; i++) { if (taps && i % taps === 0) T.tap(key || "j"); await T.ticks(1); await T.frames(1); const f = G().player._assetFrame; if (f && L[L.length - 1] !== f) L.push(f); } return L; };
  await Q.stage(3); Q.deployHero(3); await T.ticks(20); await T.frames(6);
  let s = P5();
  ck("ST.3 주인공(김유신): 새 자세 6장 포함 18자세 · 안무 · 실측 poseDX(패치로 다시 그린 6장 = 다시 읽은 값)", s.rig && s.hero && s.hero.choreo && s.hero.poses >= 18 && sameDx(s.hero.poseDX, P24.dx.era3_hero), s.hero);
  const f3 = await watch(120, 14);
  ck("ST.3 콤보 자세: atk_prep → atk3 → atk4_heavy → atk5_fin 이 실제로 그려진다", ["atk_prep", "atk3", "atk4_heavy", "atk5_fin"].every((n) => f3.includes(n)), f3);
  ck("ST.3 콤보 FX 원화 4종 준비 · 그려짐", ["r41_fx_combo3_arc", "r41_fx_combo4_spin", "r41_fx_combo4_cross", "r41_fx_combo5_crater"].every((n) => P5().fx.includes(n)) && P5().cfx > 0, { cfx: P5().cfx, fx: P5().fx });
  D.r41ult(); await T.ticks(50); await T.frames(8);
  ck("ST.3 필살: 컷인 원화 · 대형 수묵 FX", P5().cutins >= 1 && P5().ultDrawn > 0, { cutins: P5().cutins, ultDrawn: P5().ultDrawn });
  await Q.stage(9); Q.deployHero(2); await T.ticks(20); await T.frames(6);
  const f9 = await watch(60, 16);
  s = P5();
  // P5-C: the patched hit art carries its own head -> it is no longer patched at bake time ("fix"); the stray head inside atk1 is still erased
  ck("ST.10 홍범도: 총기 리그(18자세 · 분리 총기 3등급) · 총구 원점 · 굽기 보정([P5-O] atk1 파편은 원화에서 지워 실행 중 지우기 없음 · hit 는 온전한 새 원화라 붙이기 없음)", s.hero && s.hero.name === "st10_hongbeomdo" && s.hero.gun && s.hero.tiers === 3 && s.hero.poses === 18 && s.gun.n > 0 && s.muz && s.muz.rig && f9.includes("atk1") && s.fixed["assets/hero/st10_hongbeomdo_atk1.webp"] === undefined && s.fixed["assets/hero/st10_hongbeomdo_hit.webp"] === undefined && !Object.values(s.fixed).includes("fix"), { hero: s.hero && s.hero.name, gun: s.gun.n, muz: s.muz, frames: f9, fixed: s.fixed });
  { // the redrawn hit pose on screen: body shifted by the re-read poseDX, the slung rifle at the patch gx / gy (254, 223) tilted 24 deg
    const p = G().player; p._r31pose = { name: "hit", until: G().tick + 30, lift: 0 }; await T.ticks(4); await T.frames(4);
    const L = P5().gun.last || {};
    ck("ST.10 홍범도 hit(새 원화): 그려짐 · poseDX +15 · 총 = MANIFEST gx / gy(254, 223) · 24°", p._assetFrame === "hit" && P5().hero.poseDX.hit === 15 && L.pose === "hit" && L.src === "manifest" && L.at && L.at[0] === 254 && L.at[1] === 223 && L.at[2] === 24 && L.hidden === false, { frame: p._assetFrame, dx: P5().hero.poseDX.hit, last: L });
    p._r31pose = null; await T.ticks(2);
  }
  await Q.stage(10); Q.deployHero(2); await T.ticks(20); await T.frames(6);
  await watch(60, 12);
  s = P5();
  ck("ST.11 김원봉: 쌍권총 = [P5-O] 그림에 그려진 모젤 두 자루(분리 총기 숨김) · 무기 보상 = 모젤 / 의열 폭탄 · 성물 13종", s.hero && s.hero.gun && s.gun.hidden > 0 && s.gun.last && s.gun.last.actor === "st11_kimwonbong" && s.gun.last.hidden === true && s.reward[0] === "st11_w_t2_mauser" && s.reward[1] === "st11_w_t3_uibomb_dual" && s.relics === 13, { dual: s.gun.dual, hidden: s.gun.hidden, last: s.gun.last, reward: s.reward, relics: s.relics });
  await Q.stage(12); Q.deployHero(1); await T.ticks(30); await T.frames(8);
  s = P5();
  ck("ST.8 2부: 양헌수 초상화 · 프롭 원화 · 개틀링 통째 스왑 준비", s.face === "st08_yangheonsu" && s.hero && s.hero.name === "st08_yangheonsu" && Object.values(s.img).filter((v) => v === "ready").length >= 6, { face: s.face, img: s.img });
  ck("HUD 초상화 DOM: 주인공 · 단비", /portrait_st08_yangheonsu/.test((dom("hud-face") || {}).src || "") && /portrait_danbi_/.test((dom("hud-danbi") || {}).src || ""), { face: (dom("hud-face") || {}).src, danbi: (dom("hud-danbi") || {}).src });
  { // P5-C: the redrawn standing-aim pose (atk1) — complete fore-arm in the art itself, the rifle in the re-measured trigger hand
    hold(); reset(); await T.ticks(4); T.tap("j"); let seen = null;
    for (let i = 0; i < 14 && !seen; i++) { await T.ticks(1); await T.frames(1); const L = P5().gun.last; if (L && L.pose === "atk1") seen = L; }
    s = P5();
    ck("ST.8 2부 양헌수 atk1(새 원화): 그려짐 · poseDX −2 · 총 = 다시 잰 방아쇠 손(242, 143) · 앞팔 붙이기 없음", !!seen && seen.src === "hand" && seen.at[0] === 242 && seen.at[1] === 143 && seen.hidden === false && s.hero.poseDX.atk1 === -2 && s.fixed["assets/hero/st08_yangheonsu_atk1.webp"] === undefined && s.fixed["assets/hero/st08_yangheonsu_atk2.webp"] === "erase", { seen, dx: s.hero.poseDX.atk1, fixed: s.fixed });
  }
}

// ═════════ B2. P5-C — 왕건(ST.5) · 척준경(ST.6) 전용 FX 10장 ═════════
{
  const C5 = () => D.r41p5c();
  const seen = (n) => (D.r40artSeen().fx[n] || 0);
  const drawnAll = (L) => L.every((n) => (C5().drawn[n] || 0) > 0);
  const lone = async (st, lv, tier) => { await Q.stage(st); T.safe(true, true); Q.deployHero(tier); G().stats.level = lv; await T.ticks(20); hold(); const p = G().player; p.x = Math.max(360, T.meta().zoneTrig[0] - 420); p.z = 440; p.facing = 1; reset(); G().special = null; G().stats.combo = 0; await T.ticks(6); D.r41hfxReset(); };
  const frames = {};
  const run = async (n, each) => { for (let i = 0; i < n; i++) { await T.ticks(1); await T.frames(1); const f = G().player._assetFrame; if (f) frames[f] = (frames[f] || 0) + 1; if (each && each(i)) break; } };
  const press = async (n, gap) => { for (let i = 0; i < n; i++) { T.tap("j"); await run(i < 3 ? gap : gap + 6); } };

  // ── 왕건(ST.5 · 내부 5)
  await lone(5, 12, 3);
  let c = C5(), s = P5();
  const W = { arc: "r41_fx_wanggeon_combo3", heavy: "r41_fx_wanggeon_slash_arc", fin: "r41_fx_wanggeon_combo5", shock: "r41_fx_wanggeon_shock", ult: "r41_ultfx_wanggeon_unify" }; // [P5-E] 용 배제 — 천명 · 고려 개국 대참격
  ck("ST.5 왕건: 전용 FX 5장이 스테이지 묶음에 구워짐(표 · 크기) · 빌려 쓰던 4시대 FX 는 바꿔 끼움(swap)", c.who === "wanggeon" && c.swap === true && ["arc", "heavy", "fin", "shock", "ult"].every((k) => c.loaded.includes(k) && c.on.includes(k) && c.table[k] === W[k]) && Object.values(W).every((n) => s.fx.includes(n) && c.view[n] > 0) && c.stageFx.includes("r41_ultfx_gyeonhwon_tiger"), { loaded: c.loaded, fx: s.fx, view: c.view });
  ck("ST.5 왕건: 패치로 다시 그린 6자세의 poseDX = 다시 읽은 값(18자세 · 안무)", s.hero && s.hero.name === "st05_hero" && s.hero.choreo && s.hero.poses >= 18 && sameDx(s.hero.poseDX, P24.dx.st05_hero), s.hero && s.hero.poseDX);
  const a0 = c.artFx, arc0 = seen("r41_fx_combo3_arc"), spin0 = seen("r41_fx_combo4_spin"), crater0 = seen("r41_fx_combo5_crater");
  for (const k of Object.keys(frames)) delete frames[k];
  await press(3, 15); await run(4);
  c = C5();
  ck("ST.5 3단: 전용 초승달 호(wanggeon_combo3)가 그려진다 · 공통 호 · 갑옷 쪼개기 원화는 나오지 않는다", c.put.arc === 1 && drawnAll([W.arc]) && seen("r41_fx_combo3_arc") === arc0 && c.swapped.cleave === 1 && c.artFx === a0 && (frames.atk3 || 0) > 0 && (frames.atk_prep || 0) > 0, { put: c.put, drawn: c.drawn, swapped: c.swapped, frames: Object.keys(frames) });
  T.tap("j"); await run(22);
  c = C5();
  ck("ST.5 4단 = 대참격: 겹 참격(slash_arc)은 몸 앞쪽에 · 발밑 충격 고리(shock) · 공통 회전 고리 없음", c.put.heavy >= 1 && c.put.shock >= 1 && drawnAll([W.heavy, W.shock]) && seen("r41_fx_combo4_spin") === spin0 && (frames.atk4_heavy || 0) > 0, { put: c.put, drawn: c.drawn });
  T.tap("j"); let finLive = null;
  await run(90, () => { if (!finLive) finLive = C5().live.find((f) => f.name === W.fin) || null; return (C5().put.fin || 0) > 0 && !!finLive && (frames.atk5_fin || 0) > 2; });
  await run(8);
  c = C5();
  ck("ST.5 5단 마무리: 땅을 가르는 호(wanggeon_combo5 — 갈라진 땅을 바닥에 맞춤 ay 0.74) · 공통 크레이터 없음 · atk5_fin 자세", c.put.fin === 1 && drawnAll([W.fin]) && !!finLive && finLive.ay === 0.74 && finLive.mode === 2 && seen("r41_fx_combo5_crater") === crater0 && (frames.atk5_fin || 0) > 0, { put: c.put, live: finLive, frames: Object.keys(frames) });
  ck("ST.5 질풍연참의 시작: 칼날 폭풍(4시대 원화) 대신 겹 참격 + 충격 고리", c.swapped.storm === 1 && c.artFx === a0, { swapped: c.swapped, artFx: c.artFx - a0 });
  // 돌진: 겹 참격이 몸을 따라간다 + 닿는 자리의 충격 고리(충차 원화 없음)
  await run(150); hold(); reset(); G().special = null; await T.ticks(4); D.r41hfxReset();
  { const p = G().player, x0 = p.x; T.tap("k"); await T.ticks(1);
    const l0 = C5().live.find((f) => f.name === W.heavy && f.fol); const d0 = l0 ? l0.x - p.x : null;
    await T.ticks(2); await T.frames(2);
    const l1 = C5().live.find((f) => f.name === W.heavy && f.fol); const d1 = l1 ? l1.x - p.x : null;
    await run(12);
    c = C5();
    ck("ST.5 돌진: 겹 참격이 몸을 따라가고(간격 유지) 닿는 자리에 충격 고리 · 충차(4시대 원화) 없음", c.put.heavy === 1 && c.put.shock === 1 && c.swapped.ram === 1 && c.artFx === a0 && !!l0 && !!l1 && Math.abs(d0 - d1) <= 1 && Math.abs(d0 - 128) <= 1 && p.x - x0 > 120 && drawnAll([W.heavy, W.shock]), { put: c.put, gap: [d0, d1], moved: Math.round(p.x - x0), swapped: c.swapped }); }
  // 필살: 천명(unify · 견훤이 없을 때는 천명만) — 청룡 원화 · 맹호는 나오지 않는다
  await run(60); reset(); D.r41hfxReset(); const u0 = P5().ultDrawn;
  D.r41ult(); let ultName = null;
  await run(64, () => { ultName = ultName || C5().ultArt; return false; });
  c = C5();
  ck("ST.5 필살: 대형 FX = 천명(wanggeon_unify · 몸 뒤 층에 그려짐) · 청룡 원화 없음 · ult_cast 자세 · 견훤이 없으면 맹호 없음", ultName === W.ult && c.put.ult === 1 && !c.put.ult2 && c.ult.join() === W.ult && (c.drawn[W.ult] || 0) > 10 && P5().ultDrawn > u0 && c.swapped.dragon === 1 && c.artFx === a0 && (frames.ult_cast || 0) > 0 && c.put.shock >= 1, { ultName, put: c.put, ult: c.ult, drawn: c.drawn[W.ult], frames: Object.keys(frames) });
  // 일리천(최종막): 견훤이 고려군 앞에 선다 → 천명 + 맹호(합격)
  await run(140); await T.engage(3); await T.ticks(40); hold(); reset(); D.r41hfxReset();
  const gy = D.r41allies().find((a) => a.kind === "gyeon");
  D.r41ult(); let two = null;
  await run(80, () => { const q = C5(); if (q.ultArt2) two = q.ultArt2; return false; });
  c = C5();
  ck("ST.5 최종막: 견훤이 곁에 있으면 천명 뒤에 맹호(gyeonhwon_tiger)가 잇는다(둘째 칸)", !!gy && two === "r41_ultfx_gyeonhwon_tiger" && c.put.ult === 1 && c.put.ult2 === 1 && c.ult.join() === W.ult + ",r41_ultfx_gyeonhwon_tiger" && (c.drawn[W.ult] || 0) > 10 && (c.drawn["r41_ultfx_gyeonhwon_tiger"] || 0) > 10, { ally: gy && gy.kind, two, put: c.put, drawn: c.drawn });
  hold();

  // ── 척준경(ST.6 · 내부 6)
  await lone(6, 12, 3);
  c = C5(); s = P5();
  const K = { arc: "r41_fx_cheok_combo3", charge: "r41_fx_cheok_charge", cleave: "r41_fx_cheok_cleave", spark: "r41_fx_cheok_spark", ult: "r41_ultfx_cheok_dragonfang" };
  ck("ST.6 척준경: 전용 FX 5장이 스테이지 묶음에 구워짐 · 4시대 원화 FX 는 그대로 함께 쓴다(swap 아님)", c.who === "cheok" && c.swap === false && ["arc", "charge", "cleave", "spark", "ult"].every((k) => c.loaded.includes(k) && c.on.includes(k) && c.table[k] === K[k]) && Object.values(K).every((n) => s.fx.includes(n) && c.view[n] > 0), { loaded: c.loaded, fx: s.fx });
  const b0 = c.artFx, arcK = seen("r41_fx_combo3_arc"), sparkK = seen("r40_hit_spark");
  for (const k of Object.keys(frames)) delete frames[k];
  dummy(96, 0, "KHITAN_INF");
  await press(3, 13); await run(12);
  c = C5();
  ck("ST.6 3단(P5-D 절제): 전용 호(cheok_combo3) 한 장 · 연속 베기는 원화를 더 얹지 않음 · 갑옷 쪼개기(4시대 원화) 없음", c.put.arc === 1 && !c.put.cleave && drawnAll([K.arc]) && seen("r41_fx_combo3_arc") === arcK && c.artFx === b0 && Object.keys(c.swapped).length === 0 && (frames.cleave_hit || 0) > 0, { put: c.put, artFx: c.artFx - b0, frames: Object.keys(frames) });
  ck("ST.6 강타 섬광: 전용 섬광(cheok_spark · 가산)이 공통 섬광(r40_hit_spark)을 대신한다", (c.put.hit || 0) >= 1 && seen("r40_hit_spark") === sparkK && drawnAll([K.spark]), { hit: c.put.hit, common: seen("r40_hit_spark") - sparkK });
  T.tap("j"); await run(20);
  c = C5();
  ck("ST.6 4단 = 대참격(P5-D 절제): 도깨비불 대참격 한 장(몸 앞쪽)", c.put.cleave === 1 && (c.seen[K.cleave] || 0) >= 1, { put: c.put });
  // 돌진 = 선봉 돌파: 관통(charge)이 몸 앞에 붙어 나가고, 2격에 한 번 더 + 섬광
  await run(140, () => !(G().player.attackTimer > 0) && !G().player.rush); hold(); reset(); G().special = null; await T.ticks(4); D.r41hfxReset();
  for (let i = 0; i < 2; i++) dummy(230 + i * 70, 0, "KHITAN_INF");
  { const p = G().player, x0 = p.x; T.tap("k"); await T.ticks(1);
    const l0 = C5().live.find((f) => f.name === K.charge && f.fol); const d0 = l0 ? l0.x - p.x : null;
    await T.ticks(2); await T.frames(2);
    const l1 = C5().live.find((f) => f.name === K.charge && f.fol); const d1 = l1 ? l1.x - p.x : null;
    await run(24);
    c = C5();
    ck("ST.6 돌진(P5-D 절제): 관통(cheok_charge) 한 장이 몸을 따라감 · 2격은 원화 없이 타격만 · 충차(4시대 원화) 없음", c.put.charge === 1 && !!l0 && !!l1 && Math.abs(d0 - d1) <= 1 && Math.abs(d0 - 132) <= 1 && p.x - x0 > 190 && drawnAll([K.charge]) && c.artFx === b0 && B5().cheok.ramHits >= 1, { put: c.put, gap: [d0, d1], moved: Math.round(p.x - x0), ramHits: B5().cheok.ramHits }); }
  // 필살 = 청룡 승천 3연파: 대형 FX 는 용아(dragonfang) — 청룡 원화는 겹치지 않는다(5단 · 일섬의 청룡은 그대로)
  await run(60); hold(); reset(); D.r41hfxReset(); const b1 = C5().artFx, pu0 = B5().cheok.pulses;
  for (let i = 0; i < 2; i++) dummy(120 + i * 60, 0, "KHITAN_INF");
  D.r41ult(); let ultK = null;
  await run(80, () => { ultK = ultK || C5().ultArt; return false; });
  c = C5();
  ck("ST.6 필살: 대형 FX = 용아(cheok_dragonfang · 몸 뒤 층) · 청룡 원화 겹침 없음 · 파동마다 섬광 · 필살 자세([P5-K] 새 ult_cast 원화 또는 dragon_stance)", ultK === K.ult && c.put.ult === 1 && c.ult.join() === K.ult && (c.drawn[K.ult] || 0) > 10 && c.artFx === b1 && B5().cheok.pulses - pu0 >= 3 && (c.put.spark || 0) >= 3 && ((frames.dragon_stance || 0) + (frames.ult_cast || 0)) > 0, { ultK, frames, put: c.put, drawn: c.drawn[K.ult], pulses: B5().cheok.pulses - pu0, artFx: c.artFx - b1 });
  hold();

  // ── 전용 FX 표가 없는 스테이지는 그대로(공통 FX) · 총기 스테이지에는 닿지 않는다
  await lone(3, 12, 3);
  c = C5();
  const arc3 = seen("r41_fx_combo3_arc");
  await press(3, 15); await run(4);
  ck("대조(ST.3): 전용 FX 표 없음 → 공통 호(r41_fx_combo3_arc)를 그대로 쓴다", c.who === null && c.loaded.length === 0 && c.on.length === 0 && seen("r41_fx_combo3_arc") === arc3 + 1 && Object.keys(C5().put).length === 0, { who: c.who, common: seen("r41_fx_combo3_arc") - arc3, put: C5().put });
  hold(); reset();
}

// ═════════ C. 미구현 연결 4건 ═════════
// C1. 행주 백성 투석
{
  await Q.stage(7); Q.deployHero(1); T.safe(true, true);
  const s0 = B5().stone;
  await T.engage(2);
  const seen = {}; let maxAir = 0;
  await T.ticks(520, () => { for (const a of D.r41allies()) if (a.kind === "women") seen[a.pose] = 1; maxAir = Math.max(maxAir, B5().stones); return B5().stone.hits - s0.hits >= 2; });
  await T.frames(6);
  const s1 = B5().stone;
  ck("ST.7 3막 행주: 백성이 돌을 던진다(포물선 투사체 · atk 자세)", s1.thrown - s0.thrown >= 2 && maxAir >= 1 && seen.atk === 1, { thrown: s1.thrown - s0.thrown, maxAir, seen });
  ck("투석이 닿는 순간 피해 · 그려짐", s1.hits - s0.hits >= 1 && s1.drawn > s0.drawn, { hits: s1.hits - s0.hits, drawn: s1.drawn - s0.drawn });
}
// C2. 김좌진 walk
{
  await Q.stage(9); Q.deployHero(2); T.safe(true, true);
  await T.engage(2); await T.ticks(40);
  const poses = {}; let ent = null;
  for (let i = 0; i < 420; i++) { await T.ticks(1); const e = (G().r40ents || []).find((q) => q.role === "kjj"); if (e) { ent = e; poses[e.pose] = (poses[e.pose] || 0) + 1; } if (i === 200) { hold(); G().player.x += 420; } }
  const J = D.r41kjj() || {};
  ck("ST.10 김좌진: 이동할 때 walk 자세(원화)가 실제로 쓰인다", !!ent && (poses.walk || 0) >= 8 && (J.walk || 0) >= 8, { poses, walk: J.walk, shots: J.shots });
  ck("김좌진: 사격 = shoot · 지휘 = point 자세 유지", (poses.shoot || 0) > 0 || (J.shots || 0) === 0, { poses, volleys: J.volleys });
}
// C3. 1945 최종 사령관
{
  await Q.stage(10); Q.deployHero(2); T.safe(true, true); G().stats.level = 21;
  await Q.toBoss(); await T.ticks(200); await T.frames(6);
  const g = G();
  let f = B5().f45;
  const MECH = ["smash", "laser360", "mg", "bombard", "charge", "laser"];
  ck("ST.11 최종 사령관: 전용 패턴 목록(기갑 대장군 패턴 없음) · 예고 문구 표", f.on && Array.isArray(f.pat) && f.pat.length >= 4 && f.pat.every((p) => /^f45/.test(p)) && !f.pat.some((p) => MECH.includes(p)) && f.labels && f.labels.f45slash === "군도 일섬(一閃)!", { pat: f.pat, phase: f.phase, labels: f.labels });
  ck("HUD 보스명 = 조선총독부 최종 사령관", /사령관/.test(String(T.bossHud() || "")), T.bossHud());
  const seenLabel = {}, seenFx = {};
  const run = async (pat, n) => { D.r41f45(pat); for (let i = 0; i < n; i++) { await T.ticks(1); for (const t of B5().f45.tele) { if (t.label) seenLabel[t.label] = 1; seenFx[t.fx] = 1; } } };
  const p0 = Object.assign({}, B5().f45.pose);
  await run("f45slash", 60); await run("f45cross", 76); await run("f45aim", 90); await run("f45shell", 96); await run("f45burst", 90); await run("f45dash", 150); await run("f45search", 130);
  f = B5().f45;
  const want = ["군도 일섬(一閃)!", "십자 참격!", "권총 조준 사격!", "포격 요청 — 착탄 주의!", "흑적 폭주(黑赤暴走)!", "탐조등 제압 사격!"];
  ck("전용 예고 문구 6종이 실제 예고에 붙는다", want.every((w) => seenLabel[w]), Object.keys(seenLabel));
  ck("예고 문구에 기갑 대장군의 것이 없다(해머 · 광선 · 기관총)", !Object.keys(seenLabel).some((l) => /해머|광선|기관총|공성 포격/.test(l)), Object.keys(seenLabel));
  ck("전용 연출(f45slash · f45shot · f45burst) 실행 · 전용 자세(slash · gun · burst) 사용", f.fx >= 4 && ["f45slash", "f45shot", "f45burst"].every((k) => seenFx[k]) && ["slash", "gun", "burst"].every((k) => (f.pose[k] || 0) > (p0[k] || 0)), { fx: f.fx, seenFx: Object.keys(seenFx), pose: f.pose });
  const log = (g.bossPatternLog || []).slice(-12);
  ck("보스 패턴 기록: 전용 패턴만", log.length >= 7 && log.every((p) => /^f45/.test(p)), log);
  // 2페이즈 전환: 문구 · 패턴 목록
  const b = g.boss; b.hp = b.maxHp * 0.6; b.phaseInv = 0;
  await T.ticks(8); await T.frames(8); await T.sleep(120);
  const toast = T.toast() || "";
  f = B5().f45;
  ck("2페이즈: 전용 배너 · 대사(장갑 · 기총소사 문구 없음) · 2페이즈 패턴 목록", f.phase === 2 && /서치라이트/.test(toast) && !/장갑|기총소사|동력로/.test(toast) && f.pat.includes("f45search") && f.pat.includes("f45shell"), { phase: f.phase, toast, pat: f.pat });
  b.hp = b.maxHp * 0.3; b.phaseInv = 0;
  await T.ticks(8); await T.frames(8); await T.sleep(120);
  const toast3 = T.toast() || "";
  f = B5().f45;
  ck("3페이즈: 흑적 폭주 배너 · 패턴 목록", f.phase === 3 && /흑적 폭주/.test(toast3) && !/광선|동력로/.test(toast3) && f.pat.includes("f45burst"), { phase: f.phase, toast: toast3, pat: f.pat });
  T.clearEnemies(); g.bossActive = false; g.boss = null; g.bossTele = [];
}
// C4. 이성계 저격 전경 원화
{
  await Q.stage(6); Q.deployHero(2); await T.ticks(20);
  D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(260); await T.frames(4);
  const n0 = B5().snipe.n;
  const started = D.r40cine("ending");
  for (let i = 0; i < 60 && !(D.r40cineState().snipe); i++) { D.r40cineNext(); await T.sleep(120); await T.frames(2); }
  await T.waitFor(() => D.r40cineState().snipe && D.r40cineState().snipe.phase === "run", 8000);
  await T.sleep(500); await T.frames(4);
  const a = B5().snipe;
  ck("ST.6 저격: 전경이 원화(조준 · [P5-M] 당김 draw1 ~ 3)로 그려진다 — 코드 실루엣 대체", started === true && a.n > n0 && ["aim", "draw1", "draw2", "draw3"].includes(a.last) && P5().img["r41_snipe_ysg_aim.webp"] === "ready" && P5().img["r41_snipe_ysg_fire.webp"] === "ready", { started, n: a.n - n0, last: a.last });
  ck("화살의 출발점 = 원화의 활(옛 실루엣 자리 300, 330 아님)", Math.abs(a.at.x - 300) > 20 && a.at.x > 300 && a.at.x < 420, a.at);
  const res = D.r40snipePress(10.05);
  await T.sleep(420); await T.frames(4);
  const c = B5().snipe;
  ck("명중 판정 그대로 · 발사 뒤 원화(fire)로 바뀐다", res === "perfect" && c.last === "fire" && c.n > a.n, { res, last: c.last });
  for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { D.r40cineSkip(); await T.sleep(150); await T.frames(4); }
  D.r40noCine(true); D.r31autoQuiz(true); await T.sleep(200);
}

// ═════════ D. 전투 — 콤보 단수별 타격 · 척준경 · 스테이지 압박 ═════════
// D1. 콤보 3 · 4 · 5단 타격 계층
{
  await Q.stage(3); T.safe(true, true); Q.deployHero(3); G().stats.level = 12; // Lv.12 + TI.3 = 5단 · 공명
  await T.engage(0); await T.ticks(20); hold();
  const g = G(), p = g.player;
  p.x = T.meta().zoneTrig[0] + 200; p.z = 420; p.facing = 1; reset(); await T.ticks(3);
  dummy(96, 0); // one target only: a 15-hit combo on the 4th hit would fire the conditional special (일섬) instead of the 5th step
  g.r41stepLog = []; g.r41sfx = null; g.r41echo = 0; g.stats.combo = 0; g.special = null;
  const e0 = B5().echo;
  for (let i = 0; i < 5; i++) { T.tap("j"); await T.ticks(i < 3 ? 17 : 24); }
  await T.ticks(90);
  const s = B5(), L = s.stepLog.filter((q) => q.hit);
  const by = (n) => L.find((q) => q.step === n);
  const a3 = by(3), a4 = by(4), a5 = by(5);
  ck("콤보 3 · 4 · 5단이 모두 적중 기록", !!a3 && !!a4 && !!a5, L.map((q) => q.step + ":" + q.stop + ":" + q.trauma));
  ck("히트스톱이 단수별로 길어진다: 3단 90ms < 4단 120ms < 5단 150ms", !!a3 && !!a4 && !!a5 && Math.abs(a3.stop * 16.667 - 90) < 2 && Math.abs(a4.stop * 16.667 - 120) < 2 && Math.abs(a5.stop * 16.667 - 150) < 2, a3 && a4 && a5 && { ms: [a3.stop, a4.stop, a5.stop].map((v) => Math.round(v * 16.667)) });
  ck("카메라 셰이크 · 방향 킥 · 줌이 단수별로 커진다", s.step[3].trauma < s.step[4].trauma && s.step[4].trauma < s.step[5].trauma && s.step[3].kick < s.step[4].kick && s.step[4].kick < s.step[5].kick && s.step[3].zoom < s.step[4].zoom && s.step[4].zoom < s.step[5].zoom && !!a3 && a3.trauma < 0.9, { trauma: [3, 4, 5].map((k) => s.step[k].trauma), kick: [3, 4, 5].map((k) => s.step[k].kick), zoom: [3, 4, 5].map((k) => s.step[k].zoom), logged3: a3 && a3.trauma });
  ck("수묵 리본: 굵기 ×1.16 → ×1.46 → ×1.86 · 메아리 획 0 → 1 → 2겹", s.step[3].inkW < s.step[4].inkW && s.step[4].inkW < s.step[5].inkW && s.step[3].echo === 0 && s.step[4].echo === 1 && s.step[5].echo === 2 && s.echo - e0 >= 3, { inkW: [3, 4, 5].map((k) => s.step[k].inkW), echo: s.echo - e0 });
  ck("단수별 전용 FX(3단 · 4단 · 5단) 실행 · 공명 FX", s.stepFx[3] >= 1 && s.stepFx[4] >= 1 && s.stepFx[5] >= 1 && s.stepFx.reso >= 2, s.stepFx);
  hold();
}
// D2. 척준경(ST.6)
{
  await Q.stage(6); T.safe(true, true); Q.deployHero(3); G().stats.level = 12;
  await T.engage(0); await T.ticks(20); hold();
  const g = G(), p = g.player;
  p.x = T.meta().zoneTrig[0] + 220; p.z = 420; p.facing = 1; reset(); await T.ticks(3);
  dummy(96, 0, "KHITAN_INF");
  g.r41ck = null; g.stats.combo = 0; g.special = null;
  const frames = {};
  const tapW = async (n) => { T.tap("j"); for (let i = 0; i < n; i++) { await T.ticks(1); await T.frames(1); const f = p._assetFrame; if (f) frames[f] = (frames[f] || 0) + 1; } };
  await tapW(13); await tapW(13); await tapW(14); await tapW(18); await tapW(24);
  // the rush finisher bowls the single target away: when the dragon stance starts, stand two fresh targets inside the pulse rings
  let fresh = false;
  for (let i = 0; i < 110; i++) { await T.ticks(1); await T.frames(1); const f = p._assetFrame; if (f) frames[f] = (frames[f] || 0) + 1; if (!fresh && B5().cheok.dragons >= 1) { fresh = true; dummy(p.facing * 140, 0, "KHITAN_INF"); dummy(-p.facing * 120, 12, "KHITAN_INF"); } }
  let c = B5().cheok;
  ck("척준경: 공격 간격 15 → 12틱 · 4단 20 → 16틱(×0.8) · 선딜 4 → 3틱 / 6 → 4틱", !!c && c.dur[1] === 12 && c.dur[3] === 12 && c.dur[4] === 16 && c.hit[1] === 3 && c.hit[4] === 4, c && { dur: c.dur, hit: c.hit });
  ck("척준경 3단 = 연속 베기(cleave_hit 2회 추가 · 적중)", !!c && c.cleaves >= 2 && c.cleaveHits >= 2 && (frames.cleave_hit || 0) > 0 && (frames.cleave_prep || 0) > 0, c && { cleaves: c.cleaves, hits: c.cleaveHits, frames });
  ck("척준경 5단 = 청룡 3연 파동(dragon_stance · 3회 · 광역 적중)", !!c && c.dragons >= 1 && c.pulses >= 3 && c.pulseHits >= 3 && (frames.dragon_stance || 0) > 0, c && { dragons: c.dragons, pulses: c.pulses, hits: c.pulseHits, stance: frames.dragon_stance });
  hold(); reset(); p.facing = 1; await T.ticks(4);
  for (let i = 0; i < 3; i++) dummy(150 + i * 60, 0, "KHITAN_INF");
  const x0 = p.x; T.tap("k"); await T.ticks(2);
  const cd = p.cdDash, fr = {};
  for (let i = 0; i < 26; i++) { await T.ticks(1); await T.frames(1); const f = p._assetFrame; if (f) fr[f] = 1; }
  c = B5().cheok;
  ck("척준경 돌진 = 선봉 돌파: 재사용 ×0.7(150 → 105) · charge 자세 · 2격 적중", cd <= 105 && cd >= 96 && c.rams >= 1 && c.ramHits >= 1 && fr.charge === 1 && p.x - x0 > 190, { cd, rams: c.rams, ramHits: c.ramHits, moved: Math.round(p.x - x0), fr: Object.keys(fr) });
  const pu0 = c.pulses, dr0 = c.dragons; g.stats.ult = 100; D.r41ult(); await T.ticks(80);
  c = B5().cheok;
  ck("척준경 필살 = 청룡 승천 3연파(파동 +3)", c.pulses - pu0 >= 3 && c.dragons - dr0 === 1, { pulses: c.pulses - pu0, dragons: c.dragons - dr0 });
  hold();
}
// D3. 스테이지 압박: ST.7 임진왜란 · ST.6 · 대조(ST.3)
{
  await Q.stage(7); T.safe(true, false, true); Q.deployHero(1);
  await T.engage(1); await T.ticks(60);
  const g = G();
  let s = B5();
  const mobs = g.enemies.filter((e) => e.state !== "DYING" && !e.isMidBoss);
  ck("ST.7 압박 수치: 재공격 ×0.74 · 예고 ×0.9 · 평타 ×1.2 · 동시 공격 8 · 증원 18명 이하 · 상한 28", !!s.press && s.press.cdK === 0.74 && s.press.teleK === 0.9 && s.press.dmgK === 1.2 && s.maxAtk === 8 && s.reinforceAt === 18 && s.cap >= 25 && s.cap <= 30 && mobs.length > 4 && mobs.every((e) => e.r41cdK === 0.74 && e.r41teleK === 0.9), { press: s.press, maxAtk: s.maxAtk, reinforceAt: s.reinforceAt, cap: s.cap, mobs: mobs.length });
  Q.botOn();
  const m = await Q.sample(720);
  Q.botOff();
  s = B5();
  const beats = s.pr.log.filter((l) => l.beat != null).map((l) => l.beat);
  let inOrder = beats.length >= 6; for (let i = 1; i < beats.length; i++) if (beats[i] !== (beats[i - 1] + 1) % 3) inOrder = false;
  ck("엇박자 마디: 원거리 → 근접 → 특수 순서로 돈다(132틱 한 마디)", s.pr.bars >= 4 && inOrder, { bars: s.pr.bars, beats: beats.slice(-9) });
  ck("박자마다 그 병종의 공격이 모인다(원거리 · 근접 · 특수 모두 기록) · 다른 병종은 한 박자 늦춘다", s.pr.cut[0] + s.pr.cut[1] + s.pr.cut[2] >= 12 && s.pr.cut[1] >= 4 && s.pr.log.some((l) => l.have >= 2), { cut: s.pr.cut, held: s.pr.held, have: s.pr.log.slice(-6).map((l) => l.role + ":" + l.have + ":" + l.n) });
  ck("증원 돌격: 웨이브 합류 때 나팔 · 돌격병", s.pr.surges >= 1 && s.pr.surged >= 1, { surges: s.pr.surges, surged: s.pr.surged });
  ck("ST.7 전투 밀도 유지(동시 20명 이상) · 동시 공격자는 상한 8명을 넘지 않는다(늘어난 정도는 qa_p5_press 가 잰다)", m.maxAlive >= 20 && m.maxAttackers >= 1 && m.maxAttackers <= 8, { maxAlive: m.maxAlive, avgAlive: m.battleAvgAlive, avgAtk: m.battleAvgAttackers, maxAtk: m.maxAttackers });
  // 동래성 60초 수성전: 20초 총공세
  await Q.stage(7); T.safe(true, true); Q.deployHero(1);
  await T.engage(0); await T.ticks(40);
  D.r41siegeSet(1190); await T.ticks(40);
  s = B5();
  ck("동래성 수성전 20초: 왜군 총공세(증원 + 일제 돌격)", s.pr && s.pr.siege >= 1 && s.pr.log.some((l) => l.siege === 1), s.pr && { siege: s.pr.siege, log: s.pr.log.slice(-3) });
  // ST.6
  await Q.stage(6); T.safe(true, true); Q.deployHero(1);
  await T.engage(1); await T.ticks(60);
  s = B5();
  const m6 = G().enemies.filter((e) => e.state !== "DYING" && !e.isMidBoss);
  ck("ST.6 압박 수치: 재공격 ×0.72 · 예고 ×0.92 · 평타 ×1.2 · 동시 공격 8 · 상한 18 · 머릿수 ×3.2", !!s.press && s.press.cdK === 0.72 && s.press.teleK === 0.92 && s.press.dmgK === 1.2 && s.maxAtk === 8 && s.cap === 18 && D.r41().wave0.length > 0 && m6.length > 3 && m6.every((e) => e.r41cdK === 0.72), { maxAtk: s.maxAtk, cap: s.cap, wave0: D.r41().wave0, mobs: m6.length });
  // 대조: 압박 표가 없는 스테이지는 그대로
  await Q.stage(3); T.safe(true, true); Q.deployHero(1);
  await T.engage(1); await T.ticks(60);
  s = B5();
  const m3 = G().enemies.filter((e) => e.state !== "DYING" && !e.isMidBoss);
  ck("대조(ST.3): 압박 없음 · 동시 공격 6 · 적 수치 그대로", s.press === null && s.maxAtk === 6 && m3.length > 3 && m3.every((e) => e.r41cdK === undefined), { maxAtk: s.maxAtk, mobs: m3.length });
  hold();
}

// ═════════ E. 레벨 기반 3 → 4 → 5단 콤보 해금 ═════════
{
  await Q.stage(3); T.safe(true, true);
  const g = G(), p = g.player, st = g.stats;
  await T.engage(0); await T.ticks(20); hold();
  await T.sleep(2100); // 스테이지 콜아웃이 지나간 뒤
  const C = B5().comboCfg;
  ck("해금 표: 4단 = Lv.6 / TI.2 · 5단 = Lv.10 / TI.3(P5-D: 12 → 10)", C.lv4 === 6 && C.lv5 === 10 && C.tier4 === 2 && C.tier5 === 3, C);
  const press = async (n) => { reset(); g.special = null; st.combo = 0; await T.ticks(3); const L = []; const r0 = g.rushes || 0; for (let i = 0; i < n; i++) { T.tap("j"); await T.ticks(i < 3 ? 17 : 24); L.push(p.rush ? "R" : p.comboStep); } await T.ticks(70); return { steps: L, rush: (g.rushes || 0) - r0 }; };
  st.level = 1; st.weaponTier = 1; await T.ticks(8);
  const a = await press(4);
  ck("Lv.1 · TI.1 = 3단: J 4연타가 1-2-3-1(4단 없음)", B5().combo.max === 3 && a.steps.join() === "1,2,3,1" && a.rush === 0, { combo: B5().combo, a });
  await T.frames(8);
  ck("HUD 단수 표시: 3단 열림 · 4단 🔒 LV.6 · TI.2 · 5단 🔒 LV.10 · TI.3", !!dom("hud-combo-steps") && dom("hud-combo-steps").dataset.max === "3" && /4단 \S LV\.6 · TI\.2/.test(txt("hud-combo-steps")) && /5단 \S LV\.10 · TI\.3/.test(txt("hud-combo-steps")) && dom("pad-combo-pips").dataset.max === "3", { steps: txt("hud-combo-steps"), pips: dom("pad-combo-pips") && dom("pad-combo-pips").dataset.max });
  // 레벨업으로 Lv.6 도달 → 4단 해금 배너
  st.level = 5; await T.ticks(8);
  const lg0 = (g.skillUnlockLog || []).length;
  const lvNow = D.r41levelup(); await T.ticks(6); await T.frames(8); await T.sleep(150);
  const bn = txt("skill-banner") || "";
  ck("Lv.6 도달: 「4단 콤보 해금」 배너 + 공격 버튼 해금 섬광", lvNow === 6 && /4단 콤보 해금/.test(bn) && /LV\.6/.test(bn) && (g.skillUnlockLog || []).length > lg0 && B5().combo.max === 4, { lvNow, bn: bn.slice(0, 90) });
  const b4 = await press(5);
  ck("Lv.6 = 4단: J 연타가 1-2-3-4 까지(5단 없음)", b4.steps.slice(0, 4).join() === "1,2,3,4" && b4.rush === 0, b4);
  await T.frames(8);
  ck("HUD: 4단 = 해금 · 5단 = 잠김", dom("hud-combo-steps").dataset.max === "4" && document.querySelector('[data-testid="hud-combo-steps"] [data-step="4"]').dataset.state === "open" && document.querySelector('[data-testid="hud-combo-steps"] [data-step="5"]').dataset.state === "lock", txt("hud-combo-steps"));
  // 퀴즈 무기 TI.2 → 공명
  await T.sleep(3800); st.weaponTier = 2; await T.ticks(40); await T.frames(8);
  ck("Lv.6 + TI.2 = 공명: 4단 표시가 '공명' · 4단 타격 피해 ×1.12", B5().combo.reso === 4 && document.querySelector('[data-testid="hud-combo-steps"] [data-step="4"]').dataset.state === "reso" && (() => { const c0 = p.comboStep; g._comboStep = 4; p.comboStep = 4; const k = B5().resoK; g._comboStep = 0; p.comboStep = c0; return k === 1.12 && B5().resoK === 1; })(), { combo: B5().combo, steps: txt("hud-combo-steps") });
  // Lv.10 → 5단(P5-D: 12 → 10)
  st.level = 9; await T.ticks(8); await T.sleep(1200);
  D.r41levelup(); await T.ticks(6); await T.frames(8); await T.sleep(150);
  const bn5 = txt("skill-banner") || "";
  ck("Lv.10 도달: 「5단 콤보 해금」 배너", st.level === 10 && /5단 콤보 해금/.test(bn5) && B5().combo.max === 5, { bn5: bn5.slice(0, 90) });
  const c5 = await press(5);
  ck("Lv.10 = 5단: 4단 뒤 J 한 번 더 = 질풍연참 피니시(시그니처)", c5.steps.slice(0, 4).join() === "1,2,3,4" && c5.rush === 1 && G().r41sig && G().r41sig.kind === "hwangryong", c5);
  // 무기 등급 선행 해금(낮은 레벨)
  await T.sleep(3800); st.level = 3; st.weaponTier = 1; await T.ticks(10);
  st.weaponTier = 2; await T.ticks(10); await T.frames(8); await T.sleep(150);
  const bt = txt("skill-banner") || "";
  ck("Lv.3 + TI.2 = 4단 선행 해금: 배너(TI.2) · HUD 'TI.2 선행'", B5().combo.max === 4 && B5().combo.byLv === 3 && /4단 콤보 선행 해금/.test(bt) && /TI\.2/.test(bt) && document.querySelector('[data-testid="hud-combo-steps"] [data-step="4"]').dataset.state === "early", { bt: bt.slice(0, 80), steps: txt("hud-combo-steps") });
  const d4 = await press(4);
  ck("선행 해금 상태에서 실제 입력이 4단까지", d4.steps.join() === "1,2,3,4", d4);
  await T.sleep(3800); st.weaponTier = 3; await T.ticks(10); await T.frames(8); await T.sleep(150);
  const bt5 = txt("skill-banner") || "";
  const e5 = await press(5);
  ck("Lv.3 + TI.3 = 5단 선행 해금 · 실제 입력이 5단(질풍연참)까지", /5단 피니시 선행 해금/.test(bt5) && B5().combo.max === 5 && e5.rush === 1, { bt5: bt5.slice(0, 80), e5 });
  ck("옛 규칙 호환: r41Lv 값(4단 = 3 · 5단 = 4)", (() => { st.level = 1; st.weaponTier = 1; const a1 = B5().lv; st.weaponTier = 2; const a2 = B5().lv; st.weaponTier = 3; const a3 = B5().lv; st.weaponTier = 1; st.level = 6; const a4 = B5().lv; st.level = 12; const a5 = B5().lv; return a1 < 3 && a2 === 3 && a3 === 4 && a4 === 3 && a5 === 4; })());
  // 총기 주인공: 같은 규칙
  await Q.stage(9); T.safe(true, true); await T.engage(0); await T.ticks(20); hold();
  const g9 = G(), s9 = g9.stats;
  s9.level = 5; s9.weaponTier = 1; await T.ticks(6);
  const gun = async (n) => { reset(); await T.ticks(3); D.r41gunReset(); for (let i = 0; i < n; i++) { T.tap("j"); await T.ticks(i === 3 ? 30 : i === 4 ? 44 : 17); } await T.ticks(30); return D.r41gun().steps.slice(0, n); };
  const g3 = await gun(4);
  s9.level = 12; await T.ticks(6);
  const g5 = await gun(5);
  ck("총기 주인공(홍범도)도 같은 해금 규칙: Lv.5 = 1-2-3-1 · Lv.12 = 1-2-3-4-5", g3.join() === "1,2,3,1" && g5.join() === "1,2,3,4,5", { g3, g5 });
  hold();
}

// ═════════ F. UI — 스킨 · K.O. 엠블럼 · 화면 중앙 콜아웃 ═════════
{
  await Q.stage(7); T.safe(true, true); Q.deployHero(1);
  await T.ticks(20); await T.frames(8);
  const frame = dom("game-frame").getBoundingClientRect();
  const root = document.querySelector("[data-r41ui]");
  ck("UI 스킨 범위(data-r41ui) · 스킨 스타일(#r41-ui) 적용", !!root && !!document.getElementById("r41-ui") && getComputedStyle(root).getPropertyValue("--gd").trim() === "#c9a24a", { root: !!root });
  const party = dom("hud-party").firstElementChild, pcs = getComputedStyle(party);
  ck("HUD 패널: 먹판 + 금장 실선 한 겹(2px 둥근 상자 아님 · P5-D: 모서리 꺾쇠 없음)", pcs.borderTopColor === "rgb(201, 162, 74)" && parseFloat(pcs.borderTopLeftRadius) <= 2 && getComputedStyle(party, "::before").content === "none", { border: pcs.borderTopColor, radius: pcs.borderTopLeftRadius });
  const hpBar = dom("hud-party").querySelector(".h-2\\.5"), hcs = getComputedStyle(hpBar);
  ck("체력 게이지: 슬림(8px) · 사선 · 혈홍", parseFloat(hcs.height) <= 8.5 && hcs.transform !== "none" && /rgb\(244, 63, 94\)|rgb\(127, 13, 22\)/.test(getComputedStyle(hpBar.firstElementChild).backgroundImage), { h: hcs.height, tf: hcs.transform.slice(0, 30), fill: getComputedStyle(hpBar.firstElementChild).backgroundImage.slice(0, 70) });
  const atk = dom("pad-action").children[0], acs = getComputedStyle(atk);
  ck("조작 패드: 각진 금장 테(clip-path 팔각) · 둥근 상자 아님", acs.clipPath !== "none" && /polygon/.test(acs.clipPath) && acs.borderTopLeftRadius === "0px" && getComputedStyle(atk, "::before").clipPath !== "none", { clip: acs.clipPath.slice(0, 50) });
  // K.O. 엠블럼 — 우측 상단
  hold(); const g = G(); g.stats.ko = 0; await T.ticks(8); await T.frames(8);
  const ko = dom("hud-ko"), kr = ko.getBoundingClientRect();
  ck("K.O. 엠블럼이 게임 화면의 우측 상단에 있다", kr.width > 0 && kr.left > frame.left + frame.width * 0.6 && kr.top < frame.top + frame.height * 0.3 && kr.right <= frame.right + 1 && kr.top >= frame.top, { ko: [Math.round(kr.left), Math.round(kr.top), Math.round(kr.width), Math.round(kr.height)], frame: [Math.round(frame.left), Math.round(frame.top), Math.round(frame.width), Math.round(frame.height)] });
  D.r41ko(7); await T.ticks(8); await T.frames(8);
  ck("K.O. 실시간 갱신(8틱 안에 숫자 반영) · 다음 구간 표시", +dom("hud-ko").dataset.ko === 7 && /▸ 50/.test(txt("hud-ko")) && +dom("hud-ko").querySelector(".r41-ko-num").innerText === 7, txt("hud-ko"));
  // the emblem is refreshed with the HUD (every 6 ticks): stop the fight first, then the number must equal the running total exactly
  //  (clearing the field ends the zone: the HUD does not tick during the zone-clear beat / auto quiz, so wait until play is running again)
  await T.engage(1); await T.ticks(30); Q.botOn(); await T.ticks(240); Q.botOff(); hold();
  await until(() => T.state() === "PLAYING", 12000);
  const tk0 = g.tick; await T.ticks(14); await T.frames(8);
  ck("실제 처치로 K.O. 가 오른다(봇 전투) · 엠블럼 숫자 = 누계(HUD 갱신 주기 6틱 안에 반영)", g.stats.ko > 7 && g.tick - tk0 >= 6 && +dom("hud-ko").dataset.ko === g.stats.ko, { ko: g.stats.ko, dom: dom("hud-ko").dataset.ko, ticks: g.tick - tk0, state: T.state() });
  hold(); await T.ticks(30); g.stats.ko = 43; g.r41mile = null; await T.ticks(8); // (쓰러지는 중이던 적의 격파가 마저 들어온 뒤)
  for (let i = 0; i < 12 && g.stats.ko < 50; i++) D.r41ko(1);
  await T.ticks(8); await T.frames(8); await T.sleep(60);
  const mileEl = dom("hud-ko");
  ck("누적 50 달성: 엠블럼 강조(r41-ko-mile) + 「50 K.O.!」 깃발 + 구간 이름", g.stats.ko >= 50 && g.stats.ko <= 52 && mileEl.classList.contains("r41-ko-mile") && +mileEl.dataset.mile === 50 && /50 K\.O\.!/.test(txt("hud-ko-mile") || "") && mileEl.dataset.rank === "선봉", { ko: g.stats.ko, mile: mileEl.dataset.mile, cls: mileEl.className, flag: txt("hud-ko-mile"), rank: mileEl.dataset.rank });
  ck("구간 표: 50 · 100 · 200 · 300 · 500 · 750 · 1000", B5().koMile.join() === "50,100,200,300,500,750,1000", B5().koMile);
  await T.sleep(1500); await T.ticks(80); await T.frames(8);
  ck("강조 연출은 1.2초 뒤 스스로 끝난다", !dom("hud-ko").classList.contains("r41-ko-mile") && !dom("hud-ko-mile"), dom("hud-ko").className);
  hold();
  // 화면 중앙 스테이지 콜아웃
  await Q.stage(4); T.safe(true, true); Q.deployHero(1); await T.ticks(20);
  const calls = B5().calls;
  const cs4 = calls.filter((c) => c.kind === "stage").slice(-1)[0];
  ck("스테이지 시작: 콜아웃(번호 · 이름 · 부제)이 스스로 뜬다 · 옛 상단 토스트는 뜨지 않는다", !!cs4 && cs4.no === "04" && /남북국/.test(cs4.title) && !!cs4.sub, cs4);
  await T.sleep(2100); await T.frames(4);
  D.r41callout(); await T.frames(6); await T.sleep(80);
  const el = dom("stage-callout");
  const er = el ? el.getBoundingClientRect() : null, ecs = el ? getComputedStyle(el) : null;
  const fr2 = dom("game-frame").getBoundingClientRect();
  ck("콜아웃이 화면 중앙에 뜬다(가로 한가운데 · 세로 30 ~ 52%)", !!el && Math.abs(er.left + er.width / 2 - (fr2.left + fr2.width / 2)) < 4 && (er.top + er.height / 2 - fr2.top) / fr2.height > 0.3 && (er.top + er.height / 2 - fr2.top) / fr2.height < 0.52, er && { cy: +((er.top + er.height / 2 - fr2.top) / fr2.height).toFixed(3), h: Math.round(er.height) });
  ck("콜아웃 내용: STAGE 번호 · 스테이지 이름 · 부제", !!el && /STAGE\s*04/.test(el.innerText.replace(/\s+/g, " ")) && /남북국/.test(el.innerText) && el.querySelector(".r41-call-sub") !== null, el && el.innerText.replace(/\s+/g, " "));
  ck("콜아웃은 입력을 막지 않는다(pointer-events: none · 화면의 28% 이하 높이)", !!el && ecs.pointerEvents === "none" && er.height / fr2.height < 0.28, ecs && { pe: ecs.pointerEvents, hPct: +(er.height / fr2.height).toFixed(3) });
  // 콜아웃이 떠 있는 동안 이동 · 공격이 그대로 된다
  { const p = G().player; hold(); reset(); const x0 = p.x; T.down("d"); await T.ticks(16); T.up("d"); const moved = p.x - x0; T.tap("j"); await T.ticks(3); const atkOn = p.attackTimer > 0 || p.state === "ATTACK"; const still = !!dom("stage-callout");
    ck("콜아웃이 떠 있는 동안 이동 · 공격 입력 정상(조작 방해 0건)", moved > 20 && atkOn && T.state() === "PLAYING", { moved: Math.round(moved), atkOn, calloutStillUp: still }); }
  await T.sleep(2100); await T.frames(6);
  ck("콜아웃은 1.9초 뒤 스스로 사라진다", !dom("stage-callout"), !!dom("stage-callout"));
  await T.engage(1); await T.ticks(6); await T.frames(6);
  const act = B5().calls.slice(-1)[0];
  ck("막 전환(구역 돌입): 콜아웃(막 번호 · 구역 이름 · 연도)", act.kind === "act" && act.no === "04" && /2막/.test(act.title) && !!dom("stage-callout"), act);
  await Q.stage(7); T.safe(true, true); await T.ticks(10); await T.sleep(2100); await T.engage(1); await T.ticks(6);
  const act7 = B5().calls.slice(-1)[0];
  ck("막 문구가 따로 있는 스테이지는 그 문구를 콜아웃에 쓴다(ST.7 2막 평양성)", act7.kind === "act" && /평양성/.test(act7.title) && /연합군/.test(act7.sub), act7);
  await Q.stage(12); T.safe(true, true); await T.ticks(20);
  const c12 = B5().calls.filter((c) => c.kind === "stage").slice(-1)[0];
  ck("2부 구성 스테이지: 화면 번호 08 · '2부' 표식", c12.no === "08" && c12.leg === "2부", c12);
  // 문구 누수 없음(ST.5 = 왕건의 후삼국 통일 — 고려 후기 문구가 섞이면 안 된다)
  await Q.stage(5); T.safe(true, true); await T.ticks(20);
  const c5 = B5().calls.filter((c) => c.kind === "stage").slice(-1)[0];
  ck("ST.5 콜아웃 문구에 다른 스테이지의 내용이 새지 않는다", c5.no === "05" && !/척준경|몽골|팔만대장경|임진/.test(c5.title + c5.sub), c5);
  // 팝업 스킨
  hold(); await T.sleep(2100); T.tap("p"); await T.frames(8); await T.sleep(150);
  const panel = document.querySelector(".fixed.inset-0.z-50 > .rounded-3xl");
  const ps = panel ? getComputedStyle(panel) : null;
  ck("팝업(일시정지): 금장 테 한 겹 먹판(P5-D: 이중 outline 없음) — 둥근 3xl 상자 아님 · 해금 표 = Lv.6 4단 / Lv.10 5단", T.state() === "PAUSED" && !!panel && parseFloat(ps.borderTopLeftRadius) <= 3 && ps.borderTopColor === "rgb(201, 162, 74)" && ps.outlineStyle === "none" && /LV\.6 4단/.test(panel.innerText) && /LV\.10 5단/.test(panel.innerText), ps && { radius: ps.borderTopLeftRadius, border: ps.borderTopColor, outline: ps.outlineStyle });
  T.tap("p"); await T.frames(8);
}

// ═════════ G. R39 / R40 핵심 기능(최종 빌드에서 다른 스위트가 직접 다루지 않는 것) ═════════
{
  const P7 = D.r40p7();
  ck("정사 기본 모드 유지 · 모드 2종", P7.modeDefault === "jeongsa" && P7.modes.includes("musou") && P7.modes.includes("jeongsa"), { modeDefault: P7.modeDefault, modes: P7.modes });
  ck("연표 봉인 20초 · 카드 4장 · 경고 5초 유지", P7.seal.sec === 20 && P7.seal.cards === 4 && P7.seal.warn === 5, P7.seal);
  await Q.stage(12); Q.deployHero();
  D.r31autoQuiz(false);
  T.clearEnemies(); G().waves = [];
  D.r39seal(); await T.frames(20);
  let s = D.r39sealState();
  const body = document.body.innerText;
  ck("ST.8 연표 봉인 카드 = 정묘호란 · 병자호란 · 병인양요 · 신미양요", s.open && s.trial.cards.length === 4 && ["정묘호란", "병자호란", "병인양요", "신미양요"].every((w) => body.includes(w)) && T.state() === "SEAL_TRIAL", { open: s.open, cards: s.trial && s.trial.cards, state: T.state() });
  { const sp = document.querySelector('[data-testid="seal-trial"] > div'); const ss = sp ? getComputedStyle(sp) : null;
    ck("팝업(연표 봉인)에도 스킨 적용", !!ss && (parseFloat(ss.borderTopLeftRadius) <= 3 || ss.clipPath !== "none"), ss && { radius: ss.borderTopLeftRadius, clip: ss.clipPath.slice(0, 30) }); }
  for (let k = 0; k < 4; k++) { const c = D.r39sealState().trial; if (!c) break; D.r39sealAnswer(c.cards.indexOf(k)); await T.frames(8); }
  await until(() => T.state() === "PLAYING", 8000);
  s = D.r39sealState();
  ck("ST.8 연표 봉인 성공 → 기록은 8번 칸(내부 11) · 등급 재료로 인정", !!s.result && s.result.pass === true && s.result.stage === 11 && D.r40grade().sealOk === true, { result: s.result, grade: D.r40grade() });
  D.r31autoQuiz(true);
  const ko0 = G().stats.ko || 0;
  D.r41ko(7);
  const cp = D.r40checkpoint();
  ck("K.O. 누계가 중단 저장(이어하기)에 실린다", cp.stats.ko === ko0 + 7 && cp.stage === 12, { ko: cp.stats.ko, stage: cp.stage });
  await Q.stage(6);
  D.r41mini(); await T.frames(20);
  for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
  await T.frames(40); await T.sleep(120); await T.frames(4);
  const btns = [...document.querySelectorAll('[data-testid="mini-cards"] button')];
  const M = D.r41miniState();
  ck("서희 담판: 답 카드 3장이 DOM 버튼으로도 표시(글자 = 캔버스 카드와 같음)", btns.length === 3 && btns.every((b, i) => b.innerText.includes(M.cards[i])), btns.map((b) => b.innerText));
  if (btns.length === 3) { btns[M.okAt].dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); await T.frames(10); }
  ck("서희 담판: DOM 버튼으로 정답 선택 → 논파", D.r41miniState() && D.r41miniState().phase === "right", D.r41miniState());
  D.r40cineSkip(); await T.frames(12);
  // 런타임에 실제로 요청된 R41 원화(이 실행 동안)
  { const M2 = await (await fetch("assets/MANIFEST.json")).json(); const names = performance.getEntriesByType("resource").map((e) => decodeURIComponent(e.name.split("?")[0])); const used = Object.keys(M2.files).filter((k) => isArt41(M2.files[k]) && names.some((n) => n.endsWith("/" + k))); const cats = {}; used.forEach((k) => { cats[k.split("/")[1]] = 1; });
    ck("이 실행 동안 R41 원화 506장(마스터 289 + 패치 23 + 최종 30 + 엔딩 10 + 그랜드 피날레 25 + [P5-M] 22 − 겹침 + [P5-O] R40 영웅 리터치 133)이 11개 분류 모두에서 요청됨(검사 A 의 전수 요청 포함)", used.length === 506 && Object.keys(cats).length === 11, { used: used.length, cats: Object.keys(cats) }); }
  // 다음 실행(step b)을 위해 8번 2부의 중단 저장을 남긴다
  await Q.stage(12); Q.deployHero();
  const cp2 = D.r40checkpoint();
  ck("중단 저장: 8번 2부(내부 12)", cp2.stage === 12 && D.r40().run && D.r40().run.stage === 12, { stage: cp2.stage });
  await T.sleep(7000); // Chrome commits localStorage to disk in batches (about 5 s): give it time before the browser is closed
}
return done();
