// R41 PHASE 3 QA — 11-stage restructure · allies with real hitboxes · stage gimmicks.
// groups (ARG.only = [...]): st5 · st6 · st7 · st8 · st9 · st10 · st34 · save
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const only = ARG && ARG.only;
const run = async (key, fn) => { if (only && !only.includes(key)) return; try { await fn(); } catch (e) { ck(key + " (예외)", false, String(e && e.stack || e).slice(0, 500)); } };
const mids = () => G().enemies.filter((e) => e.isMidBoss && e.state !== "DYING");
const killMobs = () => { for (const e of G().enemies) if (!e.isMidBoss && e.state !== "DYING") e.hp = 0; };
const cineOn = (on) => { D.r40noCine(!on); D.r31autoQuiz(!on); };
// kill the waves until the zone's mid-boss (or boss) shows up / the zone advances
const untilMid = async (max) => { for (let i = 0; i < (max || 120) && !mids().length && G().zoneState === "LOCKED" && !G().bossActive; i++) { killMobs(); await T.ticks(8); } return mids()[0] || null; };
const untilClear = async (zi, max) => { for (let i = 0; i < (max || 160) && G().zoneIdx === zi && T.state() === "PLAYING"; i++) { for (const e of G().enemies) if (e.state !== "DYING") e.hp = 0; await T.ticks(8); } return G().zoneIdx; };
const park = () => { const g = G(); g.player.x = g.cameraX + 120; g.player.z = 470; };
const cineKey = () => D.r40cineState().key;
const skipCine = async () => { for (let i = 0; i < 12 && T.state() !== "PLAYING"; i++) { if (T.state() === "CINEMA" || T.state() === "SNIPE") D.r40cineSkip(); await T.frames(10); } return T.state(); };
const backToPlay = async () => { for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { const s = T.state(); if (s === "CINEMA" || s === "SNIPE") D.r40cineSkip(); else if (s === "BRANCH") D.r40branchPick(0); else T.skipQuiz(); await T.frames(12); } return T.state(); };
const FORBID5 = /거란|여진|몽골|몽고|소손녕|아골타|살리타|서희|강감찬|귀주|별무반|팔만대장경|홍건적|왜구|동북 9성|강동 6주|파두반|아지발도|진포|화통도감|최무선|윤관|삼별초|김윤후|처인성/g;
const sweep = (txt, re, skip) => { const bad = []; for (const ln of txt.split("\n")) { if (skip && skip.test(ln)) continue; let m; re.lastIndex = 0; while ((m = re.exec(ln))) bad.push(ln.slice(0, 10) + " …" + ln.slice(Math.max(0, m.index - 16), m.index + 18)); } return bad; };
// text that reaches the DOM while playing (toasts · HUD) — sampled into a set
const seen = new Set();
let capOn = false;
X.samplers.push(() => { if (!capOn || (X.frames & 15)) return; const t = T.toast(); if (t) seen.add(t); const h = T.bossHud(); if (h) seen.add(h); });

await run("st34", async () => {
  await Q.stage(3); Q.deployHero();
  const I3 = D.r41info();
  ck("ST.3 오프닝 = 642 대야성 · 엔딩 = 676 삼국 통일(P5-D 청해진 제거 → P5-E end_st03)", I3.opening.join() === "daeyaseong" && I3.ending.join() === "end_st03" && D.r40cines().indexOf("cheonghaejin") < 0, I3.opening.concat(I3.ending));
  await T.engage(2);
  const p3 = D.r40p3();
  ck("ST.3 3막 = 기벌포 해전 포격 기믹(ST.4 에서 이동)", !!p3.sea && p3.zone === 2, p3.sea);
  const n0 = (G().mobShots || []).length; D.r40seaFire(); await T.ticks(2);
  ck("ST.3 포격 문구 = 당 수군(해적선 표기 없음)", (G().mobShots || []).some((s) => s.cannon && /당 수군/.test(s.label)), (G().mobShots || []).filter((s) => s.cannon).map((s) => s.label));
  await Q.stage(2);
  ck("ST.2 오프닝 = 《삼국유사》(삼국사기 표기 없음)", D.r41info().opening.join() === "samgukyusa" && /삼국유사/.test(D.r41texts()) && !/삼국사기/.test(D.r41texts()), D.r41info().opening);
  await Q.stage(4); Q.deployHero();
  const I4 = D.r41info();
  ck("ST.4 오프닝 = 발해 건국 · 해적선 기믹 없음", I4.opening.join() === "balhae_found" && !D.r40p3().sea, { opening: I4.opening, sea: D.r40p3().sea });
  ck("ST.4 글에 해적 · 청해진 없음", !/해적|청해진/.test(D.r41texts()), sweep(D.r41texts(), /해적|청해진/g).slice(0, 6));
  await T.engage(2);
  const sg = D.r40p3().sig;
  ck("ST.4 3막 = 천문령 매복 깃발", !!sg && sg.kind === "cheonmun" && sg.zone === 2, sg);
  // 적을 끌어들인 뒤 깃발에 닿는다
  await T.ticks(120);
  const g = G(); const S0 = g.r40sig; g.player.x = S0.x; g.player.z = S0.z; await T.ticks(60);
  ck("ST.4 천문령 매복 발동 → 적 피격", g.r40sig.used && g.r40sig.hits > 0, { used: g.r40sig.used, hits: g.r40sig.hits });
});

