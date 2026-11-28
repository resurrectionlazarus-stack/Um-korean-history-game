#!/usr/bin/env python3
"""R40 STEP 3(최종 마스터 아트팩) — 플레이테스트 확정 개선 5종.

사용: python -I tools/r40/r40_p7_patch.py shinsi-R40/index.html   (STEP 2 패치가 적용된 빌드에 적용)
 ① '냄비 치는 소리' 제거: 원인 키 cutArmor(assets/sfx/cut_armor.wav · R35 합성 '쇠 울림')를 트는 세 곳
    — r33Cleave(4시대 3타 갑옷 쪼개기) · r39PreHit(가드 BREAK) · r35HitSnd(갑옷 타격 폴백) — 을 묵직한 검격 · 타격음(r40HeavyHit)으로 바꾸고,
    샘플 표에서 cutArmor 를 지워 파일을 받지도 않는다.
 ② 연표 봉인 제한 시간 5초 → 20초(R39_SEAL.sec) + 남은 시간 숫자 · 경고 구간(마지막 5초) · 속결 보너스(5초 안 · +3,000 · 칭호 「번개 봉인자」)
 ③ 모드 순서: 스토리(정사) 1순위 · 기본 선택 / 무쌍 2순위(예전 기본값이 저장돼 있어도 한 번은 새 기본값으로)
 ④ 서사 · 전투 밀도: 임진왜란 · 우금치 웨이브 상향 + 쉴 틈 없는 증원 · 이순신 함대 지원 포격
 ⑤ 무기 등급별 이펙트 차별화: 검기(크기 · 잔상 · 가산 · 각도 · 빛) · 타격 섬광 · 총구 불꽃 · 폭발
앵커 수가 다르면 즉시 중단."""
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


# ───────── 모듈 범위 · App 범위 코드 ─────────
rep("\n  // src/painters.js\n", "\n" + readf("r40_step3.js") + "\n  // src/painters.js\n")
rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""",
    readf("r40_app_p7.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로""")

# ───────── ① 냄비 치는 소리(cutArmor) 제거 ─────────
rep("""      sfx("cutArmor", { v: 1.1 });
      addTrauma(0.18);""", """      r40HeavyHit(x, 1); // [R40 P7] 쇠 울림(cutArmor) 대신 묵직한 검격 + 둔탁한 타격
      addTrauma(0.18);""")
rep("""          r38Hfx(23, target.x, target.z, 360, dir, 0, 1.3, "#fb7185", 0);
          sfx("cutArmor", { v: 0.9 });""", """          r38Hfx(23, target.x, target.z, 360, dir, 0, 1.3, "#fb7185", 0);
          r40HeavyHit(target.x, 0.9); // [R40 P7] 가드 BREAK — 쇠 울림 대신 묵직한 검격""")
rep(""": lv === "armor" ? "cutArmor" : lv === "sever" ? "cutSever" : lv === "flurry" ? "cutFlurry" : "cutHeavy";
      else name = lv === "light" ? "cutLight" + (n % 3 + 1) : lv === "sever" ? "cutSever" : lv === "armor" ? "cutArmor" : lv === "flurry" ? "cutFlurry" : "cutHeavy";""",
    """: lv === "sever" ? "cutSever" : lv === "flurry" ? "cutFlurry" : "cutHeavy";
      else name = lv === "light" ? "cutLight" + (n % 3 + 1) : lv === "sever" ? "cutSever" : lv === "flurry" ? "cutFlurry" : "cutHeavy"; // [R40 P7] 갑옷 타격(armor) 폴백도 쇠 울림 대신 강타음""")
rep('cutArmor: "cut_armor", ', "")

# ───────── ② 연표 봉인 20초 ─────────
rep("""  // 시공 순서 봉인 상수 — 5초 · 카드 4 · 성공: 공격 +25% 1800틱 · 그로기 180틱 / 실패: 공격 ×1.3 · 속도 ×1.15
  var R39_SEAL = { sec: 5, cards: 4,""", """  // 시공 순서 봉인 상수 — [R40 P7] 제한 시간 5초 → 20초(4배) · 경고 구간 = 마지막 5초 · 속결 보너스 = 5초 안(+3,000 · 칭호)
  //  카드 4 · 성공: 공격 +25% 1800틱 · 그로기 180틱 / 실패: 공격 ×1.3 · 속도 ×1.15
  var R39_SEAL = { sec: 20, warn: 5, fast: 5, fastScore: 3000, cards: 4,""")
rep("""  @keyframes r39seal { from { width: 100%; } to { width: 0%; } } /* [R39 P3] 시공 순서 봉인 5초 바 */""",
    """  @keyframes r39seal { 0% { width: 100%; background-color: #fbbf24; } 74.9% { background-color: #fbbf24; } 75% { background-color: #ef4444; } 100% { width: 0%; background-color: #ef4444; } } /* [R39 P3 → R40 P7] 시공 순서 봉인 20초 바 — 마지막 5초(75%부터)는 붉게 */""")
