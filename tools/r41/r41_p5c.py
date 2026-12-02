"""R41 PHASE 5-C — 왕건 · 척준경 전용 FX 연결(r41_p5.py 의 apply 끝 · r41_p5b.py 다음에 부른다 · 같은 PHASE 5 빌드).

 R41-Patch-24(24장)의 새 FX 10장을 콤보 / 돌진 / 대참격 / 필살 연출에 잇는다. 교체된 영웅 14장은 MANIFEST(r41: poseDX · gun)만으로 반영된다 — 코드 변경 없음.
 조각: r41_mod_p5c.js(모듈 — 스테이지 → 전용 FX 표 · 크기 · 묶음 목록) · r41_app_p5c.js(App — 발동)
 ① 이펙트 풀: 기준점(ax · ay) · 따라가기(fol) · 전용 FX 표식                         — p5c_pool
 ② 콤보 3 · 4 · 5단 · 강타 섬광 · 돌진 · 척준경의 연속 베기 / 2격 / 청룡 파동          — p5c_combat
 ③ 필살 대형 FX(전용 FX 우선 · 둘째 칸 = 아군의 필살 FX) · 4시대 원화 FX 바꿔 끼우기   — p5c_ult
 ④ DEV 훅(검증)                                                                      — p5c_dev
 전용 FX 원화가 MANIFEST 에 없으면(옛 에셋 폴더) 모든 갈래가 P5-B 의 동작으로 돌아간다."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def p5c_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5c.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5c.js") + """    const advanceToNextEraImmediate = () => {
""")


def p5c_pool(B):
    rep = B.rep
    # 풀 칸: 기준점(ax · ay — 기본 가운데) · 따라갈 대상(fol + 가로 간격 fdx) · 전용 FX 표식(hfx)
    rep("""sc: 1, sc1: 1, rot: 0, flip: 1, mode: 0, vx: 0, vy: 0, tint: 0 });""",
        """sc: 1, sc1: 1, rot: 0, flip: 1, mode: 0, vx: 0, vy: 0, tint: 0, ax: 0.5, ay: 0.5, fol: null, fdx: 0, hfx: 0 }); // [R41 P5] P5-C 기준점 · 따라가기 · 전용 FX 표식""")
    rep("""e.vx = vx || 0; e.vy = vy || 0; e.tint = 0;""", """e.vx = vx || 0; e.vy = vy || 0; e.tint = 0; e.ax = 0.5; e.ay = 0.5; e.fol = null; e.fdx = 0; e.hfx = 0;""")
    rep("""f.t++; f.x += f.vx; f.y += f.vy; if (f.t >= f.life) f.on = false; }""",
        """f.t++; f.x += f.vx; f.y += f.vy; if (f.fol) { f.x = f.fol.x + f.fdx; f.z = f.fol.z; } if (f.t >= f.life) { f.on = false; f.fol = null; } } // [R41 P5] P5-C 몸을 따라가는 FX(돌진)""")
    # 따라가는 FX 는 그리는 순간의 주인공 자리에 붙인다(틱 갱신만으로는 이동 적분보다 한 박자 늦어 돌진 때 30px 가까이 뒤처진다)
    rep("""          S.translate(f.x, f.z - f.y);""", """          S.translate(f.fol ? f.fol.x + f.fdx : f.x, (f.fol ? f.fol.z : f.z) - f.y); // [R41 P5] P5-C 따라가는 FX = 지금의 주인공 자리""")
    rep("""          S.drawImage(FX.img, -FX.w / 2, -FX.h / 2, FX.w, FX.h);
          if (f.mode === 0) { S.globalCompositeOperation = "lighter"; S.globalAlpha = Math.max(0, a) * 0.45; S.drawImage(FX.img, -FX.w / 2, -FX.h / 2, FX.w, FX.h); }""",
        """          S.drawImage(FX.img, -FX.w * f.ax, -FX.h * f.ay, FX.w, FX.h); // [R41 P5] P5-C 기준점(기본 가운데 — 땅을 가르는 호는 갈라진 땅을 바닥에)
          if (f.mode === 0) { S.globalCompositeOperation = "lighter"; S.globalAlpha = Math.max(0, a) * 0.45; S.drawImage(FX.img, -FX.w * f.ax, -FX.h * f.ay, FX.w, FX.h); }
          if (f.hfx) R41_HFX_STAT.drawn[f.name] = (R41_HFX_STAT.drawn[f.name] || 0) + 1;""")


