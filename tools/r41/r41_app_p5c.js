    // ═══════════ [R41 P5] P5-C 왕건 · 척준경 전용 FX(App 범위) ═══════════
    // 지금 스테이지의 전용 FX 이름 — 근접 주인공이고 그 원화가 스테이지 묶음에 구워져 있을 때만(없으면 null → 공통 FX)
    const r41Hfx = (key) => {
      const H = R41_HFX[R39_CUR_STAGE];
      if (!H || !H[key] || r41Gun()) return null;
      const SA = r40SA();
      return SA && SA.fx[H[key]] ? H[key] : null;
    };
    // 전용 FX 한 장을 이펙트 풀에 올린다. rot = 바라보는 쪽 기준 각도(+ = 아래로) · o: { dir, mode, ay(세로 기준점 0 ~ 1), fol(따라갈 대상) }
    const r41HfxPut = (key, x, z, y, sc, life, rot, sc1, o) => {
      const nm = r41Hfx(key);
      if (!nm) return null;
      const H = R41_HFX[R39_CUR_STAGE], f = o && o.dir || gameRef.current.player.facing;
      const e = r40Fx(nm, x, z, y, sc, life, (rot || 0) * f, f, o && o.mode != null ? o.mode : H.glow ? 0 : 2, sc1);
      if (!e) return null;
      e.hfx = 1;
      if (o && o.ay != null) e.ay = o.ay;
      if (o && o.fol) { e.fol = o.fol; e.fdx = x - o.fol.x; }
      R41_HFX_STAT.put[key] = (R41_HFX_STAT.put[key] || 0) + 1;
      return e;
    };
    // 빌려 쓰던 4시대(척준경) 원화 FX 를 이 스테이지의 전용 FX 로 바꿔 끼울 차례인가(왕건 스테이지) — true 면 옛 FX 는 그리지 않는다
    const r41HfxSwap = (what, key) => {
      const H = R41_HFX[R39_CUR_STAGE];
      if (H && H.drop && H.drop[what] && r41Hfx(H.drop[what])) { R41_HFX_STAT.dropped[what] = (R41_HFX_STAT.dropped[what] || 0) + 1; return true; } // [P5-D] 척준경: 한 동작 = 원화 FX 한 장 — 겹치던 4시대 원화(갑옷 쪼개기 · 충차 · 칼날 폭풍 · 청룡)는 그리지 않는다
      if (!H || !H.swap || !r41Hfx(key)) return false;
      R41_HFX_STAT.swapped[what] = (R41_HFX_STAT.swapped[what] || 0) + 1;
      return true;
    };
    // 콤보 3 · 4단: 전용 FX 가 있으면 공통 초승달 호 · 회전 고리 대신 그린다(없으면 null → r41ComboFx 가 공통 FX 를 그린다)
    const r41HfxCombo = (g, p, step, k) => {
      const f = p.facing;
      if (step === 3) return r41HfxPut("arc", p.x + f * 88, p.z, p.y + 66, 0.74, 15, 0, k);
      if (step !== 4) return null;
      const a = r41HfxPut("heavy", p.x + f * 132, p.z, p.y + 60, 0.7, 18, -0.04, 0.86 * k); // 왕건: 겹 대참격(몸 앞쪽에 — 주인공을 가리지 않는다)
      r41HfxPut("shock", p.x, p.z, 4, 0.56, 20, 0, 0.8 * k, { mode: 2 }); // 왕건: 발밑 충격 고리(앞뒤 둘레 베기 — 고리 안은 비어 있다)
      const c = r41HfxPut("cleave", p.x + f * 150, p.z, p.y + 70, 0.66, 18, 0, 0.82 * k); // 척준경: 도깨비불 대참격(몸 앞쪽에) — [P5-D] 이 한 장만(덧붙던 섬광 제거 · 적중 섬광은 r41HfxSpark 가 한 타에 한 장)
      return a || c;
    };
    // 5단 마무리: 왕건 = 땅을 가르는 호(공통 크레이터 대신) + 충격 고리 / 척준경 = 공통 크레이터 한 장만([P5-D] 겹치던 대참격 · 섬광 제거)
    const r41HfxFin = (g, p) => {
      const f = p.facing, cx = p.x + f * 150;
      const e = r41HfxPut("fin", cx, p.z, 6, 0.76, 28, 0, 0.92 * R41_STEP[5].fx, { ay: 0.74, mode: 2 }); // 갈라진 땅 = 그림 높이의 74% 자리를 바닥에 맞춘다
      if (e) r41HfxPut("shock", cx, p.z, 4, 0.62, 22, 0, 1.2, { mode: 2 });
      return e;
    };
    // 돌진: 왕건 = 겹 참격이 몸을 따라 뻗는다 / 척준경 = 도깨비불 관통(charge)이 몸 앞에 붙어 나간다 — 닿는 순간 충격 고리
    const r41HfxDash = (g, p) => {
      const f = p.facing;
      r41HfxPut("heavy", p.x + f * 128, p.z, p.y + 56, 0.76, 15, 0, 1, { fol: p });
      r41HfxPut("charge", p.x + f * 132, p.z, p.y + 56, 0.76, 17, 0, 0.98, { fol: p });
    };
    const r41HfxDashHit = (g) => {
      const p = g.player;
      r41HfxPut("shock", p.x + p.facing * 140, p.z, 4, 0.5, 18, 0, 0.98, { mode: 2 });
    };
    // 척준경: 선봉 돌파의 2격 · 연속 베기 · 필살의 파동
    //  [P5-D] 한 동작 = 원화 FX 한 장: 돌진은 몸을 따라가는 관통(r41HfxDash) 한 장, 3단은 초승달 호(r41HfxCombo) 한 장 — 2격 · 연속 베기는 먹 궤적 / 리본만 남긴다
    const r41HfxRam = (g, p, hit) => { R41_HFX_STAT.dropped.ram2 = (R41_HFX_STAT.dropped.ram2 || 0) + 1; };
    const r41HfxCleave = (g, p, k, hit) => { R41_HFX_STAT.dropped.cleave2 = (R41_HFX_STAT.dropped.cleave2 || 0) + 1; };
    const r41HfxPulse = (g, cx, z, i) => { r41HfxPut("spark", cx, z, 64, 0.46 + i * 0.14, 14, 0, 0.9 + i * 0.2); }; // 필살의 파동에서만 부른다(r41_p5d.py)
    // 강타 · 치명타의 타격 섬광: 전용 섬광이 있으면 공통 섬광(r40_hit_spark) 대신(크기 · 길이는 무기 등급 표 그대로)
    const r41HfxSpark = (x, z, y, F) => {
      const nm = r41Hfx("spark");
      if (!nm) return null;
      const g41 = gameRef.current;
      if (g41._spk41 === g41.tick) { R41_HFX_STAT.sparkCut++; return true; } // [P5-D] 적중 섬광은 한 타(한 틱)에 한 장 — 여러 명을 한꺼번에 쳐도 한 번만(공통 섬광으로도 돌아가지 않는다)
      g41._spk41 = g41.tick;
      const e = r40Fx(nm, x, z, y, F.spark * 0.7, F.life + 1, Math.random() * 1.2 - 0.6, 1, 1, F.sparkTo * 0.72); // 가산만(먹 방울 없이 빛만) — 여러 적을 한꺼번에 쳐도 화면을 덮지 않는다
      if (e) { e.hfx = 1; R41_HFX_STAT.put.hit = (R41_HFX_STAT.put.hit || 0) + 1; }
      return e;
    };
    // 일섬(조건부 특수기) · 질풍연참의 시작: 왕건 스테이지에서는 청룡 · 칼날 폭풍 대신 겹 참격 + 충격 고리
    const r41HfxBurst = (g, p, big) => {
      if (r41Cheok()) { if (big) r41HfxPut("cleave", p.x + p.facing * 150, p.z, p.y + 72, 0.8, 20, 0, 1.22); return; } // [P5-D] 척준경의 일섬 = 도깨비불 대참격 한 장(청룡 원화 대신) · 질풍연참의 시작 = 원화 없음
      r41HfxPut("heavy", p.x + p.facing * 140, p.z, p.y + 60, big ? 0.86 : 0.7, big ? 20 : 16, 0, big ? 1.24 : 1);
      r41HfxPut("shock", p.x, p.z, 4, 0.54, 18, 0, big ? 1.16 : 0.96, { mode: 2 });
    };
    // 필살: 전용 대형 FX 가 떴을 때 덧붙는 연출 — 발밑 충격 고리 · 섬광. 왕건은 견훤이 곁에서 싸우고 있으면 맹호가 금룡의 뒤를 잇는다(용호 합격)
    const r41HfxUlt = (g, p, trueUlt, own, SA) => {
      g.r41ultArt2 = null;
      if (!own) return;
      const H = R41_HFX[R39_CUR_STAGE], f = p.facing, now = performance.now();
      R41_HFX_STAT.put.ult = (R41_HFX_STAT.put.ult || 0) + 1;
      R41_HFX_STAT.ult.push(own);
      const L = g.r40ents || [];
      let ally = null;
      for (let i = 0; i < L.length; i++) if (L[i].r41 && L[i].kind41 === "gyeon" && !L[i].leave) ally = L[i];
      if (H.ult2 && SA.fx[H.ult2] && ally) {
        const d = ally.face || f;
        g.r41ultArt2 = { name: H.ult2, t0: now + 430, ms: trueUlt ? 900 : 780, x: ally.x + d * 130, z: ally.z, dir: d, k0: 0.5, k1: 0.3, dy: 120, hfx: 1 };
        R41_HFX_STAT.put.ult2 = (R41_HFX_STAT.put.ult2 || 0) + 1;
        R41_HFX_STAT.ult.push(H.ult2);
        addTimer(26, () => addDamagePopup(ally.x, ally.z, 170, "용호(龍虎) 합격!", true, "금룡과 맹호가 함께 친다", 0, "#fdba74"));
      }
      if (R41_HFX_STAT.ult.length > 8) R41_HFX_STAT.ult.splice(0, R41_HFX_STAT.ult.length - 8);
      addTimer(9, () => { const gg = gameRef.current, pp = gg.player; r41HfxPut("shock", pp.x + pp.facing * 40, pp.z, 4, 0.7, 26, 0, 1.5, { mode: 2 }); r41HfxPut("spark", pp.x + pp.facing * 230, pp.z, 96, 0.6, 18, 0, 1.25); });
    };
