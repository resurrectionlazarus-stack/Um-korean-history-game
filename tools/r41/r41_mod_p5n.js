  // ═══════════ [R41 P5] P5-N 최종 실기 피드백 마감(모듈 범위) — 새 원화 · 음원 없음 ═══════════
  //  ① 하단 보스 체력바: 패드 사이 빈 가운데(좌우 패드와 12px 이상) · 폭 = 게임 화면의 54%(P5-L 283 → 374px @844×390 · +32%) · 배지 / 이름 / PHASE / HP = flex + gap(겹침 0 · 말줄임 0 — 넘치면 이름 글자만 줄인다)
  //  ② 머리 위 상시 이름표: 보스 42 → 22px · 장수 · 중간 보스 40 → 21px(약 52%) · 등장 붓 띠(1.5초)는 그대로 · 석장리 동굴곰 = 'MID BOSS' / '中 BOSS' · 역할 띠 없이 이름만
  //  ③ 12시 베젤 캡슐: 전 스테이지 · 구역 정식 전장명 표(내부 id × 구역) · 캡슐 최대 30 → 34vw
  //  ④ 대조영 · 왕건 달리기: 원화 몸통 축을 캔버스 안에서 맞췄다(apply_n41.py) → poseDX 0 · 몸 앞뒤 출렁임 amp 5 / 9 → 1(권율 = 0 과 같은 감각) · 8장 4틱 고른 박자(권율 엔진 리듬과 같음)
  //  ⑤ 우금치(내부 8) 1894 개틀링 진지 1 ~ 4구역 지속 증원 · 사격 엇박(조준 간격 46틱) · 기관총 피격 = 짧은 경직 + 긴 무적(무한 경직 없음)
  //  ⑥ ST.11 단비 첫 대형 포탈 = portal_open_01 정점(원본 1.64초 → 0.40초에 오게 1.24초부터 재생): 0.35초 슬로 · 45% 암전 비네트 · 방사형 먹 집중선 · 황금 · 먹 이중 링 · 황금 스파크 · 백금 섬광 · 강한 흔들림 ·
  //     대형 수묵 대사 1.1초 → 10영웅 릴레이(30틱 뒤로) = 영웅마다 작은 백금 섬광 + 충격파 링 + 미세 흔들림(portal_open_02 와 같은 틱)
  //  ⑦ 서희의 담판: 말풍선 = 내용 높이 · 줄간격 1.55 / 안내 띠 줄간격 1.6 · 카드 위 여백 / 카드 3장 높이 150 → 92 · 번호 · 문장 세로 가운데 · 줄간격 1.5
  //  ⑧ 방패 · 방어막 · 아머 · 결계 · 막기 · 패링 · 반격 = 쇳소리 0: 둔탁음 녹음(thud_hit / thud_heavy · 200Hz 아래 위주) 1종 + 500Hz 저역 통과 필터 · 적 가드 칩 = 볼륨 0.25 · 쿨다운 220ms
  //  ⑨ 최종 엔딩: 샷마다 ×1.08 뒤 엔딩곡 박(154.2 BPM · 0.389초) 정수배로 맞춤(60.3 → 65.0초)
  var R41N_Q = (k) => { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };
  var R41N_OFF = R41N_Q("r41n") === "0";
  var R41N_STAT = { bar: { pos: 0, fit: 0, shrink: 0 }, tag: { boss: 0, name: 0, bear: 0, badgeCut: 0 }, cap: { hit: 0, miss: {} }, mg: { spawn: 0, byZone: {}, lag: 0, soft: 0 }, portal: { open: 0, peak: 0, banner: 0, relay: 0, syncMs: null, ring: 0 }, mini: { bubble: 0, card: 0 }, snd: 0 };

  // ── ② 머리 위 이름표(붓글씨 · 먹 외곽 · 금빛) — 크기만 줄이고 화면 안으로 접는 규칙은 P5-L 그대로
  var R41N_TAG = { boss: 22, name: 21, sub: 9, bear: "석장리 동굴곰" };
  var r41nBrush = (S, txt, x, y, px, col, sub) => {
    S.save();
    S.font = "900 " + px + "px " + R41L_FONT;
    S.textAlign = "center"; S.textBaseline = "alphabetic";
    let w = S.measureText(txt).width;
    const maxW = VIEW_W * 0.5;
    if (w > maxW) { px = Math.max(12, Math.floor(px * maxW / w)); S.font = "900 " + px + "px " + R41L_FONT; w = S.measureText(txt).width; }
    const L = R41L_CAM.x + w / 2 + (r41lNarrow() ? VIEW_W * 0.3 : 10), R = R41L_CAM.x + VIEW_W - w / 2 - 10;
    x = Math.max(L, Math.min(R, x));
    y = Math.max(px + 52, VIEW_H * 0.36, y);
    S.lineJoin = "round"; S.miterLimit = 2;
    S.lineWidth = Math.max(3, px * 0.22); S.strokeStyle = "rgba(8,5,3,0.9)"; S.strokeText(txt, x, y);
    const G = S.createLinearGradient(0, y - px, 0, y);
    G.addColorStop(0, "#fff7d6"); G.addColorStop(0.5, col); G.addColorStop(1, "#b45309");
    S.fillStyle = G; S.fillText(txt, x, y);
    if (sub) { S.font = "900 " + R41N_TAG.sub + "px 'Nanum Myeongjo','Noto Serif KR',serif"; S.lineWidth = 3; S.strokeStyle = "rgba(8,5,3,0.9)"; S.strokeText(sub, x, y - px - 1); S.fillStyle = "#fecaca"; S.fillText(sub, x, y - px - 1); }
    S.restore();
    return px;
  };
  r41lTag = (o, en, tag, tx, ty, tc) => {
    if (!(en.isMidBoss || en.mid || en.r41name)) return drawTextSprite(o, tag, tx, ty, "900 15px system-ui, sans-serif", 15, tc, "#090d16", 3);
    let nm = String(tag).replace(/^[★◆]\s*/, "");
    if (en.isMidBoss && !en.mid && !en.r41name || nm === "MID BOSS") { nm = R41N_TAG.bear; R41N_STAT.tag.bear++; } // 이름 없는 중간 보스 = 1시대 석장리 동굴곰(영어 MID BOSS 대신)
    R41L_STAT.tag.big++; R41N_STAT.tag.name++;
    r41nBrush(o, nm, tx, ty - 2, R41N_TAG.name, en.isMidBoss ? "#fb923c" : "#fde047", en.isMidBoss ? null : "敵將");
  };
  r41lBossTagDraw = (g, o) => {
    const T = g._r41lBT, b = g.boss;
    if (!T || !b || b.dying || !b._r41lIn || performance.now() - T.f > 120) return;
    R41L_STAT.tag.boss++; R41N_STAT.tag.boss++;
    r41nBrush(o, T.name, T.x, T.y + 12, R41N_TAG.boss, "#f87171", "敵將");
  };

  // ── ③ 12시 캡슐 전장명(화면 번호는 r41kNo 그대로 · 이름만): 내부 스테이지 id → 구역 0 ~ 3
  var R41N_TITLE = {
    1: ["석장리 구석기", "주먹도끼 사냥터", "암사동 신석기", "백두산 산군"],
    2: ["고조선 건국", "진개의 침입", "위만 조선", "왕검성 항전"],
    3: ["살수 · 안시성", "황산벌 결사전", "매소성 · 기벌포", "삼국 통일전"],
    4: ["영주 대탈출", "천문령 추격전", "천문령 대첩", "해동성국 건국"],
    5: ["공산 동수 혈전", "고창 대첩", "견훤 귀부", "일리천 대첩"],
    6: ["귀주대첩", "동북 9성 개척", "처인성 항전", "진포 · 황산 대첩"],
    7: ["동래성 수성전", "평양성 탈환전", "행주대첩", "정유재란 결전"],
    11: ["정묘호란 · 압록강", "용골산성 의병", "병자호란 · 한양길", "남한산성 항전"],
    12: ["강화 상륙전", "정족산성 승전", "초지진 포격전", "광성보 혈전"],
    8: ["고부 봉기 · 백산", "황룡촌 장태 전투", "전주성 · 전주화약", "우금치 결전"],
    9: ["삼둔자 전투", "봉오동 전투", "청산리 대첩", "간도 참변 · 자유시"],
    10: ["의열단 · 윤봉길 의거", "한중 연합 작전", "한국광복군 창설", "경성 최후 결전"]
  };
  var r41nTitle = (st, zone, name) => {
    const L = R41N_TITLE[st], t = L && L[Math.max(0, Math.min(3, zone | 0))];
    if (t) { R41N_STAT.cap.hit++; return t; }
    R41N_STAT.cap.miss[st + ":" + zone] = 1;
    return r41kShort(name);
  };

  // ── ④ 대조영 · 왕건 달리기(권율 기준선): 몸통 축 = 원화(poseDX 0) · 앞뒤 출렁임 amp 1 · 8장 4틱 고른 박자(권율 엔진 heroRunRhythm 과 같은 순서 · 간격)
  var R41N_RUN = { amp: 1, poses: ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"] };
  for (const h of ["st04_hero", "st05_hero"]) for (const p of R41N_RUN.poses) ACTOR_SPEC[h].poseDX[p] = 0;
  R41L_RUN.st04_hero = Object.assign({}, R41L_RUN.st04_hero, { cycle: 32, half: 16, stance: 4, amp: R41N_RUN.amp, t: [0, 4, 8, 12, 16, 20, 24, 28], names: R41N_RUN.poses.slice() });
  R41L_RUN.st05_hero = Object.assign({}, R41L_RUN.st05_hero, { cycle: 32, half: 16, stance: 4, amp: R41N_RUN.amp, t: [0, 4, 8, 12, 16, 20, 24, 28], names: R41N_RUN.poses.slice() });
  r41jSyncFix();

  // ── ⑤ 우금치 개틀링 진지: 1 ~ 3구역도 전투 중(LOCKED) 지속 증원 · 4구역은 P5-L 표를 더 촘촘히 · 사격 엇박 · 피격 경직 완화
  var R41N_MG = { z: { 0: { every: 330, max: 2, total: 4, from: 150 }, 1: { every: 300, max: 2, total: 5, from: 120 }, 2: { every: 270, max: 2, total: 6, from: 100 } }, gap: 46, lagMax: 120, flinch: 6, iframes: 48 };
  R41L_MG.every = 240; R41L_MG.total = 12; R41L_MG.from = 80;
  var r41nMgLag = (g, en) => {
    if (R41N_OFF || R39_CUR_STAGE !== 8) return 0;
    const M = g.r41nMg || (g.r41nMg = { next: 0, z: {} });
    const lag = Math.min(R41N_MG.lagMax, Math.max(0, M.next - g.tick));
    M.next = g.tick + lag + R41N_MG.gap;
    if (lag) R41N_STAT.mg.lag++;
    return lag;
  };
  var r41nMgHit = (g, s, p) => {
    if (R41N_OFF || R39_CUR_STAGE !== 8 || (s.src !== "MG_NEST" && s.src !== "GATLING")) return;
    if (p.flinch > R41N_MG.flinch) p.flinch = R41N_MG.flinch;
    p.invincibleTimer = Math.max(p.invincibleTimer || 0, R41N_MG.iframes);
    R41N_STAT.mg.soft++;
  };

  // ── ⑥ 단비 첫 대형 포탈(시각 = 실제 시간 기준 · 녹음 정점과 같은 순간)
  var R41N_PORTAL = { off: 1.24, peakMs: 400, slow: 21, dark: 0.45, banner: 1100, castAdd: 30, line: "「신시(神市) — 시공의 문이 열린다!」", lines: 40, sparks: 90 };
  if (!R41N_OFF) {
    R41I.cast += R41N_PORTAL.castAdd;
    for (let i = 0; i < R41I_EM.length; i++) R41I_EM[i] += R41N_PORTAL.castAdd;
    R41I_END = R41I_EM[R41I_EM.length - 1] + R41I.life;
  }
  var r41nE = (t) => { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); };
  var r41nScreen = (g, c) => {
    const P = g.r41nP;
    if (!P) return;
    const now = performance.now(), u = now - P.t0, pk = P.peak ? now - P.peak : -1, C = R41N_PORTAL;
    if (u > C.peakMs + C.banner + 900) { g.r41nP = null; return; }
    const W = VIEW_W, H = VIEW_H, cx = W / 2, cy = H * 0.46;
    c.save();
    // 1. 45% 암전 + 가장자리 비네트(정점까지 차오르고 · 대사 동안 유지 · 0.45초에 걷힘)
    const dk = pk < 0 ? C.dark * r41nE(u / C.peakMs) : pk < C.banner ? C.dark : C.dark * Math.max(0, 1 - (pk - C.banner) / 450);
    if (dk > 0.002) {
      c.fillStyle = "rgba(4,3,2," + dk.toFixed(3) + ")"; c.fillRect(0, 0, W, H);
      const V = c.createRadialGradient(cx, cy, H * 0.2, cx, cy, W * 0.66);
      V.addColorStop(0, "rgba(4,3,2,0)"); V.addColorStop(1, "rgba(4,3,2," + Math.min(0.85, dk * 1.5).toFixed(3) + ")");
      c.fillStyle = V; c.fillRect(0, 0, W, H);
    }
    // 2. 방사형 먹 집중선: 화면 가장자리에서 가운데로 빨려든다(시작 ~ 정점 후 0.5초)
    const lk = pk < 0 ? r41nE(u / C.peakMs) : Math.max(0, 1 - pk / 520);
    if (lk > 0.01) {
      const R0 = Math.hypot(W, H) * 0.62, ri = W * (0.42 - 0.26 * (pk < 0 ? r41nE(u / C.peakMs) : 1) - 0.04 * Math.min(1, Math.max(0, pk) / 300));
      for (let i = 0; i < C.lines; i++) {
        const a = P.ang[i] + Math.sin(now / 90 + i) * 0.01, w = P.lw[i] * (0.6 + 0.4 * lk);
        const r1 = ri + P.lr[i] * W * 0.12 + ((now / 7 + i * 37) % 60);
        const ca = Math.cos(a), sa = Math.sin(a), na = -sa, nb = ca;
        c.globalAlpha = 0.78 * lk;
        c.fillStyle = i % 5 === 0 ? "#3a2408" : "#070504";
        c.beginPath(); c.moveTo(cx + ca * R0 + na * w, cy + sa * R0 + nb * w); c.lineTo(cx + ca * r1, cy + sa * r1); c.lineTo(cx + ca * R0 - na * w, cy + sa * R0 - nb * w); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
    }
    if (pk >= 0) {
      // 3. 황금 · 먹 이중 포탈 링: 굵게 팽창(0.55초) → 대사 동안 가운데에 소용돌이로 남는다
      const q = r41nE(pk / 560), rr = 24 + q * W * 0.36, fade = pk < 560 ? 1 : Math.max(0, 1 - (pk - 560) / 700);
      if (fade > 0.01) {
        c.globalAlpha = 0.9 * fade; c.strokeStyle = "#0b0806"; c.lineWidth = 30 * (1 - q) + 6;
        c.beginPath(); c.ellipse(cx, cy, rr * 1.08, rr * 0.62, 0, 0, TAU); c.stroke();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.95 * fade; c.strokeStyle = "#fbbf24"; c.lineWidth = 16 * (1 - q) + 3;
        c.beginPath(); c.ellipse(cx, cy, rr, rr * 0.57, 0, 0, TAU); c.stroke();
        c.globalAlpha = 0.55 * fade; c.strokeStyle = "#fff7d6"; c.lineWidth = 4;
        c.beginPath(); c.ellipse(cx, cy, rr * 0.9, rr * 0.51, 0, 0, TAU); c.stroke();
        c.globalCompositeOperation = "source-over";
        R41N_STAT.portal.ring++;
      }
      const sw = Math.max(0, Math.min(1, (pk - 120) / 300)) * Math.max(0, 1 - (pk - C.banner) / 500);
      if (sw > 0.01) { // 가운데 소용돌이(금빛 원반 + 도는 먹 획)
        const Gd = c.createRadialGradient(cx, cy, 0, cx, cy, W * 0.16);
        Gd.addColorStop(0, "rgba(255,247,214," + (0.55 * sw).toFixed(3) + ")"); Gd.addColorStop(0.45, "rgba(251,191,36," + (0.3 * sw).toFixed(3) + ")"); Gd.addColorStop(1, "rgba(251,191,36,0)");
        c.fillStyle = Gd; c.beginPath(); c.ellipse(cx, cy, W * 0.16, W * 0.1, 0, 0, TAU); c.fill();
        c.globalAlpha = 0.7 * sw; c.strokeStyle = "#0b0806"; c.lineWidth = 5;
        for (let k = 0; k < 3; k++) { const a0 = now / 260 + k * TAU / 3; c.beginPath(); c.ellipse(cx, cy, W * 0.12, W * 0.072, 0, a0, a0 + 1.6); c.stroke(); }
        c.globalAlpha = 1;
      }
      // 4. 밀도 높은 황금 스파크 폭발(가산)
      if (pk < 1100) {
        c.globalCompositeOperation = "lighter";
        const gs = getGlowSprite("#fde047"), gw = getGlowSprite("#fff7d6");
        for (let i = 0; i < P.sp.length; i++) {
          const s = P.sp[i], t = pk / 1000, life = s.life;
          if (t > life) continue;
          const d = s.v * (1 - Math.exp(-t / 0.22)) * W, k = 1 - t / life;
          const x = cx + Math.cos(s.a) * d, y = cy + Math.sin(s.a) * d * 0.62 + 60 * t * t;
          const sz = s.sz * (0.4 + 0.6 * k);
          c.globalAlpha = Math.min(1, k * 1.4);
          c.drawImage(i % 4 ? gs : gw, x - sz / 2, y - sz / 2, sz, sz);
        }
        c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      }
      // 5. 대형 수묵 대사 띠 1.1초
      if (pk < C.banner) {
        const t = pk / C.banner, env = Math.min(1, pk / 110, (C.banner - pk) / 200), y = H * 0.30, h = 58; // 12시 어셈블 표 · 좌우 HUD 와 겹치지 않게
        const bg = typeof r41mBandBg === "function" && r41mBandBg(c, y, h, r41nE(pk / 200), env);
        c.save(); c.globalAlpha = env;
        if (!bg) { c.fillStyle = "rgba(8,5,3,0.88)"; c.fillRect(0, y - h / 2, W * r41nE(pk / 200), h); }
        const px = Math.min(28, Math.floor(W * 0.03));
        c.font = "900 " + px + "px " + R41L_FONT; c.textAlign = "center"; c.textBaseline = "middle";
        const sc = 1 + 0.12 * (1 - r41nE(pk / 180));
        c.translate(cx, y); c.scale(sc, sc);
        c.lineJoin = "round"; c.lineWidth = Math.max(5, px * 0.26); c.strokeStyle = "rgba(8,5,3,0.94)"; c.strokeText(C.line, 0, 2);
        const Gt = c.createLinearGradient(0, -px / 2, 0, px / 2); Gt.addColorStop(0, "#fff7d6"); Gt.addColorStop(0.5, "#fde047"); Gt.addColorStop(1, "#d97706");
        c.fillStyle = Gt; c.fillText(C.line, 0, 2);
        c.restore();
        if (!P.bn) { P.bn = 1; R41N_STAT.portal.banner++; }
        void t;
      }
    }
    c.restore();
  };
  // 10영웅 릴레이: 포탈 자리마다 작은 백금 충격파 링(월드 층)
  var r41nWorld = (g, o) => {
    const L = g.r41nR;
    if (!L || !L.length) return;
    const now = performance.now();
    o.save();
    for (let i = L.length - 1; i >= 0; i--) {
      const R = L[i], t = (now - R.t0) / 420;
      if (t >= 1) { L.splice(i, 1); continue; }
      const q = r41nE(t), r = 18 + q * 120;
      o.globalAlpha = 0.85 * (1 - t); o.strokeStyle = "#0b0806"; o.lineWidth = 9 * (1 - q) + 1.5;
      o.beginPath(); o.ellipse(R.x, R.z - 60, r * 1.04, r * 0.5, 0, 0, TAU); o.stroke();
      o.globalCompositeOperation = "lighter";
      o.globalAlpha = 0.9 * (1 - t); o.strokeStyle = "#fff7d6"; o.lineWidth = 4 * (1 - q) + 1;
      o.beginPath(); o.ellipse(R.x, R.z - 60, r, r * 0.48, 0, 0, TAU); o.stroke();
      if (t < 0.25) { const gs = getGlowSprite("#fff7d6"), s = 110 * (1 - t * 4); o.globalAlpha = 0.9 * (1 - t * 4); o.drawImage(gs, R.x - s / 2, R.z - 60 - s / 2, s, s); }
      o.globalCompositeOperation = "source-over";
    }
    o.restore();
  };

  // ── ⑦ 서희의 담판 카드(캔버스 540 높이 기준): 위치 · 높이 · 줄간격
  var R41N_MINI = { y: 430, h: 92, lh: 27, sayLh: 29.5 };

  // ── ⑧ 쇳소리 0: 막힘 계열 이름을 모두 둔탁음 + 500Hz 저역 통과로(표에 이름이 있으면 합성음 폴백까지 가지 않는다 — 녹음을 못 받았으면 무음)
  var R41N_SND = R41N_OFF ? {} : {
    guard: { to: "thudHit1", v: 0.25 / 0.95, r: 1, fr: 0.92, lp: 450, gap: 220 }, // 적 가드 칩(GUARDED) · 보스 결계(무적) = 극저음 둔탁음 · 볼륨 0.25
    guardShield: { to: "thudHit1", v: 0.25 / 0.95, r: 1, fr: 0.88, lp: 450, gap: 220 }, // 적 방패 정면 막기(-75%)
    guardDeflect: { to: "thudHit2", v: 0.5, r: 1, fr: 0.9, lp: 500, gap: 80 }, // 주인공 막기 = 짧고 낮은 충격
    parryJust: { to: "thudHeavy", v: 0.55, r: 1, fr: 1.05, lp: 500, gap: 80 }, // 저스트 패링 = 묵직한 한 번
    parryCounter: { to: "thudHeavy", v: 0.5, r: 1, fr: 1.1, lp: 500, gap: 80 }, // 패링 반격 베기(옛 parry_counter 쇳소리)
    counter: { to: "thudHit2", v: 0.55, r: 1, fr: 1, lp: 500, gap: 60 }, // 반격 타격(옛 parry_counter)
    sealShield: { to: "thudHeavy", v: 0.45, r: 1, fr: 0.95, lp: 500, gap: 400 }, // 인장 결계 방어막
    guardUp: "" // 호부 보호막 · 막기 자세 = 무음(옛 합성 쇳소리)
  };
  var R41_SND_KN0 = R41_SND_K;
  R41_SND_K = (n) => R41N_SND[n] !== void 0 ? R41N_SND[n] : R41_SND_KN0(n);

  // ── ⑨ 최종 엔딩: ×1.08 · 엔딩곡 박(154.2 BPM) 정수배
  var R41N_END = { k: 1.08, beat: 60000 / 154.2, before: null, after: null };
  (() => {
    const L = R40_CINE.liberation1945 && R40_CINE.liberation1945.shots, T = R40_CINE.tribute && R40_CINE.tribute.shots;
    if (R41N_OFF || !L || !T || L.n41) return;
    L.n41 = 1;
    R41N_END.before = [].concat(L, T).map((s) => s.d);
    for (const s of [].concat(L, T)) s.d = Math.round(Math.round(s.d * R41N_END.k / R41N_END.beat) * R41N_END.beat);
    if (typeof R41M_END !== "undefined") { const sc = L.find((s) => s.m41 === "semicon"); if (sc) R41M_END.d = sc.d; }
    R41N_END.after = [].concat(L, T).map((s) => s.d);
    R41_FIN.secs = Math.round([].concat(L, T).reduce((s, x) => s + x.d, 0) / 100) / 10;
  })();
