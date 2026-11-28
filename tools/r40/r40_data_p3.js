  // ═══════════ [R40 P3] 스테이지 재배치 · 시네마틱 대본 · 캔버스 연출 도구(모듈 범위) ═══════════
  //  에셋 없이 전부 코드로 그린다(먹 실루엣 + 색 번짐). 원화가 들어오면 R40_CINE[*].shots[*].art 에 이미지 키를 달아 덮어쓴다(R40_ASSET_ORDER.md).
  var C40_W = 960, C40_H = 540;
  // ── 스테이지 층 보정: 주인공 · 구역 이름 · 중간보스 · 해설을 엔진의 실제 흐름(병종 · 중간보스 · 막)에 맞춘다
  (() => {
    const S = R39_STAGES;
    Object.assign(S[5].over, { heroTitle: "고려 태조 왕건 (임시 원화: 척준경)", subTitle: "후삼국 통일 [공-고-훤-신-일] — 918 고려 건국에서 936 통일까지" });
    S[5].mids = Object.assign({}, S[5].mids, { 2: { name: "신검의 반란군 장수", title: "935년 아버지 견훤을 금산사에 가두고 왕위를 빼앗은 신검의 군대(게임 설정)" } });
    // 7: 임진왜란(Z1 · Z2 · 왜장) → 병자호란(Z3 · 2막 설원) → 삼전도(Z4 용골대)
    S[7].zones = [{ b: "옥·한", name: "옥포 · 한산도", year: "1592" }, { b: "진·행", name: "진주 · 행주(의병 봉기)", year: "1592 · 1593" }, { b: "병", name: "병자호란 · 남한산성", year: "1636" }, { b: "삼", name: "삼전도", year: "1637" }];
    Object.assign(S[7].over, { fieldName: "STAGE 07 · 조선 양란 — 임진왜란과 병자호란", subTitle: "[옥-한-진-행] 그리고 병자호란 · 삼전도" });
    S[7].mids = { 1: { name: "왜장 우키타 히데이에", title: "1593년 행주산성으로 3만 대군을 몰고 온 왜군 총대장 — 권율과 백성들에게 패했다" } };
    S[7].story = { 1: ["📜 1592년 임진왜란 — 이순신 장군은 옥포에서 첫 승리를, 한산도에서 학익진으로 대승을 거뒀어요. [옥·한]", "📜 1592년 진주성에서 김시민 장군이 왜군을 막아 냈어요(진주 대첩). 곳곳에서 곽재우 같은 의병이 일어났지요."],
      2: ["📜 1593년 행주산성 — 권율 장군과 백성들이 화차와 신기전으로 왜군을 물리쳤어요. [옥포 → 한산도 → 진주 → 행주]!", "📜 전쟁 뒤 북쪽에서 후금(청)이 일어났어요. 1627년 정묘호란 — 조선은 후금과 형제 관계를 맺었지요."],
      3: ["📜 1636년 겨울, 청의 대군이 얼어붙은 압록강을 건넜어요(병자호란). 인조는 남한산성으로 피했지요.", "📜 남한산성에서 40여 일 — 추위와 굶주림 속에서 싸울지(주전) 화친할지(주화) 맞섰어요.", "📜 청 장수 용골대의 기마대예요(게임 설정). 도원수 권율, 마지막 싸움이에요!"] };
    // 8: 고부 · 백산 → 황토현 · 황룡촌(장태 · 경군 선봉) → 전주성 · 집강소 → 우금치
    S[8].zones = [{ b: "고·백", name: "고부 봉기 · 백산 집결", year: "1894. 1 · 3" }, { b: "황·황", name: "황토현 · 황룡촌(장태)", year: "1894. 4" }, { b: "전·집", name: "전주성 · 전주화약 · 집강소", year: "1894. 4 · 5" }, { b: "우", name: "우금치 전투", year: "1894. 11" }];
    S[8].mids = { 1: { name: "경군 선봉장(황룡촌)", title: "1894년 4월 황룡촌 — 홍계훈이 이끈 경군의 선봉. 장태를 굴리는 농민군에게 패했다(게임 설정)" } };
    S[8].story = { 1: ["📜 1894년 4월 황토현 — 농민군은 전라 감영군을 한밤에 기습해 크게 이겼어요. [황]토현!", "📜 황룡촌에서는 장태(대나무를 엮은 통)를 굴려 총알을 막으며 경군을 물리쳤어요. [황]룡촌! 장태를 밀어 보세요."],
      2: ["📜 1894년 4월 27일 농민군은 전주성에 들어갔어요. 놀란 정부는 청에 군대를 청했고, 일본군도 들어왔지요. [전]주성!", "📜 5월 전주화약 — 농민군은 물러나 전라도 고을마다 집강소를 세우고 폐정 개혁 12조를 실천했어요. [집]강소!"],
      3: ["📜 일본군이 경복궁을 점령하고 청일전쟁을 일으키자, 농민군은 가을에 다시 일어났어요(2차 봉기 · 삼례).", "📜 남접과 북접이 논산에서 만나 공주로 향했어요. 목표는 서울, 길목은 우금치 고개.", "📜 1894년 11월 우금치 — 신식 무기로 무장한 일본군과 관군이 고개 위에 있어요. 마지막 결전이에요. [우]금치!"] };
    // 9: 병인양요(프랑스) → 신미양요(미국 · 수자기) → 봉오동(매복 신호) → 청산리 · 간도 참변(피란민 호위)
    S[9].zones = [{ b: "병", name: "병인양요", year: "1866" }, { b: "신", name: "신미양요 · 수자기", year: "1871" }, { b: "봉", name: "봉오동 전투", year: "1920. 6" }, { b: "청·간·자·삼·미", name: "청산리 · 간도 참변 · 자유시 · 3부 · 미쓰야", year: "1920. 10 ~ 1925" }];
    Object.assign(S[9].over, { name: "개항기 외침에서 무장 독립전쟁으로", shortName: "9.독립전쟁", subTitle: "병인 · 신미양요 → [봉-청-간-자-삼-미]", fieldName: "STAGE 09 · 강화도의 포성에서 봉오동 · 청산리까지" });
    delete S[9].mids; // 프랑스 · 미군 지휘관은 원래 이름표 그대로
    delete S[9].units;
    S[9].story = { 1: ["📜 1866년 병인양요 — 프랑스군이 강화도를 침입했지만 양헌수 부대가 정족산성에서 물리쳤어요. 프랑스군은 외규장각 의궤를 빼앗아 갔지요.", "📜 1871년, 이번에는 미국 함대가 강화도로 왔어요(신미양요). 어재연 장군이 광성보를 지켰지요."],
      2: ["📜 1876년 강화도 조약으로 나라의 문이 열렸고, 1905년 을사늑약으로 외교권을, 1910년에는 나라를 빼앗겼어요.", "📜 1909년 안중근 의거, 1919년 3·1 운동과 대한민국 임시정부 — 만주에서는 독립군이 일어섰어요. 봉오동으로!"],
      3: ["📜 1920년 6월 봉오동 — 홍범도 부대가 일본군을 골짜기로 유인해 크게 이겼어요. 10월에는 청산리에서 김좌진 · 홍범도 부대가 대승! [봉 · 청]", "📜 패한 일본군은 간도의 우리 마을을 공격했어요(간도 참변, 1920). 피란민을 지켜야 해요! [간]", "📜 1921년 자유시 참변으로 독립군은 큰 피해를 입었고, 이후 3부(참의부 · 정의부 · 신민부)로 다시 모였어요. 1925년 미쓰야 협정이 그들을 옥죄었지요. [자 · 삼 · 미]"] };
    // 10: 병종은 일본군만(프랑스 · 미군은 1866 · 1871) · 중간보스는 임시 원화 표기
    S[10].mids = { 1: { name: "일본군 헌병대장(임시 원화: 프랑스 지휘관)", title: "의열단과 한인애국단을 쫓던 일제 헌병대(게임 설정)" }, 2: { name: "관동군 연대장(임시 원화: 미군 지휘관)", title: "한중 연합군과 맞선 일본 관동군(게임 설정)" } };
    R40_BRANCHES[9].z = 2; // ST.9 갈림길은 수자기 컷신 뒤(Z2 클리어 직후) — 1920년의 선택이 1866 · 1871 장면 앞에 나오지 않게
  })();
  // 스테이지 구역 → 엔진 구역(병종 명단 · 중간보스) · 구역 돌입 막 토스트
  var R40_ROSTER_MAP = { 8: [0, 1, 1, 1], 9: [1, 2, 3, 3], 10: [3, 3, 3, 3] };
  var R40_MID_MAP = { 9: { 0: 1, 1: 2 } };
  var r40Zr = (zone) => { const M = R40_ROSTER_MAP[R39_CUR_STAGE]; return M && M[zone] != null ? M[zone] : zone; };
  var r40Zm = (zone) => { const M = R40_MID_MAP[R39_CUR_STAGE]; return M ? M[zone] != null ? M[zone] : -1 : zone; };
  var R40_ACTS = {
    4: { 0: ["1막 · 698 천문령", "당나라 추격군을 뿌리치고 동모산으로 — 대조영의 길"], 1: ["2막 · 해동성국 발해", "고구려를 이은 나라, 바다 동쪽의 융성한 나라"], 2: ["3막 · 828 청해진", "완도 앞바다 — 해적선의 투석 포격! 막기(E) 저스트 패링으로 불덩이를 되돌려라"], 3: ["최종막 · 후삼국의 개막", "900 후백제 · 901 후고구려 — 다시 갈라지는 나라"] },
    5: { 0: ["1막 · 927 공산 전투", "팔공산 — 견훤의 대군에 포위된 왕건. 신숭겸이 왕의 갑옷을 입고 대신 싸운다"], 1: ["2막 · 930 고창 전투", "고창(안동) — 고려가 전세를 뒤집는다"], 2: ["3막 · 935 견훤 귀부 · 신라 항복", "아들 신검에게 쫓겨난 견훤이 고려로 — 경순왕도 나라를 바친다"], 3: ["최종막 · 936 일리천 전투", "일리천(구미) — 신검의 후백제군과 마지막 결전"] },
    6: { 0: ["1막 · 1170 무신정변", "차별받던 무신들이 칼을 들었다"], 1: ["2막 · 1232 처인성", "승려 김윤후와 백성들 — 몽골 장수 살리타이를 쓰러뜨리다"], 2: ["3막 · 1356 공민왕의 반원 개혁", "쌍성총관부를 되찾고 원의 간섭에서 벗어난다"], 3: ["최종막 · 1361 홍건적 · 개경 수복", "빼앗긴 개경을 되찾아라"] },
    8: { 0: ["1막 · 1894 고부 봉기 · 백산 집결", "군수 조병갑의 횡포에 맞서 — 보국안민의 깃발 아래로"], 1: ["2막 · 황토현 · 황룡촌", "장태(대나무 통)를 굴려 총알을 막아라 — 달려가 밀거나 돌진(K)"], 2: ["3막 · 전주성 · 집강소", "전주성 점령 → 전주화약 → 집강소의 개혁"], 3: ["최종막 · 1894. 11 우금치", "공주로 가는 고개 — 일본군의 신식 화력과 맞선다"] },
    9: { 0: ["1막 · 1866 병인양요", "강화도 — 프랑스 원정군의 소총 일제사격"], 1: ["2막 · 1871 신미양요", "광성보 — 미군 상륙대와 함포 사격. 어재연 장군의 수자기를 지켜라"], 2: ["3막 · 1920. 6 봉오동", "골짜기 깊숙이 끌어들여라 — 신호 깃발에 닿으면 매복 사격"], 3: ["최종막 · 청산리 · 간도", "피란민을 지키며 간도 토벌대와 맞선다"] },
    10: { 0: ["1막 · 의열단과 한인애국단", "1919 의열단 · 1932 윤봉길 훙커우 의거"], 1: ["2막 · 한중 연합 작전", "1933 — 중국군과 손잡고 일본군에 맞선다"], 2: ["3막 · 1940 한국광복군", "충칭 — 임시정부의 정식 군대"], 3: ["최종막 · 1945 경성", "마지막 결전 — 광복의 새벽을 향해"] }
  };
  var r40Act = (zi, def) => R40_ACTS[R39_CUR_STAGE] ? null : def; // 막 토스트를 따로 띄우는 스테이지는 엔진 기본 막(배경 전환 포함)을 끈다
  // 10.00초 이성계 저격 · 스테이지 끝/시작 컷신 배치
  var R40_SNIPE = { target: 10, perfect: 0.35, hit: 0.8, timeout: 13, hideAt: 6, ready: 900 };
  var R40_OPENING = { 5: "gungye" };
  var R40_SNIPE_RANK = { perfect: 3, hit: 2, dodge: 1 };
  // ── 캔버스 연출 도구(사람은 발 위치 (x, y) 기준 · 높이 약 100 × s)
  var c40ax = 0, c40ay = 0; // 마지막으로 그린 팔 끝(손)
  var c40Rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  var c40E = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u); // 부드러운 0~1
  var c40U = (t, a, b) => c40E((t - a) / (b - a));
  var c40Sky = (S, top, bot) => { const gr = S.createLinearGradient(0, 0, 0, C40_H); gr.addColorStop(0, top); gr.addColorStop(1, bot); S.fillStyle = gr; S.fillRect(0, 0, C40_W, C40_H); };
  var c40Hill = (S, y, amp, col, seed) => { S.fillStyle = col; S.beginPath(); S.moveTo(0, C40_H); for (let x = 0; x <= C40_W; x += 32) S.lineTo(x, y + Math.sin(x * 0.011 + seed) * amp + Math.sin(x * 0.027 + seed * 2.3) * amp * 0.4); S.lineTo(C40_W, C40_H); S.closePath(); S.fill(); };
  var c40Disc = (S, x, y, r, col, a) => { S.save(); S.globalAlpha = a == null ? 1 : Math.max(0, Math.min(1, a)); S.fillStyle = col; S.beginPath(); S.arc(x, y, Math.max(0.1, r), 0, TAU); S.fill(); S.restore(); };
  var c40Fade = (S, a, col) => { if (!(a > 0)) return; S.save(); S.globalAlpha = Math.min(1, a); S.fillStyle = col || "#000"; S.fillRect(0, 0, C40_W, C40_H); S.restore(); };
  var c40Title = (S, txt, y, size, col, a, x) => { if (!(a > 0)) return; S.save(); S.globalAlpha = Math.min(1, a); S.font = "900 " + size + "px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; S.textAlign = "center"; S.textBaseline = "middle"; S.lineJoin = "round"; S.lineWidth = size * 0.16; S.strokeStyle = "rgba(2,6,23,0.9)"; S.strokeText(txt, x == null ? C40_W / 2 : x, y); S.fillStyle = col; S.fillText(txt, x == null ? C40_W / 2 : x, y); S.restore(); };
  var c40Arm = (S, top, a, len) => { c40ax = Math.cos(a) * len; c40ay = top + 9 + Math.sin(a) * len; S.beginPath(); S.moveTo(0, top + 9); S.lineTo(c40ax, c40ay); S.stroke(); };
  var c40Fig = (S, x, y, s, o) => {
    o = o || {};
    const pose = o.pose || "stand", col = o.col || "#0b0f1a";
    const low = pose === "kneel" || pose === "bow";
    S.save();
    S.translate(x, y);
    S.scale((o.flip ? -1 : 1) * s, s);
    if (pose === "fall") { S.translate(0, -7); S.rotate(-1.42); } else if (pose === "bow") S.rotate(0.5 + (o.k || 0) * 0.82); else if (pose === "run") S.rotate(0.2); else if (o.lean) S.rotate(o.lean);
    const hem = low ? -20 : 0, top = low ? -62 : -74, hy = top - 11;
    S.fillStyle = col; S.strokeStyle = col; S.lineCap = "round"; S.lineJoin = "round";
    S.beginPath(); S.moveTo(-10, top); S.lineTo(10, top); S.lineTo(low ? 22 : 15, hem); S.lineTo(low ? -16 : -15, hem); S.closePath(); S.fill();
    if (low) { S.beginPath(); S.ellipse(4, -10, 24, 11, 0, 0, TAU); S.fill(); }
    if (o.cloth) { S.fillStyle = o.cloth; S.beginPath(); S.moveTo(-7, top + 4); S.lineTo(7, top + 4); S.lineTo(low ? 16 : 11, hem - 4); S.lineTo(-11, hem - 4); S.closePath(); S.fill(); S.fillStyle = col; }
    S.beginPath(); S.arc(0, hy, 10, 0, TAU); S.fill();
    const hat = o.hat;
    if (hat === "gat") { S.beginPath(); S.ellipse(0, hy - 6, 18, 3.6, 0, 0, TAU); S.fill(); S.fillRect(-6, hy - 22, 12, 16); }
    else if (hat === "helmet" || hat === "horn") { S.beginPath(); S.arc(0, hy - 2, 11.5, Math.PI, 0); S.fill(); S.fillRect(-1.5, hy - 24, 3, 12); if (hat === "horn") { S.lineWidth = 3; S.beginPath(); S.moveTo(-9, hy - 8); S.lineTo(-17, hy - 24); S.moveTo(9, hy - 8); S.lineTo(17, hy - 24); S.stroke(); } }
    else if (hat === "crown") { S.fillRect(-9, hy - 20, 18, 11); S.fillRect(-15, hy - 22, 30, 3.5); }
    else if (hat === "kepi") { S.fillRect(-9.5, hy - 16, 19, 8); S.fillRect(2, hy - 9, 12, 2.5); }
    else if (hat === "topknot") { S.beginPath(); S.arc(0, hy - 12, 4, 0, TAU); S.fill(); }
    if (hat === "band" || o.band) { S.strokeStyle = o.band || "#f8fafc"; S.lineWidth = 2.4; S.beginPath(); S.moveTo(-9.5, hy - 3); S.lineTo(9.5, hy - 3); S.stroke(); S.strokeStyle = col; }
    if (o.mask) { S.fillStyle = o.mask; S.beginPath(); S.arc(2.5, hy + 1, 7.2, 0, TAU); S.fill(); S.fillStyle = col; S.fillRect(0, hy - 1, 2, 2); S.fillRect(5, hy - 1, 2, 2); }
    if (o.patch) { S.strokeStyle = "#f8fafc"; S.lineWidth = 1.6; S.beginPath(); S.moveTo(-9, hy - 6); S.lineTo(9, hy + 2); S.stroke(); S.strokeStyle = col; }
    S.lineWidth = 6;
    if (pose === "spear") { c40Arm(S, top, -0.45, 22); S.lineWidth = 3; S.beginPath(); S.moveTo(c40ax - 8, c40ay + 50); S.lineTo(c40ax + 8, c40ay - 66); S.stroke(); S.beginPath(); S.moveTo(c40ax + 8, c40ay - 66); S.lineTo(c40ax + 4, c40ay - 54); S.lineTo(c40ax + 13, c40ay - 56); S.closePath(); S.fill(); }
    else if (pose === "sword") { c40Arm(S, top, -1.05, 25); S.lineWidth = 3; S.beginPath(); S.moveTo(c40ax, c40ay); S.lineTo(c40ax + 20, c40ay - 40); S.stroke(); }
    else if (pose === "aim") { c40Arm(S, top, -0.02, 27); const bx = c40ax, by = c40ay; S.lineWidth = 2.6; S.beginPath(); S.arc(bx - 20, by, 30, -0.95, 0.95); S.stroke(); const pull = o.pull == null ? 1 : o.pull; S.lineWidth = 1.2; S.beginPath(); S.moveTo(bx - 20 + Math.cos(-0.95) * 30, by + Math.sin(-0.95) * 30); S.lineTo(bx - 8 - pull * 22, by); S.lineTo(bx - 20 + Math.cos(0.95) * 30, by + Math.sin(0.95) * 30); S.stroke(); if (o.arrow !== false) { S.lineWidth = 2; S.beginPath(); S.moveTo(bx - 8 - pull * 22, by); S.lineTo(bx + 30 - pull * 14, by); S.stroke(); } S.lineWidth = 6; S.beginPath(); S.moveTo(0, top + 9); S.lineTo(-12, top + 12); S.lineTo(bx - 10 - pull * 22, by); S.stroke(); }
    else if (pose === "arms") { c40Arm(S, top, -1.95, 25); c40Arm(S, top, -1.2, 25); }
    else if (pose === "gun") { c40Arm(S, top, 0.08, 24); S.lineWidth = 3.2; S.beginPath(); S.moveTo(c40ax - 14, c40ay + 2); S.lineTo(c40ax + 30, c40ay - 3); S.stroke(); }
    else if (pose === "carry") { c40Arm(S, top, -0.25, 20); S.lineWidth = 3; S.beginPath(); S.moveTo(c40ax, c40ay + 46); S.lineTo(c40ax, c40ay - 96); S.stroke(); }
    else if (pose === "run") { c40Arm(S, top, -0.7, 22); c40Arm(S, top, 2.3, 20); if (o.weapon) { S.lineWidth = 3; S.beginPath(); S.moveTo(-6, top + 30); S.lineTo(34, top - 44); S.stroke(); } }
    else if (pose === "bow") { c40Arm(S, top, 0.9, 26); }
    else if (pose === "fall") { c40Arm(S, top, -0.4, 24); }
    else if (pose === "point") { c40Arm(S, top, -0.3, 28); }
    else c40Arm(S, top, 1.3, 24);
    S.restore();
  };
  var c40Crowd = (S, x0, x1, y, n, s, o, seed) => { for (let i = 0; i < n; i++) { const fx = x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : 0.5) + (c40Rnd(i, seed) - 0.5) * 18; c40Fig(S, fx, y + (c40Rnd(i, seed + 3) - 0.5) * 14, s * (0.9 + c40Rnd(i, seed + 7) * 0.22), o); } };
  var c40Flag = (S, x, y, w, h, col, txt, t, txtCol, poleH) => { // (x, y)=깃대 아래 끝
    const ph = poleH || h + 70;
    S.save(); S.strokeStyle = "#1f2937"; S.lineWidth = 4; S.lineCap = "round"; S.beginPath(); S.moveTo(x, y); S.lineTo(x, y - ph); S.stroke();
    S.fillStyle = col; S.beginPath(); const ty = y - ph + 4; S.moveTo(x, ty);
    for (let i = 0; i <= 6; i++) S.lineTo(x + w * i / 6, ty + Math.sin(t * 3 + i * 0.9) * 5 * (i / 6));
    for (let i = 6; i >= 0; i--) S.lineTo(x + w * i / 6, ty + h + Math.sin(t * 3 + i * 0.9 + 0.6) * 5 * (i / 6));
    S.closePath(); S.fill();
    if (txt) { S.fillStyle = txtCol || "#0b0f1a"; S.font = "900 " + Math.round(h * (txt.length > 1 ? 0.42 : 0.7)) + "px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',serif"; S.textAlign = "center"; S.textBaseline = "middle"; S.fillText(txt, x + w / 2, ty + h / 2 + Math.sin(t * 3 + 2.7) * 2.5); }
    S.restore();
  };
  var c40Arrow = (S, x, y, ang, len, col) => { S.save(); S.translate(x, y); S.rotate(ang); S.strokeStyle = col || "#f8fafc"; S.fillStyle = col || "#f8fafc"; S.lineWidth = 3; S.lineCap = "round"; S.beginPath(); S.moveTo(-len, 0); S.lineTo(0, 0); S.stroke(); S.beginPath(); S.moveTo(8, 0); S.lineTo(-6, -5); S.lineTo(-6, 5); S.closePath(); S.fill(); S.lineWidth = 2; S.beginPath(); S.moveTo(-len, 0); S.lineTo(-len - 10, -6); S.moveTo(-len, 0); S.lineTo(-len - 10, 6); S.stroke(); S.restore(); };
  var c40Weather = (S, t, n, kind, col) => { // snow · rain · petal — 결정적 낙하
    S.save(); S.fillStyle = col || "#f8fafc"; S.strokeStyle = col || "#cbd5e1";
    for (let i = 0; i < n; i++) {
      const sp = kind === "rain" ? 900 + c40Rnd(i, 1) * 500 : 40 + c40Rnd(i, 1) * 60;
      const px = (c40Rnd(i, 2) * C40_W + Math.sin(t * 0.8 + i) * (kind === "rain" ? 0 : 24) + (kind === "rain" ? -t * 120 : 0)) % C40_W;
      const py = (c40Rnd(i, 3) * C40_H + t * sp) % C40_H;
      const x = px < 0 ? px + C40_W : px;
      if (kind === "rain") { S.globalAlpha = 0.35; S.lineWidth = 1.2; S.beginPath(); S.moveTo(x, py); S.lineTo(x - 5, py + 20); S.stroke(); }
      else { S.globalAlpha = 0.55 + c40Rnd(i, 4) * 0.4; S.beginPath(); S.arc(x, py, kind === "petal" ? 2.6 : 1.5 + c40Rnd(i, 5) * 1.8, 0, TAU); S.fill(); }
    }
    S.restore();
  };
  var c40Fort = (S, x, y, w, h, col) => { S.fillStyle = col; S.fillRect(x, y - h, w, h); for (let i = 0; i < w / 24; i++) if (i % 2 === 0) S.fillRect(x + i * 24, y - h - 12, 24, 12); };
  var c40Palace = (S, x, y, w, col) => { S.fillStyle = col; S.fillRect(x - w * 0.42, y - w * 0.16, w * 0.84, w * 0.16); for (let k = 0; k < 2; k++) { const ww = w * (1 - k * 0.3), yy = y - w * 0.16 - k * w * 0.13; S.beginPath(); S.moveTo(x - ww / 2 - 14, yy + 6); S.quadraticCurveTo(x, yy - w * 0.16, x + ww / 2 + 14, yy + 6); S.lineTo(x + ww / 2, yy + 10); S.lineTo(x - ww / 2, yy + 10); S.closePath(); S.fill(); if (k === 0) S.fillRect(x - ww * 0.33, yy - w * 0.1, ww * 0.66, w * 0.1); } };
  var c40Ship = (S, x, y, s, col, tilt) => { S.save(); S.translate(x, y); S.scale(s, s); if (tilt) S.rotate(tilt); S.fillStyle = col; S.strokeStyle = col; S.beginPath(); S.moveTo(-70, -6); S.lineTo(70, -6); S.lineTo(54, 16); S.lineTo(-58, 16); S.closePath(); S.fill(); S.lineWidth = 3; for (let i = -1; i <= 1; i++) { S.beginPath(); S.moveTo(i * 34, -6); S.lineTo(i * 34, -74 + Math.abs(i) * 14); S.stroke(); S.fillRect(i * 34 - 20, -62 + Math.abs(i) * 14, 40, 22); } S.fillRect(-10, -22, 26, 16); S.restore(); };
  var c40Gatling = (S, x, y, s, flash) => { S.save(); S.translate(x, y); S.scale(-s, s); S.strokeStyle = "#0b0f1a"; S.fillStyle = "#0b0f1a"; S.lineCap = "round"; S.lineWidth = 5; S.beginPath(); S.arc(-8, -18, 20, 0, TAU); S.stroke(); for (let i = 0; i < 6; i++) { S.lineWidth = 2; S.beginPath(); S.moveTo(-8, -18); S.lineTo(-8 + Math.cos(i * 1.047) * 20, -18 + Math.sin(i * 1.047) * 20); S.stroke(); } S.fillRect(-6, -44, 22, 14); for (let i = 0; i < 4; i++) S.fillRect(14, -43 + i * 3.4, 46, 2.2); S.lineWidth = 4; S.beginPath(); S.moveTo(-8, -18); S.lineTo(-44, 0); S.stroke(); if (flash) { S.globalCompositeOperation = "lighter"; S.fillStyle = "#fde68a"; S.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785, r = i % 2 ? 9 : 24; S.lineTo(66 + Math.cos(a) * r, -38 + Math.sin(a) * r); } S.closePath(); S.fill(); } S.restore(); };
  var c40Ground = (S, y, col) => { S.fillStyle = col; S.fillRect(0, y, C40_W, C40_H - y); };
  // ── 컷신 대본: shots[{ d(ms), cap(자막), draw(S, t초, u 0~1), sfx[[초, 이름, 옵션]], shake(t, u) }]
  var R40_CINE = {
    // STAGE 5 오프닝 — 궁예의 폭정 → 왕건 추대(918 고려 건국) → 후백제 견훤
    gungye: { shots: [
      { d: 5200, cap: "918년 철원 — 스스로 미륵이라 칭한 궁예의 폭정이 이어졌다. 사람들은 숨을 죽였다.", sfx: [[0.1, "bossRoar", { v: 0.6, r: 0.8 }]], draw: (S, t, u) => {
        c40Sky(S, "#1a0508", "#4c0519"); c40Palace(S, 480, 400, 520, "#0b0306"); c40Ground(S, 400, "#12060a");
        for (let i = 0; i < 4; i++) c40Disc(S, 220 + i * 175, 300 + Math.sin(t * 9 + i) * 3, 16 + Math.sin(t * 13 + i * 2) * 4, "#f97316", 0.55);
        c40Fig(S, 480, 330, 1.9, { col: "#020617", hat: "crown", patch: true, cloth: "#7f1d1d", pose: "point" });
        c40Crowd(S, 150, 810, 470, 9, 1.05, { col: "#020617", pose: "bow", k: 0.7 }, 5);
        c40Crowd(S, 90, 870, 520, 8, 1.3, { col: "#000", pose: "bow", k: 0.8 }, 9);
        c40Title(S, "태봉 · 철원", 60, 30, "#fecaca", c40U(t, 0.3, 1.2) * 0.9);
      } },
      { d: 5600, cap: "장수 홍유 · 배현경 · 신숭겸 · 복지겸이 왕건을 왕으로 추대했다. 궁예는 쫓겨나고, 새 나라 '고려'가 섰다(918).", sfx: [[0.2, "missionGong", { v: 0.8 }], [1.4, "levelup", { v: 0.6 }]], draw: (S, t, u) => {
        c40Sky(S, "#1e1b4b", "#f59e0b"); c40Disc(S, 480, 420 - u * 90, 150, "#fde68a", 0.5); c40Hill(S, 380, 26, "#1c1917", 1.2); c40Ground(S, 430, "#0c0a09");
        c40Fig(S, 860 + u * 120, 424, 0.8, { col: "#0c0a09", hat: "crown", pose: "run" });
        c40Fig(S, 480, 430 - c40U(t, 0.4, 1.6) * 26, 2.1, { col: "#0b0f1a", hat: "helmet", cloth: "#1d4ed8", pose: "sword" });
        for (let i = 0; i < 4; i++) c40Fig(S, 300 + i * 120 + (i > 1 ? 60 : -60), 440, 1.45, { col: "#0b0f1a", hat: "helmet", pose: "arms", flip: i > 1 });
        c40Flag(S, 660, 440, 120, 70, "#fbbf24", "고려", t, "#7c2d12", 210);
        c40Title(S, "918 · 고려 건국", 70, 38, "#fde68a", c40U(t, 0.8, 1.8));
      } },
      { d: 5600, cap: "그러나 남쪽에는 후백제의 견훤이 버티고 있었다. 후삼국 통일의 길 — 공산 · 고창 · 그리고 일리천으로!", sfx: [[0.3, "warHorn", { v: 0.9, r: 0.9 }]], draw: (S, t, u) => {
        c40Sky(S, "#0f172a", "#7c2d12"); c40Hill(S, 330, 34, "#1c1917", 3.1); c40Ground(S, 420, "#0c0a09");
        c40Crowd(S, 560, 940, 400, 12, 0.7, { col: "#0c0a09", pose: "spear", flip: true }, 2);
        c40Flag(S, 620, 410, 96, 56, "#b91c1c", "후백제", t, "#fef2f2", 170);
        c40Fig(S, 740 - u * 40, 470, 2.5, { col: "#020617", hat: "horn", cloth: "#450a0a", pose: "spear", flip: true });
        c40Fig(S, 200, 470, 1.9, { col: "#0b0f1a", hat: "helmet", cloth: "#1d4ed8", pose: "sword" });
        c40Title(S, "공 → 고 → 훤 · 신 → 일", 64, 40, "#fde68a", c40U(t, 1.2, 2.4));
        c40Title(S, "927      930      935      936", 104, 22, "#fef3c7", c40U(t, 1.8, 3) * 0.9);
      } }
    ] },
    // STAGE 5 엔딩 — 936 일리천 → 고려 건국! 후삼국 통일!
    goryeo: { shots: [
      { d: 4800, cap: "936년 일리천 — 신검의 후백제군이 무너졌다. 고려로 귀부한 견훤이 그 싸움을 지켜보았다.", sfx: [[0.2, "ko", { v: 0.6 }]], draw: (S, t, u) => {
        c40Sky(S, "#312e81", "#b45309"); c40Hill(S, 350, 22, "#1c1917", 0.4); c40Ground(S, 430, "#0c0a09");
        for (let i = 0; i < 5; i++) c40Flag(S, 90 + i * 70, 440, 50, 34, "#fbbf24", null, t + i, null, 120 + (i % 2) * 20);
        c40Fig(S, 380, 468, 2.0, { col: "#0b0f1a", hat: "helmet", cloth: "#1d4ed8", pose: "stand" });
        c40Fig(S, 610, 470, 1.8, { col: "#020617", hat: "horn", cloth: "#450a0a", pose: "kneel", flip: true });
        c40Crowd(S, 700, 930, 470, 6, 1.0, { col: "#020617", pose: "kneel", flip: true }, 4);
      } },
      { d: 6400, cap: "고려 건국! 후삼국 통일! — 918년 왕건이 세운 고려가 936년 마침내 세 나라를 하나로 모았다. [공-고-훤-신-일]", sfx: [[0.1, "missionGong", { v: 1 }], [0.9, "levelup", { v: 0.8 }], [1.6, "warHorn", { v: 0.7, r: 1.2 }]], draw: (S, t, u) => {
        c40Sky(S, "#1e3a8a", "#fbbf24"); const sy = 430 - c40U(t, 0, 3.2) * 190;
        S.save(); S.globalAlpha = 0.25; S.strokeStyle = "#fef3c7"; S.lineWidth = 10; for (let i = 0; i < 14; i++) { const a = i * 0.449 + t * 0.12; S.beginPath(); S.moveTo(480 + Math.cos(a) * 130, sy + Math.sin(a) * 130); S.lineTo(480 + Math.cos(a) * 700, sy + Math.sin(a) * 700); S.stroke(); } S.restore();
        c40Disc(S, 480, sy, 120, "#fef3c7", 0.95); c40Palace(S, 480, 440, 420, "#0c0a09"); c40Ground(S, 438, "#0c0a09");
        c40Crowd(S, 80, 880, 500, 11, 1.25, { col: "#020617", pose: "arms" }, 6);
        for (let i = 0; i < 26; i++) c40Disc(S, c40Rnd(i, 1) * C40_W, (c40Rnd(i, 2) * 300 + t * 40 * (0.5 + c40Rnd(i, 3))) % 320, 2.4, "#fde68a", 0.8);
        c40Title(S, "고려 건국! 후삼국 통일!", 150, 62, "#fde047", c40U(t, 0.6, 1.5));
        c40Title(S, "918 → 936", 220, 34, "#fffbeb", c40U(t, 1.5, 2.4));
      } }
    ] },
    // STAGE 6 엔딩 1 — 아지발도의 기습(1380 황산)
    ajibaldo: { shots: [
      { d: 4600, cap: "개경을 되찾은 바로 그 순간 — 등 뒤에서 붉은 가면의 왜장 아지발도가 덮쳐 왔다!", sfx: [[1.9, "alarm", { v: 0.9 }], [2.1, "bossRoar", { v: 0.9, r: 1.1 }]], shake: (t) => t > 2 && t < 2.9 ? 16 : 0, draw: (S, t, u) => {
        c40Sky(S, "#0b1020", "#7f1d1d"); for (let i = 0; i < 7; i++) c40Disc(S, 80 + i * 140, 400 + Math.sin(t * 5 + i) * 6, 60, "#ea580c", 0.16); c40Ground(S, 430, "#0a0a0a");
        c40Fig(S, 760, 470, 1.7, { col: "#020617", hat: "horn", pose: "fall" });
        c40Fig(S, 520, 470, 1.9, { col: "#0b0f1a", hat: "helmet", cloth: "#334155", pose: t < 2 ? "sword" : "stand" });
        const a = c40U(t, 2, 2.5); if (a > 0) { c40Fig(S, -120 + a * 400, 474, 2.5, { col: "#000", hat: "horn", mask: "#dc2626", cloth: "#450a0a", pose: "spear" }); c40Fade(S, (1 - c40U(t, 2, 2.6)) * 0.7, "#dc2626"); }
      } },
      { d: 5200, cap: "1380년 황산 — 절체절명의 순간, 멀리 언덕 위에서 이성계가 활시위를 당긴다…", sfx: [[0.4, "breath", { v: 0.8 }], [2.6, "guardUp", { v: 0.6 }]], draw: (S, t, u) => {
        c40Sky(S, "#020617", "#1e293b"); c40Disc(S, 760, 110, 54, "#e2e8f0", 0.9); c40Hill(S, 250, 30, "#0b1220", 5.2); c40Ground(S, 440, "#050505");
        c40Fig(S, 800, 226, 0.75, { col: "#000", hat: "helmet", pose: "aim", flip: true, pull: c40U(t, 1, 3.6) });
        c40Fig(S, 430, 476, 1.9, { col: "#0b0f1a", hat: "helmet", cloth: "#334155", pose: "kneel" });
        c40Fig(S, 250, 478, 2.6, { col: "#000", hat: "horn", mask: "#dc2626", cloth: "#450a0a", pose: "spear", lean: 0.12 });
        S.save(); S.globalAlpha = 0.35 + Math.sin(t * 6) * 0.2; S.strokeStyle = "#fca5a5"; S.setLineDash([10, 12]); S.lineWidth = 2; S.beginPath(); S.moveTo(770, 150); S.lineTo(262, 268); S.stroke(); S.restore();
      } }
    ] },
    snipe_hit: { shots: [
      { d: 2800, cap: "쐐애액 —", sfx: [[0.05, "shot", { v: 1 }], [0.3, "killcam", { v: 0.9 }]], draw: (S, t, u) => {
        c40Sky(S, "#020617", "#0f172a"); const ax = 120 + Math.pow(u, 0.85) * 640;
        S.save(); S.strokeStyle = "#e2e8f0"; for (let i = 0; i < 26; i++) { S.globalAlpha = 0.12 + c40Rnd(i, 4) * 0.25; S.lineWidth = 1 + c40Rnd(i, 5) * 2; const y = c40Rnd(i, 1) * C40_H, x = (c40Rnd(i, 2) * C40_W - t * 900 * (0.5 + c40Rnd(i, 3))) % C40_W; S.beginPath(); S.moveTo(x < 0 ? x + C40_W : x, y); S.lineTo((x < 0 ? x + C40_W : x) + 90, y); S.stroke(); } S.restore();
        c40Disc(S, 850, 270, 74 - u * 6, "#0b0f1a", 1); c40Disc(S, 858, 276, 52, "#dc2626", 1); S.fillStyle = "#0b0f1a"; S.fillRect(836, 262, 12, 6); S.fillRect(868, 262, 12, 6);
        c40Arrow(S, ax, 270 + Math.sin(u * 3.1) * -14, 0, 120, "#f8fafc");
        c40Fade(S, c40U(t, 2.45, 2.75) * 0.95, "#fff");
      } },
      { d: 5600, cap: "이성계의 화살이 투구를 벗기자, 이지란의 화살이 아지발도를 꿰뚫었다 — 황산대첩(1380)! 왜구는 무너졌다.", sfx: [[0.05, "crit", { v: 1 }], [0.15, "megaCrash", { v: 0.7 }], [1.2, "ko", { v: 0.8 }]], shake: (t) => t < 0.5 ? 14 : 0, draw: (S, t, u) => {
        c40Sky(S, "#0b1020", "#7c2d12"); c40Disc(S, 760, 110, 54, "#e2e8f0", 0.9); c40Ground(S, 440, "#050505");
        const f = c40U(t, 0.2, 1.4);
        c40Fig(S, 300, 478, 2.5, { col: "#000", hat: f > 0.3 ? null : "horn", cloth: "#450a0a", pose: f > 0.6 ? "fall" : "stand", lean: -f * 0.5 });
        for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.5, r = f * (120 + i * 26); S.save(); S.translate(310 + Math.cos(a) * r, 250 + Math.sin(a) * r + f * f * 150); S.rotate(t * 5 + i); S.fillStyle = i % 2 ? "#dc2626" : "#7f1d1d"; S.beginPath(); S.moveTo(0, -12); S.lineTo(11, 8); S.lineTo(-10, 9); S.closePath(); S.fill(); S.restore(); }
        c40Arrow(S, 330, 262, Math.PI, 90, "#f8fafc");
        c40Fig(S, 520, 476, 1.9, { col: "#0b0f1a", hat: "helmet", cloth: "#334155", pose: f > 0.5 ? "sword" : "kneel" });
        c40Fade(S, (1 - c40U(t, 0, 0.5)) * 0.9, "#fff");
        c40Title(S, "황산대첩 · 1380", 70, 40, "#fde68a", c40U(t, 1.6, 2.6));
      } }
    ] },
    snipe_dodge: { shots: [
      { d: 6000, cap: "화살은 빗나갔다! 그러나 몸을 날려 창끝을 피한 순간, 이성계의 다음 화살이 투구를 벗기고 이지란의 화살이 아지발도를 쓰러뜨렸다 — 황산대첩(1380).", sfx: [[0.1, "swing", { v: 0.9 }], [1.6, "shot", { v: 1 }], [1.9, "crit", { v: 0.9 }], [2.6, "ko", { v: 0.7 }]], shake: (t) => t > 1.9 && t < 2.3 ? 10 : 0, draw: (S, t, u) => {
        c40Sky(S, "#0b1020", "#7c2d12"); c40Disc(S, 760, 110, 54, "#e2e8f0", 0.9); c40Ground(S, 440, "#050505");
        const f = c40U(t, 1.9, 3);
        c40Arrow(S, 60 + c40U(t, 0, 0.5) * 1000, 190, 0.05, 90, "#94a3b8");
        c40Fig(S, 300, 478, 2.5, { col: "#000", hat: f > 0.2 ? null : "horn", mask: f > 0.2 ? null : "#dc2626", cloth: "#450a0a", pose: f > 0.6 ? "fall" : "spear" });
        c40Fig(S, 470 + c40U(t, 0.1, 0.8) * 150, 476, 1.9, { col: "#0b0f1a", hat: "helmet", cloth: "#334155", pose: t < 1 ? "run" : "kneel" });
        if (t > 1.6 && t < 2.05) c40Arrow(S, 900 - c40U(t, 1.6, 1.95) * 580, 250, Math.PI, 90, "#f8fafc");
        c40Title(S, "아슬아슬 회피!", 70, 40, "#fca5a5", c40U(t, 0.2, 0.8) * (1 - c40U(t, 1.5, 1.9)));
        c40Title(S, "황산대첩 · 1380", 70, 40, "#fde68a", c40U(t, 3, 3.8));
      } }
    ] },
    // STAGE 6 → 7 — 위화도 회군(1388) → 조선 건국(1392)
    wihwado: { shots: [
      { d: 6000, cap: "1388년 — 요동 정벌에 나선 이성계는 압록강 위화도에서 군대를 돌렸다(위화도 회군). '작은 나라가 큰 나라를 칠 수 없다' — 4불가론.", sfx: [[0.2, "warHorn", { v: 0.7, r: 0.8 }]], draw: (S, t, u) => {
        c40Sky(S, "#0f172a", "#334155"); c40Hill(S, 300, 20, "#111827", 2.2); S.fillStyle = "#1e3a5f"; S.fillRect(0, 330, C40_W, 70); c40Hill(S, 395, 8, "#0b0f14", 0.9); c40Ground(S, 430, "#0a0a0a");
        const turn = t > 2.6;
        c40Crowd(S, 120, 640, 470, 9, 1.05, { col: "#020617", hat: "helmet", pose: "spear", flip: turn }, 3);
        c40Fig(S, 760, 474, 2.2, { col: "#000", hat: "helmet", cloth: "#1e293b", pose: "point", flip: turn });
        c40Flag(S, 700, 470, 70, 44, "#e2e8f0", null, t, null, 170);
        c40Weather(S, t, 90, "rain", "#cbd5e1");
        c40Title(S, "위화도 회군 · 1388", 70, 40, "#e2e8f0", c40U(t, 2.6, 3.6));
      } },
      { d: 6200, cap: "1392년 이성계는 새 나라 조선을 세웠다. 1394년 한양 천도 — 이제 STAGE 7, 조선의 시대로!", sfx: [[0.2, "missionGong", { v: 0.9 }], [1.2, "levelup", { v: 0.7 }]], draw: (S, t, u) => {
        c40Sky(S, "#1e3a8a", "#fb923c"); c40Disc(S, 480, 400 - c40U(t, 0, 3) * 150, 100, "#fef3c7", 0.95); c40Hill(S, 300, 60, "#111827", 4.4); c40Palace(S, 480, 440, 460, "#0b0f1a"); c40Ground(S, 438, "#0b0f1a");
        c40Crowd(S, 120, 840, 500, 9, 1.2, { col: "#020617", hat: "gat", pose: "stand" }, 8);
        c40Title(S, "조선 건국 · 1392", 120, 60, "#fde047", c40U(t, 0.8, 1.8));
        c40Title(S, "1394 한양 천도", 180, 30, "#fffbeb", c40U(t, 1.8, 2.8));
      } }
    ] },
    // STAGE 7 엔딩 — 병자호란 · 삼전도(1637)
    samjeondo: { shots: [
      { d: 5400, cap: "용골대를 꺾었지만 — 남한산성은 40여 일째 청의 대군에 겹겹이 에워싸여 있었다(1636 병자호란).", sfx: [[0.2, "warHorn", { v: 0.6, r: 0.7 }]], draw: (S, t, u) => {
        c40Sky(S, "#1e293b", "#94a3b8"); c40Hill(S, 290, 46, "#334155", 1.7); c40Fort(S, 340, 300, 280, 44, "#0f172a"); c40Hill(S, 400, 16, "#e2e8f0", 0.6); c40Ground(S, 440, "#cbd5e1");
        for (let i = 0; i < 12; i++) c40Flag(S, 50 + i * 78, 452 + (i % 3) * 16, 34, 24, i % 2 ? "#1d4ed8" : "#b91c1c", null, t + i * 0.7, null, 90);
        c40Crowd(S, 40, 920, 500, 14, 0.9, { col: "#0f172a", hat: "helmet", pose: "spear" }, 11);
        c40Weather(S, t, 120, "snow", "#f8fafc");
      } },
      { d: 7600, cap: "1637년 1월 삼전도 — 인조는 청 태종 앞에서 세 번 절하고 아홉 번 머리를 조아렸다(삼배구고두례).", sfx: [[1.55, "thudHit2", { v: 1 }], [1.6, "stomp", { v: 0.9 }], [3.35, "thudHit2", { v: 1 }], [3.4, "stomp", { v: 0.9 }], [5.15, "megaCrash", { v: 0.9 }], [5.2, "stomp", { v: 1 }]], shake: (t) => { let a = 0; for (let k = 0; k < 3; k++) { const d = t - (1.6 + k * 1.8); if (d > 0 && d < 0.35) a = 18 * (1 - d / 0.35); } return a; }, draw: (S, t, u) => {
        c40Sky(S, "#334155", "#cbd5e1"); c40Ground(S, 420, "#e5e7eb");
        S.fillStyle = "#1f2937"; for (let k = 0; k < 4; k++) S.fillRect(600 + k * 26, 420 - (k + 1) * 34, 330 - k * 26, 34);
        S.fillStyle = "#b45309"; S.fillRect(690, 180, 190, 14); S.fillRect(700, 194, 6, 92); S.fillRect(864, 194, 6, 92);
        c40Fig(S, 786, 284, 1.8, { col: "#020617", hat: "crown", cloth: "#a16207", pose: "stand", flip: true });
        c40Crowd(S, 620, 930, 300, 5, 0.95, { col: "#0f172a", hat: "helmet", pose: "spear", flip: true }, 13);
        let k = 0, n = 0; for (let i = 0; i < 3; i++) { const d = t - (0.8 + i * 1.8); if (d > 0) { k = Math.max(k, d < 0.8 ? c40E(d / 0.8) : d < 1.5 ? 1 - c40E((d - 0.8) / 0.7) : 0); if (d > 0.8) n = i + 1; } }
        c40Fig(S, 330, 476, 2.2, { col: "#0b0f1a", hat: "crown", cloth: "#1d4ed8", pose: "bow", k });
        c40Crowd(S, 60, 250, 500, 4, 1.2, { col: "#111827", hat: "gat", pose: "bow", k: 0.6 }, 15);
        for (let i = 0; i < n * 9; i++) c40Disc(S, 448 + (c40Rnd(i, 1) - 0.5) * 90, 470 + c40Rnd(i, 2) * 26, 2 + c40Rnd(i, 3) * 5, "#b91c1c", 0.75);
        for (let i = 0; i < 3; i++) { const d = t - (1.6 + i * 1.8); if (d > 0 && d < 0.7) c40Title(S, "쿵!", 380 - d * 60, 64, "#b91c1c", 1 - d / 0.7, 470 + (c40Rnd(i, 9) - 0.5) * 60); }
        c40Weather(S, t, 70, "snow", "#f8fafc");
      } },
      { d: 5600, cap: "조선은 청과 군신 관계를 맺었고, 수많은 백성이 끌려갔다. 이 아픔을 새기고 — 다음 시대로.", sfx: [[0.3, "buddhaBell", { v: 0.6, r: 0.7 }]], draw: (S, t, u) => {
        c40Sky(S, "#020617", "#1e293b"); c40Ground(S, 440, "#0b1220");
        c40Crowd(S, 100, 860, 480, 10, 1.0, { col: "#000", pose: "stand", flip: true, lean: 0.12 }, 21);
        c40Weather(S, t, 80, "snow", "#94a3b8");
        c40Title(S, "삼전도의 굴욕 · 1637", 200, 54, "#e2e8f0", c40U(t, 0.6, 1.8));
        c40Fade(S, c40U(t, 4.6, 5.6), "#000");
      } }
    ] },
    // STAGE 8 엔딩 — 우금치(1894. 11) 기관총
    gatling: { shots: [
      { d: 5200, cap: "1894년 11월 공주 우금치 — 농민군은 죽창을 들고 고개를 향해 몇 번이고 돌격했다.", sfx: [[0.2, "warHorn", { v: 0.8 }]], draw: (S, t, u) => {
        c40Sky(S, "#3f3f46", "#a8a29e"); S.fillStyle = "#292524"; S.beginPath(); S.moveTo(0, C40_H); S.lineTo(0, 470); S.lineTo(C40_W, 210); S.lineTo(C40_W, C40_H); S.closePath(); S.fill();
        for (let i = 0; i < 12; i++) { const fx = ((i * 83 + t * 70) % 760) + 40; c40Fig(S, fx, 470 - fx * 0.27 + 6, 1.05, { col: "#1c1917", cloth: "#f5f5f4", band: "#f8fafc", pose: "run", weapon: true }); }
        c40Flag(S, 300 + t * 30, 470 - (300 + t * 30) * 0.27, 110, 54, "#f5f5f4", "보국안민", t, "#1c1917", 170);
        for (let i = 0; i < 5; i++) c40Disc(S, 820 + i * 30, 190 - i * 8 - t * 6, 30 + i * 6, "#57534e", 0.35);
      } },
      { d: 7200, cap: "고개 위 일본군의 기관총이 불을 뿜었다. 신식 무기 앞에 농민군은 수없이 쓰러졌다.", sfx: [[0.3, "gunRifle", { v: 0.9 }], [0.5, "gunRifle", { v: 0.9 }], [0.7, "gunRifle", { v: 0.9 }], [0.9, "gunRifle", { v: 0.9 }], [1.1, "gunRifle", { v: 0.9 }], [1.3, "gunRifle", { v: 0.9 }], [1.5, "gunRifle", { v: 0.9 }], [1.7, "gunRifle", { v: 0.9 }], [1.9, "gunRifle", { v: 0.9 }], [2.1, "gunRifle", { v: 0.9 }], [2.35, "gunRifle", { v: 0.9 }], [2.6, "gunRifle", { v: 0.9 }], [2.85, "gunRifle", { v: 0.9 }], [3.1, "gunRifle", { v: 0.9 }], [3.4, "gunRifle", { v: 0.9 }], [3.7, "gunRifle", { v: 0.9 }], [4.0, "gunRifle", { v: 0.9 }], [4.4, "gunRifle", { v: 0.8 }], [4.9, "gunRifle", { v: 0.7 }], [5.5, "gunRifle", { v: 0.6 }]], shake: (t) => t > 0.3 && t < 5.6 ? 5 : 0, draw: (S, t, u) => {
        c40Sky(S, "#27272a", "#78716c"); S.fillStyle = "#1c1917"; S.beginPath(); S.moveTo(0, C40_H); S.lineTo(0, 480); S.lineTo(C40_W, 230); S.lineTo(C40_W, C40_H); S.closePath(); S.fill();
        const firing = t > 0.3 && t < 5.6, flash = firing && Math.floor(t * 12) % 2 === 0;
        c40Gatling(S, 850, 262, 1.5, flash); c40Fig(S, 900, 268, 1.1, { col: "#0b0f1a", hat: "kepi", pose: "gun", flip: true }); c40Fig(S, 930, 262, 1.1, { col: "#0b0f1a", hat: "kepi", pose: "stand", flip: true });
        if (firing) { S.save(); S.strokeStyle = "#fde68a"; S.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = 2.78 + Math.sin(t * 2.2 + i * 0.7) * 0.22 + i * 0.03; S.globalAlpha = 0.35 + c40Rnd(Math.floor(t * 20) + i, 1) * 0.5; S.beginPath(); S.moveTo(760, 204); S.lineTo(760 + Math.cos(a) * 760, 204 + Math.sin(a) * 760); S.stroke(); } S.restore(); c40Fade(S, flash ? 0.07 : 0, "#fde68a"); }
        for (let i = 0; i < 14; i++) { const fx = 70 + i * 48 + (i % 2) * 10, fy = 480 - fx * 0.26 + 4, down = t > 0.6 + c40Rnd(i, 3) * 4.6; c40Fig(S, fx + (down ? 0 : Math.sin(t * 6 + i) * 4), fy, 1.05, { col: "#1c1917", cloth: "#f5f5f4", band: "#f8fafc", pose: down ? "fall" : "run", weapon: !down }); }
      } },
      { d: 7600, cap: "전봉준은 끝까지 싸웠지만 농민군은 흩어졌다. 그는 그해 12월 순창에서 붙잡혀 이듬해(1895) 처형되었다. 사람들은 그를 '녹두장군'이라 부르며 오래도록 기억했다.", sfx: [[0.4, "buddhaBell", { v: 0.6, r: 0.8 }]], draw: (S, t, u) => {
        c40Sky(S, "#1c1917", "#57534e"); c40Hill(S, 400, 18, "#0c0a09", 2.8); c40Ground(S, 450, "#0c0a09");
        for (let i = 0; i < 11; i++) c40Fig(S, 60 + i * 86 + (i % 2) * 20, 478 + (i % 3) * 14, 1.0, { col: "#000", cloth: "#d6d3d1", pose: "fall", flip: i % 2 === 0 });
        const kn = t > 3.6;
        c40Fig(S, 480, 470, 2.2, { col: "#0b0f1a", cloth: "#f5f5f4", band: "#f8fafc", pose: kn ? "kneel" : "carry" });
        if (!kn) c40Flag(S, 480 + 2.2 * 19.4, 470 - 2.2 * 20, 120, 60, "#f5f5f4", "보국안민", t, "#1c1917", 2.2 * 96 + 60);
        c40Weather(S, t, 60, "petal", "#f5f5f4");
        c40Title(S, "우금치 · 1894", 90, 44, "#e7e5e4", c40U(t, 1, 2.2));
        c40Fade(S, c40U(t, 6.4, 7.6), "#000");
      } }
    ] },
    // STAGE 9 중간 — 신미양요(1871) 수자기 피탈
    sujagi: { shots: [
      { d: 5600, cap: "1871년 신미양요 — 강화도 광성보. 어재연 장군과 조선군은 끝까지 물러서지 않았다.", sfx: [[0.6, "bombBlast", { v: 0.7 }], [2.2, "bombBlast", { v: 0.6, r: 0.9 }], [3.8, "bombBlast", { v: 0.7 }]], shake: (t) => (t > 0.6 && t < 0.9) || (t > 2.2 && t < 2.5) || (t > 3.8 && t < 4.1) ? 9 : 0, draw: (S, t, u) => {
        c40Sky(S, "#0f172a", "#b45309"); S.fillStyle = "#1e3a5f"; S.fillRect(0, 360, C40_W, 180); c40Ship(S, 760, 372, 1.25, "#020617"); c40Ship(S, 900, 350, 0.8, "#0b1220");
        S.fillStyle = "#0c0a09"; S.beginPath(); S.moveTo(0, C40_H); S.lineTo(0, 330); S.lineTo(360, 330); S.lineTo(430, C40_H); S.closePath(); S.fill(); c40Fort(S, 40, 330, 300, 46, "#0c0a09");
        c40Flag(S, 190, 286, 150, 120, "#fde68a", "帥", t, "#0b0f1a", 250);
        c40Fig(S, 110, 286, 1.3, { col: "#000", hat: "helmet", pose: "sword" }); c40Crowd(S, 230, 330, 286, 3, 0.9, { col: "#000", hat: "gat", pose: "spear" }, 4);
        for (let i = 0; i < 3; i++) { const d = t - (0.3 + i * 1.6); if (d > 0 && d < 0.9) { const k = d / 0.9; c40Disc(S, 700 - k * 440, 330 - Math.sin(k * Math.PI) * 150, 6, "#0b0f1a", 1); } if (d > 0.3 && d < 0.8) c40Disc(S, 250 + i * 20, 300, 50 * (d - 0.3) / 0.5 + 10, "#f97316", 0.7 - (d - 0.3)); }
      } },
      { d: 6400, cap: "광성보는 함락되고, 장군의 깃발 '수자기(帥字旗)'는 미군에게 빼앗겨 바다를 건너갔다.", sfx: [[1.0, "megaCrash", { v: 0.7 }], [1.3, "ko", { v: 0.7 }]], draw: (S, t, u) => {
        c40Sky(S, "#1c1917", "#7c2d12"); S.fillStyle = "#1e3a5f"; S.fillRect(0, 360, C40_W, 180); c40Ship(S, 800, 372, 1.25, "#020617");
        S.fillStyle = "#0c0a09"; S.beginPath(); S.moveTo(0, C40_H); S.lineTo(0, 330); S.lineTo(360, 330); S.lineTo(430, C40_H); S.closePath(); S.fill(); c40Fort(S, 40, 330, 300, 46, "#0c0a09");
        c40Fig(S, 120, 288, 1.3, { col: "#000", hat: "helmet", pose: "fall" });
        const fall = c40U(t, 0.4, 1.3), carry = c40U(t, 2, 5.6);
        if (carry <= 0) { S.save(); S.translate(190, 286); S.rotate(fall * 1.35); c40Flag(S, 0, 0, 150, 120, "#fde68a", "帥", t * (1 - fall), "#0b0f1a", 250); S.restore(); }
        else { const cx = 330 + carry * 420, cy = 330 + carry * 30; c40Fig(S, cx - 46, cy + 40, 1.2, { col: "#020617", hat: "kepi", pose: "run", flip: false }); c40Fig(S, cx + 46, cy + 40, 1.2, { col: "#020617", hat: "kepi", pose: "run" }); S.fillStyle = "#fde68a"; S.fillRect(cx - 50, cy - 46, 100, 62); c40Title(S, "帥", cy - 14, 46, "#0b0f1a", 1, cx); }
        c40Crowd(S, 250, 340, 286, 3, 0.95, { col: "#020617", hat: "kepi", pose: "gun", flip: true }, 6);
      } },
      { d: 7200, cap: "나라의 문은 억지로 열렸고(1876 강화도 조약), 끝내 주권마저 빼앗겼다(1910). 수자기는 136년 뒤인 2007년에야 장기 대여로 돌아왔다. — 그러나 독립군이 일어선다. 봉오동으로!", sfx: [[0.3, "buddhaBell", { v: 0.6, r: 0.7 }], [4.6, "warHorn", { v: 0.8, r: 1.1 }]], draw: (S, t, u) => {
        c40Sky(S, "#020617", "#0f172a"); S.fillStyle = "#0b1b2e"; S.fillRect(0, 380, C40_W, 160);
        c40Ship(S, 520 + t * 22, 384 - t * 3, Math.max(0.3, 0.9 - t * 0.08), "#000");
        const L = ["1876 강화도 조약", "1905 을사늑약", "1910 국권 피탈"]; for (let i = 0; i < 3; i++) c40Title(S, L[i], 110 + i * 54, 34, i === 2 ? "#fca5a5" : "#cbd5e1", c40U(t, 0.6 + i * 0.9, 1.4 + i * 0.9) * (1 - c40U(t, 4.2, 5)));
        const r = c40U(t, 4.4, 6); if (r > 0) { c40Disc(S, 160, 400, 260 * r, "#fde68a", 0.18 * r); c40Crowd(S, 60, 420, 520 - r * 26, 6, 1.2, { col: "#000", band: "#f8fafc", pose: "gun" }, 17); c40Title(S, "1920 · 봉오동으로!", 200, 50, "#fde047", c40U(t, 5, 6)); }
      } }
    ] }
  };
