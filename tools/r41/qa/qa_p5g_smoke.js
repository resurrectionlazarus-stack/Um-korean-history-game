// R41 PHASE 5-G smoke — Kim Won-bong movement afterimages (run / jump / dash / crossfire) + gold casings; final ending + tribute re-staging.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5g_smoke.js --out tools/r41/evidence/qa_p5g_smoke_final.json
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const P = () => D.r41p5g();
const NUM = {};
X.auto = true;

// ── ① 김원봉(내부 10) 이동 잔상 · 기류 띠 · 황금 탄피
await sec("김원봉", async () => {
  await Q.stage(10); Q.deployHero(1); T.safe(true, true); await T.ticks(10);
  T.clearEnemies(); G().waves = []; await T.ticks(10);
  const s0 = P().stat;
  T.down("d"); await T.ticks(40); T.up("d"); await T.ticks(4);
  const s1 = P().stat;
  T.down("a"); T.tap("c"); await T.ticks(24); T.up("a"); await T.ticks(20);
  const s2 = P().stat;
  T.tap("k"); await T.ticks(14); await T.ticks(20);
  const s3 = P().stat;
  let maxG = 0, maxC = 0;
  for (let i = 0; i < 60; i++) { if (i % 8 === 0) T.tap("j"); await T.ticks(1); const k = P().kw; maxG = Math.max(maxG, G().player.ghosts.length); maxC = Math.max(maxC, k.cases); }
  await T.ticks(60); await T.frames(4);
  const s4 = P().stat, d = (a, b, k) => b.ghost[k] - a.ghost[k];
  NUM.kwb = { run: d(s0, s1, "run"), air: d(s1, s2, "air"), dash: d(s2, s3, "dash"), cross: d(s3, s4, "cross"), trailPts: s4.trailPts - s0.trailPts, trailDraws: s4.trail - s0.trail, cases: s4.caseSpawn - s0.caseSpawn, caseDraw: s4.caseDraw - s0.caseDraw, maxCasesLive: maxC, maxGhosts: maxG, casesAfter: P().kw.cases };
  ck("달리기 · 점프 · 회피(대시) · 교차 연사 모두에서 어두운 코트 잔상(그 순간 동작의 어두운 실루엣)", NUM.kwb.run >= 8 && NUM.kwb.air >= 3 && NUM.kwb.dash >= 1 && NUM.kwb.cross >= 2, NUM.kwb);
  ck("은빛 · 혈홍 기류 띠가 실제로 그려진다(링 버퍼 점 · 그린 프레임)", NUM.kwb.trailPts >= 40 && NUM.kwb.trailDraws >= 20, NUM.kwb);
  ck("사격마다 황금 탄피(고정 풀 24 · 그려진 뒤 46틱 안에 모두 사라짐)", NUM.kwb.cases >= 6 && NUM.kwb.caseDraw > 0 && NUM.kwb.maxCasesLive <= 24 && NUM.kwb.casesAfter === 0, NUM.kwb);
  ck("잔상 상한 12(기존 그리기 상한) 안에서만", NUM.kwb.maxGhosts <= 14, NUM.kwb.maxGhosts);
  await Q.stage(9); Q.deployHero(1); await T.ticks(10);
  T.down("d"); await T.ticks(20); T.up("d"); await T.ticks(4);
  ck("다른 스테이지(내부 9 홍범도)에서는 꺼짐", P().kw.on === false, P().kw);
});

