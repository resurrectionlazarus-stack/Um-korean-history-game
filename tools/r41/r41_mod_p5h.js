  // ═══════════ [R41 P5] P5-H 최종 엔딩 「시공의 보고(1945 → 2026)」(모듈 범위) ═══════════
  //  옛 몽타주(c41Faces · 수묵 액자) · 호명 크레딧(c41Scroll) · 감사 문구를 걷어 내고 원화 8샷(어두운 수묵 그래픽 노블 · 1920x1080 불투명)으로 다시 짠다
  //  (엔딩 4.0 + 4.0 + 4.5 + 6.5 = 19.0초 · 감사 4.5 + 5.0 + 5.5 + 5.5 = 20.5초 · 합 39.5초)
  //  · 모든 샷 = Ken Burns(r41gKB · 1.04배 오버스캔) + 0.8초 크로스페이드(r41gFrame · 엔딩 → 감사 사이도 검은 화면 없이 이어진다)
  //  · 자막 상자(cinema-cap)는 이 두 컷씬에서 숨긴다 — 화면 하단 25% 세이프존(어두운 비네트 위)에 명조 타이포만(띄어쓰기에서만 줄을 나눈다 = keep-all)
  //  · 백범 김구 선생 정식 편입(P5-E / P5-G 의 '김구 언급 0' 규칙 해제): 감사 6샷 남산 뒷모습 · 7샷 수묵 백범 단독 풀프레임 + 「나의 소원」 문구(합성 오버레이 없음)
  //  · 원화 우하단 생성기 표식(✦) 자리: 오버스캔 + 그 자리를 따라가는 먹빛 모서리 비네트(r41hMark)로 화면에 드러나지 않게 덮는다
  //  · 엔딩곡(shinsi_ending) 연속 재생 · 감사 첫 3초 건너뛰기 잠금(P5-E)은 그대로
  var R41H = { xf: 0.8, capY: 0.865, px: 30, lh: 46, col: "#f3ead7", gold: "#fde68a", vig: 0.58, os: 1.04 };
  var R41H_STAT = { type: 0, wipe: 0, wipeMid: 0, year: "", years: {}, taeguk: 0, vig: 0, xin: 0, kb: 0, mark: 0, kimgu: 0 };
  R41G_END.xf = R41H.xf; // paint41 샷 사이 크로스페이드 0.9 → 0.8초
  var R41H_ART = ["end_joseon_guardians", "end_martyrs_gaze", "end_martyr_smile", "end_ruins_1950", "end_seoul_day", "end_korea_port", "end_seoul_night", "end_kimgu_smile"];
  var R41H_WARM = R41H_ART.map((a) => c41Art(a)).concat([c41Art("tribute_taegeuk")]); // r41WarmStage(10) 에서 미리 받는다(9장)
  // ✦ 자리(원화 비율 ux · uy · 짙은 반지름 · 옅어지는 반지름 = 원화 px · 짙은 쪽 알파): v2 8장은 지운 자국(1720 ~ 1790 · 900 ~ 975) · 태극기는 ✦ 그대로(1719 ~ 1785 · 878 ~ 944)
  var R41H_MARK = { def: [0.914, 0.868, 62, 150, 0.9], tribute_taegeuk: [0.9125, 0.8435, 56, 140, 1] };
  var r41hMark = (S, im, x, y, w, art, alpha) => {
    const M = R41H_MARK[art] || R41H_MARK.def, s = w / im.width, cx = x + M[0] * w, cy = y + M[1] * im.height * s, r1 = M[3] * s;
    if (cx - r1 > C40_W || cy - r1 > C40_H) return;
    const a = M[4] * (alpha == null ? 1 : Math.max(0, Math.min(1, alpha)));
    const G = S.createRadialGradient(cx, cy, 0, cx, cy, r1);
    G.addColorStop(0, "rgba(5,5,7," + a.toFixed(3) + ")"); G.addColorStop(M[2] / M[3], "rgba(5,5,7," + a.toFixed(3) + ")"); G.addColorStop(1, "rgba(5,5,7,0)");
    S.save(); S.fillStyle = G; S.fillRect(cx - r1, cy - r1, r1 * 2, r1 * 2); S.restore();
    R41H_STAT.mark++;
  };
  // Ken Burns(r41gKB) 를 1.04배 오버스캔으로 그리고, 같은 틀 계산으로 ✦ 자리를 따라가 덮는다
  var r41hKB = (S, im, t, d, kb, alpha, art) => {
    const o = R41H.os, K = [kb[0] * o, kb[1] * o, kb[2], kb[3], kb[4], kb[5]];
    r41gKB(S, im, t, d, K, alpha);
    const v = Math.min(1.15, t / (d / 1000)), e = v * 0.8 + 0.2 * r41gE(v);
    const z = K[0] + (K[1] - K[0]) * e, px = K[2] + (K[3] - K[2]) * e, py = K[4] + (K[5] - K[4]) * e;
    const k = Math.max(C40_W / im.width, C40_H / im.height) * z, w = im.width * k, h = im.height * k;
    r41hMark(S, im, (C40_W - w) / 2 + px * (w - C40_W) / 2, (C40_H - h) / 2 + py * (h - C40_H) / 2, w, art, alpha);
    R41H_STAT.kb++;
  };
  // 띄어쓰기에서만 줄을 나눈다(낱말 중간에서 끊지 않는다 = CSS word-break: keep-all 과 같은 규칙)
  var r41hLines = (S, txt, px, maxW) => {
    S.save(); S.font = "700 " + px + "px " + R41G_SERIF;
    const out = []; let cur = "";
    for (const w of String(txt).split(" ")) { const nx = cur ? cur + " " + w : w; if (cur && S.measureText(nx).width > maxW) { out.push(cur); cur = w; } else cur = nx; }
    if (cur) out.push(cur);
    S.restore();
    return out;
  };
  // 하단 세이프존 타이포: t0 부터 1.1초 동안 떠오르고(6px 위로) · end 0.75초 전부터 스러진다(크로스페이드 때 앞 샷 글자가 겹쳐 남지 않게)
  var r41hType = (S, txt, t, t0, end, o) => {
    o = o || {};
    const a = r41gE((t - t0) / 1.1) * (end == null ? 1 : 1 - r41gE((t - (end - 0.75)) / 0.65));
    if (!(a > 0.01) || !txt) return;
    const px = o.px || R41H.px, L = r41hLines(S, txt, px, C40_W * 0.84);
    const y0 = (o.y || C40_H * R41H.capY) - (L.length - 1) * R41H.lh / 2 + (1 - a) * 6;
    for (let i = 0; i < L.length; i++) r41gText(S, L[i], C40_W / 2, y0 + i * R41H.lh, px, o.col || R41H.col, a * (o.a == null ? 1 : o.a), o.wt || 700, o.sp == null ? 2 : o.sp);
    R41H_STAT.type++;
  };
  // 어두운 비네트: 아래 42%(타이포 바탕) + 가장자리 어둠
  var r41hVig = (S, k) => {
    k = k == null ? 1 : k;
    const y = C40_H * R41H.vig, V = S.createLinearGradient(0, y, 0, C40_H);
    V.addColorStop(0, "rgba(4,3,2,0)"); V.addColorStop(0.5, "rgba(4,3,2," + (0.42 * k).toFixed(3) + ")"); V.addColorStop(1, "rgba(4,3,2," + (0.8 * k).toFixed(3) + ")");
    S.fillStyle = V; S.fillRect(0, y, C40_W, C40_H - y);
    const G = S.createRadialGradient(C40_W / 2, C40_H * 0.45, C40_H * 0.42, C40_W / 2, C40_H * 0.45, C40_W * 0.68);
    G.addColorStop(0, "rgba(0,0,0,0)"); G.addColorStop(1, "rgba(0,0,0," + (0.5 * k).toFixed(3) + ")");
    S.fillStyle = G; S.fillRect(0, 0, C40_W, C40_H);
    R41H_STAT.vig++;
  };
  // 원화 한 장 샷: Ken Burns + 비네트 + 하단 명조 한 줄(+ extra: 그 위에 얹는 글)
  var r41hShot = (d, art, kb, line, extra) => ({
    d, art41: c41Art(art), cap: line || "", sfx: [],
    paint41: (S, t, u, A) => {
      const im = A(c41Art(art));
      if (im) r41hKB(S, im, t, d, kb, null, art); else c41Ink(S, t, null, null);
      r41hVig(S, 1);
      if (extra) extra(S, t, A);
      if (line) r41hType(S, line, t, 0.6, d / 1000);
      return !!im;
    }
  });

  // ── 4샷: 시공 반전 와이프(6.5초 · 자막 없음) — 흑백 폐허(1950) 위로 왼쪽 → 오른쪽 따뜻한 여명 빛의 붓질이 쓸고 지나가며 2026 한강으로 뒤집힌다
  //    두 원화는 같은 구도(한강 · 철교)라 같은 틀(배율)로 겹친다: 0 ~ 1.2초 정지 · 1.2 ~ 4.8초 와이프 · 4.8 ~ 6.5초 풀프레임 느린 줌아웃
  var R41H_WIPE = { hold: 1.2, end: 4.8, z: 1.07, slant: 0.24, glow: 170, bands: 44, years: [1945, 1953, 1970, 1988, 2002, 2026] };
  var r41hBristle = (i) => { const h = Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1; return (h - 0.5) * 2; }; // 붓털 한 올의 들쭉날쭉(-1 ~ 1 · 고정)
  var r41hEdge = (x, y, t) => { // 붓 끝(위가 조금 앞선 사선 + 큰 붓결 물결)
    const k = y / C40_H;
    return x + (0.5 - k) * C40_H * R41H_WIPE.slant + Math.sin(k * 9.3 + 1.1) * 22 + Math.sin(k * 23.7 + t * 0.9) * 9;
  };
  var r41hWipeClip = (S, ex, t, off) => { // 붓털: 가는 띠마다 길이가 다르다(마른 붓 끝) · 바깥 층일수록 더 앞서고 더 들쭉날쭉
    const N = R41H_WIPE.bands, amp = 10 + off * 0.5;
    S.beginPath(); S.moveTo(-20, -20);
    for (let i = 0; i < N; i++) {
      const y0 = (i / N) * C40_H, y1 = ((i + 1) / N) * C40_H, x = r41hEdge(ex + off, (y0 + y1) / 2, t) + r41hBristle(i + off) * amp;
      S.lineTo(x, y0); S.lineTo(x + 4, (y0 + y1) / 2); S.lineTo(x, y1);
    }
    S.lineTo(-20, C40_H + 20); S.closePath(); S.clip();
  };
  var r41hYear = (S, t) => { // 상단 가운데 명조 연도 카운터(차가운 회백 → 따뜻한 금빛)
    const W = R41H_WIPE, Y = W.years, q = Math.max(0, Math.min(1, (t - W.hold) / (W.end - W.hold)));
    const idx = Math.min(Y.length - 1, Math.floor(q * Y.length)), f = q >= 1 ? 1 : (q * Y.length) % 1;
    const all = r41gE((t - 0.15) / 0.6) * (1 - r41gE((t - 5.4) / 0.9));
    if (!(all > 0.01)) return;
    const col = (i) => { const k = i / (Y.length - 1), c0 = [214, 211, 209], c1 = [253, 230, 138]; return "rgb(" + c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(",") + ")"; };
    const e = idx === 0 || q >= 1 ? 1 : r41gE(f / 0.28);
    if (e < 1 && idx > 0) r41gText(S, String(Y[idx - 1]), C40_W / 2, 70 - e * 16, 54, col(idx - 1), all * (1 - e), 800, 10);
    r41gText(S, String(Y[idx]), C40_W / 2, 70 + (1 - e) * 16, 54, col(idx), all * e, 800, 10);
    R41H_STAT.year = String(Y[idx]); R41H_STAT.years[Y[idx]] = (R41H_STAT.years[Y[idx]] || 0) + 1;
  };
  var r41hWipe = (S, t, A) => {
    const W = R41H_WIPE, ru = A(c41Art("end_ruins_1950")), dy = A(c41Art("end_seoul_day"));
    if (!ru && !dy) { c41Ink(S, t, null, null); r41hYear(S, t); return false; }
    const p = r41gE((t - W.hold) / (W.end - W.hold));
    const z = t < W.end ? W.z : W.z - (W.z - 1) * r41gE((t - W.end) / (6.5 - W.end)), kb = [z, z, 0, 0, 0.04, 0.04];
    if (p < 1 && ru) r41hKB(S, ru, 0, 1000, kb, null, "end_ruins_1950");
    if (p > 0 && dy) {
      if (p >= 1) r41hKB(S, dy, 0, 1000, kb, null, "end_seoul_day");
      else {
        const ex = -W.glow + p * (C40_W + W.glow * 2.2);
        for (const L of [[64, 0.2], [38, 0.36], [16, 0.6], [0, 1]]) { S.save(); r41hWipeClip(S, ex, t, L[0]); r41hKB(S, dy, 0, 1000, kb, L[1], "end_seoul_day"); S.restore(); }
        // 여명 빛: 붓 끝을 따라 기울어진 따뜻한 빛 띠(좌표계를 붓 사선만큼 기울여 가로 그라데이션을 붓 끝과 나란히 — 띠의 가장자리가 생기지 않게)
        const k = Math.sin(Math.PI * Math.min(1, p * 1.04));
        S.save(); S.globalCompositeOperation = "lighter";
        S.transform(1, 0, -W.slant, 1, W.slant * C40_H / 2, 0);
        const G = S.createLinearGradient(ex - W.glow, 0, ex + W.glow * 0.5, 0);
        G.addColorStop(0, "rgba(255,150,70,0)"); G.addColorStop(0.55, "rgba(255,176,96," + (0.2 * k).toFixed(3) + ")"); G.addColorStop(0.84, "rgba(255,226,170," + (0.42 * k).toFixed(3) + ")"); G.addColorStop(1, "rgba(255,190,110,0)");
        S.fillStyle = G; S.fillRect(ex - W.glow, -20, W.glow * 1.5, C40_H + 40);
        S.restore();
        // 금빛 붓결: 붓 끝 바로 뒤에 짧고 가는 빛 올(끝으로 갈수록 가늘어짐)
        S.save(); S.globalCompositeOperation = "lighter"; S.lineCap = "round";
        for (let i = 0; i < 30; i++) {
          const h1 = Math.abs(Math.sin(i * 91.7) * 4375.5) % 1, h2 = Math.abs(Math.sin(i * 13.1) * 997.3) % 1;
          const y = h1 * C40_H, len = 22 + h2 * 58, x1 = r41hEdge(ex, y, t) + r41hBristle(Math.floor(h1 * W.bands)) * 10, x0 = x1 - len;
          const L = S.createLinearGradient(x0, 0, x1, 0);
          L.addColorStop(0, "rgba(255,200,120,0)"); L.addColorStop(1, "rgba(255,236,190," + (k * (0.12 + 0.22 * h2)).toFixed(3) + ")");
          S.strokeStyle = L; S.lineWidth = 0.8 + h2 * 1.4;
          S.beginPath(); S.moveTo(x0, y); S.lineTo(x1, y + (h2 - 0.5) * 3); S.stroke();
        }
        S.restore();
        R41H_STAT.wipeMid++;
      }
    }
    r41hVig(S, 0.55);
    r41hYear(S, t);
    R41H_STAT.wipe++;
    return true;
  };

  // ── 8샷: 먹빛에서 태극기가 서서히 밝아지며 금빛 불티 상승 → 「신시(神市) : 시공의 수호자들」만 남았다가 먹빛으로
  var r41hTaeguk = (S, t, A) => {
    r41gInk(S, t);
    const im = A(c41Art("tribute_taegeuk")), e = r41gE((t - 0.2) / 2.8);
    if (im) { r41hKB(S, im, t, 5500, [1.1, 1.0, 0, 0, -0.2, 0.05], e, "tribute_taegeuk"); R41H_STAT.taeguk++; }
    r41hVig(S, 0.9);
    r41gEmbers(S, t, 0.9);
    r41hType(S, "신시(神市) : 시공의 수호자들", t, 1.7, null, { px: 34, col: R41H.gold, sp: 6, wt: 800 });
    const k = r41gE((t - 3.9) / 1.5); // 먹빛 페이드아웃
    if (k > 0) { S.save(); S.globalAlpha = k; S.fillStyle = "#050507"; S.fillRect(0, 0, C40_W, C40_H); S.restore(); }
    return !!im;
  };

  // 최종 엔딩(광복 1945): 4.0 + 4.0 + 4.5 + 6.5 = 19.0초 — 마지막 샷은 먹빛으로 닫지 않고 감사 첫 샷으로 크로스페이드(carry41)
  R40_CINE.liberation1945.shots = [
    r41hShot(4000, "end_joseon_guardians", [1.02, 1.12, 0, -0.06, 0.05, -0.12], "수백 년의 어둠 앞에서도, 흔들리지 않은 눈빛."),
    r41hShot(4000, "end_martyrs_gaze", [1.12, 1.12, -0.75, 0.6, -0.1, -0.1], "이름과 청춘을 다 바쳐 버텨 낸 밤."),
    r41hShot(4500, "end_martyr_smile", [1.03, 1.15, 0.05, 0.1, 0.05, -0.2], "그날, 당신들이 끝내 보지 못한 내일을—"),
    { d: 6500, art41: c41Art("end_ruins_1950"), cap: "", sfx: [], carry41: true, wipe41: true, paint41: (S, t, u, A) => r41hWipe(S, t, A) }
  ];
  // 감사: 4.5 + 5.0 + 5.5 + 5.5 = 20.5초 — 첫 샷은 엔딩 마지막 장면(2026 한강) 위로 크로스페이드(xin41) · 첫 3초 건너뛰기 잠금(P5-E) 그대로
  //  5 항구(느린 줌인 · 「나의 소원」) → 6 남산 뒷모습 야경(느린 줌인) → 7 수묵 백범 단독 풀프레임(느린 줌아웃) → 8 태극기 · 표제 → 먹빛
  R40_CINE.tribute.shots = [
    Object.assign(r41hShot(4500, "end_korea_port", [1.02, 1.12, 0.1, 0.1, -0.15, 0.05], "“오직 한없이 가지고 싶은 것은, 높은 문화의 힘이다.”",
      (S, t) => r41hType(S, "백범 김구 · 「나의 소원」", t, 1.7, 4.5, { y: C40_H * R41H.capY + 40, px: 16, col: "#d4b46a", sp: 4, a: 0.9 })), { xin41: true }),
    r41hShot(5000, "end_seoul_night", [1.02, 1.11, 0.05, 0.25, 0.05, 0.12], "보고 계십니까."),
    Object.assign(r41hShot(5500, "end_kimgu_smile", [1.14, 1.03, 0, 0, 0.3, 0.1], "우리가, 이렇게 지켜 냈습니다.", () => { R41H_STAT.kimgu++; }), { kimgu41: true }),
    { d: 5500, art41: c41Art("tribute_taegeuk"), cap: "신시(神市) : 시공의 수호자들", sfx: [], out41: 400, paint41: (S, t, u, A) => r41hTaeguk(S, t, A) }
  ];
  R41_FIN.secs = Math.round([].concat(R40_CINE.liberation1945.shots, R40_CINE.tribute.shots).reduce((s, x) => s + x.d, 0) / 100) / 10; // 39.5