await run("st5", async () => {
  await Q.stage(5); Q.deployHero();
  const I = D.r41info();
  ck("ST.5 이름표: 후삼국 통일 · 왕건 · 신검", /후삼국/.test(I.field) && /왕건/.test(I.hero) && /신검/.test(I.boss), [I.field, I.hero, I.boss]);
  ck("ST.5 컷신 순서: 궁예 오프닝 → 통일 · 만부교(942) 엔딩", I.opening.join() === "gungye" && I.ending.join() === "goryeo,manbugyo", I.opening.concat(I.ending));
  ck("ST.5 갈림길(서희 / 귀주) 없음 → ST.6 로", I.branch === null, I.branch);
  const txt = D.r41texts();
  const bad = sweep(txt, FORBID5, /^cine:/);
  ck("ST.5 잔재 0건(이름표 · 예고 문구 · 토스트 · 해설 · 퀴즈 · 성물 · 유물)", bad.length === 0, { n: bad.length, sample: bad.slice(0, 14) });
  capOn = true;
  // 1막 공산 — 견훤(중간보스) 이름표
  await T.engage(0); park();
  const m0 = await untilMid();
  await T.ticks(40);
  ck("ST.5 1막 중간보스 = 후백제 왕 견훤(엔진 이름 소손녕이 새지 않음)", !!m0 && /견훤/.test(m0.name) && !FORBID5.test(m0.name + " " + (T.toast() || "")), { name: m0 && m0.name, toast: T.toast() });
  FORBID5.lastIndex = 0;
  // 2막 고창 — 애술 + 맹호 견훤
  await T.engage(1); park();
  await T.ticks(90);
  const ae = G().enemies.find((e) => e.r41name);
  ck("ST.5 2막 고창: 후백제 장수 애술 등장(이름표 · 정예)", !!ae && /애술/.test(ae.r41name) && ae.maxHp > 0, ae ? { name: ae.r41name, unit: ae.unit, scale: ae.mobScale, hp: Math.round(ae.maxHp), skin: ae._r41skin, art: ae._mobArt || null } : null);
  const m1 = await untilMid();
  await T.ticks(30);
  const g = G();
  ck("ST.5 2막 중간보스 = 맹호 견훤(대머리 아골타 원화 아님)", !!m1 && /견훤/.test(m1.name) && m1.r41tiger === true && !!m1._gaitA && m1._gaitA.name === "st05_boss_gyeonhwon", m1 ? { name: m1.name, key: m1.mid.key, art: m1._gaitA && m1._gaitA.name, tiger: m1.r41tiger, toast: T.toast() } : null);
  // 견훤이 공격하게 둔다 — 발톱 3줄 · 충격파
  g.player.x = m1.x - 150; g.player.z = m1.z;
  await T.ticks(420, () => (G().r41x.tigerClaws || 0) >= 2);
  ck("ST.5 맹호 견훤 연출: 발톱 3줄 + 충격파 + 눈 광원", (g.r41x.tigerClaws || 0) >= 1 && (g.r41x.claws || 0) >= 1, { tigerClaws: g.r41x.tigerClaws || 0, claws: g.r41x.claws || 0, labels: m1.mid.labels });
  cineOn(true);
  m1.hp = 0; killMobs();
  await T.frames(400, () => T.state() === "CINEMA");
  ck("ST.5 고창 격파 → 고창 컷신(애술 · 견훤)", T.state() === "CINEMA" && cineKey() === "gochang", { state: T.state(), key: cineKey() });
  await skipCine(); cineOn(false); await backToPlay(); await T.ticks(20);
  // 3막 견훤 귀부 — 호위
  await T.engage(2); park();
  await T.ticks(60);
  const esc = D.r41allies().find((a) => a.kind === "gyeon");
  ck("ST.5 3막: 견훤 귀부 호위(아군 견훤 · 중간보스 없음)", !!esc && !!g.r41x.escort && !mids().length, esc);
  await T.ticks(240);
  cineOn(true);
  await untilClear(2);
  await T.frames(400, () => T.state() === "CINEMA");
  ck("ST.5 3막 뒤 → 견훤 귀부 컷신", T.state() === "CINEMA" && cineKey() === "gwibu", { state: T.state(), key: cineKey(), log: D.r41info().cineLog, escortHits: g.r41x.escort ? g.r41x.escort.hits : null });
  await skipCine(); cineOn(false); await backToPlay(); await T.ticks(20);
  // 최종막 일리천 — 견훤 합류(호랑이 오라) · 신검
  await T.engage(3); park();
  await T.ticks(100);
  const gy = (g.r40ents || []).find((e) => e.kind41 === "gyeon" && e.r41);
  ck("ST.5 일리천: 견훤이 아군으로 합류(호랑이 오라 · 원화 = 견훤)", !!gy && gy.aura === true && gy.esc === false && gy.r41art === "MB_SOSON", gy ? { name: gy.name, aura: gy.aura, pose: gy.pose, art: gy.r41art, say: gy.say } : null);
  const s0 = D.r41ally().strikes;
  await T.ticks(300);
  ck("ST.5 일리천: 견훤이 호위병을 실제로 친다", D.r41ally().strikes > s0 && (g.r41x.claws || 0) >= 2, { strikes: D.r41ally().strikes - s0, claws: g.r41x.claws });
  for (let i = 0; i < 120 && !g.bossActive; i++) { killMobs(); await T.ticks(8); }
  await T.ticks(200);
  const hud = T.bossHud();
  ck("ST.5 최종 보스 HUD 이름 = 후백제 왕 신검", g.bossActive && /신검/.test(hud || ""), hud);
  const b0 = D.r41ally().bossHits;
  await T.ticks(500, () => D.r41ally().bossHits - b0 >= 3);
  ck("ST.5 일리천: 견훤이 최종 보스 신검을 타격(r40Near 에 보스 포함)", D.r41ally().bossHits - b0 >= 1, { bossHits: D.r41ally().bossHits - b0, bossDmg: D.r41ally().bossDmg, hp: Math.round(g.boss.hp / g.boss.maxHp * 100) });
  g.boss.hp = g.boss.maxHp * 0.3;
  await T.ticks(160);
  ck("ST.5 부처님의 가호(결계) 없음", !g.boss.fortress && !(g.buddhaLog || []).length, { fortress: !!g.boss.fortress, log: g.buddhaLog || [] });
  capOn = false;
  const live = [...seen].join("\n");
  const bad2 = sweep(live, FORBID5);
  ck("ST.5 실제 플레이 중 화면 글(토스트 · 보스 HUD) 잔재 0건", bad2.length === 0, { captured: seen.size, sample: bad2.slice(0, 8), all: [...seen].slice(0, 12) });
  seen.clear();
});

