  // ═══════════ [R41 P5] P5-M 본편 최종 — 새 녹음 22 · 원화 22 · 송상현 정렬(모듈 범위) ═══════════
  //  ① 소리: 음향추가 33 WAV → MP3 22(tools/r41/build_sfx41.py · R37 규격) — 방패 · 가드 = 갑옷 타격(연타 감쇠) · 주인공 막기 / 저스트 패링 = 쇳날 튕김(둘을 가른다) ·
  //     5단 숨결 = 정기 폭발 · 활 당김 = 팽팽한 시위(발사 직전까지) · 성물 현현 = 공명 · 검기 = 초승달 칼바람 · 문화 파동 · 불꽃 파편(피치 변주) · 인장 결계 ·
  //     적장 띠 = 장수 북 · 나팔 · 우금치 / 청산리 개틀링 연사(쿨다운) · 군민 위기(동래성 1막 · 병자호란 · 우금치) · 우는살 비행음 · 단비 포탈 2종
  //  ② 원화: 왕건 달리기 8장(보폭 재보정) · 이성계 활 당김 3단계 + 화살 스프라이트 · 잔상(가산) · 우금치 개틀링 진지 · 수묵 UI 4종(印 · 史 · 루비 하트 · 붓 띠) ·
  //     엔딩 2026 두 컷(반도체 · K-팝: 1950 → 2026 한강 와이프 바로 뒤 · 2.9초씩 크로스페이드)
  //  ③ 송상현 3포즈: 캔버스 안 위치를 두 발 가운데 x 228 · 발끝 y 469 로 다시 맞췄으므로 포즈별 보정표(R41L_SONG_FC)를 걷는다(전부 228)
  var R41M_Q = (k) => { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };
  var R41M_OFF = R41M_Q("r41msnd") === "0";
  var R41M_STAT = { ready: {}, pick: {}, soft: 0, miss: 0, mg: { burst: 0, hold: 0 }, panic: { zone: 0, hurt: 0, siege: 0, bg: 0 }, portal: { open: 0, hero: 0 }, snipe: { aim: 0, draw1: 0, draw2: 0, draw3: 0, fire: 0 }, arrow: { sprite: 0, trail: 0, fb: 0 }, ui: { seal: 0, band: 0 }, end: { semicon: 0, kpop: 0 }, mgArt: 0 };

  // ── ① 새 녹음(MP3 — 파일 이름에 확장자를 붙여 둔다: 샘플 로더가 .mp3 는 그대로 받는다)
  var R41M_SMP = {
    armorHit1: "sfx_armor_hit_01.mp3", armorHit2: "sfx_armor_hit_02.mp3",
    guardDeflect1: "sfx_guard_deflect_01.mp3", guardDeflect2: "sfx_guard_deflect_02.mp3",
    combo5Burst1: "sfx_combo5_burst_01.mp3", combo5Burst2: "sfx_combo5_burst_02.mp3",
    relicManifest: "sfx_r41_relic_manifest.mp3",
    swordWave1: "sfx_r41_sword_wave_01.mp3", swordWave2: "sfx_r41_sword_wave_02.mp3",
    culturePulse: "sfx_r41_culture_pulse.mp3", fireShard: "sfx_r41_fire_shard.mp3",
    sealShield1: "sfx_r41_seal_shield_01.mp3", sealShield2: "sfx_r41_seal_shield_02.mp3",
    generalBand: "sfx_r41_general_band.mp3",
    gatlingBurst1: "sfx_r41_gatling_burst_01.mp3", gatlingBurst2: "sfx_r41_gatling_burst_02.mp3",
    civilianPanic1: "sfx_r41_civilian_panic_01.mp3", civilianPanic2: "sfx_r41_civilian_panic_02.mp3",
    portalOpen1: "sfx_r41_portal_open_01.mp3", portalOpen2: "sfx_r41_portal_open_02.mp3"
  };
  var R41M_SMP_VOL = { armorHit1: 0.62, armorHit2: 0.62, guardDeflect1: 0.7, guardDeflect2: 0.75, combo5Burst1: 0.8, combo5Burst2: 0.8, relicManifest: 0.85, swordWave1: 0.62, swordWave2: 0.62, culturePulse: 0.7, fireShard: 0.55, sealShield1: 0.72, sealShield2: 0.72, generalBand: 0.78, gatlingBurst1: 0.62, gatlingBurst2: 0.62, civilianPanic1: 1, civilianPanic2: 1, portalOpen1: 0.9, portalOpen2: 0.75 };
  var R41M_SMP_MAXV = { armorHit1: 2, armorHit2: 2, guardDeflect1: 2, guardDeflect2: 2, combo5Burst1: 1, combo5Burst2: 1, relicManifest: 1, swordWave1: 2, swordWave2: 2, culturePulse: 1, fireShard: 3, sealShield1: 1, sealShield2: 1, generalBand: 1, gatlingBurst1: 2, gatlingBurst2: 2, civilianPanic1: 1, civilianPanic2: 1, portalOpen1: 1, portalOpen2: 2 };
  var R41M_SMP_JIT = { armorHit1: 0.06, armorHit2: 0.06, guardDeflect1: 0.04, guardDeflect2: 0.03, combo5Burst1: 0.03, combo5Burst2: 0.03, swordWave1: 0.06, swordWave2: 0.06, fireShard: 0.1, sealShield1: 0.02, sealShield2: 0.02, gatlingBurst1: 0.03, gatlingBurst2: 0.03, portalOpen2: 0.04 };
  var r41mSmpFile = (n) => /\.mp3$/.test(n) ? n : n + ".wav";
  // 대체 표(R41_SND 에 얹는다): vs = 변주(같은 녹음이 연달아 나오지 않게 번갈아) · soft = [ms, 배율] 그 시간 안에 다시 울리면 작게(연타에 귀가 아프지 않게)
  var R41M_SND = R41M_OFF ? {} : {
    guard: { to: "armorHit1", vs: ["armorHit1", "armorHit2"], v: 0.85, r: 1, gap: 60, soft: [280, 0.5] }, // 적 가드 칩 · 보스 결계(무적) = 갑옷 타격
    guardShield: { to: "armorHit1", vs: ["armorHit1", "armorHit2"], v: 0.78, r: 1, gap: 60, soft: [280, 0.5] }, // 적 방패 정면 막기(r39 정면 가드)
    guardDeflect: { to: "guardDeflect1", vs: ["guardDeflect1"], v: 0.8, r: 1, gap: 50, soft: [240, 0.6] }, // 주인공 능동 막기 = 쇳날을 받아 흘림
    parryJust: { to: "guardDeflect2", vs: ["guardDeflect2"], v: 1, r: 1, gap: 50 }, // 저스트 패링 = 더 밝고 짧은 튕김
    breath: { to: "combo5Burst1", vs: ["combo5Burst1", "combo5Burst2"], v: 0.85, r: 1 }, // 5단 마무리 · 김유신 영웅 효과 숨결(P5-L 임시 cut_sever 를 대신한다)
    relicManifest: { to: "relicManifest", v: 0.95, r: 1, gap: 900 },
    swordWave: { to: "swordWave1", vs: ["swordWave1", "swordWave2"], v: 0.8, r: 1, gap: 90 },
    culturePulse: { to: "culturePulse", v: 0.85, r: 1, gap: 1500 },
    fireShard: { to: "fireShard", v: 0.75, r: 1, gap: 70 },
    sealShield: { to: "sealShield1", vs: ["sealShield1", "sealShield2"], v: 0.85, r: 1, gap: 400 },
    generalBand: { to: "generalBand", v: 0.8, r: 1, gap: 2500 },
    gatlingBurst: { to: "gatlingBurst1", vs: ["gatlingBurst1", "gatlingBurst2"], v: 0.6, r: 1, gap: 380, soft: [900, 0.7] },
    civilianPanic: { to: "civilianPanic1", vs: ["civilianPanic1", "civilianPanic2"], v: 0.5, r: 1, gap: 6000 },
    portalOpen1: { to: "portalOpen1", v: 1, r: 1, gap: 1500 },
    portalOpen2: { to: "portalOpen2", v: 0.8, r: 1, gap: 300 }
  };
  // 검증용 표 읽기(P5-K R41_SND_K): P5-M 표가 먼저(실제로 R41_SND 에 마지막으로 얹히는 표)
  var R41_SND_K0 = R41_SND_K;
  R41_SND_K = (n) => R41M_SND[n] !== void 0 ? R41M_SND[n] : R41_SND_K0(n);
  var R41M_VS = { last: {}, t: {} };
  var r41mPick = (Q, buf, o) => {
    const L = Q.vs.filter((k) => buf[k]);
    if (!L.length) { R41M_STAT.miss++; return null; }
    const key = Q.vs.join("|"), now = performance.now();
    let to = L[(Math.random() * L.length) | 0];
    if (L.length > 1 && to === R41M_VS.last[key]) to = L[(L.indexOf(to) + 1) % L.length];
    R41M_VS.last[key] = to;
    let v = (o && o.v || 1) * Q.v;
    if (Q.soft && R41M_VS.t[key] != null && now - R41M_VS.t[key] < Q.soft[0]) { v *= Q.soft[1]; R41M_STAT.soft++; }
    R41M_VS.t[key] = now;
    R41M_STAT.pick[to] = (R41M_STAT.pick[to] || 0) + 1;
    return { to, o: { v, r: Q.fr || (o && o.r || 1) * Q.r } };
  };

  // ── ①-4 · 13 활: 당김 = 팽팽한 시위(sfx_bow_draw_taut · 1.0초 · 발사 '팅' 앞까지 트림) · 발사 순간 25ms 페이드로 끊고 발사음 + 우는살 비행음(sfx_r41_arrow_whistle · 원래 빠르기 · 30ms 뒤)
  R41J_BOW_F.draw = "assets/sfx/sfx_bow_draw_taut.mp3";
  R41J_BOW_F.fly = "assets/sfx/sfx_r41_arrow_whistle.mp3";
  var R41M_BOW = { drawV: 0.6, cut: 0.025, flyV: 0.7, flyR: 1, flyAt: 0.03 };
  r41jBowPlay = (ac, out, kind, o) => {
    r41jBowLoad(ac);
    if (kind === "load") return true;
    const B = R41J_BOW.buf, t = ac.currentTime, v = o && o.v || 1;
    const one = (b, vol, rate, delay) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(out); s.start(t + (delay || 0)); return { s, g }; };
    if (kind === "stop") { r41jBowStop(ac, 0.04); return true; }
    if (kind === "draw") { if (!B.draw) { R41J_BOW.stat.miss++; return false; } r41jBowStop(ac, 0.02); R41J_BOW.draw = one(B.draw, R41M_BOW.drawV * v, 1); R41J_BOW.stat.draw++; return true; }
    if (kind === "shoot") {
      if (!B.shoot) { R41J_BOW.stat.miss++; return false; }
      r41jBowStop(ac, R41M_BOW.cut);
      one(B.shoot, 0.95 * v, 1, 0.005);
      if (B.fly) { one(B.fly, R41M_BOW.flyV * v, R41M_BOW.flyR, R41M_BOW.flyAt); R41J_BOW.stat.fly++; }
      R41J_BOW.stat.shoot++;
      return true;
    }
    return false;
  };

  // ── ①-11 개틀링 · ①-12 군민 위기(App 범위 r41mMgShot · r41mTick 이 쓴다)
  var R41M_MG = { st: { 8: 1, 9: 1 }, hold: 1250 };
  var R41M_PANIC = { zones: { 8: [2, 3], 11: [2, 3] }, every: 840, siegeEvery: 600 };

  // ── ②-2 · 3 이성계 저격: 조준(준비) → 시위 걸기(draw1) → 반쯤(draw2) → 만작(draw3 · 판정까지 버틴다) → 발사(fire). 원화를 못 받았으면 false → 옛 조준 / 발사 2장(r41SnipeFg)
  var R41M_SNIPE = { f: [0.3, 0.65], last: null, warm: ["aim", "draw1", "draw2", "draw3", "fire"].map((n) => "assets/fx/r41_snipe_ysg_" + n + ".webp") };
  var r41mSnipeFg = (S, N, now, pull) => {
    const shot = N.phase === "result", t = N.phase === "run" ? (now - N.t0) / 1000 : 0;
    const nm = shot ? "fire" : N.phase !== "run" ? "aim" : t < R41M_SNIPE.f[0] ? "draw1" : t < R41M_SNIPE.f[1] ? "draw2" : "draw3";
    const im = r41Img("assets/fx/r41_snipe_ysg_" + nm + ".webp");
    if (!im || !r41Img("assets/fx/r41_snipe_ysg_draw3.webp")) return false;
    const F = R41_SNIPE_FG;
    const k = shot ? Math.min(1, (now - N.tr) / 180) : 0;
    const br = Math.sin(now / 520) * 2;
    const x = F.x - (shot ? 12 * (1 - k) : 7 * pull), y = F.y + br + (shot ? -4 * (1 - k) : 3 * pull);
    S.save();
    S.imageSmoothingEnabled = true;
    S.fillStyle = "rgba(0,0,0,0.38)";
    S.fillRect(0, C40_H - 26, 430, 26);
    S.drawImage(im, x, y, 512 * F.sc, 512 * F.sc);
    S.restore();
    R41_SNIPE_AT.x = x + F.bow[0] * F.sc;
    R41_SNIPE_AT.y = y + F.bow[1] * F.sc;
    F.n++;
    F.last = nm;
    R41M_SNIPE.last = nm;
    R41M_STAT.snipe[nm]++;
    return true;
  };
  // 화살 = 원화 스프라이트(256×64 · 촉 끝 x 249 · 화살대 y 32) + 뒤로 길게 잔상(512×64 · 가산 합성). 원화를 못 받았으면 P5-J 코드 화살
  var R41M_ARROW = { tip: 249, cy: 31.5, len: 243, trail: [20, 493, 31] };
  var c40ArrowM0 = c40Arrow;
  c40Arrow = (S, x, y, ang, len, col) => {
    const im = r41Img("assets/fx/r41_arrow_ysg.webp"), tr = r41Img("assets/fx/r41_arrow_ysg_trail.webp");
    if (!im) { R41M_STAT.arrow.fb++; return c40ArrowM0(S, x, y, ang, len, col); }
    const A = R41M_ARROW, miss = col === "#94a3b8", L = len * 1.3, s = (L + 80) / A.len, aw = 256 * s, ah = 64 * s;
    S.save(); S.translate(x, y); S.rotate(ang);
    if (tr) {
      const T = A.trail, head = 40 - A.len * s * 0.42, tw = L + 280, kx = tw / (T[1] - T[0]), th = ah * 1.05;
      S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = miss ? 0.4 : 0.9;
      S.drawImage(tr, head - T[1] * kx, -T[2] * th / 64, 512 * kx, th);
      S.restore();
      R41M_STAT.arrow.trail++;
    }
    // 고속 충격파(촉 앞 옅은 원뿔)
    const G = S.createLinearGradient(44, 0, -60, 0); G.addColorStop(0, miss ? "rgba(226,232,240,0.4)" : "rgba(255,255,255,0.6)"); G.addColorStop(1, "rgba(255,255,255,0)");
    S.fillStyle = G; S.beginPath(); S.moveTo(46, 0); S.lineTo(-60, -ah * 0.42); S.quadraticCurveTo(-36, 0, -60, ah * 0.42); S.closePath(); S.fill();
    S.globalAlpha = miss ? 0.75 : 1;
    S.drawImage(im, 40 - A.tip * s, -A.cy * s, aw, ah);
    S.restore();
    R41J_ARROW.n++;
    R41M_STAT.arrow.sprite++;
  };

  // ── ②-3 우금치(내부 8) 기관총 진지 = 1894 개틀링 포 진지(st08_mg_nest idle · walk · atk) — P5-L 이 빌려 쓰던 청산리(1920) era6_mg_nest 를 바꾼다
  var r40StagePlanM0 = r40StagePlan;
  r40StagePlan = function (man, stage) {
    const P = r40StagePlanM0(man, stage);
    try {
      if (stage === 8 && P && P.mobs) {
        const files = man && man.files || {}, M0 = P.mobs.MG_NEST;
        const M = { name: "st08_mg_nest", era: 0, spec: Object.assign({ unit: "MG_NEST" }, { h: 110, toned: true }, M0 && M0.spec || {}), files: {}, meta: {} };
        for (const p of MOB_POSES) { const k = "assets/mob/st08_mg_nest_" + p + ".webp"; if (files[k] || !Object.keys(files).length) { M.files[p] = k; M.meta[p] = files[k] || {}; } }
        if (M.files.idle) { P.mobs.MG_NEST = M; R41M_STAT.mgArt++; }
      }
    } catch (e) {}
    return P;
  };

  // ── ②-4 수묵 UI 원화(印 도장 · 붓 띠 = 캔버스가 그리는 순간 · 史 낙관 · 루비 하트 = CSS)
  var R41M_UI = { seal: "assets/ui/r41_seal_in.webp", band: "assets/ui/r41_band_brush.webp", shi: "assets/ui/r41_badge_shi.webp", heart: "assets/ui/r41_heart_ruby.webp" };
  var r41mBandBg = (c, y, h, w, env) => {
    const im = r41Img(R41M_UI.band);
    if (!im) return false;
    const bw = VIEW_W * 1.06, bh = Math.max(h * 1.9, bw * 0.098), x0 = -VIEW_W * 0.03, vis = bw * w;
    c.save();
    c.beginPath(); c.rect(x0, y - bh, vis, bh * 2); c.clip();
    c.globalAlpha = env;
    c.drawImage(im, x0, y - bh * 0.53, bw, bh);
    // 글자 바탕을 한 번 더 짙게(아이폰 명조 대체 글꼴에서도 금빛 글자가 묻히지 않게)
    const G = c.createRadialGradient(VIEW_W / 2, y, 0, VIEW_W / 2, y, VIEW_W * 0.42);
    G.addColorStop(0, "rgba(4,3,2,0.55)"); G.addColorStop(1, "rgba(4,3,2,0)");
    c.fillStyle = G; c.fillRect(x0, y - h * 0.62, vis, h * 1.24);
    c.restore();
    R41M_STAT.ui.band++;
    return true;
  };

  // ── ②-5 엔딩: 1950 → 2026 한강 와이프 바로 뒤에 2026 두 컷(반도체 → K-팝) 2.9초씩 · 0.8초 크로스페이드 · 1.04배 오버스캔 + ✦ 자리 먹빛 모서리 비네트(r41hKB · r41hMark)
  //  두 원화의 ✦ 는 이미 지운 둥근 자국(1780 ~ 1830 · 880 ~ 990) — 그 자리를 비네트가 따라가 덮는다
  R41H_MARK.end_semicon_2026 = [0.94, 0.866, 72, 165, 0.92];
  R41H_MARK.end_kpop_2026 = [0.94, 0.866, 72, 165, 0.92];
  R41H_WARM.push(c41Art("end_semicon_2026"), c41Art("end_kpop_2026"));
  var R41M_END = { d: 2900, semicon: "폐허 위에 세운 기술 — 무역 1조 달러, 세계를 움직이는 K-반도체.", kpop: "우리의 노래가 세계의 함성이 되어 울려 퍼진다." };
  var r41mEndShot = (art, kb, line, key) => ({
    d: R41M_END.d, art41: c41Art(art), cap: line, sfx: [], m41: key,
    paint41: (S, t, u, A) => {
      const im = A(c41Art(art));
      if (im) r41hKB(S, im, t, R41M_END.d, kb, null, art); else c41Ink(S, t, null, null);
      r41hVig(S, 1);
      r41hType(S, line, t, 0.15, R41M_END.d / 1000 + 0.3);
      R41M_STAT.end[key]++;
      return !!im;
    }
  });
  (() => {
    const L = R40_CINE.liberation1945 && R40_CINE.liberation1945.shots;
    if (!L || L.some((s) => s.m41)) return;
    const w = L.findIndex((s) => s.wipe41);
    if (w < 0) return;
    const carry = !!L[w].carry41;
    L[w] = Object.assign({}, L[w], { carry41: false });
    L.splice(w + 1, 0,
      r41mEndShot("end_semicon_2026", [1.03, 1.11, -0.15, 0.1, 0.1, -0.08], R41M_END.semicon, "semicon"),
      Object.assign(r41mEndShot("end_kpop_2026", [1.11, 1.03, 0.12, -0.06, -0.1, 0.06], R41M_END.kpop, "kpop"), { carry41: carry }));
    R41_FIN.secs = Math.round([].concat(L, R40_CINE.tribute.shots).reduce((s, x) => s + x.d, 0) / 100) / 10; // 54.5 + 5.8 = 60.3
  })();

  // ── ③ 송상현: 세 포즈 모두 두 발 가운데 = 228(원화 쪽에서 맞췄다) — 포즈별 보정표를 걷는다
  R41L_SONG_FC.idle = 228; R41L_SONG_FC.rally = 228; R41L_SONG_FC.defend = 228;

  // ── ②-1 왕건 달리기 8장(새 원화): 윗몸 축 정렬 poseDX(8장 윗몸 겹침 실측 · 평균 0) · 보폭 동기 접지 / 흔들림 재보정(qa_runsync 실측)
  var R41M_RUN = { pdx: { run: -4, run2: -6, run3: -22, run4: -8, run5: 16, run6: -3, run7: 5, run8: 20 }, st05: { stance: 4, amp: 9 } }; // qa_runsync(ST.5 · 7.2px/틱): 접지 디딤발 흐름 13.0 → 6.2px(8px 이하) — amp 5 → 9
  Object.assign(ACTOR_SPEC.st05_hero.poseDX, R41M_RUN.pdx);
  Object.assign(R41L_RUN.st05_hero, R41M_RUN.st05);
  r41jSyncFix();

  // 스테이지에 들어갈 때 미리 받기: 이성계 저격 5장 + 화살 2장 · 우금치 진지 3장 · 수묵 UI 4장
  var r41WarmStageM0 = r41WarmStage;
  r41WarmStage = (stage) => {
    let n = r41WarmStageM0(stage);
    const L = [R41M_UI.seal, R41M_UI.band, R41M_UI.shi, R41M_UI.heart];
    if (stage === 6) L.push(...R41M_SNIPE.warm, "assets/fx/r41_arrow_ysg.webp", "assets/fx/r41_arrow_ysg_trail.webp");
    if (stage === 8) for (const p of MOB_POSES) L.push("assets/mob/st08_mg_nest_" + p + ".webp");
    for (const p of L) { r41Img(p); n++; }
    return n;
  };