def p5c_combat(B):
    rep = B.rep
    # 콤보 3 · 4단: 전용 FX 가 있으면 공통 호 · 회전 고리 대신
    rep("""      const e = step === 3 ? r40Fx("r41_fx_combo3_arc", p.x + p.facing * 74, p.z, p.y + 64, 0.8, 14, 0, p.facing, 2, k) : step === 4 ? r40Fx("r41_fx_combo4_spin", p.x, p.z, p.y + 58, 0.7, 18, 0, p.facing, 2, k) : null;""",
        """      const e = r41HfxCombo(g, p, step, k) || (step === 3 ? r40Fx("r41_fx_combo3_arc", p.x + p.facing * 74, p.z, p.y + 64, 0.8, 14, 0, p.facing, 2, k) : step === 4 ? r40Fx("r41_fx_combo4_spin", p.x, p.z, p.y + 58, 0.7, 18, 0, p.facing, 2, k) : null); // [R41 P5] P5-C 왕건 · 척준경 전용 FX 우선""")
    # 5단 마무리
    rep("""      if (r40Fx("r41_fx_combo5_crater", p.x + p.facing * 150, p.z, 8, 0.85, 28, 0, p.facing, 2, R41_STEP[5].fx)) g.r41cfx = (g.r41cfx || 0) + 1;""",
        """      if (r41HfxFin(g, p) || r40Fx("r41_fx_combo5_crater", p.x + p.facing * 150, p.z, 8, 0.85, 28, 0, p.facing, 2, R41_STEP[5].fx)) g.r41cfx = (g.r41cfx || 0) + 1; // [R41 P5] P5-C 왕건: 땅을 가르는 호""")
    # 강타 · 치명타의 타격 섬광
    rep("""r40Fx("r40_hit_spark", x, z, y, F.spark, F.life, Math.random() * 1.2 - 0.6, 1, 1, F.sparkTo); if (F.shake) addTrauma(F.shake); };""",
        """(r41HfxSpark(x, z, y, F) || r40Fx("r40_hit_spark", x, z, y, F.spark, F.life, Math.random() * 1.2 - 0.6, 1, 1, F.sparkTo)); if (F.shake) addTrauma(F.shake); };""")
    # 돌진: 시작 = 몸을 따라가는 전용 FX · 타격 프레임 = 충격 고리
    rep("""      if (r41Cheok()) r41CheokDash(g, p); // [R41 P5] 선봉 돌파(더 멀리 + 먹빛 궤적)""",
        """      if (r41Cheok()) r41CheokDash(g, p); // [R41 P5] 선봉 돌파(더 멀리 + 먹빛 궤적)
      r41HfxDash(g, p); // [R41 P5] P5-C 돌진 전용 FX(왕건 겹 참격 · 척준경 관통)""")
    rep("""        if (r41Cheok()) r41CheokRam(g); // [R41 P5] 뚫고 지나간 뒤 한 번 더(2격)""",
        """        if (r41Cheok()) r41CheokRam(g); // [R41 P5] 뚫고 지나간 뒤 한 번 더(2격)
        r41HfxDashHit(gameRef.current); // [R41 P5] P5-C 닿는 자리의 충격 고리(왕건)""")
    # 척준경: 2격 · 연속 베기 · 청룡 파동(r41_app_p5b.js 의 세 함수 안)
    rep("""        spawnDust(pp.x + pp.facing * 120, pp.z, 6, 3.6);
        if (hit) { r41Ck(gg).ramHits++;""", """        spawnDust(pp.x + pp.facing * 120, pp.z, 6, 3.6);
        r41HfxRam(gg, pp, hit); // [R41 P5] P5-C 도깨비불 관통 + 섬광
        if (hit) { r41Ck(gg).ramHits++;""")
    rep("""          r31Hfx(4, pp.x + pp.facing * 104, pp.z - 4, 220, { c: "#93c5fd", s: 0.9 });
          K.cleaves++;""", """          r31Hfx(4, pp.x + pp.facing * 104, pp.z - 4, 220, { c: "#93c5fd", s: 0.9 });
          r41HfxCleave(gg, pp, k, hit); // [R41 P5] P5-C 도깨비불 대참격(올려 베기 ↔ 내려 베기)
          K.cleaves++;""")
    rep("""        addShock(cx, pp.z, P.primary, R, 16);
        spawnDust(cx + R * 0.5, pp.z, 4, 3.6);""", """        addShock(cx, pp.z, P.primary, R, 16);
        r41HfxPulse(gg, cx, pp.z, i); // [R41 P5] P5-C 파동마다 커지는 섬광
        spawnDust(cx + R * 0.5, pp.z, 4, 3.6);""")


