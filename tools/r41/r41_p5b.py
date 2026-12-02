"""R41 PHASE 5-B — 최종 통합 마감(r41_p5.py 의 apply 끝에서 부른다 · 같은 PHASE 5 빌드).

 조각: r41_mod_p5b.js(모듈) · r41_app_p5b.js(App) · r41_draw_p5b.js(렌더 · 루프) · r41_css.css(UI 스킨)
 ① 미구현 연결 4건: 이성계 저격 전경 원화 · 1945 최종 사령관 전용 패턴 / 문구 · 김좌진 walk(r41_p5.py) · 행주 백성 투석      — p5b_links
 ② 척준경(ST.6) · 임진왜란(ST.7) 압박 · 콤보 3 / 4 / 5단 타격 계층                                                    — p5b_combat
 ③ 레벨 기반 3 → 4 → 5단 콤보 해금(무기 등급 = 선행 해금 · 공명)                                                      — p5b_combo
 ④ UI 스킨(다크 수묵 · 혈홍 · 금장) · K.O. 우측 상단 엠블럼 · 화면 중앙 스테이지 콜아웃                                  — p5b_ui
 ⑤ DEV 훅(검증)                                                                                                       — p5b_dev"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def esc(s):
    """원문(esbuild 출력)의 표기로: 비 ASCII 글자 → \\xNN / \\uNNNN (옛 문자열 리터럴의 앵커를 한글로 적기 위한 도우미)"""
    return "".join(ch if ord(ch) < 0x80 else ("\\x%02X" % ord(ch) if ord(ch) < 0x100 else "\\u%04X" % ord(ch)) for ch in s)


def p5b_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5b.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5b.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      const drawR40P3 = (g, S) => {""", readf("r41_draw_p5b.js") + """      const drawR40P3 = (g, S) => {""")
    rep("""      r41P5Tick(g); // [R41 P5] 낱장 미리 받기 · 보스 배너 · 행주산성의 백성""", """      r41P5Tick(g); // [R41 P5] 낱장 미리 받기 · 보스 배너 · 행주산성의 백성
      r41P5bTick(g); // [R41 P5] 콤보 단수 · 콜아웃 · 스테이지 압박 · 투석 · 최종 사령관""")
    rep("""        overlay.push((o) => drawR41P3(g, o)); // [R41 P3] 예약 원화가 없는 아군의 먹 실루엣 · 호랑이 오라 · 지휘 탄막""",
        """        overlay.push((o) => drawR41P3(g, o)); // [R41 P3] 예약 원화가 없는 아군의 먹 실루엣 · 호랑이 오라 · 지휘 탄막
        overlay.push((o) => drawR41P5b(g, o)); // [R41 P5] 행주산성 백성의 투석""")


