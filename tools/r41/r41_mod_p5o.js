  // ═══════════ [R41 P5] P5-O 골드마스터 영웅 원화(R41-P5O-HeroGM · tools/r41/apply_o41.py) ═══════════
  //  ① hero_fixed 가 대사냥꾼 · 해모수 · 척준경 달리기 8장을 캔버스 안에서 가로로 옮겼다(알파 마스크 정합 = 순수 이동) → R40 코드 리그(손에 쥔 무기)도 같은 양만큼 옮긴다.
  //  ② 김원봉 = 모젤 쌍권총이 그림에 그려진 20장 — 분리 총기 리그는 MANIFEST r41.gun 에서 전부 null · 총구는 자세별 muz41(P5-E r41Muz41 경로 그대로).
  var R41O_RUN_SHIFT = {
    hunter: { run: 5, run2: -1, run3: -16, run4: -7, run5: 1, run6: -3, run7: -4, run8: -6 },
    haemosu: { run: 4, run2: -1, run3: -6, run4: 1, run5: 4, run6: 1, run7: -4, run8: -1 },
    cheok: { run: 2, run2: -2, run3: -13, run4: 0, run5: 1, run6: 3, run7: -3, run8: 0 }
  };
  var R41O_STAT = { shifted: 0 };
  [[R27_HUNTER_FRAMES, R41O_RUN_SHIFT.hunter], [R26_HM_FRAMES, R41O_RUN_SHIFT.haemosu], [R26_CJG_FRAMES, R41O_RUN_SHIFT.cheok]].forEach(([F, T]) => {
    for (const k of Object.keys(T)) if (F[k] && T[k]) { F[k][0] += T[k]; R41O_STAT.shifted++; }
  });