rep("""          /* @__PURE__ */ React.createElement("div", { className: "mt-1 text-sm font-black text-white" }, "방금 지난 사건을 일어난 순서대로 터치!"),""",
    """          /* @__PURE__ */ React.createElement("div", { className: "mt-1 text-sm font-black text-white" }, "방금 지난 사건을 일어난 순서대로 터치!"),
          /* @__PURE__ */ React.createElement("div", { className: "mt-1 text-[11px] font-black text-amber-300", "data-testid": "seal-sec", "data-warn": "0" }, fb ? "" : "남은 시간 " + R39_SEAL.sec + "초"),""")
rep("""      sealTimerRef.current = setTimeout(() => finishSealTrial(false, "time"), trial.ms);""",
    """      sealTimerRef.current = setTimeout(() => finishSealTrial(false, "time"), trial.ms);
      r40SealTickStart(trial); // [R40 P7] 남은 시간 숫자 · 경고 구간""")
rep("""      if (!T || T.phase !== "ask") return;
      clearTimeout(sealTimerRef.current);
      T.phase = pass ? "pass" : "fail";""", """      if (!T || T.phase !== "ask") return;
      clearTimeout(sealTimerRef.current);
      r40SealDone(g, T, pass); // [R40 P7] 속결 보너스
      T.phase = pass ? "pass" : "fail";""")
rep("""    // [R39 P3] 시공 순서 봉인 — 보스 조우 직전 5초 타임어택:""", """    // [R39 P3] 시공 순서 봉인 — 보스 조우 직전 20초 타임어택([R40 P7] 5초 → 20초):""")
rep("""        // [R39 P3] 시공 순서 봉인 오버레이 — 5초 바 · 사건 카드(터치 · 1~4) · 결과""", """        // [R39 P3] 시공 순서 봉인 오버레이 — 20초 바 · 남은 시간 · 사건 카드(터치 · 1~4) · 결과""")

# ───────── ③ 모드 순서: 스토리(정사) 1순위 · 기본 선택 ─────────
rep("""    musou: { key: "musou", name: "무쌍 모드", sub: "스토리 · 초등", tag: "무쌍", hp: 1, dmg: 1, guardDR: 0.5, comboBreak: 40, parryUlt: 25, drop: 1, color: "#f59e0b" },
    jeongsa: { key: "jeongsa", name: "정사 모드", sub: "D&D2 · 한능검", tag: "정사", hp: 1.2, dmg: 1.25, guardDR: 0.75, comboBreak: 25, parryUlt: 40, drop: 0.6, color: "#a78bfa" }
  };""", """    // [R40 P7] 스토리(정사) 모드가 1순위 · 기본 선택, 무쌍 모드가 2순위(표의 순서 = 타이틀 버튼 순서)
    jeongsa: { key: "jeongsa", name: "스토리(정사) 모드", sub: "한능검 · 정통 난이도", tag: "정사", hp: 1.2, dmg: 1.25, guardDR: 0.75, comboBreak: 25, parryUlt: 40, drop: 0.6, color: "#a78bfa" },
    musou: { key: "musou", name: "무쌍 모드", sub: "쾌속 액션 · 초등", tag: "무쌍", hp: 1, dmg: 1, guardDR: 0.5, comboBreak: 40, parryUlt: 25, drop: 1, color: "#f59e0b" }
  };
  var R39_MODE_DEFAULT = "jeongsa";""")
rep("""      const m = window.localStorage.getItem("shinsi.mode");
      return R39_MODES[m] ? m : "musou";
    } catch (e) {
      return "musou";
    }""", """      const LS = window.localStorage;
      // 기본값이 바뀐 것을 한 번은 보여 준다: 예전 기본값(무쌍)이 저장돼 있어도 첫 실행 한 번은 스토리(정사)로 — 그 뒤 고른 값은 그대로 기억한다
      if (LS.getItem("shinsi.mode.def") !== R39_MODE_DEFAULT) {
        LS.setItem("shinsi.mode.def", R39_MODE_DEFAULT);
        LS.setItem("shinsi.mode", R39_MODE_DEFAULT);
        return R39_MODE_DEFAULT;
      }
      const m = LS.getItem("shinsi.mode");
      return R39_MODES[m] ? m : R39_MODE_DEFAULT;
    } catch (e) {
      return R39_MODE_DEFAULT;
    }""")
rep("""  var r39Mode = () => R39_MODES[R39_MODE] || R39_MODES.musou;""", """  var r39Mode = () => R39_MODES[R39_MODE] || R39_MODES[R39_MODE_DEFAULT];""")

# ───────── ④ 밀도 · 포격 지원 ─────────
rep("""          } else if ((g.era === 2 || g.era === 4) && g.waves.length && alive <= 2 && !qn && !g.bossActive) {""",
    """          } else if ((g.era === 2 || g.era === 4 || r40Relentless(g)) && g.waves.length && alive <= 2 && !qn && !g.bossActive) { // [R40 P7] 임진왜란 · 우금치도 쉴 틈 없는 증원""")
rep("""      r40OnEngageP6(g, zi); // [R40 P6] 동래성 의병 · 우금치 돌격 · 김좌진""", """      r40OnEngageP6(g, zi); // [R40 P6] 동래성 의병 · 우금치 돌격 · 김좌진
      r40OnEngageP7(g, zi); // [R40 P7] 스테이지 웨이브(밀도)""")
