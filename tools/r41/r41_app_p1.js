    // ═══════════ [R41 P1] AAA 무쌍 — 밸런스 · K.O. · 타격감 · 4층 수묵 검기 · 시그니처(App 범위) ═══════════
    // ── 잡몹 오토 스케일링 해제: 체력은 '이 스테이지에 들어설 때의 전투력'에만 맞춘다(레벨업 · 무기 강화는 따라오지 않는다 → 성장할수록 1~2방).
    //    평타 피해는 35%(웨이브가 3~4배라 억울한 즉사를 막는다). 기관총 · 개틀링 진지와 정예 · 중간보스 · 보스의 붉은 경고 강공격은 그대로.
    const r41TuneMob = (g, en) => {
      if (!en) return en;
      const st = g.stats;
      const S = en.unit ? UNIT_SPECS[en.unit] : null;
      const R1 = en.mobRole ? PALEOLITHIC_MOB_ROLES[en.mobRole] : null;
      const P0 = (st.powerAtEraStart || POWER_REF) * Math.min(st.awakenedTier || 1, R39_SOFTCAP.awakenKeep);
      const M9 = r39Mode();
      const Z9 = R39_ZONE_K[Math.max(0, Math.min(3, g.zoneIdx || 0))];
      const hits = en.elite ? R41_FEEL.eliteHits * (R1 ? R1.hpMult : 1) : R41_FEEL.mobHits * (S ? S.hp : R1 ? R1.hpMult : 1);
      en.maxHp = Math.max(1, Math.round(P0 * 1.43 * hits * M9.hp * Z9.hp * (R40_BR && R40_BR.hpK ? R40_BR.hpK : 1)));
      en.hp = en.maxHp;
      en.powerF = 1;
      en.r41d0 = en.dmgMult || 1;
      if (!en.elite && !(S && S.tactic === "mg")) en.dmgMult = (en.dmgMult || 1) * R41_FEEL.mobDmgK;
      en.r41 = 1;
      return en;
    };
    // ── 구역 돌입: 보스 아레나의 잔존 로밍 몹 청소 · 웨이브 머릿수 배율
    const r41OnEngage = (g, zi) => {
      if (zi === 3) {
        let n = 0;
        for (let i = g.enemies.length - 1; i >= 0; i--) {
          const en = g.enemies[i];
          if (!en.roam || en.isMidBoss) continue;
          spawnWisp(en.x, en.z, 40);
          g.enemies.splice(i, 1);
          n++;
        }
        g.r41arenaSwept = (g.r41arenaSwept || 0) + n;
      }
      if (g.paleoWaves && g.paleoWaves.length) {
        if (!R41_CAP_OFF) {
          const m = r41Zs(g).mul || 1;
          g.paleoWaves = g.paleoWaves.map((w) => { const out = w.slice(); const want = Math.max(w.length, Math.round(w.length * m)); for (let k = w.length; k < want; k++) out.push(w[k % w.length]); return out; });
          g.waves = g.paleoWaves.map((w) => w.length);
        }
      } else g.waves = r41ScaleWaves(g, g.waves);
      g.r41wave0 = (g.waves || []).slice();
    };
    // ── 이동 구간: 자잘한 매복 스폰 대신 회복 아이템과 짧은 서사(완급)
    const r41RoamRest = (g, p) => {
      const zi = g.zoneIdx;
      if (zi < 1 || zi > 3 || g.bossActive) return;
      const pts = R38_ROAM_PTS[zi];
      const x0 = ZONE_CAM[zi - 1] + r38ZoneSpan(zi - 1);
      const x1 = ZONE_TRIG[zi];
      const done = g.r38roam || (g.r38roam = {});
      for (let k = 0; k < pts.length; k++) {
        const key = g.era + ":" + zi + ":" + k;
        if (done[key]) continue;
        const px = x0 + (x1 - x0) * pts[k];
        if (p.x < px) continue;
        done[key] = true;
        if (k === 0) { spawnPickup(px + 170, 424, "HEAL"); g.r41restDrops = (g.r41restDrops || 0) + 1; }
        (g.r38roamLog || (g.r38roamLog = [])).push({ era: g.era, zone: zi, k, x: Math.round(px), n: 0, tick: g.tick, r41: "rest" });
        if (g.r38roamLog.length > 50) g.r38roamLog.splice(0, g.r38roamLog.length - 50);
        const SS = r39Stage().story || R38B_STORY[g.era];
        const T = (SS && SS[zi] || [])[k] || null;
        if (k === 0) setPlayerBubble("🍃 숨을 고른다 — 다음 싸움터가 가까워요", 70);
        if (T) addTimer(k === 0 ? 30 : 4, () => setCompanionBubble(T, 170));
        const SL = g.r38story || (g.r38story = { log: [] });
        SL.last = { era: g.era, zone: zi, k, warn: null, text: T, tick: g.tick, r41: "rest" };
        SL.log.push(SL.last);
        if (SL.log.length > 50) SL.log.splice(0, SL.log.length - 50);
      }
    };
    // ── 무쌍 K.O. 카운터(누적 격파 수 · 중단 저장에 함께 실린다) + 50 / 100 / 200 / 300 달성 연출
    const r41KoMilestone = (g, n) => {
      g.r41mile = { n, t0: performance.now() };
      R41_STAT.mile++;
      (g.r41mileLog || (g.r41mileLog = [])).push({ n, tick: g.tick });
      g.flashAlpha = Math.max(g.flashAlpha, 0.32);
      g.flashColor = "#b91c1c";
      g.trauma = Math.max(g.trauma, 0.8);
      if (!(g.era >= 2 && r37WarCry(6))) sfx("levelup"); // 짧은 함성(병사 함성 녹음 · 1시대는 승전 알림음)
    };
    const r41Ko = (g, en) => {
      const st = g.stats;
      st.ko = (st.ko || 0) + 1;
      g.r41koT = performance.now();
      R41_STAT.ko = st.ko;
      for (let i = 0; i < R41_KO_MILE.length; i++) if (st.ko === R41_KO_MILE[i]) { r41KoMilestone(g, st.ko); break; }
    };
    // ── 타격감: 셰이크(피크 12px) + 공격 방향 킥 + 미세 줌펀치. lvl 1 일반 · 2 강타 · 3 피니시/폭발
    const r41Punch = (g, dir, lvl) => {
      const F = R41_FEEL;
      R41_STAT.punch++;
      if (lvl >= 3) {
        g.trauma = Math.max(g.trauma, 1);
        kickDirShake(g, dir, F.kickFin);
        g.cameraZoom = Math.min(F.zoomMax, g.cameraZoom + F.zoomFin);
      } else if (lvl === 2) {
        g.trauma = Math.max(g.trauma, 0.92);
        kickDirShake(g, dir, F.kickHeavy);
        g.cameraZoom = Math.min(F.zoomMax, g.cameraZoom + F.zoomHeavy);
      } else g.trauma = Math.max(g.trauma, 0.42);
      g.r41punch = { lvl, tick: g.tick };
    };
    // ── 4층 수묵 리본: 기존 입체 타원 검기(pushRibbon)의 궤적을 그대로 받아 수묵 붓 획으로 긋는다
    const r41Ink = (o) => r41InkPush(o, performance.now());
    const r41RibbonInk = (g, p, o) => {
      if (r41Gun()) { R41_GSTAT.slash++; return null; } // [R41 P2] 총기 주인공에게는 검기가 없다(검증: 0이어야 한다)
      const now = performance.now();
      const tier = Math.max(1, Math.min(3, g.stats.weaponTier || 1));
      const fin = !!p._fin || (o.w || 14) >= 16 && o.follow !== false;
      const wK = [1.5, 1.78, 2.08][tier - 1];
      const e = r41InkPush({
        follow: o.follow, x: o.x, y: o.y, h: o.h, dx: o.dx,
        rx: (o.rx || 120) * (1 + 0.06 * (tier - 1)), ry: o.ry, rot: o.rot, a0: o.a0, a1: o.a1,
        w: (o.w || 14) * wK, dir: o.dir || p.facing, delay: o.delay,
        ms: (o.dur || 280) > 320 ? 340 : R41_FEEL.ribbonMs,
        pool: fin ? 1 : tier >= 2 ? 0.6 : 0.34, lvl: fin ? 2 : 1
      }, now);
      const cx = e.follow ? p.x + e.dir * e.dx : e.x;
      const cy = e.follow ? p.z - p.y - e.h : e.y;
      r41Splat(cx + e.dir * e.rx * 0.72, cy, e.dir, fin ? 9 : 3 + tier, e.pal, fin ? 1.5 : 1, now + (o.delay || 0));
      g.fx3dCount = (g.fx3dCount || 0) + 1;
      g.r41inkCount = (g.r41inkCount || 0) + 1;
      return e;
    };
    // ── 광역 타격(시그니처 · 필살 연출용): 중심 (x, z) 에서 가로 rx · 깊이 rz 안의 적과 보스
    const r41Aoe = (g, x, z, rx, rz, ratio, knock, launch, hits) => {
      const p = g.player;
      let n = 0;
      for (let i = 0; i < g.enemies.length; i++) {
        const en = g.enemies[i];
        if (en.state === "DYING" || en.state === "SPAWN") continue;
        if (Math.abs(en.x - x) > rx || Math.abs(en.z - z) > rz) continue;
        applyDamageToEnemy(en, ratio, knock, launch, n < 6 ? hits : 1, true, en.x >= p.x ? 1 : -1);
        n++;
      }
      const b = g.boss;
      if (g.bossActive && b && !b.dying && Math.abs(b.x - x) <= rx + 70 && Math.abs(b.z - z) <= rz + 48) {
        applyDamageToEnemy(b, ratio * 1.1, knock * 0.4, launch * 0.5, hits, true, b.x >= p.x ? 1 : -1);
        n++;
      }
      return n;
    };
    const r41Embers = (x, z, n, col, up) => {
      const m = Math.round(n * qMult());
      for (let i = 0; i < m; i++) spawnPart({ kind: "SPARK", x: x + rand(-70, 70), z: z + rand(-14, 14), y: rand(6, 60), vx: rand(-2.4, 2.4), vz: 0, vy: rand(2.5, 7) * (up || 1), size: rand(1.6, 3.2), c: col, life: Math.floor(rand(16, 30)), maxLife: 30 });
    };
    // ── 5콤보(질풍연참 마무리) = 시대별 시그니처 폭발. 기본 3타 → 4타(Lv.3 / 무기 2단계) → 5타(Lv.4 / 무기 3단계)의 눈에 보이는 격차
    const r41Signature = (g, p) => {
      const S = r41St();
      const P = r41Pal();
      const d = p.facing;
      const now = performance.now();
      const cx = p.x + d * 170;
      const gz = p.z;
      R41_STAT.sig++;
      g.r41sig = { kind: S.sig, tick: g.tick, stage: R39_CUR_STAGE };
      (g.r41sigLog || (g.r41sigLog = [])).push(S.sig);
      if (g.r41sigLog.length > 20) g.r41sigLog.shift();
      r41Punch(g, d, 3);
      g.hitStop = Math.max(g.hitStop, HITSTOP_FIN);
      g.r41pool = { x: cx, z: gz, t0: now, ms: 900, r: 300, pal: P }; // 바닥 동적 빛 웅덩이(어두운 배경을 밝힌다)
      const sig = S.sig;
      if (sig === "hwangryong") {
        // 황룡: 금빛 용오름(두 가닥 나선) + 벼락 세 줄기
        pushHelix(cx, gz, { H: 270, R: 82, turns: 2.6, cols: [P.primary, P.secondary], strands: 2, dur: 780 });
        r41Ink({ follow: false, x: cx, y: gz - 130, rx: 84, ry: 150, rot: 0.12 * d, a0: Math.PI * 0.55, a1: -Math.PI * 1.3, w: 40, dir: d, ms: 420, pool: 1.4, lvl: 3 });
        r41Ink({ follow: false, x: cx, y: gz - 90, rx: 150, ry: 46, rot: 0, a0: Math.PI, a1: -Math.PI * 1.1, w: 30, dir: d, ms: 380, delay: 60, lvl: 3 });
        for (let i = 0; i < 3; i++) addTimer(4 + i * 5, () => { const gg = gameRef.current; r41Bolt(cx + (i - 1) * 110 * d, gz + (i - 1) * 12, P); r41Aoe(gg, cx + (i - 1) * 110 * d, gz, 90, 70, 1.25, 8, 9, 1); gg.flashAlpha = Math.max(gg.flashAlpha, 0.2); gg.flashColor = P.secondary; });
        r41Aoe(g, cx, gz, 250, 96, 2.2, 12, 15, 2);
        r41Embers(cx, gz, 22, P.secondary, 1.2);
      } else if (sig === "jujak") {
        // 주작: 좌우로 펼치는 화염 날개 + 솟는 불기둥 + 바닥 빛 웅덩이
        r41Ink({ follow: false, x: cx, y: gz - 70, rx: 210, ry: 120, rot: -0.42, a0: Math.PI * 0.95, a1: -0.15, w: 46, dir: d, ms: 440, pool: 1.5, lvl: 3 });
        r41Ink({ follow: false, x: cx, y: gz - 70, rx: 210, ry: 120, rot: -0.42, a0: Math.PI * 0.95, a1: -0.15, w: 46, dir: -d, ms: 440, lvl: 3 });
        r41Ink({ follow: false, x: cx, y: gz - 110, rx: 46, ry: 170, rot: 0, a0: Math.PI * 0.5, a1: -Math.PI * 0.5, w: 54, dir: d, ms: 400, delay: 50, lvl: 3 });
        g.r41pool.ms = 1300; g.r41pool.r = 380;
        r41Embers(cx, gz, 34, P.secondary, 1.5);
        r41Embers(cx, gz, 16, P.core, 1.8);
        explode(cx, gz, 30, 1.7, P.primary);
        r41Aoe(g, cx, gz, 280, 100, 2.3, 13, 16, 2);
        addTimer(10, () => r41Aoe(gameRef.current, cx, gz, 240, 90, 0.9, 4, 6, 1));
      } else if (sig === "maengho") {
        // 맹호: 세 줄 발톱 + 검풍
        for (let i = 0; i < 3; i++) r41Ink({ follow: false, x: cx - d * 30 + d * i * 44, y: gz - 96 + i * 8, rx: 150, ry: 120, rot: 0.86, a0: Math.PI * 1.02, a1: Math.PI * 0.2, w: 30, dir: d, ms: 300, delay: i * 42, lvl: 3 });
        r41Ink({ follow: false, x: cx + d * 60, y: gz - 58, rx: 260, ry: 22, rot: 0, a0: Math.PI, a1: 0, w: 20, dir: d, ms: 300, delay: 150, pool: 1.2, lvl: 2 });
        r41Ink({ follow: false, x: cx + d * 40, y: gz - 96, rx: 220, ry: 16, rot: -0.05, a0: Math.PI, a1: 0, w: 14, dir: d, ms: 280, delay: 190, lvl: 2 });
        addShock(cx, gz, P.primary, 200, 18);
        spawnDust(cx, gz, 12, 4.2);
        r41Aoe(g, cx + d * 40, gz, 270, 92, 2.3, 16, 12, 2);
        g.r41eyes = { x: p.x + d * 30, y: p.z - p.y - 118, t0: now, ms: 520, pal: P, dir: d };
      } else if (sig === "hwacha") {
        // 화차 폭염: 앞으로 줄지어 터지는 다섯 폭발
        for (let i = 0; i < 5; i++) addTimer(i * 3, () => {
          const gg = gameRef.current;
          const ex = cx - d * 80 + d * i * 86;
          explode(ex, gz, 30, 1.45, P.primary);
          r40Fx("r40_bomb_explosion", ex, gz, 34, 0.62, 18, 0, 1, 0, 0.95);
          r41Aoe(gg, ex, gz, 96, 84, 1.15, 9, 11, 1);
          r41Ink({ follow: false, x: ex, y: gz - 46, rx: 70, ry: 60, rot: 0, a0: Math.PI * 1.5, a1: -Math.PI * 0.5, w: 26, dir: d, ms: 300, lvl: 2 });
        });
        r41Embers(cx, gz, 26, P.secondary, 1.3);
        g.r41pool.r = 420; g.r41pool.ms = 1100;
      } else if (sig === "nokdu") {
        // 전봉준: 절제된 청록 먹선 일섬 + 한 박자 늦게 엇갈리는 붉은 먹선
        const red = { inkOuter: P.inkOuter, primary: P.secondary, secondary: "#fda4af", core: P.core, pool: ["244,63,94", 0.2] };
        r41Ink({ follow: false, x: p.x + d * 250, y: gz - 62, rx: 420, ry: 9, rot: -0.02 * d, a0: Math.PI, a1: 0, w: 22, dir: d, ms: 340, pool: 1.3, lvl: 3 });
        r41Ink({ follow: false, x: p.x + d * 250, y: gz - 54, rx: 380, ry: 7, rot: 0.07 * d, a0: Math.PI, a1: 0, w: 11, dir: d, ms: 300, delay: 90, lvl: 2, pal: red });
        g.r41pool.x = p.x + d * 250; g.r41pool.r = 440;
        r41Aoe(g, p.x + d * 250, gz, 430, 74, 2.5, 15, 8, 2);
        addTimer(7, () => { const gg = gameRef.current; gg.flashAlpha = Math.max(gg.flashAlpha, 0.22); gg.flashColor = P.core; r41Splat(p.x + d * 250, gz - 60, d, 14, P, 1.6, performance.now()); });
      } else if (sig === "sun") {
        // 해모수: 겹 광륜 + 내리꽂는 빛기둥(세련화 — 굵은 덩어리 대신 얇고 또렷한 두 겹)
        r41Ink({ follow: false, x: cx, y: gz - 96, rx: 150, ry: 150, rot: 0, a0: Math.PI * 1.5, a1: Math.PI * 1.5 - Math.PI * 2.05, w: 22, dir: d, ms: 420, pool: 1.5, lvl: 3 });
        r41Ink({ follow: false, x: cx, y: gz - 96, rx: 96, ry: 96, rot: 0, a0: Math.PI * 0.5, a1: Math.PI * 0.5 + Math.PI * 2.05, w: 13, dir: d, ms: 380, delay: 70, lvl: 2 });
        r41Bolt(cx, gz, P);
        addShock(cx, gz, P.primary, 230, 20);
        r41Aoe(g, cx, gz, 250, 96, 2.3, 12, 15, 2);
        r41Embers(cx, gz, 18, P.core, 1.4);
      } else if (sig === "cheongryong") {
        pushHelix(cx, gz, { H: 250, R: 74, turns: 2.4, cols: [P.primary, P.secondary], strands: 2, dur: 720 });
        r41Ink({ follow: false, x: cx, y: gz - 70, rx: 230, ry: 60, rot: -0.1 * d, a0: Math.PI, a1: -0.2, w: 36, dir: d, ms: 400, pool: 1.3, lvl: 3 });
        addShock(cx, gz, P.primary, 210, 18);
        r41Aoe(g, cx, gz, 260, 96, 2.3, 13, 14, 2);
      } else {
        // ember · volley: 화염 고리
        r41Ink({ follow: false, x: cx, y: gz - 50, rx: 180, ry: 60, rot: 0, a0: Math.PI * 1.5, a1: Math.PI * 1.5 - Math.PI * 2.05, w: 28, dir: d, ms: 380, pool: 1.3, lvl: 3 });
        explode(cx, gz, 30, 1.5, P.primary);
        r41Embers(cx, gz, 20, P.secondary, 1.3);
        r41Aoe(g, cx, gz, 240, 92, 2.2, 12, 13, 2);
      }
      addDamagePopup(p.x, p.z, p.y + 142, (typeof R41_CHEOK_TXT !== "undefined" && R41_CHEOK_TXT && r41Cheok() ? R41_CHEOK_TXT.sig : R41_SIG_NAME[sig]) || "SIGNATURE!", true, null, 0, P.secondary); // [P5-D] 척준경(내부 6): 청룡 승천 → 귀신 무장 톤
    };
    // 벼락 한 줄기(고정 8칸) — 화면 위에서 (x, z) 로 내리꽂는 꺾은선
    const r41Bolt = (x, z, pal) => {
      const L = R41_BOLT;
      const b = L[R41_BOLT_I.v++ % L.length];
      b.on = true; b.t0 = performance.now(); b.ms = 200; b.x = x; b.z = z; b.pal = pal; b.seed = Math.random() * 100;
    };
    // ── 필살기(U): 화면 전체 장악 — 먹 번짐 + 팔레트 붓 띠(화면 오버레이) + 화면을 가르는 대형 수묵 리본
    const r41UltFx = (g, trueUlt) => {
      const P = r41Pal();
      const now = performance.now();
      const n = trueUlt ? 7 : 5;
      g.r41ult = { t0: now, ms: trueUlt ? 1150 : 950, pal: P, trueUlt: !!trueUlt };
      g.r41ultCount = (g.r41ultCount || 0) + 1;
      if (r41Gun()) r41GunUlt(g, trueUlt); // [R41 P2] 총기 주인공: 검기 대신 일제사격 탄막
      else for (let i = 0; i < n; i++) {
        const x = g.cameraX + VIEW_W * (0.1 + 0.8 * (i / (n - 1)));
        r41InkPush({ follow: false, x, y: 268 + (i % 2) * 46, rx: 190 + (i % 3) * 40, ry: 130, rot: (i % 2 ? -1 : 1) * (0.48 + 0.1 * (i % 3)), a0: Math.PI * 1.14, a1: -Math.PI * 0.16, w: 48, dir: i % 2 ? -1 : 1, delay: 330 + i * 64, ms: 440, pool: 1.5, lvl: 3, pal: P }, now);
      }
      g.r41pool = { x: g.cameraX + VIEW_W / 2, z: 420, t0: now + 300, ms: 1500, r: 620, pal: P };
      addTimer(24, () => { const gg = gameRef.current; r41Punch(gg, gg.player.facing, 3); r41Embers(gg.cameraX + VIEW_W / 2, 420, 40, P.secondary, 1.6); });
    };
