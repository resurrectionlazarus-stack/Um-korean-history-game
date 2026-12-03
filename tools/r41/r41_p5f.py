"""R41 P5-F — 실플레이 외과 패치(r41_p5.py 끝에서 P5-E 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

① 알림 벨 제거: 레벨업 · 해금 · 공명 · 퀴즈 맞힘 · 토스트의 맑은 '딩동 / 띵'(buddhaChime · relicAwaken) → 낮고 짧은 북(thudHeavy 저피치) · 붓 스침(whooshBlade) · 무음
② 5단(질풍연참 · 피니시) 타격음 = R37 녹음만(sword_slash 연사 + 낮은 sword_cut_hit · 1시대 stone_axe) — 합성 WAV · swing / dash · breath 제거
③ 졸라맨(c40Fig / c40Crowd) 전면 제거 · 서희 담판 = 원화 바탕 · 플레이 폴백 = 먹 번짐
④ 컷씬 자막: 문장 끝 기준 두 줄 · keep-all · balance · pre-line · line-height 1.6(CSS 는 r41_css.css)
⑤ 콤보 해금 감속(격파 목표의 50% / 80%) · 레벨업 회복 6% · ST.7 동래성 수성전 강화
⑩ releaseEraAssets: 4시대 전선 배경(D.bg.fronts)의 sky / ground 캔버스도 해제
조각: r41_mod_p5f.js(모듈 범위) · r41_app_p5f.js(App 범위)
"""


def p5f_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5f.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5f.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      r41P5eTick(g); // [R41 P5] P5-E""", """      r41fSiegeTick(g); // [R41 P5] P5-F 동래성 수성전(조총 일제 사격 · 창칼 일제 돌격 · 압박 표)
      r41P5eTick(g); // [R41 P5] P5-E""")


def p5f_sound(B):
    rep = B.rep
    # ① 이름 → 대체 표: 벨(buddhaChime) 무음 · relicAwaken / levelup = 낮은 북 · coin = 붓 스침 — fr = 피치 고정(부르는 쪽의 r 을 무시)
    rep("""    const R41_SND = { alarm: { horn: 1, gap: 3600 }, levelup: { to: "buddhaChime", v: 0.9, r: 1 }, coin: { to: "buddhaChime", v: 0.55, r: 1.26 }, go: { to: "missionGong", v: 0.7, r: 1.12 }, orb: "", ui: "", bad: "" };""",
        """    const R41_SND = { alarm: { horn: 1, gap: 3600 }, levelup: { to: "thudHeavy", v: 0.5, r: 1, fr: 0.62 }, coin: { to: "whooshBlade", v: 0.6, r: 1, fr: 0.78 }, go: { to: "missionGong", v: 0.7, r: 1.12 }, orb: "", ui: "", bad: "", buddhaChime: "", relicAwaken: { to: "thudHeavy", v: 0.6, r: 1, fr: 0.56 } }; /* [R41 P5] P5-F 알림 벨(buddhaChime · relicAwaken) 제거 → 낮은 북 · 붓 스침 · 무음 */""")
    rep("""          o = { v: (o && o.v || 1) * Q41.v, r: (o && o.r || 1) * Q41.r };""",
        """          o = { v: (o && o.v || 1) * Q41.v, r: Q41.fr || (o && o.r || 1) * Q41.r }; // [R41 P5] P5-F fr = 피치 고정""")
    # ② 5단: 휘두름 · 적중 · 숨소리
    rep("""      sfx(last ? "dash" : "swing");""", """      r41fRushSnd(k, last); // [R41 P5] P5-F 합성 swing / dash → R37 베기 녹음""")
    # 5단 동안의 적중음은 r37Hit(보존 구간 · R35 합성 폴백이 있다)을 거치지 않고 녹음만 — 부르는 자리 3곳(평타 적중 · 양단 막타 · 질풍연참 시작)
    rep("""        if (isCounter) sfx("counter");
""", """        if (isCounter) sfx("counter");
        else if (r41fRushHit(cs >= lastStep ? "heavy" : "light", null, target)) ; // [R41 P5] P5-F 5단 = 녹음만(합성 cutFlurry · cutSever · cutHeavy 폴백 없음)
""")
    rep("""            r37Hit("sever", null, target);""", """            if (!r41fRushHit("sever", null, target)) r37Hit("sever", null, target); // [R41 P5] P5-F""")
    rep("""      r37Hit("flurry");
      r37Effort(4, 4, "heavy");""", """      if (!r41fRushHit("flurry")) r37Hit("flurry"); // [R41 P5] P5-F 질풍연참 시작 = 녹음만
      r37Effort(4, 4, "heavy");""")
    rep("""      if (power > 1) sfx("breath");""", """      if (power > 1) { if (r41fRushOn()) R41F_STAT.rush.breathCut++; else sfx("breath"); } // [R41 P5] P5-F 5단 마무리의 합성 breath 제거""")


