#!/usr/bin/env python3
"""R40 Phase 2 — 영구 장착 성물 12종 전투 효과 + 역사의 갈림길(ST.5 · 7 · 8 · 9 Z1 클리어 직후 2택).

사용: python -I tools/r40/r40_p2_patch.py shinsi-R40/index.html   (Phase 1 패치가 적용된 빌드에 적용)
보존 구간(권율 걸음걸이 · drawHeroEnt · R37 엔진/훅 · 주인공 적분 블록)은 건드리지 않는다. 앵커 수가 다르면 즉시 중단."""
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


# ───────── 1. 모듈 범위 데이터(성물 배율 · 갈림길) — R39_MODES 앞(P1 데이터 뒤) ─────────
rep("  var R39_MODES = ", readf("r40_data_p2.js") + "  var R39_MODES = ")

# ───────── 2. App 상태 훅 ─────────
rep("""    const [r40Result, setR40Result] = useState(null); // [R40 P1] 보스러시 결과""",
    """    const [r40Result, setR40Result] = useState(null); // [R40 P1] 보스러시 결과
    const [r40Branch, setR40Branch] = useState(null); // [R40 P2] 역사의 갈림길 { stage, B }""")

# ───────── 3. App 로직(성물 · 갈림길) — advanceToNextEraImmediate 앞 ─────────
rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
    readf("r40_app_p2.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""")

# ───────── 4. 피해식 — 칠지도 · 태극기 · 갈림길(공격 · 치명타 · 각성 충전) ─────────
rep("""        const isCrit = forceCrit || isCounter || Math.random() < (st.awakenedTier > 1 ? 0.68 : 0.45);""",
    """        const isCrit = forceCrit || isCounter || Math.random() < (st.awakenedTier > 1 ? 0.68 : 0.45) + r40CritAdd(g, st); // [R40 P2] 칠지도 · 갈림길 치명타""")
rep("""* (g.r39sealBuff && g.tick < g.r39sealBuff.until ? g.r39sealBuff.atk : 1)""",
    """* (g.r39sealBuff && g.tick < g.r39sealBuff.until ? g.r39sealBuff.atk : 1) * r40AtkK(g, st)""")
rep("""      if (!g.ultSelfHit) st.ult = Math.min(100, st.ult + ULT_GAIN_PER_HIT * hitCount);""",
    """      if (!g.ultSelfHit) st.ult = Math.min(100, st.ult + ULT_GAIN_PER_HIT * hitCount * r40UltK(g, st)); // [R40 P2] 태극기: 체력 35% 이하 각성 충전 ×1.5""")

# ───────── 5. 가드 브레이크 — 석장리 주먹도끼(어퍼 · 강타 +35%) ─────────
rep("""      g.r39last = { unit: target.unit || target.mobRole""",
    """      if (target.breakT > 0 && (p._atkSrc === "upper" || p._fin) && r40Has("axe")) { // [R40 P2] 석장리 주먹도끼
        ratio *= 1.35;
        r40Cnt(g, "axe");
      }
      g.r39last = { unit: target.unit || target.mobRole""")

# ───────── 6. 처치 훅 — 빗살무늬 토기 · 청산리 ─────────
rep("""            r38Kill(g, en);""",
    """            r38Kill(g, en);
            r40OnKill(g, en); // [R40 P2] 빗살무늬 토기 · 갈림길 처치 각성""")

# ───────── 7. 저스트 패링 — 팔주령 · 장태(판정 +2틱) ─────────
rep("""      g.parryCount = (g.parryCount || 0) + 1;""",
    """      g.parryCount = (g.parryCount || 0) + 1;
      r40OnParry(g, p); // [R40 P2] 팔주령 번개 충격파""")
rep("""        if (GUARD_ACTIVE - p.guardTimer <= JUST_PARRY_WINDOW) {""",
    """        if (GUARD_ACTIVE - p.guardTimer <= JUST_PARRY_WINDOW + (r40Has("jangtae") ? 2 : 0)) { // [R40 P2] 녹두장군 장태: 판정 +2틱""")

