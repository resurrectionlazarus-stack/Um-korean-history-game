
  // ═══════════ [R41 P5] P5-G 연출 2건(모듈 범위) — 김원봉 이동 잔상 · 기류 · 탄피 / 최종 엔딩 · 감사 전면 재연출 ═══════════
  var R41G_STAT = { ghost: { run: 0, air: 0, dash: 0, cross: 0 }, trail: 0, trailPts: 0, caseSpawn: 0, caseDraw: 0, caseMax: 0, xf: 0, kb: 0, mont: 0, face: 0, ember: 0, scroll: 0, taeguk: 0 };

  // ── ① 김원봉(내부 10) — 달리기 · 점프 · 회피(대시) · 교차 연사 동안 어두운 코트 먹 잔상(p.ghosts 의 shadow 잔상 = 그 순간 동작 프레임의 어두운 실루엣)
  //    + 은빛(어깨 높이) · 혈홍(코트 자락 높이) 기류 띠 2줄(고정 링 버퍼 16점) + 사격마다 황금 탄피(고정 풀 24개 · 한 번 튀고 사라짐)
  var R41G_KW = {
    on: false, n: 16, life: 16,
    every: { run: 3, air: 2, dash: 2, cross: 3 }, alpha: { run: 0.42, air: 0.5, dash: 0.62, cross: 0.5 },
    silverY: 92, crimsonY: 38, silverW: 5, crimsonW: 7,
    caseN: 24, caseLife: 46, grav: 0.42
  };
  var R41G_PTS = []; // 기류 띠 링 버퍼(고정 16점 · 매 틱 덮어쓴다)
  for (let i = 0; i < R41G_KW.n; i++) R41G_PTS.push({ x: 0, z: 0, y: 0, ox: 0, t: -999 });
  var R41G_PI = { v: 0 };
  var R41G_CASE = []; // 탄피 풀
  for (let i = 0; i < R41G_KW.caseN; i++) R41G_CASE.push({ on: false, x: 0, z: 0, y: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0, t: 0, b: 0 });
  var R41G_CI = { v: 0 };
  var r41gTrailDraw = (S, g, p) => {
    const K = R41G_KW, now = g.tick;
    let drawn = 0;
    S.save();
    S.globalCompositeOperation = "lighter";
    S.lineCap = "round";
    for (let band = 0; band < 2; band++) {
      const hy = band ? K.crimsonY : K.silverY, w0 = band ? K.crimsonW : K.silverW;
      let prev = null;
      for (let k = K.n - 1; k >= 0; k--) { // 오래된 점 → 새 점
        const q = R41G_PTS[(R41G_PI.v + K.n - 1 - k) % K.n], age = now - q.t;
        if (age > K.life || age < 0) { prev = null; continue; }
        const a = 1 - age / K.life, x = q.x + q.ox * (band ? -0.6 : 1), y = q.z - q.y - hy;
        if (prev) {
          S.strokeStyle = band ? "rgba(190,18,60," + (a * 0.62).toFixed(3) + ")" : "rgba(226,232,240," + (a * 0.68).toFixed(3) + ")";
          S.lineWidth = Math.max(0.6, w0 * a);
          S.beginPath(); S.moveTo(prev.x, prev.y); S.lineTo(x, y); S.stroke();
          drawn++;
        }
        prev = { x, y };
      }
    }
    // 황금 탄피: 뒤로 튀어 오르고 땅에 한 번 튄 뒤 옅어진다
    let live = 0;
    for (let i = 0; i < K.caseN; i++) {
      const c = R41G_CASE[i];
      if (!c.on) continue;
      live++;
      const a = Math.min(1, (K.caseLife - c.t) / 12);
      S.save();
      S.globalAlpha = Math.max(0, a);
      S.translate(c.x, c.z - c.y);
      S.rotate(c.r);
      S.fillStyle = "#f59e0b"; S.fillRect(-4.5, -1.8, 9, 3.6);
      S.fillStyle = "#fff7d6"; S.fillRect(-4.5, -1.8, 9, 1.2);
      S.restore();
      R41G_STAT.caseDraw++;
    }
    S.restore();
    if (drawn) R41G_STAT.trail++;
    R41G_STAT.caseMax = Math.max(R41G_STAT.caseMax, live);
  };

  // ── ② 최종 엔딩(광복 1945) · 감사 — 정지 슬라이드 · 0.3초 초상 번쩍임 · 고속 호명 스크롤을 걷어 내고
  //    모든 원화에 Ken Burns(천천히 당기거나 물리며 흐르기) · 샷 사이 0.9초 크로스페이드(검은 화면 없음 · 컷씬의 처음과 끝만 먹빛 페이드)
  //    영웅 몽타주 = 2 ~ 3명씩 수묵 액자 · 필름 띠 구도 + 이름(명조) · 시대 라벨 — 화면 1 ~ 11 의 12명(화면 8 = 양헌수 · 어재연)
  //    감사 = 먹빛 어둠 · 명조 · 금빛 불티 · 13초 호명 스크롤(전보다 절반 이하 속도) · 어둠에서 서서히 밝아지는 태극기 원화 — 김구 언급 없음 · 첫 3초 건너뛰기 잠금은 P5-E 그대로
  var R41G_SERIF = "'Nanum Myeongjo','Noto Serif KR','Batang','AppleMyungjo','Gungsuh',serif";
  var R41G_HEROES = [
    ["st01", "석장리 대사냥꾼", "구석기 · 석장리"], ["st02", "해모수", "고조선 시대"], ["st03", "김유신", "삼국 통일"],
    ["st04", "대조영", "698 · 발해 건국"], ["st05", "왕건", "918 · 고려 건국"], ["st06", "척준경", "고려 · 대외 항쟁"],
    ["st07", "권율", "1592 · 임진왜란"], ["st08_yangheonsu", "양헌수", "1866 · 병인양요"], ["st08_eojaeyeon", "어재연", "1871 · 신미양요"],
    ["st09", "전봉준", "1894 · 동학 농민 운동"], ["st10", "홍범도", "1920 · 봉오동 전투"], ["st11", "김원봉", "1919 · 의열단"]
  ].map((h) => ({ path: "assets/ui/portrait_" + h[0] + ".webp", key: h[0], name: h[1], era: h[2] }));
  R41_FIN_FACES.push("assets/ui/portrait_st08_eojaeyeon.webp"); // 마지막 스테이지에 들어설 때 미리 받는 초상에 어재연을 더한다
  var R41G_END = { xf: 0.9, inS: 1.1, outS: 1.6, sprocket: 18, emberN: 46, scrollS: 13, lh: 54 };
  var r41gE = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  var r41gText = (S, txt, x, y, px, col, a, wt, sp) => {
    if (!(a > 0.01) || !txt) return;
    S.save();
    S.globalAlpha = Math.min(1, a);
    S.font = (wt || 700) + " " + px + "px " + R41G_SERIF;
    if ("letterSpacing" in S) S.letterSpacing = (sp || 0) + "px";
    S.textAlign = "center"; S.textBaseline = "middle";
    S.shadowColor = "rgba(0,0,0,0.85)"; S.shadowBlur = 14;
    S.fillStyle = col; S.fillText(txt, x, y);
    S.restore();
  };
  // Ken Burns: kb = [배율 시작, 끝, 가로 이동 시작, 끝, 세로 이동 시작, 끝](이동 = 남는 폭의 −1 ~ 1) · 크로스페이드 동안에도 조금 더 흐른다
  var r41gKB = (S, img, t, d, kb, alpha) => {
    const v = Math.min(1.15, t / (d / 1000)), e = v * 0.8 + 0.2 * r41gE(v);
    const z = kb[0] + (kb[1] - kb[0]) * e, px = kb[2] + (kb[3] - kb[2]) * e, py = kb[4] + (kb[5] - kb[4]) * e;
    const k = Math.max(C40_W / img.width, C40_H / img.height) * z, w = img.width * k, h = img.height * k;
    S.save();
    if (alpha != null) S.globalAlpha = Math.max(0, Math.min(1, alpha));
    S.drawImage(img, (C40_W - w) / 2 + px * (w - C40_W) / 2, (C40_H - h) / 2 + py * (h - C40_H) / 2, w, h);
    S.restore();
    R41G_STAT.kb++;
  };
  var r41gInk = (S, t) => { // 먹빛 어둠(종이결 · 번진 먹 · 가장자리 어둠)
    S.fillStyle = "#050507"; S.fillRect(0, 0, C40_W, C40_H);
    for (let i = 0; i < 6; i++) c40Disc(S, 110 + i * 150 + Math.sin(t * 0.07 + i) * 12, 300 + Math.sin(i * 2.3) * 120, 190, i % 2 ? "#14110d" : "#0d0f14", 0.32);
    const G = S.createRadialGradient(C40_W / 2, C40_H / 2, 120, C40_W / 2, C40_H / 2, 620);
    G.addColorStop(0, "rgba(0,0,0,0)"); G.addColorStop(1, "rgba(0,0,0,0.78)");
    S.fillStyle = G; S.fillRect(0, 0, C40_W, C40_H);
  };
  var R41G_GLOW = { cv: null };
  var r41gEmbers = (S, t, k) => { // 금빛 불티 — 고정 개수 · 상태 없이 시간으로 자리를 계산(할당 없음)
    let G = R41G_GLOW.cv;
    if (!G) {
      G = R41G_GLOW.cv = document.createElement("canvas"); G.width = G.height = 24;
      const c = G.getContext("2d"), R = c.createRadialGradient(12, 12, 0, 12, 12, 12);
      R.addColorStop(0, "rgba(255,236,170,1)"); R.addColorStop(0.35, "rgba(251,191,36,0.55)"); R.addColorStop(1, "rgba(251,146,60,0)");
      c.fillStyle = R; c.fillRect(0, 0, 24, 24);
    }
    const N = Math.round(R41G_END.emberN * (k == null ? 1 : k));
    S.save(); S.globalCompositeOperation = "lighter";
    for (let i = 0; i < N; i++) {
      const h1 = (Math.sin(i * 127.1) * 43758.5) % 1, h2 = (Math.sin(i * 311.7) * 24634.6) % 1, f1 = Math.abs(h1), f2 = Math.abs(h2);
      const sp = 14 + f2 * 26, y = C40_H + 20 - ((t * sp + f1 * 700) % (C40_H + 60)), x = f1 * C40_W + Math.sin(t * (0.3 + f2 * 0.5) + i) * (18 + f2 * 26);
      const a = (0.35 + 0.65 * Math.abs(Math.sin(t * (1.1 + f1) + i * 1.7))) * Math.min(1, (C40_H + 20 - y) / 140) * Math.min(1, y / 90);
      if (a <= 0.02) continue;
      const s = 5 + f2 * 9;
      S.globalAlpha = a * 0.85; S.drawImage(G, x - s / 2, y - s / 2, s, s);
    }
    S.restore();
    R41G_STAT.ember++;
  };
  var r41gFilm = (S, t) => { // 필름 띠(위 · 아래) — 구멍이 천천히 흐른다
    S.save();
    S.fillStyle = "rgba(4,4,6,0.92)"; S.fillRect(0, 0, C40_W, 40); S.fillRect(0, C40_H - 40, C40_W, 40);
    S.fillStyle = "rgba(214,199,161,0.16)";
    const off = (t * R41G_END.sprocket) % 36;
    for (let x = -36 + off; x < C40_W + 36; x += 36) { S.fillRect(x, 13, 18, 12); S.fillRect(x, C40_H - 25, 18, 12); }
    S.fillStyle = "rgba(214,199,161,0.35)"; S.fillRect(0, 40, C40_W, 1); S.fillRect(0, C40_H - 41, C40_W, 1);
    S.restore();
  };
  // 수묵 액자 한 칸: 초상(액자 안에서 천천히 당김) · 금 실선 · 먹 테 · 낙관(이름 첫 글자) · 이름 · 시대
  var r41gFrame1 = (S, A, h, cx, cy, sz, a, t) => {
    if (!(a > 0.01)) return false;
    const im = A(h.path), y = cy - (1 - a) * 16;
    S.save();
    S.globalAlpha = a;
    S.fillStyle = "rgba(0,0,0,0.55)"; S.fillRect(cx - sz / 2 - 16 + 6, y - sz / 2 - 16 + 8, sz + 32, sz + 32); // 그림자
    S.fillStyle = "#16130f"; S.fillRect(cx - sz / 2 - 16, y - sz / 2 - 16, sz + 32, sz + 32); // 먹 테
    S.fillStyle = "#e8dfc8"; S.fillRect(cx - sz / 2 - 6, y - sz / 2 - 6, sz + 12, sz + 12); // 한지 바탕
    let ok = false;
    if (im) {
      S.save(); S.beginPath(); S.rect(cx - sz / 2, y - sz / 2, sz, sz); S.clip();
      const z = 1.02 + 0.07 * Math.min(1, t / 6), w = sz * z;
      S.drawImage(im, cx - w / 2, y - w / 2 - 4 * Math.min(1, t / 6), w, w);
      const V = S.createLinearGradient(0, y - sz / 2, 0, y + sz / 2); V.addColorStop(0.6, "rgba(10,8,6,0)"); V.addColorStop(1, "rgba(10,8,6,0.45)");
      S.fillStyle = V; S.fillRect(cx - sz / 2, y - sz / 2, sz, sz);
      S.restore();
      ok = true; R41G_STAT.face++;
    } else { S.fillStyle = "#1c1917"; S.fillRect(cx - sz / 2, y - sz / 2, sz, sz); }
    S.strokeStyle = "rgba(212,180,106,0.9)"; S.lineWidth = 1.4; S.strokeRect(cx - sz / 2 - 2.5, y - sz / 2 - 2.5, sz + 5, sz + 5);
    S.fillStyle = "#9f1239"; S.fillRect(cx + sz / 2 - 12, y + sz / 2 - 30, 22, 22); // 낙관
    S.font = "700 14px " + R41G_SERIF; S.textAlign = "center"; S.textBaseline = "middle"; S.fillStyle = "#fde7e7"; S.fillText(h.name.charAt(0), cx + sz / 2 - 1, y + sz / 2 - 19);
    S.restore();
    r41gText(S, h.name, cx, y + sz / 2 + 44, 27, "#f5efe0", a, 800, 2);
    r41gText(S, h.era, cx, y + sz / 2 + 74, 15, "#d4b46a", a * 0.95, 700, 3);
    return ok;
  };
  var r41gMontage = (S, t, A, L, title) => {
    r41gInk(S, t);
    r41gEmbers(S, t, 0.35);
    r41gFilm(S, t);
    const n = L.length, sz = n > 2 ? 196 : 230, gap = n > 2 ? 290 : 340;
    let ok = false;
    for (let i = 0; i < n; i++) ok = r41gFrame1(S, A, L[i], C40_W / 2 + (i - (n - 1) / 2) * gap, 212, sz, r41gE((t - 0.35 - i * 0.7) / 1.0), t) || ok;
    if (title) r41gText(S, title, C40_W / 2, 74, 15, "#a8946a", r41gE((t - 0.2) / 1.2) * 0.9, 700, 6);
    R41G_STAT.mont++;
    return ok;
  };
  var r41gStrip = (S, t, A) => { // 마무리: 12명이 필름 띠로 천천히 흘러가고 명조 제목
    r41gInk(S, t);
    const bg = A(c41Art("liberation_01"));
    if (bg) r41gKB(S, bg, t, 6000, [1.12, 1.04, 0.1, -0.1, -0.2, 0], 0.22);
    r41gEmbers(S, t, 0.5);
    const sz = 112, step = 136, w = R41G_HEROES.length * step, x0 = C40_W / 2 - w / 2 + 60 - t * 16;
    S.save(); S.fillStyle = "rgba(4,4,6,0.85)"; S.fillRect(0, 172, C40_W, sz + 44);
    S.fillStyle = "rgba(214,199,161,0.18)"; for (let x = (x0 % 30) - 30; x < C40_W; x += 30) { S.fillRect(x, 178, 14, 8); S.fillRect(x, 172 + sz + 30, 14, 8); }
    S.restore();
    let ok = !!bg;
    for (let i = 0; i < R41G_HEROES.length; i++) {
      const h = R41G_HEROES[i], x = x0 + i * step, im = A(h.path), a = r41gE((t - 0.2 - i * 0.12) / 0.8);
      if (!im || x < -sz || x > C40_W + sz) continue;
      S.save(); S.globalAlpha = a; S.drawImage(im, x - sz / 2, 194, sz, sz); S.strokeStyle = "rgba(212,180,106,0.7)"; S.strokeRect(x - sz / 2, 194, sz, sz); S.restore();
      ok = true;
    }
    r41gText(S, "주먹도끼의 그날부터 광복의 새벽까지", C40_W / 2, 98, 34, "#fde68a", r41gE((t - 0.8) / 1.6), 800, 3);
    return ok;
  };
  var r41gArt = (d, art, kb, cap, sfx, tag, sub) => ({
    d, art41: c41Art(art), cap, sfx: sfx || [],
    paint41: (S, t, u, A) => {
      const im = A(c41Art(art));
      if (!im) { c41Ink(S, t, tag, sub); return false; }
      r41gKB(S, im, t, d, kb);
      const V = S.createLinearGradient(0, C40_H * 0.55, 0, C40_H); V.addColorStop(0, "rgba(0,0,0,0)"); V.addColorStop(1, "rgba(0,0,0,0.55)");
      S.fillStyle = V; S.fillRect(0, C40_H * 0.55, C40_W, C40_H * 0.45);
      if (tag) { r41gText(S, tag, C40_W / 2, 86, 44, "#fde68a", r41gE((t - 0.6) / 1.4), 800, 4); if (sub) r41gText(S, sub, C40_W / 2, 134, 22, "#e7e5e4", r41gE((t - 1.2) / 1.4) * 0.95, 700, 6); }
      return true;
    }
  });
  var r41gMont = (d, idx, cap, title) => ({ d, cap, sfx: [], mont41: idx.length, paint41: (S, t, u, A) => r41gMontage(S, t, A, idx.map((i) => R41G_HEROES[i]), title) });
  var R41G_TRIB = R41_TRIBUTE_NAMES.concat(["", "그리고 이름 없이 스러져 간", "수많은 의병과 백성들"]);
  var r41gScroll = (S, t) => {
    r41gInk(S, t);
    r41gEmbers(S, t, 0.8);
    const L = R41G_TRIB, lh = R41G_END.lh, span = L.length * lh + C40_H * 0.62, y0 = C40_H + 24 - t * (span / R41G_END.scrollS);
    for (let i = 0; i < L.length; i++) {
      const y = y0 + i * lh;
      if (y < -30 || y > C40_H + 30) continue;
      const edge = Math.max(0, Math.min(1, Math.min(y - 30, C40_H - 30 - y) / 150));
      const last = i >= R41_TRIBUTE_NAMES.length;
      r41gText(S, L[i], C40_W / 2, y, last ? 28 : 31, last ? "#fde68a" : "#ece6d6", edge, last ? 700 : 800, 4);
    }
    R41G_STAT.scroll++;
  };
  var r41gTaeguk = (S, t, A) => {
    S.fillStyle = "#030304"; S.fillRect(0, 0, C40_W, C40_H);
    const im = A(c41Art("tribute_taegeuk")), e = r41gE((t - 0.5) / 5.0);
    if (im) {
      r41gKB(S, im, t, 9000, [1.14, 1.0, 0, 0, -0.25, 0.05], e);
      S.save(); S.globalAlpha = (1 - e) * 0.6; S.fillStyle = "#030304"; S.fillRect(0, 0, C40_W, C40_H); S.restore();
      R41G_STAT.taeguk++;
    }
    const G = S.createRadialGradient(C40_W / 2, C40_H / 2, 160, C40_W / 2, C40_H / 2, 640);
    G.addColorStop(0, "rgba(0,0,0,0)"); G.addColorStop(1, "rgba(0,0,0,0.7)");
    S.fillStyle = G; S.fillRect(0, 0, C40_W, C40_H);
    r41gEmbers(S, t, 1);
    r41gText(S, "결코 잊지 않겠습니다", C40_W / 2, C40_H / 2 - 26, 40, "#fde68a", r41gE((t - 3.2) / 1.8), 800, 6);
    r41gText(S, "진심으로 감사합니다", C40_W / 2, C40_H / 2 + 34, 28, "#f5efe0", r41gE((t - 4.6) / 1.8), 700, 6);
    return !!im;
  };
  // 광복 1945: 원화 2(Ken Burns) → 영웅 몽타주 4(3명씩) → 필름 띠 마무리 = 6.5 + 6.5 + 5.8 × 4 + 6 = 42.2초
  R40_CINE.liberation1945.shots = [
    r41gArt(6500, "liberation_01", [1.04, 1.16, -0.1, 0.18, 0.35, -0.2], "1945년 8월 15일 — 마침내 어둠이 걷히고 광복의 새벽이 열렸다.", [[0.2, "buddhaBell", { v: 0.85 }]], "1945 · 8 · 15", "광복의 새벽"),
    r41gArt(6500, "liberation_02", [1.18, 1.05, -0.45, 0.3, 0.1, -0.05], "빼앗겼던 이름과 말, 그리고 우리의 하늘이 돌아왔다.", [[0.3, "warCry", { v: 0.45, r: 0.85 }]], null, null),
    r41gMont(5800, [0, 1, 2], "돌을 깨뜨려 사냥하던 석장리 사람들, 하늘의 아들 해모수, 삼국을 하나로 이은 김유신.", "수만 년의 시간을 지켜 온 사람들"),
    r41gMont(5800, [3, 4, 5], "발해를 세운 대조영, 고려를 연 왕건, 거란과 여진에 맞선 척준경.", "나라를 세우고 지킨 사람들"),
    r41gMont(5800, [6, 7, 8], "임진왜란의 권율, 정족산성의 양헌수, 광성보에서 끝까지 싸운 어재연.", "외적에 맞선 사람들"),
    r41gMont(5800, [9, 10, 11], "녹두장군 전봉준, 봉오동의 홍범도, 의열단의 김원봉.", "빼앗긴 나라를 되찾으려 한 사람들"),
    { d: 6000, cap: "주먹도끼의 그날부터 광복의 새벽까지 — 이 땅의 시간은 단 한 순간도 멈추지 않았다.", sfx: [], art41: c41Art("liberation_01"), paint41: (S, t, u, A) => r41gStrip(S, t, A) }
  ];
  // 감사: 먹빛 헌사 5초 → 호명 스크롤 13초 → 어둠에서 밝아지는 태극기 9초 = 27초
  R40_CINE.tribute.shots = [
    { d: 5000, cap: "이 땅을 지켜 내신 모든 조상님과 독립투사들께.", sfx: [], paint41: (S, t) => { r41gInk(S, t); r41gEmbers(S, t, 0.55); r41gText(S, "이 땅을 지켜 내신", C40_W / 2, C40_H / 2 - 26, 32, "#ece6d6", r41gE((t - 0.6) / 2.0), 800, 6); r41gText(S, "모든 조상님과 독립투사들께", C40_W / 2, C40_H / 2 + 28, 32, "#fde68a", r41gE((t - 1.6) / 2.0), 800, 6); return false; } },
    { d: 13000, cap: R41_TRIBUTE_NAMES.join(" · ") + " — 그리고 이름 없이 스러져 간 수많은 의병과 백성들.", sfx: [], paint41: (S, t) => { r41gScroll(S, t); return false; } },
    { d: 9000, art41: c41Art("tribute_taegeuk"), cap: "그분들의 피와 눈물 덕분에 오늘 우리가 이토록 눈부시게 발전한 대한민국에서 웃으며 살아가고 있습니다. 결코 잊지 않겠습니다. 진심으로 감사합니다.", sfx: [], out41: 2200, paint41: (S, t, u, A) => r41gTaeguk(S, t, A) }
  ];
  R41_FIN.secs = Math.round([].concat(R40_CINE.liberation1945.shots, R40_CINE.tribute.shots).reduce((s, x) => s + x.d, 0) / 100) / 10; // 69.2