def p5c_ult(B):
    rep = B.rep
    # 필살 대형 FX: 전용 FX(왕건 금룡 · 척준경 용아)가 묶음에 있으면 그것을 먼저 — 없으면 스테이지 공통 표
    rep("""      const nm = R41_ULTFX[R39_CUR_STAGE];
      const SA = r40SA();
      if (!nm || !SA || !SA.fx["r41_ultfx_" + nm]) return;
      g.r41ultArt = { name: "r41_ultfx_" + nm, t0: performance.now() + 140, ms: trueUlt ? 1150 : 950, x: p.x + p.facing * 150, z: p.z, dir: p.facing };""",
        """      const SA = r40SA();
      const own41 = r41Hfx("ult"); // [R41 P5] P5-C 전용 필살 FX(왕건 금룡 · 척준경 용아)가 묶음에 있으면 그것을 먼저
      const nm = own41 ? own41.slice(10) : R41_ULTFX[R39_CUR_STAGE];
      g.r41ultArt2 = null;
      if (!nm || !SA || !SA.fx["r41_ultfx_" + nm]) return;
      g.r41ultArt = { name: "r41_ultfx_" + nm, t0: performance.now() + 140, ms: trueUlt ? 1150 : 950, x: p.x + p.facing * 150, z: p.z, dir: p.facing, hfx: own41 ? 1 : 0 };
      r41HfxUlt(g, p, trueUlt, own41, SA);""")
    # 몸 뒤 층의 필살 FX: 두 칸(둘째 = 함께 싸우는 아군의 것) · 칸마다 크기 / 높이
    rep("""        const U = g.r41ultArt;
        if (U) {
          const el = performance.now() - U.t0;
          const FX = frameAssets.r40 && frameAssets.r40.fx[U.name];
          if (el > U.ms || !FX) { if (el > U.ms) g.r41ultArt = null; }
          else if (el >= 0) {
            const u = el / U.ms;
            put(FX.img, U.x, U.z - 150, 0.85 + 0.5 * (1 - (1 - u) * (1 - u)), FX.h / 2, 0, u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 2), U.dir, FX.w, FX.h);
            g.r41ultDrawn = (g.r41ultDrawn || 0) + 1;
          }
        }""", """        for (let s41 = 0; s41 < 2; s41++) { // [R41 P5] P5-C 둘째 칸(r41ultArt2) = 함께 싸우는 아군의 필살 FX(견훤의 맹호)
          const key41 = s41 ? "r41ultArt2" : "r41ultArt";
          const U = g[key41];
          if (!U) continue;
          const el = performance.now() - U.t0;
          const FX = frameAssets.r40 && frameAssets.r40.fx[U.name];
          if (el > U.ms || !FX) { if (el > U.ms) g[key41] = null; }
          else if (el >= 0) {
            const u = el / U.ms;
            put(FX.img, U.x, U.z - (U.dy || 150), (U.k0 || 0.85) + (U.k1 || 0.5) * (1 - (1 - u) * (1 - u)), FX.h / 2, 0, u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 2), U.dir, FX.w, FX.h);
            g.r41ultDrawn = (g.r41ultDrawn || 0) + 1;
            if (U.hfx) R41_HFX_STAT.drawn[U.name] = (R41_HFX_STAT.drawn[U.name] || 0) + 1;
          }
        }""")
    # 4시대(척준경) 원화 FX 4종: 왕건 스테이지에서는 전용 FX 로 바꿔 끼운다 · 척준경의 필살은 용아가 청룡 원화를 대신한다
    rep("""      pushArtFx("fx_armor_break", x, p.z - p.y - 58, { k: "burst", dur: 460, dir: p.facing });""",
        """      if (!r41HfxSwap("cleave", "arc")) pushArtFx("fx_armor_break", x, p.z - p.y - 58, { k: "burst", dur: 460, dir: p.facing }); // [R41 P5] P5-C 왕건: 전용 3단 호가 대신한다""")
    rep("""      pushArtFx("fx_fortress_ram", p.x + p.facing * 70, p.z - p.y - 52, { k: "ram", dur: 420, dir: p.facing });""",
        """      if (!r41HfxSwap("ram", "heavy")) pushArtFx("fx_fortress_ram", p.x + p.facing * 70, p.z - p.y - 52, { k: "ram", dur: 420, dir: p.facing }); // [R41 P5] P5-C 왕건: 겹 참격(r41HfxDash)이 대신한다""")
    rep("""      pushArtFx("fx_azure_dragon", p.x + p.facing * 30, p.z - p.y - 96, { k: "dragon", dur: ult ? 1400 : 980, s: ult ? 1.18 : 1, dir: p.facing });
      sfx("dragonRoar");""",
        """      // [R41 P5] P5-C 왕건: 필살 = 금룡(r41UltArt) · 일섬 = 겹 참격 / 척준경의 필살: 용아(dragonfang)가 청룡 원화를 대신한다(일섬 · 5단의 청룡은 그대로)
      if (r41HfxSwap("dragon", ult ? "ult" : "heavy")) { if (!ult) r41HfxBurst(g, p, true); }
      else if (!(ult && r41Hfx("ult"))) pushArtFx("fx_azure_dragon", p.x + p.facing * 30, p.z - p.y - 96, { k: "dragon", dur: ult ? 1400 : 980, s: ult ? 1.18 : 1, dir: p.facing });
      sfx("dragonRoar");""")
    rep("""      pushArtFx("fx_blade_storm", p.x + p.facing * 60, p.z - p.y - 64, { k: "storm", dur: 820, dir: p.facing });""",
        """      if (r41HfxSwap("storm", "heavy")) r41HfxBurst(g, p, false); else pushArtFx("fx_blade_storm", p.x + p.facing * 60, p.z - p.y - 64, { k: "storm", dur: 820, dir: p.facing }); // [R41 P5] P5-C 왕건: 겹 참격 + 충격 고리""")