# ───────── 8. 피격 — 팔만대장경 호부(구역당 1회 무효 · 강타 −40%) · 갈림길 ─────────
rep("""      const dmg = Math.round(dmgBase * PLAYER_DMG_TAKEN);
      g.stats.hp = Math.max(0, g.stats.hp - dmg);""",
    """      if (r40ShieldBlock(g, p)) return "shield"; // [R40 P2] 팔만대장경 호부
      const dmg = Math.round(dmgBase * PLAYER_DMG_TAKEN * r40TakenK(g, heavy)); // [R40 P2] 강타 경감 · 갈림길
      g.stats.hp = Math.max(0, g.stats.hp - dmg);""")

# ───────── 9. 적 투사체 — 정면 경감(장태 · 한산도) · 저스트 패링 반사(해동성국의 인장 ×2) ─────────
rep("""              hurtPlayer(Math.floor(s.dmg), s.label, "#fde047");""",
    """              if (hurtPlayer(Math.floor(s.dmg * r40ShotK(g, s, p)), s.label, "#fde047") === "parry") r40Reflect(g, s); // [R40 P2] 투사체 패링 반사""")

# ───────── 10. 돌진 — 화랑의 맹세(쿨타임 −25% · 잔상 타격) · 화통도감 화약통(지뢰 2) ─────────
rep("""      p.cdDash = 150;""",
    """      p.cdDash = r40Has("hwarang") ? 112 : 150; // [R40 P2] 화랑의 맹세 −25%
      r40OnDash(g, p);""")

# ───────── 11. 어퍼 · 4타 피니시 — 행주 화차 신기전 ─────────
rep("""      p._atkSrc = "upper";""",
    """      p._atkSrc = "upper";
      r40OnUpper(g, p); // [R40 P2] 신기전""")
rep("""        r38bFlair(g, p, isFinisher || step === 3 && g.stats.level < SKILL_LV.finisher);""",
    """        r38bFlair(g, p, isFinisher || step === 3 && g.stats.level < SKILL_LV.finisher);
        if (isFinisher) r40OnFinisher(g, p); // [R40 P2] 신기전 · 갈림길(행주)""")

# ───────── 12. 공중 2 · 3타 — 비파형 동검 관통 검기 ─────────
rep("""          checkMeleeHitbox(155, 62, 1.3 + ah * 0.08, 6, 7.5, 1, ah === 3);""",
    """          checkMeleeHitbox(155, 62, 1.3 + ah * 0.08, 6, 7.5, 1, ah === 3);
          if ((ah === 2 || ah === 3) && r40Has("bipa")) r40AirWave(g2, pp); // [R40 P2] 비파형 동검""")

# ───────── 13. 매 틱 — 지뢰 · 불화살 ─────────
rep("""      r40Tick(g); // [R40 P1] 보스러시 타이머 · 스테이지 최대 콤보""",
    """      r40Tick(g); // [R40 P1] 보스러시 타이머 · 스테이지 최대 콤보
      r40TickP2(g); // [R40 P2] 화약 지뢰 · 유도 불화살""")

# ───────── 14. 갈림길 — 일반 적 체력 배율 · 스테이지/런 초기화 · Z1 클리어 직후 제안 · 구역 돌입 매복 ─────────
rep("""      hpK *= M9.hp * (Z9 ? Z9.hp : 1);""",
    """      hpK *= M9.hp * (Z9 ? Z9.hp : 1) * (Z9 && R40_BR && R40_BR.hpK ? R40_BR.hpK : 1); // [R40 P2] 갈림길(일반 적만)""")
rep("""      g.r40stageRevives = 0; // [R40 P1] 등급(S/A/B/C) 계산용""",
    """      g.r40stageRevives = 0; // [R40 P1] 등급(S/A/B/C) 계산용
      R40_BR = null; // [R40 P2] 갈림길은 스테이지마다 새로
      g.r40brName = g.r40brShort = null;
      if (g.r40branch) delete g.r40branch[st];
      g.r40mines = [];
      g.r40arrows = [];""")