def p5b_links(B):
    rep = B.rep
    # ── 이성계 저격: 전경 = 원화(조준 → 발사). 화살은 그 활에서 떠난다
    rep("""      c40Fig(S, 150, 520, 3.3, { col: "#000", hat: "helmet", pose: "aim", pull, arrow: N.phase !== "result" });""",
        """      if (!r41SnipeFg(S, N, now, pull)) c40Fig(S, 150, 520, 3.3, { col: "#000", hat: "helmet", pose: "aim", pull, arrow: N.phase !== "result" }); // [R41 P5] 전경 원화(없으면 옛 코드 실루엣)""")
    rep("""c40Arrow(S, 300 + k * (mx - 300), 330 + k * (my - 330), Math.atan2(my - 330, mx - 300), 90, "#f8fafc");""",
        """c40Arrow(S, R41_SNIPE_AT.x + k * (mx - R41_SNIPE_AT.x), R41_SNIPE_AT.y + k * (my - R41_SNIPE_AT.y), Math.atan2(my - R41_SNIPE_AT.y, mx - R41_SNIPE_AT.x), 90, "#f8fafc");""", 2)
    rep("""      if (!r40SnipeDrawArt(S, N, now)) r40SnipeDraw(S, N, now); // [R40 P6] 원화가 있으면 원화 화면""",
        """      if (!r40SnipeDrawArt(S, N, now)) { R41_SNIPE_AT.x = 300; R41_SNIPE_AT.y = 330; r40SnipeDraw(S, N, now); } // [R40 P6] 원화가 있으면 원화 화면""")
    # ── 행주산성의 백성: 때리는 대신 돌을 던진다
    rep("""        r40AllyStrike(g, en, boss ? K.bossK || 0.0025 : K.k);
        e.cd = K.cd + e.slot * 2;""", """        if (K.thrower) r41StoneThrow(g, e, en, boss ? K.bossK || 0.0025 : K.k); else r40AllyStrike(g, en, boss ? K.bossK || 0.0025 : K.k); // [R41 P5] 투석(돌이 닿는 순간 피해)
        e.cd = K.cd + e.slot * 2;""")
    # ── 1945 최종 사령관: 페이즈 표 · 패턴 · 예고 문구 · 연출을 기갑 대장군에서 분리
    rep("""        const P = FINAL_BOSS_PHASES[n];
        b.phase = n;""", """        const P = r41F45Phase(g, b, n) || FINAL_BOSS_PHASES[n]; // [R41 P5] 최종 사령관 전용 페이즈 표
        b.phase = n;""")
    rep(esc("""        setStageToast({ era: 6, fieldName: `PHASE ${n} · 장갑 파괴`, name: P.banner, detail: P.line });"""),
        esc("""        setStageToast({ era: 6, fieldName: P.field || `PHASE ${n} · 장갑 파괴`, name: P.banner, detail: P.line });"""))
    rep("""        sfx("break");
        sfx("bossRoar");
        (g.finalPhaseLog""", """        sfx("break");
        sfx("bossRoar");
        r41F45PhaseFx(g, b, n); // [R41 P5] 검붉은 먹 번짐(장갑 파편 대신)
        (g.finalPhaseLog""")
    rep("""      const startBossSignature = (g, b, p, pat) => {
        const enr = b.enraged;
        const B = bossBase(g, b);
        g.bossPatternLog = g.bossPatternLog || [];
        g.bossPatternLog.push(pat);""", """      const startBossSignature = (g, b, p, pat) => {
        const enr = b.enraged;
        const B = bossBase(g, b);
        g.bossPatternLog = g.bossPatternLog || [];
        g.bossPatternLog.push(pat);
        if (r41F45Sig(g, b, p, pat)) return; // [R41 P5] 1945 최종 사령관 전용 패턴""")
    rep("""      const resolveTeleFx = (g, b, tl) => {
        if (tl.fx === "bolt") {""", """      const resolveTeleFx = (g, b, tl) => {
        if (tl.fx && tl.fx.indexOf("f45") === 0) return r41F45Fx(g, b, tl); // [R41 P5] 최종 사령관 전용 연출
        if (tl.fx === "bolt") {""")
    rep("""(pat === "mg" || pat === "volley" || pat === "bombard" || pat === "laser360" ? 26 : 0);""",
        """(pat === "mg" || pat === "volley" || pat === "bombard" || pat === "laser360" || pat.indexOf("f45") === 0 && pat !== "f45slash" && pat !== "f45dash" ? 26 : 0); // [R41 P5] 긴 전용 패턴""")
    rep(esc("""g.era === 6 ? "기갑 돌격!" : g.era === 1"""), esc("""g.era === 6 ? r41F45On() ? R41_F45.labels.f45dash : "기갑 돌격!" : g.era === 1"""))
    rep("""            } else {
              addShock(b.x + c.dir * 60, b.z, "#f97316", 130, 16);
              addTrauma(0.3);
            }""", """            } else {
              addShock(b.x + c.dir * 60, b.z, "#f97316", 130, 16);
              addTrauma(0.3);
              if (r41F45On()) r41F45Fx(g, b, { fx: "f45slash", dir: c.dir }); // [R41 P5] 돌진 끝의 군도 베기
            }""")
    rep(esc("""label: "기관총 사격!", fx: "bullet", color: "#fde047", quick: true });"""),
        esc("""label: r41F45On() ? R41_F45.labels.f45search : "기관총 사격!", fx: "bullet", color: "#fde047", quick: true });"""))


