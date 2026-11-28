#!/usr/bin/env python3
"""R40 STEP 2(최종 마스터 아트팩) — 220장 전량 코드 연결.

사용: python -I tools/r40/r40_p6_patch.py shinsi-R40/index.html   (STEP 1 패치가 적용된 빌드에 적용)
 · r40_art.js      (모듈 범위) 새 배우 사양 · 새 병종 · 스테이지 원화 표 · 컷신 원화/새 샷 · 스테이지 묶음 로더
 · r40_app_p6.js   (App 범위)  조연 · 아군 · 오브젝트 로직 · 보스 2페이즈 원화 교체 · 이펙트 풀 · 저격 화면 원화
 · r40_draw_p6.js  (렌더 범위) 깊이 순서에 끼워 그리기 · 개틀링 화염 · 검기 · 빛 테두리 · 새 자세 함수
앵커 수가 다르면 즉시 중단."""
import json
import os
import sys

P = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R40/index.html"
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(P, encoding="utf-8").read()
n = 0


def rep(old, new, count=1):
    global s, n
    c = s.count(old)
    if c != count:
        print("ANCHOR MISMATCH (%d != %d): %r" % (c, count, old[:100]))
        sys.exit(1)
    s = s.replace(old, new)
    n += 1


def readf(name):
    return open(os.path.join(HERE, name), encoding="utf-8").read()


# ───────── 1. 모듈 범위: 스테이지 원화 층(배경별 시인성 정책표는 tools/r40/final/bg_tune.json 에서) ─────────
tune = json.load(open(os.path.join(HERE, "final", "bg_tune.json"), encoding="utf-8"))
tune_js = "{ " + ", ".join("%s: [%s, %s, %s]" % (k, v["dim"], v["rim"], v["mobRim"]) for k, v in tune.items()) + " }"
art = readf("r40_art.js").replace("/*BG_TUNE*/{}", tune_js)
assert "/*BG_TUNE*/" not in art
rep("\n  // src/painters.js\n", "\n" + art + "\n  // src/painters.js\n")

# ───────── 2. 스테이지 구역별 병종 명단 ─────────
rep("""  var rosterFor = (era, zone) => { zone = r40Zr(zone); return""",
    """  var rosterFor = (era, zone) => { const R6 = R40_ROSTER[R39_CUR_STAGE]; if (R6 && (R6[zone] || zone > 3 && R6[3])) return R6[zone] || R6[3]; zone = r40Zr(zone); return""")
# 보스전 증원 병사의 이름표(ST.4 거란 대장의 호위는 당군 원화를 빌린다)
rep("""    const L = S.units && en && en.unit && S.units[en.unit];
    return L || U.name;""", """    const LB6 = R40_BOSS_ON && S.bossUnits && en && en.unit && S.bossUnits[en.unit]; // [R40 P6]
    if (LB6) return LB6;
    const L = S.units && en && en.unit && S.units[en.unit];
    return L || U.name;""")

rep("""  var eraUnitIds = (era) => [.../* @__PURE__ */ new Set([...ERA_ROSTER[era] || [], ...Object.values(ZONE_ROSTER[era] || {}).flat(), ...ERA_EXTRA_UNITS[era] || []])];""",
    """  var eraUnitIds = (era) => [.../* @__PURE__ */ new Set([...ERA_ROSTER[era] || [], ...Object.values(ZONE_ROSTER[era] || {}).flat(), ...ERA_EXTRA_UNITS[era] || [], ...(R40_STAGE_UNITS[R39_CUR_STAGE] && (R39_STAGES[R39_CUR_STAGE] || {}).era === era ? R40_STAGE_UNITS[R39_CUR_STAGE] : [])])]; // [R40 P6] 그 스테이지의 새 유닛""")

# ───────── 3. 시대 묶음 → 스테이지 묶음을 덮은 한 벌 ─────────
rep("""        const AS = eraAssetsAny(g.era, dpr);
        const dawnImg =""", """        const AS = r40ArtView(eraAssetsAny(g.era, dpr), dpr); // [R40 P6] 스테이지 전용 원화 층
        const dawnImg =""")
rep("""      const HA0 = (eraAssetsAny(g.era, g.quality.dpr || 1) || {}).hero;""",
    """      const HA0 = (r40ArtView(eraAssetsAny(g.era, g.quality.dpr || 1), g.quality.dpr || 1) || {}).hero;""")
