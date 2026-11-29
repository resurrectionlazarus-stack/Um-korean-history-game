"""R41 PHASE 2 — 총기 전용 아키타입(칼 금지 + 2.5D Z축 소프트 오토에임).

 포수(양헌수 · 어재연 · 홍범도): J 1~3타 관통탄 → 4타 산탄 → 5타 대구경 관통 저격 / K 전술 슬라이딩 + 근접 산탄 /
   공중 J 도약 하향 사선 사격 / L 화약통 포물선 투척
 쌍권총(김원봉): J 1~3타 교대 연사 → 4타 회전 양방향 난사 → 5타 시한폭탄 투척 뒤 공중 사격 기폭 / K 롱코트 스텝 + 좌우 견제 사격 /
   공중 J 레인스톰 / L 연쇄 수류탄
 근접 판정(checkMeleeHitbox) · 검기(수묵 리본)는 이 주인공들에게서 호출 0 — R41_GSTAT.melee / slash 로 센다."""


def apply(B):
    rep, readf = B.rep, B.readf

    # ───────── 0. 조각 ─────────
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p2.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
        readf("r41_app_p2.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""")
    rep("""      const drawR40P3 = (g, S) => {""", readf("r41_draw_p2.js") + """      const drawR40P3 = (g, S) => {""")

    # ───────── 1. 입력 갈래: J · K · L 이 총기 동작으로 ─────────
    rep("""      if (g.tick - ((_a = g.lastJumpPress) != null ? _a : -99) <= MEGA_CRASH_CHORD && triggerMegaCrash()) return;
      g.lastAtkPress = g.tick;""", """      if (g.tick - ((_a = g.lastJumpPress) != null ? _a : -99) <= MEGA_CRASH_CHORD && triggerMegaCrash()) return;
      g.lastAtkPress = g.tick;
      if (r41Gun()) { r41GunAttack(g, p); return; } // [R41 P2] 총기 주인공: 칼질 · 검기 없이 사격만""")
    rep("""      if (p.cdDash > 0 || p.rush || p.plunge) return;
      const eObj = relicPal(g, eraObjOf());
      const evo = g.stats.level >= SKILL_LV.dashEvo;""", """      if (p.cdDash > 0 || p.rush || p.plunge) return;
      if (r41Gun()) { r41GunDash(g, p); return; } // [R41 P2] 검기 돌진 대신 슬라이딩 / 스텝 + 사격
      const eObj = relicPal(g, eraObjOf());
      const evo = g.stats.level >= SKILL_LV.dashEvo;""")
    rep("""      if (p.cdUpper > 0) return;
      const eObj = relicPal(g, eraObjOf());
      p.cdUpper = 180;""", """      if (p.cdUpper > 0) return;
      if (r41Gun()) { r41GunSpecial(g, p); return; } // [R41 P2] 올려베기 대신 화약통 / 수류탄 투척
      const eObj = relicPal(g, eraObjOf());
      p.cdUpper = 180;""")
    # 필살기의 참격 호(검기)는 총기 주인공에게 그리지 않는다(피해 판정은 그대로)
    rep("""        g.ribbonSlashes.push({
          x: rx,
          z: 410,""", """        r41Gun() || g.ribbonSlashes.push({ // [R41 P2] 총기 주인공: 필살기에도 검기 없음(일제사격 탄막 r41GunUlt)
          x: rx,
          z: 410,""")
    # 근접 판정 호출 수(검증용 — 총기 주인공이면 0이어야 한다)
    rep("""    const checkMeleeHitbox = (rangeX, rangeZ, dmgRatio, knockX, launchY, hitCount = 1, forceCrit = false) => {
      const g = gameRef.current;
      const p = g.player;""", """    const checkMeleeHitbox = (rangeX, rangeZ, dmgRatio, knockX, launchY, hitCount = 1, forceCrit = false) => {
      const g = gameRef.current;
      const p = g.player;
      if (r41Gun()) R41_GSTAT.melee++; // [R41 P2]""")

    # ───────── 2. 틱 · 그리기 ─────────
    rep("""      r40TickP6(g); // [R40 P6] 조연 · 보스 2페이즈 · 이펙트""", """      r40TickP6(g); // [R40 P6] 조연 · 보스 2페이즈 · 이펙트
      r41TickGun(g); // [R41 P2] 탄환 · 투척물""")
    rep("        overlay.push((o) => drawR41Ink(g, o)); // [R41 P1] 수묵 리본 · 먹물 비산 · 바닥 빛",
        "        overlay.push((o) => drawR41Ink(g, o)); // [R41 P1] 수묵 리본 · 먹물 비산 · 바닥 빛\n        overlay.push((o) => drawR41Gun(g, o)); // [R41 P2] 탄도 · 빔 · 총구 화염 · 연기 · 투척물")

    # ───────── 3. 조작 패드 글자(사격 / 구르기 · 스텝 / 폭약 · 수류탄) ─────────
    rep('React.createElement("span", { className: "text-sm font-black mt-0.5" }, "\\uACF5\\uACA9")',
        'React.createElement("span", { className: "text-sm font-black mt-0.5", "data-testid": "pad-atk" }, r41Gun() ? R41_PAD[r41Gun()][0] : "\\uACF5\\uACA9")')
    rep('React.createElement("span", { className: "relative text-sm font-black mt-0.5" }, "\\uB3CC\\uC9C4")',
        'React.createElement("span", { className: "relative text-sm font-black mt-0.5", "data-testid": "pad-dash" }, r41Gun() ? R41_PAD[r41Gun()][1] : "\\uB3CC\\uC9C4")')
    rep('React.createElement("span", { className: "relative text-sm font-black mt-0.5" }, "\\uC5B4\\uD37C")',
        'React.createElement("span", { className: "relative text-sm font-black mt-0.5", "data-testid": "pad-upper" }, r41Gun() ? R41_PAD[r41Gun()][2] : "\\uC5B4\\uD37C")')

    # ───────── 4. DEV 훅 ─────────
    rep("""          // [R41 P1] 무쌍 · 타격감 검증""", """          // [R41 P2] 총기 아키타입 검증
          r41gun: () => { const g = gameRef.current, p = g.player; return { kind: r41Gun(), on: R41_GUN_ON, stat: Object.assign({}, R41_GSTAT), steps: (g.r41gunSteps || []).slice(), ribbonSlashes: g.ribbonSlashes.length, inkLive: R41_STAT.inkLive, fx3dEll: (g.fx3d || []).filter((e) => e.kind === "ell").length, slashFx: (g.slashFx || []).length, pose: p._poseLast ? p._poseLast.name : null, atkAnim: p.atkAnim, atkSrc: p._atkSrc, comboStep: p.comboStep, y: Math.round(p.y), shotguns: g.r41shotguns || 0, rains: g.r41rains || 0, specials: g.r41specials || 0, gunUlts: g.r41gunUlts || 0, drawn: g.r41gunDrawn || 0, sig: g.r41sig || null, aimZ: R41_GUN.z, pad: ["pad-atk", "pad-dash", "pad-upper"].map((k) => { const e = document.querySelector('[data-testid="' + k + '"]'); return e ? e.innerText : null; }) }; },
          r41gunReset: () => { Object.keys(R41_GSTAT).forEach((k) => { R41_GSTAT[k] = 0; }); const g = gameRef.current; g.r41gunSteps = []; return true; },
          r41gunSet: (st, kind) => { if (kind) R41_GUN_STAGE[st] = kind; else delete R41_GUN_STAGE[st]; return Object.assign({}, R41_GUN_STAGE); },
          r41bullets: () => R41_BUL.filter((b) => b.on).map((b) => ({ x: Math.round(b.x), z: +b.z.toFixed(1), vz: +b.vz.toFixed(2), kind: b.kind, aimed: b.aimed, pierce: b.pierce })),
          r41nades: () => R41_NADE.filter((n) => n.on).map((n) => ({ kind: n.kind, x: Math.round(n.x), z: Math.round(n.z), y: Math.round(n.y), fuse: n.fuse, landed: n.landed })),
          // [R41 P1] 무쌍 · 타격감 검증""")
