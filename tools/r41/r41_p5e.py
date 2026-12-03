"""R41 PHASE 5-E — 최종 통합(r41_p5.py 의 apply 끝 · r41_p5d.py 다음에 부른다 · 같은 PHASE 5 빌드).

 아트: R41-Final-Art-30(tools/r41/apply_final41.py 로 이관 — 배경 3 · 컷씬 19 · FX 3 · 영웅 3 · 개틀링 2)
 조각: r41_mod_p5e.js(모듈) · r41_app_p5e.js(App)
 ① 영웅 · 연출: 왕건 필살(천명 · 고려 개국 대참격 · 금청 팔레트 · 일섬 이름 · 나팔 + 내려찍기) · 척준경 컷인 · 김원봉 slide / crossfire / 총구 FX — p5e_hero
 ② 배경: 내부 12(병인 → 신미) · 내부 9(간도 협곡) — 'bg_' 이름 규칙                                                         — p5e_bg
 ③ 컷씬: 오프닝 7 · 엔딩 3 · 중간 6(공산 → 고창 → 귀부) · 최종 엔딩 / 감사 26초 · 엔딩곡 · 건너뛰기 규칙 · VICTORY 문구         — p5e_cine
 ④ 개틀링 G1 ~ G6 · 활시위 B1 ~ B5 · 퀴즈 Q1 ~ Q6                                                                          — p5e_gat · p5e_bow · p5e_quiz
 ⑤ DEV 훅(검증)                                                                                                            — p5e_dev"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def esc(s):
    return "".join(ch if ord(ch) < 0x80 else ("\\x%02X" % ord(ch) if ord(ch) < 0x100 else "\\u%04X" % ord(ch)) for ch in s)


def p5e_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5e.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5e.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      r41P5dTick(g); // [R41 P5] P5-D 지금 구역 · 공산 전투 포위 물결""", """      r41P5dTick(g); // [R41 P5] P5-D 지금 구역 · 공산 전투 포위 물결
      r41P5eTick(g); // [R41 P5] P5-E 우금치 개틀링(셋째 진지 · 이동식 포대) · 스테이지 표식""")


