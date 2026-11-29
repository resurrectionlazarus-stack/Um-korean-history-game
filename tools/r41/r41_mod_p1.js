  // ═══════════ [R41 P1] AAA 무쌍 — 게임필 기준 수치 · 테마 팔레트 · 웨이브 밀도 · 고정 풀(모듈 범위) ═══════════
  //  디렉터 랩 실측 합의값: hitstop 강타/피니시 90ms(일반 40ms · 킬 90ms · 피니시 108ms) · shake 피크 12px + 방향 킥 + 줌펀치 ·
  //  waveCap 일반 14~16 / 고창 18 / 임진왜란 · 우금치 25~30 · ribbon 280ms 4층 수묵 테이퍼드.
  //  보존 상수(ACTIVE_CAP · R38_HP_K · R38_ROAM_*)는 글자 그대로 두고, 아래 함수가 그 위를 덮는다(guard38).
  var R41_FEEL = {
    hitstopLight: 2.4, hitstopHeavy: 5.4, hitstopFin: 6.5, hitstopKill: 5.4, // 60fps 프레임 = 40 / 90 / 108 / 90ms
    shakePx: 12, shakeY: 0.58, kickHeavy: 7, kickFin: 9, zoomHeavy: 0.022, zoomFin: 0.04, zoomMax: 1.1,
    ribbonMs: 280,
    queueCd: 4, reinforceAt: 8, waveGap: 22,
    mobDmgK: 0.35, mobHits: 2.3, eliteHits: 9, bossGrowthExp: 0.5, // mobHits = 진입 때 기본타 몇 방(평균 치명 포함) — 성장하면 1~2방
    roamOff: true
  };
  // 테마 팔레트 — inkOuter(먹 밑선) · primary · secondary · core(가산 심지) · pool(바닥 빛 웅덩이 rgb, 세기)
  var R41_PAL = {
    seonsa: { inkOuter: "#120a06", primary: "#f59e0b", secondary: "#fb923c", core: "#fff7e0", pool: ["245,158,11", 0.24] },
    haemosu: { inkOuter: "#0b0a04", primary: "#facc15", secondary: "#fde047", core: "#fffbe6", pool: ["250,204,21", 0.3] },
    hwangryong: { inkOuter: "#09080c", primary: "#f5b82e", secondary: "#ffdf73", core: "#fffdf0", pool: ["245,190,60", 0.34] }, // ST.3 신라(황룡)
    jujak: { inkOuter: "#140606", primary: "#ff4d1a", secondary: "#ff9e2c", core: "#fff5d6", pool: ["255,110,40", 0.32] }, // ST.4 발해(주작)
    maengho: { inkOuter: "#0d0507", primary: "#e11d48", secondary: "#f59e0b", core: "#fff1f2", pool: ["225,29,72", 0.3] }, // ST.5 견훤(맹호)
    cheongryong: { inkOuter: "#04101a", primary: "#22d3ee", secondary: "#38bdf8", core: "#e0f2fe", pool: ["34,211,238", 0.26] },
    hwacha: { inkOuter: "#140805", primary: "#f97316", secondary: "#fbbf24", core: "#fff7ed", pool: ["249,115,22", 0.32] },
    seolwon: { inkOuter: "#070b14", primary: "#60a5fa", secondary: "#e2e8f0", core: "#f8fafc", pool: ["96,165,250", 0.24] },
    nokdu: { inkOuter: "#071012", primary: "#14b8a6", secondary: "#f43f5e", core: "#f0fdfa", pool: ["20,184,166", 0.28] }, // 전봉준(청록 · 적 먹선)
    hwayak: { inkOuter: "#0c0a08", primary: "#fbbf24", secondary: "#f97316", core: "#fffbeb", pool: ["251,191,36", 0.26] },
    dongnip: { inkOuter: "#070b0a", primary: "#e2e8f0", secondary: "#3b82f6", core: "#ffffff", pool: ["147,197,253", 0.24] },
    uiyeol: { inkOuter: "#05060a", primary: "#f8fafc", secondary: "#ef4444", core: "#ffffff", pool: ["248,250,252", 0.22] }
  };
  // 스테이지 → 테마 · 시그니처(5콤보) · 동시 활성 상한 · 웨이브 배율(구역별 덮어쓰기 z)
  var R41_STAGE = {
    // mul = 웨이브 머릿수 배율(3~4배) — 2시대는 원래 표가 96명이라 1.6배, 1시대(튜토리얼)는 1.5배
    1: { theme: "seonsa", sig: "ember", cap: 0, mul: 1.5 },
    2: { theme: "haemosu", sig: "sun", cap: 14, mul: 1.6 },
    3: { theme: "hwangryong", sig: "hwangryong", cap: 15, mul: 3 },
    4: { theme: "jujak", sig: "jujak", cap: 15, mul: 3 },
    5: { theme: "maengho", sig: "maengho", cap: 16, mul: 2.6, z: { 1: { cap: 18, mul: 3 } } },
    6: { theme: "cheongryong", sig: "cheongryong", cap: 16, mul: 2.6 },
    7: { theme: "hwacha", sig: "hwacha", cap: 28, mul: 4 },
    8: { theme: "nokdu", sig: "nokdu", cap: 16, mul: 3, z: { 3: { cap: 28, mul: 4 } } },
    9: { theme: "dongnip", sig: "volley", cap: 16, mul: 3 },
    10: { theme: "uiyeol", sig: "volley", cap: 16, mul: 3 }
  };
  var r41St = (st) => R41_STAGE[st || R39_CUR_STAGE] || R41_STAGE[3];
  var r41Zs = (g) => { const S = r41St(); const Z = S.z && g && S.z[g.zoneIdx]; return Z ? Object.assign({}, S, Z) : S; };
  var r41Pal = () => R41_PAL[r41St().theme] || R41_PAL.hwangryong;
  var r41Gun = () => null; // 총기 전용 주인공 여부(PHASE 2 가 채운다 — "posu" 포수 · "ssang" 쌍권총)
  var R41_CAP_OFF = (() => { try { return /(?:^|[?&])r41cap=0(?:&|$)/.test(location.search); } catch (e) { return false; } })(); // ?r41cap=0 = R40 물량(비교용)
  // 동시 활성 적 상한 — 보스전(증원) 중에는 절반으로(보스 패턴이 읽히게)
  var r41Cap = (g) => {
    if (R41_CAP_OFF) return ACTIVE_CAP[g.era] || 0;
    const c = r41Zs(g).cap;
    return c ? g.bossActive ? Math.max(7, Math.round(c * 0.5)) : c : 0;
  };
  var r41MaxAtk = (g) => g.era >= 2 ? R25_MAX_ATTACKERS + (r41Cap(g) >= 25 ? 1 : 0) : 3;
  var r41ReinforceAt = (g) => { const c = r41Cap(g); return c >= 25 ? 16 : R41_FEEL.reinforceAt; };
  // 웨이브 표 늘리기 — 웨이브 수는 그대로, 한 웨이브의 머릿수만 배율(잡몹은 1~2방이라 구역 시간은 비슷하다)
  var r41ScaleWaves = (g, waves) => {
    if (R41_CAP_OFF || !waves || !waves.length) return waves;
    const m = r41Zs(g).mul || 1;
    return waves.map((n) => Math.max(n, Math.round(n * m)));
  };
  // ── 4층 수묵 리본 풀(고정 28칸 · 할당 없음) / 먹물 비산 풀(고정 72칸)
  var R41_INK_ON = (() => { try { return !/(?:^|[?&])r41ink=0(?:&|$)/.test(location.search); } catch (e) { return true; } })();
  var R41_INK_N = 28, R41_INK_SEG = 22;
  var R41_INK = [];
  for (let i = 0; i < R41_INK_N; i++) R41_INK.push({ on: false, t0: 0, ms: 280, follow: true, x: 0, y: 0, h: 60, dx: 0, rx: 120, ry: 32, rot: 0, a0: 0, a1: 0, w: 14, dir: 1, pal: null, seed: 0, pool: 0, lvl: 1 });
  var r41InkIdx = 0;
  var R41_STAT = { ink: 0, splat: 0, inkLive: 0, splatLive: 0, drawn: 0, sig: 0, punch: 0, ko: 0, mile: 0, bullets: 0 };
  var r41InkPush = (o, now) => {
    const e = R41_INK[r41InkIdx++ % R41_INK_N];
    e.on = true;
    e.t0 = now + (o.delay || 0);
    e.ms = o.ms || R41_FEEL.ribbonMs;
    e.follow = o.follow !== false;
    e.x = o.x || 0; e.y = o.y || 0; e.h = o.h || 60; e.dx = o.dx || 0;
    e.rx = o.rx || 120; e.ry = o.ry || 32; e.rot = o.rot || 0;
    e.a0 = o.a0; e.a1 = o.a1;
    e.w = o.w || 14;
    e.dir = o.dir || 1;
    e.pal = o.pal || r41Pal();
    e.seed = (r41InkIdx * 7.31) % 97;
    e.pool = o.pool || 0;
    e.lvl = o.lvl || 1;
    R41_STAT.ink++;
    return e;
  };
  var R41_SPL_N = 72;
  var R41_SPL = [];
  for (let i = 0; i < R41_SPL_N; i++) R41_SPL.push({ on: false, t0: 0, ms: 300, x: 0, y: 0, vx: 0, vy: 0, r: 2, col: "#000", g: 0.0016 });
  var r41SplIdx = 0;
  // 먹물 비산 — (x, y 화면) 에서 dir 쪽으로 n 방울. 시간은 ms(히트스톱 중에도 흐른다)
  var r41Splat = (x, y, dir, n, pal, power, now) => {
    for (let i = 0; i < n; i++) {
      const s = R41_SPL[r41SplIdx++ % R41_SPL_N];
      const a = -0.9 + Math.random() * 1.5;
      const sp = (0.16 + Math.random() * 0.42) * (power || 1);
      s.on = true; s.t0 = now; s.ms = 240 + Math.random() * 260;
      s.x = x + (Math.random() - 0.5) * 18; s.y = y + (Math.random() - 0.5) * 14;
      s.vx = dir * Math.cos(a) * sp; s.vy = Math.sin(a) * sp - 0.1;
      s.r = 1.3 + Math.random() * 3.4 * Math.min(1.5, power || 1);
      s.col = i % 4 === 3 ? pal.primary : pal.inkOuter;
      R41_STAT.splat++;
    }
  };
  // 바닥 빛 웅덩이 스프라이트(팔레트마다 한 번 굽는다 · 128×48)
  var R41_POOL_SPR = {};
  var r41PoolSprite = (pal) => {
    const key = pal.pool[0];
    let c = R41_POOL_SPR[key];
    if (!c) {
      c = R41_POOL_SPR[key] = document.createElement("canvas");
      c.width = 128; c.height = 48;
      const x = c.getContext("2d");
      x.scale(1, 48 / 128);
      const gr = x.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, "rgba(" + key + ",1)");
      gr.addColorStop(0.45, "rgba(" + key + ",0.42)");
      gr.addColorStop(1, "rgba(" + key + ",0)");
      x.fillStyle = gr;
      x.fillRect(0, 0, 128, 128);
    }
    return c;
  };
  // 무쌍 K.O. — 달성 표(붉은 먹 섬광 + 함성)
  var R41_KO_MILE = [50, 100, 200, 300];
  // 무기 등급이 연격 단계를 연다: 2단계 = 4타 피니시 · 3단계 = 5타(질풍연참 → 시대 시그니처)
  var r41Lv = (g) => { const t = g.stats.weaponTier || 1; return Math.max(g.stats.level, t >= 3 ? SKILL_LV.rush : t >= 2 ? SKILL_LV.finisher : 0); };
  // 이미지 로더 재시도 — 지수 백오프(250 → 500 → 1000ms) 최대 3회. sim = 검증용(처음 sim 번을 실패로 친다)
  var R41_RETRY = { max: 3, base: 250, tried: 0, recovered: 0, failed: 0, sim: 0 };
  // 팔만대장경 부처님 가호(결계 · 기원)는 ST.6 고려 외침 · 대몽항쟁 전용 — ST.5 왕건의 후삼국 통일전에는 나오지 않는다
  var r41BuddhaOn = (g) => R39_CUR_STAGE === 6;
  // 달리기 보폭 위상 동기화(대조영 st04_hero) — 원화의 디딘 발은 세 프레임 동안 거의 제자리(+26 → +19 → +21px)인데 몸은 프레임마다 25.4px 나아가
  //  발이 평균 28.9px/프레임 미끄러졌다(X-Ray 실측). 걸음 리듬 상수 · 자세 함수(보존 구간)는 그대로 두고 그리는 순간에만:
  //   ① 접지 프레임을 짧게(반 걸음 16칸 가운데 5칸: run 3 · run2 2) · 체공 프레임(run4 / run8)을 길게(11칸)
  //   ② 접지 동안 몸을 +amp → −amp 로 늦췄다가 체공 동안 부드럽게 따라잡는다(디딘 발이 땅에 붙는다)
  //   ③ 디딘 발이 앞으로 가는 run3 · 땅에서 뜨는 run6 두 장은 달리기에서 뺀다(공중 추격 잔상에는 그대로 쓴다)
  //  t = 한 바퀴(32칸) 안에서 각 프레임이 시작하는 칸. tools/r41/run_sync.py 가 원화에서 발 위치를 재서 미끄러짐을 계산한다(8px 이하)
  var R41_SYNC = { st04_hero: { cycle: 32, half: 16, stance: 5, amp: 6, t: [0, 3, 5, 16, 19, 21], names: ["run", "run2", "run4", "run5", "run7", "run8"] } };
  var R41_SYNC_OUT = { name: "run", dx: 0 };
  var R41_SYNC_ON = (() => { try { return !/(?:^|[?&])r41sync=0(?:&|$)/.test(location.search); } catch (e) { return true; } })();
  // 병종 외곽선(몸 뒤 빛 테두리 세기) — 1시대의 어두운 짐승 4종이 밤 배경에 묻히지 않게
  var R41_MOB_RIM = { 1: 0.46 };
  var R41_SIG_NAME = { hwangryong: "황룡 승천!", jujak: "주작 화염!", maengho: "맹호 검풍!", hwacha: "화차 폭염!", nokdu: "녹두 일섬!", sun: "천제 광륜!", cheongryong: "청룡 승천!", ember: "불꽃 고리!", volley: "일제 사격!" };
  var R41_BOLT = [];
  for (let i = 0; i < 8; i++) R41_BOLT.push({ on: false, t0: 0, ms: 200, x: 0, z: 0, pal: null, seed: 0 });
  var R41_BOLT_I = { v: 0 };
  // 상단 '격파 N/M' 의 M — 늘어난 웨이브 머릿수를 따른다(스테이지 · 무쌍 물량 여부마다 한 번 계산)
  var R41_GOAL = {};
  var r41KillGoal = (g) => {
    const st = R39_CUR_STAGE, era = g.era;
    const key = st + ":" + era + ":" + (R41_CAP_OFF ? 0 : 1);
    if (R41_GOAL[key] != null) return R41_GOAL[key];
    const S = r41St(st);
    let base = 0, sum = 0;
    for (let zi = 0; zi < 4; zi++) {
      const pal = getPaleolithicWaveQueue(zi, era);
      let w0 = zi === 3 && era !== 4 ? [] : pal ? pal.map((x) => x.length) : era === 4 ? ERA4_ZONE_WAVES[zi] || [] : era === 2 ? ERA2_ZONE_WAVES[zi] || [] : (ZONE_WAVES[zi] || []).map((q) => q + (era >= 4 ? 1 : 0));
      for (let i = 0; i < w0.length; i++) base += w0[i];
      let w = w0;
      if (R40_WAVES[st] && R40_WAVES[st][zi]) w = R40_WAVES[st][zi];
      if (zi === 3 && era !== 4 && R40_Z4_WAVES[st]) w = R40_Z4_WAVES[st];
      const m = R41_CAP_OFF ? 1 : S.z && S.z[zi] && S.z[zi].mul || S.mul || 1;
      for (let i = 0; i < w.length; i++) sum += Math.max(w[i], Math.round(w[i] * m));
    }
    return R41_GOAL[key] = sum + Math.max(0, eraKillGoal(era) - base);
  };
