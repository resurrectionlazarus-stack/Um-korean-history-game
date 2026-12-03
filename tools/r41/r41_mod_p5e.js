
  // ═══════════ [R41 P5] P5-E 최종 통합(모듈 범위) — 30장 풀팩 연결 · 컷씬 19장 · 26초 엔딩 / 감사 · 개틀링 난사 · 활시위 · 퀴즈 다양화 ═══════════
  // ── ① 왕건(ST.5): 필살 = 천명 · 고려 개국 대참격(용 배제 — 금 · 청 수묵 파동과 군진 깃발). 견훤이 곁에 있으면 맹호가 뒤를 잇는다(ult2)
  R41_PAL.cheonmyeong = { inkOuter: "#050a16", primary: "#f2c14e", secondary: "#2f6fd6", core: "#fffbeb", pool: ["242,193,78", 0.3] }; // 금 · 청(천명)
  R41_STAGE[5] = Object.assign({}, R41_STAGE[5], { theme: "cheonmyeong" });
  R41_HFX[5] = Object.assign({}, R41_HFX[5], { ult: "r41_ultfx_wanggeon_unify" });
  R41_ULTFX[5] = "wanggeon_unify";
  R40_FX_VIEW.r41_ultfx_wanggeon_unify = 1;
  { // 스테이지 묶음 목록: 필살 둘째 칸(견훤의 맹호)도 받는다 — R41_ULTFX[5] 가 왕건 전용으로 바뀌어 맹호 원화가 목록에서 빠지지 않게
    const fx1 = r41StageFx;
    r41StageFx = (stage) => {
      const H = R41_HFX[stage], L = fx1(stage).slice();
      if (H && H.ult2 && L.indexOf(H.ult2) < 0) L.push(H.ult2);
      if (stage === R41_KWB.stage && L.indexOf(R41_KWB.fx) < 0) L.push(R41_KWB.fx);
      return L;
    };
  }
  // 일섬 이름은 시대 단위 표(SPECIAL_NAME) — 스테이지 단위로 덮는다(왕건 스테이지에서 'AZURE DRAGON!' 이 뜨지 않게)
  var R41_SPECIAL_STAGE = { 5: ["HEAVEN'S MANDATE!", "👑 시공 일섬 — 천명의 금빛 물결!"] };
  var r41SpecialName = () => R41_SPECIAL_STAGE[R39_CUR_STAGE] || null;
  var r41Wg = () => R39_CUR_STAGE === 5;
  var R41_WG_STAT = { roar: 0 };
  var R41_BOW_STAT = { mute: 0 }; // 'sfx_' 녹음 큐(활시위) 재생 수 · 실패(무음) 수
  // ── ② 척준경(ST.6) 전용 컷인(푸른 도깨비불 안광)
  R41_CUTIN[6] = "cheok";
  // ── ③ 김원봉(ST.10 · 내부 10): 낮은 대시 슬라이드 사격(slide) · 4 · 5타 교차 연사(crossfire) — 권총이 그림에 그려진 자세라 덧그리지 않고(리그 null),
  //    총구 섬광 · 탄환 원점은 MANIFEST 의 muz41(손 판독 · [[앞 x, y], [뒤 x, y]])로 잡는다. 총구 FX = 절제된 섬광 · 은빛 탄궤 · 화약 연기(r41_fx_kimwonbong_shot)
  var R41_KWB = { stage: 10, actor: "st11_kimwonbong", fx: "r41_fx_kimwonbong_shot", fxK: 0.36, fxAx: 0.04, slideGhosts: 3, cross: { shots: 8, gap: 2.6, kick: 1.4 } };
  R40_FX_VIEW.r41_fx_kimwonbong_shot = R41_KWB.fxK;
  // 배우 목록: P5 의 R41_GUN_EXTRA(공용 배열)에는 slide 가 없다 → 김원봉에게만 두 자세를 더한다(MANIFEST 에 있을 때만 받는다 · 다른 총기 영웅은 그대로)
  ACTOR_SPEC[R41_KWB.actor].extra = (ACTOR_SPEC[R41_KWB.actor].extra || []).filter((k) => k !== "slide" && k !== "crossfire").concat(["slide", "crossfire"]);
  var R41_MUZ41 = {}; // 배우 → 자세 → [[x, y], [x, y]](원본 512 픽셀)
  var R41_KWB_STAT = { slide: 0, cross: 0, fx: 0, muz41: 0 };
  {
    const om = r41OnManifest;
    r41OnManifest = (man) => {
      om(man);
      const F = man && man.files || {};
      for (const k of Object.keys(F)) {
        const e = F[k], m = e && e.muz41 ? /^assets\/hero\/(.+)_([a-z0-9]+)\.webp$/.exec(k) : null;
        if (m) (R41_MUZ41[m[1]] || (R41_MUZ41[m[1]] = {}))[m[2]] = e.muz41;
      }
    };
  }
  // 그 자세에 그려진 총구(back = 1 이면 뒤쪽 총) → r41MuzzleOf 와 같은 좌표계({ dx: 몸 기준 앞쪽 거리, up: 발에서 위로 }) — 없으면 null
  var r41Muz41 = (A, name, back) => {
    const T = A && (R41_MUZ41[A.name] || typeof r41ActorKey === "function" && R41_MUZ41[r41ActorKey(A)]);
    const M = T && T[name];
    if (!M) return null;
    const P = M[back && M[1] ? 1 : 0], k = A.k || 1;
    const pdx = A.poseDX && A.poseDX[name] || 0, gnd = A.poseGround && A.poseGround[name] || A.groundY;
    return { dx: (P[0] - A.anchorX + pdx) * k, up: (gnd - P[1]) * k, ang: 0, pose: name, back: !!(back && M[1]) };
  };
  // ── ④ 새 전장 배경: 화면 8번 2부(내부 12) 구역 0 · 1 = 병인양요 정족산성 / 2 · 3 = 신미양요 초지진 · 광성보, 화면 10번(내부 9) = 간도 봉오동 · 청산리 협곡
  //    (이름이 "bg_" 로 시작하면 assets/bg/<이름>.webp 그대로 — r40StagePlan 의 경로 규칙을 P5-E 가 넓혔다) · 스테이지 묶음(원화 관문)에 함께 구워진다
  R40_STAGE_ART[12] = Object.assign({}, R40_STAGE_ART[12], { plates: ["bg_st12_byeongin", "bg_st12_byeongin", "bg_st12_shinmi", "bg_st12_shinmi"] });
  R40_STAGE_ART[9] = Object.assign({}, R40_STAGE_ART[9], { plates: ["bg_st09_gando", "bg_st09_gando", "bg_st09_gando", "bg_st09_gando", "bg_st09_gando"] });
  Object.assign(R40_BG_TUNE, { bg_st12_byeongin: [0.14, 0.0, 0.0], bg_st12_shinmi: [0.14, 0.0, 0.0], bg_st09_gando: [0.12, 0.0, 0.0] });
  Object.assign(R33_BG_WEATHER, { bg_st12_byeongin: "GUNSMOKE", bg_st12_shinmi: "GUNSMOKE", bg_st09_gando: "ASH_AND_SNOW" });
  var r41PlatePath = (nm, stage) => nm.indexOf("bg_") === 0 ? `assets/bg/${nm}.webp` : nm.indexOf("st") === 0 && nm.indexOf("_bg_") > 0 ? `assets/bg/${nm}.webp` : `assets/bg/st${String(stage).padStart(2, "0")}_bg_${nm}.webp`;

  // ── ⑤ 컷씬: 오프닝 7 · 엔딩 3 · 중간 서사 6(신숭겸의 최후 + 코드 그림 5편의 원화) · 최종 엔딩(광복 1945 · 12초) + 감사(14초) = 26초
  //    자막은 스테이지 구역 데이터(이름 · 연도)에 있는 사건만 쓴다. 소리는 녹음만(징 · 종 · 나팔 · 함성) — 비프 큐 없음
  var c41Ink = (S, t, title, sub) => { // 원화가 아직 없을 때의 수묵 바탕(코드 그림)
    c40Sky(S, "#05070d", "#1a1712");
    for (let i = 0; i < 5; i++) c40Disc(S, 120 + i * 190, 420 + Math.sin(i * 1.7) * 40, 160, "#000000", 0.18);
    if (title) c40Title(S, title, 230, 46, "#fde68a", c40U(t, 0.4, 1.4));
    if (sub) c40Title(S, sub, 290, 22, "#e2e8f0", c40U(t, 0.9, 1.9));
  };
  var c41Shot = (d, art, cap, sfx, tag, sub) => ({ d, art41: c41Art(art), cap, sfx: sfx || [], over: tag ? c40Tag(tag, sub) : null, draw: (S, t, u) => c41Ink(S, t, tag, sub) });
  // 최종 엔딩 3샷: 11스테이지 주인공 초상이 차례로 겹쳐 지나가고 단비로 끝난다(HUD 초상화 그대로 · MANIFEST 에 있을 때만)
  var R41_FIN_FACES = ["st01", "st02", "st03", "st04", "st05", "st06", "st07", "st08_yangheonsu", "st09", "st10", "st11", "danbi_idle"].map((k) => "assets/ui/portrait_" + k + ".webp");
  var c41Faces = (S, t) => {
    c40Sky(S, "#04060b", "#141a26");
    const L = R41_FIN_FACES.filter((p) => r41Has(p)), n = L.length || 1, per = 3.7 / n;
    for (let i = 0; i < L.length; i++) {
      const a = Math.max(0, Math.min(1, 1 - Math.abs((t - 0.15 - i * per - per / 2) / (per * 0.9))));
      const im = a > 0 ? r41Img(L[i]) : null;
      if (!im) continue;
      const sz = 300 + (i === L.length - 1 ? 40 : 0), x = C40_W / 2 - sz / 2 + (i % 2 ? 26 : -26) * (1 - a), y = 70;
      S.save(); S.globalAlpha = a; S.drawImage(im, x, y, sz, sz); S.restore();
    }
    c40Title(S, "주먹도끼의 그날부터 광복의 새벽까지", 430, 26, "#fde68a", c40U(t, 0.3, 1.2));
  };
  // 감사 컷씬: 검은 먹 바탕 · 섬광 · 흔들림 없음 · 김구 언급 없음
  var R41_TRIBUTE_NAMES = ["안중근", "윤봉길", "홍범도", "김좌진", "김원봉과 의열단", "한국광복군", "전봉준과 동학 농민군", "이순신", "권율과 행주산성의 백성", "김윤후와 처인성의 백성", "강감찬", "서희", "어재연", "양헌수"];
  var c41Black = (S) => { S.fillStyle = "#030303"; S.fillRect(0, 0, C40_W, C40_H); c40Disc(S, C40_W / 2, C40_H / 2, 420, "#1c1917", 0.35); };
  var c41Scroll = (S, t) => {
    c41Black(S);
    const L = R41_TRIBUTE_NAMES.concat(["", "그리고 이름 없이 스러져 간", "수많은 의병과 백성들"]), lh = 44, y0 = C40_H + 10 - t * ((L.length * lh + C40_H * 0.55) / 4.6);
    S.save(); S.font = "800 28px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; S.textAlign = "center"; S.textBaseline = "middle";
    for (let i = 0; i < L.length; i++) {
      const y = y0 + i * lh;
      if (y < -30 || y > C40_H + 30) continue;
      const edge = Math.min(1, Math.min(y, C40_H - y) / 120);
      S.globalAlpha = Math.max(0, edge);
      S.fillStyle = i >= R41_TRIBUTE_NAMES.length ? "#fde68a" : "#e7e5e4";
      S.fillText(L[i], C40_W / 2, y);
    }
    S.restore();
  };
  Object.assign(R40_CINE, {
    // 오프닝(스테이지 첫 장면) — 화면 1 · 7 · 8-1 · 8-2 · 9 · 10 · 11
    open_st01: { shots: [c41Shot(7000, "open_st01", "약 3만 년 전, 금강 가 석장리 — 사람들은 돌을 깨뜨려 만든 주먹도끼를 들고 큰 짐승을 사냥했다. 시공의 첫 장이 열린다.", [[0.3, "warHorn", { v: 0.6, r: 0.8 }]], "구석기 · 석장리", "주먹도끼의 사냥꾼들")] },
    open_st07: { shots: [c41Shot(7000, "open_st07", "1592년 4월 — 왜군이 부산진과 동래성을 무너뜨리고 한양을 향해 밀려왔다. 임진왜란의 시작이다. 그 길목에 권율이 칼을 들고 나선다.", [[0.3, "warHorn", { v: 0.85, r: 0.95 }]], "1592 · 임진왜란", "부산진 · 동래성")] },
    open_st11: { shots: [c41Shot(7000, "open_st11", "1627년 정묘호란, 그리고 1636년 병자호란 — 눈보라 속에 후금과 청의 대군이 압록강을 건너왔다. 남한산성으로 가는 길, 조선의 장수 임경업이 칼을 든다.", [[0.3, "buddhaBell", { v: 0.6, r: 0.85 }]], "1627 · 1636 · 호란", "눈보라 속의 남한산성")] },
    open_st12: { shots: [c41Shot(6000, "open_st12", "1866년 9월, 안개 낀 강화 해협 — 프랑스 함대가 강화도에 들이닥쳤다(병인양요). 조선의 포수들이 화승총에 불을 붙인다.", [[0.3, "warHorn", { v: 0.7, r: 0.85 }]], "1866 · 병인양요", "강화 해협의 포수들")] },
    open_st08: { shots: [c41Shot(7000, "open_st08", "1894년 1월 고부, 그리고 3월 백산 — 탐관오리의 횡포에 맞서 농민들이 일어섰다. '보국안민'의 깃발 아래 녹두장군 전봉준이 앞장선다.", [[0.3, "warCry", { v: 0.6, r: 0.9 }]], "1894 · 동학 농민 운동", "고부 봉기 · 백산 집결")] },
    open_st09: { shots: [c41Shot(7000, "open_st09", "1920년 6월, 간도의 숲 — 홍범도의 대한독립군이 골짜기에 숨어 숨을 죽인다. 삼둔자를 지나 봉오동으로 가는 길이다.", [[0.3, "buddhaBell", { v: 0.6, r: 0.9 }]], "1920 · 간도", "봉오동으로")] },
    open_st10: { shots: [c41Shot(7000, "open_st10", "1919년 김원봉이 의열단을 만들었다. 1932년 윤봉길의 의거, 1940년 한국광복군 창설 — 그리고 1945년, 어둠 속 경성에서 마지막 싸움이 시작된다.", [[0.3, "missionGong", { v: 0.6, r: 0.9 }]], "1919 ~ 1945", "의열단에서 한국광복군까지")] },
    // 스테이지 끝 — 화면 1 · 2 · 3(청해진을 지운 자리: 676 삼국 통일 완수)
    end_st01: { shots: [c41Shot(6000, "end_st01", "빗살무늬 토기를 빚던 마을 위로 새벽이 밝는다. 이제 사람들은 청동을 녹여 새로운 도구를 만들기 시작했다 — 청동기 시대가 다가온다.", [[0.3, "buddhaChime", { v: 0.6 }]], "신석기 → 청동기", "새로운 시대의 새벽")] },
    end_st02: { shots: [c41Shot(6000, "end_st02", "기원전 108년, 왕검성은 끝내 무너졌다. 그러나 고조선 사람들의 이야기는 끝나지 않았다 — 그 땅 위에서 고구려 · 백제 · 신라, 삼국의 시대가 열린다.", [[0.3, "buddhaBell", { v: 0.6 }]], "왕검성 → 삼국", "삼국 시대의 여명")] },
    end_st03: { shots: [c41Shot(6000, "end_st03", "675년 매소성, 676년 기벌포 — 신라는 당나라 군대를 몰아내고 대동강 남쪽의 땅을 지켜 냈다. 마침내 삼국 통일을 이루었다.", [[0.3, "warHorn", { v: 0.8, r: 1.05 }]], "676 · 삼국 통일", "매소성 · 기벌포의 승리")] },
    // ST.5 1막 뒤 — 927 공산 전투: 신숭겸의 최후(왕의 옷을 대신 입고 포위망을 막아선다) → 2막 고창 전투로
    gongsan_sacrifice: { shots: [c41Shot(7000, "cine_gongsan_sacrifice", "927년 공산 — 견훤의 대군에 포위된 왕건. 신숭겸은 왕의 옷을 대신 입고 왕의 자리에 올라 적을 끌어냈다. 왕건은 몸을 피했고, 신숭겸은 그 자리에서 끝까지 싸우다 목숨을 바쳤다.", [[0.3, "buddhaBell", { v: 0.75, r: 0.8 }]], "927 · 공산 전투", "신숭겸의 마지막 싸움")] },
    // 최종 엔딩 · 감사(R41_ENDING[10]) — 합계 26초
    liberation1945: { fin41: true, shots: [
      Object.assign(c41Shot(4000, "liberation_01", "1945년 8월 15일 — 마침내 어둠이 걷히고 광복의 새벽이 열렸다.", [[0.2, "buddhaBell", { v: 0.85 }]], "1945 · 8 · 15", "광복의 새벽")),
      Object.assign(c41Shot(4000, "liberation_02", "빼앗겼던 이름과 말, 그리고 우리의 하늘이 돌아왔다.", [[0.3, "warCry", { v: 0.45, r: 0.85 }]], null, null)),
      { d: 4000, cap: "주먹도끼의 그날부터 광복의 새벽까지 — 이 땅의 시간은 단 한 순간도 멈추지 않았다.", sfx: [], draw: (S, t, u) => c41Faces(S, t) }
    ] },
    tribute: { fin41: true, tribute41: true, shots: [
      { d: 4000, cap: "이 땅을 지켜 내신 모든 조상님과 독립투사들께.", sfx: [], draw: (S, t, u) => { c41Black(S); c40Title(S, "이 땅을 지켜 내신 모든 조상님과 독립투사들께", C40_H / 2, 30, "#f5f5f4", c40U(t, 0.4, 1.6)); } },
      { d: 5000, cap: R41_TRIBUTE_NAMES.join(" · ") + " — 그리고 이름 없이 스러져 간 수많은 의병과 백성들.", sfx: [], draw: (S, t, u) => c41Scroll(S, t) },
      { d: 5000, art41: c41Art("tribute_taegeuk"), cap: "그분들의 피와 눈물 덕분에 오늘 우리가 이토록 눈부시게 발전한 대한민국에서 웃으며 살아가고 있습니다. 결코 잊지 않겠습니다. 진심으로 감사합니다.", sfx: [], draw: (S, t, u) => { c41Black(S); c40Title(S, "결코 잊지 않겠습니다", C40_H / 2 - 20, 34, "#fde68a", c40U(t, 0.5, 1.8)); c40Title(S, "진심으로 감사합니다", C40_H / 2 + 34, 26, "#e7e5e4", c40U(t, 1.2, 2.4)); } }
    ] }
  });
  // 코드 그림 1샷 컷씬 5편에 원화 연결 · 견훤 귀부는 '스스로 말에서 내려 몸을 낮추는' 장면으로
  R40_CINE.gochang.shots[0].art41 = c41Art("cine_gochang");
  R40_CINE.gochang.shots[0].over = c40Tag("930 · 고창 전투", "전세가 뒤집혔다");
  R40_CINE.gwibu.shots[0].art41 = c41Art("cine_gwibu");
  R40_CINE.gwibu.shots[0].cap = "935년 6월 — 맏아들 신검에게 왕위를 빼앗기고 금산사에 갇혔던 견훤이 그곳을 빠져나와 고려로 왔다. 견훤은 스스로 말에서 내려 왕건 앞에 몸을 낮추었고, 왕건은 그를 '상보'라 부르며 극진히 맞았다. 같은 해 겨울, 신라 경순왕도 나라를 바쳤다.";
  R40_CINE.gwibu.shots[0].over = c40Tag("935 · 견훤의 귀부", "후백제의 왕, 고려로");
  R40_CINE.seohui_win.shots[0].art41 = c41Art("cine_seohui_win");
  R40_CINE.seohui_win.shots[0].over = c40Tag("993 · 강동 6주", "논파 3연승!");
  R40_CINE.seohui_end.shots[0].art41 = c41Art("cine_seohui_end");
  R40_CINE.seohui_end.shots[0].over = c40Tag("993 · 서희의 담판", "강동 6주를 얻다");
  R40_CINE.bridge230.shots[0].art41 = c41Art("cine_bridge230");
  R40_CINE.bridge230.shots[0].over = c40Tag("1637 → 1866", "230년 뒤, 강화도");
  Object.assign(R41_OPENING, { 1: [{ cine: "open_st01" }], 7: [{ cine: "open_st07" }], 11: [{ cine: "open_st11" }], 12: [{ cine: "open_st12" }], 8: [{ cine: "open_st08" }], 9: [{ cine: "open_st09" }], 10: [{ cine: "open_st10" }] });
  Object.assign(R41_ENDING, { 1: [{ cine: "end_st01" }], 2: [{ cine: "end_st02" }], 3: [{ cine: "end_st03" }], 10: [{ cine: "liberation1945" }, { cine: "tribute" }] });
  // 최종 엔딩 · 감사: '퀴즈 건너뛰기(autoPassQuiz)'가 켜져 있어도 일반 플레이에서는 생략하지 않는다(보스러시 · 검증용 r40noCine 은 그대로 생략).
  //  감사 컷씬은 시작 3초 동안 건너뛰기 · 다음 샷을 받지 않는다 · 엔딩 컷씬에서 건너뛰면 감사 컷씬으로 넘어간다
  var R41_CINE_SEEN = {}; // 검증: "컷씬 키:샷" → 원화로 그린 프레임 수
  var R41_FIN = { stage: 10, holdMs: 3000, secs: 26, stat: { runs: 0, skipsHeld: 0, jumped: 0, forced: 0 } };
  var r41FinCineOk = (g) => R39_CUR_STAGE === R41_FIN.stage && r41IsFinal() && !g.r40rush && !g.r40noCine;
  // 스테이지에 들어갈 때 그 스테이지 컷씬 원화 · (마지막 스테이지) 초상을 미리 받아 둔다
  {
    const w0 = r41WarmStage;
    r41WarmStage = (stage) => {
      let n = w0(stage);
      const st = [].concat(R41_OPENING[stage] || [], R41_ENDING[stage] || []);
      for (const s of st) { const C = s.cine && R40_CINE[s.cine]; if (C) for (const sh of C.shots) if (sh.art41) { r41Img(sh.art41); n++; } }
      if (stage === R41_FIN.stage) for (const p of R41_FIN_FACES) { r41Img(p); n++; }
      return n;
    };
  }

  // ── ⑥ 개틀링 난사(동학 이후 = 내부 8 · 9 · 10): 고정 9발 → 60 ~ 72틱 동안 표적 쪽으로 천천히 따라가며 부채꼴 15 ~ 18발(예고선도 부채꼴)
  var R41_MG = { stages: { 8: 1, 9: 1, 10: 1 }, t: [60, 72], n: [15, 18], fan: 0.2, fanAlly: 0.05, turn: 0.014, stagger: 0.5 }; // fanAlly = 아군(농민군)을 겨눈 난사는 좁게 — 넓게 쓸면 다 빗나가 농민군이 기관포에 쓰러지지 않는다
  var R41_MG_STAT = { bursts: 0, shots: 0, stagger: 0, hazard: 0, nest3: 0, mobile: 0, set: 0, cmd: 0 };
  var r41MgOn = () => !!R41_MG.stages[R39_CUR_STAGE];
  var r41MgFireOf = (g, o, tl) => {
    if (!r41MgOn()) return null;
    const N = R41_MG.n[0] + Math.floor(Math.random() * (R41_MG.n[1] - R41_MG.n[0] + 1));
    const T = R41_MG.t[0] + Math.floor(Math.random() * (R41_MG.t[1] - R41_MG.t[0] + 1));
    const ev = Math.max(3, Math.round(T / N)), a0 = Math.atan2(tl.uz, tl.ux);
    R41_MG_STAT.bursts++;
    // G2 엇박자: 한 진지가 쏘기 시작하면 다른 진지는 그 난사의 절반이 지난 뒤에 쏜다(번갈아 · 교차)
    if (R39_CUR_STAGE === 8) for (let i = 0; i < g.enemies.length; i++) { const e = g.enemies[i]; if (e !== o && e.unit === "GATLING" && e.state !== "DYING" && !(e.uBusy > 0) && !e.r41mv) { const w = Math.round(ev * N * R41_MG.stagger); if (e.attackCooldown < w) { e.attackCooldown = w; R41_MG_STAT.stagger++; } } }
    const tgt = tl.tgt41 && tl.tgt41.r41 ? tl.tgt41 : null;
    return { t: ev * N, T: ev * N, ux: tl.ux, uz: tl.uz, dmg: tl.dmg, sw41: true, ev, n: 0, N, a0, sgn: Math.random() < 0.5 ? 1 : -1, tgt, fan: tgt ? R41_MG.fanAlly : R41_MG.fan };
  };
  var r41MgSweep = (g, en, F) => {
    const el = F.T - F.t, q = F.tgt && !F.tgt.dead && F.tgt.hp > 0 ? F.tgt : g.player;
    let d = Math.atan2(q.z - en.z, q.x - (en.x + en.facing * 60)) - F.a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    F.a0 += Math.max(-R41_MG.turn, Math.min(R41_MG.turn, d));
    const a = F.a0 + (F.fan != null ? F.fan : R41_MG.fan) * (2 * (el / F.T) - 1) * F.sgn;
    F.ux = Math.cos(a); F.uz = Math.sin(a);
    if (el % F.ev === 0 && F.n < F.N) { F.n++; R41_MG_STAT.shots++; return true; }
    return false;
  };
  var r41FanTele = (ctx, tl) => { // 부채꼴 예고(난사가 쓸고 지나갈 폭)
    const a = Math.atan2(tl.uz, tl.ux), f = tl.fan41, L = 760;
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath(); ctx.moveTo(tl.sx, tl.sz); ctx.lineTo(tl.sx + Math.cos(a - f) * L, tl.sz + Math.sin(a - f) * L); ctx.lineTo(tl.sx + Math.cos(a + f) * L, tl.sz + Math.sin(a + f) * L); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.55;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(tl.sx, tl.sz); ctx.lineTo(tl.sx + Math.cos(a + s * f) * L, tl.sz + Math.sin(a + s * f) * L); ctx.stroke(); }
    ctx.restore();
  };
  // G2 우금치 압박(엇박자 마디 · 재장전 배율) — 농민군이 먼저 무너지지 않게 수치는 낮게
  R41_PRESS[8] = { cdK: 0.86, teleK: 0.95, spdK: 1.05, atk: 1, dmgK: 1.06, reinforce: 14, gap: 14, bar: 132, surge: 1.18, name: "우금치 기관포 엇박자" };
  R41_BEAT_NAME[8] = ["기관포 일제 사격", "관군 · 일본군 돌격", "총검 · 기마 돌격"];
  // G3 · G6 우금치(내부 8 · 4막): 웨이브가 나아갈수록 뒤쪽 고개에 셋째 진지 · 이동식 개틀링 포대(끌고 와서 거치한 뒤 쏜다)
  var R41_GATX = { nest3At: 480, mobileAt: [760, 1380], mobileMax: 2, speed: 1.5, setT: 36, z: [396, 440, 470] };
  R40_PROP_FILES.st08_gatling = Object.assign({}, R40_PROP_FILES.st08_gatling, { move1: "assets/mob/st08_gatling_move1.webp", move2: "assets/mob/st08_gatling_move2.webp" });
  ACTOR_SPEC.st08_gatling.opt41 = (ACTOR_SPEC.st08_gatling.opt41 || []).concat(["move1", "move2"]);
  // G4 ST.8 필드 위험물 '기관포 사격' = 진지가 살아 있을 때 기관포 일렬 소사(원 6개가 차례로) — 진지가 없으면 예전 포탄
  var r41GatHazard = (g, p, push) => {
    if (R39_CUR_STAGE !== 8) return false;
    const nest = (g.enemies || []).find((e) => e.unit === "GATLING" && e.state !== "DYING" && !e.r41mv);
    if (!nest) return false;
    const d = p.x >= nest.x ? 1 : -1, x0 = p.x - d * 140;
    for (let i = 0; i < 6; i++) push(x0 + d * i * 52, p.z + (i - 2.5) * 3, 34, 22 + i * 4, "MG");
    R41_MG_STAT.hazard++;
    return true;
  };
  // G5 우금치 지휘관: '기관포 일제 사격 지휘' — 살아 있는 진지가 모두 한꺼번에 조준한다(없으면 산포 포격)
  R40_BOSS_PAT[8] = ["slash", "bombard", "gatcmd", "charge", "slash", "stomp"];
  R40_BOSS_LABELS[8] = Object.assign({}, R40_BOSS_LABELS[8], { gatcmd: "기관포 일제 사격 지휘!" });

  // ── ⑦ 퀴즈 다양화(Q1 ~ Q6) — 기존 모달 · 버튼 · data-testid 는 그대로(보기 수만 2 ~ 4)
  // Q3 스테이지 꼬리표: 시대 은행의 문항을 그 시대를 함께 쓰는 스테이지들로 낱말 기준 분류(q.stage41) → 지금 스테이지 문항을 먼저 낸다
  var R41_QTAG = {
    3: [[4, /발해|대조영|천문령|해동성국|동모산|말갈/], [3, /살수|안시성|황산벌|계백|김유신|매소성|기벌포|나당|삼국 통일|김춘추|문무왕|을지문덕|연개소문|대야성|당나라/]],
    4: [[6, R41_QUIZ_SPLIT], [5, /왕건|견훤|궁예|후삼국|후백제|후고구려|공산|고창|일리천|신숭겸|귀부|경순왕|훈요|송악|태조/]],
    5: [[8, /동학|전봉준|녹두|우금치|황토현|황룡촌|전주|집강소|고부|보국안민|폐정|농민군|갑오/], [11, /호란|병자|정묘|남한산성|삼전도|청나라|청 태종|후금|용골대|인조|임경업|김상헌|최명길|북벌|효종/], [7, /임진|왜란|이순신|권율|행주|한산|명량|노량|곽재우|의병|거북선|평양성|정유|동래|부산진|조총|선조|훈련도감|비격진천뢰/]],
    6: [[12, /병인양요|신미양요|양헌수|어재연|정족산성|광성보|초지진|흥선|척화비|제너럴 셔먼|강화|외규장각|양요/], [9, /봉오동|청산리|홍범도|김좌진|간도|독립군|북로군정서|자유시|대한독립군|참변/], [10, /의열단|김원봉|윤봉길|안중근|광복군|광복|1945|이봉창|한인애국단|임시 정부|3·1|삼일|8\.15|해방/]]
  };
  var R41_QTAG_STAT = { tagged: 0, total: 0, by: {}, first: 0, mixed: { pair: 0, ox: 0 }, midPick: [], wrongRetry: 0, recentHard: 0 };
  { // 꼬리표 달기(은행 · 심화 은행 모두 — 문제 글 · 보기 · 해설의 낱말)
    const tag = (bank) => { for (const era of Object.keys(bank)) for (const q of bank[era] || []) { R41_QTAG_STAT.total++; const T = R41_QTAG[era]; if (!T) continue; const s = [q.src, q.q, (q.opts || [])[q.a], q.exp].join(" "); /* [P5-F] 정답 보기만 — 오답 보기의 낱말로 다른 스테이지에 잘못 붙지 않게 */ for (const [st, re] of T) if (re.test(s)) { q.stage41 = st; R41_QTAG_STAT.tagged++; R41_QTAG_STAT.by[st] = (R41_QTAG_STAT.by[st] || 0) + 1; break; } } };
    tag(QUIZ_BANK); tag(HARD_QUIZ_BANK);
  }
  var r41StageFirst = (list) => { // 지금 스테이지 꼬리표 → 꼬리표 없음(시대 공통) → 다른 스테이지 순(각 무리 안의 순서는 섞인 그대로)
    const st = R39_CUR_STAGE, a = [], b = [], c = [];
    for (const q of list) (q.stage41 === st ? a : q.stage41 ? c : b).push(q);
    if (a.length) R41_QTAG_STAT.first++;
    return a.concat(b, c);
  };
  // Q4 형식 섞기: 3문항 이상 시험의 마지막 한 칸을 선후 판별(R40_PAIRS) 또는 OX(은행의 다른 문항 + 보기 하나)로 — 번갈아
  var R41_QMIX = { n: 0, on: true };
  // [P5-F] 월까지 읽는다('1894. 1' < '1894. 11' · '1920. 6' < '1920. 10') — 값 = 연 × 100 + 월(월 없음 = 0) · 같은 해인데 한쪽에 월이 없으면 비교하지 않는다(r41PairCmp = null)
  var r41PairYM = (s) => { const m = /(BC|기원전)?\s*(\d{1,4})(?:\s*년)?(?:\s*\.\s*(\d{1,2})(?!\d)|\s+(\d{1,2})\s*월)?/.exec(String(s)); if (!m) return null; const y = (m[1] ? -1 : 1) * +m[2], mo = +(m[3] || m[4] || 0); return { y, m: mo >= 1 && mo <= 12 ? mo : 0 }; };
  var r41PairYear = (s) => { const P = r41PairYM(s); return P ? P.y * 100 + (P.y < 0 ? -P.m : P.m) : null; };
  var r41PairCmp = (a, b) => { const A = r41PairYM(a), B = r41PairYM(b); if (!A || !B) return null; if (A.y !== B.y) return A.y < B.y ? -1 : 1; if (!A.m || !B.m || A.m === B.m) return null; return A.m < B.m ? -1 : 1; };
  var r41PairQ = (rnd) => {
    const T = R41_QTAG[(R39_STAGES[R39_CUR_STAGE] || {}).era] || [], re = (T.find((x) => x[0] === R39_CUR_STAGE) || [])[1];
    const ok = R40_PAIRS.map((P, i) => [P, i]).filter(([P]) => r41PairCmp(P[0][1], P[1][1]) != null);
    const near = re ? ok.filter(([P]) => re.test(P[0][0] + " " + P[1][0])) : [];
    const L = near.length ? near : ok;
    if (!L.length) return null;
    const [P, i] = L[Math.floor(rnd() * L.length)];
    const first = r41PairCmp(P[0][1], P[1][1]) < 0 ? 0 : 1, flip = rnd() < 0.5;
    const opts = flip ? [P[1][0], P[0][0]] : [P[0][0], P[1][0]];
    return { id: "R41-PAIR-" + i, src: "⏳ 선후 판별", q: "두 사건 가운데 먼저 일어난 것은?", opts, a: flip ? 1 - first : first, exp: P[0][0] + "(" + P[0][1] + ") · " + P[1][0] + "(" + P[1][1] + ")", kind41: "pair" };
  };
  var r41OxQ = (bank, era, used, rnd) => {
    // [P5-F] 시대 은행 원본(bank[era]) 대신 drawExam 과 같은 길: r41QuizPool(스테이지 분리) → 섞기 → r41StageFirst(지금 스테이지 문항 먼저) — 맨 앞 문항으로 낸다
    const base = (bank[era] || bank[1] || []).slice();
    const pool0 = (typeof r41QuizPool === "function" ? r41QuizPool(base, era, 3) : base).filter((q) => !used.has(q.id) && Array.isArray(q.opts) && q.opts.length >= 2);
    if (!pool0.length) return null;
    for (let i = pool0.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = pool0[i]; pool0[i] = pool0[j]; pool0[j] = t; }
    const pool = r41StageFirst(pool0);
    const q = pool[0], right = rnd() < 0.5;
    const wrong = q.opts.filter((o, i) => i !== q.a);
    const pick = right ? q.opts[q.a] : wrong[Math.floor(rnd() * wrong.length)];
    return { id: "R41-OX-" + q.id + (right ? "-o" : "-x"), src: "⭕❌ OX · " + (q.src || ""), q: q.q + " — 답: 「" + pick + "」 맞으면 O, 틀리면 X", opts: ["⭕ 맞다", "❌ 틀리다"], a: right ? 0 : 1, exp: "정답은 「" + q.opts[q.a] + "」 · " + (q.exp || ""), kind41: "ox", stage41: q.stage41 };
  };
  var r41MixExam = (out, era, bank, rnd) => {
    if (!R41_QMIX.on || !out || out.length < 3) return out;
    const used = new Set(out.map((q) => q.id));
    const k = R41_QMIX.n++ % 2, X = k === 0 ? r41PairQ(rnd || Math.random) : r41OxQ(bank, era, used, rnd || Math.random);
    if (!X) return out;
    R41_QTAG_STAT.mixed[X.kind41]++;
    return out.slice(0, out.length - 1).concat([X]);
  };
  // Q1 유물 각성 2지선다: 보기 순서를 섞고 A / B 를 다시 붙인다(전용 문항은 모두 A 가 정답이었다)
  var r41ShuffleMid = (q) => {
    if (!q || !Array.isArray(q.options) || q.options.length < 2) return q;
    const o = q.options.slice();
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; }
    return Object.assign({}, q, { options: o.map((x, i) => Object.assign({}, x, { label: "AB"[i] || String(i + 1) })) });
  };
  // Q2 스테이지마다 유물 각성 문항 풀 4개(기존 2 + 그 스테이지 역사 사실 2) → 스테이지에 들어설 때마다 2문항을 무작위로(보상 · 배지는 칸 순서 그대로)
  var M41 = (title, summary, keyword, question, ok, no) => ({ title, oneLineSummary: summary, keyword, keywordMeaning: summary, question, options: [{ label: "A", text: ok, isCorrect: true }, { label: "B", text: no, isCorrect: false }] });
  var R41_MIDQ_EXTRA = {
    1: [M41("구석기 사람들의 집", "구석기 사람들은 먹을 것을 찾아 옮겨 다니며 동굴이나 바위 그늘, 강가의 막집에서 살았어요.", "동굴 · 막집", "먹을 것을 찾아 옮겨 다니던 구석기 사람들이 주로 살았던 곳은?", "동굴이나 강가의 막집", "기와를 얹은 큰 집"),
      M41("신석기 시대의 시작", "신석기 시대에는 농사를 짓기 시작했고, 토기를 만들어 곡식을 담아 두었어요.", "농사 · 토기", "신석기 시대에 처음 시작된 일은?", "농사짓기와 토기 만들기", "철로 무기 만들기")],
    2: [M41("우리 역사 최초의 나라", "단군왕검이 세운 고조선은 우리 역사에서 처음 세워진 나라예요.", "고조선", "단군왕검이 세운 우리 역사 최초의 나라는?", "고조선", "고려"),
      M41("고조선의 법", "고조선에는 사회 질서를 지키는 8조법이 있었고, 지금은 3개 조항이 전해져요.", "8조법", "고조선의 사회 모습을 알려 주는 법으로, 지금은 3개 조항만 전해지는 것은?", "8조법", "훈요 10조")],
    3: [M41("살수 대첩", "612년 고구려의 을지문덕이 살수에서 수나라 대군을 크게 물리쳤어요.", "을지문덕 · 살수", "612년 을지문덕이 수나라 대군을 크게 물리친 싸움은?", "살수 대첩", "행주 대첩"),
      M41("황산벌 전투", "660년 백제의 계백은 5천 결사대를 이끌고 황산벌에서 신라군에 맞섰어요.", "계백 · 황산벌", "660년 황산벌에서 5천 결사대를 이끌고 신라군에 맞선 백제 장군은?", "계백", "강감찬")],
    4: [M41("천문령 전투", "대조영은 천문령에서 쫓아온 당나라 군대를 물리친 뒤 698년 발해를 세웠어요.", "천문령", "대조영이 발해를 세우기 직전, 쫓아온 당나라 군대를 크게 물리친 곳은?", "천문령", "귀주"),
      M41("발해를 세운 사람들", "발해는 고구려의 유민과 말갈 사람들이 함께 세운 나라로, 고구려를 이은 나라예요.", "고구려 유민 · 말갈", "발해를 세운 사람들은 어느 나라의 유민과 말갈 사람들이었나요?", "고구려", "백제")],
    5: [M41("고려 건국", "918년 왕건은 궁예를 몰아내고 고려를 세웠어요.", "918 · 왕건", "918년 궁예를 몰아내고 고려를 세운 사람은?", "왕건", "궁예"),
      M41("일리천 전투", "936년 고려는 일리천 전투에서 후백제를 무너뜨리고 후삼국을 통일했어요.", "936 · 일리천", "936년 고려가 후백제를 무너뜨리고 후삼국을 통일한 마지막 싸움은?", "일리천 전투", "황산벌 전투")],
    6: [M41("동북 9성", "1107년 윤관은 별무반을 이끌고 여진을 몰아낸 뒤 동북 9성을 쌓았어요.", "윤관 · 별무반", "1107년 윤관이 별무반을 이끌고 여진을 몰아낸 뒤 쌓은 성은?", "동북 9성", "남한산성"),
      M41("진포 대첩", "1380년 최무선이 만든 화약 무기로 고려 수군이 진포에서 왜구의 배를 불태웠어요.", "최무선 · 진포", "1380년 진포에서 최무선이 만든 화약 무기로 물리친 적은?", "왜구", "청나라")],
    7: [M41("동래성 전투", "1592년 동래 부사 송상현은 '싸워 죽기는 쉬워도 길을 빌려주기는 어렵다'며 끝까지 맞섰어요.", "송상현 · 동래성", "1592년 동래성에서 '길을 빌려주기는 어렵다'며 끝까지 맞선 동래 부사는?", "송상현", "김좌진"),
      M41("홍의장군", "임진왜란 때 곽재우는 붉은 옷을 입고 의병을 이끌어 '홍의장군'이라 불렸어요.", "곽재우 · 의병", "임진왜란 때 '홍의장군'이라 불리며 의병을 일으킨 사람은?", "곽재우", "전봉준")],
    11: [M41("정묘호란", "1627년 후금이 조선에 쳐들어온 전쟁을 정묘호란이라고 해요.", "1627 · 정묘호란", "1627년 후금이 조선에 쳐들어온 전쟁은?", "정묘호란", "임진왜란"),
      M41("삼전도", "병자호란 끝에 인조는 남한산성에서 나와 삼전도에서 청 태종에게 항복했어요.", "삼전도", "병자호란이 끝나고 인조가 청 태종에게 항복한 곳은?", "삼전도", "위화도")],
    12: [M41("병인양요", "1866년 프랑스 군대가 강화도에 쳐들어온 사건을 병인양요라고 해요.", "1866 · 병인양요", "1866년 프랑스 군대가 강화도에 쳐들어온 사건은?", "병인양요", "신미양요"),
      M41("척화비", "신미양요 뒤 흥선 대원군은 서양과 교류하지 않겠다는 뜻을 새긴 척화비를 전국에 세웠어요.", "척화비", "신미양요 뒤 흥선 대원군이 서양과 교류하지 않겠다는 뜻을 새겨 전국에 세운 비석은?", "척화비", "광개토 대왕릉비")],
    8: [M41("황토현 전투", "1894년 동학 농민군은 황토현에서 관군을 크게 물리쳤어요.", "황토현", "1894년 동학 농민군이 관군을 크게 물리친 고개의 싸움은?", "황토현 전투", "행주 대첩"),
      M41("우금치 전투", "1894년 11월 동학 농민군은 우금치에서 일본군과 관군의 신식 무기에 맞서다 크게 졌어요.", "우금치", "1894년 11월 동학 농민군이 일본군의 신식 무기에 맞서다 크게 패한 곳은?", "우금치", "봉오동")],
    9: [M41("청산리 대첩", "1920년 10월 김좌진의 북로군정서와 홍범도의 부대가 청산리 일대에서 일본군을 크게 무찔렀어요.", "청산리 대첩", "1920년 10월 독립군이 청산리 일대에서 일본군을 크게 무찌른 싸움은?", "청산리 대첩", "살수 대첩"),
      M41("간도 참변", "청산리 대첩 뒤인 1920년 10월부터 일본군은 보복으로 간도의 한인 마을을 불태우고 많은 사람을 해쳤어요(간도 참변 · 경신참변).", "간도 참변", "청산리 대첩 뒤 일본군이 보복으로 간도의 한인 마을을 불태우고 많은 사람을 해친 사건은?", "간도 참변", "삼둔자 전투")], // [P5-F] 기존 문항(김좌진 · 청산리)과 겹치던 칸 교체
    10: [M41("의열단", "1919년 김원봉은 만주 길림에서 항일 무장 단체 의열단을 만들었어요.", "1919 · 의열단", "1919년 김원봉이 만주 길림에서 만든 항일 무장 단체는?", "의열단", "별무반"),
      M41("국내 진공 작전", "1945년 한국광복군은 미국 전략 정보국(OSS)과 함께 훈련하며 국내 진공 작전을 준비했지만, 일본이 먼저 항복해 실행하지 못했어요.", "광복군 · OSS", "1945년 한국광복군이 미국 전략 정보국(OSS)과 함께 준비한 작전은?", "국내 진공 작전", "윤봉길 의거")] // [P5-F] 기존 문항(1940 한국광복군 창설)과 겹치던 칸 교체
  };
  var R41_MIDQ_PICK = { st: 0, pick: null };
  {
    const m0 = r39MidQuizList;
    r39MidQuizList = (era) => {
      const L = m0(era);
      const st = R39_CUR_STAGE, X = R41_MIDQ_EXTRA[st];
      if (!L || L.length < 2 || !X) return L;
      const keys = ["title", "oneLineSummary", "keyword", "keywordMeaning", "question", "options"];
      const pool = [L[0], L[1]].concat(X.map((x, i) => Object.assign({}, x, { id41: "x" + i })));
      if (R41_MIDQ_PICK.st !== st || !R41_MIDQ_PICK.pick) { // 스테이지에 들어설 때 한 번 뽑는다(그 스테이지 동안 같은 2문항)
        const ix = [0, 1, 2, 3];
        for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = ix[i]; ix[i] = ix[j]; ix[j] = t; }
        R41_MIDQ_PICK.st = st; R41_MIDQ_PICK.pick = ix.slice(0, 2);
        R41_QTAG_STAT.midPick.push({ st, pick: R41_MIDQ_PICK.pick.slice() });
        if (R41_QTAG_STAT.midPick.length > 12) R41_QTAG_STAT.midPick.shift();
      }
      return L.map((q, i) => {
        if (i > 1) return q;
        const P = pool[R41_MIDQ_PICK.pick[i]], o = Object.assign({}, q);
        for (const k of keys) if (P[k] !== void 0) o[k] = P[k];
        o.id = q.id + (R41_MIDQ_PICK.pick[i] > 1 ? "_x" + (R41_MIDQ_PICK.pick[i] - 2) : R41_MIDQ_PICK.pick[i] !== i ? "_w" + R41_MIDQ_PICK.pick[i] : "");
        return o;
      });
    };
  }