def p5b_combat(B):
    rep = B.rep
    # ── 콤보 3 · 4 · 5단 타격 계층: 셰이크 / 킥 / 줌 / 히트스톱 · 수묵 리본의 굵기 / 수명 / 겹 · 공명 피해
    rep("""        r41Punch(g, p.facing, finHit ? 3 : heavyHit ? 2 : 1); // [R41 P1] 셰이크 12px + 방향 킥 + 줌펀치""",
        """        r41StepPunch(g, p, p.facing, finHit, heavyHit); // [R41 P1 → P5] 셰이크 12px + 방향 킥 + 줌펀치 — 콤보 3 · 4 · 5단은 단수별 계층(R41_STEP)""")
    rep("""        dmgRatio = r9.ratio;
        if (r9.crit) forceCrit = true;""", """        dmgRatio = r9.ratio * r41ResoK(g); // [R41 P5] 공명(레벨 × 무기 등급): 4 · 5단 피해 ×1.12
        if (r9.crit) forceCrit = true;""")
    rep("""        if (step === 3) {
          chopImpact();
          if (g.era === 2) r31Cleave();
          if (g.era === 4) r33Cleave();
        }""", """        r41StepFeel(g, p, step, hitAny); // [R41 P5] 단수별 정지 · 흔들림
        if (step === 3) {
          chopImpact();
          if (g.era === 2) r31Cleave();
          if (g.era === 4) { r33Cleave(); if (r41Cheok()) r41CheokCleave(g, p); } // [R41 P5] 척준경: 연속 베기
        }""")
    rep("""      const wK = [1.5, 1.78, 2.08][tier - 1];""", """      const SK41 = r41StepInk(g, p); // [R41 P5] 3 · 4 · 5단의 붓 굵기 · 수명 · 겹
      const wK = [1.5, 1.78, 2.08][tier - 1] * SK41.inkW;""")
    rep("""        ms: (o.dur || 280) > 320 ? 340 : R41_FEEL.ribbonMs,
        pool: fin ? 1 : tier >= 2 ? 0.6 : 0.34, lvl: fin ? 2 : 1
      }, now);""", """        ms: SK41.inkMs || ((o.dur || 280) > 320 ? 340 : R41_FEEL.ribbonMs),
        pool: Math.max(SK41.pool, fin ? 1 : tier >= 2 ? 0.6 : 0.34), lvl: Math.max(SK41.lvl, fin ? 2 : 1)
      }, now);
      r41InkEcho(g, p, o, e, SK41, now);""")
    rep("""e.dir, fin ? 9 : 3 + tier, e.pal, fin ? 1.5 : 1, now + (o.delay || 0));""", """e.dir, (fin ? 9 : 3 + tier) + SK41.splat, e.pal, fin ? 1.5 : 1, now + (o.delay || 0));""")
    # 갈래 마무리(내려찍기 · 관통 돌진)가 마지막 타 자리에 오면 그 단수의 타격 계층 · 전용 FX 를 그대로 받는다
    rep("""          const R = areaSlash(200, 84, N === 4 ? 1.5 + pos * (axe ? 0.28 : 0.24) : 1.3 + pos * 0.3, 7, 11.5, N === 4 ? 2 : 1, true);""",
        """          const R = areaSlash(200, 84, N === 4 ? 1.5 + pos * (axe ? 0.28 : 0.24) : 1.3 + pos * 0.3, 7, 11.5, N === 4 ? 2 : 1, true);
          if (pos === N) { r41ComboFx(g2, g2.player, N); r41StepFeel(g2, g2.player, N, R.hits > 0); } // [R41 P5] 마지막 타 자리의 내려찍기""")
    rep("""          const hit = checkMeleeHitbox(250, 44, big ? 2.3 : 1.8, 17, 4, big ? 2 : 1, true);""",
        """          const hit = checkMeleeHitbox(250, 44, big ? 2.3 : 1.8, 17, 4, big ? 2 : 1, true);
          if (pos === N) { r41ComboFx(g2, g2.player, N); r41StepFeel(g2, g2.player, N, hit); } // [R41 P5] 마지막 타 자리의 관통 돌진""")
    # 5단 마무리 자세(atk5_fin): 타격 뒤 p.rush 가 풀려도 잔심 동안 그 장을 유지한다(전에는 1틱만 보이고 atk4_heavy 로 바뀌었다)
    rep("""      p._fin = last;
      p.maxAttackTimer = last ? 24 : 7;""", """      p._fin = last;
      p._r41fin5 = last; // [R41 P5]
      p.maxAttackTimer = last ? 24 : 7;""")
    rep("""      p._fin = step === 4;
""", """      p._fin = step === 4;
      p._r41fin5 = false; // [R41 P5]
""")
    # ── 척준경(ST.6): 공격 간격 · 선딜 · 전진 · 돌진 · 청룡 파동
    rep("""      p.maxAttackTimer = T.dur;
      p.attackTimer = T.dur;
      p.state = "ATTACK";
      p.atkAnim = gun ? "shoot" : step % 2 === 1 ? "atk1" : "atk2";""", """      r41CheokT(g, T, step); // [R41 P5] 척준경: 공격 간격 ×0.8 · 선딜 −1 ~ 2틱
      p.maxAttackTimer = T.dur;
      p.attackTimer = T.dur;
      p.state = "ATTACK";
      p.atkAnim = gun ? "shoot" : step % 2 === 1 ? "atk1" : "atk2";""")
    rep("""      if (p._spinAtk) p.vx = p.facing * 3;
      if (p._r31slam) p.vx = p.facing * 2;""", """      if (r41Cheok() && !gun) p.vx = p.facing * (step === 4 ? R41_CHEOK.finVx : R41_CHEOK.stepVx); // [R41 P5] 척준경: 타마다 밀고 들어간다
      if (p._spinAtk) p.vx = p.facing * 3;
      if (p._r31slam) p.vx = p.facing * 2;""")
    rep("""      p.cdDash = r40Has("hwarang") ? 112 : 150; // [R40 P2] 화랑의 맹세 −25%""", """      p.cdDash = r40Has("hwarang") ? 112 : 150; // [R40 P2] 화랑의 맹세 −25%
      if (r41Cheok()) p.cdDash = Math.round(p.cdDash * R41_CHEOK.dashCdK); // [R41 P5] 척준경: 돌진 재사용 ×0.7""")
    rep("""      p.vx = p.facing * (evo ? 33 : 29);""", """      p.vx = p.facing * (evo ? 33 : 29);
      if (r41Cheok()) r41CheokDash(g, p); // [R41 P5] 선봉 돌파(더 멀리 + 먹빛 궤적)""")
    rep("""        checkMeleeHitbox(evo ? 290 : 245, evo ? 76 : 68, evo ? 2.15 : 1.65, evo ? 15 : 12, 9, evo ? 5 : 4, true);""",
        """        checkMeleeHitbox(evo ? 290 : 245, evo ? 76 : 68, evo ? 2.15 : 1.65, evo ? 15 : 12, 9, evo ? 5 : 4, true);
        if (r41Cheok()) r41CheokRam(g); // [R41 P5] 뚫고 지나간 뒤 한 번 더(2격)""")
    rep("""      if (g.era === 4) r33Dragon(true);""", """      if (g.era === 4) { r33Dragon(true); if (r41Cheok()) r41CheokDragon(g, true); } // [R41 P5] 척준경: 청룡 승천 3연파""")
    rep("""        addShock(cx, gz, P.primary, 210, 18);
        r41Aoe(g, cx, gz, 260, 96, 2.3, 13, 14, 2);""", """        addShock(cx, gz, P.primary, 210, 18);
        r41Aoe(g, cx, gz, 260, 96, 2.3, 13, 14, 2);
        if (r41Cheok()) r41CheokDragon(g, false); // [R41 P5] 5단 시그니처 뒤의 청룡 3연 파동(dragon_stance)""")
    # ── 스테이지 압박(ST.6 · ST.7): 스폰 수치 · 재공격 간격 · 예고 시간 · 웨이브 간격
    rep("""      en.r41 = 1;
      return en;
    };""", """      en.r41 = 1;
      r41PressSpawn(g, en); // [R41 P5] 스테이지 압박(재공격 · 예고 · 속도 · 증원 돌격)
      return en;
    };""")
    rep("""        en.attackCooldown = Math.round((UNIT_CD[tactic] + Math.floor(Math.random() * 24)) * R38_MOB_CD_K); // [R38-2A] 재장전 ×0.85""",
        """        en.attackCooldown = Math.round((UNIT_CD[tactic] + Math.floor(Math.random() * 24)) * R38_MOB_CD_K * (en.r41cdK || 1)); // [R38-2A] 재장전 ×0.85 · [R41 P5] 스테이지 압박""")
    rep("""      const addMobTele = (g, en, t) => (g.mobTele || (g.mobTele = [])).push({ max: t.t, owner: en, ...t,""",
        """      const addMobTele = (g, en, t) => (en.r41teleK && t.t > 12 && (t.t = Math.max(12, Math.round(t.t * en.r41teleK))), g.mobTele || (g.mobTele = [])).push({ max: t.t, owner: en, ...t,""")
    rep("""            g.waveSpawnCd = R41_FEEL.waveGap; // [R41 P1] 30 → 22틱""", """            g.waveSpawnCd = r41Press() ? r41Press().gap : R41_FEEL.waveGap; // [R41 P1] 30 → 22틱 · [R41 P5] ST.6 16 · ST.7 14""")


