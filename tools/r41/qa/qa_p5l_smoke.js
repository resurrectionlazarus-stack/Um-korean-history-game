// R41 PHASE 5-L smoke — iPhone landscape HUD (pause / mute in the gap · battlefield short names · boss bar between pads · guard above dash),
// OS colour emoji 0 (DOM + canvas), relic rework (slots · manifestation · 4 family passives · pause relic box), sujagi 3 shots,
// Song Sang-hyeon grounded, tiger adds = beast art, Ugeumchi MG nests (art + reinforcements), Danbi cut-in timing, casings 1/4, run sync, breath mitigation.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5l_smoke.js --size 844x390 --query "&touch=1" --out tools/r41/evidence/qa_p5l_smoke_final.json
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const L = () => D.r41p5l();
const q = (s) => document.querySelector(s);
const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
const over = (a, b) => !!(a && b && a.w > 0 && b.w > 0 && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b);
const EMO = /[☀-➿⬀-⯿⌚⌛⏩-⏺⌨⏏]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDEFF]/g;
const emoScan = (tag) => { const t = document.body.innerText || ""; const at = [...document.querySelectorAll("[title],[aria-label],[alt],[placeholder]")].map((e) => [e.getAttribute("title"), e.getAttribute("aria-label"), e.getAttribute("alt"), e.getAttribute("placeholder")].join(" ")).join(" "); const m = (t + " " + at).match(EMO) || []; return { tag, n: m.length, chars: [...new Set(m)].join("") }; };
const dm = (dx) => { const g = G(), p = g.player; D.r41spawn({ unit: "JP_BAYONET", keepPos: true }, dx || 90, 0); const e = g.enemies[g.enemies.length - 1]; e.hp = e.maxHp = 9e8; e.hitStun = 9999; e.attackCooldown = 9999; e.speed = 0; e.state = "ACTIVE"; e.x = p.x + (dx || 90); e.z = p.z; return e; };
const NUM = { emo: [] };
X.auto = true;
if (D.r41jTouch) D.r41jTouch(true);

// ── ① 정적: 수자기 3장 · 캡슐 짧은 이름 표 · 소환 · 탄피 · 보폭 · 소리
await sec("정적 구성", async () => {
  await Q.stage(1); await T.ticks(10);
  L();
  const k = L();
  NUM.static = { sujagi: k.sujagi, miss: k.stat.cap.miss, sum: k.sum, cas: k.cas, run: k.run, snd: k.snd, short: k.zones.map((z) => z.st + ":" + z.s.join("/")) };
  const caps = k.sujagi.map((s) => s.cap || "").join(" | ");
  ck("[P5-L] 수자기 컷씬 = 원래 먹 그림 3장(척화비 · 고부 캔버스 샷 0) · 3/3 자막 = 2007 귀환 → 1894 동학 · 우금치", k.sujagi.length === 3 && k.sujagi.every((s) => !s.k) && /2007/.test(k.sujagi[2].cap) && /1894/.test(k.sujagi[2].cap) && /우금치/.test(k.sujagi[2].cap) && !/척화비|고부/.test(caps), k.sujagi);
  ck("[P5-L] 캡슐 구역 이름 = 전장 짧은 이름 1:1 표(12 스테이지 48 구역 모두 표에 있음 · 끝말 폴백 0)", Object.keys(k.stat.cap.miss).length === 0 && k.zones.length === 12 && k.zones.every((z) => z.s.length >= 4 && z.s.every((s) => s && s.length <= 9)), { miss: k.stat.cap.miss, short: NUM.static.short });
  const S = (st, i) => (k.zones.find((z) => z.st === st) || { s: [] }).s[i];
  ck("[P5-L] 짧은 이름 예: 석장리 · 황산벌 · 일리천 · 귀주대첩 · 동래성 · 광성보 · 우금치 · 청산리 · 경성 결전", S(1, 0) === "석장리" && S(3, 1) === "황산벌" && S(5, 3) === "일리천" && S(6, 0) === "귀주대첩" && S(7, 0) === "동래성" && S(12, 3) === "광성보" && S(8, 3) === "우금치" && S(9, 2) === "청산리" && S(10, 3) === "경성 결전", NUM.static.short);
  ck("[P5-L] 단비 10영웅 컷인: 0.12초(7틱) 돌출 → 일격 → 31틱(0.52초) 잔상 소멸 · 영웅 연출 끝 478틱", k.sum.strikeAt === 7 && k.sum.life === 31 && k.sum.end === k.sum.em9 + 31 && k.sum.end >= 500 && k.sum.end <= 520 /* [P5-N] 포탈 임팩트 +30틱 = 508 */, k.sum);
  ck("[P5-L] 김원봉 탄피 1/4(16.2 × 6.5 → 4.1 × 1.6)", k.cas.w === 4.1 && k.cas.h === 1.6, k.cas);
  ck("[P5-L → P5-M] 대조영 · 왕건 달리기: 8장 4틱(15fps) · 사이클 32 · 접지 4 · amp 5(왕건 새 원화 = 9 · qa_runsync)", ["st04", "st05"].every((h) => k.run[h] && k.run[h].amp <= 2 /* [P5-N] 권율 기준 amp 1 */ && k.run[h].stance === 4 && k.run[h].cycle === 32 && k.run[h].names.length === 8 && k.run[h].t.join() === "0,4,8,12,16,20,24,28"), k.run);
  ck("[P5-L → P5-M] 숨결 '뚭'(breath_finisher) → P5-L 임시 cut_sever 표는 남고 실제 소리는 P5-M 정기 폭발 녹음(combo5_burst 01 / 02)", k.snd && k.snd.breath && k.snd.breath.to === "cutSever" && D.r41p5m().live.breath.to === "combo5Burst1", { l: k.snd, m: D.r41p5m().live.breath });
});