def p5e_hero(B):
    rep = B.rep
    # 왕건: 전용 필살 이름 · 김유신과 겹치던 대사 앞머리('삼한을 하나로')
    rep("""      ultQuote: "“삼한을 하나로! 고려의 깃발 아래 모여라 — 이 왕건이 앞장선다!”",""",
        """      ultName: "천명 · 고려 개국 대참격", // [R41 P5] P5-E 왕건 전용(4시대 기본값 = 척준경과 같던 이름 대신)
      ultQuote: "“하늘의 명이 고려에 있다 — 천명의 깃발 아래 모여라, 이 왕건이 앞장선다!”",""")
    # 일섬 이름: 스테이지 덮어쓰기(왕건 스테이지에서 AZURE DRAGON! 차단)
    rep("""      const nm = r41Cheok() ? R41_CHEOK_TXT.special : SPECIAL_NAME[g.era] || SPECIAL_NAME[1]; // [R41 P5] P5-D 척준경: 청룡 → 도깨비 톤""",
        """      const nm = r41SpecialName() || (r41Cheok() ? R41_CHEOK_TXT.special : SPECIAL_NAME[g.era] || SPECIAL_NAME[1]); // [R41 P5] P5-D 척준경: 청룡 → 도깨비 톤 · P5-E 스테이지 덮어쓰기(왕건 = 천명)""")
    # 소리: 용 포효 → 왕건은 개국의 나팔 + 묵직한 내려찍기
    rep("""      if (r41Cheok()) r41CheokRoar(ult); else sfx("dragonRoar"); // [R41 P5] P5-D 척준경 = 도깨비 · 귀신 무장의 소리""",
        """      if (r41Cheok()) r41CheokRoar(ult); else if (r41Wg()) r41WgRoar(ult); else sfx("dragonRoar"); // [R41 P5] P5-D 척준경 = 도깨비 · 귀신 무장의 소리 · P5-E 왕건 = 나팔 + 내려찍기(용 포효 없음)""")
    # 견훤 동행 시 맹호 연계는 그대로 — 문구에서 '금룡'을 걷는다
    rep('''addDamagePopup(ally.x, ally.z, 170, "용호(龍虎) 합격!", true, "금룡과 맹호가 함께 친다", 0, "#fdba74")''',
        '''addDamagePopup(ally.x, ally.z, 170, "천명 · 맹호 합격!", true, "천명의 깃발 아래 맹호가 함께 친다", 0, "#fdba74")''')
    # 김원봉: 그림에 그려진 총구(muz41) — 앞 / 뒤 총
    rep("""      const M = HA ? r41MuzzleOf(HA, name, Math.max(1, Math.min(3, g.stats.weaponTier || 1)), 0) : null;""",
        """      const M41 = HA ? r41Muz41(HA, name, dir !== p.facing ? 1 : 0) : null; // [R41 P5] P5-E 권총이 그려진 자세(김원봉 slide · crossfire) = 그 그림의 총구
      if (M41) { R41_KWB_STAT.muz41++; return { x: p.x + p.facing * M41.dx, up: M41.up, ang: 0, rig: true, pose: name, back: M41.back }; }
      const M = HA ? r41MuzzleOf(HA, name, Math.max(1, Math.min(3, g.stats.weaponTier || 1)), 0) : null;""")
    rep("""      r41Muzzle(g, p, dir, pistol ? 0.78 : 1.15, o.y);
      if (!pistol) r41Smoke(""", """      r41Muzzle(g, p, dir, pistol ? 0.78 : 1.15, o.y);
      if (pistol) r41KwbShotFx(g, p, dir, r41MuzPt(g, p, dir, o.y)); // [R41 P5] P5-E 김원봉 총구 FX(절제된 섬광 · 은빛 탄궤 · 화약 연기)
      if (!pistol) r41Smoke(""")
    # 대시(K) = 낮은 슬라이드 사격 + 짧은 먹 잔상(앞쪽 총 둘 다 앞으로)
    rep("""        r41Pose(g, p, ["atk_prep", "step", "dual", "pistol", "atk2"], 17, 0);
        for (let i = 0; i < 7; i++) p.ghosts.push(""", """        const sl41 = r41Pose(g, p, ["slide", "atk_prep", "step", "dual", "pistol", "atk2"], 17, 0) === "slide"; // [R41 P5] P5-E 낮은 대시 슬라이드 사격
        if (sl41) { R41_KWB_STAT.slide++; for (let i = 1; i <= R41_KWB.slideGhosts; i++) p.ghosts.push({ x: p.x - dir * i * 26, z: p.z, y: p.y, facing: dir, anim: "run", fi: i, alpha: 0.42 - i * 0.11, shadow: true, name: "slide" }); } // 짧은 먹 잔상
        else for (let i = 0; i < 7; i++) p.ghosts.push(""")
    rep("""r41Shot(g3, p3, { kind: "pistol", dir: i % 2 ? -dir : dir, ratio: 0.72, pierce: 1, knock: 7, speed: R41_GUN.pistolV, y: 56, noRecoil: true });""",
        """r41Shot(g3, p3, { kind: "pistol", dir: i % 2 && !sl41 ? -dir : dir, ratio: 0.72, pierce: 1, knock: 7, speed: R41_GUN.pistolV, y: 56, noRecoil: true });""")
    # 4타 = 양팔 교차 연사(앞 · 뒤 번갈아 · 몸은 돌리지 않는다 · 앞 총은 킥백)
    rep("""        r41Pose(g, p, ["atk4_heavy", "spin", "dual", "atk2"], 24, 0);
        const f0 = p.facing;""", """        const cf41 = r41Pose(g, p, ["crossfire", "atk4_heavy", "spin", "dual", "atk2"], 24, 0) === "crossfire"; // [R41 P5] P5-E 4타 = 양팔 교차 연사 킥백
        if (cf41) R41_KWB_STAT.cross++;
        const f0 = p.facing;""")
    rep("""          p3.facing = d;
          r41Shot(g3, p3, { kind: "pistol", dir: d, ratio: 0.74, pierce: 1, knock: 6, speed: R41_GUN.pistolV, y: 52 + (i % 3) * 6, vz: (i - 3.5) * 0.3, lvl: i === 7 ? 2 : 1, noRecoil: true, mute: i % 2 === 1 });""",
        """          if (!cf41) p3.facing = d;
          r41Shot(g3, p3, { kind: "pistol", dir: d, ratio: 0.74, pierce: 1, knock: 6, speed: R41_GUN.pistolV, y: 52 + (i % 3) * 6, vz: (i - 3.5) * 0.3, lvl: i === 7 ? 2 : 1, noRecoil: !(cf41 && d === f0), mute: i % 2 === 1 });""")
    # 5타 = 교차 연사 두 발로 열고 시한폭탄(투척 · 기폭 시각은 그대로)
    rep("""        r41Pose(g, p, ["atk5_fin", "bomb", "atk2"], 12, 0);""",
        """        if (r41Pose(g, p, ["crossfire"], 6, 0)) { // [R41 P5] P5-E 5타 = 교차 연사 두 발(앞 · 뒤)로 열고 시한폭탄
          R41_KWB_STAT.cross++;
          [1, 4].forEach((d5, i5) => addTimer(d5, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.downTimer > 0 || !r41Gun()) return; r41Shot(g3, p3, { kind: "pistol", dir: i5 ? -p3.facing : p3.facing, ratio: 0.7, pierce: 1, knock: 5, speed: R41_GUN.pistolV, y: 56, noRecoil: i5 === 1, mute: i5 === 1 }); }));
          addTimer(6, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.attackTimer > 0 && !(p3.downTimer > 0)) r41Pose(g3, p3, ["atk5_fin", "bomb", "atk2"], 8, 0); });
        } else r41Pose(g, p, ["atk5_fin", "bomb", "atk2"], 12, 0);""")


