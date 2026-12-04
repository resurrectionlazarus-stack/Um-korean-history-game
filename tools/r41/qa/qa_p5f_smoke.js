// R41 PHASE 5-F smoke — owner play-test surgical patch: notification bells, 5-hit recordings, stick figures, captions, combo gate, Dongnae siege, quiz audit.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5f_smoke.js --out tools/r41/evidence/qa_p5f_smoke.json [--shots DIR]
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const F = () => D.r41p5f();
const q = (sel) => document.querySelector(sel);
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const NUM = {};
X.gate41 = true; D.r41fGateOn(true);

// ── ① 알림 벨: 레벨업 · 해금(relicAwaken) · buddhaChime → 낮은 북 / 무음 (녹음 엔진이 차임을 한 번도 보내지 않는다)
await sec("알림 벨", async () => {
  await Q.stage(3); Q.deployHero(1); await T.ticks(10);
  await T.waitFor(() => { const s = D.r41p5d().snd; return s && s.asked; }, 4000);
  const s0 = JSON.parse(JSON.stringify(D.r41p5d().snd || {}));
  D.r41levelup(); await T.ticks(4); D.r41levelup(); await T.ticks(4);
  const s1 = D.r41p5d().snd || {};
  const d = (o, k) => ((o[k] || 0) - ((s0.sent || {})[k] || 0));
  NUM.snd = { asked: s1.asked, sent: s1.sent, mute: s1.mute };
  ck("레벨업 2회: 차임(buddhaChime) 송출 0 · 낮은 북(thudHeavy) 또는 무음으로", (s1.asked.levelup || 0) >= 2 && !(s1.sent && s1.sent.buddhaChime) && (d(s1.sent || {}, "thudHeavy") >= 1 || s1.mute > (s0.mute || 0)), NUM.snd);
});

// ── ② 5단(질풍연참 · 피니시) = R37 녹음만
const rushOnce = async () => {
  const g = G(), p = g.player;
  T.clearEnemies();
  for (let i = 0; i < 3; i++) D.r41spawn({}, 70 + i * 30, (i - 1) * 10);
  for (const e of g.enemies) { e.maxHp = 9e8; e.hp = 9e8; e.attackCooldown = 999; }
  p.facing = 1; p.attackTimer = 0; p.rush = null;
  const r35a = JSON.stringify(g.r35snd || {});
  const ok = D.r41fRushTest();
  for (let i = 0; i < 90 && p.rush; i++) { for (const e of g.enemies) { e.hp = 9e8; e.x = p.x + 80; e.z = p.z; } await T.ticks(1); }
  await T.ticks(20);
  return { ok, r35same: JSON.stringify(g.r35snd || {}) === r35a, r35: g.r35snd || {} };
};
await sec("5단 녹음", async () => {
  await T.waitFor(() => { const e = D.r37().engine; return e && e.state === "ready" && e.loaded > 5; }, 15000);
  G().stats.level = 12; G().stats.kills = 999; await T.ticks(4);
  const a0 = JSON.parse(JSON.stringify(F().stat.rush));
  const r = await rushOnce();
  const a1 = F().stat.rush;
  NUM.rush2 = { before: a0, after: a1, eng: D.r37().engine && { state: D.r37().engine.state, loaded: D.r37().engine.loaded, by: D.r37().engine.by } };
  ck("칼 시대(ST.3): 질풍연참 = sword_slash 연사 + 낮은 sword_cut_hit · 합성 R35 타격음(cut*) 0 · 합성 breath 차단", r.ok && a1.slash - a0.slash >= 4 && a1.fin - a0.fin >= 1 && r.r35same && a1.breathCut > a0.breathCut, Object.assign({ r35same: r.r35same }, NUM.rush2));
  await Q.stage(1); Q.deployHero(1); await T.ticks(10);
  await T.waitFor(() => { const e = D.r37().engine; return e && e.by && Object.keys(e.by).length >= 0 && e.loaded > 10; }, 15000);
  await T.ticks(60);
  G().stats.level = 12; G().stats.kills = 999; await T.ticks(4);
  const b0 = JSON.parse(JSON.stringify(F().stat.rush));
  const r1 = await rushOnce();
  const b1 = F().stat.rush;
  ck("1시대(ST.1): 질풍연참 = stone_axe_hit 연사 + stone_axe_heavy · 합성 R35 0", r1.ok && b1.axe - b0.axe >= 4 && r1.r35same, { before: b0, after: b1, r35same: r1.r35same });
});