rep("""      r40TickP6(g); // [R40 P6] 조연 · 보스 2페이즈 · 이펙트""", """      r40TickP6(g); // [R40 P6] 조연 · 보스 2페이즈 · 이펙트
      r40TickP7(g); // [R40 P7] 주인공 총구 불꽃""")
rep("""      g.stats.ult = 0;
      addTrauma(0.95);
      g.ultFreeze = 21;""", """      g.stats.ult = 0;
      r40OnUlt(g); // [R40 P7] ST.7 이순신 함대 지원 포격
      addTrauma(0.95);
      g.ultFreeze = 21;""")
rep("""    const awakenRelic = (id, opt = {}) => {
      const g = gameRef.current;
      const R = RELIC_ARTS[id];
      if (!R) return;""", """    const awakenRelic = (id, opt = {}) => {
      const g = gameRef.current;
      const R = RELIC_ARTS[id];
      if (!R) return;
      if (opt && opt.tier >= 3) r40OnWeaponAwaken(g, opt.tier); // [R40 P7] 무기 3단계 각성 → 지원 포격""")

# ───────── ⑤ 무기 등급별 이펙트 ─────────
rep("""    const r40HitFx = (x, z, y) => { const t = Math.max(1, Math.min(3, gameRef.current.stats.weaponTier || 1)); r40Fx("r40_hit_spark", x, z, y, 0.3 + 0.1 * t, 8 + t, Math.random() * 1.2 - 0.6, 1, 1, 0.55 + 0.17 * t); };""",
    """    const r40HitFx = (x, z, y) => { const g = gameRef.current; const F = R40_TIER_FX[r40Tier(g)]; r40Fx("r40_hit_spark", x, z, y, F.spark, F.life, Math.random() * 1.2 - 0.6, 1, 1, F.sparkTo); if (F.shake) addTrauma(F.shake); }; // [R40 P7] 등급별 크기 · 길이 · 흔들림""")
rep("""        r40Fx("r40_bomb_explosion", th.x, th.z, 40, 0.8, 22, 0, 1, 0, 1.2); // [R40 P6] 폭발 원화""",
    """        { const F7 = R40_TIER_FX[r40Tier(g)]; r40Fx("r40_bomb_explosion", th.x, th.z, 40, 0.72 * F7.boom, 20 + r40Tier(g) * 2, 0, 1, 0, 1.1 * F7.boom); } // [R40 P6 → P7] 폭발 원화 — 무기 등급만큼 커진다""")
rep("""        const rot = (up ? 0.55 - 1.05 * R.sw : -0.5 + 0.95 * R.sw) * dir;""",
    """        const sweep = TT.sweep || 1; // [R40 P7] 등급이 오를수록 더 크게 휘두른다
        const rot = (up ? 0.55 - 1.05 * R.sw : -0.5 + 0.95 * R.sw) * sweep * dir;""")
rep("""        if (TT.glow && R.sw > 0.5) { S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = fade * 0.5; S.drawImage(getGlowSprite(TT.glow), cx - 70 * sc, cy - 52 * sc, 140 * sc, 104 * sc); S.restore(); }""",
    """        const gcol = TT.glow === "stage" ? R40_SLASH_GLOW[R39_CUR_STAGE] : TT.glow; // [R40 P7] 2단계 = 그 주인공의 색 · 3단계 = 금빛
        if (gcol && R.sw > 0.4) { S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = fade * (tier >= 3 ? 0.6 : 0.42); S.drawImage(getGlowSprite(gcol), cx - 80 * sc, cy - 58 * sc, 160 * sc, 116 * sc); S.restore(); }""")

# ───────── DEV 훅 ─────────
rep("""          // [R40 P6] 최종 아트팩 검증""", """          // [R40 P7] 플레이테스트 개선 검증
          r40p7: () => { const g = gameRef.current; const X = g.r40x || {}; return { seal: Object.assign({}, R39_SEAL), mode: R39_MODE, modes: Object.keys(R39_MODES), modeDefault: R39_MODE_DEFAULT, waves: (g.waves || []).slice(), waveLog: g.r40waveLog || [], relentless: r40Relentless(g), navy: X.navy || 0, navyHits: X.navyHits || 0, heavyHit: g.r40heavyHit || 0, r35: Object.assign({}, g.r35snd || {}), tier: r40Tier(g), tierFx: R40_TIER_FX[r40Tier(g)], slashTier: R40_SLASH_TIER[r40Tier(g)], sealSec: g.r40sealSec || null, sealFast: g.r40sealFast || 0, titles: R40_SV.titles.slice() }; },
          r40naval: (why) => r40NavalSupport(gameRef.current, why || "ult"),
          r40tier: (t) => { gameRef.current.stats.weaponTier = t; return r40Tier(gameRef.current); },
          r40cleave: () => { r33Cleave(); return gameRef.current.r40heavyHit || 0; },
          // [R40 P6] 최종 아트팩 검증""")

open(P, "w", encoding="utf-8").write(s)
print("R40 P7 patch ok —", n, "edits")