def p5e_bg(B):
    # 스테이지 배경 이름 규칙: "bg_…" = assets/bg/<이름>.webp 그대로(새 전장 배경 3장)
    B.rep("""const k = nm.indexOf("st") === 0 && nm.indexOf("_bg_") > 0 ? `assets/bg/${nm}.webp` : `assets/bg/st${String(stage).padStart(2, "0")}_bg_${nm}.webp`;""",
          """const k = typeof r41PlatePath === "function" ? r41PlatePath(nm, stage) : nm.indexOf("st") === 0 && nm.indexOf("_bg_") > 0 ? `assets/bg/${nm}.webp` : `assets/bg/st${String(stage).padStart(2, "0")}_bg_${nm}.webp`; /* [R41 P5] P5-E "bg_…" 이름도 그대로 */""")


def p5e_cine(B):
    rep = B.rep
    # ST.5 1막(공산) 클리어 → 신숭겸의 최후 → 2막(고창)
    rep("""      if (st === 5 && zi === 2 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("gochang", offer)); return true; }""",
        """      if (st === 5 && zi === 1 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("gongsan_sacrifice", offer)); return true; } // [R41 P5] P5-E 공산 전투 뒤 — 신숭겸의 최후
      if (st === 5 && zi === 2 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("gochang", offer)); return true; }""")
    # 최종 엔딩 · 감사: 퀴즈 건너뛰기(autoPassQuiz)와 무관하게(보스러시 · 검증용 r40noCine 은 생략)
    rep("""      if (!steps || !r40CineOk(g)) return false;
      return r40RunSeq(steps, () => advanceToNextEraImmediate());""", """      if (!steps || !(r40CineOk(g) || r41FinCineOk(g))) return false; // [R41 P5] P5-E 최종 엔딩 · 감사 컷씬은 퀴즈 건너뛰기와 무관하게 튼다
      return r40RunSeq(steps, () => advanceToNextEraImmediate());""")
    rep("""    const r41Opening = (g, stage) => {
      const steps = R41_OPENING[stage];""", """    const r41Opening = (g, stage) => {
      g.r41finCine = false; // [R41 P5] P5-E 엔딩곡 갈래 표식을 걷는다(새 판의 ST.11 오프닝에 엔딩곡이 흐르지 않게)
      const steps = R41_OPENING[stage];""")
    # 새 게임(예약 없음) = ST.1 오프닝
    rep("""      r40ApplyPending(g); // [R40 P1] 타이틀에서 예약한 이어하기 · 출격 · 보스러시
      setGameState("PLAYING");""", """      const P41e = R40_PENDING; // [R41 P5] P5-E 새 게임(예약 없음) = ST.1 오프닝
      r40ApplyPending(g); // [R40 P1] 타이틀에서 예약한 이어하기 · 출격 · 보스러시
      if (!P41e && R39_CUR_STAGE === 1) r41Opening(g, 1);
      setGameState("PLAYING");""")
    # 단계 진행: 감사 컷씬 시작 시각 · 엔딩곡 갈래 표식
    rep("""      const C = R40_CINE[key];
      if (!C) return r40SeqNext();""", """      const C = R40_CINE[key];
      if (!C) return r40SeqNext();
      if (C.tribute41) R.trib41 = performance.now(); // [R41 P5] P5-E 감사 컷씬 첫 3초는 건너뛰기 · 다음 샷을 받지 않는다
      if (C.fin41) { gameRef.current.r41finCine = true; if (!C.tribute41) R41_FIN.stat.runs++; } // [R41 P5] P5-E 이 컷씬부터 엔딩곡""")
    rep("""      if (performance.now() - R.t0 < 350) return; // 연타로 장면을 통째로 넘기지 않게""",
        """      if (performance.now() - R.t0 < 350) return; // 연타로 장면을 통째로 넘기지 않게
      if (r41FinHold(R)) return; // [R41 P5] P5-E 감사 컷씬 첫 3초""")
    rep("""      if (!R) return;
      if (R.snipe || R.steps.slice(R.si + 1).some((s) => s.snipe)) r40SnipeRecord("dodge", null, null, true);""",
        """      if (!R) return;
      if (r41FinSkip(R)) return; // [R41 P5] P5-E 최종 엔딩에서 건너뛰면 감사 컷씬으로 · 감사 컷씬은 3초 뒤부터
      if (R.snipe || R.steps.slice(R.si + 1).some((s) => s.snipe)) r40SnipeRecord("dodge", null, null, true);""")
    # 검증: 샷마다 원화를 그린 프레임 수(컷씬 키:샷)
    rep("""        R.artFrames = (R.artFrames || 0) + 1;""", """        R.artFrames = (R.artFrames || 0) + 1;
        R41_CINE_SEEN[R.key + ":" + R.i] = (R41_CINE_SEEN[R.key + ":" + R.i] || 0) + 1; // [R41 P5] P5-E 검증""")
    # 엔딩곡: 마지막 보스 격파 뒤 CINEMA(엔딩 · 감사)부터
    rep("""        if (state2 === "PLAYING" || r41BgmCine(state2)) {""",
        """        if (state2 === "CINEMA" && last41 && g.r41finCine) want = "ending"; // [R41 P5] P5-E 최종 보스 격파 뒤 엔딩 · 감사 컷씬 = 엔딩곡(shinsi_ending)
        else if (state2 === "PLAYING" || r41BgmCine(state2)) {""")
    # 결과 팝업: 11스테이지 전체 여정
    rep(esc("여섯 시대를 건너 광복의 새벽에 닿았다!"), esc("열한 개의 전장, 수만 년의 시간을 건너 광복의 새벽에 닿았다!"))