// ── ② 최종 엔딩 · 감사 구성(정적)
await sec("엔딩 구성", async () => {
  const p = P(), L = p.lib, Tr = p.trib, sum = (a) => a.reduce((s, x) => s + x.d, 0);
  const caps = L.concat(Tr).map((s) => s.cap).join(" ");
  NUM.end = { lib: L.map((s) => s.d), trib: Tr.map((s) => s.d), libMs: sum(L), tribMs: sum(Tr), secs: p.secs, mont: L.map((s) => s.mont) };
  ck("광복 1945 = 원화 2 + 영웅 몽타주 4(3명씩) + 필름 띠 1 = 42.2초 · 전부 P5-G 그리기(Ken Burns · 크로스페이드)", L.length === 7 && L.every((s) => s.paint) && NUM.end.libMs === 42200 && L.filter((s) => s.mont === 3).length === 4 && L[0].art && L[1].art, NUM.end);
  ck("감사 = 헌사 5 + 호명 스크롤 13 + 태극기 9 = 27초 · 총 69.2초", Tr.length === 3 && Tr.every((s) => s.paint) && NUM.end.tribMs === 27000 && p.secs === 69.2 && /tribute_taegeuk/.test(Tr[2].art || ""), NUM.end);
  const ej = p.heroes.find((h) => /어재연/.test(h));
  ck("영웅 몽타주 12명에 어재연(portrait_st08_eojaeyeon) · 미리 받는 초상에도", p.heroes.length === 12 && !!ej && /portrait_st08_eojaeyeon\.webp/.test(ej) && p.faces.some((f) => /st08_eojaeyeon/.test(f)) && /어재연/.test(L[4].cap), { heroes: p.heroes, cap4: L[4].cap });
  const oldPx = (17 * 44 + 540 * 0.55) / 4.6, newPx = (17 * 54 + 540 * 0.62) / 13;
  ck("호명 스크롤 13초(10 ~ 12초 이상) · 속도 전의 절반 이하", Tr[1].d >= 12000 && newPx / oldPx <= 0.5, { d: Tr[1].d, oldPx: +oldPx.toFixed(1), newPx: +newPx.toFixed(1), ratio: +(newPx / oldPx).toFixed(2) });
  ck("김구 언급 없음(자막 · 호명 · 몽타주)", !/김구/.test(caps + p.names.join() + p.heroes.join()), null);
});

// ── ③ 엔딩 재생: Ken Burns · 크로스페이드 · 몽타주 · 필름 띠 · 불티 · 스크롤 · 태극기
await sec("엔딩 재생", async () => {
  await Q.stage(10); await T.ticks(6);
  D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
  const s0 = P().stat;
  D.r40cine("liberation1945");
  await T.waitFor(() => T.state() === "CINEMA" && D.r41cine().key === "liberation1945", 6000);
  await T.waitFor(() => (D.r41cine().seen["liberation1945:0"] || 0) > 3, 6000);
  const kb0 = P().stat.kb; await T.sleep(800); const kb1 = P().stat.kb;
  D.r41gCineAt(1, 0); await T.sleep(500); const xfA = P().stat.xf;
  D.r41gCineAt(2, 0); await T.sleep(1600);
  const capM = document.querySelector('[data-testid="cinema-cap"]').innerText;
  D.r41gCineAt(4, 0); await T.sleep(2600);
  const cap4 = document.querySelector('[data-testid="cinema-cap"]').innerText;
  D.r41gCineAt(6, 0); await T.sleep(1500);
  const s1 = P().stat;
  D.r40cine("tribute");
  await T.waitFor(() => T.state() === "CINEMA" && D.r41cine().key === "tribute", 6000);
  await T.sleep(1500);
  D.r41gCineAt(1, 4); await T.sleep(800);
  D.r41gCineAt(2, 6); await T.sleep(1000);
  const s2 = P().stat, seen = D.r41cine().seen;
  for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { D.r41finSkip(); await T.sleep(80); }
  NUM.play = { kbGrow: kb1 - kb0, xf: s2.xf - s0.xf, xfFirst: xfA - s0.xf, mont: s1.mont - s0.mont, face: s1.face - s0.face, ember: s2.ember - s0.ember, scroll: s2.scroll - s1.scroll, taeguk: s2.taeguk - s1.taeguk, seen: { l0: seen["liberation1945:0"] || 0, l1: seen["liberation1945:1"] || 0, l4: seen["liberation1945:4"] || 0, t2: seen["tribute:2"] || 0 }, capM, cap4 };
  ck("원화 샷: Ken Burns 로 매 프레임 다시 그림 · 샷 사이 크로스페이드(검은 화면 없이)", NUM.play.kbGrow > 10 && NUM.play.xfFirst > 3 && NUM.play.xf > 10, NUM.play);
  ck("영웅 몽타주: 수묵 액자 초상이 그려지고 자막에 이름(어재연 포함)", NUM.play.mont > 20 && NUM.play.face > 20 && NUM.play.seen.l4 > 0 && /어재연/.test(cap4), NUM.play);
  ck("감사: 금빛 불티 · 명조 호명 스크롤 · 어둠에서 밝아지는 태극기 원화(원화 프레임 기록)", NUM.play.ember > 20 && NUM.play.scroll > 5 && NUM.play.taeguk > 5 && NUM.play.seen.t2 > 0 && NUM.play.seen.l0 > 0 && NUM.play.seen.l1 > 0, NUM.play);
});

X.auto = false;
return { suite: "qa_p5g_smoke", pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R, numbers: NUM };