rep("""      const AS0 = eraAssetsAny(g.era, g.quality.dpr || 1);""",
    """      const AS0 = r40ArtView(eraAssetsAny(g.era, g.quality.dpr || 1), g.quality.dpr || 1);""")
rep("""        frameAssets.items = AS && AS.items ? AS.items : null;""",
    """        frameAssets.items = AS && AS.items ? AS.items : null;
        frameAssets.r40 = AS && AS.r40 ? AS.r40 : null; // [R40 P6] 스테이지 묶음(조연 · 오브젝트 · 이펙트)
        r40FrameSetup(g);""")

# ───────── 4. 구역 배경: 스테이지 배경 이름 · 3겹 배경에서 넘어갈 때의 교차 ─────────
rep("""      const drawFrontBackdrop = (B, g, F) => {""", """      const drawFrontBackdrop = (B, g, F, r40fa = 1) => {""")
rep("""        const want = R33_ZONE_BG[zi];""", """        const want = r40PlateName(g, zi, B) || R33_ZONE_BG[zi]; // [R40 P6] 스테이지 배경이 있으면 그쪽
        // [R40 P6] 스테이지 배경은 그 구역의 카메라 범위 한가운데(보스 아레나는 고정 카메라)에 맞춰 건다 — 좌우 반전 이음매가 화면 끝 10% 밖으로 들어오지 않게
        const zk6 = zi >= 3 && g.bossActive ? 4 : zi;
        const tuned6 = !!R40_BG_TUNE[want];
        const anch6 = tuned6 ? r40PlateAnch(zk6) : 0;""")
rep("""          st = g.r33bg = { era: g.era, cur: want, prev: null, t0: g.tick, z: zi };""",
    """          st = g.r33bg = { era: g.era, cur: want, prev: null, t0: g.tick, z: zi, anch: anch6, anchP: 0 };""")
rep("""        } else if (st.cur !== want) {
          st.prev = zi > st.z || g.r33bgForce != null ? st.cur : null;
          st.cur = want;""", """        } else if (st.cur !== want || tuned6 && anch6 !== st.anch) {
          st.prev = zi > st.z || g.r33bgForce != null || tuned6 ? st.cur : null; // 스테이지 배경으로 바뀔 때는 늘 교차(같은 배경을 다시 맞출 때도)
          st.anchP = st.anch || 0;
          st.anch = anch6;
          st.cur = want;""")
rep("""        const strip = (img, par, yd, hd) => {
          const P2 = 2 * Wd;
          const off = (F.camRX * par * dpr % P2 + P2) % P2;""", """        const strip = (img, par, yd, hd, anch = 0) => {
          const P2 = 2 * Wd;
          const off = ((F.camRX - anch) * par * dpr % P2 + P2) % P2;""")
rep("""        const layer = (L, al) => {""", """        const layer = (L, al, anch = 0) => {""")
rep("""          if (!PERF_OFF.far) strip(L.sky, R33_BG_PAR, 0, H0d + D(2));""", """          if (!PERF_OFF.far) strip(L.sky, R33_BG_PAR, 0, H0d + D(2), anch);""")
rep("""        if (prv) layer(prv, 1);
        layer(cur, a);""", """        if (prv) layer(prv, r40fa, st.anchP || 0);
        layer(cur, a * r40fa, st.anch || 0);""")
rep("""        if (B.fronts) return drawFrontBackdrop(B, g, F);""",
    """        // [R40 P6] 3 · 5 · 6시대 스테이지: 스테이지 배경이 있는 구역부터 전선 배경 방식으로(처음 넘어갈 때 약 1.6초 교차)
        let r40fa = 0;
        if (B.fronts) {
          const pn = r40PlateName(g, Math.max(0, Math.min(3, g.zoneIdx || 0)), B);
          if (!B.far) { g.r40plateOn = !!pn; return drawFrontBackdrop(B, g, F); }
          if (pn) {
            const PL = g.r40pl || (g.r40pl = { on: false, t0: 0 });
            if (!PL.on) { PL.on = true; PL.t0 = PL.fresh ? g.tick - R33_BG_FADE : g.tick; } // 스테이지 첫 구역부터 스테이지 배경이면 교차 없이 바로
            PL.fresh = false;
            r40fa = dawn && dawn.k > 0 ? 0 : Math.min(1, (g.tick - PL.t0) / R33_BG_FADE);
            g.r40plateOn = r40fa > 0;
            if (r40fa >= 1) return drawFrontBackdrop(B, g, F);
          } else {
            if (g.r40pl) { g.r40pl.on = false; g.r40pl.fresh = false; }
            g.r40plateOn = false;
          }
        }""")
