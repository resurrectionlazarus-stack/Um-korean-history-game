
  // ═══════════ [R41 P5] P5-F 실플레이 외과 패치(모듈 범위) — 알림 벨 제거 · 5단 녹음 통일 · 졸라맨 제거 · 자막 줄바꿈 · 콤보 해금 감속 · 동래성 수성전 ═══════════
  var R41F_STAT = { fig: 0, crowd: 0, ink: 0, cap: 0, rush: { slash: 0, fin: 0, axe: 0, mute: 0, breathCut: 0 }, ann: { held: 0, sent: 0 }, siege: { on: 0, meat: 0, heal: 0, volley: 0, rush: 0, shots: 0, shotHit: 0, hits: 0, dmg: 0 }, mini: { art: 0, ink: 0 } };

  // ── ③ 졸라맨 제거: c40Fig / c40Crowd(선 · 원으로 그린 사람)는 이제 아무것도 그리지 않는다.
  //    컷씬 코드 그림(원화가 없을 때)은 수묵 바탕 · 제목 글자 · 자막만 남고, 플레이 화면의 폴백(원화를 읽는 중인 아군 · 피란민)은 r41fInk(팔다리 없는 먹 번짐)로 바꿔 그린다.
  c40Fig = (S, x, y, s, o) => { R41F_STAT.fig++; };
  c40Crowd = (S, x0, x1, y, n, s, o, seed) => { R41F_STAT.crowd++; };
  var r41fInk = (S, x, y, s, light) => { // 사람 자리 표시 — 세로로 번진 먹 한 점(머리 · 팔다리 없음)
    const h = 74 * (s || 1), w = 20 * (s || 1), cy = y - h * 0.5;
    S.save();
    const G = S.createRadialGradient(x, cy, 1, x, cy, h * 0.6);
    G.addColorStop(0, light ? "rgba(248,250,252,0.5)" : "rgba(6,8,14,0.82)");
    G.addColorStop(0.55, light ? "rgba(203,213,225,0.28)" : "rgba(6,8,14,0.42)");
    G.addColorStop(1, "rgba(0,0,0,0)");
    S.fillStyle = G;
    S.beginPath(); S.ellipse(x, cy, w, h * 0.5, 0, 0, Math.PI * 2); S.fill();
    S.restore();
    R41F_STAT.ink++;
  };

  // ── ④ 컷씬 자막: 문장 끝(. ! ? … 뒤 · 줄표 — 앞)에서만 끊어 가장 고른 두 줄로(낱말 중간 · 숫자 '1894. 1' 은 끊지 않는다). 표시는 CSS pre-line · keep-all · balance
  var r41fCap = (s) => {
    s = String(s == null ? "" : s).replace(/\s*\n\s*/g, " ").trim();
    if (s.length < 28) return s;
    const seg = [], re = /([.!?…]['"’”)\]」』]*)\s+(?=[^\d\s])|\s+(?=—\s)/g;
    let last = 0, m;
    while ((m = re.exec(s))) { const end = m.index + (m[1] ? m[1].length : 0); seg.push(s.slice(last, end).trim()); last = m.index + m[0].length; }
    seg.push(s.slice(last).trim());
    const L = seg.filter(Boolean);
    if (L.length < 2) return s;
    const tot = L.join(" ").length;
    let best = 1, bd = 1e9;
    for (let i = 1; i < L.length; i++) { const d = Math.abs(tot - 2 * L.slice(0, i).join(" ").length); if (d < bd) { bd = d; best = i; } }
    R41F_STAT.cap++;
    return L.slice(0, best).join(" ") + "\n" + L.slice(best).join(" ");
  };

  // ── ⑤ 콤보 해금 감속: 레벨(4단 Lv.6 · 5단 Lv.10)에 더해 '그 스테이지 격파 수'가 격파 목표(r41KillGoal)의 50% · 80% 에 닿아야 열린다.
  //    초반 = 3단 → 중후반 = 4단 → 후반 ~ 보스 앞 = 5단. 퀴즈 무기 등급(TI.2 / TI.3)의 선행 해금은 그 문턱의 80% 에서(조금 먼저 · 거저는 아님).
  var R41F_GATE = { on: true, k4: 0.5, k5: 0.8, min4: 40, min5: 70, tierK: 0.8 };
  var r41fGate = (g) => {
    const goal = Math.max(1, (typeof r41KillGoal === "function" ? r41KillGoal(g) : 0) || 0), G = R41F_GATE;
    const k4 = Math.max(G.min4, Math.ceil(goal * G.k4)), k5 = Math.max(G.min5, Math.ceil(goal * G.k5));
    return { goal, k4, k5, t4: Math.ceil(k4 * G.tierK), t5: Math.ceil(k5 * G.tierK) };
  };
  r41ComboSt = (g) => {
    const st = g.stats || {}, lv = st.level || 1, t = st.weaponTier || 1, C = R41_COMBO, kills = st.kills || 0;
    const K = R41F_GATE.on ? r41fGate(g) : { goal: 0, k4: 0, k5: 0, t4: 0, t5: 0 };
    const byLv = lv >= C.lv5 && kills >= K.k5 ? 5 : lv >= C.lv4 && kills >= K.k4 ? 4 : 3;
    const byT = t >= C.tier5 && kills >= K.t5 ? 5 : t >= C.tier4 && kills >= K.t4 ? 4 : 3;
    return { max: Math.max(byLv, byT), byLv, byT, reso: Math.min(byLv, byT), lv, tier: t, kills, goal: K.goal, k4: K.k4, k5: K.k5, t4: K.t4, t5: K.t5 };
  };
  // 레벨업 회복: 최대 체력의 25% → 6%(동래성 수성 중에는 0)
  R41_LV.healK = 0.06;

  // ── ⑤ ST.7 동래성 60초 수성전(내부 7 · 1막 구역 0 · siege.phase = run 동안만)
  //    press = 수성 중 R41_PRESS[7] 대신 쓰는 압박 표(재공격 간격 · 예고 · 이동 · 동시 공격 +4) · dmgK = 주인공이 받는 피해 배율 ·
  //    volley = 조총 일제 사격 주기(틱 · 원거리 병이 한꺼번에 + warn 틱 예고 뒤 빈 줄 두 칸만 남긴 탄막 lanes 줄을 좌우 성벽에서 한 번씩) · 그 60틱 뒤 창칼 일제 돌격(근접 병이 한꺼번에) · 고기 드랍 · 레벨업 회복 없음
  var R41F_SIEGE = { dmgK: 1.5, volley: 270, volleyN: 12, rushLag: 60, rushN: 10, rushSpd: 1.25, from: 240, warn: 45, shot2: 22, lanes: 8, laneGap: 22, shotSpd: 12, shotDmg: 90 };
  R41F_SIEGE.press = Object.assign({}, R41_PRESS[7], { cdK: 0.58, teleK: 0.82, spdK: 1.16, atk: 4, name: "동래성 수성 — 왜군의 총공세" });
  var R41F_SIEGE_ON = { v: false };
  var r41fSiegeOn = (g) => !!(g && !R41F_SIEGE.off && R39_CUR_STAGE === 7 && g.zoneIdx === 0 && g.r41x && g.r41x.siege && g.r41x.siege.phase === "run");
  var r41fSiegeK = (g) => { if (!r41fSiegeOn(g)) return 1; R41F_STAT.siege.hits++; return R41F_SIEGE.dmgK; };
  {
    const press0 = r41Press;
    r41Press = () => { const K = press0(); return K && K === R41_PRESS[7] && R41F_SIEGE_ON.v ? R41F_SIEGE.press : K; };
  }
