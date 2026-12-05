// R41 PHASE 5-G smoke — Kim Won-bong movement afterimages (run / jump / dash / crossfire) + gold casings; [P5-H] final ending 「시공의 보고(1945 → 2026)」 7 shots (replaces the P5-G montage / credits).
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


// ── ② 최종 엔딩 · 감사 구성(정적) — [P5-H] 「시공의 보고(1945 → 2026)」: 엔딩 4 + 감사 4 = 39.5초(v2 원화 8장) · 몽타주 / 호명 크레딧 삭제 · 백범 김구 선생 편입(옛 '김구 언급 0' 규칙 해제)
const H = () => D.r41p5h();
await sec("엔딩 구성", async () => {
  const h = H(), L = h.lib, Tr = h.trib, sum = (a) => a.reduce((s, x) => s + x.d, 0);
  NUM.end = { lib: L.map((s) => s.d), trib: Tr.map((s) => s.d), libMs: sum(L), tribMs: sum(Tr), secs: h.secs, xf: h.xf, holdMs: h.holdMs, arts: L.concat(Tr).map((s) => (s.art || "").split("/").pop()), warm: h.warm.map((p) => p.split("/").pop()), gone: h.gone };
  ck("[P5-H] 엔딩 = 4.0 · 4.0 · 4.5 · 6.5초(와이프 · 마지막은 먹빛으로 닫지 않고 감사로 이어짐) · 전부 Ken Burns 그리기(paint41)", L.length === 6 && L.every((s) => s.paint) && NUM.end.lib.join() === "4280,4280,4669,7004,3113,3113" /* [P5-N] ×1.08 박 정렬 */ && L[3].wipe && !L[3].carry && !L[3].cap && L[5].carry, /* [P5-M] 와이프 뒤 2026 반도체 · K-팝 2.9초씩 — 감사로 이어지는 샷 = K-팝 */ NUM.end);
  ck("[P5-K] 감사 = 4.5 · 5.0 · 5.5 · 8.5 · 12초 · 첫 샷은 엔딩 마지막 장면 위로 크로스페이드(xin) · 둘째 = 남산 뒷모습 야경 · 셋째 = 수묵 백범 단독 풀프레임 · 넷째 = 다음 세대를 향한 다짐(2026 수호자들) · 다섯째 = 태극(2026) · 총 54.5초", Tr.length === 5 && Tr.every((s) => s.paint) && NUM.end.trib.join() === "4669,5447,5837,9339,12840" /* [P5-N] ×1.08 박 정렬 */ && Tr[0].xin && !Tr[1].kimgu && /end_seoul_night/.test(Tr[1].art || "") && Tr[2].kimgu && /end_kimgu_smile/.test(Tr[2].art || "") && /end_guardians_2026/.test(Tr[3].art || "") && Tr[3].cap === "이제, 우리의 차례입니다." && /end_taegeuk_2026/.test(Tr[4].art || "") && h.secs === 64.6, NUM.end); /* [P5-N] 64.6 */ /* [P5-M] 엔딩 +5.8초 = 60.3 */
  ck("[P5-H] 크로스페이드 0.8초 · 감사 첫 3초 건너뛰기 잠금(3000ms) 유지", h.xf === 0.8 && h.holdMs === 3000, { xf: h.xf, holdMs: h.holdMs });
  const want = ["r41_end_joseon_guardians.webp", "r41_end_martyrs_gaze.webp", "r41_end_martyr_smile.webp", "r41_end_ruins_1950.webp", "r41_end_seoul_day.webp", "r41_end_korea_port.webp", "r41_end_seoul_night.webp", "r41_end_kimgu_smile.webp", "r41_tribute_taegeuk.webp"];
  ck("[P5-H] 새 엔딩 원화 8장(+ 태극기)을 r41WarmStage(10)이 미리 받는 목록에 · 샷 원화 연결", want.every((w) => NUM.end.warm.includes(w)) && NUM.end.arts.join() === "r41_end_joseon_guardians.webp,r41_end_martyrs_gaze.webp,r41_end_martyr_smile.webp,r41_end_ruins_1950.webp,r41_end_semicon_2026.webp,r41_end_kpop_2026.webp,r41_end_korea_port.webp,r41_end_seoul_night.webp,r41_end_kimgu_smile.webp,r41_end_guardians_2026.webp,r41_end_taegeuk_2026.webp", NUM.end);
  ck("[P5-H] 옛 엔딩 삭제: 초상 몽타주 · 호명 크레딧 · 영웅 표 · 호명 명단이 빌드에 없다", h.gone.length === 0, h.gone);
  ck("[P5-H] 백범 김구 선생 편입: 감사 셋째 샷 = r41_end_kimgu_smile 풀프레임(합성 오버레이 없음) · 「나의 소원」 문구 · 문구 3줄(옛 '김구 언급 0' 규칙 해제)", Tr.filter((s) => s.kimgu).length === 1 && Tr[2].kimgu && NUM.end.warm.includes("r41_end_kimgu_smile.webp") && /높은 문화의 힘/.test(Tr[0].cap) && Tr[1].cap === "보고 계십니까." && Tr[2].cap === "우리가, 이렇게 지켜 냈습니다.", { cap0: Tr[0].cap, cap1: Tr[1].cap, cap2: Tr[2].cap });
});