rep("""        const keep = 1;
        screen.restore();
        return keep;""", """        const keep = 1;
        screen.restore();
        if (r40fa > 0) drawFrontBackdrop(B, g, F, r40fa); // [R40 P6] 3겹 배경 위로 스테이지 배경이 떠오른다
        return keep;""")

# ───────── 5. 보스: 2페이즈 원화 · 스테이지 패턴 · 예고 문구 · 등장 훅 · ST.8 은 설원으로 바꾸지 않는다 ─────────
rep("""        const AB = frameAssets.kinds && frameAssets.kinds[sheet.kind] || null;""",
    """        const AB = frameAssets.kinds && (b._r40skin && frameAssets.kinds[b._r40skin] || frameAssets.kinds[sheet.kind]) || null; // [R40 P6] 2페이즈 원화""")
rep("""                  const list = b.phase ? FINAL_BOSS_PHASES[b.phase].patterns : BOSS_PATTERNS[g.era] || ["stomp"];""",
    """                  const list = b._r40pat || (b.phase ? FINAL_BOSS_PHASES[b.phase].patterns : BOSS_PATTERNS[g.era] || ["stomp"]); // [R40 P6] 스테이지 보스 패턴""")
rep("""                    const LB4 = g.era === 4 && R33_BOSS_LABELS[pat];""",
    """                    const LB4 = g.r40bossLabels && g.r40bossLabels[pat] || g.era === 4 && R33_BOSS_LABELS[pat]; // [R40 P6] 스테이지 보스 예고 문구""")
rep("""      applyHardcoreStageScaling(g.boss, g.era, 3, true);""",
    """      applyHardcoreStageScaling(g.boss, g.era, 3, true);
      r40BossSpawned(g); // [R40 P6] 스테이지 보스 패턴 · 해설""")
rep("""      if (g.era === 5 && g.bgAct2 && bgRef.current !== g.bgAct2) {""",
    """      if (g.era === 5 && g.bgAct2 && bgRef.current !== g.bgAct2 && R39_CUR_STAGE !== 8) { // [R40 P6] ST.8 우금치(1894. 11)는 설원이 아니다""")
rep("""      const BOSS_POSE = { tiger: tigerPose, golem: golemPose, hanwu: hanwuPose, cavalry: cavalryPose, siege: siegePose, bannerman: bannermanPose, mech: mechPose, paduban: padubanPose };""",
    """      const BOSS_POSE = { tiger: tigerPose, golem: golemPose, hanwu: hanwuPose, cavalry: cavalryPose, siege: siegePose, bannerman: bannermanPose, mech: mechPose, paduban: padubanPose };
      BOSS_POSE.r40foot = r40FootBossPose; // [R40 P6] 새 도보 보스 · 5자세 중간보스
      MID_POSE.r40officer = r40OfficerPose;""")

# ───────── 6. 그리기: 렌더 범위 함수 · 깊이 순서 · 빛 테두리 · 오버레이 ─────────
rep("""      const drawR40P3 = (g, S) => {""", readf("r40_draw_p6.js") + """      const drawR40P3 = (g, S) => {""")
rep("""        if (g.bossActive && g.boss) entities.push({ z: g.boss.z, k: "B", o: g.boss });""",
    """        if (g.bossActive && g.boss) entities.push({ z: g.boss.z, k: "B", o: g.boss });
        r40PushEnts(g, entities, visL, visR); // [R40 P6] 조연 · 아군 · 오브젝트""")
rep("""          if (ent.k === "P") drawHeroEnt(g, eObj, qt);""",
    """          if (ent.k === "R4") drawR40Ent(ent.o, g);
          else if (ent.k === "P") { r40HeroRim(g); drawHeroEnt(g, eObj, qt); }""")
rep("""        if (g.r40p3) overlay.push((o) => drawR40P3(g, o)); // [R40 P3]""",
    """        if (g.r40p3) overlay.push((o) => drawR40P3(g, o)); // [R40 P3]
        if (frameAssets.r40) { overlay.push((o) => drawR40Fx(g, o)); overlay.push((o) => drawR40Slash(g, o)); } // [R40 P6]""")