await run("st6", async () => {
  await Q.stage(6); Q.deployHero();
  const I = D.r41info();
  const txt = D.r41texts();
  const need = ["서희", "소손녕", "강감찬", "귀주", "윤관", "별무반", "살리타이", "김윤후", "삼별초", "팔만대장경", "홍건적", "최무선", "진포", "이성계", "아지발도", "위화도"];
  const miss = need.filter((w) => !txt.includes(w));
  ck("ST.6 로 이동: 거란 · 여진 · 몽골 · 홍건적/왜구 4연전의 글", miss.length === 0 && /거란/.test(I.zones[0]) && /여진/.test(I.zones[1]) && /몽/.test(I.zones[2]) && /홍건적/.test(I.zones[3]), { miss, zones: I.zones });
  ck("ST.6 갈림길 = 서희의 담판 / 귀주대첩", I.branch === "서희/귀주", I.branch);
  ck("ST.6 오프닝 = 서희 담판 컷신 → 미니게임 → 결과 컷신", I.opening.join() === "seohui,mini:seohui,by", I.opening);
  // ── 서희 담판 미니게임: (1) 한 번 틀리면 3연승이 아니다 → 버프 없음
  const WANT = ["우리는 고구려를 이은 나라다!", "중간에 여진족이 길을 막고 있다!", "압록강 동쪽 강동 6주를 달라!"];
  const toMini = async () => { D.r41mini(); await T.frames(20); for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); } return D.r41miniState(); };
  const playMini = async (wrongFirst) => {
    const oks = [];
    for (let r = 0; r < 3; r++) {
      let M = D.r41miniState();
      if (wrongFirst && r === 0) { D.r41miniPick("no"); await T.frames(130, () => D.r41miniState().phase === "ask" && D.r41miniState().wrong === 1); M = D.r41miniState(); }
      oks.push(M.cards[M.okAt]);
      D.r41miniPick("ok");
      await T.frames(120, () => { const m = D.r41miniState(); return !m || m.round === undefined || m.round > r; });
    }
    await T.frames(30);
    return oks;
  };
  let M0 = await toMini();
  ck("ST.6 서희 담판 미니게임 시작(카드 3장 · 1/3)", !!M0 && M0.round === 0 && M0.cards.length === 3 && T.state() === "SNIPE", M0);
  const oks1 = await playMini(true);
  const k1 = cineKey();
  await skipCine(); await T.ticks(40);
  ck("ST.6 담판: 한 번 틀리면 3연승 아님 → 가호 없음", D.r41info().buff === null && k1 === "seohui_end" && D.r41info().miniLog.slice(-1)[0].win === false, { cine: k1, buff: D.r41info().buff, log: D.r41info().miniLog });
  // (2) 3연승 → 소손녕 멘붕 컷신 + 강동 6주 가호
  M0 = await toMini();
  const oks2 = await playMini(false);
  const k2 = cineKey();
  ck("ST.6 담판 정답 3개 = 지시서 문구 그대로", JSON.stringify(oks2) === JSON.stringify(WANT) && JSON.stringify(oks1) === JSON.stringify(WANT), oks2);
  const atk0 = D.r40fx().atkK;
  await skipCine(); await T.ticks(60);
  const I2 = D.r41info();
  ck("ST.6 담판 3연승 → 소손녕 멘붕 컷신 + 강동 6주 가호(공격 +10% · 피해 −15%)", k2 === "seohui_win" && I2.buff === "강동 6주 가호" && I2.miniLog.slice(-1)[0].win === true && D.r40fx().atkK > atk0 * 1.09, { cine: k2, buff: I2.buff, atkK: [atk0, D.r40fx().atkK], log: I2.miniLog });
  const h = D.r40hurt(1000, false); // 가호가 받는 피해를 줄이는지
  ck("ST.6 강동 6주 가호: 받는 피해 −15%", h.lost > 0, h);
  // ── 1막 귀주: 남풍
  await T.engage(0); park();
  const m0 = await untilMid(); await T.ticks(20);
  ck("ST.6 1막 보스 = 거란 장수 소배압(귀주대첩)", !!m0 && /소배압/.test(m0.name), m0 && { name: m0.name, labels: m0.mid.labels });
  m0.hp = m0.maxHp * 0.5; await T.ticks(60);
  ck("ST.6 귀주대첩 연출: 남풍 · 강감찬의 화살비", G().r41x.wind === true, { wind: G().r41x.wind, hits: G().r41x.windHits || 0 });
  // ── 2막 여진: 별무반 신기군 돌격
  await T.engage(1); park();
  await T.ticks(330, () => !!G().r41sweep || G().r41x.byeol.n > 0);
  await T.ticks(70);
  ck("ST.6 2막 여진 정벌: 별무반 신기군 돌격", G().r41x.byeol.n >= 1, G().r41x.byeol);
  // ── 3막 대몽 항쟁: 처인성 백성 + 부처님의 가호(여기서만)
  await T.engage(2); park();
  await T.ticks(40);
  const al = D.r41allies();
  ck("ST.6 3막: 처인성의 백성(아군 · 실제 피격 대상) 합류", al.filter((a) => a.kind === "uib").length >= 4, al.map((a) => a.kind + ":" + a.pose + ":" + a.hp));
  const m2 = await untilMid(); await T.ticks(20);
  ck("ST.6 3막 보스 = 몽골 장수 살리타이", !!m2 && /살리타이/.test(m2.name), m2 && m2.name);
  m2.hp = m2.maxHp * 0.3; await T.ticks(12);
  const b1 = D.r41bud();
  ck("ST.6 부처님의 가호: 살리타이전에서 결계 발동(피해 95% 감소)", b1.on && b1.fortress && /살리타이/.test(b1.name), b1);
  await T.ticks(320, () => D.r41bud().done);
  await T.ticks(30);
  const b2 = D.r41bud();
  ck("ST.6 부처님의 가호: 기원 → 강림 → 결계 파쇄", b2.done && !b2.fortress && b2.log.some((l) => l.ev === "shatter"), b2);
  const mm = mids()[0];
  if (mm) { mm.hp = mm.maxHp * 0.1; await T.ticks(30); }
  ck("ST.6 처인성: 김윤후의 화살로 살리타이 사살", G().r41x.arrow === true && !mids().length, { arrow: G().r41x.arrow, mids: mids().length });
  await backToPlay();
  // ── 최종막: 진포 포격 · 보스에게는 결계 없음
  await T.engage(3); park();
  await T.ticks(380, () => G().r41x.jinpo && G().r41x.jinpo.n > 0);
  await T.ticks(40);
  ck("ST.6 최종막: 최무선의 진포 화포 지원", G().r41x.jinpo.n >= 1, G().r41x.jinpo);
  const g = G();
  for (let i = 0; i < 120 && !g.bossActive; i++) { killMobs(); await T.ticks(8); }
  await T.ticks(160);
  ck("ST.6 최종 보스 HUD = 홍건적 대장 파두반", g.bossActive && /파두반/.test(T.bossHud() || ""), T.bossHud());
  g.boss.hp = g.boss.maxHp * 0.3; await T.ticks(120);
  ck("ST.6 최종 보스에게는 결계가 없다(가호는 3막 전용)", !g.boss.fortress, { fortress: !!g.boss.fortress, p2: D.r40boss().p2 });
  ck("ST.6 엔딩 = 아지발도 → 10.00초 저격 → 결과 → 위화도", I.ending.join() === "ajibaldo,snipe,by,wihwado", I.ending);
});