def p5c_dev(B):
    B.rep("""          // [R41 P5] P5-B 검증
""", """          // [R41 P5] P5-C 검증(왕건 · 척준경 전용 FX)
          r41p5c: () => { const g = gameRef.current, H = R41_HFX[R39_CUR_STAGE] || null, SA = r40SA(); return { stage: R39_CUR_STAGE, who: H ? H.who : null, swap: !!(H && H.swap), table: H ? Object.assign({}, H) : null, loaded: H && SA ? R41_HFX_KEYS.filter((k) => H[k] && SA.fx[H[k]]) : [], on: R41_HFX_KEYS.filter((k) => !!r41Hfx(k)), put: Object.assign({}, R41_HFX_STAT.put), drawn: Object.assign({}, R41_HFX_STAT.drawn), ult: R41_HFX_STAT.ult.slice(), swapped: Object.assign({}, R41_HFX_STAT.swapped), ultArt: g.r41ultArt ? g.r41ultArt.name : null, ultArt2: g.r41ultArt2 ? g.r41ultArt2.name : null, artFx: g.artFxCount || 0, live: r40FxRef.current.L.filter((f) => f.on && f.hfx).map((f) => ({ name: f.name, x: Math.round(f.fol ? f.fol.x + f.fdx : f.x), y: Math.round(f.y), fol: !!f.fol, ay: f.ay, mode: f.mode, sc: f.sc, sc1: f.sc1 })), seen: Object.fromEntries(Object.keys(r40FxRef.current.seen).filter((k) => k.indexOf("r41_") === 0 || k === "r40_hit_spark").map((k) => [k, r40FxRef.current.seen[k]])), view: Object.fromEntries(Object.keys(R40_FX_VIEW).filter((k) => /^r41_(fx|ultfx)_(wanggeon|cheok)_/.test(k)).map((k) => [k, R40_FX_VIEW[k]])), stageFx: r41StageFx(R39_CUR_STAGE) }; },
          r41hfxReset: () => { R41_HFX_STAT.put = {}; R41_HFX_STAT.drawn = {}; R41_HFX_STAT.ult = []; R41_HFX_STAT.swapped = {}; return true; },
          // [R41 P5] P5-B 검증
""")


def apply_c(B):
    p5c_frag(B)
    p5c_pool(B)
    p5c_combat(B)
    p5c_ult(B)
    p5c_dev(B)