// ── ② 아이폰 가로 HUD: 일시정지 / 음소거 · 캡슐 · 막기 · 보스 체력바
await sec("모바일 HUD", async () => {
  await Q.stage(3); Q.deployHero(1); T.safe(true, true); await T.engage(3); await T.ticks(150); await T.ticks(400, () => D.r41p5l().stat.tag.band >= 1); await T.ticks(20); await T.frames(4); // 보스 붓 띠 = 등장 카드(bossIntro 90 + 150틱) 걷힌 뒤
  const root = q("[data-r41ui]");
  const cap = q("[data-r41k-cap]"), ctl = q("[data-r41k-ctl]");
  const btns = ctl ? [...ctl.querySelectorAll("button")].filter((b) => getComputedStyle(b).display !== "none").map(box) : [];
  const right = q(".absolute.top-2\\.5.right-2\\.5");
  const rightBoxes = right ? [...right.children].map(box).filter((b) => b && b.w > 0) : [];
  const guard = q("[data-r41l-guard]"), dash = [...document.querySelectorAll('[data-testid="pad-action"] > button')].find((b) => /돌진/.test(b.innerText));
  const bb = q("[data-r41l-boss]"), pa = q('[data-testid="pad-action"]'), pd = q('[data-testid="pad-dir"]'), pi = q('[data-testid="pad-items"]');
  NUM.hud = { mob: root && root.getAttribute("data-r41mob"), vw: innerWidth, vh: innerHeight, cap: box(cap), capTxt: cap ? cap.innerText.replace(/\s+/g, " ").trim() : null, hearts: cap ? cap.querySelectorAll(".r41l-ht").length : 0, ctl: box(ctl), btns, right: rightBoxes, guard: box(guard), dash: box(dash), boss: box(bb), pad: box(pa), dir: box(pd), items: box(pi), chips: !!q('[data-testid="buff-chips"]') };
  const H = NUM.hud;
  ck("[P5-L] 모바일 레이아웃(844×390 · 터치)", H.mob === "1" && H.vw === 844, { mob: H.mob, vw: H.vw, vh: H.vh });
  ck("[P5-L] 일시정지 · 음소거 = 캡슐 오른쪽 틈의 작은 터치 버튼 2개(보임 · 캡슐 · K.O. 패널과 겹침 0)", H.btns.length >= 2 && H.btns.every((b) => b.w >= 24 && b.h >= 24 && b.t >= 0 && b.b <= 60 && !over(b, H.cap) && H.right.every((r) => !over(b, r))), { btns: H.btns, cap: H.cap, right: H.right });
  ck("[P5-L] 캡슐 = 「3-2 · 황산벌」 짧은 이름 · 단색 루비 하트 3(CSS)", /^3-\d · \S/.test(H.capTxt || "") && H.hearts === 3 && H.cap && H.cap.w <= 844 * 0.34 + 2 /* [P5-N] 34vw */, { txt: H.capTxt, hearts: H.hearts, cap: H.cap });
  ck("[P5-L] '막기' = '돌진' 바로 위(가운데 x ±14 · 아래 끝 ≤ 돌진 위 끝)", H.guard && H.dash && Math.abs((H.guard.l + H.guard.r) / 2 - (H.dash.l + H.dash.r) / 2) <= 14 && H.guard.b <= H.dash.t + 2 && H.dash.t - H.guard.b < 40, { guard: H.guard, dash: H.dash });
  ck("[P5-L] 보스 체력바 = 방향 패드 · 행동 패드 · 아이템 줄과 겹침 0", H.boss && H.boss.w > 180 && !over(H.boss, H.pad) && !over(H.boss, H.dir) && !over(H.boss, H.items), { boss: H.boss, pad: H.pad, dir: H.dir, items: H.items });
  // 성물 뱃지 칩: 전설 · 유물이 있어도 패드에 글자 칩 없음 · 막기 자리 그대로
  const g = G(); g.relicBuff = { t: 600, era: 3, name: "테스트 유물", icon: "🏺" }; g.legend = { era: 3, name: "테스트 전설", icon: "🔱", art: "legend3_hyangno" };
  await T.ticks(6); await T.frames(3);
  const guard2 = box(q("[data-r41l-guard]"));
  ck("[P5-L] 유물 · 전설이 있어도 패드 글자 뱃지 0 · 막기 위치 고정", !q('[data-testid="buff-chips"]') && guard2 && Math.abs(guard2.t - H.guard.t) <= 1 && Math.abs(guard2.l - H.guard.l) <= 1, { chips: !!q('[data-testid="buff-chips"]'), guard: H.guard, guard2 });
  g.relicBuff = null; g.legend = null;
  // 적장 띠 · 보스 이름표
  const k = L();
  ck("[P5-L] 보스 등장 = 섬광 + '적장 OOO!' 붓 띠 · 보스 머리 위 42px 붓글씨 이름표", k.stat.tag.band >= 1 && k.stat.tag.boss > 10, k.stat.tag);
  NUM.emo.push(emoScan("ST.3 보스전 HUD"));
});