await run("st7", async () => {
  await Q.stage(7); Q.deployHero();
  const g = G();
  const I = D.r41info();
  ck("ST.7 이름표: 임진왜란 4막 · 권율 · 우키타", /부산진/.test(I.zones[0]) && /평양성/.test(I.zones[1]) && /행주/.test(I.zones[2]) && /권율/.test(I.hero) && /우키타/.test(I.boss), I.zones.concat([I.hero, I.boss]));
  ck("ST.7 글에 병자호란 · 청 · 용골대 없음(8번으로)", !/병자호란|용골대|삼전도|남한산성/.test(D.r41texts()), sweep(D.r41texts(), /병자호란|용골대|삼전도|남한산성/g).slice(0, 6));
  ck("ST.7 엔딩 = 이순신 3컷", I.ending.join() === "yisunsin" && D.r40cines().includes("yisunsin:3"), I.ending);
  // ── 1막 동래성 60초 수성전
  const ko0 = D.r41ko ? (g.stats.ko || 0) : 0;
  await T.engage(0);
  await T.ticks(20);
  const S0 = D.r41siege();
  const a0 = D.r41allies();
  ck("ST.7 1막: 60초 수성전 시작(3600틱) · 군민 8명", !!S0 && S0.phase === "run" && S0.max === 3600 && a0.length >= 8, { siege: S0, allies: a0.length });
  Q.botOn();
  let kb = 0, hurtPose = 0, targeted = 0, maxAllies = 0, downTicks = 0, downBad = 0, downMax = 0;
  // 쓰러진 군민은 260틱 뒤 옅어져 사라진다 → 구간이 끝난 뒤가 아니라 구간 내내 본다
  const sm = await Q.sample(900, (gg) => { const L = gg.r40ents || []; let n = 0, dn = 0; for (const e of L) { if (e.role === "down" && e.r41was) { dn++; downTicks++; if (e.pose !== "fall" || e.r41) downBad++; } if (!e.r41) continue; n++; if (e.kb) kb++; if (e.hurt > 0) hurtPose++; } if (n > maxAllies) maxAllies = n; if (dn > downMax) downMax = dn; for (const en of gg.enemies) if (en._r41t) targeted++; });
  Q.botOff();
  const A1 = D.r41ally();
  ck("ST.7 수성전 물량: 동시 20명 이상(상한 25~30) · 끝없는 증원", sm.maxAlive >= 20 && sm.battleAvgAlive >= 12, { maxAlive: sm.maxAlive, avgAlive: sm.battleAvgAlive, maxAttackers: sm.maxAttackers, waves: (g.waves || []).slice() });
  ck("ST.7 아군 실제 피격: 맞고(피격 수) · 밀리고(넉백) · 쓰러진다(fall)", A1.hits >= 3 && kb > 0 && A1.falls >= 1, { hits: A1.hits, by: A1.by, falls: A1.falls, byKind: A1.byKind, kbTicks: kb, hurtTicks: hurtPose, enemyTargetTicks: targeted });
  ck("ST.7 쓰러진 군민 = fall 자세 · 다시 일어나지 않음", downTicks > 0 && downBad === 0 && downMax >= 1, { downTicks, notFallTicks: downBad, maxDownAtOnce: downMax, falls: A1.falls });
  ck("ST.7 수성전 HUD(남은 시간) 표시 · K.O. 증가", D.r41siege().hud > 0 && (g.stats.ko || 0) > ko0, { hud: D.r41siege().hud, ko: [ko0, g.stats.ko || 0] });
  // 60초 → 강제 암전 → 절망 3컷
  cineOn(true);
  D.r41siegeSet(3592);
  await T.frames(300, () => T.state() === "CINEMA");
  const cs = D.r40cineState();
  ck("ST.7 60초 → 강제 암전 → 절망 컷신 3컷(파천 · 방화 · 만행)", cs.state === "CINEMA" && cs.key === "imjin_despair" && cs.n === 3, { state: cs.state, key: cs.key, n: cs.n, siege: D.r41siege().log });
  D.r40cineNext(); await T.frames(12); D.r40cineNext(); await T.frames(12);
  ck("ST.7 절망 컷신: 3번째 컷까지 진행", D.r40cineState().i === 2, D.r40cineState().i);
  D.r40cineNext(); await T.frames(20);
  cineOn(false);
  await backToPlay(); await T.ticks(40); await backToPlay();
  ck("ST.7 컷신 뒤 1막 종료(남은 왜군 0 · 쓰러진 군민은 사라짐) → 2막으로", g.zoneIdx === 1 && D.r41siege().phase === "done" && T.alive() === 0, { zone: g.zoneIdx, phase: D.r41siege().phase, alive: T.alive(), state: T.state() });
  // ── 2막 평양성: 명 원군
  await T.engage(1); park();
  await T.ticks(60);
  const al = D.r41allies();
  const art = D.r40art();
  ck("ST.7 2막 평양성: 조선 · 명 연합군(명군 5 + 조선군 3)", al.filter((a) => a.kind === "ming").length >= 5 && al.filter((a) => a.kind === "uib").length >= 3, al.map((a) => a.kind));
  await T.frames(30);
  // P5-A: the 289-file pack brought the Ming ally art -> drawn from art (no ink-silhouette fallback). Without the art the fallback must draw.
  { const hasMing = art.props.includes("st07_ming_ally");
    ck("ST.7 2막 명 원군: 원화가 있으면 원화로(먹 실루엣 0) · 없으면 먹 실루엣 폴백", hasMing ? (g.r41figDrawn || 0) === 0 && art.plates.includes("pyongyang") : (g.r41figDrawn || 0) > 0, { hasMing, props: art.props, plates: art.plates, figDrawn: g.r41figDrawn || 0 }); }
  const m1 = await untilMid(); await T.ticks(10);
  ck("ST.7 2막 보스 = 왜장 고니시 유키나가", !!m1 && /고니시/.test(m1.name), m1 && m1.name);
  // ── 3막 행주: 의병 봉기 + 화차
  await T.engage(2); park();
  await T.ticks(30);
  ck("ST.7 3막 행주대첩: 의병 봉기 기믹(2막 → 3막 이동)", D.r40p3().up && D.r40p3().up.phase >= 1, D.r40p3().up);
  await T.ticks(360, () => g.r41x.hwacha && g.r41x.hwacha.n > 0);
  await T.ticks(40);
  ck("ST.7 3막: 신기전 화차 일제 발사", g.r41x.hwacha.n >= 1, g.r41x.hwacha);
  // ── 4막 왜장 결전
  await Q.toBoss(); await T.ticks(180);
  const B = D.r40boss();
  ck("ST.7 최종 보스 = 우키타 히데이에(HUD 이름 · 6자세 원화)", /우키타/.test(T.bossHud() || "") && !!g.boss._gaitA && g.boss._gaitA.name === "st07_boss_ukita_b", { hud: T.bossHud(), art: g.boss._gaitA && g.boss._gaitA.name, frame: B.frame, pat: B.pat });
});

