  // ═══════════ [R41 P5] P5-L 아이폰 가로 HUD · 이모지 0 · 성물 재설계 · 컷씬 / NPC / 몹 · 전투 연출(모듈 범위) ═══════════
  //  ① 상단 바: 일시정지 / 음소거 = 캡슐과 K.O. 사이 틈(겹침 없음) · 캡슐 구역 이름 = 전장 짧은 이름 1:1 표 · 보스 체력바 = 패드 사이 폭 · '막기' = 돌진 바로 위 고정
  //  ② OS 컬러 이모지 0: DOM 글자(React.createElement) · 캔버스 글자(fillText / strokeText / measureText)를 그리는 순간 바꾼다
  //     📜 → 붉은 낙관 [史] · 별 / 반짝 / 무기 / 알림 → 금빛 ◆ · ♥ → 단색 루비 하트(CSS) · ✔ → ○ · ✖ → × · ⚠ → ▲ · 국기 → 지움
  //  ③ 성물: 패드 글자 뱃지 → 왼쪽 영웅 패널 단비 옆 24×24 금테 슬롯(.webp) · 획득 '성물 현현'(0.7초 슬로 · 금빛 먹 비네트 · 印 낙관 · 종) ·
  //     계열 패시브(무기 = 4타 검기 · 문화 = 12초 금빛 파동 · 화약 = 돌진 / 어퍼 불꽃 파편 · 독립 / 인장 = 15초 1회 피해 무효 + 각성 보너스) · 일시정지 성물함 · 광복 결과 한 줄
  //  ④ 수자기 컷씬 원래 3장(+ 1894 동학 · 우금치 다리) · 송상현 발 = 바닥(깊이 정렬 · 무거운 그림자) · 1시대 호랑이 증원 = 늑대 / 하이에나 원화 · 우금치 기관총 진지 원화 + 증원
  //  ⑤ 중간 보스 · 보스 이름 40px 붓글씨(먹 외곽) + 등장 섬광 · '적장 OOO!' 붓 띠 · 단비 10영웅 = 0.12초 돌출 → 일격 → 0.5초 잔상 소멸 · 김원봉 탄피 1/4 · 대조영 / 왕건 보폭
  var R41L_Q = (k) => { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };
  var R41L_STAT = { emo: { dom: 0, attr: 0, cv: 0 }, cap: { miss: {} }, relic: { gain: 0, man: 0, dismiss: 0, auto: 0, wave: 0, waveHit: 0, pulse: 0, pulseHit: 0, fire: 0, fireHit: 0, sealArm: 0, sealBlock: 0, slots: 0, box: 0, end: 0, flash: {} }, tag: { big: 0, band: 0, boss: 0 }, mg: { spawn: 0 }, tiger: { role: 0 }, song: { body: 0 }, sum: { ink: 0, ghost: 0, shadow: 0 } };

  // ── ② 이모지 → 글자 / 낙관 / 하트(그리는 순간)
  var R41L_EMO = /[☀-➿⬀-⯿⌚⌛⏩-⏺⌨⏏]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDEFF]/;
  var R41L_EMO_G = /(?:\uD83C[\uDDE6-\uDDFF]){2}|(?:[☀-➿⬀-⯿⌚⌛⏩-⏺⌨⏏]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDEFF])[︎️⃣]?(?:‍(?:[☀-➿]|[\uD83C-\uD83E][\uDC00-\uDFFF])[️]?)*/g;
  var R41L_TXT = { 0x2714: "○", 0x2713: "○", 0x2705: "○", 0x2B55: "○", 0x2611: "○", 0x2715: "×", 0x2716: "×", 0x2717: "×", 0x2718: "×", 0x274C: "×", 0x274E: "×", 0x26A0: "▲", 0x2757: "!", 0x2755: "!", 0x2753: "?", 0x2754: "?",
    0x2B05: "←", 0x27A1: "→", 0x2B06: "↑", 0x2B07: "↓", 0x2B1B: "■", 0x2B1C: "□", 0x23F3: "◷", 0x231B: "◷", 0x23F1: "◷", 0x23F0: "◷", 0x1F512: "▣", 0x1F513: "◇", 0x1F510: "▣", 0x2606: "◇", 0x2630: "≡", 0x2635: "≡", 0x2632: "≡", 0x2637: "≡" };
  var R41L_HEART = { 0x2665: 1, 0x2764: 1, 0x1F496: 1, 0x1F497: 1, 0x1F493: 1, 0x2661: 1 };
  var r41lKind = (m) => { const c = m.codePointAt(0); if (c >= 0x1F1E6 && c <= 0x1F1FF) return ["", ""]; if (c === 0x1F4DC) return ["shi", "史"]; if (R41L_HEART[c]) return ["heart", "◆"]; if (R41L_TXT[c]) return ["txt", R41L_TXT[c]]; return ["dia", "◆"]; };
  var r41lCvTxt = (t) => {
    if (typeof t !== "string" || !R41L_EMO.test(t)) return t;
    R41L_STAT.emo.cv++;
    return t.replace(R41L_EMO_G, (m) => r41lKind(m)[1]).replace(/[️‍]/g, "");
  };
  var r41lAttr = (t) => { if (typeof t !== "string" || !R41L_EMO.test(t)) return t; R41L_STAT.emo.attr++; return r41lCvTxt(t); };
  var R41L_CE0 = React.createElement;
  var r41lDom = (s) => {
    if (!R41L_EMO.test(s)) return s;
    R41L_STAT.emo.dom++;
    const parts = [];
    let last = 0, rich = false, k = 0, m;
    R41L_EMO_G.lastIndex = 0;
    while ((m = R41L_EMO_G.exec(s))) {
      let pre = s.slice(last, m.index);
      const [kind, txt] = r41lKind(m[0]);
      last = m.index + m[0].length;
      if (kind === "shi") { if (pre) parts.push(pre); parts.push(R41L_CE0("span", { key: "s" + k++, className: "r41l-shi", "aria-hidden": "true" }, "史")); if (s.charAt(last) === " ") last++; rich = true; continue; }
      if (kind === "heart") { if (pre) parts.push(pre); parts.push(R41L_CE0("span", { key: "h" + k++, className: "r41l-ht", "aria-hidden": "true" })); rich = true; continue; }
      if (kind === "dia") { if (pre) parts.push(pre); parts.push(R41L_CE0("span", { key: "d" + k++, className: "r41l-dia", "aria-hidden": "true" }, "◆")); rich = true; continue; }
      parts.push(pre + txt);
    }
    parts.push(s.slice(last));
    const out = parts.map((p) => typeof p === "string" ? p.replace(/[️‍]/g, "") : p).filter((p) => p !== "");
    if (!rich) return out.join("");
    return R41L_CE0(React.Fragment, null, ...out);
  };
  var r41lArr = (a) => { let hit = false; for (let i = 0; i < a.length; i++) { const c = a[i]; if ((typeof c === "string" && R41L_EMO.test(c)) || Array.isArray(c)) { hit = true; break; } } if (!hit) return a; return a.map((c, i) => typeof c === "string" ? (R41L_EMO.test(c) ? R41L_CE0(React.Fragment, { key: "e" + i }, r41lDom(c)) : c) : Array.isArray(c) ? r41lArr(c) : c); };
  var R41L_ATTRS = ["title", "aria-label", "alt", "placeholder"];
  if (R41L_Q("r41lemo") !== "0") {
    React.createElement = function (t, p) {
      const n = arguments.length;
      for (let i = 2; i < n; i++) { const c = arguments[i]; if (typeof c === "string") { if (R41L_EMO.test(c)) arguments[i] = r41lDom(c); } else if (Array.isArray(c)) arguments[i] = r41lArr(c); }
      if (p && typeof p === "object") { let q = null; for (const a of R41L_ATTRS) { const v = p[a]; if (typeof v === "string" && R41L_EMO.test(v)) { q = q || Object.assign({}, p); q[a] = r41lAttr(v); } } if (q) arguments[1] = q; }
      return R41L_CE0.apply(this, arguments);
    };
    (() => {
      try {
        const P = CanvasRenderingContext2D.prototype, f0 = P.fillText, s0 = P.strokeText, m0 = P.measureText;
        P.fillText = function (t, x, y, w) { return arguments.length > 3 ? f0.call(this, r41lCvTxt(t), x, y, w) : f0.call(this, r41lCvTxt(t), x, y); };
        P.strokeText = function (t, x, y, w) { return arguments.length > 3 ? s0.call(this, r41lCvTxt(t), x, y, w) : s0.call(this, r41lCvTxt(t), x, y); };
        P.measureText = function (t) { return m0.call(this, r41lCvTxt(t)); };
      } catch (e) {}
    })();
  }

  // ── ① 상단 캡슐: 전장 짧은 이름 1:1 표(구역 이름 그대로 → 짧은 이름) · 표에 없으면 옛 끝말(QA 가 miss 를 센다)
  var R41L_SHORT = {
    "석장리 구석기": "석장리", "주먹도끼 사냥터": "주먹도끼", "암사동 신석기": "암사동", "빗살무늬 마을 결전": "빗살무늬",
    "단군 · 8조법": "고조선 건국", "진개 침입": "진개 침입", "위만 집권": "위만 조선", "왕검성 항전": "왕검성",
    "살수 · 안시성": "살수 · 안시성", "황산벌": "황산벌", "평양성": "평양성", "매소성 · 기벌포": "매소성",
    "천문령 전투": "천문령", "발해 건국 · 해동성국": "해동성국", "청해진 해적 소탕": "청해진", "후삼국 개막": "후삼국",
    "공산 전투": "공산", "고창 전투": "고창", "견훤 귀부 · 신라 항복": "견훤 귀부", "일리천 전투": "일리천",
    "무신정변": "무신정변", "처인성 · 살리타이": "처인성", "공민왕 반원 개혁": "반원 개혁", "홍건적 · 진포대첩": "진포",
    "조선 건국 · 세종": "조선 건국", "옥포 · 한산도": "한산도", "진주 · 행주": "행주산성", "진주 · 행주(의병 봉기)": "행주산성", "병자호란 · 남한산성": "남한산성", "삼전도": "삼전도", "부산진 · 동래성": "동래성",
    "정묘호란 · 압록강": "압록강", "용골산성의 의병": "용골산성", "병자호란 · 한양으로": "병자호란", "남한산성": "남한산성",
    "병인양요 · 강화 상륙": "강화 상륙", "정족산성": "정족산성", "신미양요 · 초지진": "초지진", "광성보": "광성보",
    "병인 · 신미 · 갑신": "개항기", "고부 봉기 · 백산 집결": "고부 · 백산", "황토현 · 황룡촌 · 전주화약": "황토현", "우금치 전투": "우금치",
    "안중근 · 3·1운동": "3·1 운동", "봉오동 전투": "봉오동", "청산리 대첩": "청산리", "간도 참변 · 자유시 · 3부 · 미쓰야": "간도 참변",
    "의열단 · 윤봉길 의거": "의열단", "한중 연합 작전": "한중 연합", "한국광복군 창설": "광복군", "1945 경성 최종 결전": "경성 결전",
    // 스테이지 덮어쓰기(r39ZoneLabels 실측)
    "매소성 · 기벌포 해전": "매소성 · 기벌포", "삼국 통일": "삼국 통일", "영주 탈출": "영주 탈출", "당의 추격": "당의 추격",
    "거란 침입 · 귀주대첩": "귀주대첩", "여진 정벌 · 동북 9성": "동북 9성", "대몽 항쟁 · 처인성": "처인성", "홍건적 · 진포 · 황산": "진포 · 황산",
    "평양성 탈환": "평양성 탈환", "행주대첩": "행주대첩", "정유재란 · 왜장 결전": "정유재란",
    "황토현 · 황룡촌(장태)": "황룡촌", "전주성 · 전주화약 · 집강소": "전주화약", "삼둔자 · 봉오동으로": "삼둔자"
  };
  var r41kShortL0 = r41kShort;
  r41kShort = (name) => {
    const n = String(name || "").replace(/^\[[^\]]*\]\s*/, "").trim();
    if (R41L_SHORT[n]) return R41L_SHORT[n];
    R41L_STAT.cap.miss[n] = (R41L_STAT.cap.miss[n] || 0) + 1;
    return r41kShortL0(name);
  };

  // ── ④-1 수자기(내부 12) 컷씬: P5-K 가 덧붙인 4/5(척화비) · 5/5(고부) 캔버스 샷을 걷고 원래 먹 그림 3장만 — 3/3 자막이 1894 동학 · 우금치로 잇는다
  (() => {
    const C = R40_CINE.sujagi;
    if (!C || !C.shots || C.shots.length < 3) return;
    C.shots.length = 3;
    C.l41 = 1;
    const s2 = C.shots[2], d0 = s2.draw;
    s2.d = Math.max(s2.d || 0, 7600);
    s2.cap = "빼앗긴 수자기는 미군 함선에 실려 바다를 건너갔다(2007년에야 장기 대여로 귀환). 그리고 23년 뒤인 1894년 — 이번에는 백성이 들고일어난다. 동학 농민군, 우금치로!";
    s2.sfx = [[0.3, "buddhaBell", { v: 0.55, r: 0.7 }], [5.2, "warHorn", { v: 0.55, r: 1.05 }]];
    s2.draw = (S, t, u) => {
      if (d0) d0(S, t, u);
      const k = c40U(t, 4.8, 6);
      if (k > 0) c40Title(S, "1894 · 동학 농민군 → 우금치", 270, 30, "#fecaca", k);
    };
  })();

  // ── ④-2 동래성 송상현: 원화 바닥선(불투명 끝 = 470 · 세 장 실측) = 땅 z · 성 안 둘째 줄(352 → 372) · 깊이 정렬 개체로(적과 앞뒤가 맞게) · 무거운 타원 그림자
  R41K_SONG.z = 372;
  var R41L_SONG_FC = { idle: 211, rally: 220, defend: 131 }; // 발 가운데 x(512 원화 실측)
  // 자리: 왜군은 왼쪽(성문)에서 밀려온다 → 부사는 주인공 오른쪽 뒤(성 안) · 화면 22 ~ 60%(아이폰 방향 패드 · 행동 패드 밖) · 적 쪽을 바라본다
  var R41L_SONG = { dx: 130, l: 0.22, r: 0.6 };
  var r41kSongTickL0 = r41kSongTick;
  r41kSongTick = (g) => {
    const N0 = g && g.r41kSong;
    const x0 = N0 ? N0.x : null;
    r41kSongTickL0(g);
    const N = g && g.r41kSong;
    if (!N) return;
    const p = g.player, tx = Math.max(g.cameraX + VIEW_W * R41L_SONG.l, Math.min(g.cameraX + VIEW_W * R41L_SONG.r, p.x + R41L_SONG.dx));
    if (x0 == null) N.x = tx; else N.x = x0 + (tx - x0) * 0.04;
    N.f = p.x < N.x ? -1 : 1;
  };
  var r41lSongBody = (g, S) => {
    const N = g.r41kSong;
    if (!N || !r41kSongOn(g)) return;
    const im = r41Img(R41K_SONG.img[N.mode]) || r41Img(R41K_SONG.img.idle);
    R41K_STAT.song[N.mode]++;
    if (!im) return;
    const k = R41K_SONG.k, f = N.f || 1, fx = N.x + ((R41L_SONG_FC[N.mode] || 211) - 256) * k * f, bob = N.mode === "rally" ? -Math.abs(Math.sin(g.tick * 0.35)) * 2 : 0;
    S.save();
    S.fillStyle = "#020617";
    S.globalAlpha = 0.5; S.beginPath(); S.ellipse(fx, N.z + 1, 46, 11, 0, 0, TAU); S.fill();
    S.globalAlpha = 0.45; S.beginPath(); S.ellipse(fx, N.z + 1, 25, 6, 0, 0, TAU); S.fill();
    S.globalAlpha = 1;
    S.translate(N.x, N.z - 470 * k + bob); S.scale(f, 1); S.drawImage(im, -256 * k, 0, im.width * k, im.height * k);
    S.restore();
    R41K_STAT.song.drawn++; R41L_STAT.song.body++;
  };
  r41kSongDraw = (g, S) => { // 몸은 깊이 정렬(r41lSongBody) — 여기는 말풍선 · 이름표만(맨 위 층)
    const N = g.r41kSong;
    if (!N || !r41kSongOn(g)) return;
    const k = R41K_SONG.k;
    if (N.say && g.tick < N.say) drawModernSpeechBubble(S, N.x + 30, N.z - 470 * k + 120 * k - 34, R41K_SONG.line, "#1f2937", "#fbbf24");
    S.save(); S.font = "900 11px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; S.textAlign = "center"; S.fillStyle = "rgba(2,6,23,.7)"; S.fillRect(N.x - 46, N.z + 8, 92, 16); S.fillStyle = "#fde68a"; S.fillText("동래 부사 송상현", N.x, N.z + 20); S.restore();
  };

  // ── ④-4 우금치(내부 8 · 5시대): 청산리(6시대) 기관총 진지 원화(era6_mg_nest idle · walk · atk)를 이 스테이지 계획에 실어 준다(절차 픽셀 0)
  var R41L_MG = { every: 300, max: 3, total: 9, from: 90 };
  var r40StagePlanL0 = r40StagePlan;
  r40StagePlan = function (man, stage) {
    const P = r40StagePlanL0(man, stage);
    try {
      if (stage === 8 && P && P.mobs && !P.mobs.MG_NEST) {
        const files = man && man.files || {};
        const M = { name: "era6_mg_nest", era: 0, spec: Object.assign({ unit: "MG_NEST" }, { h: 110, toned: true }), files: {}, meta: {} };
        for (const p of MOB_POSES) { const k = "assets/mob/era6_mg_nest_" + p + ".png"; if (files[k] || !Object.keys(files).length) { M.files[p] = k; M.meta[p] = files[k] || {}; } }
        if (M.files.idle) P.mobs.MG_NEST = M;
      }
    } catch (e) {}
    return P;
  };

  // ── ⑤-1 이름표: 중간 보스 · 이름 있는 장수 · 보스 = 40px 붓글씨(먹 외곽 · 금빛) — 화면 안으로 접는다(모바일 잘림 없음)
  var R41L_CAM = { x: 0 };
  var R41L_FONT = "'Nanum Brush Script','Nanum Pen Script','Nanum Myeongjo','Noto Serif KR','Batang','Gungsuh',serif";
  var R41L_NAR = { t: 0, v: false };
  var r41lNarrow = () => { const n = performance.now(); if (n - R41L_NAR.t > 1000) { R41L_NAR.t = n; try { R41L_NAR.v = !!(window.matchMedia && matchMedia("(max-height: 450px)").matches); } catch (e) {} } return R41L_NAR.v; };
  var r41lBrush = (S, txt, x, y, px, col, sub) => {
    S.save();
    S.font = "900 " + px + "px " + R41L_FONT;
    S.textAlign = "center"; S.textBaseline = "alphabetic";
    let w = S.measureText(txt).width;
    const maxW = VIEW_W * 0.8;
    if (w > maxW) { px = Math.floor(px * maxW / w); S.font = "900 " + px + "px " + R41L_FONT; w = S.measureText(txt).width; }
    const L = R41L_CAM.x + w / 2 + (r41lNarrow() ? VIEW_W * 0.3 : 10), R = R41L_CAM.x + VIEW_W - w / 2 - 10; // 모바일 가로 = 왼쪽 영웅 패널(약 29%) 오른쪽부터
    x = Math.max(L, Math.min(R, x));
    y = Math.max(px + 52, VIEW_H * 0.36, y); // 상단 캡슐 · 왼쪽 영웅 패널 · K.O. 패널 아래
    S.lineJoin = "round"; S.miterLimit = 2;
    S.lineWidth = Math.max(5, px * 0.24); S.strokeStyle = "rgba(8,5,3,0.92)"; S.strokeText(txt, x, y);
    const G = S.createLinearGradient(0, y - px, 0, y);
    G.addColorStop(0, "#fff7d6"); G.addColorStop(0.5, col); G.addColorStop(1, "#b45309");
    S.fillStyle = G; S.fillText(txt, x, y);
    if (sub) { S.font = "900 12px 'Nanum Myeongjo','Noto Serif KR',serif"; S.lineWidth = 4; S.strokeStyle = "rgba(8,5,3,0.9)"; S.strokeText(sub, x, y - px - 2); S.fillStyle = "#fecaca"; S.fillText(sub, x, y - px - 2); }
    S.restore();
    return px;
  };
  var r41lTag = (o, en, tag, tx, ty, tc) => {
    if (!(en.isMidBoss || en.mid || en.r41name)) return drawTextSprite(o, tag, tx, ty, "900 15px system-ui, sans-serif", 15, tc, "#090d16", 3);
    const nm = String(tag).replace(/^[★◆]\s*/, "");
    R41L_STAT.tag.big++;
    r41lBrush(o, nm, tx, ty - 6, 40, en.isMidBoss ? "#fb923c" : "#fde047", en.isMidBoss ? "中 BOSS" : "敵將");
  };
  var r41lBossTagDraw = (g, o) => {
    const T = g._r41lBT, b = g.boss;
    if (!T || !b || b.dying || !b._r41lIn || performance.now() - T.f > 120) return; // 등장 카드(DOM)가 걷힌 뒤 = 붓 띠와 같은 순간부터
    R41L_STAT.tag.boss++;
    r41lBrush(o, T.name, T.x, T.y, 42, "#f87171", "敵將 BOSS");
  };

  // ── ⑤-2 단비 시공 포탈 10영웅: 0.12초(7틱) 돌출 · 돌진 → 일격(흔들림 · 먹 충격파) → 0.45 ~ 0.55초(31틱) 잔상 남기며 소멸 · 땅 영웅은 발 = 바닥 + 그림자(해모수 공중 자세 제외)
  R41I.life = 31; R41I.strikeAt = 7; R41I.open = 12;
  R41I_END = R41I_EM[R41I_EM.length - 1] + R41I.life;
  var R41L_AIR = { haemosu: 1 };
  var r41lInk = (S, x, z, su, col) => {
    if (su < 0 || su > 20) return;
    const q = su / 20, r = 26 + q * 150;
    S.save();
    S.globalAlpha = 0.85 * (1 - q); S.strokeStyle = "#0b0806"; S.lineWidth = 16 * (1 - q) + 2;
    S.beginPath(); S.ellipse(x, z - 4, r, r * 0.32, 0, 0, TAU); S.stroke();
    S.globalAlpha = 0.9 * (1 - q); S.strokeStyle = col || "#fbbf24"; S.lineWidth = 2.4;
    S.beginPath(); S.ellipse(x, z - 4, r * 0.94, r * 0.3, 0, 0, TAU); S.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3; S.globalAlpha = 0.7 * (1 - q); S.fillStyle = "#0b0806"; S.beginPath(); S.arc(x + Math.cos(a) * r * 1.05, z - 4 + Math.sin(a) * r * 0.34, 5 * (1 - q) + 1, 0, TAU); S.fill(); }
    S.restore();
    R41L_STAT.sum.ink++;
  };
  r41iDraw = (g, S, HA) => {
    const b = g.boss, I = b && b._r41i;
    if (!I || b.dying) return;
    const now = g.tick;
    if (I.st === "barrier" || I.st === "summon") r41iDome(S, b, now, null, I.k);
    if (I.sh != null) r41iDome(S, b, now, now - I.sh);
    if (I.st === "groggy") {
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
    const kd = (HA && HA.k ? HA.k : 0.3) * 0.74;
    const up = r41iE(vt / 34), out = vt > R41I_END ? (vt - R41I_END) / R41I.fade : 0;
    const dx = I.cp0.x + (I.dan.x - I.cp0.x) * up, dz = I.cp0.z + (I.dan.z - I.cp0.z) * up, hv = 64 + (I.dan.h - 64) * up + Math.sin(now * 0.09) * 6 - out * 40;
    const da = 1 - out;
    r41iCircle(S, dx, dz - hv - 62, 96 * r41iE((vt - 10) / 26), now, da * (0.9 + 0.1 * Math.sin(now * 0.2)));
    const fim = r41Img(R41I_DANBI);
    if (fim && da > 0.01) { S.save(); S.globalAlpha = da; S.translate(dx, dz - hv); S.scale(I.dan.f * kd * 2.2, kd * 2.2); S.drawImage(fim, -127, -240); S.restore(); R41I_STAT.danbi++; }
    if (vt > 8 && vt < 190 && da > 0.5) { const bx = dx + I.dan.f * 150; drawModernSpeechBubble(S, bx, dz - hv - 150, R41I.line[0], "#4a1d42", "#fbbf24"); drawModernSpeechBubble(S, bx, dz - hv - 118, R41I.line[1], "#4a1d42", "#fbbf24"); R41I_STAT.bubble++; }
    const hk = (HA && HA.k ? HA.k : 0.3) * R41I.hk, L = R41I.life, SA = R41I.strikeAt;
    for (let i = 0; i < R41I_HEROES.length; i++) {
      const H = R41I_HEROES[i], e = R41I_EM[i], u = vt - e;
      if (u < -R41I.open - 20 || u > L + 10) continue;
      const pos = I.slots[i];
      const ps = u < 0 ? r41iE((u + R41I.open) / R41I.open) : u > L - 8 ? 1 - r41iE((u - L + 8) / 16) : 1;
      for (let j = 0; j < pos.length; j++) r41iPortal(S, pos[j].x, pos[j].z, ps, now + i * 9, H.col);
      if (u < 0 || u > L) continue;
      const air = !!R41L_AIR[H.key];
      const a = u < 2 ? 0.5 + u / 4 : u > L - 12 ? Math.max(0, (L - u) / 12) : 1;
      const fl = u < 5 ? 1 - u / 5 : u >= SA && u < SA + 5 ? 0.6 * (1 - (u - SA) / 5) : 0;
      const dash = u < SA ? r41iE(u / SA) : 1, lunge = dash * 64 + Math.max(0, u - SA) * 0.5;
      const pop = u < 4 ? 1.16 - 0.16 * (u / 4) : 1;
      const su = u - SA;
      for (let j = 0; j < pos.length; j++) {
        const P = pos[j], f = b.x >= P.x ? 1 : -1, F = H.figs[j] || H.figs[0];
        const fx = P.x + f * lunge, fz = air ? P.z - 46 + Math.sin(u * 0.3) * 3 : P.z;
        if (!air) { S.save(); S.globalAlpha = 0.55 * a; S.fillStyle = "#020617"; S.beginPath(); S.ellipse(fx, P.z + 1, 52 * hk / 0.3, 12 * hk / 0.3, 0, 0, TAU); S.fill(); S.restore(); R41L_STAT.sum.shadow++; }
        if (u < SA) for (let gI = 1; gI <= 2; gI++) { r41iFig(S, H, F, fx - f * gI * 22 * (1 - dash * 0.4), fz, f, a * 0.22 / gI, hk * pop, 0.8); R41L_STAT.sum.ghost++; }
        if (u > L - 14) for (let gI = 1; gI <= 3; gI++) { r41iFig(S, H, F, fx - f * gI * 16, fz - gI * 2, f, a * 0.3 / gI, hk, 0.5); R41L_STAT.sum.ghost++; }
        S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = 0.45 * a; S.drawImage(getGlowSprite(H.col), fx - 70, fz - 190, 140, 200); S.restore();
        r41iFig(S, H, F, fx, fz, f, a, hk * pop, fl);
      }
      const P0 = pos[0], dir = b.x >= P0.x ? 1 : -1;
      if (su >= 0) r41lInk(S, P0.x + dir * (lunge + 70), P0.z, su, H.col);
      if (su > -4 && su < 30) {
        const fa = su < 0 ? (su + 4) / 4 : su > 18 ? 1 - (su - 18) / 12 : 1;
        r41iFx(S, H, b, dir, { a: fa, s: su < 0 ? 0.9 + 0.1 * (su + 4) / 4 : 1 + Math.min(0.08, su * 0.006), p: Math.min(1, (su + 4) / 6) });
      }
      const lx = pos.length > 1 ? (pos[0].x + pos[1].x) / 2 : P0.x;
      r41iLabel(S, H.name, H.era, lx, P0.z - 228 * (hk / 0.3) * 0.82, H.col, a);
    }
  };

  // ── ⑤-3 김원봉 황금 탄피 1/4(16.2 × 6.5 → 4.1 × 1.6) — 가는 금빛 글린트는 그대로
  R41I_CASE.w = 4.1; R41I_CASE.h = 1.6;

  // ── ⑤-4 달리기 보정: 대조영(ST.4) · 왕건(ST.5) — 8장 4틱(15fps) · 접지 4틱 · 몸통 흔들림 amp 11 → 5(머리 · 발 기준 미끄럼 최소)
  var R41L_RUN = { st04_hero: { stance: 4, amp: 5 }, st05_hero: { cycle: 32, half: 16, stance: 4, amp: 5, t: [0, 4, 8, 12, 16, 20, 24, 28], names: ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"] } };
  r41jSyncFix = () => {
    if (R41_SYNC.st04_hero) R41_SYNC.st04_hero = Object.assign({}, R41_SYNC.st04_hero, R41L_RUN.st04_hero);
    R41_SYNC.st05_hero = Object.assign({}, R41_SYNC.st05_hero || {}, R41L_RUN.st05_hero);
  };
  r41jSyncFix();

  // ── ⑥ 소리(P5-M 전 임시): 5단 마무리 · 김유신 영웅 효과의 숨결 '뚭'(breath_finisher) → 밝은 칼 끊김 녹음(cut_sever)
  var R41L_SND = R41L_Q("r41lsnd") === "0" ? {} : { breath: { to: "cutSever", v: 0.8, r: 1, fr: 1.12 } };

  // ── ③ 성물: 계열 · 획득 기록(판 전체 = 일시정지 성물함 · 광복 결과 / 스테이지 = 슬롯 · 패시브)
  var R41L_FAM = {
    weapon: { n: "무기", eff: "4타마다 먹빛 · 금빛 검기가 날아간다", col: "#fde68a" },
    culture: { n: "문화", eff: "12초마다 금빛 파동 — 주변 적 짧은 기절 + 체력 5% 회복", col: "#facc15" },
    fire: { n: "화약", eff: "돌진 · 어퍼 때 불꽃 파편이 튄다", col: "#fb923c" },
    seal: { n: "독립 · 인장", eff: "15초마다 받는 피해 1회 무효 + 각성 게이지 +15", col: "#f87171" }
  };
  var r41lFamOf = (id) => {
    const R = RELIC_ARTS[id] || {};
    if (/seal|_lg\d|flag|st10_|st11_w_t2|era6_|boguk/.test(id)) return "seal";
    if (/cheonbuin|hyangno|golden|chilji|bell|bipa|pottery|tripitaka/.test(id)) return "culture";
    if (R.fx === "burst" || /hwacha|sanposu|bigyeok|uibomb|cheonbo|hwatong|turtle/.test(id)) return "fire";
    return "weapon";
  };
  var R41L_GOT = []; // 판 전체 [{ id, st }]
  var R41L_MAN = { killAt: 0, grace: 150, ms: 1200 };
  var R41L_HUDC = { k: "", v: [] };
  var r41lFams = (g) => { const o = {}; for (const id of g.r41lGot || []) o[r41lFamOf(id)] = 1; return o; };
  var r41lHud = (g) => {
    const L = g.r41lGot || [], F = g.r41lFl || {}, now = performance.now();
    let k = "";
    for (const id of L) { const fm = r41lFamOf(id); k += id + ":" + (F[fm] || 0) + "|"; }
    if (k === R41L_HUDC.k) return R41L_HUDC.v;
    R41L_HUDC.k = k;
    R41L_HUDC.v = L.map((id) => { const R = RELIC_ARTS[id] || {}, fm = r41lFamOf(id); return { id, url: relicIconUrl(id), fam: fm, name: R.name || id, fk: F[fm] || 0, fl: !!(F[fm] && now - (g.r41lFlT || {})[fm] < 600) }; });
    return R41L_HUDC.v;
  };
  var r41lFlash = (g, fam) => { const F = g.r41lFl || (g.r41lFl = {}); F[fam] = (F[fam] || 0) + 1; (g.r41lFlT || (g.r41lFlT = {}))[fam] = performance.now(); R41L_STAT.relic.flash[fam] = (R41L_STAT.relic.flash[fam] || 0) + 1; };
  (() => {
    try {
      const kill = () => { R41L_MAN.killAt = performance.now(); };
      addEventListener("keydown", (e) => { if (/^(j|J|z|Z|Enter| )$/.test(e.key) || e.code === "KeyJ" || e.code === "KeyZ") kill(); }, true);
      addEventListener("pointerdown", (e) => { const t = e.target; if (t && t.closest && t.closest('[data-testid="pad-action"]')) kill(); }, true);
    } catch (e) {}
  })();
  // 성물 현현(화면 층): 금빛 먹 비네트 · 가운데 큰 아이콘 · 붉은 印 낙관 · 이름 — 진짜 시간 1.2초 · 공격 입력 = 즉시 닫힘(루프는 멈추지 않는다)
  var r41lManDraw = (g, c) => {
    const M = g.r41lMan;
    if (!M) return;
    const t = (performance.now() - M.t0) / R41L_MAN.ms;
    if (t >= 1) return;
    const env = Math.min(1, t / 0.1, (1 - t) / 0.22);
    const cx = VIEW_W / 2, cy = VIEW_H * 0.44;
    c.save();
    c.globalAlpha = env;
    const V = c.createRadialGradient(cx, cy, VIEW_H * 0.18, cx, cy, VIEW_W * 0.62);
    V.addColorStop(0, "rgba(253,224,71,0.10)"); V.addColorStop(0.55, "rgba(40,22,4,0.55)"); V.addColorStop(1, "rgba(8,5,2,0.86)");
    c.fillStyle = V; c.fillRect(0, 0, VIEW_W, VIEW_H);
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 1.4; c.globalAlpha = env * 0.16; c.fillStyle = "#fbbf24"; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, VIEW_H * 0.6, a, a + 0.09); c.closePath(); c.fill(); }
    c.globalAlpha = env * 0.85; c.drawImage(getGlowSprite("#fde047"), cx - 150, cy - 150, 300, 300);
    c.globalCompositeOperation = "source-over";
    const im = r41Img(M.url), s = 150 * (t < 0.14 ? 0.55 + 0.45 * r41iE(t / 0.14) : 1 + 0.03 * Math.sin(t * 9));
    c.globalAlpha = env;
    c.lineWidth = 3; c.strokeStyle = "#f6c453"; c.fillStyle = "rgba(14,9,4,0.82)";
    c.beginPath(); c.rect(cx - s * 0.62, cy - s * 0.62, s * 1.24, s * 1.24); c.fill(); c.stroke();
    c.lineWidth = 1; c.strokeStyle = "rgba(246,196,83,.5)"; c.strokeRect(cx - s * 0.56, cy - s * 0.56, s * 1.12, s * 1.12);
    if (im) c.drawImage(im, cx - s / 2, cy - s / 2, s, s);
    if (t > 0.22) { // 印 낙관이 찍힌다
      const q = Math.min(1, (t - 0.22) / 0.08), ss = 54 * (1.7 - 0.7 * q);
      c.save(); c.translate(cx + s * 0.5, cy + s * 0.42); c.rotate(-0.14); c.globalAlpha = env * q;
      c.fillStyle = "#b91c1c"; c.fillRect(-ss / 2, -ss / 2, ss, ss);
      c.lineWidth = 2.5; c.strokeStyle = "#fecaca"; c.strokeRect(-ss / 2 + 4, -ss / 2 + 4, ss - 8, ss - 8);
      c.fillStyle = "#fff7ed"; c.font = "900 " + Math.round(ss * 0.62) + "px 'Nanum Myeongjo','Noto Serif KR','Batang',serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("印", 0, 2);
      c.restore();
    }
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "900 15px 'Nanum Myeongjo','Noto Serif KR',serif"; c.lineWidth = 4; c.strokeStyle = "rgba(8,5,2,.9)"; c.strokeText("聖物 顯現 · 성물 현현", cx, cy - s * 0.62 - 22); c.fillStyle = "#fde68a"; c.fillText("聖物 顯現 · 성물 현현", cx, cy - s * 0.62 - 22);
    c.font = "900 24px 'Nanum Myeongjo','Noto Serif KR',serif"; c.lineWidth = 6; c.strokeText(M.name, cx, cy + s * 0.62 + 26); c.fillStyle = "#fff7d6"; c.fillText(M.name, cx, cy + s * 0.62 + 26);
    c.font = "800 12px 'Nanum Myeongjo','Noto Serif KR',serif"; c.lineWidth = 4; const fe = "◆ " + R41L_FAM[M.fam].n + " 계열 — " + R41L_FAM[M.fam].eff; c.strokeText(fe, cx, cy + s * 0.62 + 52); c.fillStyle = R41L_FAM[M.fam].col; c.fillText(fe, cx, cy + s * 0.62 + 52);
    c.restore();
  };
  // 적장 등장 붓 띠(화면 층)
  var r41lBandDraw = (g, c) => {
    const B = g.r41lBand;
    if (!B) return;
    const t = (performance.now() - B.t0) / 1700;
    if (t >= 1) { g.r41lBand = null; return; }
    const w = r41iE(t / 0.12), env = Math.min(1, (1 - t) / 0.2);
    const y = VIEW_H * 0.56, h = 74; // 구역 · 보스 소개(DOM · 화면 위쪽)와 겹치지 않게 가운데 아래
    c.save();
    c.globalAlpha = env;
    c.fillStyle = "rgba(8,5,3,0.9)";
    c.beginPath(); c.moveTo(0, y - h / 2 + 6);
    for (let x = 0; x <= VIEW_W * w; x += 24) c.lineTo(x, y - h / 2 + Math.sin(x * 0.07 + 1) * 5);
    c.lineTo(VIEW_W * w, y + h / 2); for (let x = VIEW_W * w; x >= 0; x -= 24) c.lineTo(x, y + h / 2 + Math.sin(x * 0.09) * 6);
    c.closePath(); c.fill();
    c.fillStyle = B.col; c.globalAlpha = env * 0.85; c.fillRect(0, y - h / 2 - 3, VIEW_W * w, 3); c.fillRect(0, y + h / 2, VIEW_W * w, 3);
    c.globalAlpha = env * Math.min(1, w * 1.4);
    const txt = "적장 " + B.name + "!";
    let px = 46;
    c.font = "900 " + px + "px " + R41L_FONT;
    const tw = c.measureText(txt).width;
    if (tw > VIEW_W * 0.84) { px = Math.floor(px * VIEW_W * 0.84 / tw); c.font = "900 " + px + "px " + R41L_FONT; }
    c.textAlign = "center"; c.textBaseline = "middle";
    const x = VIEW_W / 2 + (1 - w) * -80;
    c.lineJoin = "round"; c.lineWidth = Math.max(5, px * 0.2); c.strokeStyle = "#050302"; c.strokeText(txt, x, y + 2);
    const G = c.createLinearGradient(0, y - px / 2, 0, y + px / 2); G.addColorStop(0, "#fff7d6"); G.addColorStop(0.55, B.col); G.addColorStop(1, "#7f1d1d");
    c.fillStyle = G; c.fillText(txt, x, y + 2);
    c.restore();
  };
