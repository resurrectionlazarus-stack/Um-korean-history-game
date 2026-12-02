
  // ═══════════ [R41 P5] P5-C 왕건 · 척준경 전용 FX(모듈 범위) — R41-Patch-24 의 새 FX 10장 ═══════════
  //  스테이지(내부 id) → 전용 FX 원화. 그 원화가 MANIFEST 에 있어 스테이지 묶음에 구워졌을 때만 쓰고, 없으면 공통 FX(P5-A)로 돌아간다.
  //   arc = 3단 초승달 호 · heavy = 4단 대참격(겹 참격) · fin = 5단 마무리(땅을 가르는 호) · shock = 발밑 충격 고리
  //   charge = 돌진 관통 · cleave = 연속 베기 / 4단 대참격 · spark = 강타 섬광 · ult = 필살 대형 FX(몸 뒤 층) · ult2 = 함께 싸우는 아군의 필살 FX
  //   swap = 이 스테이지가 빌려 쓰던 4시대(척준경) 원화 FX 4종(갑옷 쪼개기 · 충차 · 청룡 · 칼날 폭풍)을 전용 FX 로 바꾼다
  //   glow = 원화 위에 가산 심지를 한 겹 더(도깨비불) · 0 이면 원화만(먹선이 살아 있는 수묵 붓)
  var R41_HFX = {
    5: { who: "wanggeon", swap: true, glow: 0, arc: "r41_fx_wanggeon_combo3", heavy: "r41_fx_wanggeon_slash_arc", fin: "r41_fx_wanggeon_combo5", shock: "r41_fx_wanggeon_shock", ult: "r41_ultfx_wanggeon_dragon", ult2: "r41_ultfx_gyeonhwon_tiger" },
    6: { who: "cheok", swap: false, glow: 1, arc: "r41_fx_cheok_combo3", charge: "r41_fx_cheok_charge", cleave: "r41_fx_cheok_cleave", spark: "r41_fx_cheok_spark", ult: "r41_ultfx_cheok_dragonfang" }
  };
  var R41_HFX_KEYS = ["arc", "heavy", "fin", "shock", "charge", "cleave", "spark", "ult"];
  Object.assign(R40_FX_VIEW, { r41_fx_wanggeon_combo3: 0.66, r41_fx_wanggeon_slash_arc: 0.7, r41_fx_wanggeon_combo5: 0.9, r41_fx_wanggeon_shock: 0.78,
    r41_fx_cheok_combo3: 0.66, r41_fx_cheok_charge: 0.72, r41_fx_cheok_cleave: 0.74, r41_fx_cheok_spark: 0.5, r41_ultfx_wanggeon_dragon: 1, r41_ultfx_cheok_dragonfang: 1 });
  // 검증용: 갈래별 발동 횟수 · 원화별 그린 프레임 수 · 필살 FX 기록 · 바꿔 낀(swap) 4시대 FX
  var R41_HFX_STAT = { put: {}, drawn: {}, ult: [], swapped: {} };
  { // 스테이지 묶음이 받을 이펙트 목록에 전용 FX 를 더한다(MANIFEST 에 없는 이름은 r40StagePlan 이 건너뛴다 → 요청 0건)
    const fx0 = r41StageFx;
    r41StageFx = (stage) => {
      const H = R41_HFX[stage], L = fx0(stage).slice();
      if (H) for (const k of R41_HFX_KEYS) if (H[k] && L.indexOf(H[k]) < 0) L.push(H[k]);
      return L;
    };
  }