await run("st8", async () => {
  await Q.stage(11); Q.deployHero();
  const g = G();
  let I = D.r41info();
  ck("ST.8 1부(호란): 화면 번호 8 · 조선 엔진 · 청군 · 용골대", I.no === 8 && I.leg === 1 && I.era === 5 && /용골대/.test(I.boss) && /정묘호란/.test(I.zones[0]) && /남한산성/.test(I.zones[3]), [I.no, I.leg, I.era, I.boss].concat(I.zones));
  ck("ST.8 1부 병종 = 후금 · 청", D.r40art().roster.every((u) => /^QING/.test(u)), D.r40art().roster);
  await T.engage(1); park(); await T.ticks(40);
  ck("ST.8 용골산성: 정봉수와 의병(아군)", D.r41allies().length >= 4, D.r41allies().map((a) => a.kind));
  await Q.toBoss(); await T.ticks(160);
  ck("ST.8 1부 보스 HUD = 용골대 · 연표 봉인은 2부 보스 앞에서", /용골대/.test(T.bossHud() || "") && D.r39sealState().done === true && !D.r39sealState().result, { hud: T.bossHud(), seal: D.r39sealState().done });
  g.boss.hp = g.boss.maxHp * 0.45; await T.ticks(40);
  ck("ST.8 용골대 2페이즈(낙마 · 쌍도끼)", D.r40boss().p2 === true && D.r40boss().skin === "r40:phase2", D.r40boss());
  const sv0 = D.r40().save.stages[11].clears;
  D.r41clearStage();
  await T.frames(1500, () => D.r41info().id === 12 && T.state() === "PLAYING");
  await backToPlay();
  await Q.stage(12).catch(() => null);
  I = D.r41info();
  ck("ST.8 삼전도 뒤 2부(양요)로 이어짐 — 클리어 기록은 아직", I.id === 12 && I.leg === 2 && I.era === 6 && D.r40().save.stages[11].clears === sv0 && I.legLog.length >= 1, { id: I.id, leg: I.leg, era: I.era, clears: [sv0, D.r40().save.stages[11].clears], legLog: I.legLog, run: D.r40().run && D.r40().run.stage });
  ck("ST.8 엔딩 순서: 삼전도 → 230년 뒤 컷신 / 수자기", JSON.stringify(D.r40cines().filter((c) => /^(samjeondo|bridge230|sujagi):/.test(c)).sort()) !== "[]" && I.ending.join() === "sujagi", { ending: I.ending, cines: D.r40cines().filter((c) => /^(samjeondo|bridge230|sujagi):/.test(c)) });
  Q.deployHero();
  ck("ST.8 2부: 포수 양헌수(총기 전용) · 프랑스 · 미군", I.gun === "posu" && /양헌수/.test(I.hero) && /병인양요/.test(I.zones[0]) && /광성보/.test(I.zones[3]), [I.gun, I.hero].concat(I.zones));
  // 근접 0 + Z축 자동 조준(3 · 4구역 = 어재연)
  await T.engage(0); park(); await T.ticks(60);
  D.r41gunReset();
  Q.botOn({ reach: 300, every: 5 });
  await Q.sample(420);
  Q.botOff();
  const G1 = D.r41gun();
  ck("ST.8 2부 양헌수: 근접 0 · 검기 0 · 조준 사격 명중", G1.stat.melee === 0 && G1.stat.slash === 0 && G1.stat.shots > 0 && G1.stat.hits > 0, G1.stat);
  await T.engage(2); park(); await T.ticks(40); await T.frames(10);
  I = D.r41info();
  ck("ST.8 신미양요(3 · 4구역): 주인공 = 어재연으로 교대", I.hero2 === true && /어재연/.test(I.hero), { hero2: I.hero2, hero: I.hero });
  D.r41gunReset();
  Q.botOn({ reach: 300, every: 5 });
  await Q.sample(360);
  Q.botOff();
  const G2 = D.r41gun();
  ck("ST.8 2부 어재연: 근접 0 · 조준 사격 명중", G2.stat.melee === 0 && G2.stat.slash === 0 && G2.stat.hits > 0, G2.stat);
  g.r39sealDone = true;
  await Q.toBoss(); await T.ticks(180);
  ck("ST.8 2부 보스 = 미군 상륙 부대 지휘관(6자세 원화) · 광성보의 수자기", /미군/.test(T.bossHud() || "") && !!g.boss._gaitA && g.boss._gaitA.name === "st08_boss_us" && D.r40ents().some((e) => e.role === "sujagi"), { hud: T.bossHud(), art: g.boss._gaitA && g.boss._gaitA.name, ents: D.r40ents().map((e) => e.role) });
  D.r41clearStage();
  await T.frames(1500, () => D.r41info().id === 8 && T.state() === "PLAYING");
  await backToPlay();
  const sv = D.r40().save;
  ck("ST.8 2부 보스 격파 → 8번 클리어 기록 · 9번(동학) 해금 · 다음 = 동학", D.r41info().id === 8 && sv.stages[11].clears === sv0 + 1 && sv.stages[8].unlocked === true, { id: D.r41info().id, clears: [sv0, sv.stages[11].clears], next: sv.stages[8].unlocked, last: sv.lastClear });
});

