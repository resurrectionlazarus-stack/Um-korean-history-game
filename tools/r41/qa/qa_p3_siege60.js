// R41 P3 — the Dongnae siege played for its full 60 seconds (3600 ticks, no time skip) by the fighting bot, with cutscenes ON:
// density, K.O. growth, allies hit / knocked back / fallen, the forced blackout and the 3-shot despair cutscene, then act 2.
// ARG.falls = minimum number of fallen allies over the 60 s (default 1 = "allies really fall"; PHASE 5 raises it after tuning the siege).
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const NEED_FALLS = ARG && ARG.falls || 1;
await Q.stage(7); Q.deployHero();
T.safe(true, false, true); // the hero can be hit (hit reactions stay real) but never dies during the measurement
const g = G();
D.r40noCine(false); D.r31autoQuiz(false);
const ko0 = g.stats.ko || 0;
await T.engage(0);
await T.ticks(10);
const S0 = D.r41siege();
Q.botOn();
const per10 = []; let kb = 0, maxAllies = 0, downMax = 0;
// sample while the siege runs (stops ~1 s before the end; the last second is stepped below so the blackout is caught exactly)
const sm = await Q.sample(3600 - S0.t - 60, (gg) => {
  const S = gg.r41x && gg.r41x.siege;
  const L = gg.r40ents || []; let n = 0, dn = 0;
  for (const e of L) { if (e.r41) { n++; if (e.kb) kb++; } else if (e.role === "down" && e.r41was) dn++; }
  if (n > maxAllies) maxAllies = n; if (dn > downMax) downMax = dn;
  if (S && S.phase === "run" && S.t % 600 === 0) per10.push({ sec: S.t / 60, alive: T.alive(), allies: n, ko: (gg.stats.ko || 0) - ko0, falls: (gg.r41al || {}).falls || 0 });
});
const before = D.r41siege();
const A = Object.assign({}, D.r41ally(), { by: Object.assign({}, D.r41ally().by), byKind: Object.assign({}, D.r41ally().byKind) }); // numbers as of the end of the siege
const koSiege = (g.stats.ko || 0) - ko0;
await T.ticks(200, () => D.r41siege().phase !== "run");
Q.botOff();
const endLog = D.r41siege().log.slice(-1)[0] || null;
ck("60초(3600틱) 내내 수성전이 이어진다 — 시간 건너뛰기 없음", before.phase === "run" && before.t >= 3500 && !!endLog && endLog.t === 3600, { tAtSampleEnd: before.t, endedAt: endLog && endLog.t, per10 });
ck("60초 평균 물량: 동시 최대 25~30 · 전투 평균 12 이상 · 빈 화면 3% 미만", sm.maxAlive >= 25 && sm.maxAlive <= 30 && sm.battleAvgAlive >= 12 && sm.emptyPct < 3, { maxAlive: sm.maxAlive, avgAlive: sm.battleAvgAlive, emptyPct: sm.emptyPct, maxAttackers: sm.maxAttackers, avgAttackers: sm.battleAvgAttackers });
ck("60초 동안 K.O. 가 계속 오른다(무쌍)", per10.length >= 5 && per10.every((p, i) => i === 0 || p.ko > per10[i - 1].ko) && koSiege >= 60, { ko: koSiege, per10: per10.map((p) => p.ko) });
ck("군민이 실제로 맞고 · 밀리고 · 쓰러진다(쓰러진 수 " + NEED_FALLS + "명 이상)", A.hits >= 3 && kb > 0 && A.falls >= NEED_FALLS, { hits: A.hits, by: A.by, falls: A.falls, needFalls: NEED_FALLS, kbTicks: kb, maxAlliesAtOnce: maxAllies, maxDownAtOnce: downMax, spawned: A.spawned });
await T.frames(240, () => T.state() === "CINEMA");
const cs = D.r40cineState();
ck("60초 → 강제 암전 → 절망 컷신(3컷)", cs.state === "CINEMA" && cs.key === "imjin_despair" && cs.n === 3, { state: cs.state, key: cs.key, n: cs.n, siegeLog: D.r41siege().log });
const seen = [];
for (let i = 0; i < 6 && T.state() === "CINEMA"; i++) { seen.push(D.r40cineState().key + ":" + D.r40cineState().i); D.r40cineNext(); await T.frames(14); }
D.r40noCine(true); D.r31autoQuiz(true);
for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { const s = T.state(); if (s === "CINEMA" || s === "SNIPE") D.r40cineSkip(); else if (s === "BRANCH") D.r40branchPick(0); else T.skipQuiz(); await T.frames(12); }
await T.ticks(60);
for (let i = 0; i < 20 && T.state() !== "PLAYING"; i++) { if (T.state() === "BRANCH") D.r40branchPick(0); else T.skipQuiz(); await T.frames(12); }
ck("3컷을 차례로 본 뒤 2막(평양성)으로", seen.join() === "imjin_despair:0,imjin_despair:1,imjin_despair:2" && g.zoneIdx === 1 && D.r41siege().phase === "done", { seen, zone: g.zoneIdx, phase: D.r41siege().phase, state: T.state() });
return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R, sample: sm };