def p5f_fig(B):
    rep = B.rep
    # ③ 서희 담판: 하늘 · 산 · 졸라맨 두 명 → 원화 바탕 · 말풍선은 두 인물의 얼굴을 비켜 가운데로
    rep("""      c40Sky(S, "#0b1620", "#1e3a4a");
      S.fillStyle = "#0e2230"; S.beginPath(); S.moveTo(60, 372); S.lineTo(480, 40); S.lineTo(900, 372); S.closePath(); S.fill();
      S.fillStyle = "#071018"; S.fillRect(0, 352, C40_W, 188);
      c40Disc(S, 480, 250, 170, "#f59e0b", 0.07 + 0.03 * Math.sin(t * 3));
      const wob = M.phase === "right" ? Math.sin((now - M.tr) / 40) * 5 : 0;
      c40Fig(S, 720 + wob, 352, 1.7, { col: "#020608", hat: "horn", pose: M.phase === "right" ? "arms" : "point", flip: true, cloth: "#164e63" });
      c40Fig(S, 210, 352, 1.6, { col: "#020608", hat: "gat", cloth: "#1d4ed8", pose: M.phase === "right" ? "point" : "stand" });
      // 소손녕의 말풍선
      S.save();
      S.fillStyle = "rgba(2,6,23,0.9)"; S.strokeStyle = "#7dd3fc"; S.lineWidth = 2.5;
      S.beginPath(); S.roundRect(250, 58, 420, 132, 14); S.fill(); S.stroke();
      S.beginPath(); S.moveTo(620, 190); S.lineTo(660, 216); S.lineTo(640, 190); S.closePath(); S.fill();""",
        """      r41fMiniBg(S, M, now); // [R41 P5] P5-F 졸라맨 제거 → 원화 r41_seohui_02(없으면 01 · 수묵 바탕)
      // 소손녕의 말풍선(서희 · 소손녕의 얼굴을 가리지 않게 가운데 위)
      S.save();
      S.fillStyle = "rgba(2,6,23,0.88)"; S.strokeStyle = "#7dd3fc"; S.lineWidth = 2.5;
      S.beginPath(); S.roundRect(310, 54, 350, 136, 14); S.fill(); S.stroke();
      S.beginPath(); S.moveTo(612, 190); S.lineTo(664, 214); S.lineTo(636, 190); S.closePath(); S.fill();""")
    rep("""      S.fillText("거란 장수 소손녕", 268, 68);""", """      S.fillText("거란 장수 소손녕", 326, 64);""")
    rep("""      const L0 = r41Wrap(S, "\\"" + q.say + "\\"", 384);
      for (let i = 0; i < L0.length && i < 4; i++) S.fillText(L0[i], 268, 94 + i * 24);""",
        """      const L0 = r41Wrap(S, "\\"" + q.say + "\\"", 318);
      for (let i = 0; i < L0.length && i < 4; i++) S.fillText(L0[i], 326, 90 + i * 24);""")
    # ③ 플레이 화면의 폴백 사람(원화를 읽는 중) → 먹 번짐
    rep("""            c40Fig(S, e.x, e.z - (down ? 0 : e.lift || 0), 1.3, figO(e.flash > 0 ? "#f8fafc" : f[0], f[1], f[2], f[3], down ? "fall" : e.cheer > 0 ? "arms" : e.atk > 0 ? "spear" : e.mv ? "run" : "stand", true, e.face < 0));""",
        """            if (!down) r41fInk(S, e.x, e.z - (e.lift || 0), 1.3, e.flash > 0); // [R41 P5] P5-F 졸라맨 → 먹 번짐(쓰러진 자리는 그림자만)""")
    rep("""            c40Fig(S, x - 4, z - 44 + bob, 0.95, figO("#0b1220", "#1d4ed8", "helmet", null, "spear", true, false));""",
        """            r41fInk(S, x - 4, z - 44 + bob, 0.8, false); // [R41 P5] P5-F 기수 졸라맨 → 먹 번짐""")
    rep("""          c40Fig(S, a.x, a.z + (a.mv ? Math.sin(a.mv * 0.5) * 2 : 0), gw ? 1.45 : 1.28, figO("#111827", gw ? "#b91c1c" : "#e5e7eb", gw ? "gat" : null, gw ? null : "#f8fafc", up.phase === 3 ? "arms" : a.atk > 0 ? "spear" : a.mv ? "run" : "stand", true, a.dir < 0));""",
        """          r41fInk(S, a.x, a.z + (a.mv ? Math.sin(a.mv * 0.5) * 2 : 0), gw ? 1.45 : 1.28, false); // [R41 P5] P5-F 의병 졸라맨 → 먹 번짐""")
    rep("""            c40Fig(S, fx, rf.z + Math.sin((rf.walk + i * 5) * 0.4) * 2, i === 1 ? 0.8 : 1.1, figO("#1f2937", i === 2 ? "#d6d3d1" : "#f5f5f4", i === 2 ? "gat" : null, null, "stand", false, false));""",
        """            r41fInk(S, fx, rf.z + Math.sin((rf.walk + i * 5) * 0.4) * 2, i === 1 ? 0.8 : 1.1, true); // [R41 P5] P5-F 피란민 졸라맨 → 먹 번짐""")
    # 저격 전경: 원화가 없을 때 옛 실루엣(c40Fig) 대신 아무것도 그리지 않는다(과녁 고리는 그대로)
    rep("""      if (!r41SnipeFg(S, N, now, pull)) c40Fig(S, 150, 520, 3.3, { col: "#000", hat: "helmet", pose: "aim", pull, arrow: N.phase !== "result" });""",
        """      r41SnipeFg(S, N, now, pull); // [R41 P5] P5-F 전경 원화만(없으면 졸라맨 대신 빈 전경)""")