// ── ③ 성물: 현현(슬로 · 자동 복귀 / 공격 입력 닫힘) · 슬롯 · 계열 패시브 4종 · 성물함
await sec("성물", async () => {
  await Q.stage(3); Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(20); T.clearEnemies(); G().waves = [];
  const g = G();
  const ok1 = D.r41lAwaken("era3_hwarang_sword"); await T.ticks(2);
  const k1 = L();
  NUM.man = { ok1, man: k1.man, slow: k1.slow, got: k1.stageGot };
  await T.sleep(800); await T.frames(3);
  const slots = [...document.querySelectorAll('[data-testid="relic-slots"] .r41l-slot')].map((s) => ({ b: box(s), img: !!s.querySelector("img[src*='.webp']"), fam: s.getAttribute("data-fam") }));
  const danbi = box(q('[data-testid="hud-danbi"]'));
  NUM.slots = { slots, danbi };
  ck("[P5-L] 성물 현현: 획득 순간 0.7초 슬로(0.35배속 42프레임) · 화면 층 연출 시작", ok1 && k1.man && k1.man.id === "era3_hwarang_sword" && k1.slow >= 30, NUM.man);
  ck("[P5-L] 단비 옆 24×24 금테 슬롯에 성물 .webp 아이콘", slots.length === 1 && slots[0].img && slots[0].b.w >= 23 && slots[0].b.w <= 25 && Math.abs(slots[0].b.h - slots[0].b.w) <= 1 && danbi && slots[0].b.l > danbi.l && slots[0].b.t < danbi.b + 30, NUM.slots);
  D.r41lKill(); await T.ticks(2);
  const k2 = L();
  ck("[P5-L] 공격 입력 = 현현 즉시 닫힘(루프 멈춤 없음 · 슬로 해제)", !k2.man && k2.stat.relic.dismiss >= 1 && k2.slow <= 2, { man: k2.man, dismiss: k2.stat.relic.dismiss, slow: k2.slow });
  // 자동 복귀(진짜 시간 1.2초)
  D.r41lAwaken("legend2_cheonbuin"); await T.ticks(2);
  const t0 = performance.now(); await T.sleep(1400); await T.waitFor(() => !D.r41p5l().man, 4000); await T.ticks(3);
  const k3 = L();
  ck("[P5-L] 현현은 1.2초 뒤 저절로 닫힌다(입력 없이)", !k3.man && k3.stat.relic.auto >= 1, { man: k3.man, auto: k3.stat.relic.auto, ms: Math.round(performance.now() - t0) });
  // 무기: 4타마다 검기
  const e = dm(90); await T.ticks(2);
  for (let i = 0; i < 16; i++) { T.tap("j"); await T.ticks(5); }
  await T.ticks(20);
  const k4 = L();
  ck("[P5-L] 무기 계열 = 4타마다 먹빛 · 금빛 검기(동시 3 · 명중)", k4.stat.relic.wave >= 1 && k4.stat.relic.waveHit >= 1 && (k4.stat.relic.flash.weapon || 0) >= 1, { wave: k4.stat.relic.wave, hit: k4.stat.relic.waveHit, l: k4.l });
  // 문화: 12초 금빛 파동(짧은 기절 + 5% 회복)
  g.stats.hp = Math.round(g.stats.maxHp * 0.5); const hp0 = g.stats.hp;
  D.r41lFam("cu", 716); await T.ticks(8);
  const k5 = L();
  ck("[P5-L] 문화 계열 = 12초 금빛 파동(주변 적 기절 + 체력 5% 회복)", k5.stat.relic.pulse >= 1 && k5.stat.relic.pulseHit >= 1 && g.stats.hp > hp0, { pulse: k5.stat.relic.pulse, hit: k5.stat.relic.pulseHit, hp0, hp: g.stats.hp });
  // 화약: 돌진 · 어퍼 불꽃 파편
  D.r41lAwaken("era4_hwatong_sword"); D.r41lKill(); await T.ticks(3);
  g.stats.level = 15; await T.ticks(2);
  T.tap("k"); await T.ticks(40); T.tap("l"); await T.ticks(40);
  const k6 = L();
  ck("[P5-L] 화약 계열 = 돌진 · 어퍼 때 불꽃 파편(30틱 쿨 · 동시 10)", k6.stat.relic.fire >= 1, { fire: k6.stat.relic.fire, fireHit: k6.stat.relic.fireHit, fams: k6.fams });
  // 독립 · 인장: 15초마다 피해 1회 무효 + 각성 +15
  D.r41lAwaken("legend6_seal"); D.r41lKill(); await T.ticks(3);
  D.r41lFam("se", 898); await T.ticks(5);
  const armed = L().sealOn;
  g.player.invincibleTimer = 0; g.player.downTimer = 0; g.stats.ult = 10; const hpB = g.stats.hp;
  const res = D.r41lHurt(40); await T.ticks(2);
  const k7 = L();
  ck("[P5-L] 독립 · 인장 계열 = 15초 충전 → 받는 피해 1회 무효 + 각성 +15", armed && res === "shield" && g.stats.hp === hpB && g.stats.ult >= 25 && k7.stat.relic.sealBlock >= 1 && !k7.sealOn, { armed, res, hpB, hp: g.stats.hp, ult: g.stats.ult, blk: k7.stat.relic.sealBlock });
  await T.frames(3);
  const nSlots = document.querySelectorAll('[data-testid="relic-slots"] .r41l-slot').length;
  ck("[P5-L] 슬롯 4칸(무기 · 문화 · 화약 · 인장) · 발동 때 슬롯 깜박(계열별 횟수)", nSlots === 4 && ["weapon", "culture", "fire", "seal"].every((f) => (k7.stat.relic.flash[f] || 0) >= 1), { nSlots, flash: k7.stat.relic.flash });
  // 일시정지 성물함
  const pb = q('[data-r41k-ctl] button[aria-label="일시정지"]'); if (pb) pb.click(); await T.sleep(200); await T.frames(4);
  const rb = q('[data-testid="relic-box"]');
  NUM.box = { state: T.state(), rows: rb ? rb.querySelectorAll(".r41l-row").length : 0, txt: rb ? rb.innerText.replace(/\s+/g, " ").slice(0, 300) : null };
  ck("[P5-L] 일시정지 '획득한 성물함' = 아이콘 · 한 줄 역사 · 효과(4줄)", T.state() === "PAUSED" && NUM.box.rows === 4 && /획득한 성물함/.test(NUM.box.txt || "") && /4타마다/.test(NUM.box.txt || ""), NUM.box);
  NUM.emo.push(emoScan("일시정지 창"));
  const rs = q('[data-r41k-ctl] button[aria-label="재개"]') || pb; if (rs) rs.click(); await T.sleep(200); await T.frames(2);
});