def p5e_gat(B):
    rep = B.rep
    # G1 예고선 = 부채꼴 · 난사 = 쓸어 쏘기
    rep("""color: "#fde047", act: "mg" });""", """color: "#fde047", act: "mg", fan41: r41MgOn() ? R41_MG.fan : 0 }); // [R41 P5] P5-E G1 부채꼴 예고""")
    rep("""          ctx.moveTo(tl.sx, tl.sz);
          ctx.lineTo(tl.ex, tl.ez);
          ctx.stroke();
          ctx.setLineDash([]);""", """          ctx.moveTo(tl.sx, tl.sz);
          ctx.lineTo(tl.ex, tl.ez);
          ctx.stroke();
          ctx.setLineDash([]);
          if (tl.fan41) r41FanTele(ctx, tl); // [R41 P5] P5-E G1 부채꼴 예고""")
    rep("""          o.mgFire = { t: 36, ux: tl.ux, uz: tl.uz, dmg: tl.dmg };""",
        """          o.mgFire = r41MgFireOf(g, o, tl) || { t: 36, ux: tl.ux, uz: tl.uz, dmg: tl.dmg }; // [R41 P5] P5-E G1 동학 이후 = 60 ~ 72틱 쓸어 쏘기(G2 엇박자)""")
    rep("""          if (F.t % 4 === 0) {
            fireMobShot(g, en, { sx: en.x + en.facing * 60, sz: en.z, ux: F.ux, uz: F.uz + rand(-0.03, 0.03),""",
        """          if (F.sw41 ? r41MgSweep(g, en, F) : F.t % 4 === 0) { // [R41 P5] P5-E G1 표적 쪽으로 천천히 따라가며 부채꼴 15 ~ 18발
            fireMobShot(g, en, { sx: en.x + en.facing * 60, sz: en.z, ux: F.ux, uz: F.uz + (F.sw41 ? 0 : rand(-0.03, 0.03)),""")
    # G2 재장전에 스테이지 압박 · G5 지휘관 명령(토큰 없이 한꺼번에)
    rep("""            if (!canTakeToken) return false;
            en.token = true;
            startUnitAttack(g, en, p);
            en.attackCooldown = UNIT_CD.mg + Math.floor(Math.random() * 24);""",
        """            if (!canTakeToken && !en.r41force) return false; // [R41 P5] P5-E G5 지휘관의 일제 사격 명령은 동시 공격 토큰을 기다리지 않는다
            en.r41force = 0;
            en.token = true;
            startUnitAttack(g, en, p);
            en.attackCooldown = Math.round((UNIT_CD.mg + Math.floor(Math.random() * 24)) * (en.r41cdK || 1)); // [R41 P5] P5-E G2 기관포 재장전에도 스테이지 압박(r41cdK)""")
    # G3 ST.9 · ST.10 기관총 진지 동시 2개
    rep("""      if (id === "MG_NEST" && alive.some((e) => e.unit === "MG_NEST")) id = melee;""",
        """      if (id === "MG_NEST" && alive.filter((e) => e.unit === "MG_NEST").length >= (R39_CUR_STAGE === 9 || R39_CUR_STAGE === 10 ? 2 : 1)) id = melee; // [R41 P5] P5-E G3 ST.9 · ST.10 은 동시에 2개까지""")
    # G4 ST.8 필드 위험물 = 기관포 일렬 소사
    rep("""      } else if (era <= 5) {
        for (let i = 0; i < 3; i++) push(p.x + rand(-130, 210), 358 + rand(0, 116), 86, 66 + i * 12, "SHELL");""",
        """      } else if (era <= 5) {
        if (r41GatHazard(g, p, push)) return; // [R41 P5] P5-E G4 ST.8 '기관포 사격' = 진지가 살아 있을 때 기관포 일렬 소사
        for (let i = 0; i < 3; i++) push(p.x + rand(-130, 210), 358 + rand(0, 116), 86, 66 + i * 12, "SHELL");""")
    # G5 보스 패턴 · 농민군 피격 비율
    rep("""                    startBossSignature(g, b, p, pat);""",
        """                    if (!(pat === "gatcmd" && r41GatCmd(g, b, p))) startBossSignature(g, b, p, pat === "gatcmd" ? "bombard" : pat); // [R41 P5] P5-E G5 기관포 일제 사격 지휘(진지가 없으면 산포 포격)""")
    rep("""aggroMg: st === 8 ? 0.8 : 0.3""", """aggroMg: st === 8 ? 0.55 : 0.3 /* [R41 P5] P5-E G5 0.8 → 0.55(농민군 순삭 방지) */""")
    # G6 이동식 포대 그림(끌고 오는 동안 move1 / move2) — 움직이는 동안은 사격 화염 · 사격 표식을 얹지 않는다
    rep("""        const firing = en.uBusy > 0 && !(en.windupTimer > 0) && en.state === "ACTIVE";""",
        """        const firing = !en.r41mv && en.uBusy > 0 && !(en.windupTimer > 0) && en.state === "ACTIVE"; // [R41 P5] P5-E G6 이동 · 거치 중은 사격 아님""")
    rep("""        en._assetFrame = firing ? "fire" : "idle";""", """        en._assetFrame = mv41 ? f41 : firing ? "fire" : "idle";""")
    rep("""        const f41 = R41_GAT.full && firing ? (g.tick >> 1) & 1 ? "fire2" : "fire1" : "idle"; // [R41 P5] 통째 프레임 스왑""",
        """        const mv41 = !!(en.r41mv && A.frames && A.frames.move1 && A.frames.move2); // [R41 P5] P5-E G6 이동식 개틀링 포대(끌고 오는 동안 · 거치 중)
        const f41 = mv41 ? en.r41mv.set > 0 ? "move1" : (g.tick >> 3) & 1 ? "move2" : "move1" : R41_GAT.full && firing ? (g.tick >> 1) & 1 ? "fire2" : "fire1" : "idle"; // [R41 P5] 통째 프레임 스왑""")


