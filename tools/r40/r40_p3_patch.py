#!/usr/bin/env python3
"""R40 Phase 3 — 5대 시네마틱(궁예 · 고려 건국 / 아지발도 · 10.00초 저격 · 위화도 · 조선 건국 / 삼전도 / 우금치 기관총 / 수자기) + 전술 기믹
(청해진 포격 반사 · 의병 봉기 · 장태 · 봉오동 매복 신호 · 간도 피란민 호위) + 스테이지 5 · 7 · 8 · 9 · 10 재배치.

사용: python -I tools/r40/r40_p3_patch.py shinsi-R40/index.html   (Phase 1 · 2 패치가 적용된 빌드에 적용)
컷신은 전용 캔버스에 코드로 그린다(에셋 0 · MANIFEST 그대로). 보존 구간은 건드리지 않는다. 앵커 수가 다르면 즉시 중단."""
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
        print("ANCHOR MISMATCH (%d != %d): %r" % (c, count, old[:90]))
        sys.exit(1)
    s = s.replace(old, new)
    n += 1


def readf(name):
    return open(os.path.join(HERE, name), encoding="utf-8").read()


# ───────── 1. 모듈 범위 — 스테이지 재배치 · 컷신 대본 · 그리기 도구(R39_STAGES · 퀴즈 보강 뒤) ─────────
rep("""
  HARD_QUIZ_SIZE = Object.values(HARD_QUIZ_BANK).reduce((n, list) => n + list.length, 0);
""", """
  HARD_QUIZ_SIZE = Object.values(HARD_QUIZ_BANK).reduce((n, list) => n + list.length, 0);
""" + readf("r40_data_p3.js"))

# ───────── 2. 스테이지 → 엔진 구역 매핑(병종 명단 · 중간보스) · 막 토스트 ─────────
rep("""  var rosterFor = (era, zone) => ZONE_ROSTER[era] && ZONE_ROSTER[era][zone] || ERA_ROSTER[era] || [];""",
    """  var rosterFor = (era, zone) => { zone = r40Zr(zone); return ZONE_ROSTER[era] && ZONE_ROSTER[era][zone] || ERA_ROSTER[era] || []; }; // [R40 P3] 스테이지별 병종 구역""")
rep("""(M.zone != null ? M.zone : 2) === zone) || null;""",
    """(M.zone != null ? M.zone : 2) === r40Zm(zone)) || null; // [R40 P3] 스테이지별 중간보스 구역""")
rep("""      const act = ACTS[era] && ACTS[era][zi];""",
    """      const act = r40Act(zi, ACTS[era] && ACTS[era][zi]); // [R40 P3] 막 토스트를 따로 띄우는 스테이지는 기본 막을 끈다""")
rep("""setCompanionBubble("📜 파두반은 1361년""",
    """setCompanionBubble(R39_CUR_STAGE === 5 ? "📜 신검은 935년 아버지 견훤을 몰아내고 후백제의 왕이 되었어요. 936년 일리천에서 고려에 졌지요 — 마지막 결전이에요!" : "📜 파두반은 1361년""")

# ───────── 3. App 상태 훅 ─────────
rep("""    const [r40Branch, setR40Branch] = useState(null); // [R40 P2] 역사의 갈림길 { stage, B }""",
    """    const [r40Branch, setR40Branch] = useState(null); // [R40 P2] 역사의 갈림길 { stage, B }
    const [r40Cine, setR40Cine] = useState(null); // [R40 P3] 컷신 · 저격 미니게임 { key, i, n, cap, mode }""")

# ───────── 4. App 로직(컷신 엔진 · 저격 · 기믹) + 스테이지 끝 컷신 가로채기 ─────────
rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
    readf("r40_app_p3.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로
      if (!g._r40endDone && r40StageEnding(g)) { g._r40endDone = true; return; } // [R40 P3] 스테이지 끝 컷신 — 끝나면 다시 들어온다
      g._r40endDone = false;""")
rep("""        r40Checkpoint(g, R39_CUR_STAGE); // [R40 P1] 중단 저장 → 타이틀 [이어하기]""",
    """        r40Checkpoint(g, R39_CUR_STAGE); // [R40 P1] 중단 저장 → 타이틀 [이어하기]
        r40StageOpening(g, R39_CUR_STAGE); // [R40 P3] 스테이지 오프닝 컷신""")
rep("""        g.r40resumed = P.run;""",
    """        g.r40resumed = P.run;
        r40StageOpening(g, P.run.stage); // [R40 P3]""")
rep("""        g.r40deployed = P.stage;""",
    """        g.r40deployed = P.stage;
        r40StageOpening(g, P.stage); // [R40 P3]""")

