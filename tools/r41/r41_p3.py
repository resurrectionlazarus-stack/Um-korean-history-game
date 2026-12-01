"""R41 PHASE 3 — 11스테이지 대서사 재편 · NPC 실제 피격 · 서희 담판 미니게임.

 A. 구조: 화면 번호(1~11) ↔ 내부 id(옛 세이브 · 원화 이름 그대로) · 2부 구성 스테이지(호란 → 양요) · 세이브 칸 11 · 연표 캠페인 UI ·
    스테이지 원화 계획(주인공 후보 · 예약 원화는 MANIFEST 에 올 때만) · 오프닝/엔딩 컷신 단계 · 서희 담판 미니게임
 B. 연출: 아군 NPC 실제 피격(적의 예고 공격 · 총탄이 아군을 맞힌다) · 스테이지별 기믹(r41_app_p3b.js)"""


def apply(B):
    rep, readf = B.rep, B.readf

    # ───────── 0. 조각 ─────────
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p3.js") + readf("r41_cine_p3.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
        readf("r41_app_p3.js") + readf("r41_app_p3b.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""")
    rep("""      const drawR40P3 = (g, S) => {""", readf("r41_draw_p3.js") + """      const drawR40P3 = (g, S) => {""")

    # ───────── 1. 스테이지 원화 계획: 주인공 후보 · 파일 표 · 다른 번호의 배경 · 예약 원화는 MANIFEST 에 있을 때만 ─────────
    rep("""  function r40StagePlan(man, stage) {""", """  // [R41 P3] 배우 파일 계획 — 예약 원화(R41_RESERVED)와 선택 자세(opt41)는 MANIFEST 에 실제로 있을 때만 넣는다(목록이 비어 있어도 있다고 치지 않는다 → 404 0건)
  var R41_RESERVED = null, R41_HERO2_ON = false;
  var r41ActorPlan = (files, name, dir, prefixOrMap) => {
    const S = ACTOR_SPEC[name];
    if (!S) return null;
    const strict = !!(R41_RESERVED || {})[name];
    const any = Object.keys(files).length > 0;
    const A = { name, era: 0, dir, files: {}, meta: {} };
    const put = (p, must) => {
      const k = typeof prefixOrMap === "string" ? `assets/${dir}/${prefixOrMap}${p}.${S.extPose && S.extPose[p] || S.ext || "png"}` : prefixOrMap[p];
      if (k && (files[k] || !must && !any && !strict)) { A.files[p] = k; A.meta[p] = files[k] || {}; }
    };
    for (const p of [...S.poses, ...S.extra || []]) put(p, false);
    for (const p of S.opt41 || []) put(p, true);
    return S.poses.every((p) => A.files[p]) ? A : null;
  };
  var r41HeroPlan = (files, cand) => {
    const L = Array.isArray(cand) ? cand : [cand];
    for (const nm of L) { const A = r41ActorPlan(files, nm, "hero", (typeof R41_HERO_PREFIX !== "undefined" && R41_HERO_PREFIX || {})[nm] || nm + "_"); if (A) return A; }
    return null;
  };
  function r40StagePlan(man, stage) {""")
    rep("""    if (SA.hero) P.hero = r40ActorPlan(files, SA.hero, "hero", SA.hero + "_");
    for (const kind of Object.keys(SA.kinds || {})) { const nm = SA.kinds[kind]; const A = r40ActorPlan(files, nm, "boss", nm + "_"); if (A) P.kinds[kind] = A; }""",
        """    if (SA.hero) P.hero = r41HeroPlan(files, SA.hero); // [R41 P3] 주인공 후보(예약 원화 → 지금 있는 원화)
    if (SA.hero2) P.hero2 = r41HeroPlan(files, SA.hero2); // 3 · 4구역의 주인공(양요의 어재연)
    for (const kind of Object.keys(SA.kinds || {})) { const nm = SA.kinds[kind]; const A = r41ActorPlan(files, nm, "boss", (typeof R41_ACTOR_FILES !== "undefined" && R41_ACTOR_FILES || {})[nm] || nm + "_"); if (A) P.kinds[kind] = A; }""")
    rep("""    for (const nm of SA.props || []) { const F = R40_PROP_FILES[nm]; const A = Array.isArray(F) ? r40ActorPlan(files, nm, F[0], F[1]) : r40ActorPlan(files, nm, "fx", F); if (A) P.props[nm] = A; }
    for (const nm of (SA.plates || []).filter(Boolean)) { const k = `assets/bg/st${String(stage).padStart(2, "0")}_bg_${nm}.webp`; if (files[k] || !Object.keys(files).length) P.plates[nm] = k; }""",
        """    for (const nm of SA.props || []) { const F = R40_PROP_FILES[nm]; const A = Array.isArray(F) ? r41ActorPlan(files, nm, F[0], F[1]) : r41ActorPlan(files, nm, "fx", F); if (A) P.props[nm] = A; }
    for (const nm of (SA.plates || []).filter(Boolean)) { const k = nm.indexOf("st") === 0 && nm.indexOf("_bg_") > 0 ? `assets/bg/${nm}.webp` : `assets/bg/st${String(stage).padStart(2, "0")}_bg_${nm}.webp`; if (files[k] || !Object.keys(files).length && !(R41_RESERVED || {})[nm]) P.plates[nm] = k; } // [R41 P3] "stNN_bg_이름" = 그 파일 그대로""")
    rep("""      try { if (plan.hero) out.hero = await bake(plan.hero); } catch (e) { fails.push("hero " + e.message); }""",
        """      try { if (plan.hero) out.hero = await bake(plan.hero); } catch (e) { fails.push("hero " + e.message); }
      try { if (plan.hero2) out.hero2 = await bake(plan.hero2); } catch (e) { fails.push("hero2 " + e.message); } // [R41 P3]""")
    rep("""    const C = R40_VIEW_CACHE;
    if (C.era === AS && C.st === SA) return C.out;
    const V = Object.assign({}, AS);
    if (SA.hero) V.hero = SA.hero;""", """    const C = R40_VIEW_CACHE;
    if (C.era === AS && C.st === SA && C.h2 === R41_HERO2_ON) return C.out;
    const V = Object.assign({}, AS);
    const H41 = R41_HERO2_ON && SA.hero2 ? SA.hero2 : SA.hero; // [R41 P3] 3 · 4구역 주인공
    C.h2 = R41_HERO2_ON;
    if (H41) V.hero = H41;""")

    # ───────── 2. 세이브: 칸 11(내부 id 1~11) · 옛 배치 세이브 보정 ─────────
    rep("""    for (let i = 1; i <= 10; i++) stages[i] = r40BlankStage(i);""", """    for (let i = 1; i <= 11; i++) stages[i] = r40BlankStage(i); // [R41 P3] 11칸(내부 id · 11 = 호란과 양요)""")
    rep("""    for (let i = 1; i <= 10; i++) {
      const s = st[i] || st[String(i)];""", """    for (let i = 1; i <= 11; i++) {
      const s = st[i] || st[String(i)];""")
    rep("""    b.cracks.wrongTimelineStages = r40Arr(C.wrongTimelineStages, (x) => x >= 1 && x <= 10).map((x) => x | 0);""",
        """    b.cracks.wrongTimelineStages = r40Arr(C.wrongTimelineStages, (x) => x >= 1 && x <= 11).map((x) => x | 0);
    { // [R41 P3] 옛 10스테이지 세이브: 내부 id 가 그대로라 기록은 그 자리에 남는다. 새로 생긴 칸(호란과 양요)은 앞 스테이지를 깼으면 연다
      const O41 = [1, 2, 3, 4, 5, 6, 7, 11, 8, 9, 10];
      for (let i = 1; i < O41.length; i++) if (b.stages[O41[i - 1]].clears > 0) b.stages[O41[i]].unlocked = true;
      b.layout = 11;
    }""")
    # 중단 저장의 stage 는 내부 id(1~12 · 12 = 양요 = 8번의 2부부터 이어하기)
    rep("""r.v === 1 && r.stage >= 1 && r.stage <= 10 && r.stats""", """r.v === 1 && r.stage >= 1 && r.stage <= 12 && r.stats""")
    rep("""obj.run.v === 1 && obj.run.stage >= 1 && obj.run.stage <= 10 && obj.run.stats""", """obj.run.v === 1 && obj.run.stage >= 1 && obj.run.stage <= 12 && obj.run.stats""")
    rep("""        if (stage < 10) (sv.stages[stage + 1] || (sv.stages[stage + 1] = r40BlankStage(stage + 1))).unlocked = true;
        R40_RELICS.forEach((R) => { if (R.stage <= stage && !sv.unlockedRelics.includes(R.id)) { sv.unlockedRelics.push(R.id); unlocked.push(R); } });""",
        """        const nx41 = r41NextSlot(stage); // [R41 P3] 화면 순서의 다음 칸
        if (nx41) (sv.stages[nx41] || (sv.stages[nx41] = r40BlankStage(nx41))).unlocked = true;
        R40_RELICS.forEach((R) => { if (r41No(R.stage) <= r41No(stage) && !sv.unlockedRelics.includes(R.id)) { sv.unlockedRelics.push(R.id); unlocked.push(R); } });""")
    rep("""addDamagePopup(p.x, p.z, p.y + 130, "STAGE " + stage + " CLEAR · " + gr.grade,""", """addDamagePopup(p.x, p.z, p.y + 130, "STAGE " + r41No(stage) + " CLEAR · " + gr.grade,""")
    rep("""      const sealOk = !!(g.r39sealResult && g.r39sealResult.stage === R39_CUR_STAGE && g.r39sealResult.pass);""",
        """      const sealOk = !!(g.r39sealResult && g.r39sealResult.stage === r41Slot(R39_CUR_STAGE) && g.r39sealResult.pass);""")
    rep("""      const trial = { stage: R39_CUR_STAGE, cards, picked: [], phase: "ask", t0: performance.now(), ms: R39_SEAL.sec * 1000 };""",
        """      const trial = { stage: r41Slot(R39_CUR_STAGE), cards, picked: [], phase: "ask", t0: performance.now(), ms: R39_SEAL.sec * 1000 };""")
    rep("""      g.stats.level = Math.max(g.stats.level, (stage - 1) * 2 + 1);""", """      g.stats.level = Math.max(g.stats.level, (r41No(stage) - 1) * 2 + 1); // [R41 P3] 화면 번호 기준""")

    # ───────── 3. 진행: 화면 순서 · 2부 구성 ─────────
    rep("""      g._r40endDone = false;
      r40StageClear(g, R39_CUR_STAGE); // [R40 P1] 영구 기록(클리어 · 등급 · 봉인 · 분기 · 성물 해금 · 다음 스테이지 해금)
      if (R39_CUR_STAGE < 10) { // [R39 P3] 10스테이지 — 마지막은 광복 엔딩
        r39SetStage(R39_CUR_STAGE + 1);""", """      g._r40endDone = false;
      if (R41_LEG2[R39_CUR_STAGE]) { r41ToLeg2(g, R41_LEG2[R39_CUR_STAGE]); return; } // [R41 P3] 2부 구성(호란 → 양요): 클리어가 아니라 이어서
      r40StageClear(g, r41Slot(R39_CUR_STAGE)); // [R40 P1] 영구 기록(클리어 · 등급 · 봉인 · 분기 · 성물 해금 · 다음 스테이지 해금)
      const next41 = r41NextId(R39_CUR_STAGE);
      if (next41) { // [R41 P3] 11스테이지(화면 순서) — 마지막은 광복 엔딩
        r39SetStage(next41);""")
    rep("""              if (R39_CUR_STAGE < 10) loadStageArt(R39_CUR_STAGE + 1, g.quality.dpr || 1); // [R40 P6] 다음 스테이지 원화도 미리""",
        """              { const nx41 = r41NextId(R39_CUR_STAGE); if (nx41) loadStageArt(nx41, g.quality.dpr || 1); } // [R40 P6 → R41 P3] 다음 스테이지 원화도 미리""")
    rep("""      if (!PERF_OFF.release) releaseStageArt([st, st + 1]);""", """      if (!PERF_OFF.release) releaseStageArt([st, r41NextId(st) || st, R41_LEG_OF[st] || st]);""")
    rep("""      R39_CUR_STAGE = st;
      g.stage = st;
      g.r39sealDone = false;
      g.r39sealPending = null;
      g.r39sealBuff = null;""", """      R39_CUR_STAGE = st;
      g.stage = st;
      g.r39sealDone = !!R41_LEG2[st]; // [R41 P3] 2부 구성의 1부 보스 앞에서는 연표 봉인을 열지 않는다(2부의 최종 보스 앞에서)
      R41_HERO2_ON = false;
      if (R41_BUFF && R41_BUFF.slot !== r41Slot(st)) R41_BUFF = null;
      g.r41leg = R41_LEG_OF[st] ? 2 : 1;
      g.r39sealPending = null;
      g.r39sealBuff = null;""")
    rep("""    const r40EndingSteps = (stage) => stage === 4 ? [{ cine: "balhae" }] :""", """    const r40EndingSteps = (stage) => R41_ENDING[stage] ? r41Steps(R41_ENDING[stage]) : null; // [R41 P3] 스테이지 끝 컷신 표
    const r40EndingStepsR40 = (stage) => stage === 4 ? [{ cine: "balhae" }] :""")
    rep("""    const r40StageOpening = (g, stage) => {
      const key = R40_OPENING[stage];""", """    const r40StageOpening = (g, stage) => {
      if (R41_OPENING) return r41Opening(g, stage); // [R41 P3] 오프닝 단계 표(컷신 · 미니게임)
      const key = R40_OPENING[stage];""")

    # ───────── 4. UI: 화면 번호 ─────────
    rep("""        Object.values(R39_STAGES).map((S) => {
          const st = sv.stages[S.id];""", """        R41_ORDER.map((id41) => R39_STAGES[id41]).map((S) => { // [R41 P3] 화면 순서 11장
          const st = sv.stages[S.id];""")
    rep(""""STAGE " + String(S.id).padStart(2, "0"), done && st.grade""", """"STAGE " + r41Pad2(S.id), done && st.grade""")
    rep(""""STAGE " + it.st + " 사건을 일어난 순서대로 터치\"""", """"STAGE " + r41No(it.st) + " 사건을 일어난 순서대로 터치\"""")
    rep(""""⑂ 역사의 갈림길 · STAGE " + V.stage""", """"⑂ 역사의 갈림길 · STAGE " + r41No(V.stage)""")
    rep("""`STAGE ${r39StageUi}`""", """`STAGE ${r41No(r39StageUi)}`""")
    rep(""""▶ 이어하기 (STAGE " + r40RunUi.stage + " · \"""", """"▶ 이어하기 (STAGE " + r41No(r40RunUi.stage) + " · \"""")
    rep(""""▶ 이어하기 — STAGE " + P.run.stage + "부터 다시 출발해요!\"""", """"▶ 이어하기 — STAGE " + r41No(P.run.stage) + "부터 다시 출발해요!\"""")
    rep("""badge: "🔨 유물 각성 퀴즈 (STAGE " + S.id + " · " + (i + 1) + "차 돌파)" }) : q);""",
        """badge: "🔨 유물 각성 퀴즈 (STAGE " + r41No(S.id) + " · " + (i + 1) + "차 돌파)" }, S.midQuiz[i].upgradeName ? { upgradeReward: Object.assign({}, q.upgradeReward, { weaponLabel: S.midQuiz[i].upgradeName }) } : null) : q);""")
    # 무기 교체 안내의 '이전 무기' 이름도 스테이지 문항 기준(ST.5 에 '별무반 신기군 장검'이 새지 않게) · 전선 보스 등장 토스트의 이름표
    rep("""      const L0 = MID_UPGRADE_QUIZZES[g.era] || [];
      const fromIcon = fromTier <= 1 ?""", """      const L0 = r39MidQuizList(g.era) || []; // [R41 P3]
      const fromIcon = fromTier <= 1 ?""")
    rep("""setStageToast({ era: g.era, fieldName: M.toast[0], name: M.name, detail: M.toast[1] });""", """setStageToast({ era: g.era, fieldName: M.toast[0], name: r39MidName(M, g.zoneIdx, "name"), detail: M.toast[1] }); // [R41 P3] 스테이지 이름표""")
    rep("""      const pool = Object.values(R40_SV.stages).filter((s) => s.unlocked || devMode).map((s) => s.id);""",
        """      const pool = R41_ORDER.filter((id41) => (R40_SV.stages[id41] || {}).unlocked || devMode); // [R41 P3] 화면 순서""")

    # ───────── 5. 버프 · 중간보스 이름 ─────────
    rep("""  var r40AtkK = (g, st) => (r40Has("chilji") && st.combo >= 15 ? 1.15 : 1) *""", """  var r40AtkK = (g, st) => r41BuffAtk() * (r40Has("chilji") && st.combo >= 15 ? 1.15 : 1) *""")
    rep("""  var r40TakenK = (g, heavy) => (heavy && r40Has("tripitaka") ? 0.6 : 1) *""", """  var r40TakenK = (g, heavy) => r41BuffTaken() * (heavy && r40Has("tripitaka") ? 0.6 : 1) *""")
    rep("""      setPlayerBubble(`\\u{1F479} \\uC911\\uAC04\\uBCF4\\uC2A4 [${M.name}] \\uCD9C\\uD604!`, 120);""",
        """      setPlayerBubble(`\\u{1F479} \\uC911\\uAC04\\uBCF4\\uC2A4 [${mb.name}] \\uCD9C\\uD604!`, 120); // [R41 P3] 스테이지 이름표(엔진 이름이 새지 않게)""")

    # ───────── 6. 컷신 엔진: 미니게임 단계 ─────────
    rep("""      if (st.snipe) return r40SnipeStart();
      const key = st.cine || st.cineBy && st.cineBy();""", """      if (st.snipe) return r40SnipeStart();
      if (st.mini) return r41MiniStart(st.mini); // [R41 P3] 서희 담판
      const key = st.cine || st.cineBy && st.cineBy();""")
    rep("""      R.key = key;
      R.shots = C.shots;
      for (let q = 0; q < C.shots.length; q++) if (C.shots[q].art) r40CineArt(C.shots[q].art); // [R40 P6] 이 컷신의 원화를 미리 읽는다""",
        """      R.key = key;
      R.shots = C.shots;
      for (let q = 0; q < C.shots.length; q++) { const s41 = C.shots[q]; if (s41.art41 && !s41.art && r41Has(s41.art41)) s41.art = s41.art41; } // [R41 P3] 예약 원화가 MANIFEST 에 들어왔으면 그 그림으로
      for (let q = 0; q < C.shots.length; q++) if (C.shots[q].art) r40CineArt(C.shots[q].art); // [R40 P6] 이 컷신의 원화를 미리 읽는다""")
    rep("""      if (R.snipe) return r40SnipeFrame(S, now);
      if (!R.shots) return;""", """      if (R.mini) return r41MiniFrame(S, now); // [R41 P3]
      if (R.snipe) return r40SnipeFrame(S, now);
      if (!R.shots) return;""")
    rep("""onPointerDown: (e) => { e.preventDefault(); if (sn) r40SnipePress(); else r40ShotNext(); } },""",
        """onPointerDown: (e) => { e.preventDefault(); if (V.mode === "mini") r41MiniPointer(e); else if (sn) r40SnipePress(); else r40ShotNext(); } },""")
    rep("""sn ? "화면 어디든 터치 · 스페이스 · Enter" : "터치 · Enter = 다음\"""", """V.mode === "mini" ? "카드를 터치하거나 숫자 1 · 2 · 3" : sn ? "화면 어디든 터치 · 스페이스 · Enter" : "터치 · Enter = 다음\"""")
    rep("""          } else if (e.key === " " || e.key === "Enter" || k === "j") {
            e.preventDefault();
            if (syncRef.current.gameState === "SNIPE") r40SnipePress();
            else r40ShotNext();
          }""", """          } else if (r40CineRef.current && r40CineRef.current.mini) { // [R41 P3] 서희 담판 — 숫자 1 · 2 · 3
            if (k === "1" || k === "2" || k === "3") { e.preventDefault(); r41MiniPick(Number(k) - 1); }
          } else if (e.key === " " || e.key === "Enter" || k === "j") {
            e.preventDefault();
            if (syncRef.current.gameState === "SNIPE") r40SnipePress();
            else r40ShotNext();
          }""")

    # ───────── 7. R40 기믹의 스테이지 · 구역 옮기기 ─────────
    # 해전 포격: ST.4 청해진 해적선 → ST.3 3막 기벌포 해전(당 수군) · 천문령 매복(ST.4 3막) · 봉오동 신호(ST.10 2막)
    rep("""      g.r40sea = st === 4 ? { cd: 170, warn: 0, z: 420, ship: 3, sunk: false, fired: 0, hits: 0 } : null; // 청해진 포격""",
        """      g.r40sea = st === 3 ? { cd: 170, warn: 0, z: 420, ship: 3, sunk: false, fired: 0, hits: 0 } : null; // [R41 P3] 기벌포 해전 포격(ST.4 청해진에서 옮김)""")
    rep("""      g.r40sig = st === 9 ? { x: ZONE_CAM[2] + 720, z: 398, used: false, ready: false, volley: 0, hint: false, hits: 0 } : null; // 봉오동 매복 신호
      g.r40ref = null; // 간도 참변 피란민(Z3 클리어 때 등장)
      g.r40atkBuff = 1;
      g.r40p3 = st === 4 || st === 7 || st === 8 || st === 9;""",
        """      g.r40sig = st === 9 ? { zone: 1, kind: "bongo", x: ZONE_CAM[1] + 720, z: 398, used: false, ready: false, volley: 0, hint: false, hits: 0 } : st === 4 ? { zone: 2, kind: "cheonmun", x: ZONE_CAM[2] + 720, z: 398, used: false, ready: false, volley: 0, hint: false, hits: 0 } : null; // [R41 P3] 봉오동 매복 신호(2막) · 천문령 매복(3막)
      g.r40ref = null; // 간도 참변 피란민(Z3 클리어 때 등장)
      g.r40atkBuff = 1;
      g.r40p3 = st === 3 || st === 4 || st === 7 || st === 8 || st === 9;""")
    rep("""        (g.mobShots || (g.mobShots = [])).push({ x: g.cameraX + VIEW_W + 20, z: sea.z, y: 58, vx: -11, vz: 0, life: 110, dmg: 90, kind: "ball", label: "해적선 투석 포격!", src: "MID", cannon: true });""".replace("        (g", "      (g"),
        """      (g.mobShots || (g.mobShots = [])).push({ x: g.cameraX + VIEW_W + 20, z: sea.z, y: 58, vx: -11, vz: 0, life: 110, dmg: 90, kind: "ball", label: "당 수군 투석 포격!", src: "MID", cannon: true });""")
    rep("""addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 130, "해적선 명중! " + (3 - s2.ship) + "/3", true, "불덩이 반사", 0, "#fde047");""",
        """addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 130, "당 함선 명중! " + (3 - s2.ship) + "/3", true, "불덩이 반사", 0, "#fde047");""")
    rep("""addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 160, "해적선 격침!", true, "+6,000 · 적 전체 경직", 0, "#38bdf8");""",
        """addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 160, "당 함선 격침!", true, "+6,000 · 적 전체 경직", 0, "#38bdf8");""")
    rep("""addTimer(30, () => setCompanionBubble("📜 828년 장보고는 완도에 청해진을 세워 해적을 소탕하고 당 · 신라 · 일본을 잇는 바닷길을 지켰어요.", 250));""",
        """addTimer(30, () => setCompanionBubble("📜 676년 기벌포 — 신라 수군은 설인귀가 이끈 당 수군을 스물두 번 싸워 물리쳤어요. 삼국 통일을 마무리한 바다 싸움이에요!", 250));""")
    # 의병 봉기: 임진왜란 2막 → 3막 행주대첩
    rep("""      if (up && zi === 1 && up.phase === 0) { // 임진왜란 — 끝없이 몰려오는 왜군""", """      if (up && zi === 2 && up.phase === 0) { // [R41 P3] 3막 행주대첩 — 끝없이 몰려오는 왜군""")
    rep("""        if (up.phase === 1 && g.zoneIdx === 1) {""", """        if (up.phase === 1 && g.zoneIdx === 2) {""")
    rep("""      if (st === 7 && zi === 2 && g.r40up && g.r40up.phase === 2) { // 왜장 격파 — 의병은 만세를 부르고 물러난다""",
        """      if (st === 7 && zi === 3 && g.r40up && g.r40up.phase === 2) { // 왜장 격파 — 의병은 만세를 부르고 물러난다""")
    rep("""      if (st === 9 && zi === 2 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("sujagi", offer)); return; }
      offer();""", """      if (r41OnZoneClear(g, st, zi, offer)) return; // [R41 P3] 구역 사이 컷신(고창 · 견훤 귀부 · 동래성 뒤의 절망 3컷) — 수자기 컷신은 양요(8번 2부)의 엔딩으로
      offer();""")
    # 신호 깃발(봉오동 · 천문령)
    rep("""        if (!sg.used && g.zoneIdx === 2) {""", """        if (!sg.used && g.zoneIdx === sg.zone) {""")
    rep("""          if (!sg.hint && Math.abs(p.x - sg.x) < 560) { sg.hint = true; setCompanionBubble("📜 봉오동은 깊은 골짜기예요. 적을 셋 넘게 끌어들인 뒤 신호 깃발에 닿으면 매복한 독립군이 일제 사격!", 250); }""",
        """          if (!sg.hint && Math.abs(p.x - sg.x) < 560) { sg.hint = true; setCompanionBubble(sg.kind === "cheonmun" ? "📜 천문령은 험한 고갯길이에요. 당군을 셋 넘게 끌어들인 뒤 매복 깃발에 닿으면 통나무와 불화살이 쏟아져요!" : "📜 봉오동은 깊은 골짜기예요. 적을 셋 넘게 끌어들인 뒤 신호 깃발에 닿으면 매복한 독립군이 일제 사격!", 250); }""")
    rep("""    const r40SignalFire = (g, sg) => {
      sg.used = true;""", """    const r40SignalFire = (g, sg) => {
      if (sg.kind === "cheonmun") return r41Cheonmun(g, sg); // [R41 P3] 천문령 산악 매복 · 화공
      sg.used = true;""")
    # 수자기 · 어재연(조연) → 양요 4막 광성보의 수자기만(어재연은 직접 조작)
    rep("""      if (st === 9) { // 2막 광성보 — 수자기와 어재연 장군
        const sx = ZONE_CAM[1] + 560;
        r40Ent(g, "st09_sujagi", sx, 362, { role: "sujagi", pose: "wave1" });
        r40Ent(g, "st09_eojaeyeon", sx - 52, 376, { role: "eoj", pose: "idle", hx: sx - 52, hz: 376, name: "어재연 장군", hp: 99 });
      }""", """      if (st === 12) r40Ent(g, "st09_sujagi", ZONE_CAM[3] + 180, 362, { role: "sujagi", pose: "wave1" }); // [R41 P3] 4막 광성보의 수자기(어재연은 주인공)
      r41StageSetup(g, st);""")
    rep("""      if (st === 7 && zi === 0 && !X.vig) { // 동래성 — 먼저 맞서 싸우던 의병 셋(차례로 쓰러진다)""", """      r41OnEngageP3(g, st, zi); // [R41 P3] 실제 피격 아군 · 스테이지 기믹
      if (false && st === 7 && zi === 0 && !X.vig) { // (R40) 동래성 의병 셋 — R41 의 60초 수성전으로 대체""")
    rep("""      if (st === 8 && zi === 3 && !X.charge) { // 우금치 — 고개 위 개틀링 진지 둘 · 함께 달려 오르는 농민군""", """      if (st === 8 && zi === 3 && !X.charge) { // 우금치 — 고개 위 개틀링 진지 둘(농민군은 R41 의 소모 돌격 웨이브 r41Nong)""")
    rep("""        for (let i = 0; i < 6; i++) r40Ent(g, i % 2 ? "st08_nongmin_b" : "st08_nongmin_a", L - 30 - i * 40, 360 + (i * 47) % 120, { role: "nong", pose: "run", slot: i, side: (i % 3 - 1) * 16 });""",
        """        g.r41nong = { t: 40, waves: 0, shout: 0 }; // [R41 P3] 죽창 농민군 연속 돌격(불사 좀비 6명 고정 배치 폐기)""")
    rep("""      if (st === 9 && zi === 3 && !X.kjj) { // 청산리 — 북로군정서 김좌진 합류""", """      if (st === 9 && zi === 2 && !X.kjj) { // [R41 P3] 3막 청산리 — 북로군정서 김좌진 합류(능동형 사령관)""")
    rep("""{ role: "kjj", pose: "point", name: "김좌진 장군", hold: 110, side: -18 });""",
        """{ role: "kjj", pose: "point", name: "김좌진 장군", hold: 110, side: -18, r41: true, kind41: "kjj", immortal: true, hp: 99, kb: 0, hurt: 0, inv: 0, rot: 0, dx41: 0 }); // [R41 P3] 실제 피격 대상(쓰러지지 않는 사령관)""")
    rep("""      if (st === 5 && zi === 3 && r40CineOk(g)) addTimer(50, () => { if (syncRef.current.gameState === "PLAYING") r40PlayCine("manbugyo"); });""",
        """      // [R41 P3] 만부교(942)는 일리천(936) 뒤의 일 — 스테이지 엔딩으로 옮겼다""")
    rep("""      if (st === 9 && zi === 2) { // 광성보 함락 — 어재연 전사 · 수자기 피탈(뒤이어 수자기 컷신)""", """      if (false) { // (R40) 광성보 함락 연출 — R41: 양요 2부의 엔딩(r41BossDown)으로""")
    rep("""      if (st === 9) b.phase = 0;""", """      if (st === 9 || st === 12) b.phase = 0; // 기갑 대장군 전용 3페이즈는 광복(내부 10)에서만
      r41BossSpawned(g, b, st); // [R41 P3]""")
    rep("""      if (g.era === 5 && g.bgAct2 && bgRef.current !== g.bgAct2 && R39_CUR_STAGE !== 8) { // [R40 P6] ST.8 우금치(1894. 11)는 설원이 아니다""",
        """      if (g.era === 5 && g.bgAct2 && bgRef.current !== g.bgAct2 && R39_CUR_STAGE === 11) { // [R41 P3] 설원은 호란(8번 1부)만 — 임진왜란 · 우금치는 아니다""")
    # 김좌진(R40 의 93.7% idle · 170px 후퇴) · 우금치 불사 농민군 → R41 재구현
    rep("""        } else if (role === "kjj") {
          if (e.hold > 0) { e.hold--; e.pose = "point"; e.face = 1; continue; }
          if (g.bossActive && g.boss && !g.boss.dying && Math.abs(g.boss.x - e.x) < 170) { e.x += e.x < g.boss.x ? -2.4 : 2.4; e.pose = "idle"; continue; } // 보스에게는 붙지 않는다(지휘)
          const r = r40AllyStep(g, e, { reach: 60, k: 0.08, cd: 44, spd: 3 });
          e.pose = r === "hit" || r === "atk" ? "atk1" : "idle";
          e.lift = r === "mv" ? Math.abs(Math.sin(e.mv * 0.45)) * 2.2 : 0;""", """        } else if (role === "kjj") {
          r41Kjj(g, e); // [R41 P3] 능동형 사령관: 적 · 보스를 직접 사격 + 6초마다 측면 일제사격 지휘""")
    rep("""        } else if (role === "nong") { // 우금치 돌격 — 달리다가(run) 기관포에 쓰러진다(fall) · 적이 없으면 숨을 고른다(idle)
          if (gatFire && !(X.fallCd > 0) && e.x > g.cameraX + 40) { // 한 번의 사격에 한 명씩(90틱 간격) — 마지막 두 명은 끝까지 남는다
            let alive = 0;
            for (let k = 0; k < L.length; k++) if (L[k].role === "nong") alive++;
            if (alive > 2) { X.fallCd = 90; e.role = "down"; e.pose = "fall"; e.t = 0; e.keep = 520; e.flash = 6; r40Fx("r40_gatling_impact", e.x, e.z, 0, 0.7, 12, 0, -1, 0); continue; }
          }
          const r = r40AllyStep(g, e, { reach: 60, k: 0.035, cd: 60, spd: 3.4 });
          e.pose = r === "mv" || r === "hit" || r === "atk" ? "run" : "idle";
          e.lift = r === "mv" ? Math.abs(Math.sin(e.mv * 0.5)) * 2.5 : 0;""", """        } else if (e.r41) {
          if (r41AllyTick(g, e, L, i)) continue; // [R41 P3] 실제 피격 아군(의병 · 명군 · 농민군 · 견훤)""")
    # 적의 공격이 아군을 맞힌다: 예고 공격(가르기 · 찌르기) 판정 + 적의 표적 고르기
    rep("""        if (p.invincibleTimer > 0 || p.downTimer > 0 || !teleInside(tl, p)) return;
        logUnit(g, "hit", o.unit || "MID");""", """        r41TeleAllies(g, tl, o, teleInside); // [R41 P3] 같은 공격 범위 안의 아군 NPC 도 맞는다
        if (p.invincibleTimer > 0 || p.downTimer > 0 || !teleInside(tl, p)) return;
        logUnit(g, "hit", o.unit || "MID");""")
    rep("""              if (stepUnitAI(g, en, p, attackers < maxAtk)) attackers++;""", """              const t41 = r41Target(g, en, p); // [R41 P3] 일부 적은 가까운 아군 NPC 를 노린다(아군을 겨눈 기관포 진지는 공격 순번을 기다리지 않는다)
              if (stepUnitAI(g, en, t41, attackers < maxAtk || t41 !== p && !!en.anchored)) attackers++;""")
    rep("""      const addMobTele = (g, en, t) => (g.mobTele || (g.mobTele = [])).push({ max: t.t, owner: en, ...t });""",
        """      const addMobTele = (g, en, t) => (g.mobTele || (g.mobTele = [])).push({ max: t.t, owner: en, ...t, tgt41: en._r41t && en._r41t.r41 && en._r41t.role !== "down" ? en._r41t : null }); // [R41 P3] 아군을 겨눈 조준은 그 아군을 따라간다(주인공 쪽으로 돌아가지 않는다)""")
    rep("""            if (tl.t > tl.lockAt && !tl.fixed) {
              tl.tx += (p.x - tl.tx) * 0.14;
              tl.tz += (p.z - tl.tz) * 0.14;
            }""", """            if (tl.t > tl.lockAt && !tl.fixed) {
              const q41 = tl.tgt41 ? tl.tgt41.r41 ? tl.tgt41 : null : p; // [R41 P3] 아군을 겨눴으면 그 아군을 따라간다(쓰러졌으면 마지막 자리)
              if (q41) { tl.tx += (q41.x - tl.tx) * 0.14; tl.tz += (q41.z - tl.tz) * 0.14; }
            }""")
    rep("""      r41TickGun(g); // [R41 P2] 탄환 · 투척물""", """      r41TickGun(g); // [R41 P2] 탄환 · 투척물
      r41TickP3(g); // [R41 P3] 아군 피격(총탄) · 스테이지 기믹""")
    # 구역이 끝나려는 순간(적 전멸 · 웨이브 끝): R41 이 붙잡을 일이 있으면(60초 수성 · 연속 중간보스 · 호위) 구역을 닫지 않는다
    rep("""            } else if (g.r40preBoss && g.zoneIdx === 3) { // [R40 P6] 4막 웨이브를 모두 막으면 최종 보스""",
        """            } else if (r41HoldZone(g)) { // [R41 P3] 60초 수성 · 이어지는 중간보스 · 호위가 끝나기 전에는 구역을 닫지 않는다
            } else if (g.r40preBoss && g.zoneIdx === 3) { // [R40 P6] 4막 웨이브를 모두 막으면 최종 보스""")
    rep("""        const BOSS_POSE = { tiger: tigerPose, golem: golemPose, hanwu: hanwuPose, cavalry: cavalryPose, siege: siegePose, bannerman: bannermanPose, mech: mechPose, paduban: padubanPose };""".replace("        const", "      const"),
        """      const BOSS_POSE = { tiger: tigerPose, golem: golemPose, hanwu: hanwuPose, cavalry: cavalryPose, siege: siegePose, bannerman: bannermanPose, mech: mechPose, paduban: padubanPose };
      BOSS_POSE.r41wajang = r41WajangBossPose; // [R41 P3] 6자세 지휘관을 최종 보스로(우키타 · 미군 지휘관)""")
    rep("        screenOverlay.push((c) => drawR41Hud(g, c)); // [R41 P1] K.O. · 달성 연출 · 필살기 화면 장악",
        "        screenOverlay.push((c) => drawR41Hud(g, c)); // [R41 P1] K.O. · 달성 연출 · 필살기 화면 장악\n        overlay.push((o) => drawR41P3(g, o)); // [R41 P3] 예약 원화가 없는 아군의 먹 실루엣 · 호랑이 오라 · 지휘 탄막\n        screenOverlay.push((c) => drawR41P3Hud(g, c)); // [R41 P3] 수성전 남은 시간 · 스테이지 버프")
    rep("""        r40PushEnts(g, entities, visL, visR); // [R40 P6] 조연 · 아군 · 오브젝트""", """        r40PushEnts(g, entities, visL, visR); // [R40 P6] 조연 · 아군 · 오브젝트
        R41_HERO2_ON = R39_CUR_STAGE === 12 && g.zoneIdx >= 2; // [R41 P3] 양요 4막 = 어재연""")
    # 4시대 4막 선녀 해설(홍건적 · 왜구)은 5번(왕건)에서는 일리천으로
    rep("""      if (era === 4 && zi === 3) addTimer(90, () => setCompanionBubble("📜 1361년 홍건적이 개경까지 쳐들어왔어요. 남쪽 바닷가에선 왜구가 날뛰어요 — 두 적을 막아 내고 개경을 되찾아요!", 200));""",
        """      if (era === 4 && zi === 3) addTimer(90, () => setCompanionBubble(R39_CUR_STAGE === 5 ? "📜 936년 일리천 — 고려군의 맨 앞에 견훤이 섰어요. 아버지를 본 후백제 군사들은 창을 내려놓았지요. 신검의 본진을 무너뜨려요!" : "📜 1361년 홍건적이 개경까지 쳐들어왔어요. 남쪽 바닷가에선 왜구가 날뛰어요 — 두 적을 막아 내고 개경을 되찾아요!", 200));""")

    # ───────── 8. 아군의 표적 · 타격 · 그리기 ─────────
    # 아군의 표적 찾기에 최종 보스 포함 + 보스를 때릴 때의 안전한 경로(무적 구간 · 결계 · 체력 하한)
    rep("""        if (d < bd) { bd = d; best = en; }
      }
      return best;
    };
    const r40AllyStrike = (g, en, k) => {
      const dmg = Math.round(Math.max(240, en.maxHp * (en.isMidBoss ? 0.012 : k || 0.07)));""",
        """        if (d < bd) { bd = d; best = en; }
      }
      const b41 = g.boss; // [R41 P3] 최종 보스도 아군의 표적(등장 연출 중에는 빼고)
      if (g.bossActive && b41 && !b41.dying && !(g.bossIntro > 0)) { const d = Math.abs(b41.x - x) + Math.abs(b41.z - z) * 1.5; if (d < bd) { bd = d; best = b41; } }
      return best;
    };
    const r40AllyStrike = (g, en, k) => {
      if (en === g.boss) return r41AllyHitBoss(g, en, k); // [R41 P3] 보스는 무적 구간 · 결계 · 체력 하한을 지킨다
      if (en.fortress) return 0;
      const dmg = Math.round(Math.max(240, en.maxHp * (en.isMidBoss ? 0.012 : k || 0.07)));""")
    # 조연 그리기: 보스 · 중간보스 원화를 쓰는 아군(견훤) · 앞으로 기운 몸(rot) · 내지르기(dx41)
    rep("""if (e.x < visL - 140 || e.x > visR + 140 || !SA.props[e.art]) continue; entities.push({ z: e.z, k: "R4", o: e }); }""",
        """if (e.x < visL - 140 || e.x > visR + 140 || !(SA.props[e.art] || r41EntArt(SA, e))) continue; entities.push({ z: e.z, k: "R4", o: e }); }""")
    rep("""        const A = SA.props[o.art];
        if (!A) return;
        const pose = A.frames[o.pose] ? o.pose : Object.keys(A.frames)[0];""", """        const A = SA.props[o.art] || r41EntArt(SA, o); // [R41 P3]
        if (!A) return;
        const pose = A.frames[o.pose] ? o.pose : Object.keys(A.frames)[0];""")
    rep("""drawAssetActor(A, pose, o.x, o.z - (o.y || 0), o.face < 0 ? -1 : 1, { sx: 1, sy: 1, rot: 0, lift: o.lift || 0, alpha: Math.max(0, Math.min(1, o.a)), flash: o.flash > 0 ? 0.7 * Math.min(1, o.flash / 6) : 0 });""",
        """drawAssetActor(A, pose, o.x + (o.face < 0 ? -1 : 1) * (o.dx41 || 0), o.z - (o.y || 0), o.face < 0 ? -1 : 1, { sx: 1, sy: 1, rot: o.rot || 0, lift: o.lift || 0, alpha: Math.max(0, Math.min(1, o.a)), flash: o.flash > 0 ? 0.7 * Math.min(1, o.flash / 6) : 0 });""")
    rep("""(o.role === "gwak" ? SA.props.st07_gwakjaeu : SA.props.st07_uibyeong_a) : SA.props[o.art];""",
        """(o.role === "gwak" ? SA.props.st07_gwakjaeu : SA.props.st07_uibyeong_a) : SA.props[o.art] || r41EntArt(SA, o);""")
    # 보스의 예고 공격도 아군을 맞힌다
    rep("""          const inside = teleInside(tl, p);
          resolveTeleFx(g, b, tl);""", """          const inside = teleInside(tl, p);
          r41TeleAllies(g, tl, b, teleInside); // [R41 P3] 보스의 공격도 아군을 맞힌다
          resolveTeleFx(g, b, tl);""")
    # 이름 있는 정예(애술): 예약 원화 스킨 · 이름표
    rep("""const mKey = en.isMidBoss ? en.mid ? en.mid.key : en.mobRole : null;""",
        """const mKey = en._r41skin && frameAssets.kinds && frameAssets.kinds[en._r41skin] ? en._r41skin : en.isMidBoss ? en.mid ? en.mid.key : en.mobRole : null; // [R41 P3] 예약 원화 스킨""", 2)
    rep("""        if ((en.elite || en.isMidBoss) && en.state !== "DYING") {
          const tag = en.mid ? `\\u2605 ${en.name}` : en.isMidBoss ? "\\u2605 MID BOSS" : "\\u2605 ELITE";""",
        """        if ((en.elite || en.isMidBoss || en.r41name) && en.state !== "DYING") {
          const tag = en.r41name ? "\\u2605 " + en.r41name : en.mid ? `\\u2605 ${en.name}` : en.isMidBoss ? "\\u2605 MID BOSS" : "\\u2605 ELITE";""")
    rep("""        } else if (en.unit && en.state !== "DYING" && en.state !== "SPAWN" && r41TagOn(en, g)) { // [R41 P1]""",
        """        } else if (en.unit && !en.r41name && en.state !== "DYING" && en.state !== "SPAWN" && r41TagOn(en, g)) { // [R41 P1]""")

    # ───────── 9. 팔만대장경 부처님의 가호 = ST.6 3막(대몽 항쟁) 중간보스전으로 ─────────
    rep("""target === g.boss && target.fortress""", """target.fortress""", 3)
    rep("""      const g = gameRef.current;
      const b = g.boss;
      if (!b || !b.fortress) return;
      b.fortress.attempts++;""", """      const g = gameRef.current;
      const b = r41BudOf(g); // [R41 P3]
      if (!b || !b.fortress) return;
      b.fortress.attempts++;""")
    rep("""        const gg = gameRef.current;
        const b = gg.boss;
        if (!b || !b.fortress) return;
        if (pass) startBuddhaDescent(gg);""", """        const gg = gameRef.current;
        const b = r41BudOf(gg); // [R41 P3]
        if (!b || !b.fortress) return;
        if (pass) startBuddhaDescent(gg);""")
    rep("""    const startBuddhaDescent = (g) => {
      const b = g.boss;
      if (!b) return;
      g.buddhaFx = { t: 0, max: BUDDHA_FX_T };
      b.stunT = BUDDHA_HIT_AT + 4;""", """    const startBuddhaDescent = (g) => {
      const b = r41BudOf(g); // [R41 P3]
      if (!b) return;
      g.buddhaFx = { t: 0, max: BUDDHA_FX_T };
      b.stunT = BUDDHA_HIT_AT + 4;
      if (b.isMidBoss) { b.hitStun = BUDDHA_HIT_AT + 4; b.uBusy = 0; b.windupTimer = 0; if (g.mobTele) g.mobTele.length = 0; }""")
    rep("""        const gg = gameRef.current;
        const bb = gg.boss;
        if (!bb || !bb.fortress) return;
        bb.fortress = null;""", """        const gg = gameRef.current;
        const bb = r41BudOf(gg); // [R41 P3]
        if (!bb || !bb.fortress) return;
        bb.fortress = null;""")
    rep("""        const TS = FX.fx_tripitaka_scrolls;
        const b = g.boss;""", """        const TS = FX.fx_tripitaka_scrolls;
        const b = g.r41bud || g.boss; // [R41 P3]""")
    rep("""      const drawBuddhaBeams = (g, t, cx, y0, fade) => {
        const b = g.boss;""", """      const drawBuddhaBeams = (g, t, cx, y0, fade) => {
        const b = g.r41bud || g.boss; // [R41 P3]""")
    rep(""""\\u26E9 홍건적 요술 결계 \\u2014 \\uD53C\\uD574 95% \\uAC10\\uC18C\"""", """r41BudLabel(b)""", 2)
    rep("""        if (en.unit === "GATLING" && drawR40Gatling(en, g, alpha, shk, yOff)) { // [R40 P6] 우금치 개틀링 진지(원화)""",
        """        if (en.fortress && en.state !== "DYING") drawFortressDome(en, g); // [R41 P3] 몽골 철기 방진(부처님의 가호로 깬다)
        if (en.unit === "GATLING" && drawR40Gatling(en, g, alpha, shk, yOff)) { // [R40 P6] 우금치 개틀링 진지(원화)""")

    # ───────── 10. 그 밖의 화면 번호 · 연표 카드 · 구역 종료 문구 · 원화 해제 ─────────
    rep("""open ? "미클리어" : "🔒 STAGE " + (S.id - 1) + " 클리어 후\"""", """open ? "미클리어" : "🔒 STAGE " + (r41No(S.id) - 1) + " 클리어 후\"""")
    rep("""H40("div", { className: "text-[10px] font-black text-amber-200 tracking-wider truncate" }, S.zones.map((z) => z.b).join("-")),""",
        """H40("div", { className: "text-[10px] font-black text-amber-200 tracking-wider truncate" }, (S.events || S.zones).map((z) => z.b).join("-")),""")
    rep("""H40("span", { className: "ml-1 text-[8px] text-slate-500" }, "ST." + R.stage)""", """H40("span", { className: "ml-1 text-[8px] text-slate-500" }, "ST." + r41No(R.stage))""")
    rep(""""🔒 STAGE " + R.stage + " 클리어\"""", """"🔒 STAGE " + r41No(R.stage) + " 클리어\"""")
    rep(""""⏳ STAGE " + st + " 연표 봉인 실패 — " + (R39_STAGES[st] || R39_STAGES[1]).zones.map((z) => z.b).join("-") + " 순서를 다시!\"""",
        """"⏳ STAGE " + r41No(st) + " 연표 봉인 실패 — " + ((R39_STAGES[st] || R39_STAGES[1]).events || (R39_STAGES[st] || R39_STAGES[1]).zones).map((z) => z.b).join("-") + " 순서를 다시!\"""")
    rep("""        const take = S.zones.map((z, i) => ({ k: i, name: z.name, year: z.year }));""", """        const take = (S.events || S.zones).map((z, i) => ({ k: i, name: z.name, year: z.year })); // [R41 P3] 2부 구성 스테이지는 사건 카드""")
    rep("""addDamagePopup(p.x, p.z, 60, "ZONE CLEAR!", true, "+1,500 BONUS", 0, "#fde047");""", """addDamagePopup(p.x, p.z, 60, r41ClearText(g), true, "+1,500 BONUS", 0, "#fde047"); // [R41 P3] 동래성 함락 뒤에는 환호하지 않는다""")
    rep("""        const acts = [D.hero, ...Object.values(D.kinds), ...Object.values(D.mobByUnit), ...Object.values(D.props)].filter(Boolean);""",
        """        const acts = [D.hero, D.hero2, ...Object.values(D.kinds), ...Object.values(D.mobByUnit), ...Object.values(D.props)].filter(Boolean);""")
    # 매복 깃발(봉오동 2막 · 천문령 3막)
    rep("""        if (sg && g.zoneIdx === 2) {
          if (!sg.used) {
            c40Flag(S, sg.x, sg.z, 54, 34, sg.ready ? "#ef4444" : "#7f1d1d", "신호", g.rtick * 0.05, "#fef2f2", 130);""",
        """        if (sg && g.zoneIdx === sg.zone) {
          if (!sg.used) {
            c40Flag(S, sg.x, sg.z, 54, 34, sg.ready ? "#ef4444" : "#7f1d1d", sg.kind === "cheonmun" ? "매복" : "신호", g.rtick * 0.05, "#fef2f2", 130);""")
    rep("""            S.strokeStyle = "#fde68a";
            S.lineWidth = 2;
            for (let i = 0; i < 10; i++) {
              S.globalAlpha = sg.volley / 50 *""", """            S.strokeStyle = sg.kind === "cheonmun" ? "#ff9e2c" : "#fde68a";
            S.lineWidth = sg.kind === "cheonmun" ? 3 : 2;
            for (let i = 0; i < 10; i++) {
              S.globalAlpha = Math.min(1, sg.volley / 50) *""")

    # 4시대 문제 은행을 스테이지로 가른다(5번 = 후삼국 통일 문항만)
    rep("""    const pool = (bank[era] || bank[1]).slice();
    const shuffle = (arr) => {""", """    const pool = typeof r41QuizPool === "function" ? r41QuizPool((bank[era] || bank[1]).slice(), era, count) : (bank[era] || bank[1]).slice(); // [R41 P3]
    const shuffle = (arr) => {""")

    # ───────── 11. DEV 훅 ─────────
    rep("""          // [R41 P2] 총기 아키타입 검증""", """          // [R41 P3] 11스테이지 · 아군 · 미니게임 검증
          r41stage: (no, leg) => { if (no) r39SetStage(leg === 2 && R41_LEG2[r41Id(no)] ? R41_LEG2[r41Id(no)] : r41Id(no)); return { no: r41No(R39_CUR_STAGE), id: R39_CUR_STAGE, slot: r41Slot(R39_CUR_STAGE), leg: gameRef.current.r41leg || 1, era: gameRef.current.era, order: R41_ORDER.slice() }; },
          r41info: () => { const g = gameRef.current; const E = eraObjOf(); return { no: r41No(R39_CUR_STAGE), id: R39_CUR_STAGE, leg: g.r41leg || 1, era: g.era, zone: g.zoneIdx, zoneState: g.zoneState, hero: E.heroTitle, boss: E.bossName, field: E.fieldName, zones: r39ZoneNames(R39_CUR_STAGE), gun: r41Gun(), buff: R41_BUFF ? R41_BUFF.name : null, hero2: R41_HERO2_ON, branch: R40_BRANCHES[R39_CUR_STAGE] ? R40_BRANCHES[R39_CUR_STAGE].a.short + "/" + R40_BRANCHES[R39_CUR_STAGE].b.short : null, opening: (R41_OPENING[R39_CUR_STAGE] || []).map((s) => s.cine || (s.mini ? "mini:" + s.mini : "by")), ending: (R41_ENDING[R39_CUR_STAGE] || []).map((s) => s.cine || (s.snipe ? "snipe" : "by")), next: r41NextId(R39_CUR_STAGE), cineLog: (g.r40cineLog || []).slice(-8), miniLog: (g.r41miniLog || []).slice(), legLog: (g.r41legLog || []).slice(), x: g.r41x ? Object.assign({}, g.r41x, { al: undefined }) : null }; },
          r41mini: () => { const g = gameRef.current; return r40RunSeq(r41Steps(R41_OPENING[6]), () => r41AfterOpening(g, 6)); },
          r41miniState: () => { const R = r40CineRef.current; const M = R && R.mini; return M ? { round: M.round, phase: M.phase, okAt: M.okAt, wrong: M.wrong, cards: M.cards.slice(), frames: M.frames, key: R.key } : R ? { key: R.key, i: R.i, mini: null } : null; },
          r41miniPick: (i) => r41MiniPick(i === "ok" ? r40CineRef.current.mini.okAt : i === "no" ? (r40CineRef.current.mini.okAt + 1) % 3 : i, true),
          r41allies: () => (gameRef.current.r40ents || []).filter((e) => e.r41 || e.role === "down" && e.r41was).map((e) => ({ role: e.role, kind: e.kind41 || e.r41was || null, art: e.art, pose: e.pose, x: Math.round(e.x), z: Math.round(e.z), hp: e.hp, a: +e.a.toFixed(2), say: e.sayT > 0 ? e.say : null })),
          r41ally: () => { const g = gameRef.current; return Object.assign({ live: (g.r40ents || []).filter((e) => e.r41).length, down: (g.r40ents || []).filter((e) => e.role === "down" && e.r41was).length }, g.r41al || {}); },
          r41save: () => ({ layout: R40_SV.layout, stages: Object.keys(R40_SV.stages).map(Number), unlocked: R41_ORDER.filter((id) => R40_SV.stages[id].unlocked), cleared: R41_ORDER.filter((id) => R40_SV.stages[id].clears > 0) }),
          r41clearStage: () => { const g = gameRef.current; const b = g.boss; if (b) { b.phaseInv = 0; b.hp = 0; } return !!b; },
          // 지금 스테이지가 화면에 낼 수 있는 글 전부(이름표 · 예고 문구 · 토스트 · 해설 · 퀴즈 · 컷신 자막) — 잔재 검사용
          r41texts: () => {
            const st = R39_CUR_STAGE, S = R39_STAGES[st], era = S.era, out = [];
            const add = (k, v) => out.push(k + ": " + (typeof v === "string" ? v : JSON.stringify(v)));
            add("stage", S); add("acts", R40_ACTS[st] || null); add("eraObj", eraObjOf());
            for (let z = 0; z < 4; z++) {
              const M = era >= 2 ? midbossFor(era, z) : null;
              if (M) add("mid" + z, { name: r39MidName(M, z, "name"), title: r39MidName(M, z, "title"), labels: M.labels || null, toast: M.toast || null, p2line: M.p2line || null, fairy: M.fairy || null });
              if (era >= 2) add("units" + z, rosterFor(era, z).map((u) => r39UnitLabel(UNIT_SPECS[u], { unit: u })));
            }
            if (era === 4) { add("fronts", Object.keys(R31_FRONTS).map((k) => ({ k, toast: R31_FRONTS[k].toast, fairy: R31_FRONTS[k].fairy }))); add("missions", Object.keys(R31_MISSIONS).map((k) => ({ k, title: R31_MISSIONS[k].title, goal: R31_MISSIONS[k].goal }))); }
            add("midQuiz", r39MidQuizList(era)); add("bossLabels", R40_BOSS_LABELS[st] || null); add("phase2", R40_BOSS_PHASE2[st] || null); add("branch", R40_BRANCHES[st] || null); add("bossLine", [R40_BOSS_LINES[st] || null, R41_BOSS_LINES[st] || null]);
            add("relics", R40_RELICS.filter((R) => R.stage === r41Slot(st)).map((R) => R.name + " " + R.eff));
            add("relicArts", (MID_UPGRADE_QUIZZES[era] || []).map((q) => q.upgradeReward && RELIC_ARTS[q.upgradeReward.relic] || null));
            add("cine", [].concat(R41_OPENING[st] || [], R41_ENDING[st] || []).map((s) => s.cine && R40_CINE[s.cine] ? R40_CINE[s.cine].shots.map((sh) => sh.cap) : null));
            return out.join("\\n");
          },
          r41siege: () => { const g = gameRef.current; const S = g.r41x && g.r41x.siege; return S ? { phase: S.phase, t: S.t, max: S.max, sent: S.sent, hud: g.r41siegeHud || 0, log: (g.r41siegeLog || []).slice() } : null; },
          r41siegeSet: (t) => { const g = gameRef.current; const S = g.r41x && g.r41x.siege; if (S) S.t = t; return S ? S.t : null; },
          r41kjj: () => Object.assign({}, gameRef.current.r41kjj || {}),
          r41nong: () => { const g = gameRef.current; const N = g.r41nong; const L = (g.r40ents || []).filter((e) => e.kind41 === "nong" || e.r41was === "nong"); return N ? { waves: N.waves, sent: N.sent || 0, over: !!N.over, live: L.filter((e) => e.r41).length, down: L.filter((e) => e.role === "down").length, poses: L.filter((e) => e.r41).map((e) => e.pose), hp: L.filter((e) => e.r41).map((e) => e.hp), faces: L.filter((e) => e.r41).map((e) => e.face) } : null; },
          r41bud: () => { const g = gameRef.current; const b = g.r41bud; return { on: !!b, name: b ? b.name : null, fortress: !!(b && b.fortress), done: !!(b && b.fortressDone), hp: b ? Math.round(b.hp / b.maxHp * 100) : null, log: (g.buddhaLog || []).slice(-8), bossFortress: !!(g.boss && g.boss.fortress), arrow: !!(g.r41x && g.r41x.arrow) }; },
          r41spawnAlly: (kind, n) => { const g = gameRef.current; for (let i = 0; i < (n || 1); i++) r41Ally(g, kind || "uib", g.player.x - 60 - i * 40, 370 + i * 30, null); return (g.r40ents || []).filter((e) => e.r41).length; },
          // [R41 P2] 총기 아키타입 검증""")