def p5e_bow(B):
    rep = B.rep
    # B 공통: 컷씬 큐의 'sfx_' = 녹음 엔진(실패 = 무음)
    rep("""if (sh.sfx) while (R.fired < sh.sfx.length && t >= sh.sfx[R.fired][0]) { const q = sh.sfx[R.fired++]; sfx(q[1], q[2]); }""",
        """if (sh.sfx) while (R.fired < sh.sfx.length && t >= sh.sfx[R.fired][0]) { const q = sh.sfx[R.fired++]; if (String(q[1]).indexOf("sfx_") === 0) r41Bow(q[1], q[2]); else sfx(q[1], q[2]); } // [R41 P5] P5-E 'sfx_' = 녹음 엔진(실패 = 무음 · 비프 폴백 없음)""")
    # B1 ajibaldo 2번 샷: 당김이 시작되는 1.0초에 활시위
    rep("""sfx: [[0.4, "breath", { v: 0.8 }]]""", """sfx: [[0.4, "breath", { v: 0.8 }], [1.0, "sfx_bow_draw", { v: 1 }]]""")
    # B2 저격: 시작 · 재도전의 alarm 제거 · ready → run 순간 활시위
    rep("""      setStateNow("SNIPE");
      sfx("alarm");""", """      setStateNow("SNIPE"); // [R41 P5] P5-E 시작 알림음 제거 — 활시위는 카운트가 시작될 때""")
    B.sub(r'(N\.t0 = now \+ R40_SNIPE\.ready; r40SnipeCap\("[^"\n]*", N\);) sfx\("alarm"\); \}', r"\1 }", 1)
    rep("""if (N.phase === "ready" && now >= N.t0) { N.phase = "run"; """, """if (N.phase === "ready" && now >= N.t0) { N.phase = "run"; r41Bow("sfx_bow_draw", { v: 1.1 }); """)
    # B3 발사(판정) = 활 쏘는 소리(bad · shot 제거)
    rep("""      sfx(N.res === "miss" ? "bad" : "shot");""", """      r41Bow("sfx_bow_shoot", { v: N.res === "miss" ? 0.75 : 1.05 }); // [R41 P5] P5-E 활 쏘는 소리(bad · shot 제거)""")
    # B4 · B5 컷씬의 shot → 활
    rep("""sfx: [[0.05, "shot", { v: 1 }], [0.3, "killcam", { v: 0.9 }]]""", """sfx: [[0.05, "sfx_bow_shoot", { v: 1 }], [0.3, "killcam", { v: 0.9 }]]""")
    rep("""[1.6, "shot", { v: 1 }]""", """[1.6, "sfx_bow_shoot", { v: 1 }]""")