// ── ④ 이모지 0: DOM 화면 여러 장 · 캔버스 글자
await sec("이모지", async () => {
  await Q.stage(8); Q.deployHero(2); T.safe(true, true); await T.engage(1); await T.ticks(120); await T.frames(3);
  NUM.emo.push(emoScan("ST.8 황룡촌 HUD · 말풍선"));
  await Q.stage(1); Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(60); await T.frames(3);
  NUM.emo.push(emoScan("ST.1 HUD"));
  const c = document.createElement("canvas").getContext("2d"); c.font = "20px sans-serif";
  const w1 = c.measureText("📜 ⚔♥✦🔥").width, w2 = c.measureText("史 ◆◆◆◆").width;
  const k = L();
  NUM.cv = { w1, w2, stat: k.stat.emo };
  ck("[P5-L] DOM 화면(보스전 HUD · 일시정지 · 말풍선 · ST.1) 글자 · 속성의 OS 컬러 이모지 0", NUM.emo.length >= 4 && NUM.emo.every((s) => s.n === 0), NUM.emo);
  ck("[P5-L] 캔버스 글자(fillText · strokeText · measureText)도 그리는 순간 바꾼다(📜 → 史 · 나머지 → ◆) · 바꾼 횟수 > 0", Math.abs(w1 - w2) < 0.01 && k.stat.emo.dom > 0 && k.stat.emo.cv > 0, NUM.cv);
});