def p5b_combo(B):
    rep = B.rep
    # 공격 버튼: 4 · 5단이 열릴 때 해금 섬광 + 단수 점
    rep("""" + (skillFx && skillFx.lv === SKILL_LV.finisher ? " r24-unlock" : "")""",
        """" + (skillFx && (skillFx.combo41 || skillFx.lv === R41_COMBO.lv4 || skillFx.lv === R41_COMBO.lv5) ? " r24-unlock" : "")""")
    rep("""          /* @__PURE__ */ React.createElement(Sword, { className: "w-6 h-6" }),""", """          /* @__PURE__ */ React.createElement(Sword, { className: "w-6 h-6" }),
          r41PadPips(hud), /* [R41 P5] 콤보 단수 점 */""")
    rep("""/* @__PURE__ */ React.createElement("span", { className: "r24-tier" }, "LV.", skillBanner.lv)""",
        """/* @__PURE__ */ React.createElement("span", { className: "r24-tier" }, skillBanner.tag41 || "LV." + skillBanner.lv)""")
    rep("""      const U = skillUnlockOf(lv, gameRef.current.era);
      if (!U) return;""", """      const U = r41SkillFor(skillUnlockOf(lv, gameRef.current.era)); // [R41 P5] 근접 전용 해금은 총기 주인공에게 알리지 않는다
      if (!U) return;""")
    # 일시정지 화면의 '기술 해금' 줄(원문은 \\u 이스케이프)
    B.sub(r'\["\\uAE30\\uC220 \\uD574\\uAE08 \(\\uB808\\uBCA8\)", `[^`]*`\]', lambda m: '["기술 해금 (레벨)", r41SkillLine(hud)]', 1)