# ───────── 5. 스테이지 준비 · 런 초기화 · 틱 · 구역 돌입 · 구역 클리어 · 포탄 반사 ─────────
rep("""      (g.r39stageLog || (g.r39stageLog = [])).push({ stage: st, era: S.era, tick: g.tick });""",
    """      (g.r39stageLog || (g.r39stageLog = [])).push({ stage: st, era: S.era, tick: g.tick });
      r40StageSetup(g, st); // [R40 P3] 전술 기믹 준비""")
rep("""      g.r40rush = null; // [R40 P1]""",
    """      g.r40rush = null; // [R40 P1]
      g._r40endDone = false; // [R40 P3]
      g.r40cineLog = [];
      g.r40snipe = null;""")
rep("""      r40TickP2(g); // [R40 P2] 화약 지뢰 · 유도 불화살""",
    """      r40TickP2(g); // [R40 P2] 화약 지뢰 · 유도 불화살
      r40TickP3(g); // [R40 P3] 전술 기믹""")
rep("""      r40OnEngage(g, zi); // [R40 P2] 갈림길(봉오동 매복)""",
    """      r40OnEngage(g, zi); // [R40 P2] 갈림길(봉오동 매복)
      r40OnEngageP3(g, zi); // [R40 P3] 막 토스트 · 의병 봉기 준비""")
rep("""              if (g.zoneIdx === 1 && R40_BRANCHES[R39_CUR_STAGE]) addTimer(45, () => r40BranchOffer(gameRef.current)); // [R40 P2] 역사의 갈림길""",
    """              r40OnZoneClear(g); // [R40 P2 → P3] 역사의 갈림길 · 수자기 컷신 · 의병 해산 · 피란민 등장""")
rep("""      r40Cnt(g, "reflect");""",
    """      r40Cnt(g, "reflect");
      if (s.cannon) r40ShipHit(g); // [R40 P3] 청해진 — 되돌린 포탄이 해적선에""")

# ───────── 6. 키보드 · 오버레이 ─────────
rep("""        if (syncRef.current.gameState === "BRANCH") { // [R40 P2] 역사의 갈림길 — 키보드 1 · 2""",
    """        if (syncRef.current.gameState === "CINEMA" || syncRef.current.gameState === "SNIPE") { // [R40 P3] 컷신: Enter · Space = 다음 / 저격: 발사 / Esc = 건너뛰기
          if (e.repeat) return;
          if (e.key === "Escape") {
            e.preventDefault();
            r40SeqSkip();
          } else if (e.key === " " || e.key === "Enter" || k === "j") {
            e.preventDefault();
            if (syncRef.current.gameState === "SNIPE") r40SnipePress();
            else r40ShotNext();
          }
          return;
        }
        if (syncRef.current.gameState === "BRANCH") { // [R40 P2] 역사의 갈림길 — 키보드 1 · 2""")
rep("""gameState === "BRANCH" && r40Branch ? r40BranchView() : null, /* [R40 P2] */""",
    """gameState === "BRANCH" && r40Branch ? r40BranchView() : null, /* [R40 P2] */ (gameState === "CINEMA" || gameState === "SNIPE") && r40Cine ? r40CineView() : null, /* [R40 P3] */""")