// ── ⑤ 송상현 접지 · 호랑이 증원 · 우금치 기관총
await sec("NPC · 몹", async () => {
  await Q.stage(7); Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(240); await T.frames(4);
  const k1 = L();
  ck("[P5-L] 동래성 송상현 = 깊이 정렬 개체(z 372 · 발 = 원화 바닥선 470) · 무거운 그림자", k1.song && k1.song.z === 372 && k1.stat.song.body > 0, { song: k1.song, body: k1.stat.song.body });
  await Q.stage(1); Q.deployHero(1); T.safe(true, true); await T.engage(3); await T.ticks(120);
  const g = G(), b = g.boss;
  if (b) { b.hp = b.maxHp * 0.6; await T.ticks(90); b.hp = b.maxHp * 0.28; await T.ticks(90); }
  await T.frames(3);
  const adds = g.enemies.filter((e) => e.state !== "DYING").map((e) => ({ role: e.mobRole || null, unit: e.unit || null, art: e._assetFrame || e._mobArt ? 1 : 0 }));
  const k2 = L();
  NUM.tiger = { adds, role: k2.stat.tiger.role };
  ck("[P5-L] 호랑이 증원(노란 줄무늬 절차 사각 = 역할 없는 1시대 몹) → 늑대 / 하이에나 원화 · 역할 없는 몹 0", k2.stat.tiger.role >= 1 && adds.length >= 1 && adds.every((a) => a.role === "WOLF" || a.role === "HYENA" || a.role === "BEAR" || a.role === "RHINO"), NUM.tiger);
  await Q.stage(8); Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(30);
  await T.ticks(800, () => L().stat.mg.spawn >= 2);
  await T.ticks(60); await T.frames(4);
  const g2 = G(), k3 = L();
  const mg = g2.enemies.filter((e) => e.unit === "MG_NEST" && e.state !== "DYING").map((e) => ({ af: e._assetFrame || null, x: Math.round(e.x - g2.cameraX) }));
  NUM.mg = { plan: k3.mgPlan, spawn: k3.stat.mg.spawn, mg, gat: g2.enemies.filter((e) => e.unit === "GATLING").length };
  ck("[P5-L → P5-M] 우금치(내부 8 · 4구역) 기관총 진지 = 1894 개틀링 포 진지 원화(st08_mg_nest) · 증원 ≥ 2 · 절차 픽셀 0", k3.stat.mg.spawn >= 2 && mg.length >= 1 && mg.every((m) => !!m.af), NUM.mg);
});

X.auto = false;
if (D.r41jTouch) D.r41jTouch(false);
const fail = R.filter((r) => !r.ok);
return { pass: R.length - fail.length, total: R.length, fail: fail.map((f) => f.name), checks: R, num: NUM };