rep("""      g.r40rush = null; // [R40 P1]""",
    """      g.r40rush = null; // [R40 P1]
      R40_BR = null; // [R40 P2]
      g.r40branch = {};
      g.r40brName = g.r40brShort = null;
      g.r40shieldKey = null;
      g.r40kills = 0;
      g.r40mines = [];
      g.r40arrows = [];
      g.r40fx = {};""")
rep("""              g.zoneState = "GO";
              g.goT = 0;
              g.zoneIdx++;""",
    """              g.zoneState = "GO";
              g.goT = 0;
              g.zoneIdx++;
              if (g.zoneIdx === 1 && R40_BRANCHES[R39_CUR_STAGE]) addTimer(45, () => r40BranchOffer(gameRef.current)); // [R40 P2] 역사의 갈림길""")
rep("""    const engageZone = (zi) => {
      const g = gameRef.current;
      const era = g.era;
      g.zoneState = "LOCKED";""",
    """    const engageZone = (zi) => {
      const g = gameRef.current;
      const era = g.era;
      g.zoneState = "LOCKED";
      r40OnEngage(g, zi); // [R40 P2] 갈림길(봉오동 매복)""")

# ───────── 15. HUD — 성물 미니 아이콘 · 갈림길 칩 / 동기화 ─────────
rep(""""data-testid": "mode-tag" }, r39Mode().tag),""",
    """"data-testid": "mode-tag" }, r39Mode().tag), r40RelicChips(), /* [R40 P2] */""")
rep("""            r40rush: g.r40rush && !g.r40rush.ended ? { left: Math.max(0, g.r40rushLeft || 0), wins: g.r40rush.wins } : null, // [R40 P1]""",
    """            r40rush: g.r40rush && !g.r40rush.ended ? { left: Math.max(0, g.r40rushLeft || 0), wins: g.r40rush.wins } : null, // [R40 P1]
            r40br: g.r40brShort || null, // [R40 P2]""")

# ───────── 16. 키보드 · 오버레이 — 갈림길 ─────────
rep("""        if (syncRef.current.gameState === "RUSH_PAIR") { // [R40 P1] 선후 판별 — 키보드 1 · 2""",
    """        if (syncRef.current.gameState === "BRANCH") { // [R40 P2] 역사의 갈림길 — 키보드 1 · 2
          if ((k === "1" || k === "2") && k.length === 1) {
            e.preventDefault();
            if (r40BranchPickRef.current) r40BranchPickRef.current(Number(k) - 1);
          }
          return;
        }
        if (syncRef.current.gameState === "RUSH_PAIR") { // [R40 P1] 선후 판별 — 키보드 1 · 2""")
rep("""gameState === "PLAYING" ? r40RushHud() : null, /* [R40 P1] */""",
    """gameState === "PLAYING" ? r40RushHud() : null, /* [R40 P1] */ gameState === "BRANCH" && r40Branch ? r40BranchView() : null, /* [R40 P2] */""")

# ───────── 17. 그리기 — 화약 지뢰 · 불화살(HD 오버레이 · 월드 좌표) ─────────
rep("""      const drawR31Pick = (g, S) => {""",
    """      // [R40 P2] 화약 지뢰(깜빡이는 심지) · 유도 불화살
      const drawR40World = (g, S) => {
        const M = g.r40mines;
        if (M) for (let i = 0; i < M.length; i++) {
          const m = M[i];
          S.save();
          S.fillStyle = "rgba(0,0,0,0.35)";
          S.beginPath();
          S.ellipse(m.x, m.z + 2, 15, 5, 0, 0, TAU);
          S.fill();
          S.fillStyle = "#3f2a14";
          S.beginPath();
          S.arc(m.x, m.z - 9, 10, 0, TAU);
          S.fill();
          S.strokeStyle = "#f59e0b";
          S.lineWidth = 2;
          S.stroke();
          if ((m.t >> 2) % 2 === 0) {
            S.globalCompositeOperation = "lighter";
            S.drawImage(getGlowSprite("#f97316"), m.x - 14, m.z - 36, 28, 28);
          }
          S.restore();
        }
        const A = g.r40arrows;
        if (A) for (let i = 0; i < A.length; i++) {
          const a = A[i];
          S.save();
          S.globalCompositeOperation = "lighter";
          S.drawImage(getGlowSprite("#fb923c"), a.x - 16, a.z - a.y - 16, 32, 32);
          S.drawImage(getGlowSprite("#ffffff"), a.x - 5, a.z - a.y - 5, 10, 10);
          S.restore();
        }
      };
      const drawR31Pick = (g, S) => {""")