def p5f_cap(B):
    rep = B.rep
    rep('''"data-testid": "cinema-cap" }, V.cap,''', '''"data-testid": "cinema-cap" }, r41fCap(V.cap),''')


def p5f_combo(B):
    rep = B.rep
    # ⑤ HUD '다음 단까지 N격파' = 레벨까지 남은 격파와 격파 문턱까지 남은 수 가운데 큰 쪽
    rep("""      return { step, kills: r41KillsTo(g.stats, step === 5 ? R41_COMBO.lv5 : R41_COMBO.lv4), open: C.max >= step };""",
        """      return { step, kills: Math.max(r41KillsTo(g.stats, step === 5 ? R41_COMBO.lv5 : R41_COMBO.lv4), (step === 5 ? C.k5 : C.k4) - (g.stats.kills || 0)), open: C.max >= step }; // [R41 P5] P5-F 격파 문턱""")
    # 레벨이 먼저 닿으면 배너를 미루고, 격파 문턱에서 열릴 때 띄운다
    rep("""      const U = r41SkillFor(skillUnlockOf(lv, gameRef.current.era)); // [R41 P5] 근접 전용 해금은 총기 주인공에게 알리지 않는다
      if (!U) return;""", """      const U = r41SkillFor(skillUnlockOf(lv, gameRef.current.era)); // [R41 P5] 근접 전용 해금은 총기 주인공에게 알리지 않는다
      if (!U) return;
      if (U.combo41 && !gameRef.current._r41fAnn && r41ComboSt(gameRef.current).byLv < U.combo41) { R41F_STAT.ann.held++; return; } // [R41 P5] P5-F 격파 문턱 전에는 미룬다""")
    rep("""        if (how === "tier") r41ComboNote(g, C.max, "tier");""", """        if (how === "tier") r41ComboNote(g, C.max, "tier");
        else r41fAnnounce(g, C.max); // [R41 P5] P5-F 격파 문턱에서 열린 단의 배너""")
    # 레벨업 회복 6% · 동래성 수성 중 0
    rep("""        st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * R41_LV.healK)); // [R41 P5] P5-D 레벨업 회복 = 최대 체력의 25%(전에는 전부)""",
        """        if (r41fSiegeOn(g)) R41F_STAT.siege.heal++; else st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * R41_LV.healK)); // [R41 P5] P5-F 레벨업 회복 = 최대 체력의 6%(P5-D 25%) · 동래성 수성 중 0""")