rep("""        if (MA) {
          flushLo();
          en._gaitA = MA;""", """        if (en.unit === "GATLING" && drawR40Gatling(en, g, alpha, shk, yOff)) { // [R40 P6] 우금치 개틀링 진지(원화)
          if (en._gaitA) en._gaitA = en._walkPose = null;
        } else if (MA) {
          flushLo();
          en._gaitA = MA;""")
rep("""1 : en.flashTimer > 0 ? 0.6 * Math.min(1, en.flashTimer / 4) : 0, alpha });
          en._assetFrame = P.name;
          en._assetPose = P;
          en._mobArt = MB.name;""", """1 : en.flashTimer > 0 ? 0.6 * Math.min(1, en.flashTimer / 4) : 0, alpha, glow: r40MobGlow });
          en._assetFrame = P.name;
          en._assetPose = P;
          en._mobArt = MB.name;""")
# P3 의 코드 실루엣(의병 · 장태)은 원화가 있으면 그리지 않는다 · 쓰러진 의병은 움직이지 않는다
rep("""        if (up && up.allies.length) for (let i = 0; i < up.allies.length; i++) {
          const a = up.allies[i];
          const gw = a.role === "gwak";""", """        if (up && up.allies.length && !(frameAssets.r40 && frameAssets.r40.props.st07_uibyeong_a && frameAssets.r40.props.st07_gwakjaeu)) for (let i = 0; i < up.allies.length; i++) {
          const a = up.allies[i];
          const gw = a.role === "gwak";""")
rep("""        if (jt && Math.abs(jt.x - g.cameraX - VIEW_W / 2) < VIEW_W) {""",
    """        if (jt && !(frameAssets.r40 && frameAssets.r40.props.st08_jangtae) && Math.abs(jt.x - g.cameraX - VIEW_W / 2) < VIEW_W) {""")
rep("""      for (let k = 0; k < up.allies.length; k++) {
        const a = up.allies[k];
        let best = null, bd = 1e9;""", """      for (let k = 0; k < up.allies.length; k++) {
        const a = up.allies[k];
        if (a.down) continue; // [R40 P6] 쓰러진 의병
        let best = null, bd = 1e9;""")

# ───────── 7. App 범위: 로직 · 훅 ─────────
rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
    readf("r40_app_p6.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""")
rep("""      r40StageSetup(g, st); // [R40 P3] 전술 기믹 준비""", """      r40StageSetup(g, st); // [R40 P3] 전술 기믹 준비
      r40StageSetupP6(g, st); // [R40 P6] 스테이지 원화 묶음 · 조연 · 오브젝트""")
rep("""      r40OnEngageP3(g, zi); // [R40 P3] 막 토스트 · 의병 봉기 준비""", """      r40OnEngageP3(g, zi); // [R40 P3] 막 토스트 · 의병 봉기 준비
      r40OnEngageP6(g, zi); // [R40 P6] 동래성 의병 · 우금치 돌격 · 김좌진""")
rep("""              r40OnZoneClear(g); // [R40 P2 → P3]""", """              r40OnZoneClearP6(g); // [R40 P6] 만부교 컷신 · 농민군 출정 · 광성보 함락
              r40OnZoneClear(g); // [R40 P2 → P3]""")
rep("""      r40TickP3(g); // [R40 P3] 전술 기믹""", """      r40TickP3(g); // [R40 P3] 전술 기믹
      r40TickP6(g); // [R40 P6] 조연 · 보스 2페이즈 · 이펙트""")
rep("""      startGame(); // 원화가 덜 구워졌으면 START 예약과 같은 길로 기다렸다 시작한다""",
    """      { const st6 = pending.kind === "deploy" ? pending.stage : pending.kind === "resume" && pending.run ? pending.run.stage : 0; if (st6) loadStageArt(st6, r40Dpr()); } // [R40 P6] 그 스테이지 원화를 미리 읽는다
      startGame(); // 원화가 덜 구워졌으면 START 예약과 같은 길로 기다렸다 시작한다""")
rep("""              if (g.era < 6) loadEraAssets(g.era + 1, g.quality.dpr || 1);""",
    """              if (g.era < 6) loadEraAssets(g.era + 1, g.quality.dpr || 1);
              if (R39_CUR_STAGE < 10) loadStageArt(R39_CUR_STAGE + 1, g.quality.dpr || 1); // [R40 P6] 다음 스테이지 원화도 미리""")