def p5b_ui(B):
    rep, readf = B.rep, B.readf
    rep("""</style>
<script id="ios-zoom-v2">""", """</style>
<style id="r41-ui">
""" + readf("r41_css.css").rstrip("\n") + """
</style>
<script id="ios-zoom-v2">""")
    # HUD 틀 · 체력 게이지 색(정의 뒤에서 덮는다)
    rep("""    return { background: H.bg, border: `2px solid ${H.frame}`, boxShadow: `inset 0 0 0 1px ${H.inner}, 0 2px 0 rgba(0,0,0,0.6)` };
  };""", """    return { background: H.bg, border: `2px solid ${H.frame}`, boxShadow: `inset 0 0 0 1px ${H.inner}, 0 2px 0 rgba(0,0,0,0.6)` };
  };
  // [R41 P5] HUD 틀 = 수묵 먹판 + 금장 실선(시대 포인트 색은 얇은 윗선으로만) · 체력 게이지 = 혈홍. 모서리 꺾쇠 · 사선 게이지는 r41_css.css
  hudFrame = (era) => {
    const H = ERA_HUD[era] || ERA_HUD[1];
    return { background: "linear-gradient(180deg,rgba(20,15,19,0.93) 0%,rgba(8,7,11,0.95) 62%,rgba(5,4,7,0.96) 100%)", border: "1px solid " + R41_UI.goldLo, borderTop: "1px solid " + R41_UI.gold, boxShadow: "inset 0 1px 0 " + H.accent + "55, inset 0 0 0 1px rgba(0,0,0,0.85), 0 3px 10px rgba(0,0,0,0.7)" };
  };
  for (const k41 of Object.keys(ERA_HUD)) ERA_HUD[k41] = Object.assign({}, ERA_HUD[k41], { hp: ["#7f0d16", "#f43f5e"], frame: R41_UI.goldLo });""")
    rep("""        "data-layout": wide ? "wide" : "classic",""", """        "data-layout": wide ? "wide" : "classic",
        "data-r41ui": "1", /* [R41 P5] UI 스킨 범위 */""")
    # 화면 중앙 콜아웃 상태 + 자동 지움
    rep("""    const [stageToast, setStageToast] = useState(null);""", """    const [stageToast, setStageToast] = useState(null);
    const [r41Call, setR41Call] = useState(null); // [R41 P5] 화면 중앙 스테이지 콜아웃 { key, kind, no, leg, title, sub, year }
    useEffect(() => {
      if (!r41Call) return;
      const t = setTimeout(() => setR41Call((c) => c && c.key === r41Call.key ? null : c), R41_CALL.ms + 40);
      return () => clearTimeout(t);
    }, [r41Call]);""")
    rep("""      setStageToast({ era: eObj.era, name: eObj.name, fieldName: eObj.fieldName, heroCostumeDesc: eObj.heroCostumeDesc, weaponName: eObj.weaponName });""",
        """      if (!R41_CALL.on) setStageToast({ era: eObj.era, name: eObj.name, fieldName: eObj.fieldName, heroCostumeDesc: eObj.heroCostumeDesc, weaponName: eObj.weaponName }); // [R41 P5] 스테이지 시작은 화면 중앙 콜아웃이 알린다""")
    rep("""        setStageToast({ era, fieldName: act[0], name: eraObjOf().name, detail: act[1] });""", """        r41ActNote(g, act); // [R41 P5] 막 문구는 화면 중앙 콜아웃으로""")
    rep("""      setStageToast({ era: g.era, fieldName: act[0], name: eraObjOf().name, detail: act[1] });""", """      r41ActNote(g, act); // [R41 P5] 막 문구는 화면 중앙 콜아웃으로""")
    rep("""      r41OnEngage(g, zi); // [R41 P1] 아레나 청소 · 무쌍 웨이브""", """      r41OnEngage(g, zi); // [R41 P1] 아레나 청소 · 무쌍 웨이브
      r41OnEngageP5b(g, zi); // [R41 P5] 화면 중앙 스테이지 콜아웃(막 전환)""")
    rep("""        stageToast && gameState !== "TITLE" && /* @__PURE__ */ React.createElement("div", { className: "absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-slate-950/90 border-y-2 border-amber-400 px-6 py-2 rounded-2xl shadow-2xl text-center" },""",
        """        r41CallEl(r41Call, gameState), /* [R41 P5] 화면 중앙 스테이지 콜아웃 */
        stageToast && gameState !== "TITLE" && /* @__PURE__ */ React.createElement("div", { className: "absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-slate-950/90 border-y-2 border-amber-400 px-6 py-2 rounded-2xl shadow-2xl text-center r41-toast" },""")
    # K.O. 엠블럼(우측 상단 · 레이더 위) · 콤보 단수(주인공 패널)
    rep("""style: compact ? { transform: "scale(0.78)", transformOrigin: "top right" } : void 0 }, /* @__PURE__ */ React.createElement("div", { className: "rounded-lg p-1.5 w-[155px]", style: hudFrame(currentEra) },""",
        """style: compact ? { transform: "scale(0.78)", transformOrigin: "top right" } : void 0 }, r41KoEl(hud), /* @__PURE__ */ React.createElement("div", { className: "rounded-lg p-1.5 w-[155px]", style: hudFrame(currentEra) },""")
    rep("""/* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, hud.danbi41 ? """,
        """r41ComboEl(hud), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, hud.danbi41 ? """)
    rep("""danbi41: r41FaceUrl(r41DanbiAlert(g) ? "danbi_alert" : "danbi_idle"), // [R41 P5] HUD 초상화""",
        """danbi41: r41FaceUrl(r41DanbiAlert(g) ? "danbi_alert" : "danbi_idle"), // [R41 P5] HUD 초상화
            ko: st.ko || 0, koMile: g.r41mile ? g.r41mile.n : 0, combo41: r41ComboSt(g), // [R41 P5] K.O. 엠블럼 · 콤보 단수""")
    # 캔버스의 K.O.: 숫자는 DOM 엠블럼이 그리고, 구간 달성의 붉은 먹 섬광만 우측 상단에서 번진다
    rep("""        const x = VIEW_W - 20, y = 358;""", """        const x = VIEW_W - 20, y = R41_KO_DOM ? 96 : 358; // [R41 P5] 우측 상단""")
    rep("""            c.lineWidth = 9; c.strokeStyle = "rgba(10,4,6,0.95)"; c.strokeText(M.n + " K.O.!", 0, 0);
            c.fillStyle = "#fee2e2"; c.fillText(M.n + " K.O.!", 0, 0);""", """            if (!R41_KO_DOM) { c.lineWidth = 9; c.strokeStyle = "rgba(10,4,6,0.95)"; c.strokeText(M.n + " K.O.!", 0, 0);
            c.fillStyle = "#fee2e2"; c.fillText(M.n + " K.O.!", 0, 0); } // [R41 P5] 글자는 DOM 깃발(r41-ko-flag)""")
    rep("""        if (!n) return;
        const age = now - (g.r41koT || 0);""", """        if (!n) return;
        if (R41_KO_DOM) { g.r41koDrawn = (g.r41koDrawn || 0) + 1; return; } // [R41 P5] 숫자는 우측 상단 DOM 엠블럼(r41KoEl)
        const age = now - (g.r41koT || 0);""")


