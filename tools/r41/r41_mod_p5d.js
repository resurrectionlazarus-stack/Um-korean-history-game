
  // ═══════════ [R41 P5] P5-D 피드백 외과 패치(모듈 범위) — 원화 관문 · 척준경 표기 · 공산 전투 압박 · Lv.1 초기화 · 연격 해금 강조 ═══════════
  // ── ① 스테이지 원화 관문 + 시대 묶음 유지(녹두장군 = 내부 8 시작 3 ~ 5초 '도트 장면' 결함의 원천 수정)
  //    원인: 화면 순서는 …8번 2부(내부 12 · 6시대) → 9번(내부 8 · 5시대)로 시대가 거꾸로 간다. 시대 묶음 해제는 [지금 · +1]만 남기고,
  //    보스 격파 때의 미리 받기도 '시대 + 1'뿐이라 내부 8 에 들어서는 순간 5시대 묶음(배경 · 주인공 틀 · 병종)을 처음부터 다시 받아 굽는다.
  //    그 3 ~ 5초 동안 r40ArtView 가 null → 옛 절차 생성(도트) 배경 · 스프라이트가 그대로 보였다(스테이지 묶음이 준비돼 있어도).
  //    수정: (가) 해제 때 다음 스테이지의 시대 묶음을 남긴다 (나) 보스 격파 · 출격 · 이어하기 때 그 스테이지의 시대 묶음도 미리 받는다
  //          (다) 그래도 덜 구워졌으면 시뮬레이션을 멈추고 수묵 가림막만 그린다(타이틀과 같은 가림막 · 최대 20초 · 원화를 껐거나 실패면 막지 않는다).
  var R41_GATE = { on: false, open: false, key: "", t0: 0, max: 20000, n: 0, dots: 0, log: [], off: (() => { try { return /(?:^|[?&])r41gate=0(?:&|$)/.test(location.search); } catch (e) { return false; } })() };
  var r41EraOf = (st) => (R39_STAGES[st] || {}).era || 0;
  var r41EraKeep = (era) => {
    const L = [era, era + 1], nx = r41NextId(R39_CUR_STAGE), e2 = nx ? r41EraOf(nx) : 0;
    if (e2 && L.indexOf(e2) < 0) L.push(e2);
    const P = R40_PENDING, st = P ? P.kind === "deploy" ? P.stage : P.kind === "resume" && P.run ? P.run.stage : 0 : 0, e3 = st ? r41EraOf(st) : 0; // 출격 · 이어하기로 곧 들어갈 스테이지
    if (e3 && L.indexOf(e3) < 0) L.push(e3);
    return L;
  };
  var r41ArtBusy = (stage, era, dpr) => {
    if (state.disabled) return false;
    if (!eraAssetsAny(era, dpr) && eraLoadInfo(era).status === "loading") return true;
    if (stageArtAny(stage, dpr)) return false;
    for (const k in state.stages) if (state.stages[k].stage === stage && state.stages[k].status === "loading") return true;
    return false;
  };
  var r41GateP = (g) => { const L = eraLoadInfo(g.era); return L.status === "loading" ? Math.max(0.05, L.p * 0.8) : 0.9; };
  // 프레임마다(frame): true = 이번 프레임은 시뮬레이션을 돌리지 않는다. 스테이지마다 한 번만 닫힌다(열린 뒤에는 화질 단계가 바뀌어 묶음을 다시 구워도 닫지 않는다)
  var r41GateCheck = (g, gs) => {
    const G = R41_GATE;
    if (G.off || gs !== "PLAYING") return false;
    const key = R39_CUR_STAGE + ":" + g.era;
    if (G.key !== key) { G.key = key; G.t0 = 0; G.open = false; G.on = false; }
    if (G.open) return false;
    const now = performance.now();
    if (r41ArtBusy(R39_CUR_STAGE, g.era, g.quality.dpr || 1)) {
      if (!G.t0) { G.t0 = now; G.n++; TITLE_GATE.shown = 0; }
      if (now - G.t0 < G.max) { G.on = true; return true; }
    }
    if (G.t0) { G.log.push({ key, ms: Math.round(now - G.t0), timeout: now - G.t0 >= G.max }); if (G.log.length > 12) G.log.shift(); }
    if (G.on) { G.on = false; TITLE_GATE.fade0 = now; } // 가림막이 걷히는 0.52초(타이틀과 같은 길)
    G.open = true;
    return false;
  };
  // 마지막 스테이지(화면 11번 · 1945)인가 — 광복 연출 · 필살의 색 복원은 여기서만(6시대의 다른 스테이지 = 양요 · 독립 전쟁에서는 일어나지 않는다)
  var r41IsFinal = () => !r41NextId(R39_CUR_STAGE);

  // ── ② 척준경(내부 6) = 도깨비 · 귀신 무장 톤: 표기(청룡 → 도깨비불 · 귀신 무장). 원화 FX 절제 표는 R41_HFX[6].drop(r41_mod_p5c.js)
  var R41_CHEOK_TXT = { ult: "도깨비불 3연파!", pulse: "도깨비불 파동!", sig: "귀신 무장의 일격!", special: ["GHOST GENERAL!", "👹 시공 일섬 — 도깨비불 귀검!"] };

  // ── ③ ST.5 1막 공산 전투(927): 후백제의 포위 — 재공격 간격 단축 · 동시 공격 +2 · 엇박자 마디 + 양쪽에서 기병 한 쌍 · 방패 정예가 함께 좁혀 온다
  //    press = R41_PRESS 와 같은 꼴(이 구역에서만 r41Press 가 돌려준다) · ring = 포위 물결(구역이 잠긴 뒤 first 틱 → every 틱마다 · 살아 있는 적이 cap 을 넘으면 미룬다 · 최대 max 번)
  //    ssg = 신숭겸의 후위 호위: 왕건 등 뒤 back 거리에서 leash 안의 적만 막아선다(멀리 쫓아가지 않는다) · 체력이 줄 때마다 대사
  var R41_GONGSAN = {
    stage: 5, zone: 0,
    press: { cdK: 0.7, teleK: 0.9, spdK: 1.1, atk: 2, dmgK: 1.15, reinforce: 12, gap: 14, bar: 132, surge: 1.3, name: "후백제의 포위" },
    ring: { first: 360, every: 480, cap: 13, max: 4, cav: "JURCHEN_CAV", guard: "KHITAN_INF" },
    encircle: { n: 10 },
    ssg: { back: 64, leash: 150, reach: 60, k: 0.1, cd: 34, spd: 3.6, hp: 6, hurtEvery: 150,
      say: { in: "폐하, 갑옷을 바꿔 입으소서 — 등 뒤는 이 신숭겸이 막겠습니다!", mid: "물러서지 마라! 폐하의 등 뒤는 내가 지킨다!", last: "폐하, 어서 포위를 뚫으소서 — 여기는 제가 끝까지 막겠습니다!", end: "폐하… 부디 삼한을 하나로 이루소서…" } }
  };
  var R41_ZI = { v: -1 }; // 지금 구역(틱마다 r41P5dTick 이 적는다 — 모듈 범위의 r41Press 가 읽는다)
  {
    const press0 = r41Press;
    r41Press = () => press0() || (!R41_CAP_OFF && !R41_PRESS_OFF.v && R39_CUR_STAGE === R41_GONGSAN.stage && R41_ZI.v === R41_GONGSAN.zone ? R41_GONGSAN.press : null);
  }

  // ── ④ 스테이지 진입 = Lv.1: 레벨 1 · 경험치 0 · 다음 레벨 100 · 공격력 = 시대 기준치 · 잡몹 체력 기준(powerAtEraStart)도 Lv.1 로.
  //    레벨업 회복 = 최대 체력의 25%(전에는 전부 — 스테이지마다 Lv.10 까지 오르면 9번 가득 찼다)
  var R41_LV = { healK: 0.25, expPerKill: 55, exp0: 100, expUp: 90 };
  var r41BaseAtk = (era) => 210 + 110 * (era - 1);
  var r41StageLv1 = (st, era) => { st.level = 1; st.exp = 0; st.maxExp = R41_LV.exp0; st.atk = r41BaseAtk(era); st.powerAtEraStart = st.atk + st.level * 38; return st; };
  // 그 레벨까지 남은 격파 수(격파 1회 = 55 · 다음 레벨까지의 경험치는 레벨마다 +90)
  var r41KillsTo = (st, lv) => {
    let need = -(st.exp || 0), mx = st.maxExp || R41_LV.exp0;
    for (let l = st.level || 1; l < lv; l++) { need += mx; mx += R41_LV.expUp; }
    return need <= 0 ? 0 : Math.ceil(need / R41_LV.expPerKill);
  };
  // 4 · 5단 해금 강조: 화면 중앙 대형 콜아웃(제목 + 누르는 법) → 그 뒤 첫 4 / 5단 적중 한 번만 슬로 12프레임 + 먹 번짐
  var R41_UNLOCK = {
    slow: 12, ms: 2300,
    4: { title: "4단 연격 해금", key: ["J", "×4"], sub: "공격(J) 네 번 — 넷째 타는 앞뒤를 쓸어 버리는 강타", gun: "사격(J) 네 번 — 넷째 발은 넓게 퍼지는 강한 사격" },
    5: { title: "5단 피니시 해금", key: ["J", "×5"], sub: "4단 뒤 공격(J) 한 번 더 — 연참 끝에 시대의 시그니처가 터진다", gun: "4단 뒤 사격(J) 한 번 더 — 화면을 꿰뚫는 마무리 사격" }
  };
  var R41_UNLOCK_STAT = { calls: [], first: [] };

  // ── ⑤ UI: 배치(세로 / 가로) · 세로 화면 말풍선의 고정 띠 · 캔버스 팝업 동시 상한
  var R41_LAYOUT = { wide: true };
  // 세로 화면은 HUD 패널이 캔버스 위쪽 45%를 덮는다 → 말풍선은 머리 위(= 패널 밑)가 아니라 패널 바로 아래의 고정 띠에 차례로 놓는다(가로는 화면 가운데)
  var R41_BUBBLE = { cam: 0, n: 0, y0: 268, gap: 34 };
  var r41BubbleFit = (bx, by, w, h) => {
    const B = R41_BUBBLE, half = Math.min(w / 2, VIEW_W / 2 - 6), lo = B.cam + half + 6, hi = B.cam + VIEW_W - half - 6;
    if (R41_LAYOUT.wide) return { x: Math.max(lo, Math.min(hi, bx)), y: by }; // 가로 화면: 자리는 그대로 — 긴 말풍선이 화면 밖으로 잘리지만 않게 가로만 맞춘다
    return { x: Math.max(lo, Math.min(hi, B.cam + VIEW_W / 2)), y: B.y0 + (B.n++ % 3) * B.gap };
  };
  // 캔버스 팝업 동시 상한: 피해 숫자 10(적 10명 초과의 혼전 8) · 글자 팝업(기술 이름 · 알림) 3
  var R41_POP = { num: 10, numCrowd: 8, text: 3 };
