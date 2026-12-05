// R41 PHASE 5-N smoke - final owner feedback close-out (iPhone landscape 844x390 · touch): boss HP bar between pads (+25-35 % · flex · no overlap / ellipsis),
// head names 22 / 21 px · cave bear = Korean name only, full battlefield title table, Dae Jo-yeong / Wang Geon run (poseDX 0 · amp 1 · 8 x 4 ticks),
// Ugeumchi gatling nests zones 1-4, Danbi first portal impact synced to portal_open_01 peak, Seo Hui compact cards, no metallic guard sounds, ending x1.08 on the beat.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5n_smoke.js --out tools/r41/evidence/qa_p5n_smoke_final.json --size 844x390 --query "&touch=1"
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " - exception", false, String(e && e.stack || e).slice(0, 500)); } };
const N = () => D.r41p5n();
const box = (s) => { const el = typeof s === "string" ? document.querySelector(s) : s; if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
const over = (a, b) => !!(a && b && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b);
const bar = () => {
  const el = document.querySelector("[data-r41l-boss]");
  if (!el) return null;
  const kids = [...el.querySelectorAll("[data-r41n-bh] span")].map((s) => ({ t: s.innerText.trim(), b: box(s), clip: s.scrollWidth > s.clientWidth + 1 }));
  let ov = 0;
  for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (over(kids[i].b, kids[j].b)) ov++;
  return { box: box(el), kids, overlap: ov, clipped: kids.filter((k) => k.clip).length, ell: /…|\.\.\./.test(el.innerText), dir: box('[data-testid="pad-dir"]'), act: box('[data-testid="pad-action"]') };
};
const NUM = {};
X.auto = true;

// 1. static tables
await sec("static", async () => {
  await Q.stage(1); await T.ticks(10);
  const k = N();
  NUM.static = { tag: k.tag.px, run: k.run, snd: k.snd, end: k.end, mini: k.mini, mg: k.mg.cfg, portal: k.cfg };
  ck("[P5-N] 머리 위 이름표 42 / 40 → 22 / 21px(약 52%) · 동굴곰 이름 = 석장리 동굴곰", k.tag.px.boss === 22 && k.tag.px.name === 21 && k.tag.px.bear === "석장리 동굴곰", k.tag.px);
  const T1 = k.titles, ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  ck("[P5-N] 전장명 표: 12 스테이지 × 4 구역 전부 · 예시(1-1 석장리 구석기 · 1-2 백두산 산군 · 4-2 천문령 추격전 · 5-4 일리천 대첩 · 7-1 동래성 수성전 · 9-4 우금치 결전 · 11-4 경성 최후 결전)",
    ids.every((i) => Array.isArray(T1[i]) && T1[i].length === 4 && T1[i].every((s) => s && s.length >= 3)) && T1[1][0] === "석장리 구석기" && T1[1][3] === "백두산 산군" && T1[4][1] === "천문령 추격전" && T1[5][3] === "일리천 대첩" && T1[7][0] === "동래성 수성전" && T1[8][3] === "우금치 결전" && T1[10][3] === "경성 최후 결전", T1);
  ck("[P5-N] 대조영 · 왕건 달리기 = 권율 기준: poseDX 0(원화 정렬) · 몸통 흔들림 amp ≤ 2 · 8장 4틱 · 사이클 32",
    ["st04", "st05"].every((h) => k.run[h] && k.run[h].amp <= 2 && k.run[h].cycle === 32 && k.run[h].t.join() === "0,4,8,12,16,20,24,28" && k.run[h].names.length === 8) &&
    ["pdx04", "pdx05"].every((p) => ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"].every((n) => k.run[p][n] === 0)), k.run);
  const S = k.snd, fam = ["guard", "guardShield", "guardDeflect", "parryJust", "parryCounter", "counter", "sealShield"];
  ck("[P5-N] 막힘 계열 7 = 둔탁음(thud) · 500Hz 저역 통과 · 적 가드 칩 v ≤ 0.3 + 쿨다운 · 방패 드는 '칙' 0",
    fam.every((n) => S[n] && /^thud/.test(S[n].to) && S[n].lp && S[n].lp <= 500) && S.guard.v <= 0.3 && S.guard.gap >= 150 && S.guardShield.v <= 0.3 && S.guardUp === "", S);
  const E = k.end, okBeat = E.after.every((d) => Math.abs(d / E.beat - Math.round(d / E.beat)) < 0.01);
  const sb = E.before.reduce((a, b) => a + b, 0), sa = E.after.reduce((a, b) => a + b, 0);
  ck("[P5-N] 최종 엔딩 ×1.08(엔딩곡 154 BPM 박 정수배) · 60.3 → 64~66초", E.k === 1.08 && okBeat && sa / sb > 1.05 && sa / sb < 1.11 && E.secs >= 64 && E.secs <= 66, { secs: E.secs, ratio: +(sa / sb).toFixed(3), after: E.after, beat: E.beat });
  ck("[P5-N] 단비 포탈 설정: 녹음 1.24초부터(정점 0.40초 뒤) · 슬로 0.35초(21틱) · 어둠 45% · 대사 1.1초 · 릴레이 +30틱", k.cfg.off === 1.24 && k.cfg.peakMs === 400 && k.cfg.slow === 21 && k.cfg.dark === 0.45 && k.cfg.banner === 1100 && /시공의 문이 열린다/.test(k.cfg.line), k.cfg);
  ck("[P5-N] 서희 카드 = 높이 92 · 줄간격 1.5(27) · 말풍선 1.55(29.5)", k.mini.h === 92 && k.mini.lh === 27 && k.mini.sayLh === 29.5, k.mini);
});

// 2. guard-family recordings: thud samples only (no armor / deflect / parry_counter metal) through the 500 Hz low-pass
await sec("sound", async () => {
  await Q.stage(1); Q.deployHero(1); T.safe(true, true); await T.ticks(20);
  await T.waitFor(() => Object.keys(D.r41p5m().stat.ready).length >= 20, 20000);
  await T.sleep(800);
  const s0 = Object.assign({}, D.r41p5m().r41snd.sent), l0 = N().stat.snd;
  for (const n of ["guard", "guardShield", "guardDeflect", "parryJust", "parryCounter", "counter", "sealShield"]) { D.r41nPlay(n, {}); await T.sleep(450); }
  await T.sleep(200);
  const s1 = D.r41p5m().r41snd.sent, d = {};
  for (const x of Object.keys(s1)) if (s1[x] - (s0[x] || 0)) d[x] = s1[x] - (s0[x] || 0);
  NUM.sound = { d, lp: N().stat.snd - l0 };
  ck("[P5-N] 막기 · 방패 · 결계 · 패링 · 반격 재생 = thudHit1 / thudHit2 / thudHeavy 만(armorHit · guardDeflect 01/02 · parryCounter 0) · 저역 통과 통과",
    (d.thudHit1 || 0) + (d.thudHit2 || 0) + (d.thudHeavy || 0) >= 6 && !d.armorHit1 && !d.armorHit2 && !d.guardDeflect1 && !d.guardDeflect2 && !d.parryCounter && NUM.sound.lp >= 5, NUM.sound);
});

// 3. ST.1-1 cave bear (no MID BOSS) + capsule title
await sec("bear", async () => {
  await Q.stage(1); T.safe(true, true); await T.engage(0); await T.ticks(30); T.clearEnemies(); G().waves = [];
  const t0 = Object.assign({}, N().tag.stat);
  const b = D.spawnBear(); if (b) { b.x = G().player.x + 230; b.z = G().player.z; b.attackCooldown = 9999; b.speed = 0; }
  await T.ticks(120); await T.frames(4);
  const t1 = N().tag.stat, cap = document.querySelector("[data-r41k-cap]"), B = bar();
  NUM.bear = { t0, t1, cap: cap && cap.innerText.replace(/\s+/g, " ").trim(), capBox: box(cap), ctl: box("[data-r41k-ctl]"), bar: B && B.kids.map((k) => k.t) };
  ck("[P5-N] 동굴곰 머리 위 = '석장리 동굴곰'(MID BOSS · 中 BOSS · 역할 띠 없음) · 하단 바 MID BOSS 배지 없음",
    !!b && t1.bear > t0.bear && t1.badgeCut > t0.badgeCut && B && !B.kids.some((k) => /MID BOSS|中/.test(k.t)), NUM.bear);
  ck("[P5-N] 12시 캡슐 = '1-1 · 석장리 구석기' · 오른쪽 일시정지 · 소리 버튼과 겹침 0", /^1-1 · 석장리 구석기/.test(NUM.bear.cap || "") && NUM.bear.capBox && NUM.bear.capBox.w <= 844 * 0.34 + 2 && !over(NUM.bear.capBox, NUM.bear.ctl), NUM.bear);
});

// 4. ST.4 / ST.7 captions follow the stage + zone
await sec("titles", async () => {
  const got = {};
  for (const [st, z, want] of [[4, 1, "4-2 · 천문령 추격전"], [7, 0, "7-1 · 동래성 수성전"], [8, 3, "9-4 · 우금치 결전"]]) {
    await Q.stage(st); T.safe(true, true); G().zoneIdx = z; await T.ticks(30); await T.frames(4);
    const c = document.querySelector("[data-r41k-cap]"); got[st] = c && c.innerText.replace(/\s+/g, " ").trim();
    ck("[P5-N] 캡슐 " + want, (got[st] || "").indexOf(want) === 0, got);
  }
});

// 5. Ugeumchi (internal 8): gatling nests reinforce zones 1-3 (and 4 via P5-L, denser), live <= 2, no endless stun
await sec("mg", async () => {
  await Q.stage(8); Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(20);
  const s0 = JSON.parse(JSON.stringify(N().stat.mg)); let maxLive = 0;
  for (let i = 0; i < 12; i++) { G().zoneState = "LOCKED"; G().bossActive = false; await T.ticks(60); maxLive = Math.max(maxLive, N().mg.live); }
  const s1 = N().stat.mg;
  NUM.mg = { s0, s1, maxLive, z: N().mg.z, cfg: N().mg.cfg, l: N().mg.l };
  ck("[P5-N] 우금치 1구역 전투 중 개틀링 진지 증원(동시 ≤ 2+기존) · 4구역 P5-L 증원 촘촘히(240틱 · 총 12)", s1.spawn > s0.spawn && (s1.byZone[0] || 0) >= 1 && N().mg.l.every === 240 && N().mg.l.total === 12, NUM.mg);
  ck("[P5-N] 기관총 피격 경직 ≤ 6틱 · 무적 ≥ 48틱(무한 경직 없음) · 사격 엇박", NUM.mg.cfg.flinch <= 6 && NUM.mg.cfg.iframes >= 48 && NUM.mg.cfg.gap > 0, NUM.mg.cfg);
});

// 6. ST.11 final boss: HP bar + Danbi first portal impact
await sec("final", async () => {
  await Q.stage(10); Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
  await Q.toBoss(); await T.ticks(30); await T.sleep(2600); await T.ticks(200); await T.frames(4);
  const B = bar(); NUM.bar = B;
  const gapL = B && B.box.x - B.dir.r, gapR = B && B.act.x - B.box.r;
  ck("[P5-N] 하단 보스바 = 패드 사이 · 폭 ≥ 354px(P5-L 283 +25%) · 좌우 패드 12px 이상", B && B.box.w >= 354 && gapL >= 12 && gapR >= 12, { w: B && B.box.w, gapL, gapR });
  ck("[P5-N] 배지 · 전체 이름 · PHASE · HP 겹침 0 · 잘림 0 · 말줄임 0", B && B.overlap === 0 && B.clipped === 0 && !B.ell && B.kids.some((k) => /^PHASE \d\/3$/.test(k.t)) && B.kids.some((k) => /^HP [\d,]+$/.test(k.t)) && B.kids.some((k) => /[가-힣]{2}/.test(k.t) && k.t.length >= 4 && !/PHASE|HP/.test(k.t)), { kids: B && B.kids, ell: B && B.ell, overlap: B && B.overlap, clipped: B && B.clipped, name: G().boss.name, txt: (document.querySelector("[data-r41l-boss]") || {}).innerText });
  await T.waitFor(() => Object.values(D.r41p5i().cache.st).every((s) => s === "ready"), 20000);
  const p0 = JSON.parse(JSON.stringify(N().stat.portal));
  { const b = G().boss; b.hp = Math.round(b.maxHp * 0.32); await T.ticks(70); b.hp = Math.round(b.maxHp * 0.27); }
  await T.ticks(500, () => D.r41p5i().I.st === "summon");
  await T.ticks(80, () => N().portal && N().portal.peak > 0);
  const slow = G().slowMo;
  await T.ticks(30);
  const p1 = JSON.parse(JSON.stringify(N().stat.portal));
  { const em = N().em; await T.ticks(400, () => D.r41p5i().I.vt >= em[2] + 2); }
  const p2 = N().stat.portal;
  NUM.portal = { p0, p1, p2, slow };
  ck("[P5-N] 첫 대형 포탈: portal_open_01 정점(0.40초) 동기 ±60ms · 슬로 0.35초 · 백금 섬광 · 대사 띠 1회", p1.open === p0.open + 1 && p1.peak === p0.peak + 1 && Math.abs(p1.syncMs - 400) <= 60 && slow > 0 && p1.banner >= p0.banner + 1, NUM.portal);
  ck("[P5-N] 10영웅 릴레이 = 영웅마다 작은 섬광 · 충격파 링 · 흔들림(포탈 02 와 동기)", p2.relay >= p0.relay + 3, NUM.portal);
});

// 7. Seo Hui negotiation: compact cards + bubble
await sec("seohui", async () => {
  D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(200);
  const m0 = Object.assign({}, N().stat.mini);
  D.r41mini(); await T.frames(20);
  for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
  await T.frames(40); await T.sleep(500); await T.frames(4);
  const m1 = N().stat.mini, cap = box('.r40-cap[data-r41k-mini="1"]');
  NUM.mini = { m0, m1, cap };
  ck("[P5-N] 서희 말풍선 = 내용 높이 · 카드 3장 컴팩트(세로 가운데) · 안내 띠 = 카드 위 간격", m1.bubble > m0.bubble && m1.card >= m0.card + 3 && (!cap || cap.b <= 390 * (0.5 + (430 / 540 - 0.5)) - 4), NUM.mini);
  D.r40cineSkip(); await T.frames(12); await T.sleep(300); D.r40noCine(true); D.r31autoQuiz(true);
});

X.auto = false;
const fail = R.filter((r) => !r.ok);
return { pass: fail.length === 0, n: R.length, fail: fail.map((f) => f.name), checks: R, num: NUM };