rep("""        if (g.r31pick) overlay.push((o) => drawR31Pick(g, o));""",
    """        if (g.r31pick) overlay.push((o) => drawR31Pick(g, o));
        if (g.r40mines && g.r40mines.length || g.r40arrows && g.r40arrows.length) overlay.push((o) => drawR40World(g, o)); // [R40 P2]""")

# ───────── 18. DEV 훅 ─────────
rep("""          r39revive: () => {""",
    """          // [R40 P2] 성물 · 갈림길 검증
          r40give: (ids) => { r40Save((sv) => { (ids || []).forEach((id) => { if (r40RelicById(id) && !sv.unlockedRelics.includes(id)) sv.unlockedRelics.push(id); }); sv.equippedRelics = (ids || []).filter((id) => r40RelicById(id)).slice(0, 3); }); r40Bump(); return R40_SV.equippedRelics.slice(); },
          r40fx: () => { const g = gameRef.current; return { fx: Object.assign({}, g.r40fx || {}), br: R40_BR, brName: g.r40brName || null, branch: Object.assign({}, g.r40branch || {}), mines: (g.r40mines || []).length, arrows: (g.r40arrows || []).length, shieldKey: g.r40shieldKey, kills: g.r40kills || 0, cdDash: g.player.cdDash, atkK: r40AtkK(g, g.stats), critAdd: r40CritAdd(g, g.stats), ultK: r40UltK(g, g.stats), state: syncRef.current.gameState, projectiles: g.projectiles.length, echoHits: g.r40echoHits || 0, ambush: g.r40ambush || 0 }; },
          r40branch: () => r40BranchOffer(gameRef.current),
          r40branchPick: (i) => r40BranchPick(i),
          r40hurt: (dmg, heavy) => { const g = gameRef.current; g.player.invincibleTimer = 0; g.player.guardTimer = 0; const h0 = g.stats.hp; const res = hurtPlayer(dmg || 100, "DEV", "#ffffff", !!heavy); return { res, lost: h0 - g.stats.hp }; },
          r40shot: (dmg, front, dist, guard) => { const g = gameRef.current; const p = g.player; const side = front === false ? -p.facing : p.facing; p.invincibleTimer = 0; p.guardTimer = guard === true ? GUARD_ACTIVE : guard ? guard : 0; (g.mobShots || (g.mobShots = [])).push({ x: p.x + side * (dist || 60), z: p.z, y: 54, vx: -side * 12, vz: 0, life: 40, dmg: dmg || 100, kind: "arrow", label: "DEV", src: "MID" }); return g.mobShots.length; },
          r40kill: (k) => { const g = gameRef.current; for (let i = 0; i < (k || 1); i++) r40OnKill(g, null); return g.r40kills; },
          r40dash: () => triggerEraDashSkill(),
          r40upper: () => triggerEraUpperSkill(),
          r40finisher: () => { const g = gameRef.current; r40OnFinisher(g, g.player); return true; },
          r40airwave: () => { const g = gameRef.current; if (r40Has("bipa")) r40AirWave(g, g.player); return g.projectiles.length; },
          r39revive: () => {""")

open(P, "w", encoding="utf-8").write(s)
print("R40 P2 patch ok —", n, "edits")