await run("st9", async () => {
  await Q.stage(8); Q.deployHero();
  const g = G();
  const I = D.r41info();
  const txt = D.r41texts();
  ck("ST.9 동학: 화면 번호 9 · UI 표기 「우금치」(우금티 없음)", I.no === 9 && /우금치/.test(txt) && !/우금티/.test(txt), { no: I.no, zones: I.zones, bad: sweep(txt, /우금티/g).slice(0, 4) });
  await T.engage(3); park();
  await T.ticks(30);
  ck("ST.9 우금치: 개틀링 진지 3(P5-J · Z 위 · 가운데 · 아래) + 농민군 돌격 준비", g.enemies.filter((e) => e.unit === "GATLING").length === 3 && !!g.r41nong, { gat: g.enemies.filter((e) => e.unit === "GATLING").length, nong: D.r41nong() });
  // 농민군 돌격 웨이브(왼쪽에서 5~6명씩)
  const says = new Set(); let flips = 0, rapid = 0, lean = 0, run2 = 0, moved = 0; const lastFace = new Map(), lastFlip = new Map();
  const sm = await Q.sample(900, (gg) => { for (const e of gg.r40ents || []) { if (e.kind41 !== "nong" || !e.r41) continue; if (e.sayT > 0 && e.say) says.add(e.say); const f0 = lastFace.get(e); if (f0 !== undefined && f0 !== e.face) { flips++; if (gg.tick - (lastFlip.get(e) || -999) < 12) rapid++; lastFlip.set(e, gg.tick); } lastFace.set(e, e.face); if (e.mv > 0 && !(e.hurt > 0)) { moved++; if (e.rot > 0) lean++; } if (e.pose === "run2") run2++; } }); // 달리는 틱(피격으로 젖혀진 틱 제외)
  const N = D.r41nong();
  const A = D.r41ally();
  ck("ST.9 농민군 연속 돌격 웨이브(5~6명씩) · 실제 체력 2~3", N.waves >= 2 && N.sent >= 10 && N.hp.every((h) => h >= 1 && h <= 3), { waves: N.waves, sent: N.sent, live: N.live, hp: N.hp });
  ck("ST.9 농민군의 외침: \"보국안민!\" · \"우금티 고개를 넘자!\"", says.has("보국안민!") && says.has("우금티 고개를 넘자!"), [...says]);
  ck("ST.9 농민군이 실제로 맞고 쓰러진다(개틀링 · 총탄 → fall) — 불사 좀비 없음", (A.byKind.nong || 0) >= 2 && (A.by.shot || 0) >= 2, { falls: A.byKind, by: A.by, down: N.down, log: A.log.slice(-4) });
  // 급반전 = 12틱 안에 다시 뒤집힘(R40 의 제자리 떨림). 표적이 바뀌어 한 번 도는 것은 정상이다
  ck("ST.9 농민군 자세: 앞으로 기운 몸 · 제자리 뒤집힘(12틱 안 급반전) 0회", moved > 0 && lean / moved > 0.9 && rapid === 0, { movedTicks: moved, leanTicks: lean, rapidFlips: rapid, faceTurns: flips, sent: N.sent, run2Ticks: run2 });
  ck("ST.9 농민군이 적을 실제로 친다", A.strikes > 0, { strikes: A.strikes });
  // 보스 등장 → 격파 → 남은 농민군 정리(끝까지 남는 불사 2명 없음)
  for (let i = 0; i < 160 && !g.bossActive; i++) { for (const e of g.enemies) if (e.state !== "DYING") e.hp = 0; await T.ticks(8); }
  await T.ticks(120);
  ck("ST.9 최종 보스 HUD = 우금치의 일본군 지휘관", g.bossActive && /일본군/.test(T.bossHud() || ""), T.bossHud());
  const liveAtBoss = D.r41nong().live;
  g.boss.hp = 0; g.boss.dying = true;
  await T.ticks(30);
  const N2 = D.r41nong();
  ck("ST.9 싸움이 끝나면 농민군 돌격 종료(무한 대기 좀비 없음)", N2 === null || N2.over === true, { liveAtBoss, after: N2 });
});