// ── ③ 졸라맨: 서희 담판 = 원화 바탕 · c40Fig 는 아무것도 그리지 않는다(호출만 센다)
await sec("졸라맨", async () => {
  await Q.stage(6); await T.ticks(10);
  D.r40noCine(false);
  D.r41mini(); await T.frames(20);
  for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
  await T.frames(30);
  const st = F().stat;
  NUM.mini = st.mini;
  ck("서희 담판 미니게임: 원화(r41_seohui_02) 바탕으로 그림 · 졸라맨 그리기 0(호출 " + st.fig + "회는 빈 함수)", st.mini.art > 10 && st.mini.ink === 0 && !!D.r41miniState(), { mini: st.mini, fig: st.fig, crowd: st.crowd });
  for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { const s = T.state(); if (s === "CINEMA" || s === "SNIPE") D.r40cineSkip(); else if (s === "BRANCH") D.r40branchPick(0); else T.skipQuiz(); await T.frames(10); }
  D.r40noCine(true);
});

// ── ④ 자막: 문장 끝 두 줄 · CSS
await sec("자막", async () => {
  const a = D.r41fCap("빗살무늬 토기를 빚던 마을 위로 새벽이 밝는다. 이제 사람들은 청동을 녹여 새로운 도구를 만들기 시작했다 — 청동기 시대가 다가온다.");
  const b = D.r41fCap("1894년 1월 고부, 그리고 3월 백산 — 탐관오리의 횡포에 맞서 농민들이 일어섰다. '보국안민'의 깃발 아래 녹두장군 전봉준이 앞장선다.");
  const c = D.r41fCap("1920. 6. 4 삼둔자를 지나 봉오동으로 가는 길이다.");
  const lines = (s) => s.split("\n");
  ck("자막 줄바꿈: 문장 끝(. · —)에서만 · 최대 두 줄 · '1920. 6' 은 안 끊음", lines(a).length === 2 && /다\.$/.test(lines(a)[0]) && lines(b).length === 2 && lines(c).length === 1, { a, b, c });
  D.r40noCine(false);
  D.r40cine("end_st01"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.frames(20);
  const el = q('[data-testid="cinema-cap"]'), cs = el ? getComputedStyle(el) : null;
  NUM.cap = cs ? { ws: cs.whiteSpace, wb: cs.wordBreak, lh: cs.lineHeight, fs: cs.fontSize, tw: cs.textWrap || cs.getPropertyValue("text-wrap"), text: el.innerText.slice(0, 160) } : null;
  ck("자막 상자 CSS: white-space pre-line · word-break keep-all · line-height 1.6 · 줄바꿈 1개", !!cs && cs.whiteSpace === "pre-line" && cs.wordBreak === "keep-all" && Math.abs(parseFloat(cs.lineHeight) - 1.6 * parseFloat(cs.fontSize)) < 0.6 && (el.firstChild && el.firstChild.nodeValue || "").split("\n").length === 2, NUM.cap);
  for (let i = 0; i < 20 && T.state() !== "PLAYING"; i++) { D.r40cineSkip(); await T.frames(8); }
  D.r40noCine(true);
});

// ── ⑤ 콤보 해금 문턱(ST.1 · ST.2 의 격파 목표) · 레벨업 회복 6%
await sec("콤보 문턱", async () => {
  const out = {};
  for (const st of [1, 2]) { await Q.stage(st); await T.ticks(6); const c = F().combo; out[st] = { goal: c.goal, k4: c.k4, k5: c.k5, t4: c.t4, t5: c.t5 }; }
  NUM.gate = out;
  ck("ST.1 · ST.2: 4단 = 격파 목표의 50% · 5단 = 80%(전에는 26 · 76격파)", out[1].k4 >= Math.ceil(out[1].goal * 0.5) && out[1].k5 >= Math.ceil(out[1].goal * 0.8) && out[2].k4 >= 40 && out[2].k5 >= 70 && out[1].k5 > 76 && out[2].k5 > 76, out);
  ck("레벨업 회복 계수 0.06", F().healK === 0.06, F().healK);
});

// ── ⑥ ST.7 동래성 60초 수성전 — 처음 30초(1800틱)를 가만히 선 주인공으로(죽지는 않게 체력만 되돌리고 받은 피해를 센다)
await sec("동래성", async () => {
  await Q.stage(7); Q.deployHero(1); await T.ticks(6);
  const g = G();
  T.safe(true, false, false);
  await T.engage(0); await T.ticks(10);
  const maxHp = g.stats.maxHp;
  const s0 = JSON.parse(JSON.stringify(F().stat.siege)), h0 = T.hits.dmg;
  const sf = F().siege;
  let maxAtkSeen = 0, alive = 0, n = 0, att = 0;
  const half = [];
  for (let t = 0; t < 1800; t += 30) {
    await T.ticks(30);
    const L = g.enemies.filter((e) => e.state !== "DYING");
    alive = Math.max(alive, L.length);
    const a = L.filter((e) => e.state === "ATTACK" || e.windupTimer > 0 || e.uBusy > 0).length;
    maxAtkSeen = Math.max(maxAtkSeen, a); att += a; n++;
    if (t === 870) half.push({ sec: 15, dmg: T.hits.dmg - h0 });
  }
  // 수성 중 레벨업 · 고기
  if (g.stats.level >= 4) g.stats.level = 3; // P5-J: ST.7 1막 Lv.4 상한 아래에서 레벨업
  const hpA = g.stats.hp; D.r41levelup(); await T.ticks(2);
  const healBlocked = g.stats.hp <= hpA;
  const s1 = F().stat.siege, dmg30 = T.hits.dmg - h0;
  NUM.siege = { maxHp, dmg30, x: +(dmg30 / maxHp).toFixed(2), at15: half, hitsCounted: s1.hits - s0.hits, volley: s1.volley - s0.volley, shots: s1.shots - s0.shots, shotHit: s1.shotHit - s0.shotHit, rush: s1.rush - s0.rush, meat: s1.meat, heal: s1.heal, maxAlive: alive, maxAttacking: maxAtkSeen, avgAttacking: +(att / n).toFixed(2), press: sf.press, maxAtk: sf.maxAtk, siegeT: g.r41x && g.r41x.siege && g.r41x.siege.t };
  ck("수성 중 압박 표 바꿔 끼움(동시 공격 상한 +4) · 조총 일제 사격(빈 줄 두 칸 탄막 좌우 2회) · 창칼 일제 돌격이 되풀이", sf.pressOn && /동래성 수성/.test(sf.press || "") && NUM.siege.volley >= 5 && NUM.siege.shots >= 50 && NUM.siege.rush >= 5, NUM.siege);
  ck("30초 동안 가만히 선 주인공이 받은 피해 ≥ 최대 체력 1배(방심하면 한 번은 쓰러진다)", dmg30 >= maxHp, NUM.siege);
  ck("수성 중 레벨업 회복 0 · 고기 드랍 막힘(블록 수 기록)", healBlocked && s1.heal > s0.heal, { healBlocked, heal: s1.heal, meat: s1.meat });
  T.safe(true, true);
});

// ── ⑦ 퀴즈 감사: OX = 지금 스테이지 풀 · 교체 문항 · 연월 비교
await sec("퀴즈", async () => {
  await Q.stage(9); await T.ticks(6);
  const ox = D.r41fQuiz(40);
  const m9 = D.r41fMidExtra(9), m10 = D.r41fMidExtra(10), m4 = D.r41fMidExtra(4);
  const pr = [D.r41fPair("1894. 1", "1894. 11"), D.r41fPair("1920. 10", "1920. 6"), D.r41fPair("1894", "1894. 3"), D.r41fPair("기원전 108", "612")];
  NUM.quiz = { ox: ox.slice(0, 8), oxN: ox.length, m9, m10, pr };
  ck("OX(ST.9): 지금 스테이지 꼬리표 문항이 먼저 나온다", ox.length >= 4 && ox.every((x) => x.stage41 === 9 || x.stage41 === null), NUM.quiz.ox);
  ck("유물 각성 추가 문항: 9[1] 간도 참변 · 10[1] 국내 진공 작전 · 4[1] 해요체", /간도의 한인 마을/.test(m9[1]) && /OSS/.test(m10[1]) && /이었나요\?$/.test(m4[1]), { m9, m10, m4 });
  ck("선후 판별 연월: 1894. 1 < 1894. 11 · 1920. 10 > 1920. 6 · 같은 해에 월 없음 = 비교 안 함 · 기원전 < 서기", pr[0] === -1 && pr[1] === 1 && pr[2] === null && pr[3] === -1, pr);
});

return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R, numbers: NUM };