# 4막(보스 아레나)에 보스 전 웨이브를 두는 스테이지 — ST.8 우금치 · ST.9 청산리(웨이브 뒤에 보스 · 그때 아레나 배경으로 바뀐다)
rep("""      if (zi === 3 && era !== 4) {
        g.waves = [];
        spawnEraBoss();
      }""", """      if (zi === 3 && era !== 4) {
        const W6 = !g.r40rush && R40_Z4_WAVES[R39_CUR_STAGE]; // [R40 P6]
        if (W6) { g.waves = W6.slice(); g.r40preBoss = true; }
        else { g.waves = []; spawnEraBoss(); }
      }""")
rep("""            } else if (g.era === 4 && g.zoneIdx === 3 && !g.r33final) {""",
    """            } else if (g.r40preBoss && g.zoneIdx === 3) { // [R40 P6] 4막 웨이브를 모두 막으면 최종 보스
              g.r40preBoss = false;
              spawnEraBoss();
            } else if (g.era === 4 && g.zoneIdx === 3 && !g.r33final) {""")

# ───────── 8. 컷신: 스테이지 끝 컷신 추가(ST.4 발해 멸망 · ST.9 간도 참변) · 원화 미리 읽기 · 저격 화면 원화 ─────────
rep("""    const r40EndingSteps = (stage) => stage === 5 ? [{ cine: "goryeo" }] :""",
    """    const r40EndingSteps = (stage) => stage === 4 ? [{ cine: "balhae" }] : stage === 9 ? [{ cine: "gando" }] : stage === 5 ? [{ cine: "goryeo" }] :""")
rep("""      R.key = key;
      R.shots = C.shots;""", """      R.key = key;
      R.shots = C.shots;
      for (let q = 0; q < C.shots.length; q++) if (C.shots[q].art) r40CineArt(C.shots[q].art); // [R40 P6] 이 컷신의 원화를 미리 읽는다""")
rep("""      const t = (now - R.t0) / 1000;
      if (sh.sfx)""", """      // [R40 P6] 원화가 아직 안 왔으면(최대 2.5초) 검은 화면으로 기다린다 — 코드 그림이 잠깐 비치지 않게
      if (sh.art && !r40CineArt(sh.art) && !(r40ArtRef.current[sh.art] || {}).bad && now - (R.w0 || (R.w0 = now)) < 2500) { R.t0 = now; S.fillStyle = "#000"; S.fillRect(0, 0, C40_W, C40_H); return; }
      R.w0 = 0;
      const t = (now - R.t0) / 1000;
      if (sh.sfx)""")
rep("""      r40SnipeDraw(S, N, now);
    };""", """      if (!r40SnipeDrawArt(S, N, now)) r40SnipeDraw(S, N, now); // [R40 P6] 원화가 있으면 원화 화면
    };""")
rep("""    const r40SnipeStart = () => {""", """    const r40SnipeStart = () => {
      r40CineArt(R40_SNIPE_ART.bg); r40CineArt(R40_SNIPE_ART.idle); r40CineArt(R40_SNIPE_ART.unmasked); // [R40 P6]""")

# ───────── 9. 이펙트 원화: 타격 섬광 · 폭발 ─────────
rep("""    const spawnHitSpark = (x, z, y, heavy) => spawnPart({""",
    """    const spawnHitSpark = (x, z, y, heavy) => (heavy && r40HitFx(x, z, y), spawnPart)({""")
rep("""        explode(th.x, th.z, th.y, 2.2, "#fb923c");""", """        explode(th.x, th.z, th.y, 2.2, "#fb923c");
        r40Fx("r40_bomb_explosion", th.x, th.z, 40, 0.8, 22, 0, 1, 0, 1.2); // [R40 P6] 폭발 원화""")
rep("""          explode(tl.x, tl.z, 14, 1.25, "#f97316");""", """          explode(tl.x, tl.z, 14, 1.25, "#f97316");
          r40Fx("r40_bomb_explosion", tl.x, tl.z, 30, 0.55, 18, 0, 1, 0, 0.85); // [R40 P6]""")
rep("""      explode(m.x, m.z, 24, 1.5, "#fb923c");
      r40EachNear(g, m.x, m.z, 120, 74,""", """      explode(m.x, m.z, 24, 1.5, "#fb923c");
      r40Fx("r40_bomb_explosion", m.x, m.z, 30, 0.6, 18, 0, 1, 0, 0.9); // [R40 P6]
      r40EachNear(g, m.x, m.z, 120, 74,""")