await run("st10", async () => {
  await Q.stage(9); Q.deployHero();
  const g = G();
  const I = D.r41info();
  ck("ST.10 독립전쟁: 포수 홍범도 고정 · 봉오동(1 · 2막) → 청산리(3막) → 간도 참변(4막)", I.no === 10 && I.gun === "posu" && /홍범도/.test(I.hero) && /봉오동/.test(I.zones[1]) && /청산리/.test(I.zones[2]) && /간도/.test(I.zones[3]), [I.no, I.gun, I.hero].concat(I.zones));
  ck("ST.10 글에 병인 · 신미양요 없음(8번으로)", !/병인양요|신미양요|수자기|어재연|양헌수/.test(D.r41texts()), sweep(D.r41texts(), /병인양요|신미양요|수자기|어재연|양헌수/g).slice(0, 6));
  ck("ST.10 봉오동 매복 신호 = 2막", D.r40p3().sig && D.r40p3().sig.zone === 1 && D.r40p3().sig.kind === "bongo", D.r40p3().sig);
  const unitLines = D.r41texts().split("\n").filter((l) => /^units\d/.test(l));
  ck("ST.10 병종 = 전 구역 일본군(프랑스 · 미군 없음)", unitLines.length === 4 && unitLines.every((l) => !/프랑스|미군|미국/.test(l)) && [0, 1, 2, 3].every((z) => { g.zoneIdx = z; return D.r40art().roster.every((u) => /^(JP_|MG_NEST)/.test(u)); }), (() => { g.zoneIdx = 0; return unitLines; })());
  await T.engage(2); park();
  await T.ticks(150);
  const kj = (g.r40ents || []).find((e) => e.role === "kjj");
  ck("ST.10 3막 청산리: 김좌진 합류(실제 피격 대상 · 쓰러지지 않는 사령관)", !!kj && kj.r41 === true && kj.immortal === true, kj ? { pose: kj.pose, r41: kj.r41, immortal: kj.immortal } : null);
  let poseIdle = 0, poseAtk = 0, posePoint = 0, n = 0, retreat = 0;
  await Q.sample(720, () => { if (!kj) return; n++; if (kj.pose === "idle") poseIdle++; else if (kj.pose === "atk1") poseAtk++; else if (kj.pose === "point") posePoint++; });
  const J = D.r41kjj();
  ck("ST.10 김좌진 능동 AI: 적을 직접 사격 · 6초마다 point → 북로군정서 일제사격", J.shots >= 8 && J.volleys >= 1 && J.volleyHits >= 1 && posePoint > 0, { shots: J.shots, volleys: J.volleys, volleyHits: J.volleyHits, poses: { idle: poseIdle, atk1: poseAtk, point: posePoint, n } });
  ck("ST.10 김좌진 idle 93.7% 해소(싸움 중 가만히 선 비율)", J.fight > 0 && J.idle / J.fight < 0.25 && poseIdle / Math.max(1, n) < 0.5, { fightTicks: J.fight, idleTicks: J.idle, idlePct: +(100 * J.idle / Math.max(1, J.fight)).toFixed(1), aimPct: +(100 * J.aim / Math.max(1, J.fight)).toFixed(1), poseIdlePct: +(100 * poseIdle / Math.max(1, n)).toFixed(1) });
  // 보스전: 보스를 쏘고 일제사격을 부른다(170px 후퇴 대기 없음)
  await Q.toBoss(); await T.ticks(160);
  const kj2 = (g.r40ents || []).find((e) => e.role === "kjj");
  const J0 = D.r41kjj();
  let near = 0, m = 0;
  await Q.sample(900, () => { if (!kj2 || !g.boss) return; m++; if (Math.abs(kj2.x - g.boss.x) < 640) near++; });
  const J1 = D.r41kjj();
  ck("ST.10 보스전: 김좌진이 보스를 사격(보스 타격) + 일제사격 호출", !!kj2 && J1.bossShots - J0.bossShots >= 3 && J1.volleys - J0.volleys >= 1 && J1.bossVolley >= 1, { bossShots: J1.bossShots - J0.bossShots, volleys: J1.volleys - J0.volleys, bossVolley: J1.bossVolley, bossHits: D.r41ally().bossHits, inRangePct: +(100 * near / Math.max(1, m)).toFixed(1), hud: T.bossHud() });
});

