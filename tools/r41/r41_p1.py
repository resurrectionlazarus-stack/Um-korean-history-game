"""R41 PHASE 1 — 엔진 무쌍화 · 타격감 혁명 · 기술 결함 전량 제거.

 ① 치명 결함 4종: HUD 보스명(스테이지 덮어쓰기 객체) · 이미지 로더 지수 백오프 3회 · 부처님 가호 ST.6 전용 · 보스 아레나 잔존 로밍 몹 청소
 ② 무쌍: K.O. 카운터 HUD + 50/100/200/300 연출 · 동시 활성 상한 14~28 · 동시 공격 6~7 · 대기열 4틱 · 증원 8명 이하
 ③ 밸런스: 잡몹 오토 스케일링 해제(스테이지 진입 전투력 고정) · 잡몹 평타 35% · 보스/중간보스는 완만한 스케일링 · 이동 구간 매복 → 회복 아이템 + 서사
 ④ 4층 수묵 테이퍼드 리본(280ms) + 먹물 비산 + 히트스톱 90ms + 셰이크 12px + 줌펀치 · 3 → 4 → 5콤보 · 필살기 화면 장악
보존 상수(ACTIVE_CAP · R38_HP_K · R38_ROAM_* · 걸음 리듬 구간)는 글자 그대로 둔다 — guard38."""


