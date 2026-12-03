"""R41 P5-I — 최종 보스 3페이즈 강화 + 단비 「신시 어셈블」 10영웅 릴레이 소환 + 김원봉 탄피 · 잔상 보정
(r41_p5.py 끝에서 P5-H 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 새 에셋 없음 — shinsi-R40/ · MANIFEST.json 그대로)

① 김원봉(내부 10 · 화면 11): 황금 탄피 ×1.8 · 먹 외곽선 #111 · 금빛 코어 #fffbeb / #f59e0b · 바닥에 튈 때 2프레임 흰 글린트 /
   달리기 · 점프 · 회피 · 교차 연사 잔상의 처음 불투명도 0.42 ~ 0.62 → 0.70 ~ 0.72(대시 슬라이드 잔상 3개 0.31 ~ 0.42 → 0.70 ~ 0.50)
② 1945 최종 사령관(내부 10 · st11_boss_final1945 · 마지막 스테이지 · 보스러시 아님): 체력 ×1.45 · 패턴 간격 ×0.78 ·
   3페이즈(33% · 흑적 폭주) = 검붉은 압도 결계(받는 피해 −85% · 체력 하한 22%)
③ 결계로 6초(360틱) 버팀 또는 체력 25% 이하 → 단비 시공 포탈 · 10영웅 릴레이(약 8.5초 · 0.65 ~ 0.75초 간격 · 연출 중 보스 · 주인공 무적) →
   보스 체력 15% 선까지만 깎고 홍범도 일격에 결계 붕괴 · 4.5초 대그로기(받는 피해 ×1.5) · 각성 100% · 체력 +40% · 「시공의 길이 열렸다! 마지막 일격을!」
   소환 그림 = 자세 1장 + T3 무기 + 전용 FX 낱장(r41Img · 보스전 진입 때 미리 받고 격파 뒤 비움) · 무기 분리 6명은 기존 쥔 자리 리그로 T3 무기를 손에
조각: r41_mod_p5i.js(모듈 범위) · r41_app_p5i.js(App 범위)
"""


def p5i_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5i.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5i.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      r41gKwbTick(g); // [R41 P5] P5-G 김원봉 이동 잔상 · 기류 띠 · 탄피
""", """      r41gKwbTick(g); // [R41 P5] P5-G 김원봉 이동 잔상 · 기류 띠 · 탄피
      r41iTick(g); // [R41 P5] P5-I 최종 사령관 강화 · 흑적 결계 · 단비 「신시 어셈블」 · 대그로기 · 낱장 캐시
""")


def p5i_kwb(B):
    rep = B.rep
    # 탄피 그림(P5-G 풀 그대로) — ×1.8 · 먹 외곽선 · 금빛 코어 · 튈 때 글린트
    rep("""      S.fillStyle = "#f59e0b"; S.fillRect(-4.5, -1.8, 9, 3.6);
      S.fillStyle = "#fff7d6"; S.fillRect(-4.5, -1.8, 9, 1.2);