def p5b_dev(B):
    B.rep("""          r41banner: (slot) => r41BossIn(gameRef.current, slot || "boss"),""", """          r41banner: (slot) => r41BossIn(gameRef.current, slot || "boss"),
          // [R41 P5] P5-B 검증
          r41p5b: () => { const g = gameRef.current, X = g.r41pr, b = g.boss; return { stage: R39_CUR_STAGE, combo: r41ComboSt(g), comboCfg: Object.assign({}, R41_COMBO), cm: g.r41cm ? { max: g.r41cm.max, reso: g.r41cm.reso, log: g.r41cm.log.slice() } : null, lv: r41Lv(g), resoK: r41ResoK(g), step: R41_STEP, stepLog: (g.r41stepLog || []).slice(), stepFx: Object.assign({}, g.r41sfx || {}), echo: g.r41echo || 0, cheok: r41Cheok() ? Object.assign({}, r41Ck(g)) : null, cheokCfg: R41_CHEOK, press: r41Press(), pr: X ? { beat: X.beat, bars: X.bars, cut: X.cut.slice(), held: X.held, surges: X.surges, surged: X.surged, siege: X.siege, log: X.log.slice() } : null, maxAtk: r41MaxAtk(g), reinforceAt: r41ReinforceAt(g), cap: r41Cap(g), calls: (g.r41callLog || []).slice(), call: g.r41call || null, ko: g.stats.ko || 0, koMile: R41_KO_MILE.slice(), stone: Object.assign({}, R41_STONE_STAT), stones: R41_STONE.filter((s) => s.on).length, snipe: { n: R41_SNIPE_FG.n, last: R41_SNIPE_FG.last, at: Object.assign({}, R41_SNIPE_AT) }, f45: { on: r41F45On(), sig: R41_F45_STAT.sig, fx: R41_F45_STAT.fx, pose: Object.assign({}, R41_F45_STAT.pose), log: R41_F45_STAT.log.slice(), pat: b ? b._r40pat || null : null, phase: b ? b.phase || 0 : 0, labels: g.r40bossLabels || null, tele: (g.bossTele || []).map((t) => ({ shape: t.shape, label: t.label || null, fx: t.fx, t: t.t })) }, kjj: g.r41kjj ? Object.assign({}, g.r41kjj) : null }; },
          r41callout: (zi) => r41Callout(r41CallText(R39_CUR_STAGE, zi == null ? -1 : zi)),
          r41lv: (lv, tier) => { const st = gameRef.current.stats; if (lv) st.level = lv; if (tier) st.weaponTier = tier; return r41ComboSt(gameRef.current); },
          r41levelup: () => { const g = gameRef.current, st = g.stats; st.exp = st.maxExp - 1; killEnemyCredit({ x: g.player.x + 60, z: g.player.z, facing: -1 }); return st.level; },
          r41spawnT: (o, dx, dz) => { const g = gameRef.current; spawnEnemyAt(g.player.x + (dx || 160), g.player.z + (dz || 0), o || {}); const en = g.enemies[g.enemies.length - 1]; if (en) r41TuneMob(g, en); return en ? { unit: en.unit || en.mobRole, cdK: en.r41cdK || 1 } : null; }, // 웨이브 스폰과 같은 길(무쌍 수치 + 스테이지 압박)
          r41press: (on) => { R41_PRESS_OFF.v = on === false; return !R41_PRESS_OFF.v; },
          r41f45: (pat) => { const g = gameRef.current, b = g.boss; if (!b || !g.bossActive || !r41F45On()) return false; b.attackCooldown = 1; b.stunT = 0; b.hitStun = 0; if (pat) { b._r40pat = [pat]; b.patIdx = 0; } else r41F45Phase(g, b, b.phase || 1); return true; },""")


def apply_b(B):
    p5b_frag(B)
    p5b_links(B)
    p5b_combat(B)
    p5b_combo(B)
    p5b_ui(B)
    p5b_dev(B)