def p5f_siege(B):
    rep = B.rep
    rep("""    const spawnPickup = (x, z, type) => {
      const g = gameRef.current;
""", """    const spawnPickup = (x, z, type) => {
      const g = gameRef.current;
      if (type === "MEAT" && r41fSiegeOn(g)) { R41F_STAT.siege.meat++; return; } // [R41 P5] P5-F 동래성 수성 중 고기 드랍 없음
""")
    rep("""      const dmg = Math.round(dmgBase * PLAYER_DMG_TAKEN * r40TakenK(g, heavy)); // [R40 P2] 강타 경감 · 갈림길""",
        """      const dmg = Math.round(dmgBase * PLAYER_DMG_TAKEN * r40TakenK(g, heavy) * r41fSiegeK(g)); // [R40 P2] 강타 경감 · 갈림길 · [R41 P5] P5-F 동래성 수성 피해 배율
      if (r41fSiegeOn(g)) R41F_STAT.siege.dmg += dmg;""")


def p5f_release(B):
    B.rep("""          if (D.bg.act2) for (const k of Object.keys(D.bg.act2)) zero(D.bg.act2[k]);""",
          """          if (D.bg.act2) for (const k of Object.keys(D.bg.act2)) zero(D.bg.act2[k]);
          if (D.bg.fronts) for (const f of Object.values(D.bg.fronts)) if (f) { zero(f.sky); zero(f.ground); } // [R41 P5] P5-F 4시대 전선 배경의 sky / ground 도 해제""")


def p5f_dev(B):
    B.rep("""          // [R41 P5] P5-E 검증(30장 연결 · 컷씬 · 엔딩 · 개틀링 · 활시위 · 퀴즈)
""", """          // [R41 P5] P5-F 검증(알림 벨 · 5단 녹음 · 졸라맨 · 자막 · 콤보 해금 · 동래성)
          r41p5f: () => { const g = gameRef.current, C = r41ComboSt(g); return { stage: R39_CUR_STAGE, stat: JSON.parse(JSON.stringify(R41F_STAT)), snd: { r37snd: Object.assign({}, g.r37snd || {}), r35snd: Object.assign({}, g.r35snd || {}) }, combo: C, gate: Object.assign({}, R41F_GATE), healK: R41_LV.healK, siege: { on: r41fSiegeOn(g), pressOn: R41F_SIEGE_ON.v, press: r41Press() ? r41Press().name : null, maxAtk: r41MaxAtk(g), cfg: Object.assign({}, R41F_SIEGE, { press: null }) }, hp: g.stats.hp, maxHp: g.stats.maxHp }; },
          r41fCap: (s) => r41fCap(s),
          r41fPair: (a, b) => r41PairCmp(a, b),
          r41fQuiz: (n) => { const out = []; for (let i = 0; i < (n || 20); i++) { const L = drawExam(gameRef.current.era, [], 3, Math.random, QUIZ_BANK); const x = L[L.length - 1]; if (x && x.kind41 === "ox") out.push({ id: x.id, stage41: x.stage41 || null }); } return out; },
          r41fMidExtra: (st) => (R41_MIDQ_EXTRA[st] || []).map((q) => q.question),
          r41fGateOn: (on) => { R41F_GATE.on = !!on; return R41F_GATE.on; },
          r41fSiegeCfg: (o) => { Object.assign(R41F_SIEGE, o || {}); return Object.assign({}, R41F_SIEGE, { press: null }); },
          r41fRushTest: () => { const g = gameRef.current, p = g.player; p.comboStep = 4; p.comboResetTimer = 20; startRush(); return !!p.rush; },
          // [R41 P5] P5-E 검증(30장 연결 · 컷씬 · 엔딩 · 개틀링 · 활시위 · 퀴즈)
""")


def apply_f(B):
    p5f_frag(B)
    p5f_sound(B)
    p5f_fig(B)
    p5f_cap(B)
    p5f_combo(B)
    p5f_siege(B)
    p5f_release(B)
    p5f_dev(B)
