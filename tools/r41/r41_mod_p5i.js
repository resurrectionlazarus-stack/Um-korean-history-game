
  // ═══════════ [R41 P5] P5-I 최종 보스 3페이즈 강화 · 단비 「신시 어셈블」 10영웅 릴레이 소환 · 김원봉 탄피 / 잔상 보정(모듈 범위) ═══════════
  //  ① 1945 최종 사령관(내부 10 · st11_boss_final1945): 체력 ×1.45 · 전 페이즈 패턴 간격 ×0.78 · 3페이즈(흑적 폭주) = 검붉은 압도 결계(받는 피해 −85% · 체력 하한 22%)
  //  ② 결계로 6초(360틱)를 버티거나 체력 25% 이하 → 단비가 김원봉 뒤 공중으로 솟아 황금 수묵 마법진 · 말풍선 · 황금 포탈을 차례로 열고
  //     10영웅이 0.65 ~ 0.75초 간격으로 포탈에서 나와 일격(약 8.5초 · 연출 중 보스 · 주인공 무적) — 보스 체력은 15% 선까지만(소환으로 죽이지 않는다)
  //     마지막 홍범도 일격에 결계가 깨지고 4.5초 대그로기(받는 피해 ×1.5) · 김원봉 각성 100% · 체력 +40% · 「시공의 길이 열렸다! 마지막 일격을!」
  //  ③ 메모리: 영웅 ACTOR_SPEC 시트를 읽지 않는다 — 소환 자세 1장 + T3 무기 + 전용 FX 만 r41Img 낱장(보스전 진입 때 미리 받고 격파 뒤 비운다)
  //  ④ 맨손 방지: 무기 분리 6명(대사냥꾼 · 해모수 · 척준경 · 양헌수 · 어재연 · 홍범도)은 기존 쥔 자리 리그(R27_HUNTER_FRAMES · R26_HM_FRAMES · R26_CJG_FRAMES · MANIFEST r41.gun)로 T3 무기를 손에 쥐여 그린다
  //  보스러시(r40rush) · 다른 스테이지에서는 모두 꺼짐
  var R41I = {
    stage: 10, hpK: 1.45, cdK: 0.78,
    bar: { cut: 0.85, floor: 0.22, hold: 360, trig: 0.25 },
    cast: 66, gaps: [40, 42, 44, 41, 43, 45, 42, 40, 44], life: 66, strikeAt: 22, open: 16, fade: 30,
    endHp: 0.15, grog: { ticks: 270, dmgK: 1.5 }, heal: 0.4, hk: 1.08,
    line: ["더는 혼자 싸우게 두지 않아요!", "시공의 문을 전부 열게요!"],
    pop: "시공의 길이 열렸다! 마지막 일격을!",
    barName: "검붉은 압도 결계",
    // 포탈 자리(보스 기준 x · z 오프셋) — 좌우를 번갈아 · 8번(양헌수 · 어재연)은 두 문
    slots: [[-250, 24], [240, -34], [-300, -40], [290, 30], [-215, 52], [262, 52], [-292, 0], [[-262, -36], [262, -36]], [232, 12], [-246, 40]]
  };
  var R41I_W = { // 무기 분리 영웅의 T3 무기(근접 = 영웅 표의 sprites[3] · 총 = MANIFEST r41.gun 의 grip)
    hunter: { img: "assets/weapon/era1_t3.png", rig: () => R27_HUNTER_FRAMES, pose: "atk3_2", w: 344, h: 120, gx: 70, gy: 60 },
    haemosu: { img: "assets/weapon/era2_t3.png", rig: () => R26_HM_FRAMES, pose: "summon_sky", w: 375, h: 120, gx: 70, gy: 60 },
    cheok: { img: "assets/weapon/era4_t3.png", rig: () => R26_CJG_FRAMES, pose: "dragon_stance", w: 385, h: 120, gx: 70, gy: 60 },
    yang: { img: "assets/weapon/st08_yangheonsu_t3.webp", gun: "st08_yangheonsu", pose: "ult_cast" },
    // 어재연 ult_cast 의 게임 리그는 등에 멘 총(층 1 · 두 손이 빈 주술 자세) → 소환에서는 앞 손(펼친 손바닥 가운데 370, 198 · 원화 512 픽셀 실측)에 쥐여 그린다
    eo: { img: "assets/weapon/st09_eojaeyeon_t3.webp", gun: "st09_eojaeyeon_h", pose: "ult_cast", fix: [370, 198, -16, 0] },
    hong: { img: "assets/weapon/st10_hongbeomdo_t3.webp", gun: "st10_hongbeomdo", pose: "ult_cast" }
  };
  // fx: on = 보스 몸통 가운데 · ground = 바닥(보스 발) 기준 · drop = 하늘에서 내리꽂음 · ax = 원화 바닥선(불투명 끝)
  var R41I_HEROES = [
    { key: "hunter", name: "대사냥꾼", era: "구석기 · 석장리", col: "#fb923c", figs: [{ pose: "assets/hero/era1_hunter_atk3_2.webp", w: "hunter", ax: 234 }], fx: "assets/fx/r41_fx_combo5_crater.webp", mode: "ground", fw: 340, by: 434 },
    { key: "haemosu", name: "해모수", era: "고조선", col: "#facc15", figs: [{ pose: "assets/hero/era2_hero_summon_sky.webp", w: "haemosu" }], fx: "assets/fx/r41_ultfx_haemosu_sword.webp", mode: "drop", fw: 470 },
    { key: "yusin", name: "김유신", era: "삼국 통일", col: "#60a5fa", figs: [{ pose: "assets/hero/era3_hero_ult_cast.webp" }], fx: "assets/fx/r41_ultfx_silla_dragon.webp", mode: "on", fw: 500 },
    { key: "joyeong", name: "대조영", era: "698 · 발해", col: "#f97316", figs: [{ pose: "assets/hero/st04_hero_ult_cast.webp" }], fx: "assets/fx/r41_ultfx_balhae_phoenix.webp", mode: "on", fw: 500 },
    { key: "wanggeon", name: "왕건", era: "918 · 고려", col: "#fde68a", figs: [{ pose: "assets/hero/st05_hero_ult_cast.webp" }], fx: "assets/fx/r41_ultfx_wanggeon_unify.webp", mode: "ground", fw: 500, by: 452 },
    { key: "cheok", name: "척준경", era: "고려 · 대외 항쟁", col: "#38bdf8", figs: [{ pose: "assets/hero/era4_hero_dragon_stance.webp", w: "cheok" }], fx: "assets/fx/r41_ultfx_cheok_dragonfang.webp", mode: "ground", fw: 500, by: 465 },
    { key: "gwonyul", name: "권율", era: "1592 · 임진왜란", col: "#f87171", figs: [{ pose: "assets/hero/era5_hero_ult_cast.webp" }], fx: "assets/fx/r41_ultfx_gwonyul_hwacha.webp", mode: "on", fw: 500 },
    { key: "yangeo", name: "양헌수 · 어재연", era: "1866 · 1871 양요", col: "#e2e8f0", figs: [{ pose: "assets/hero/st08_yangheonsu_ult_cast.webp", w: "yang" }, { pose: "assets/hero/st09_eojaeyeon_ult_cast.webp", w: "eo" }], fx: "assets/fx/r41_ultfx_gunner_sonic.webp", mode: "on", fw: 470 },
    { key: "jeon", name: "전봉준", era: "1894 · 동학 농민 운동", col: "#fbbf24", figs: [{ pose: "assets/hero/st08_hero_ult_cast.webp" }], fx: "assets/fx/r41_ultfx_jeonbongjun_crescent.webp", mode: "on", fw: 500 },
    { key: "hong", name: "홍범도", era: "1920 · 봉오동", col: "#f8fafc", figs: [{ pose: "assets/hero/st10_hongbeomdo_ult_cast.webp", w: "hong" }], fx: "assets/fx/r41_ultfx_gunner_sonic.webp", mode: "on", fw: 520 }
  ];
  var R41I_DANBI = "assets/comp/fairy_cast.png";
  // 영웅이 포탈에서 나오는 시각(소환 시작부터 틱) — 단비 시전(cast) 뒤 0.65 ~ 0.75초 간격
  var R41I_EM = (() => { const a = []; let t = R41I.cast; for (let i = 0; i < R41I_HEROES.length; i++) { a.push(t); t += R41I.gaps[i] || 42; } return a; })();
  var R41I_END = R41I_EM[R41I_EM.length - 1] + R41I.life; // 영웅 연출 끝(≈ 8.5초) — 주인공 보호도 여기까지
  var R41I_STAT = { init: 0, warm: 0, drop: 0, own: 0, barrier: 0, trig: null, strikes: [], shatter: null, grog: null, prot: 0, guardBlock: 0, hero: {}, wpn: {}, fx: {}, portal: 0, danbi: 0, circle: 0, bubble: 0, dome: 0, shards: 0, popup: 0, hud: 0, glint: 0, caseDraw: 0, cp: 0 };
  var R41I_C = { on: false, own: [] }; // 낱장 캐시(이 소환이 처음 요청한 경로만 비운다 — 다른 기능이 먼저 읽은 그림은 건드리지 않는다)
  var r41iPaths = () => {
    const o = [R41I_DANBI];
    for (const H of R41I_HEROES) { for (const f of H.figs) { o.push(f.pose); if (f.w) o.push(R41I_W[f.w].img); } o.push(H.fx); }
    return o.filter((p, i) => o.indexOf(p) === i);
  };
  var r41iWarm = () => {
    if (R41I_C.on) return;
    R41I_C.on = true;
    R41I_C.own = [];
    for (const p of r41iPaths()) { if (!R41_IMG[p]) R41I_C.own.push(p); r41Img(p); }
    R41I_STAT.warm++;
    R41I_STAT.own = R41I_C.own.length;
  };
  var r41iDrop = () => {
    if (!R41I_C.on) return;
    for (const p of R41I_C.own) delete R41_IMG[p];
    R41I_C.on = false;
    R41I_C.own = [];
    R41I_STAT.drop++;
  };
  var r41iCacheState = () => { const o = {}; for (const p of r41iPaths()) o[p.split("/").pop()] = R41_IMG[p] ? R41_IMG[p].st : "none"; return o; };
  // 받는 피해 배율(보스) · 체력 하한
  var r41iDmgK = (b) => { const I = b._r41i; if (!I) return 1; if (I.st === "summon") return 0; if (I.st === "barrier") return 1 - R41I.bar.cut; if (I.st === "groggy") return R41I.grog.dmgK; return 1; };
  var r41iClamp = (b) => {
    const I = b._r41i;
    if (!I || b.dying) return;
    if (I.st === "barrier" && b.hp < I.floor) b.hp = I.floor;
    else if (I.st === "summon" && b.hp < I.hpT) b.hp = I.hpT;
  };
  var r41iProt = (g) => { const b = g.boss, I = b && b._r41i; return !!(I && I.t0 != null && g.tick - I.t0 < R41I_END && !b.dying); };
  var r41iHideCp = (g) => { const b = g.boss, I = b && b._r41i; const on = !!(I && I.t0 != null && g.tick - I.t0 < R41I_END + R41I.fade); if (on) R41I_STAT.cp++; return on; };

  // ── 김원봉 황금 탄피(P5-G 탄피 풀을 그대로 쓰고 그림만 바꾼다): 9 × 3.6 → 16.2 × 6.5(×1.8) · 먹 외곽선 #111 · 밝은 금빛 코어(#fffbeb / #f59e0b) · 바닥에 튈 때 2프레임 흰 글린트
  //    P5-G 는 저해상도 층(ctx)에서 몸 뒤에 그렸다 → 탄피만 HD 오버레이로 옮겨 또렷하게(hd)
  var R41I_CASE = { w: 16.2, h: 6.5, ink: "#111", core: "#fffbeb", body: "#f59e0b", cap: "#b45309", glintF: 2, hd: true };
  var r41iCases = (g, S) => {
    const K = R41G_KW;
    let nLive = 0;
    for (let i = 0; i < K.caseN; i++) {
      const c = R41G_CASE[i];
      if (!c.on) continue;
      nLive++;
      S.save();
      S.globalAlpha = Math.max(0, Math.min(1, (K.caseLife - c.t) / 12));
      S.translate(c.x, c.z - c.y);
      S.rotate(c.r);
      r41iCase(S, c);
      S.restore();
      R41G_STAT.caseDraw++;
    }
    R41G_STAT.caseMax = Math.max(R41G_STAT.caseMax, nLive);
  };
  var r41iCase = (S, c) => {
    const K = R41I_CASE, w = K.w, h = K.h;
    S.fillStyle = K.ink; S.fillRect(-w / 2 - 1.6, -h / 2 - 1.6, w + 3.2, h + 3.2);
    S.fillStyle = K.body; S.fillRect(-w / 2, -h / 2, w, h);
    S.fillStyle = K.core; S.fillRect(-w / 2 + 1.2, -h / 2 + 0.9, w - 4.6, h * 0.38);
    S.fillStyle = K.cap; S.fillRect(w / 2 - 2.4, -h / 2, 2.4, h);
    R41I_STAT.caseDraw++;
    if (c.gl != null && c.t - c.gl >= 0 && c.t - c.gl < K.glintF) { // 땅에 튄 순간 2프레임: 흰 별빛
      S.globalCompositeOperation = "lighter";
      S.globalAlpha = 1;
      S.drawImage(getGlowSprite("#ffffff"), -18, -18, 36, 36);
      S.strokeStyle = "#ffffff"; S.lineWidth = 2; S.lineCap = "round";
      S.beginPath(); S.moveTo(-15, 0); S.lineTo(15, 0); S.moveTo(0, -12); S.lineTo(0, 12); S.stroke();
      R41I_STAT.glint++;
    }
  };

  // ── 그리기(월드 층 · HD 오버레이) ──
  var r41iE = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  // 무기 한 자루(몸 원화의 픽셀 좌표계 안에서) — 근접: fr[3] = 칼 뒤집기 · 총: 각도가 뒤로 넘어가면 뒤집기(drawR41Rig 와 같은 규칙)
  var r41iWpn = (S, W, img, fr) => {
    S.save();
    S.translate(fr[0], fr[1]);
    const a = fr[2] * Math.PI / 180;
    S.rotate(a);
    if (W.gun ? Math.cos(a) < 0 : fr[3]) S.scale(1, -1);
    if (W.gun) { const G = r41Rig().gun[W.gun], sc = G.scale || 1, gp = G.grip || [70, 60]; S.drawImage(img, -gp[0] * sc, -gp[1] * sc, img.width * sc, img.height * sc); }
    else S.drawImage(img, -W.gx, -W.gy, W.w, W.h);
    S.restore();
  };
  var r41iRigFr = (W) => {
    if (W.fix) return W.fix;
    if (W.gun) { const R = r41Rig(), G = R && R.gun && R.gun[W.gun]; return G && G.frames ? G.frames[W.pose] || null : null; }
    const F = W.rig();
    return F ? F[W.pose] || null : null;
  };
  // 영웅 한 명: (x, z) = 발 · f = 바라보는 쪽 · a = 불투명 · k = 배율 · flash = 나타날 때 흰빛
  var r41iFig = (S, H, F, x, z, f, a, k, flash) => {
    const im = r41Img(F.pose);
    if (!im || !(a > 0.01)) return false;
    const W = F.w ? R41I_W[F.w] : null, wim = W ? r41Img(W.img) : null, fr = W ? r41iRigFr(W) : null;
    const back = W && W.gun && fr && fr[3];
    const ax = F.ax || 256;
    S.save();
    S.globalAlpha = a;
    S.translate(x, z);
    S.scale(f * k, k);
    S.translate(-ax, -470);
    S.imageSmoothingEnabled = true;
    if (wim && fr && back) r41iWpn(S, W, wim, fr);
    S.drawImage(im, 0, 0);
    if (wim && fr && !back) r41iWpn(S, W, wim, fr);
    if (flash > 0.02) { S.globalCompositeOperation = "lighter"; S.globalAlpha = a * flash; S.drawImage(im, 0, 0); if (wim && fr) r41iWpn(S, W, wim, fr); }
    S.restore();
    R41I_STAT.hero[H.key] = (R41I_STAT.hero[H.key] || 0) + 1;
    if (W && wim && fr) R41I_STAT.wpn[F.w] = (R41I_STAT.wpn[F.w] || 0) + 1;
    return true;
  };
  // 황금 포탈(서 있는 문) — s = 열린 정도
  var r41iPortal = (S, x, z, s, t, col) => {
    if (!(s > 0.01)) return;
    const rx = 44 * s, ry = 96 * s, cy = z - 96;
    S.save();
    S.globalCompositeOperation = "lighter";
    S.globalAlpha = 0.55 * s;
    S.drawImage(getGlowSprite("#fbbf24"), x - 120 * s, z - 26 * s, 240 * s, 52 * s);
    S.globalAlpha = 0.5 * s;
    S.drawImage(getGlowSprite(col || "#fde68a"), x - rx * 1.9, cy - ry * 1.4, rx * 3.8, ry * 2.8);
    S.restore();
    S.save();
    S.translate(x, cy);
    S.globalAlpha = Math.min(1, s * 1.2);
    S.fillStyle = "rgba(20,12,4,0.72)";
    S.beginPath(); S.ellipse(0, 0, rx * 0.86, ry * 0.9, 0, 0, TAU); S.fill();
    S.lineCap = "round";
    S.strokeStyle = "#1c1208"; S.lineWidth = 10 * s; // 먹 테
    S.beginPath(); S.ellipse(0, 0, rx, ry, 0, 0, TAU); S.stroke();
    S.strokeStyle = "#fbbf24"; S.lineWidth = 5 * s;
    S.beginPath(); S.ellipse(0, 0, rx, ry, 0, 0, TAU); S.stroke();
    S.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) { // 소용돌이 금빛 붓결
      S.strokeStyle = i === 1 ? "rgba(255,251,235,0.8)" : "rgba(251,191,36,0.7)";
      S.lineWidth = (3.4 - i) * s;
      const r0 = t * 0.12 + i * 2.1;
      S.beginPath(); S.ellipse(0, 0, rx * (0.72 - i * 0.18), ry * (0.78 - i * 0.2), 0, r0, r0 + 3.6); S.stroke();
    }
    S.restore();
    R41I_STAT.portal++;
  };
  // 황금 수묵 마법진(단비 뒤)
  var r41iCircle = (S, x, y, R, t, a) => {
    if (!(a > 0.01) || !(R > 1)) return;
    S.save();
    S.translate(x, y);
    S.globalAlpha = a;
    S.globalCompositeOperation = "lighter";
    S.drawImage(getGlowSprite("#fbbf24"), -R * 1.5, -R * 1.5, R * 3, R * 3);
    S.globalCompositeOperation = "source-over";
    S.lineCap = "round";
    S.strokeStyle = "rgba(28,18,8,0.75)"; S.lineWidth = 7; // 먹 바탕
    S.beginPath(); S.arc(0, 0, R, 0, TAU); S.stroke();
    S.globalCompositeOperation = "lighter";
    S.strokeStyle = "#fbbf24"; S.lineWidth = 3.2;
    S.beginPath(); S.arc(0, 0, R, 0, TAU); S.stroke();
    S.strokeStyle = "rgba(253,230,138,0.85)"; S.lineWidth = 1.6;
    S.beginPath(); S.arc(0, 0, R * 0.78, 0, TAU); S.stroke();
    S.save(); S.rotate(t * 0.035); // 바깥 눈금(붓 점) 24개
    for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; S.lineWidth = i % 3 ? 2 : 4; S.beginPath(); S.moveTo(Math.cos(q) * R * 0.84, Math.sin(q) * R * 0.84); S.lineTo(Math.cos(q) * R * 0.95, Math.sin(q) * R * 0.95); S.stroke(); }
    S.restore();
    S.save(); S.rotate(-t * 0.05); // 안쪽 팔방 별(두 사각형)
    S.strokeStyle = "rgba(251,191,36,0.9)"; S.lineWidth = 2.2;
    for (let j = 0; j < 2; j++) { S.beginPath(); for (let i = 0; i <= 4; i++) { const q = i / 4 * TAU + j * Math.PI / 4; const px = Math.cos(q) * R * 0.74, py = Math.sin(q) * R * 0.74; if (i) S.lineTo(px, py); else S.moveTo(px, py); } S.stroke(); }
    S.beginPath(); S.arc(0, 0, R * 0.3, 0, TAU); S.stroke();
    S.restore();
    S.restore();
    R41I_STAT.circle++;
  };
  // 흑적 결계(보스 둘레 검붉은 육각 돔) · 깨질 때 조각
  var r41iDome = (S, b, t, sh, cr) => {
    const cx = b.x, cy = b.z - 120, rx = 150, ry = 175;
    if (sh == null) {
      const pu = 0.5 + 0.5 * Math.sin(t * 0.12);
      S.save();
      S.globalAlpha = 0.22 + 0.08 * pu;
      S.fillStyle = "#450a0a";
      S.beginPath(); S.ellipse(cx, cy, rx, ry, 0, 0, TAU); S.fill();
      S.globalAlpha = 0.85;
      S.lineWidth = 7; S.strokeStyle = "#0c0507";
      S.beginPath(); S.ellipse(cx, cy, rx, ry, 0, 0, TAU); S.stroke();
      S.lineWidth = 3; S.strokeStyle = "rgba(225,29,72," + (0.6 + 0.3 * pu).toFixed(2) + ")";
      S.beginPath(); S.ellipse(cx, cy, rx, ry, 0, 0, TAU); S.stroke();
      S.globalAlpha = 0.4 + 0.2 * pu; S.lineWidth = 1.4; S.strokeStyle = "#fb7185"; // 육각 결
      for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + t * 0.01; S.beginPath(); S.moveTo(cx + Math.cos(q) * rx * 0.25, cy + Math.sin(q) * ry * 0.25); S.lineTo(cx + Math.cos(q) * rx, cy + Math.sin(q) * ry); S.stroke(); }
      S.beginPath(); for (let i = 0; i <= 6; i++) { const q = i / 6 * TAU + t * 0.01; const px = cx + Math.cos(q) * rx * 0.62, py = cy + Math.sin(q) * ry * 0.62; if (i) S.lineTo(px, py); else S.moveTo(px, py); } S.stroke();
      if (cr > 0) { // 영웅의 일격마다 금이 간다
        S.globalAlpha = 0.9; S.lineWidth = 2.2; S.strokeStyle = "#fff1f2"; S.lineJoin = "round";
        for (let i = 0; i < cr; i++) { const q = i * 2.399 + 0.5; let px = cx + Math.cos(q) * rx * 0.18, py = cy + Math.sin(q) * ry * 0.18; S.beginPath(); S.moveTo(px, py); for (let j = 1; j <= 4; j++) { const r = 0.18 + j * 0.2, w = (c40Rnd(i, j) - 0.5) * 0.5; px = cx + Math.cos(q + w) * rx * r; py = cy + Math.sin(q + w) * ry * r; S.lineTo(px, py); } S.stroke(); }
      }
      S.restore();
      R41I_STAT.dome++;
      return;
    }
    if (sh > 46) return; // 깨진 조각이 사방으로(고정 18개 · 할당 없음)
    const u = sh / 46;
    S.save();
    for (let i = 0; i < 18; i++) {
      const q = i / 18 * TAU + c40Rnd(i, 7) * 0.3, sp = 5 + c40Rnd(i, 3) * 6;
      const px = cx + Math.cos(q) * (rx * 0.9 + sh * sp), py = cy + Math.sin(q) * (ry * 0.9 + sh * sp * 0.7) + sh * sh * 0.08;
      S.save(); S.translate(px, py); S.rotate(q + sh * 0.2);
      S.globalAlpha = 1 - u;
      S.fillStyle = i % 2 ? "#be123c" : "#1c0a0e"; S.strokeStyle = "#fecdd3"; S.lineWidth = 1.2;
      S.beginPath(); S.moveTo(-10, -6); S.lineTo(12, -2); S.lineTo(2, 9); S.closePath(); S.fill(); S.stroke();
      S.restore();
    }
    S.globalCompositeOperation = "lighter";
    S.globalAlpha = Math.max(0, 1 - u * 1.6);
    S.lineWidth = 10 * (1 - u); S.strokeStyle = "#fff7ed";
    S.beginPath(); S.ellipse(cx, cy, rx * (1 + u * 1.4), ry * (1 + u * 1.2), 0, 0, TAU); S.stroke();
    S.restore();
    R41I_STAT.shards++;
  };
  // 전용 FX 한 장(일격 순간 크게)
  var r41iFx = (S, H, b, dir, v) => {
    const im = r41Img(H.fx);
    if (!im || !(v.a > 0.01)) return;
    const w = H.fw * v.s, h = w * im.height / im.width;
    S.save();
    S.globalAlpha = v.a;
    S.imageSmoothingEnabled = true;
    let x = b.x, y = b.z - 120;
    if (H.mode === "ground") y = b.z + 14 - (H.by || im.height) / im.height * h + h / 2;
    else if (H.mode === "drop") y = b.z - 150 - (1 - v.p) * 220;
    S.translate(x, y);
    S.scale(dir, 1);
    S.drawImage(im, -w / 2, -h / 2, w, h);
    S.restore();
    R41I_STAT.fx[H.key] = (R41I_STAT.fx[H.key] || 0) + 1;
  };
  var r41iLabel = (S, txt, sub, x, y, col, a) => {
    if (!(a > 0.02)) return;
    S.save();
    S.globalAlpha = Math.min(1, a);
    S.textAlign = "center"; S.textBaseline = "middle";
    S.font = "900 21px 'Nanum Myeongjo','Noto Serif KR','Batang',serif";
    S.lineWidth = 5; S.strokeStyle = "#0b0704"; S.strokeText(txt, x, y);
    S.fillStyle = col; S.fillText(txt, x, y);
    if (sub) { S.font = "700 11px 'Noto Serif KR','Batang',serif"; S.lineWidth = 3.5; S.strokeText(sub, x, y + 18); S.fillStyle = "#fef3c7"; S.fillText(sub, x, y + 18); }
    S.restore();
  };
  var r41iDraw = (g, S, HA) => {
    const b = g.boss, I = b && b._r41i, p = g.player;
    if (!I || b.dying) return;
    const now = g.tick;
    if (I.st === "barrier" || I.st === "summon") r41iDome(S, b, now, null, I.k);
    if (I.sh != null) r41iDome(S, b, now, now - I.sh);
    if (I.st === "groggy") { // 대그로기: 머리 위 금빛 별 · 남은 시간 고리
      const u = (now - I.sh) / R41I.grog.ticks, hy = b.z - 262;
      S.save();
      S.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) { const q = now * 0.09 + i / 5 * TAU; S.globalAlpha = 0.85; S.drawImage(getGlowSprite("#fde047"), b.x + Math.cos(q) * 56 - 11, hy + Math.sin(q) * 14 - 11, 22, 22); }
      S.globalCompositeOperation = "source-over";
      S.lineWidth = 5; S.strokeStyle = "rgba(12,6,2,0.8)"; S.beginPath(); S.arc(b.x, hy - 34, 15, 0, TAU); S.stroke();
      S.lineWidth = 3.4; S.strokeStyle = "#fbbf24"; S.beginPath(); S.arc(b.x, hy - 34, 15, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, 1 - u)); S.stroke();
      S.restore();
      r41iLabel(S, "대그로기!", "받는 피해 ×1.5", b.x + 96, hy - 30, "#fde047", 1);
    }
    if (I.t0 == null) return;
    const vt = now - I.t0;
    if (vt > R41I_END + R41I.fade) return;
    // 단비: 짝꿍 자리에서 김원봉 뒤 공중으로 솟는다 → 마법진 · 말풍선 → 영웅이 다 지나가면 내려와 사라진다
    const kd = (HA && HA.k ? HA.k : 0.3) * 0.74;
    const up = r41iE(vt / 34), out = vt > R41I_END ? (vt - R41I_END) / R41I.fade : 0;
    const dx = I.cp0.x + (I.dan.x - I.cp0.x) * up, dz = I.cp0.z + (I.dan.z - I.cp0.z) * up, hv = 64 + (I.dan.h - 64) * up + Math.sin(now * 0.09) * 6 - out * 40;
    const da = 1 - out;
    r41iCircle(S, dx, dz - hv - 62, 96 * r41iE((vt - 10) / 26), now, da * (0.9 + 0.1 * Math.sin(now * 0.2)));
    const fim = r41Img(R41I_DANBI);
    if (fim && da > 0.01) {
      S.save(); S.globalAlpha = da; S.translate(dx, dz - hv); S.scale(I.dan.f * kd * 2.2, kd * 2.2); S.drawImage(fim, -127, -240); S.restore();
      R41I_STAT.danbi++;
    }
    if (vt > 8 && vt < 190 && da > 0.5) { const bx = dx + I.dan.f * 150; drawModernSpeechBubble(S, bx, dz - hv - 150, R41I.line[0], "#4a1d42", "#fbbf24"); drawModernSpeechBubble(S, bx, dz - hv - 118, R41I.line[1], "#4a1d42", "#fbbf24"); R41I_STAT.bubble++; }
    // 포탈 · 영웅 · 전용 FX
    const hk = (HA && HA.k ? HA.k : 0.3) * R41I.hk;
    for (let i = 0; i < R41I_HEROES.length; i++) {
      const H = R41I_HEROES[i], e = R41I_EM[i], u = vt - e;
      if (u < -R41I.open - 30 || u > R41I.life + 14) continue;
      const pos = I.slots[i];
      const ps = u < 0 ? r41iE((u + R41I.open) / R41I.open) : u > R41I.life - 10 ? 1 - r41iE((u - R41I.life + 10) / 24) : 1;
      for (let j = 0; j < pos.length; j++) r41iPortal(S, pos[j].x, pos[j].z, ps, now + i * 9, H.col);
      if (u < 0 || u > R41I.life) continue;
      const a = u < 8 ? u / 8 : u > R41I.life - 14 ? (R41I.life - u) / 14 : 1;
      const fl = u < 12 ? 1 - u / 12 : u >= R41I.strikeAt && u < R41I.strikeAt + 6 ? 0.45 * (1 - (u - R41I.strikeAt) / 6) : 0;
      const lunge = u < R41I.strikeAt ? r41iE(u / R41I.strikeAt) * 22 : 22;
      for (let j = 0; j < pos.length; j++) {
        const P = pos[j], f = b.x >= P.x ? 1 : -1, F = H.figs[j] || H.figs[0];
        S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = 0.5 * a; S.drawImage(getGlowSprite(H.col), P.x + f * lunge - 70, P.z - 190, 140, 200); S.restore();
        r41iFig(S, H, F, P.x + f * lunge, P.z - (u < 10 ? (10 - u) * 3 : 0), f, a, hk, fl);
      }
      const P0 = pos[0], dir = b.x >= P0.x ? 1 : -1, su = u - R41I.strikeAt;
      if (su > -8 && su < 40) {
        const fa = su < 0 ? (su + 8) / 8 : su > 24 ? 1 - (su - 24) / 16 : 1;
        r41iFx(S, H, b, dir, { a: fa, s: su < 0 ? 0.86 + 0.14 * (su + 8) / 8 : 1 + Math.min(0.08, su * 0.006), p: Math.min(1, (su + 8) / 10) });
      }
      const lx = pos.length > 1 ? (pos[0].x + pos[1].x) / 2 : P0.x;
      r41iLabel(S, H.name, H.era, lx, P0.z - 228 * (hk / 0.3) * 0.82, H.col, a);
    }
  };
  // 화면 층(HUD): 소환 진행 띠 · 막타 팝업
  var r41iHud = (g, c) => {
    const b = g.boss, I = b && b._r41i;
    if (!I || I.t0 == null) return;
    const vt = g.tick - I.t0;
    c.save();
    c.textAlign = "center"; c.textBaseline = "middle";
    if (vt < R41I_END) {
      const n = Math.max(0, Math.min(10, I.k));
      const a = Math.min(1, vt / 20, (R41I_END - vt) / 20);
      c.globalAlpha = a;
      c.fillStyle = "rgba(12,8,4,0.78)"; c.fillRect(VIEW_W / 2 - 190, 64, 380, 34);
      c.strokeStyle = "#fbbf24"; c.lineWidth = 1.5; c.strokeRect(VIEW_W / 2 - 190, 64, 380, 34);
      c.font = "900 16px 'Nanum Myeongjo','Noto Serif KR','Batang',serif";
      c.fillStyle = "#fde68a";
      c.fillText("신시 어셈블 — 시공의 문 " + n + " / 10", VIEW_W / 2, 81);
      R41I_STAT.hud++;
    }
    if (I.sh != null) {
      const u = (g.tick - I.sh) / 150;
      if (u < 1) {
        const s = u < 0.12 ? 1.3 - 0.3 * (u / 0.12) : 1;
        c.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
        c.translate(VIEW_W / 2, VIEW_H * 0.36); c.scale(s, s);
        c.fillStyle = "rgba(10,6,2,0.82)"; c.fillRect(-300, -36, 600, 72);
        c.strokeStyle = "#fbbf24"; c.lineWidth = 2.5; c.strokeRect(-300, -36, 600, 72);
        c.font = "900 30px 'Nanum Myeongjo','Noto Serif KR','Batang',serif";
        c.lineWidth = 6; c.strokeStyle = "#1c0a02"; c.strokeText(R41I.pop, 0, 0);
        c.fillStyle = "#fde047"; c.fillText(R41I.pop, 0, 0);
        R41I_STAT.popup++;
      }
    }
    c.restore();
  };