def apply(B):
    rep, readf = B.rep, B.readf

    # ───────── 0. 조각 넣기: 모듈 범위 · App 범위 · 렌더 범위 ─────────
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p1.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
        readf("r41_app_p1.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""")
    rep("""      const drawR40P3 = (g, S) => {""", readf("r41_draw_p1.js") + """      const drawR40P3 = (g, S) => {""")

    # ───────── 1. 치명 결함 ─────────
    # 1-1 HUD 보스 체력바 이름: 시대 기본 객체 → 스테이지 덮어쓰기 객체(같은 시대를 나눠 쓰는 스테이지에서 옛 보스 이름이 나오던 결함)
    rep("        const eObj = ERAS_DATA[g.era - 1] || ERAS_DATA[0];",
        "        const eObj = eraObjOf(); // [R41 P1] 스테이지 덮어쓰기(보스 이름 · 칭호)가 HUD 까지 간다", count=2)
    # 1-2 이미지 로더: 지수 백오프 최대 3회
    rep("""  var loadImage = (src) => new Promise((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    // [R29] 시작 화면 로딩 진행률용 — 끝난 이미지 수(성공 · 실패 모두)
    const fin = () => {
      state.imgDone = (state.imgDone || 0) + 1;
    };
    img.onload = () => img.decode ? img.decode().then(() => (fin(), res(img)), () => (fin(), res(img))) : (fin(), res(img));
    img.onerror = () => (fin(), rej(new Error("load " + src)));
    img.src = src;
  });""", """  var loadImage = (src) => new Promise((res, rej) => {
    // [R29] 시작 화면 로딩 진행률용 — 끝난 이미지 수(성공 · 실패 모두)
    const fin = () => {
      state.imgDone = (state.imgDone || 0) + 1;
    };
    // [R41 P1] 연결이 한 번 거부돼도 원화가 코드 도형으로 떨어지지 않게 — 지수 백오프(250 → 500 → 1000ms)로 최대 3회 다시 받는다
    const go = (n) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (n) { R41_RETRY.recovered++; state.log.push("retry ok(" + n + ") " + src); }
        return img.decode ? img.decode().then(() => (fin(), res(img)), () => (fin(), res(img))) : (fin(), res(img));
      };
      img.onerror = () => {
        if (n < R41_RETRY.max) { R41_RETRY.tried++; setTimeout(() => go(n + 1), R41_RETRY.base * Math.pow(2, n)); return; }
        R41_RETRY.failed++;
        fin();
        rej(new Error("load " + src));
      };
      if (n < (R41_RETRY.sim || 0)) { setTimeout(img.onerror, 0); return; } // 검증용: 처음 sim 번은 실패로 친다(요청하지 않음)
      img.src = src;
    };
    go(0);
  });""")
    rep("""        e = C[path] = { img: new Image(), ok: false, bad: false };
        e.img.onload = () => { e.ok = true; };
        e.img.onerror = () => { e.bad = true; };
        e.img.src = path;""", """        e = C[path] = { img: new Image(), ok: false, bad: false, n: 0 };
        e.img.onload = () => { e.ok = true; };
        // [R41 P1] 컷신 원화도 지수 백오프로 최대 3회 다시 받는다
        const again = () => {
          if (e.n >= R41_RETRY.max) { e.bad = true; R41_RETRY.failed++; return; }
          const k = e.n++;
          R41_RETRY.tried++;
          setTimeout(() => { const im = new Image(); im.onload = () => { e.ok = true; R41_RETRY.recovered++; }; im.onerror = again; e.img = im; im.src = path; }, R41_RETRY.base * Math.pow(2, k));
        };
        e.img.onerror = again;
        e.img.src = path;""")
    # 1-3 부처님 가호(결계 · 기원)는 ST.6 전용
    rep("            if (g.era === 4 && !b.quizTriggered) stepBuddhaBarrier(g, b);",
        "            if (g.era === 4 && r41BuddhaOn(g) && !b.quizTriggered) stepBuddhaBarrier(g, b); // [R41 P1] ST.6 고려 외침 · 대몽항쟁 전용(ST.5 왕건전에는 없다)")
    # 1-4 구역 돌입 끝: 보스 아레나 잔존 로밍 몹 청소 · 웨이브 머릿수
    rep("""        if (W6) { g.waves = W6.slice(); g.r40preBoss = true; }
        else { g.waves = []; spawnEraBoss(); }
      }
    };""", """        if (W6) { g.waves = W6.slice(); g.r40preBoss = true; }
        else { g.waves = []; spawnEraBoss(); }
      }
      r41OnEngage(g, zi); // [R41 P1] 아레나 청소 · 무쌍 웨이브
    };""")
    rep("gg.waves = W.slice(); gg.r40waveLog", "gg.waves = r41ScaleWaves(gg, W.slice()); gg.r41wave0 = gg.waves.slice(); gg.r40waveLog")

    # ───────── 2. 무쌍 물량 ─────────
    rep("      const CAP = ACTIVE_CAP[g.era] || 0;", "      const CAP = r41Cap(g); // [R41 P1] 스테이지 · 구역별 동시 활성 상한(14~28)")
    rep("          if (SQ && SQ.length && alive < (ACTIVE_CAP[g.era] || 99)) {", "          if (SQ && SQ.length && alive < (r41Cap(g) || 99)) {")
    rep("              g.spawnQcd = 18;", "              g.spawnQcd = R41_FEEL.queueCd; // [R41 P1] 대기열 투입 18틱 → 4틱")
    rep("""          } else if ((g.era === 2 || g.era === 4 || r40Relentless(g)) && g.waves.length && alive <= 2 && !qn && !g.bossActive) { // [R40 P7] 임진왜란 · 우금치도 쉴 틈 없는 증원""",
        """          } else if (g.era >= 2 && g.waves.length && alive <= r41ReinforceAt(g) && !qn && !g.bossActive) { // [R41 P1] 전 스테이지 쉴 틈 없는 증원 — 남은 적 8명 이하(임진왜란 · 우금치 12명)면 다음 웨이브 합류""")
    rep("""            // [R29] 2시대 증원 — 남은 적이 2명 이하면 다음 웨이브가 곧바로 합류(쉴 틈 없는 대군)
            g.waveSpawnCd = 30;""", """            // [R29] 2시대 증원 — 남은 적이 2명 이하면 다음 웨이브가 곧바로 합류(쉴 틈 없는 대군)
            g.waveSpawnCd = R41_FEEL.waveGap; // [R41 P1] 30 → 22틱""")
    rep("  var R25_MAX_ATTACKERS = 3;", "  var R25_MAX_ATTACKERS = 6; // [R41 P1] 동시에 공격하는 적 3 → 6(상한 25명 이상인 구역은 7 · r41MaxAtk)")
    rep("    R25_MAX_ATTACKERS = on ? 2 : 3;", "    R25_MAX_ATTACKERS = on ? 4 : 6;")
    rep("        const maxAtk = g.era >= 2 ? R25_MAX_ATTACKERS : MAX_CONCURRENT_ATTACKERS;", "        const maxAtk = r41MaxAtk(g); // [R41 P1]")
    rep("            killGoal: eraKillGoal(g.era),", "            killGoal: r41KillGoal(g), // [R41 P1] 늘어난 웨이브 머릿수")

    # ───────── 3. 밸런스 ─────────
    # 잡몹: 오토 스케일링 해제 + 평타 35%
    rep("""      applyPowerHpScaling(g.enemies[g.enemies.length - 1], g.stats, era);
    };
    const spawnWave = (count, withElite) => {""", """      r41TuneMob(g, g.enemies[g.enemies.length - 1]); // [R41 P1] 잡몹 오토 스케일링 해제 · 평타 35%
    };
    const spawnWave = (count, withElite) => {""")
    rep("""        g.enemies.push(applyStage1PowerScaling(applyHardcoreStageScaling(buildPaleolithicEnemy(x, z, opts.role, { ...opts, facing: x < g.player.x ? 1 : -1 }, era), era, g.zoneIdx, false), g.stats));""",
        """        g.enemies.push(r41TuneMob(g, applyHardcoreStageScaling(buildPaleolithicEnemy(x, z, opts.role, { ...opts, facing: x < g.player.x ? 1 : -1 }, era), era, g.zoneIdx, false))); // [R41 P1]""")
    # 보스 · 중간보스: 스테이지 진입 전투력은 그대로 따르고, 스테이지 안의 성장은 절반만(지수 0.5) 따른다
    rep("""  function applyPowerHpScaling(entity, stats, era) {
    const f = powerHpFactor(stats, era);""", """  function applyPowerHpScaling(entity, stats, era) {
    // [R41 P1] 완만한 스케일링: 스테이지에 들어설 때의 전투력까지는 그대로, 그 뒤의 성장(레벨업)은 지수 0.5 로만 따라온다
    const f0 = powerHpFactor(stats, era);
    const p0 = stats.powerAtEraStart || 0;
    const grow = p0 > 0 ? Math.max(1, playerPowerOf(stats) / p0) : 1;
    const f = era <= 1 ? Math.pow(grow, STAGE1_EXTENDED_CONFIG.powerHpExp * R41_FEEL.bossGrowthExp) : f0 / grow * Math.pow(grow, R41_FEEL.bossGrowthExp);""")
    # 이동 구간 로밍 매복 → 회복 아이템 + 서사
    rep("""    const r38Roam = (g, p) => {
      const zi = g.zoneIdx;""", """    const r38Roam = (g, p) => {
      if (R41_FEEL.roamOff) return r41RoamRest(g, p); // [R41 P1] 자잘한 매복 스폰 제거 — 물량은 본진 웨이브에, 이동 구간은 회복 · 서사
      const zi = g.zoneIdx;""")

    # ───────── 4. 타격감 ─────────
    rep("  var HITSTOP_HEAVY = 4.6;", "  var HITSTOP_HEAVY = R41_FEEL.hitstopHeavy; // [R41 P1] 강타 90ms")
    rep("  var HITSTOP_LIGHT = 3;", "  var HITSTOP_LIGHT = R41_FEEL.hitstopLight; // [R41 P1] 일반타 40ms")
    rep("  var HITSTOP_FIN = 6.5;", "  var HITSTOP_FIN = R41_FEEL.hitstopFin; // [R41 P1] 피니시 108ms")
    rep("  var HITSTOP_KILL = 5;", "  var HITSTOP_KILL = R41_FEEL.hitstopKill; // [R41 P1] 킬 90ms")
    rep("""        let shX = nx * 26 * tr;
        let shY = ny * 15 * tr;""", """        let shX = nx * R41_FEEL.shakePx * tr; // [R41 P1] 셰이크 피크 12px
        let shY = ny * R41_FEEL.shakePx * R41_FEEL.shakeY * tr;""")
    rep("        addTrauma(heavyHit ? 0.12 + hitCount * 0.05 : 0.06);",
        "        r41Punch(g, p.facing, finHit ? 3 : heavyHit ? 2 : 1); // [R41 P1] 셰이크 12px + 방향 킥 + 줌펀치")
    # 처치 → K.O.
    rep("            r40OnKill(g, en); // [R40 P2]", "            r41Ko(g, en); // [R41 P1] 무쌍 K.O.\n            r40OnKill(g, en); // [R40 P2]")
    rep("""      b.dying = true;
      b.windupTimer = 0;
      g.bossIntro = 0;
      g.slowMo = 26;""", """      b.dying = true;
      r41Ko(g, b); // [R41 P1] 보스 격파도 K.O.
      b.windupTimer = 0;
      g.bossIntro = 0;
      g.slowMo = 26;""")
    rep("""    const R40_RUN_FIELDS = ["level", "exp", "maxExp", "atk", "hp", "maxHp", "score", "sub", "lives", "continues", "awakenedTier", "maxCombo", "kills", "scoreLostByRevive"];""",
        """    const R40_RUN_FIELDS = ["level", "exp", "maxExp", "atk", "hp", "maxHp", "score", "sub", "lives", "continues", "awakenedTier", "maxCombo", "kills", "scoreLostByRevive", "ko"]; // [R41 P1] + 누적 K.O.""")

    # ───────── 5. 4층 수묵 리본 ─────────
    rep("""    const pushRibbon = (o) => {
      const g = gameRef.current;
      const p = g.player;""", """    const pushRibbon = (o) => {
      const g = gameRef.current;
      const p = g.player;
      if (R41_INK_ON) { r41RibbonInk(g, p, o); return; } // [R41 P1] 같은 궤적을 4층 수묵 붓 획으로""")
    rep("""      const drawHeroSwingArc = (A, P, p, g, eObj) => {
        const R = P.arc;""", """      const drawHeroSwingArc = (A, P, p, g, eObj) => {
        if (R41_INK_ON) return; // [R41 P1] 밋밋한 단일 호 폐기 — 수묵 리본이 대신한다
        const R = P.arc;""")
    rep("""      const drawR40Slash = (g, S) => {
        const SA = frameAssets.r40;""", """      const drawR40Slash = (g, S) => {
        if (R41_INK_ON) return; // [R41 P1] 원화 1장 확대 · 회전 검기 폐기
        const SA = frameAssets.r40;""")
    rep("        if (g.fx3d && g.fx3d.length) overlay.push((o) => drawFx3dPass(g, false, o));",
        "        if (g.fx3d && g.fx3d.length) overlay.push((o) => drawFx3dPass(g, false, o));\n        overlay.push((o) => drawR41Ink(g, o)); // [R41 P1] 수묵 리본 · 먹물 비산 · 바닥 빛\n        screenOverlay.push((c) => drawR41Hud(g, c)); // [R41 P1] K.O. · 달성 연출 · 필살기 화면 장악")

    # ───────── 5-2. 대규모 웨이브 렌더 최적화: 원화 몹 · 조연의 발밑 층을 먼저 한 번에 → 몹마다 하던 합성 제거 ─────────
    rep("""        entities.sort((a, b2) => a.z - b2.z);
        loRect = null;""", """        entities.sort((a, b2) => a.z - b2.z);
        r41UnderPass(g, entities, eObj, qt); // [R41 P1] 발밑 층 한 번에 + 합성 1회
        loRect = null;""")
    rep("""        loMark(en.x - 170 * scale - 40, en.z - en.y - (topH + 46) * scale - 60, en.x + 170 * scale + 40, en.z + 60);
        if (en.windupTimer > 0 && en.state !== "DYING") drawWindupRing(en, !!en.isMidBoss);
        if (spawnT > 0) {""", """        loMark(en.x - 170 * scale - 40, en.z - en.y - (topH + 46) * scale - 60, en.x + 170 * scale + 40, en.z + 60);
        const pre41 = en._r41pre === g.rtick; // [R41 P1] 발밑 층은 r41UnderPass 가 이미 그렸다
        if (!pre41 && en.windupTimer > 0 && en.state !== "DYING") drawWindupRing(en, !!en.isMidBoss);
        if (!pre41 && spawnT > 0) {""")
    rep("""        drawContactShadow(ctx, en.x, en.z, MA ? MA.footW : (sheet.footW || shR * 1.6) * scale, en.y);
        const { anim, fi } = enemyAnimOf(en, g);""", """        if (!pre41) drawContactShadow(ctx, en.x, en.z, MA ? MA.footW : (sheet.footW || shR * 1.6) * scale, en.y);
        const { anim, fi } = enemyAnimOf(en, g);""")
    rep("""        if (en.mid && en.mid.aura && en.state !== "DYING" && qt < 2) drawMidAura(en, g);
        if (en.unit === "GATLING" && drawR40Gatling(""",
        """        if (!pre41 && en.mid && en.mid.aura && en.state !== "DYING" && qt < 2) drawMidAura(en, g);
        if (en.unit === "GATLING" && drawR40Gatling(""")
    rep("""        } else if (MA) {
          flushLo();
          en._gaitA = MA;""", """        } else if (MA) {
          if (!pre41) flushLo();
          en._gaitA = MA;""")
    rep("""          flushLoPart();
          if (en._gaitA) en._gaitA = en._walkPose = null;
          const P = mobArtPose(en, g, MB);""", """          if (!pre41) flushLoPart();
          if (en._gaitA) en._gaitA = en._walkPose = null;
          const P = mobArtPose(en, g, MB);""")
    # 달리기 보폭 위상 동기화(대조영): 그리는 순간에만 프레임 · 좌우 위치를 고른다(걸음 리듬 · 자세 함수는 보존 구간 그대로)
    rep("""      const drawAssetActor = (A, name, x, yS, facing, o) => {
        if (PERF_OFF.actors) return;""", """      const drawAssetActor = (A, name, x, yS, facing, o) => {
        if (PERF_OFF.actors) return;
        const SY41 = R41_SYNC_ON && R41_SYNC[A.name]; // [R41 P1] 달리기 보폭 위상 동기화
        if (SY41 && !o.img && (o.alpha == null || o.alpha >= 1) && name.charCodeAt(0) === 114 && name.charCodeAt(1) === 117) { const s41 = r41RunSync(SY41); if (s41) { name = s41.name; x += facing * s41.dx; } }""")
    # 1시대 몹 4종(늑대 · 하이에나 · 곰 · 코뿔소): 어두운 밤 배경에서 어두운 털이 묻힌다 → 몸 뒤에 옅은 빛 테두리(외곽선)
    rep("""        if (T && T[2] > 0 && g.quality.tier < 2) { R40_MOB_GLOW.a = T[2]; r40MobGlow = R40_MOB_GLOW; } else r40MobGlow = null;""",
        """        if (T && T[2] > 0 && g.quality.tier < 2) { R40_MOB_GLOW.a = T[2]; r40MobGlow = R40_MOB_GLOW; } else r40MobGlow = null;
        const R1 = R41_MOB_RIM[R39_CUR_STAGE]; // [R41 P1] 스테이지 배경이 없는 스테이지의 병종 외곽선
        if (!r40MobGlow && R1 && g.quality.tier < 2) { R40_MOB_GLOW.a = R1; r40MobGlow = R40_MOB_GLOW; }""")
    # 군중 정리: 이름표 · 체력바 · 피해 숫자
    rep("""        if (en.state !== "DYING" && en.state !== "SPAWN") {
          const barW = en.elite ? 66 : 50;""", """        if (en.state !== "DYING" && en.state !== "SPAWN" && r41BarOn(en)) { // [R41 P1]
          const barW = en.elite ? 66 : 50;""")
    rep("""        } else if (en.unit && en.state !== "DYING" && en.state !== "SPAWN") {
          const U = UNIT_SPECS[en.unit];
          const tx = en.x;
          const ty = barY - 5;""", """        } else if (en.unit && en.state !== "DYING" && en.state !== "SPAWN" && r41TagOn(en, g)) { // [R41 P1]
          const U = UNIT_SPECS[en.unit];
          const tx = en.x;
          const ty = barY - 5;""")
    rep("""      if (g.damagePopups.length > 28) g.damagePopups.shift();
      g.damagePopups.push({
        x: x + (Math.random() - 0.5) * 26 + stackIdx * 8,
        y: z - y - 92 - stackIdx * 22,
        vy: -3.4,
        scale: isCrit ? 1.55 : 1,
        text: typeof value === "number" ? value.toLocaleString() : value,
        isCrit,
        badge,
        customColor,
        life: 48,
        maxLife: 48
      });""", """      // [R41 P1] 무쌍 물량에서는 화면이 숫자로 덮이지 않게 — 적이 10명을 넘으면 피해 숫자는 최대 14개 · 작게 · 짧게(기술 이름 · 안내 글자는 그대로)
      const crowd41 = typeof value === "number" && g.enemies.length > 10;
      if (crowd41 && g.damagePopups.length >= 14) { g.r41popSkip = (g.r41popSkip || 0) + 1; return; }
      if (g.damagePopups.length > 28) g.damagePopups.shift();
      g.damagePopups.push({
        x: x + (Math.random() - 0.5) * 26 + stackIdx * 8,
        y: z - y - 92 - stackIdx * 22,
        vy: -3.4,
        scale: crowd41 ? isCrit ? 1.15 : 0.82 : isCrit ? 1.55 : 1,
        text: typeof value === "number" ? value.toLocaleString() : value,
        isCrit,
        badge: crowd41 && badge === "CRITICAL!" ? null : badge,
        customColor,
        life: crowd41 ? 34 : 48,
        maxLife: crowd41 ? 34 : 48
      });""")
    rep("""        if (!A) return false;
        flushLo();
        const firing = en.uBusy > 0""", """        if (!A) return false;
        if (en._r41pre !== g.rtick) flushLo();
        const firing = en.uBusy > 0""")
    rep("""          if (pose !== "fall") drawContactShadow(ctx, o.x, o.z, A.footW, 0);
          flushLo();
          drawAssetActor(A, pose, o.x, o.z, o.dir < 0 ? -1 : 1, { sx: 1, sy: 1, rot: 0, lift, alpha });""", """          if (o._r41pre !== g.rtick) { if (pose !== "fall") drawContactShadow(ctx, o.x, o.z, A.footW, 0); flushLo(); } // [R41 P1]
          drawAssetActor(A, pose, o.x, o.z, o.dir < 0 ? -1 : 1, { sx: 1, sy: 1, rot: 0, lift, alpha });""")
    rep("""        if (!lying && o.a > 0.4) drawContactShadow(ctx, o.x, o.z, A.footW, 0);
        flushLo();
        drawAssetActor(A, pose, o.x, o.z - (o.y || 0), o.face < 0 ? -1 : 1,""", """        if (o._r41pre !== g.rtick) { if (!lying && o.a > 0.4) drawContactShadow(ctx, o.x, o.z, A.footW, 0); flushLo(); } // [R41 P1]
        drawAssetActor(A, pose, o.x, o.z - (o.y || 0), o.face < 0 ? -1 : 1,""")

    # ───────── 6. 콤보 단계: 3타 → 4타(Lv.3 / 무기 2단계) → 5타 시그니처(Lv.4 / 무기 3단계) ─────────
    rep("g.stats.level >= SKILL_LV.finisher", "r41Lv(g) >= SKILL_LV.finisher", count=7)
    rep("g.stats.level < SKILL_LV.finisher", "r41Lv(g) < SKILL_LV.finisher")
    rep("st.level < SKILL_LV.finisher", "r41Lv(g) < SKILL_LV.finisher")
    rep("g.stats.level >= SKILL_LV.rush", "r41Lv(g) >= SKILL_LV.rush")
    rep("          g2.rushFinishes = (g2.rushFinishes || 0) + 1;", "          g2.rushFinishes = (g2.rushFinishes || 0) + 1;\n          r41Signature(g2, pp); // [R41 P1] 5콤보 = 시대별 시그니처 폭발")
    rep("      g.ultStrikes = (g.ultStrikes || 0) + 1;", "      g.ultStrikes = (g.ultStrikes || 0) + 1;\n      r41UltFx(g, trueUlt); // [R41 P1] 필살기: 화면 전체 장악")

    # ───────── 7. DEV 훅 ─────────
    rep("""          // [R40 P6] 최종 아트팩 검증""", """          // [R41 P1] 무쌍 · 타격감 검증
          r41: () => { const g = gameRef.current; return { stage: R39_CUR_STAGE, zone: g.zoneIdx, cap: r41Cap(g), maxAtk: r41MaxAtk(g), reinforceAt: r41ReinforceAt(g), queueCd: R41_FEEL.queueCd, waves: (g.waves || []).slice(), wave0: (g.r41wave0 || []).slice(), ko: g.stats.ko || 0, mile: (g.r41mileLog || []).slice(), stat: Object.assign({}, R41_STAT), feel: Object.assign({}, R41_FEEL), theme: r41St().theme, pal: r41Pal(), sig: g.r41sig || null, sigLog: (g.r41sigLog || []).slice(), punch: g.r41punch || null, inkCount: g.r41inkCount || 0, inkDrawn: g.r41inkDrawn || 0, koDrawn: g.r41koDrawn || 0, mileDrawn: g.r41mileDrawn || 0, ultDrawn: g.r41ultDrawn || 0, ultCount: g.r41ultCount || 0, poolDrawn: g.r41poolDrawn || 0, arenaSwept: g.r41arenaSwept || 0, restDrops: g.r41restDrops || 0, retry: Object.assign({}, R41_RETRY), buddha: r41BuddhaOn(g), hitstop: { light: HITSTOP_LIGHT, heavy: HITSTOP_HEAVY, fin: HITSTOP_FIN, kill: HITSTOP_KILL }, hitStopLog: (g.hitStopLog || []).slice(-6), trauma: +g.trauma.toFixed(3), zoom: +g.cameraZoom.toFixed(4), lv: r41Lv(g), killGoal: r41KillGoal(g), inkOn: R41_INK_ON, capOff: R41_CAP_OFF }; },
          r41ko: (n) => { const g = gameRef.current; for (let i = 0; i < (n || 1); i++) r41Ko(g, null); return g.stats.ko; },
          r41sig: () => { const g = gameRef.current; r41Signature(g, g.player); return g.r41sig; },
          r41ult: () => { const g = gameRef.current; g.stats.ult = 100; triggerTrueAwakeningUlt(); return g.r41ultCount || 0; },
          r41mob: () => { const g = gameRef.current; return g.enemies.filter((e) => e.state !== "DYING").map((e) => ({ unit: e.unit || e.mobRole, hp: Math.round(e.hp), maxHp: e.maxHp, dmg: +(e.dmgMult || 1).toFixed(3), dmg0: +(e.r41d0 || 0).toFixed(3), tactic: e.unit && UNIT_SPECS[e.unit] ? UNIT_SPECS[e.unit].tactic : null, elite: !!e.elite, mid: !!e.isMidBoss, r41: e.r41 || 0, powerF: e.powerF })); },
          r41retrySim: (k) => { R41_RETRY.sim = k | 0; return R41_RETRY.sim; },
          r41loadTest: (path) => loadImage(path).then(() => true, () => false),
          r41syncOut: () => { const p = gameRef.current.player; const HA = (r40ArtView(eraAssetsAny(gameRef.current.era, gameRef.current.quality.dpr || 1), gameRef.current.quality.dpr || 1) || {}).hero; return { on: R41_SYNC_ON, name: R41_SYNC_OUT.name, dx: +R41_SYNC_OUT.dx.toFixed(3), pose: p._poseLast ? p._poseLast.name : null, stepT: p.stepT || 0, x: p.x, state: p.state, actor: HA ? HA.name : null, k: HA ? HA.k : null, anchorX: HA ? HA.anchorX : null, poseDX: HA ? HA.poseDX || null : null }; },
          r41spawn: (o, dx, dz) => { const g = gameRef.current; spawnEnemyAt(g.player.x + (dx || 160), g.player.z + (dz || 0), o || {}); const en = g.enemies[g.enemies.length - 1]; return en ? { unit: en.unit || en.mobRole, hp: en.maxHp, x: Math.round(en.x) } : null; },
          r41mobDraw: () => gameRef.current.enemies.map((e) => ({ unit: e.unit || e.mobRole, art: e._mobArt || null, frame: e._assetFrame || null, x: Math.round(e.x), z: Math.round(e.z), scale: e.mobScale || 1 })),
          r41spawnRoam: (n) => { const g = gameRef.current; for (let i = 0; i < (n || 1); i++) { spawnEnemyAt(g.player.x - 200 - i * 40, 400 + i * 20, g.era === 1 ? { role: "WOLF" } : {}); const en = g.enemies[g.enemies.length - 1]; if (en) en.roam = true; } return g.enemies.length; },
          r41hit: (ratio) => { const g = gameRef.current; const st = g.stats; return Math.round((st.atk + st.level * 38) * (ratio || 1) * st.awakenedTier); },
          // [R40 P6] 최종 아트팩 검증""")