# ───────── 7. 그리기 — 전술 기믹(HD 오버레이 · 월드 좌표) ─────────
rep("""      const drawR31Pick = (g, S) => {""",
    """      // [R40 P3] 전술 기믹: 청해진 해적선 · 포탄 / 의병 / 장태 / 봉오동 신호 · 일제 사격 / 피란민 — 사람은 c40Fig(먹 실루엣) · 옵션 객체는 하나를 돌려 쓴다
      const fig40 = { col: null, cloth: null, hat: null, band: null, pose: null, weapon: false, flip: false };
      const figO = (col, cloth, hat, band, pose, weapon, flip) => { fig40.col = col; fig40.cloth = cloth; fig40.hat = hat; fig40.band = band; fig40.pose = pose; fig40.weapon = weapon; fig40.flip = flip; return fig40; };
      const drawR40P3 = (g, S) => {
        const sea = g.r40sea;
        if (sea && g.zoneIdx === 2 && !g.bossActive) {
          const sx = g.cameraX + VIEW_W - 150, sy = HORIZON + 22;
          if (!sea.sunk) {
            c40Ship(S, sx, sy + Math.sin(g.rtick * 0.05) * 2, 1.05, "#0b1220", Math.sin(g.rtick * 0.04) * 0.03);
            for (let i = 0; i < 3; i++) c40Disc(S, sx - 20 + i * 20, sy - 96, 6, i < sea.ship ? "#ef4444" : "#334155", 0.95);
            if (sea.warn > 0) {
              S.save();
              S.globalAlpha = 0.18 + 0.2 * Math.abs(Math.sin(sea.warn * 0.4));
              S.fillStyle = "#ef4444";
              S.fillRect(g.cameraX, sea.z - 16, VIEW_W, 32);
              S.restore();
            }
          } else c40Ship(S, sx, sy + 26, 1.05, "#0b1220", 0.5);
          const SH = g.mobShots;
          if (SH) for (let i = 0; i < SH.length; i++) {
            const s = SH[i];
            if (!s.cannon) continue;
            S.save();
            S.fillStyle = "#020617";
            S.beginPath();
            S.arc(s.x, s.z - s.y, 12, 0, TAU);
            S.fill();
            S.globalCompositeOperation = "lighter";
            S.drawImage(getGlowSprite("#f97316"), s.x - 4, s.z - s.y - 16, 36, 32);
            S.restore();
          }
        }
        const up = g.r40up;
        if (up && up.allies.length) for (let i = 0; i < up.allies.length; i++) {
          const a = up.allies[i];
          const gw = a.role === "gwak";
          S.fillStyle = "rgba(0,0,0,0.3)";
          S.beginPath();
          S.ellipse(a.x, a.z + 2, 20, 6, 0, 0, TAU);
          S.fill();
          c40Fig(S, a.x, a.z + (a.mv ? Math.sin(a.mv * 0.5) * 2 : 0), gw ? 1.45 : 1.28, figO("#111827", gw ? "#b91c1c" : "#e5e7eb", gw ? "gat" : null, gw ? null : "#f8fafc", up.phase === 3 ? "arms" : a.atk > 0 ? "spear" : a.mv ? "run" : "stand", true, a.dir < 0));
          if (gw) {
            S.font = "900 13px 'Pretendard','Noto Sans KR',sans-serif";
            S.textAlign = "center";
            S.fillStyle = "#fecaca";
            S.fillText("홍의장군 곽재우", a.x, a.z - 154);
          }
        }
        const jt = g.r40jt;
        if (jt && Math.abs(jt.x - g.cameraX - VIEW_W / 2) < VIEW_W) {
          S.save();
          S.fillStyle = "rgba(0,0,0,0.32)";
          S.beginPath();
          S.ellipse(jt.x, jt.z + 3, 44, 9, 0, 0, TAU);
          S.fill();
          S.translate(jt.x, jt.z - 30);
          S.fillStyle = "#8a9a5b";
          S.beginPath();
          S.roundRect(-40, -30, 80, 60, 26);
          S.fill();
          S.save();
          S.clip();
          S.strokeStyle = "#4d5a2c";
          S.lineWidth = 3;
          for (let i = 0; i < 7; i++) {
            const ox = ((i * 13 + jt.rot * 22) % 91 + 91) % 91 - 45;
            S.beginPath();
            S.moveTo(ox, -30);
            S.lineTo(ox, 30);
            S.stroke();
          }
          S.restore();
          S.strokeStyle = "#3f2a14";
          S.lineWidth = 4;
          S.beginPath();
          S.moveTo(-36, -12);
          S.lineTo(36, -12);
          S.moveTo(-36, 12);
          S.lineTo(36, 12);
          S.stroke();
          S.strokeStyle = "#1f2937";
          S.lineWidth = 2.5;
          S.beginPath();
          S.roundRect(-40, -30, 80, 60, 26);
          S.stroke();
          S.restore();
        }
        const sg = g.r40sig;
        if (sg && g.zoneIdx === 2) {
          if (!sg.used) {
            c40Flag(S, sg.x, sg.z, 54, 34, sg.ready ? "#ef4444" : "#7f1d1d", "신호", g.rtick * 0.05, "#fef2f2", 130);
            if (sg.ready) {
              S.save();
              S.globalAlpha = 0.5 + 0.4 * Math.sin(g.rtick * 0.2);
              S.strokeStyle = "#fde047";
              S.lineWidth = 3;
              S.beginPath();
              S.ellipse(sg.x, sg.z, 60, 18, 0, 0, TAU);
              S.stroke();
              S.restore();
            }
          }
          if (sg.volley > 0) {
            S.save();
            S.strokeStyle = "#fde68a";
            S.lineWidth = 2;
            for (let i = 0; i < 10; i++) {
              S.globalAlpha = sg.volley / 50 * (0.3 + c40Rnd(i + (sg.volley >> 2), 3) * 0.6);
              const x0 = g.cameraX + (i % 2 === 0 ? 20 + i * 14 : VIEW_W - 20 - i * 14);
              const x1 = g.cameraX + 160 + c40Rnd(i, 5 + (sg.volley >> 3)) * (VIEW_W - 320);
              S.beginPath();
              S.moveTo(x0, HORIZON - 80);
              S.lineTo(x1, 380 + c40Rnd(i, 7) * 90);
              S.stroke();
            }
            S.restore();
          }
        }
        const rf = g.r40ref;
        if (rf && rf.n > 0) {
          for (let i = 0; i < rf.n; i++) {
            const fx = rf.x + i * 28;
            S.fillStyle = "rgba(0,0,0,0.3)";
            S.beginPath();
            S.ellipse(fx, rf.z + 2, 15, 5, 0, 0, TAU);
            S.fill();
            c40Fig(S, fx, rf.z + Math.sin((rf.walk + i * 5) * 0.4) * 2, i === 1 ? 0.8 : 1.1, figO("#1f2937", i === 2 ? "#d6d3d1" : "#f5f5f4", i === 2 ? "gat" : null, null, "stand", false, false));
          }
          if (!rf.done && rf.danger > 0) {
            S.fillStyle = "#020617";
            S.fillRect(rf.x - 4, rf.z - 132, 64, 7);
            S.fillStyle = "#ef4444";
            S.fillRect(rf.x - 3, rf.z - 131, 62 * Math.min(1, rf.danger / 130), 5);
          }
        }
      };
      const drawR31Pick = (g, S) => {""")
