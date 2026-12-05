// PHASE 5-N iPhone landscape check (844×390, touch): ST.11 final boss HP bar (PHASE + HP no overlap) + smaller head name · ST.1-1 cave bear (no MID BOSS) +
// stage title capsule · Seo Hui negotiation (compact cards) · Dae Jo-yeong / Wang Geon run · ST.11 Danbi portal impact.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5n.js --dir <OUT> --size 844x390 --query "&touch=1"
X.v.stop = () => { X.auto = false; };
X.v.box = (s) => { const el = typeof s === "string" ? document.querySelector(s) : s; if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
X.v.over = (a, b) => !!(a && b && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b);
X.v.bar = () => {
  const el = document.querySelector("[data-r41l-boss]");
  if (!el) return null;
  const kids = [...el.querySelectorAll("span")].filter((s) => s.children.length === 0 && s.innerText.trim()).map((s) => ({ t: s.innerText.trim(), b: X.v.box(s), clip: s.scrollWidth > s.clientWidth + 1 }));
  let overlap = 0;
  for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (X.v.over(kids[i].b, kids[j].b)) overlap++;
  return { box: X.v.box(el), kids, overlap, clipped: kids.filter((k) => k.clip).length, dir: X.v.box('[data-testid="pad-dir"]'), act: X.v.box('[data-testid="pad-action"]') };
};
X.v.N = () => (D.r41p5n ? D.r41p5n() : null);
// ── 1. ST.11(내부 10) 최종 보스: 하단 HP 바 · 머리 위 이름
X.auto = true; await X.Q.stage(10); X.Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
await X.Q.toBoss(); await T.ticks(30); await T.sleep(2600); await T.ticks(200);
X.v.ret = { bar: X.v.bar(), n: X.v.N() && X.v.N().tag, cap: X.v.box("[data-r41k-cap]"), capTxt: (document.querySelector("[data-r41k-cap]") || {}).innerText };
X.v.stop();
//# SHOT n01_st11_boss_bar
// ── 2. ST.1-1 동굴곰(MID BOSS 제거 · 한국어 이름만) + 12시 제목
X.auto = true; await X.Q.stage(1); T.safe(true, true); await T.engage(0); await T.ticks(30); T.clearEnemies(); G().waves = [];
{ const b = D.spawnBear(); if (b) { b.x = G().player.x + 230; b.z = G().player.z; b.attackCooldown = 9999; b.speed = 0; } }
await T.ticks(90);
X.v.ret = { cap: (document.querySelector("[data-r41k-cap]") || {}).innerText, capBox: X.v.box("[data-r41k-cap]"), n: X.v.N() && X.v.N().tag };
X.v.stop();
//# SHOT n02_st1_bear_title
// ── 3. 서희의 담판(카드 3장 · 말풍선 · 안내 띠)
X.auto = true; D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(200);
D.r41mini(); await T.frames(20);
for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
await T.frames(40); await T.sleep(500); await T.frames(4);
X.v.ret = { n: X.v.N() && X.v.N().mini, cards: X.v.box('[data-testid="mini-cards"]') };
X.v.stop();
//# SHOT n03_seohui
X.auto = true; D.r40cineSkip(); await T.frames(12); await T.sleep(300); D.r40noCine(true); D.r31autoQuiz(true);
// ── 4. 대조영(ST.4) · 왕건(ST.5) 달리기
X.auto = true; await X.Q.stage(4); X.Q.deployHero(1); T.safe(true, true); T.clearEnemies(); G().waves = []; G().zoneState = "GO"; G().zoneIdx = 1; G().bossActive = false;
G().player.x = 1500; G().player.z = 420; G().player.facing = 1; await T.frames(10);
T.down("d"); await T.ticks(40); X.v.ret = D.r41syncOut(); X.auto = false;
//# SHOT n04a_dae_run
X.auto = true; await T.ticks(7); X.v.ret = D.r41syncOut(); X.auto = false;
//# SHOT n04b_dae_run_b
X.auto = true; T.up("d"); await T.ticks(4);
await X.Q.stage(5); X.Q.deployHero(1); T.safe(true, true); T.clearEnemies(); G().waves = []; G().zoneState = "GO"; G().zoneIdx = 1; G().bossActive = false;
G().player.x = 1500; G().player.z = 420; G().player.facing = 1; await T.frames(10);
T.down("d"); await T.ticks(40); X.v.ret = D.r41syncOut(); X.auto = false;
//# SHOT n04c_wang_run
X.auto = true; await T.ticks(7); X.v.ret = D.r41syncOut(); X.auto = false;
//# SHOT n04d_wang_run_b
X.auto = true; T.up("d"); await T.ticks(4);
// ── 5. ST.11 최종 포털 개방 임팩트(단비 첫 대형 포털)
X.auto = true; await X.Q.stage(10); X.Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
await X.Q.toBoss(); await T.ticks(30);
await T.waitFor(() => Object.values(D.r41p5i().cache.st).every((s) => s === "ready"), 20000);
{ const b = G().boss; b.hp = Math.round(b.maxHp * 0.32); await T.ticks(70); b.hp = Math.round(b.maxHp * 0.27); }
await T.ticks(500, () => D.r41p5i().I.st === "summon");
await T.ticks(60, () => X.v.N() && X.v.N().portal && X.v.N().portal.peak > 0);
await T.ticks(2);
X.v.ret = { n: X.v.N() && X.v.N().portal, vt: D.r41p5i().I.vt };
X.v.stop();
//# SHOT n05a_portal_peak
X.auto = true; await T.ticks(16); X.v.ret = { n: X.v.N() && X.v.N().portal, vt: D.r41p5i().I.vt }; X.v.stop();
//# SHOT n05b_portal_banner
X.auto = true; { const p = D.r41p5i(); await T.ticks(300, () => D.r41p5i().I.vt >= p.em[2] + 2); } X.v.ret = { n: X.v.N() && X.v.N().portal, vt: D.r41p5i().I.vt }; X.v.stop();
//# SHOT n05c_portal_relay