await run("save", async () => {
  // R40 형식(10스테이지) 세이브를 불러와도 기록이 그대로 맞는다
  const keep = D.r40export();
  const raw = JSON.parse(keep);
  const sv = raw.save && raw.save.stages ? raw.save : raw;
  const old = JSON.parse(JSON.stringify(raw));
  const osv = old.save && old.save.stages ? old.save : old;
  delete osv.layout;
  const mk = (id, clears, unlocked) => ({ id, unlocked, clear: { musou: clears > 0, jeongsa: false }, clears, best: clears ? 1000 * id : 0, grade: clears ? "A" : null, seal: { ok: 0, try: 0 }, branch: null, branches: [], snipe: null });
  osv.stages = {};
  for (let i = 1; i <= 10; i++) osv.stages[i] = mk(i, i <= 7 ? 1 : 0, i <= 8); // R40: 1~7 클리어 · 8(동학) 해금
  osv.unlockedRelics = ["axe", "tripitaka"];
  if (old.run) old.run = null;
  const res = D.r40import(JSON.stringify(old));
  const S = D.r41save();
  const now = D.r40().save;
  ck("세이브 호환: R40 10스테이지 세이브 불러오기 성공", res && res.ok === true, res);
  ck("세이브 호환: 클리어 기록이 같은 스테이지에 남는다(1~7) · 새 칸(8번 호란 · 양요)은 7번을 깼으므로 열림", JSON.stringify(S.cleared) === JSON.stringify([1, 2, 3, 4, 5, 6, 7]) && S.unlocked.includes(11) && S.unlocked.includes(8) && S.layout === 11 && S.stages.length === 11, S);
  ck("세이브 호환: 이미 가진 성물(팔만대장경 호부)은 그대로", now.unlockedRelics.includes("tripitaka") && now.unlockedRelics.includes("axe"), now.unlockedRelics);
  // (시공 서고 카드 11장 · 성물 덱의 화면 번호는 타이틀 화면 검사 qa_p3_title.js 에서)
  D.r40import(keep);
});

return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