// ── ③ 엔딩 재생: 원화 사전 로드 · Ken Burns · 크로스페이드 · 하단 명조 타이포(자막 상자 숨김) · 시공 반전 와이프(연도 6단) · 남산 야경 · 백범 풀프레임 · 태극기 · ✦ 가림(오버스캔 + 모서리 먹빛)
await sec("엔딩 재생", async () => {
  await Q.stage(10); await T.ticks(6);
  await T.waitFor(() => H().img.every((s) => /:ready$/.test(s)), 15000);
  NUM.img = H().img;
  ck("[P5-H] 마지막 스테이지 진입 때 새 엔딩 원화 9장 + [P5-K] 2026 원화 2장을 미리 받아 둔다(r41WarmStage · 모두 ready)", NUM.img.length === 13 /* [P5-M] + 2026 반도체 · K-팝 */ && NUM.img.every((s) => /:ready$/.test(s)), NUM.img);
  D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
  const s0 = P().stat, h0 = H().stat;
  D.r40cine("liberation1945");
  await T.waitFor(() => T.state() === "CINEMA" && D.r41cine().key === "liberation1945", 6000);
  await T.waitFor(() => (D.r41cine().seen["liberation1945:0"] || 0) > 3, 6000);
  const kb0 = P().stat.kb; await T.sleep(800); const kb1 = P().stat.kb;
  const capA = H();
  D.r41gCineAt(1, 0); await T.sleep(500); const xfA = P().stat.xf;
  D.r41gCineAt(2, 1.5); await T.sleep(400);
  const typeA = H().stat.type;
  // 와이프: 1.0초에서 시작해 실시간으로 4.6초 흘려 연도 6단을 모두 본다
  D.r41gCineAt(3, 1.08); await T.sleep(4650); // [P5-N] 엔딩 ×1.08
  const hw = H().stat;
  D.r41gCineAt(3, 6.05); await T.sleep(300);
  const hw2 = H().stat;
  // 감사: 엔딩 마지막 장면 위로 크로스페이드 → 남산 야경 → 백범 풀프레임 → 태극기
  D.r40cine("tribute");
  await T.waitFor(() => T.state() === "CINEMA" && D.r41cine().key === "tribute", 6000);
  await T.sleep(600);
  const hx = H().stat;
  D.r41gCineAt(1, 2.4); await T.sleep(600);
  const hn = H().stat;
  D.r41gCineAt(2, 2.0); await T.sleep(600);
  const hk = H().stat;
  D.r41gCineAt(4, 2.4); await T.sleep(900); // [P5-J] 태극기 = 다섯째 샷
  const s2 = P().stat, h2 = H().stat, seen = D.r41cine().seen;
  for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { D.r41finSkip(); await T.sleep(80); }
  NUM.play = { kbGrow: kb1 - kb0, xf: s2.xf - s0.xf, xfFirst: xfA - s0.xf, type: typeA - h0.type, capShown: capA.capShown, fin41: capA.fin41,
    wipeMid: hw.wipeMid - h0.wipeMid, years: Object.keys(hw.years), yearEnd: hw2.year, wipeMidAfter: hw2.wipeMid - hw.wipeMid, xin: hx.xin - h0.xin,
    night: hn.kb - hx.kb, kimgu: hk.kimgu - hn.kimgu, taeguk: h2.taeguk - h0.taeguk, ember: s2.ember - s0.ember, mark: h2.mark - h0.mark, kb41h: h2.kb - h0.kb,
    seen: { l0: seen["liberation1945:0"] || 0, l3: seen["liberation1945:3"] || 0, t0: seen["tribute:0"] || 0, t1: seen["tribute:1"] || 0, t2: seen["tribute:2"] || 0, t3: seen["tribute:4"] || 0 }, state: T.state() };
  ck("[P5-H] 원화 샷: Ken Burns 로 매 프레임 다시 그림 · 샷 사이 크로스페이드(검은 화면 없이)", NUM.play.kbGrow > 10 && NUM.play.xfFirst > 3 && NUM.play.xf > 10, NUM.play);
  ck("[P5-H] 자막 상자 숨김(data-fin41 = 1) · 글은 캔버스 하단 명조 타이포만", NUM.play.capShown === false && NUM.play.fin41 === "1" && NUM.play.type > 5, NUM.play);
  ck("[P5-H] 시공 반전 와이프: 붓질 반전이 실제로 그려지고 연도 1945 → 1953 → 1970 → 1988 → 2002 → 2026 · 4.8초 뒤엔 2026 한강 풀프레임(와이프 끝)", NUM.play.wipeMid > 20 && ["1945", "1953", "1970", "1988", "2002", "2026"].every((y) => NUM.play.years.includes(y)) && NUM.play.yearEnd === "2026" && NUM.play.wipeMidAfter === 0 && NUM.play.seen.l3 > 0, NUM.play);
  ck("[P5-H] 엔딩 → 감사: 검은 화면 없이 크로스페이드(xin)", NUM.play.xin > 3 && NUM.play.seen.t0 > 0, NUM.play);
  ck("[P5-H] 남산 뒷모습 야경(6) → 수묵 백범 단독 풀프레임(7)이 원화로 그려진다(합성 오버레이 없음)", NUM.play.night > 5 && NUM.play.kimgu > 5 && NUM.play.seen.t1 > 0 && NUM.play.seen.t2 > 0, NUM.play);
  ck("[P5-H] 태극기(8): 먹빛에서 밝아지는 원화 · 금빛 불티", NUM.play.taeguk > 5 && NUM.play.ember > 5 && NUM.play.seen.t3 > 0, NUM.play);
  ck("[P5-H] ✦ 가림: 원화를 그릴 때마다 오버스캔 Ken Burns(r41hKB) 와 함께 모서리 먹빛(r41hMark)이 따라간다", NUM.play.kb41h > 50 && NUM.play.mark >= NUM.play.kb41h * 0.9, NUM.play);
});

X.auto = false;
return { suite: "qa_p5g_smoke", pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R, numbers: NUM };