def p5e_quiz(B):
    rep = B.rep
    # Q3 지금 스테이지 문항 먼저 · Q4 형식 섞기
    rep("""    const fresh = shuffle(pool.filter((q) => !recent.has(q.id)));""",
        """    const fresh = typeof r41StageFirst === "function" ? r41StageFirst(shuffle(pool.filter((q) => !recent.has(q.id)))) : shuffle(pool.filter((q) => !recent.has(q.id))); // [R41 P5] P5-E Q3 지금 스테이지 꼬리표 먼저""")
    rep("""    return fresh.concat(stale).slice(0, count).map((q) => {
      const order = shuffle([0, 1, 2, 3]);
      return { ...q, opts: order.map((k) => q.opts[k]), a: order.indexOf(q.a) };
    });
  }""", """    const out41 = fresh.concat(stale).slice(0, count).map((q) => {
      const order = shuffle([0, 1, 2, 3]);
      return { ...q, opts: order.map((k) => q.opts[k]), a: order.indexOf(q.a) };
    });
    return typeof r41MixExam === "function" ? r41MixExam(out41, era, bank, rnd) : out41; // [R41 P5] P5-E Q4 선후 판별 · OX 섞기
  }""")
    # Q1 유물 각성 2지선다 보기 섞기
    rep("""      const q = list[idx];
      preloadRelicIcons(g.era);""", """      const q = r41ShuffleMid(list[idx]); // [R41 P5] P5-E Q1 보기 순서 섞기 · A / B 다시 붙이기(Q2 문항 풀은 r39MidQuizList)
      preloadRelicIcons(g.era);""")
    # Q5 · Q6 전설 성물 시험
    rep("""      const qs = drawHardExam(g.era, 3);
      sfx("coin");""", """      const qs = r41LegendDraw(g, 3); // [R41 P5] P5-E Q5 최근 출제 제외 · Q6 오답 노트 1문항 먼저
      sfx("coin");""")


