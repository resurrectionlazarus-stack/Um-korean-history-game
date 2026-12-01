  // ═══════════ [R41 P3] 컷신 대본 13편(모듈 범위) — 코드 수묵 일러스트 + 예약 원화 슬롯 ═══════════
  //  shots[i].art41 = 미술팀 R41 아트팩의 예약 파일. MANIFEST 에 들어오면 그 그림을 쓰고(r41CineArt), 그 전에는 draw(코드 그림)만 — 요청 자체를 하지 않는다(404 0건).
  var c41Art = (name) => "assets/cine/r41_" + name + ".webp";
  var c41Beast = (S, x, y, s, col, tail) => { // 네발 짐승 실루엣(곰 · 호랑이)
    S.save(); S.translate(x, y); S.scale(s, s); S.fillStyle = col;
    S.beginPath(); S.ellipse(0, -22, 36, 20, 0, 0, TAU); S.fill();
    S.beginPath(); S.arc(34, -34, 15, 0, TAU); S.fill();
    S.fillRect(-26, -10, 9, 22); S.fillRect(14, -10, 9, 22);
    S.beginPath(); S.arc(26, -47, 5, 0, TAU); S.arc(42, -47, 5, 0, TAU); S.fill();
    if (tail) { S.strokeStyle = col; S.lineWidth = 5; S.lineCap = "round"; S.beginPath(); S.moveTo(-34, -24); S.quadraticCurveTo(-58, -40, -50, -58); S.stroke(); }
    S.restore();
  };
  var c41Fire = (S, x, y, w, h, t, seed) => { // 일렁이는 불길
    S.save(); S.globalCompositeOperation = "lighter";
    for (let i = 0; i < 7; i++) {
      const fx = x + (c40Rnd(i, seed) - 0.5) * w, fh = h * (0.5 + 0.5 * c40Rnd(i, seed + 3)) * (0.82 + 0.18 * Math.sin(t * 7 + i * 1.7));
      S.fillStyle = i % 3 === 0 ? "rgba(254,240,138,0.5)" : i % 3 === 1 ? "rgba(249,115,22,0.5)" : "rgba(220,38,38,0.45)";
      S.beginPath(); S.moveTo(fx - w * 0.14, y); S.quadraticCurveTo(fx - w * 0.06 + Math.sin(t * 5 + i) * 6, y - fh * 0.6, fx + Math.sin(t * 4 + i * 2) * 8, y - fh); S.quadraticCurveTo(fx + w * 0.1, y - fh * 0.5, fx + w * 0.14, y); S.closePath(); S.fill();
    }
    S.restore();
  };
  var c41Smoke = (S, x, y, t, seed) => { for (let i = 0; i < 5; i++) c40Disc(S, x + Math.sin(t * 0.6 + i * 1.3 + seed) * 22 + i * 12, y - i * 34 - (t * 16) % 34, 22 + i * 9, "#0b0f1a", 0.34 - i * 0.05); };
  var c41Sea = (S, y, t, col) => { S.fillStyle = col; S.beginPath(); S.moveTo(0, C40_H); for (let x = 0; x <= C40_W; x += 24) S.lineTo(x, y + Math.sin(x * 0.02 + t * 1.6) * 5 + Math.sin(x * 0.047 - t) * 3); S.lineTo(C40_W, C40_H); S.closePath(); S.fill(); };
  var c41Tent = (S, x, y, w, col) => { S.fillStyle = col; S.beginPath(); S.moveTo(x - w / 2, y); S.lineTo(x, y - w * 0.62); S.lineTo(x + w / 2, y); S.closePath(); S.fill(); S.fillRect(x - 2, y - w * 0.62 - 26, 4, 28); };
  Object.assign(R40_CINE, {
    // ST.2 오프닝 — 《삼국유사》 고서가 펼쳐진다(단군 이야기의 출전)
    samgukyusa: { shots: [
      { d: 6800, art41: c41Art("samgukyusa_01"), cap: "아주 먼 옛날의 이야기는 《삼국유사》라는 책에 실려 전해요. 고려 때 일연 스님이 지은 책이지요.", sfx: [[0.3, "missionGong", { v: 0.5 }]],
        over: (S, t) => { c40Title(S, "《삼국유사》", 96, 46, "#fde68a", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#1c1410", "#3b2a1a");
          S.fillStyle = "#2a1c10"; S.fillRect(0, 390, C40_W, 150);
          c40Disc(S, 770, 250, 150 + Math.sin(t * 3) * 6, "#f59e0b", 0.13); c40Disc(S, 770, 318, 11, "#fde68a", 0.95);
          S.fillStyle = "#0b0f1a"; S.fillRect(762, 326, 16, 64);
          const k = c40U(t, 0.4, 2.2);
          S.save(); S.translate(470, 410);
          S.fillStyle = "#3f2a12"; S.fillRect(-16, -196, 32, 200);
          S.fillStyle = "#e7d9b8"; S.beginPath(); S.moveTo(0, 0); S.lineTo(-250 * k - 12, -8 - 18 * k); S.lineTo(-250 * k - 12, -190 - 18 * k); S.lineTo(0, -184); S.closePath(); S.fill();
          S.fillStyle = "#f3e9cf"; S.beginPath(); S.moveTo(0, 0); S.lineTo(250 * k + 12, -8 - 18 * k); S.lineTo(250 * k + 12, -190 - 18 * k); S.lineTo(0, -184); S.closePath(); S.fill();
          S.strokeStyle = "rgba(60,40,20,0.55)"; S.lineWidth = 3;
          if (k > 0.35) for (let i = 1; i <= 6; i++) { const x = 250 * k * i / 7, dy = 18 * k * i / 7; S.beginPath(); S.moveTo(x, -30 - dy); S.lineTo(x, -166 - dy); S.moveTo(-x, -30 - dy); S.lineTo(-x, -166 - dy); S.stroke(); }
          S.restore();
          c40Title(S, "《삼국유사》", 130, 54, "#fde68a", c40U(t, 1.4, 2.6));
          c40Title(S, "고려의 일연 스님이 지은 책", 186, 22, "#e2e8f0", c40U(t, 2, 3.2));
        } },
      { d: 7600, art41: c41Art("samgukyusa_02"), cap: "'옛날 환인의 아들 환웅이 태백산 신단수 아래로 내려왔다…' 곰은 쑥과 마늘을 먹고 사람이 되었고, 단군왕검이 고조선을 세웠다고 해요(기원전 2333년).", sfx: [[0.4, "thunder1", { v: 0.4 }]],
        over: (S, t) => { c40Title(S, "단군왕검 · 고조선 건국", 96, 40, "#fde68a", c40U(t, 0.8, 1.8)); },
        draw: (S, t, u) => {
          c40Sky(S, "#0b1026", "#24304f");
          c40Disc(S, 480, 92, 62 + 8 * Math.sin(t * 2), "#fde68a", 0.2 + 0.25 * c40U(t, 0.3, 1.6));
          c40Hill(S, 300, 60, "#101827", 1.1); c40Hill(S, 384, 34, "#0a0f1c", 3.3); c40Ground(S, 470, "#05070d");
          S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = 0.34 * c40U(t, 0.3, 1.8);
          const gr = S.createLinearGradient(0, 0, 0, 470); gr.addColorStop(0, "#fde68a"); gr.addColorStop(1, "rgba(253,230,138,0)"); S.fillStyle = gr; S.fillRect(436, 0, 88, 470); S.restore();
          S.fillStyle = "#05070d"; S.fillRect(474, 336, 12, 134);
          c40Disc(S, 480, 322, 60, "#05070d", 1); c40Disc(S, 438, 348, 40, "#05070d", 1); c40Disc(S, 524, 348, 42, "#05070d", 1);
          c40Fig(S, 480, 318 - 120 * (1 - c40U(t, 0.6, 2.6)), 0.95, { col: "#fde68a", hat: "crown", pose: "arms" });
          c41Beast(S, 250, 470, 1.25, "#05070d", false);
          c41Beast(S, 700, 470, 1.15, "#05070d", true);
          c40Title(S, "단군왕검 · 고조선 건국", 120, 40, "#fde68a", c40U(t, 2.4, 3.6));
        } } ] },
    // ST.3 오프닝 — 642 대야성 함락 · 고타소의 죽음 → 김춘추의 다짐
    daeyaseong: { shots: [
      { d: 7400, art41: c41Art("daeyaseong_01"), cap: "642년 — 백제 장군 윤충이 신라의 대야성을 무너뜨렸다. 성주 김품석과 그의 아내, 김춘추의 딸 고타소가 목숨을 잃었다.", sfx: [[0.3, "warHorn", { v: 0.7, r: 0.85 }], [1.2, "megaCrash", { v: 0.5 }]], shake: (t) => t > 1.2 && t < 1.7 ? 9 : 0,
        over: (S, t) => { c40Title(S, "642 · 대야성 함락", 92, 44, "#fecaca", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#1a0508", "#5b1414"); c40Hill(S, 360, 30, "#12060a", 2.2); c40Ground(S, 450, "#070304");
          c40Fort(S, 300, 450, 420, 150, "#0b0507"); c40Fort(S, 470, 300, 96, 70, "#0b0507");
          c41Fire(S, 400, 300, 150, 150, t, 1); c41Fire(S, 610, 300, 130, 120, t, 5); c41Smoke(S, 430, 190, t, 1); c41Smoke(S, 630, 200, t, 4);
          c40Crowd(S, 40, 250, 470, 6, 1, { col: "#020203", hat: "helmet", pose: "spear" }, 3);
          c40Flag(S, 150, 470, 70, 46, "#7f1d1d", "百濟", t, "#fecaca", 150);
          c40Title(S, "642 · 대야성 함락", 110, 46, "#fecaca", c40U(t, 1.6, 2.8));
        } },
      { d: 7800, art41: c41Art("daeyaseong_02"), cap: "소식을 들은 김춘추는 온종일 기둥에 기대서서, 사람이 앞을 지나가도 알아보지 못했다. '백제를 반드시 꺾으리라.' — 삼국 통일 전쟁이 시작된다.", sfx: [[0.4, "buddhaBell", { v: 0.5, r: 0.7 }]],
        over: (S, t) => { c40Title(S, "김춘추의 다짐", 92, 40, "#fde68a", c40U(t, 0.8, 1.8)); },
        draw: (S, t, u) => {
          c40Sky(S, "#0a0c18", "#1e2440"); c40Disc(S, 760, 110, 44, "#e2e8f0", 0.85);
          c40Disc(S, 200, 380, 120, "#b91c1c", 0.1 + 0.05 * Math.sin(t * 3)); c40Hill(S, 400, 22, "#070912", 4.1); c40Ground(S, 470, "#04050a");
          S.fillStyle = "#04050a"; S.fillRect(430, 150, 34, 320); S.fillRect(380, 132, 420, 26);
          c40Fig(S, 510, 470, 1.7, { col: "#020308", hat: "gat", lean: -0.16 });
          c40Weather(S, t, 26, "petal", "#94a3b8");
          c40Title(S, "'백제를 반드시 꺾으리라'", 250, 34, "#fde68a", c40U(t, 2.6, 3.8), 660);
        } } ] },
    // ST.3 에필로그 — 통일 신라의 바다: 828 장보고의 청해진(해전 이야기를 신라 편으로)
    cheonghaejin: { shots: [
      { d: 8200, cap: "삼국을 통일한 신라의 바다 — 828년 장보고는 완도에 청해진을 세우고 해적을 몰아내 당 · 신라 · 일본을 잇는 바닷길을 지켰다. 북쪽에서는 고구려 유민이 새 나라를 세운다 — 남북국 시대.", sfx: [[0.3, "missionGong", { v: 0.6 }]],
        draw: (S, t, u) => {
          c40Sky(S, "#0b2540", "#f59e0b"); c40Disc(S, 700, 250, 70, "#fde68a", 0.85);
          c41Sea(S, 330, t, "#0c2f4a"); c41Sea(S, 380, t + 2, "#0a2238");
          c40Ship(S, 250 + t * 9, 356 + Math.sin(t * 1.5) * 4, 1.3, "#05070d"); c40Ship(S, 520 + t * 7, 330 + Math.sin(t * 1.3 + 1) * 3, 0.9, "#0b1220"); c40Ship(S, 100 + t * 6, 322 + Math.sin(t * 1.1 + 2) * 3, 0.7, "#0b1220");
          S.fillStyle = "#05070d"; S.beginPath(); S.moveTo(0, C40_H); S.lineTo(0, 430); S.quadraticCurveTo(170, 400, 330, 470); S.lineTo(360, C40_H); S.closePath(); S.fill();
          c40Fig(S, 150, 448, 1.5, { col: "#020308", hat: "helmet", pose: "point" });
          c40Flag(S, 80, 452, 64, 42, "#1d4ed8", "淸海", t, "#e0f2fe", 140);
          c40Title(S, "828 · 청해진", 100, 46, "#fde68a", c40U(t, 0.8, 2));
          c40Title(S, "바다의 왕 장보고", 152, 24, "#e2e8f0", c40U(t, 1.6, 2.8));
        } } ] },
    // ST.4 오프닝 — 698 발해 건국(이야기는 2년 전 영주에서 시작된다)
    balhae_found: { shots: [
      { d: 8200, art41: c41Art("balhae_found_01"), cap: "698년 — 천문령에서 당나라 추격군을 물리친 대조영은 동모산에 나라를 세웠다. 고구려를 이은 나라, 발해. 그 길은 2년 전 영주에서 시작되었다…", sfx: [[0.3, "warHorn", { v: 0.8, r: 1.1 }], [2.4, "levelup", { v: 0.5 }]],
        over: (S, t) => { c40Title(S, "698 · 발해 건국", 92, 46, "#fde68a", c40U(t, 0.6, 1.6)); c40Title(S, "고구려를 이은 나라", 142, 22, "#e2e8f0", c40U(t, 1.2, 2.2)); },
        draw: (S, t, u) => {
          c40Sky(S, "#1a0a05", "#ff7a2c"); c40Disc(S, 480, 260, 110, "#fff5d6", 0.5 + 0.2 * c40U(t, 0.2, 2));
          c40Hill(S, 330, 50, "#1a0d08", 0.6); c40Hill(S, 400, 30, "#0e0705", 2.8);
          S.fillStyle = "#070403"; S.beginPath(); S.moveTo(250, C40_H); S.lineTo(400, 330); S.lineTo(560, 330); S.lineTo(710, C40_H); S.closePath(); S.fill();
          c40Fig(S, 480, 332, 1.7, { col: "#020101", hat: "helmet", pose: "arms" });
          c40Flag(S, 560, 334, 90, 58, "#b91c1c", "渤海", t, "#fde68a", 190);
          c40Crowd(S, 60, 330, 500, 7, 1, { col: "#020101", pose: "arms" }, 2); c40Crowd(S, 640, 910, 500, 7, 1, { col: "#020101", pose: "arms", flip: true }, 6);
          c40Title(S, "698 · 발해 건국", 100, 50, "#fde68a", c40U(t, 1.4, 2.6));
          c40Title(S, "고구려를 이은 나라", 154, 24, "#fff5d6", c40U(t, 2, 3.2));
        } } ] },
    // ST.5 — 고창 전투 뒤 · 견훤 귀부
    gochang: { shots: [
      { d: 6800, cap: "930년 고창(안동) — 안동의 호족 김선평 · 권행 · 장길이 고려를 도왔다. 견훤은 8천 군사를 잃고 물러났고, 전세는 고려로 기울었다.", sfx: [[0.3, "warHorn", { v: 0.8, r: 1.15 }]],
        draw: (S, t, u) => {
          c40Sky(S, "#2a0a12", "#f59e0b"); c40Hill(S, 340, 40, "#1c0a0c", 1.7); c40Ground(S, 450, "#0d0507");
          c40Crowd(S, 520, 900, 468, 7, 1.05, { col: "#040203", hat: "helmet", pose: "run", flip: false, weapon: true }, 4);
          c40Crowd(S, 60, 380, 470, 6, 1.15, { col: "#040203", hat: "helmet", pose: "spear" }, 1);
          c40Flag(S, 120, 470, 76, 50, "#1d4ed8", "高麗", t, "#e0f2fe", 170);
          c40Title(S, "930 · 고창 전투", 100, 46, "#fde68a", c40U(t, 0.6, 1.8));
          c40Title(S, "전세가 뒤집혔다", 152, 24, "#fff1f2", c40U(t, 1.4, 2.6));
        } } ] },
    gwibu: { shots: [
      { d: 8200, cap: "935년 6월 — 맏아들 신검에게 왕위를 빼앗기고 금산사에 갇혔던 견훤이 고려로 넘어왔다. 왕건은 그를 '상보'라 부르며 극진히 맞았다. 같은 해 겨울, 신라 경순왕도 나라를 바쳤다.", sfx: [[0.4, "missionGong", { v: 0.6 }]],
        draw: (S, t, u) => {
          c40Sky(S, "#0d0507", "#7c2d12"); c40Palace(S, 480, 380, 420, "#070304"); c40Ground(S, 450, "#040203");
          const k = c40U(t, 1, 2.6);
          c40Fig(S, 560, 470, 1.6, { col: "#020101", hat: "crown", pose: "point", flip: true, cloth: "#7c2d12" });
          c40Fig(S, 380 + 40 * k, 470, 1.6, { col: "#020101", hat: "topknot", pose: "bow", k: 0.3 * k });
          c40Disc(S, 380, 380, 60, "#f59e0b", 0.1 + 0.06 * Math.sin(t * 2));
          c40Title(S, "935 · 견훤 귀부", 100, 46, "#fde68a", c40U(t, 0.6, 1.8));
          c40Title(S, "그리고 신라의 항복", 152, 24, "#fff1f2", c40U(t, 3, 4.2));
        } } ] },
    // ST.6 오프닝 — 993 서희의 담판(2샷) → 미니게임 → 결과
    seohui: { shots: [
      { d: 7600, art41: c41Art("seohui_01"), cap: "993년 — 거란 장수 소손녕이 80만 대군이라 큰소리치며 쳐들어왔다. 땅을 떼어 주자는 말까지 나왔지만 서희가 나섰다. '제가 가서 말로 물리치겠습니다.'", sfx: [[0.3, "warHorn", { v: 0.7, r: 0.8 }]],
        over: (S, t) => { c40Title(S, "993 · 거란의 침입", 92, 44, "#bae6fd", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#04101a", "#164e63"); c40Hill(S, 330, 34, "#06141d", 2.4); c40Ground(S, 450, "#030a0f");
          for (let i = 0; i < 6; i++) c41Tent(S, 90 + i * 150, 452 - (i % 2) * 14, 96 + (i % 3) * 14, "#020608");
          c40Crowd(S, 30, 930, 474, 12, 0.9, { col: "#010405", hat: "horn", pose: "spear" }, 5);
          c40Flag(S, 700, 470, 84, 54, "#0e7490", "契丹", t, "#e0f2fe", 190);
          c40Title(S, "993 · 거란의 침입", 104, 46, "#bae6fd", c40U(t, 1, 2.2));
        } },
      { d: 7600, art41: c41Art("seohui_02"), cap: "서희는 소손녕의 막사로 걸어 들어갔다. 뜰에서 절하라는 요구에도 당당히 마주 앉았다. — 이제 담판이다. 소손녕의 억지를 말로 꺾어라!", sfx: [[0.4, "missionGong", { v: 0.6 }]],
        over: (S, t) => { c40Title(S, "서희의 담판", 92, 44, "#fde68a", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#0b1620", "#1e3a4a"); S.fillStyle = "#071018"; S.fillRect(0, 430, C40_W, 110);
          S.fillStyle = "#0e2230"; S.beginPath(); S.moveTo(60, 430); S.lineTo(480, 90); S.lineTo(900, 430); S.closePath(); S.fill();
          c40Disc(S, 480, 300, 170, "#f59e0b", 0.08 + 0.03 * Math.sin(t * 3));
          c40Fig(S, 640, 470, 2.1, { col: "#020608", hat: "horn", pose: "point", flip: true, cloth: "#164e63" });
          c40Fig(S, 320, 470, 1.9, { col: "#020608", hat: "gat", cloth: "#1d4ed8" });
          c40Title(S, "서희의 담판", 76, 46, "#fde68a", c40U(t, 0.8, 2));
        } } ] },
    seohui_win: { shots: [
      { d: 8200, cap: "말문이 막힌 소손녕은 군사를 물렸다. 고려는 싸우지 않고 압록강 동쪽 강동 6주를 얻었다 — 서희의 외교 담판(993). 〔강동 6주 가호: 이 스테이지 동안 받는 피해 −15% · 공격력 +10%〕", sfx: [[0.3, "levelup", { v: 0.8 }], [1.4, "warHorn", { v: 0.6, r: 1.25 }]],
        draw: (S, t, u) => {
          c40Sky(S, "#0b1620", "#38bdf8"); c40Hill(S, 350, 30, "#0b2233", 2.4); c40Ground(S, 450, "#06131c");
          c40Fig(S, 660, 470, 2, { col: "#020608", hat: "horn", pose: "arms", flip: true, lean: 0.14 });
          for (let i = 0; i < 4; i++) c40Disc(S, 700 + i * 16, 250 - ((t * 60 + i * 30) % 90), 5, "#bae6fd", 0.7);
          c40Fig(S, 320, 470, 1.9, { col: "#020608", hat: "gat", cloth: "#1d4ed8", pose: "point" });
          c40Crowd(S, 760, 940, 470, 5, 0.85, { col: "#010405", hat: "horn", pose: "run" }, 8);
          c40Title(S, "논파 3연승!", 96, 54, "#fde68a", c40U(t, 0.3, 1.2));
          c40Title(S, "강동 6주를 얻다 — 993", 156, 26, "#e0f2fe", c40U(t, 1.2, 2.4));
        } } ] },
    seohui_end: { shots: [
      { d: 7200, cap: "서희의 끈질긴 설득 끝에 소손녕은 군사를 물렸고, 고려는 압록강 동쪽 강동 6주를 얻었다 — 서희의 외교 담판(993).", sfx: [[0.3, "missionGong", { v: 0.6 }]],
        draw: (S, t, u) => {
          c40Sky(S, "#0b1620", "#1e3a4a"); c40Hill(S, 350, 30, "#0b2233", 2.4); c40Ground(S, 450, "#06131c");
          c40Fig(S, 640, 470, 2, { col: "#020608", hat: "horn", flip: true });
          c40Fig(S, 320, 470, 1.9, { col: "#020608", hat: "gat", cloth: "#1d4ed8", pose: "point" });
          c40Title(S, "강동 6주를 얻다 — 993", 110, 40, "#e0f2fe", c40U(t, 0.6, 1.8));
        } } ] },
    // ST.7 1막 뒤 — 절망 3컷: 의주 파천 · 경복궁 방화 · 백성의 수난(먹선 실루엣 · 수위 조절)
    imjin_despair: { shots: [
      { d: 7400, art41: c41Art("imjin_despair_01"), cap: "1592년 4월 30일 새벽 — 왜군이 한양으로 밀려오자 임금 선조는 비 내리는 밤 궁을 떠나 북쪽 의주로 피란했다(의주 파천).", sfx: [[0.3, "thunder1", { v: 0.6 }]],
        over: (S, t) => { c40Title(S, "1592 · 의주 파천", 92, 44, "#cbd5e1", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#04060c", "#111827"); c40Palace(S, 720, 380, 360, "#020308"); c40Ground(S, 450, "#020308");
          const x = 620 - t * 30;
          S.fillStyle = "#010204"; S.fillRect(x - 40, 400, 80, 46); S.fillRect(x - 60, 420, 120, 5);
          c40Fig(S, x - 70, 474, 1.1, { col: "#010204", pose: "carry" }); c40Fig(S, x + 70, 474, 1.1, { col: "#010204", pose: "carry" });
          c40Crowd(S, x - 330, x - 130, 476, 5, 0.95, { col: "#010204", hat: "gat", pose: "run", flip: true }, 3);
          c40Weather(S, t, 90, "rain", "#64748b");
          c40Title(S, "1592 · 의주 파천", 104, 46, "#cbd5e1", c40U(t, 1, 2.2));
        } },
      { d: 6800, art41: c41Art("imjin_despair_02"), cap: "임금이 떠난 한양 — 경복궁과 창덕궁, 창경궁이 불길에 휩싸였다.", sfx: [[0.3, "megaCrash", { v: 0.5 }]], shake: (t) => t > 0.3 && t < 0.8 ? 8 : 0,
        over: (S, t) => { c40Title(S, "불타는 경복궁", 92, 44, "#fecaca", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#1a0504", "#b91c1c"); c40Palace(S, 480, 400, 560, "#070202"); c40Ground(S, 450, "#040101");
          c41Fire(S, 330, 330, 220, 190, t, 2); c41Fire(S, 620, 330, 240, 210, t, 7); c41Fire(S, 480, 250, 160, 140, t, 11);
          c41Smoke(S, 360, 150, t, 2); c41Smoke(S, 600, 140, t, 5);
          c40Weather(S, t, 40, "petal", "#f97316");
          c40Title(S, "불타는 경복궁", 104, 46, "#fecaca", c40U(t, 1, 2.2));
        } },
      { d: 8200, art41: c41Art("imjin_despair_03"), cap: "왜군은 가는 곳마다 마을을 불태우고 백성을 해쳤으며, 전공의 증거라며 코와 귀를 베어 갔다(일본 교토에는 지금도 그 무덤이 남아 있다). 절망의 봄 — 그러나 백성들이 스스로 일어선다.", sfx: [[0.4, "buddhaBell", { v: 0.6, r: 0.65 }], [5.2, "warHorn", { v: 0.6, r: 1.1 }]],
        over: (S, t) => { c40Title(S, "잊지 말아야 할 봄", 92, 40, "#e2e8f0", c40U(t, 0.8, 1.8)); },
        draw: (S, t, u) => {
          c40Sky(S, "#0c0a09", "#44403c"); c40Hill(S, 350, 24, "#0a0908", 3.7); c40Ground(S, 450, "#050404");
          for (let i = 0; i < 3; i++) { S.fillStyle = "#030202"; S.beginPath(); S.moveTo(120 + i * 250, 450); S.lineTo(180 + i * 250, 392); S.lineTo(240 + i * 250, 450); S.closePath(); S.fill(); c41Smoke(S, 180 + i * 250, 380, t, i * 3); }
          c40Crowd(S, 560, 900, 474, 4, 1.25, { col: "#010101", hat: "helmet", pose: "sword", flip: true }, 2);
          c40Crowd(S, 150, 430, 478, 5, 1, { col: "#010101", pose: "kneel" }, 6);
          c40Fade(S, 0.25, "#1c1917");
          c40Title(S, "의병이 일어선다", 250, 40, "#fde68a", c40U(t, 5.2, 6.6));
        } } ] },
    // ST.7 엔딩 — 이순신: 백의종군 → 명량 12척 → 노량
    yisunsin: { shots: [
      { d: 7400, art41: c41Art("yisunsin_01"), cap: "1597년 — 이순신은 모함을 받아 벼슬을 빼앗기고, 흰옷을 입은 한 사람의 병사로 싸움터에 나갔다(백의종군). 그 사이 조선 수군은 칠천량에서 무너졌다.",
        over: (S, t) => { c40Title(S, "백의종군", 92, 44, "#f8fafc", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#0b1220", "#475569"); c40Hill(S, 340, 30, "#0b1220", 1.3); c40Ground(S, 450, "#05080f");
          S.strokeStyle = "#1e293b"; S.lineWidth = 46; S.beginPath(); S.moveTo(-20, 520); S.quadraticCurveTo(420, 440, 980, 470); S.stroke();
          c40Fig(S, 300 + t * 26, 478, 1.7, { col: "#05080f", cloth: "#f8fafc", hat: "gat", pose: "stand", lean: 0.05 });
          c40Weather(S, t, 40, "snow", "#cbd5e1");
          c40Title(S, "백의종군", 110, 50, "#f8fafc", c40U(t, 0.8, 2));
        } },
      { d: 7600, art41: c41Art("yisunsin_02"), cap: "'신에게는 아직 열두 척의 배가 남아 있습니다.' — 1597년 9월 명량. 이순신은 13척으로 130여 척의 왜 수군을 물리쳤다.", sfx: [[0.3, "warHorn", { v: 0.9, r: 1.05 }], [2.2, "bombBlast", { v: 0.6 }]], shake: (t) => t > 2.2 && t < 2.7 ? 8 : 0,
        over: (S, t) => { c40Title(S, "명량 · 열두 척", 92, 44, "#fde68a", c40U(t, 0.6, 1.6)); },
        draw: (S, t, u) => {
          c40Sky(S, "#082032", "#0e7490"); c41Sea(S, 300, t, "#0b2e44"); c41Sea(S, 370, t + 1.4, "#082131");
          for (let i = 0; i < 9; i++) c40Ship(S, 560 + (i % 5) * 84 - t * 5, 300 + Math.floor(i / 5) * 34 + Math.sin(t * 1.4 + i) * 3, 0.5, "#04070b");
          for (let i = 0; i < 4; i++) c40Ship(S, 120 + i * 96, 372 + (i % 2) * 34 + Math.sin(t * 1.2 + i) * 4, 1, "#020406");
          if (t > 2.2) c40Disc(S, 640, 300, 60 * Math.min(1, (t - 2.2) * 2), "#fde68a", Math.max(0, 0.8 - (t - 2.2) * 0.7));
          c40Title(S, "명량 · 열두 척", 104, 48, "#fde68a", c40U(t, 0.8, 2));
          c40Title(S, "13척 대 130여 척", 156, 24, "#e0f2fe", c40U(t, 2.6, 3.8));
        } },
      { d: 9200, art41: c41Art("yisunsin_03"), cap: "1598년 11월 노량 — 물러가는 왜군을 쫓던 이순신은 총탄에 쓰러졌다. '싸움이 급하다. 나의 죽음을 알리지 마라.' 북소리는 멈추지 않았고, 7년 전쟁이 끝났다.", sfx: [[0.5, "shot", { v: 0.7 }], [1.1, "buddhaBell", { v: 0.7, r: 0.65 }], [4.8, "stomp", { v: 0.6 }], [5.6, "stomp", { v: 0.6 }], [6.4, "stomp", { v: 0.6 }]],
        over: (S, t) => { c40Title(S, "노량 · 1598", 92, 44, "#e2e8f0", c40U(t, 1.2, 2.2)); },
        draw: (S, t, u) => {
          c40Sky(S, "#06080f", "#7c2d12"); c41Sea(S, 330, t, "#0a1420");
          S.fillStyle = "#020305"; S.fillRect(0, 400, C40_W, 140); S.fillRect(430, 150, 14, 250); S.fillRect(360, 170, 160, 90);
          const k = c40U(t, 0.5, 1.6);
          c40Fig(S, 520, 404, 1.6, { col: "#010203", hat: "helmet", pose: k >= 1 ? "fall" : "point", lean: 0.1 * k });
          c40Fig(S, 640, 404, 1.4, { col: "#010203", hat: "helmet", pose: "kneel", flip: true });
          c40Disc(S, 250, 350, 34, "#1c0f0a", 1); c40Disc(S, 250, 350, 26, "#7c2d12", 0.9);
          c40Fig(S, 200, 404, 1.4, { col: "#010203", pose: "arms" });
          if (t > 0.5 && t < 0.8) c40Fade(S, 0.5, "#fff");
          c40Title(S, "'나의 죽음을 알리지 마라'", 120, 36, "#fde68a", c40U(t, 2.4, 3.8));
          c40Title(S, "1598 · 노량", 170, 24, "#e2e8f0", c40U(t, 3.4, 4.6));
        } } ] },
    // ST.8 — 삼전도에서 230년: 바다 건너 이양선
    bridge230: { shots: [
      { d: 8200, cap: "삼전도에서 230년 — 조선은 다시 일어섰지만, 이번에는 바다 건너에서 검은 연기를 뿜는 배(이양선)가 나타났다. 1866년, 강화도.", sfx: [[0.3, "buddhaBell", { v: 0.5, r: 0.8 }], [4.2, "bombBlast", { v: 0.5, r: 0.8 }]],
        draw: (S, t, u) => {
          const k = c40U(t, 2.2, 4.4);
          c40Sky(S, k < 0.5 ? "#0b1220" : "#111827", k < 0.5 ? "#334155" : "#92400e");
          c41Sea(S, 340, t, "#0b1b2a"); c41Sea(S, 400, t + 1, "#08131e");
          if (k < 1) { S.save(); S.globalAlpha = 1 - k; c40Hill(S, 330, 30, "#0b1220", 2); c40Weather(S, t, 50, "snow", "#cbd5e1"); S.restore(); }
          S.save(); S.globalAlpha = k;
          for (let i = 0; i < 3; i++) { const x = 720 - i * 190 - t * 8, y = 330 + i * 18; c40Ship(S, x, y + Math.sin(t * 1.2 + i) * 3, 1.1 - i * 0.15, "#020305"); S.fillStyle = "#020305"; S.fillRect(x - 6, y - 96, 12, 40); c41Smoke(S, x, y - 100, t, i * 2); }
          S.restore();
          c40Title(S, "1637", 150, 60, "#cbd5e1", (1 - k) * c40U(t, 0.4, 1.4));
          c40Title(S, "↓ 230년", 240, 30, "#94a3b8", c40U(t, 1.4, 2.4) * (1 - c40U(t, 4.6, 5.6)));
          c40Title(S, "1866 · 강화도", 150, 54, "#fde68a", c40U(t, 4.2, 5.4));
        } } ] }
  });
  // 만부교 사건은 일리천(936) 뒤의 일 — 스테이지 엔딩으로 옮기고 자막을 고친다
  R40_CINE.manbugyo.shots[0].cap = "942년 — 거란이 낙타 50마리를 보내오자 태조 왕건은 '발해를 멸망시킨 무도한 나라'라며 사신을 유배 보내고 낙타를 만부교 아래 매어 두었다(만부교 사건). 고려는 고구려와 발해를 잇는 나라임을 분명히 했다.";
  R40_CINE.manbugyo.shots[0].over = c40Tag("942 · 만부교 사건", "태조의 북진 정책 · 거란 배척");
  // ── 서희의 외교 담판 미니게임(초3 눈높이): 소손녕의 억지 3개를 차례로 논파. 한 번도 틀리지 않으면 3연승 = 강동 6주 가호
  var R41_SEOHUI = [
    { say: "너희는 신라 땅에서 일어났다. 고구려의 옛 땅은 우리 거란 것이니 내놓아라!", ok: "우리는 고구려를 이은 나라다!", no: ["신라 땅만 있어도 충분합니다.", "땅을 드릴 테니 그만 돌아가 주세요."], hint: "나라 이름 '고려'는 '고구려'에서 왔어요." },
    { say: "가까운 우리 거란을 두고, 왜 바다 건너 송나라와만 친하게 지내느냐?", ok: "중간에 여진족이 길을 막고 있다!", no: ["송나라가 더 부자라서 그렇습니다.", "거란이 무서워서 그랬습니다."], hint: "압록강 근처에는 여진족이 살고 있었어요." },
    { say: "그렇다면 길을 터 주면 우리와 오가며 지내겠느냐?", ok: "압록강 동쪽 강동 6주를 달라!", no: ["그냥 돌아가 주시면 됩니다.", "개경을 내어 드리겠습니다."], hint: "여진을 몰아내고 성을 쌓을 땅 — 강동 6주예요." }
  ];