rep("""overlay.push((o) => drawR40World(g, o)); // [R40 P2]""",
    """overlay.push((o) => drawR40World(g, o)); // [R40 P2]
        if (g.r40p3) overlay.push((o) => drawR40P3(g, o)); // [R40 P3]""")

# ───────── 8. DEV 훅 ─────────
rep("""          r39revive: () => {""",
    """          // [R40 P3] 컷신 · 저격 · 기믹 검증
          r40cines: () => Object.keys(R40_CINE).map((k) => k + ":" + R40_CINE[k].shots.length),
          r40cine: (key) => key === "ending" ? r40StageEnding(gameRef.current) : r40PlayCine(key),
          r40cineState: () => { const R = r40CineRef.current; const cv = r40CineCanvasRef.current; return { state: syncRef.current.gameState, key: R ? R.key : null, i: R ? R.i : null, n: R && R.shots ? R.shots.length : null, si: R ? R.si : null, steps: R ? R.steps.length : null, frames: R ? R.frames || 0 : null, snipe: R && R.snipe ? { phase: R.snipe.phase, res: R.snipe.res, tries: R.snipe.tries, t: +((performance.now() - R.snipe.t0) / 1000).toFixed(2), err: R.snipe.err } : null, log: (gameRef.current.r40cineLog || []).slice(), last: gameRef.current.r40snipe || null, canvas: cv ? [cv.width, cv.height] : null }; },
          r40cineNext: () => { const R = r40CineRef.current; if (R) R.t0 -= 400; r40ShotNext(); return r40CineRef.current ? r40CineRef.current.i : null; },
          r40cineSkip: () => r40SeqSkip(),
          r40cineArt: (key, i, path) => { const C = R40_CINE[key]; if (!C || !C.shots[i]) return null; if (path) C.shots[i].art = path; else delete C.shots[i].art; return { art: C.shots[i].art || null, cache: Object.keys(r40ArtRef.current).map((k) => k + ":" + (r40ArtRef.current[k].ok ? "ok" : r40ArtRef.current[k].bad ? "bad" : "loading")), artFrames: r40CineRef.current ? r40CineRef.current.artFrames || 0 : null }; },
          r40snipePress: (t) => r40SnipePress(t),
          r40noCine: (v) => { gameRef.current.r40noCine = !!v; return gameRef.current.r40noCine; },
          r40p3: () => { const g = gameRef.current; const c = (o) => o ? JSON.parse(JSON.stringify(o)) : null; return { stage: R39_CUR_STAGE, sea: c(g.r40sea), up: g.r40up ? { phase: g.r40up.phase, t: g.r40up.t, allies: g.r40up.allies.length, dmg: g.r40up.dmg } : null, jt: c(g.r40jt), sig: c(g.r40sig), ref: c(g.r40ref), atkBuff: g.r40atkBuff, waves: (g.waves || []).slice(), zone: g.zoneIdx, zoneState: g.zoneState, roster: rosterFor(g.era, g.zoneIdx), mid: (midbossFor(g.era, g.zoneIdx) || {}).key || null, cannon: (g.mobShots || []).filter((s) => s.cannon).length }; },
          r40seaFire: () => { const g = gameRef.current; if (g.r40sea) { g.r40sea.z = g.player.z; r40SeaFire(g, g.r40sea); } return (g.mobShots || []).length; },
          r40refugee: () => { r40RefugeeStart(gameRef.current); return true; },
          r39revive: () => {""")

open(P, "w", encoding="utf-8").write(s)
print("R40 P3 patch ok —", n, "edits")