rep("""        explode(gg.cameraX + VIEW_W - 150, 356, 40, 1.8, "#fb923c");""", """        explode(gg.cameraX + VIEW_W - 150, 356, 40, 1.8, "#fb923c");
        r40Fx("r40_bomb_explosion", gg.cameraX + VIEW_W - 150, 356, 46, 0.7, 22, 0, 1, 0, 1.1); // [R40 P6]""")

# ───────── 10. DEV 훅 ─────────
rep("""          // [R40 P3] 컷신 · 저격 · 기믹 검증""", """          // [R40 P6] 최종 아트팩 검증
          r40art: () => { const g = gameRef.current; const d = r40Dpr(); const SA = stageArtReady(R39_CUR_STAGE, d); const E6 = assetDebug.stages[R39_CUR_STAGE + "@" + d]; const st6 = g.r33bg; return { stage: R39_CUR_STAGE, era: g.era, status: stageArtStatus(R39_CUR_STAGE, d), fails: E6 && E6.fails || null, names: SA ? SA.names.slice() : null, hero: frameAssets.hero ? frameAssets.hero.name : null, kinds: SA ? Object.keys(SA.kinds).map((k) => k + "=" + SA.kinds[k].name) : null, mobs: SA ? Object.keys(SA.mobByUnit).map((k) => k + "=" + SA.mobByUnit[k].name) : null, props: SA ? Object.keys(SA.props) : null, fx: SA ? Object.keys(SA.fx) : null, plates: SA ? Object.keys(SA.fronts) : null, plate: st6 && g.r40plateOn ? st6.cur : null, tune: r40PlateTune(g), rim: g.r40rimDrawn || 0, roster: rosterFor(g.era, g.zoneIdx), zone: g.zoneIdx, zoneState: g.zoneState, loaded: Object.keys(assetDebug.stages) }; },
          r40artFiles: () => r40AllArtFiles(),
          r40artSeen: () => ({ frames: Object.keys(gameRef.current._assetSeen || {}), fx: Object.assign({}, r40FxRef.current.seen), slash: gameRef.current.r40slashDrawn || 0, rocket: gameRef.current.r40rocketDrawn || 0 }),
          r40ents: () => (gameRef.current.r40ents || []).map((e) => ({ art: e.art, role: e.role, pose: e.pose, x: Math.round(e.x), z: Math.round(e.z), a: +e.a.toFixed(2), hp: e.hp, say: e.sayT > 0 ? e.say : null })),
          r40boss: () => { const b = gameRef.current.boss; return b ? { skin: b._r40skin || null, pat: b._r40pat || null, p2: !!b._r40p2, phase: b.phase, hp: Math.round(b.hp), maxHp: b.maxHp, frame: b._assetFrame || null, name: eraObjOf().bossName, labels: gameRef.current.r40bossLabels } : null; },
          r40fxTest: (name, sc, life) => { const p = gameRef.current.player; return !!r40Fx(name, p.x + p.facing * 90, p.z, 60, sc || 1, life || 30, 0, 1, 0); },
          r40cineCache: () => Object.keys(r40ArtRef.current).map((k) => { const e = r40ArtRef.current[k]; return { k, ok: e.ok, bad: e.bad, complete: e.img.complete, w: e.img.naturalWidth, h: e.img.naturalHeight }; }),
          r40cineArtInfo: () => { const R = r40CineRef.current; return R ? { key: R.key, i: R.i, art: R.shots && R.shots[R.i] ? R.shots[R.i].art || null : null, artFrames: R.artFrames || 0, frames: R.frames || 0, snipeArt: R.snipeArt || 0, unmasked: R.unmasked || 0 } : null; },
          r40cineAll: () => Object.keys(R40_CINE).map((k) => k + ":" + R40_CINE[k].shots.map((sh) => sh.art ? sh.art.split("/").pop().replace(".webp", "") : "-").join(",")),
          r40ssg: () => { r40SsgStart(gameRef.current); return gameRef.current.r40x && gameRef.current.r40x.ssg ? true : false; },
          // [R40 P3] 컷신 · 저격 · 기믹 검증""")

open(P, "w", encoding="utf-8").write(s)
print("R40 P6 patch ok —", n, "edits")