def p5e_dev(B):
    B.rep("""          // [R41 P5] P5-D 검증(원화 관문 · 비프 대체 · 공산 전투 · Lv.1 초기화 · 해금 강조 · 팝업 상한)
""", """          // [R41 P5] P5-E 검증(30장 연결 · 컷씬 · 엔딩 · 개틀링 · 활시위 · 퀴즈)
          r41p5e: () => { const g = gameRef.current, H = r41HA(g), SA = r40SA(), E = eraObjOf(), st = R39_CUR_STAGE; return { stage: st, era: g.era, zone: g.zoneIdx, wg: { theme: r41St().theme, ult: R41_HFX[5].ult, ult2: R41_HFX[5].ult2, ultfx: R41_ULTFX[5], special: r41SpecialName(), ultName: E.ultName, ultQuote: E.ultQuote, roar: R41_WG_STAT.roar, fx: SA ? Object.keys(SA.fx).filter((k) => /wanggeon|gyeonhwon/.test(k)) : [] }, cutin: R41_CUTIN[st] || null, kwb: Object.assign({}, R41_KWB_STAT, { poses: H && H.frames ? Object.keys(H.frames).filter((k) => k === "slide" || k === "crossfire") : [], muzT: R41_MUZ41[R41_KWB.actor] || null, fxOn: !!(SA && SA.fx[R41_KWB.fx]), frame: g.player._assetFrame || null }), plates: (R40_STAGE_ART[st] || {}).plates || null, fronts: SA ? Object.keys(SA.fronts || {}) : [], bg: g._r33bgState || null, plateOn: !!g.r40plateOn, opening: (R41_OPENING[st] || []).map((s) => s.cine || (s.mini ? "mini:" + s.mini : "?")), ending: (R41_ENDING[st] || []).map((s) => s.cine || (s.snipe ? "snipe" : "by")), fin: Object.assign({}, R41_FIN.stat), finCine: !!g.r41finCine, mg: Object.assign({}, R41_MG_STAT), gat: (g.enemies || []).filter((e) => e.unit === "GATLING" || e.unit === "MG_NEST").map((e) => ({ unit: e.unit, x: Math.round(e.x), z: Math.round(e.z), mv: !!e.r41mv, set: e.r41mv ? e.r41mv.set : -1, busy: e.uBusy || 0, fire: e.mgFire ? { n: e.mgFire.n || 0, N: e.mgFire.N || 0, T: e.mgFire.T || 36, sw: !!e.mgFire.sw41 } : null, frame: e._assetFrame || null, dead: e.state === "DYING" })), press: r41Press() ? r41Press().name : null, aggroMg: g.r41x ? g.r41x.aggroMg : null, bossPat: g.boss && g.boss._r40pat ? g.boss._r40pat.slice() : (R40_BOSS_PAT[st] || null), bow: Object.assign({}, R41_BOW_STAT), quiz: JSON.parse(JSON.stringify(R41_QTAG_STAT)), midPick: R41_MIDQ_PICK.pick ? R41_MIDQ_PICK.pick.slice() : null, mix: R41_QMIX.n }; },
          r41cine: () => { const R = r40CineRef.current; return { state: syncRef.current.gameState, key: R ? R.key : null, i: R ? R.i : null, n: R && R.shots ? R.shots.length : 0, trib: R && R.trib41 ? Math.round(performance.now() - R.trib41) : null, seen: Object.assign({}, R41_CINE_SEEN) }; },
          r41finSkip: () => { const R = r40CineRef.current; if (!R) return false; R.r41force = 1; R41_FIN.stat.forced++; r40SeqSkip(); return true; },
          r41cineTry: (how) => { const R = r40CineRef.current; if (!R) return null; const k0 = R.key + ":" + R.i; if (how === "next") r40ShotNext(); else r40SeqSkip(); const R2 = r40CineRef.current; return { before: k0, after: R2 ? R2.key + ":" + R2.i : null }; },
          r41exam: (n, hard) => drawExam(gameRef.current.era, [], n || 3, Math.random, hard ? HARD_QUIZ_BANK : QUIZ_BANK).map((q) => ({ id: q.id, n: q.opts.length, a: q.a, kind: q.kind41 || "mcq", stage: q.stage41 || null })),
          r41legend: () => r41LegendDraw(gameRef.current, 3).map((q) => ({ id: q.id, n: q.opts.length, retry: !!q.retry41, kind: q.kind41 || "mcq" })),
          r41mid: () => (r39MidQuizList(gameRef.current.era) || []).map((q) => ({ id: q.id, question: q.question, ok: (q.options || []).findIndex((o) => o.isCorrect), reward: q.upgradeReward ? q.upgradeReward.relic : null })),
          r41midShuffle: (i) => { const L = r39MidQuizList(gameRef.current.era) || []; const q = r41ShuffleMid(L[i || 0]); return q ? q.options.map((o) => [o.label, !!o.isCorrect]) : null; },
          r41gatCmd: () => { const g = gameRef.current; return g.boss ? r41GatCmd(g, g.boss, g.player) : null; },
          r41gatTime: (t) => { const X = gameRef.current.r40x; if (X) X.t41 = t; return X ? X.t41 : null; },
          r41hazard: () => { scheduleEraHazard(); const g = gameRef.current; return (g.hazards || []).slice(-6).map((h) => h.kind); },
          // [R41 P5] P5-D 검증(원화 관문 · 비프 대체 · 공산 전투 · Lv.1 초기화 · 해금 강조 · 팝업 상한)
""")


def apply_e(B):
    p5e_frag(B)
    p5e_hero(B)
    p5e_bg(B)
    p5e_cine(B)
    p5e_gat(B)
    p5e_bow(B)
    p5e_quiz(B)
    p5e_dev(B)