""", """      r41iCase(S, c); // [R41 P5] P5-I 탄피 ×1.8 · 먹 외곽선 · 금빛 코어 · 튈 때 2프레임 글린트
""")
    rep("""    let live = 0;
    for (let i = 0; i < K.caseN; i++) {
""", """    let live = 0;
    for (let i = 0; i < (R41I_CASE.hd ? 0 : K.caseN); i++) { /* [R41 P5] P5-I 탄피는 HD 오버레이(r41iCases)로 */
""")
    rep("if (c.y <= 0) { c.y = 0; if (c.b++ < 1) { c.vy = -c.vy * 0.38;", "if (c.y <= 0) { c.y = 0; if (c.b++ < 1) { c.gl = c.t; c.vy = -c.vy * 0.38;")
    rep("c.on = true; c.t = 0; c.b = 0;", "c.on = true; c.t = 0; c.b = 0; c.gl = -9;")
    # 잔상 처음 불투명도 ≈ 0.70
    rep("alpha: { run: 0.42, air: 0.5, dash: 0.62, cross: 0.5 }", "alpha: { run: 0.7, air: 0.7, dash: 0.72, cross: 0.7 }")
    rep('alpha: 0.42 - i * 0.11, shadow: true, name: "slide"', 'alpha: 0.8 - i * 0.1, shadow: true, name: "slide"')


def p5i_boss(B):
    rep = B.rep
    # 3페이즈 진입 = 검붉은 압도 결계
    rep("""        r41F45PhaseFx(g, b, n); // [R41 P5] 검붉은 먹 번짐(장갑 파편 대신)
""", """        r41F45PhaseFx(g, b, n); // [R41 P5] 검붉은 먹 번짐(장갑 파편 대신)
        r41iPhase(g, b, n); // [R41 P5] P5-I 3페이즈 = 검붉은 압도 결계(받는 피해 −85% · 체력 하한 22%)
""")
    # 주인공 타격의 피해 배율 · 결계 체력 하한
    rep("""        const finalDmg = Math.floor(raw);
        target.hp -= finalDmg;
""", """        const finalDmg = Math.floor(raw * (target._r41i ? r41iDmgK(target) : 1)); // [R41 P5] P5-I 흑적 결계 −85% · 소환 중 0 · 대그로기 ×1.5
        target.hp -= finalDmg;
        if (target._r41i) r41iClamp(target); // [R41 P5] P5-I 결계 체력 하한 22% · 소환 중 하한
""")
    # 보스 격파 판정 바로 앞: 다른 길(아군 · 칩 피해)로 깎인 체력도 하한으로
    rep("""            if (g.era === 4 && r41BuddhaOn(g) && !b.quizTriggered) stepBuddhaBarrier(g, b); // [R41 P1] ST.6 고려 외침 · 대몽항쟁 전용(ST.5 왕건전에는 없다)
""", """            if (g.era === 4 && r41BuddhaOn(g) && !b.quizTriggered) stepBuddhaBarrier(g, b); // [R41 P1] ST.6 고려 외침 · 대몽항쟁 전용(ST.5 왕건전에는 없다)
            if (b._r41i) r41iClamp(b); // [R41 P5] P5-I 흑적 결계 · 신시 어셈블 동안 체력 하한(격파 판정 앞)
""")
    # 연출 중 주인공 보호
    rep("""    const hurtPlayer = (dmgBase, label, color, heavy) => {
      const g = gameRef.current;
      const p = g.player;
""", """    const hurtPlayer = (dmgBase, label, color, heavy) => {
      const g = gameRef.current;
      const p = g.player;
      if (r41iProt(g)) { R41I_STAT.guardBlock++; return "shield"; } // [R41 P5] P5-I 신시 어셈블 연출 중 주인공 보호
""")


def p5i_draw(B):
    rep = B.rep
    # 짝꿍 단비는 어셈블 동안 공중 단비(r41iDraw)로 바뀐다
    rep("""          else if (ent.k === "CP") drawCompEnt(g, eObj);
""", """          else if (ent.k === "CP") { if (!r41iHideCp(g)) drawCompEnt(g, eObj); } // [R41 P5] P5-I 단비가 신시 어셈블을 여는 동안은 공중 단비(r41iDraw)
""")
    rep("""        overlay.push((o) => drawR41P5b(g, o)); // [R41 P5] 행주산성 백성의 투석
""", """        overlay.push((o) => drawR41P5b(g, o)); // [R41 P5] 행주산성 백성의 투석
        if (R41G_KW.on) overlay.push((o) => r41iCases(g, o)); // [R41 P5] P5-I 김원봉 황금 탄피(HD · ×1.8 · 먹 외곽선 · 글린트)
        if (g.boss && g.boss._r41i) { overlay.push((o) => r41iDraw(g, o, frameAssets.hero)); screenOverlay.push((c) => r41iHud(g, c)); } // [R41 P5] P5-I 흑적 결계 · 단비 시공 포탈 · 10영웅 · 대그로기 · 막타 팝업
""")


def p5i_dev(B):
    B.rep("""          r41gCineAt: (i, sec) => {""", """          // [R41 P5] P5-I 검증(최종 사령관 강화 · 흑적 결계 · 신시 어셈블 · 김원봉 탄피 / 잔상)
          r41p5i: () => { const g = gameRef.current, b = g.boss, I = b && b._r41i, st = g.stats, p = g.player; return { stage: R39_CUR_STAGE, on: r41iOn(g), rush: !!g.r40rush, final: r41IsFinal(), boss: b ? { hp: b.hp, maxHp: b.maxHp, pct: +(b.hp / b.maxHp * 100).toFixed(2), phase: b.phase, phaseInv: b.phaseInv, stunT: b.stunT, dying: !!b.dying, quiz: !!b.quizTriggered, cdMult: b.atkCdMult, x: b.x, z: b.z, dmgK: r41iDmgK(b), active: !!g.bossActive } : null, I: I ? { hpBase: I.hpBase, cdBase: I.cdBase, st: I.st, bt: I.bt, floor: I.floor, k: I.k, hp0: I.hp0, hpT: I.hpT, t0: I.t0, sh: I.sh, vt: I.t0 != null ? g.tick - I.t0 : null, slots: I.slots } : null, tick: g.tick, em: R41I_EM.slice(), end: R41I_END, cfg: { hpK: R41I.hpK, cdK: R41I.cdK, bar: Object.assign({}, R41I.bar), grog: Object.assign({}, R41I.grog), endHp: R41I.endHp, heal: R41I.heal, gaps: R41I.gaps.slice(), heroes: R41I_HEROES.map((H) => H.name), pop: R41I.pop, line: R41I.line.slice() }, stat: JSON.parse(JSON.stringify(R41I_STAT)), cache: { on: R41I_C.on, own: R41I_C.own.length, st: r41iCacheState() }, kw: { alpha: Object.assign({}, R41G_KW.alpha), caseW: R41I_CASE.w, caseH: R41I_CASE.h, cases: R41G_CASE.filter((c) => c.on).length }, prot: r41iProt(g), player: { hp: st.hp, maxHp: st.maxHp, ult: st.ult, inv: p.invincibleTimer } }; },
          r41iRig: () => { const o = []; for (const H of R41I_HEROES) for (const F of H.figs) if (F.w) { const W = R41I_W[F.w]; o.push({ key: F.w, hero: H.name, pose: F.pose, img: W.img, gun: W.gun || null, fr: r41iRigFr(W) }); } return o; },
          r41gCineAt: (i, sec) => {""")


def apply_i(B):
    p5i_frag(B)
    p5i_kwb(B)
    p5i_boss(B)
    p5i_draw(B)
    p5i_dev(B)
