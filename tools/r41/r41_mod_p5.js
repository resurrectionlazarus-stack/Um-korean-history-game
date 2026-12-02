
  // ═══════════ [R41 P5] 289장 마스터 아트 연결(모듈 범위) ═══════════
  //  원화 · 메타데이터는 MANIFEST.json 에 있다. 게임이 쓰는 파생 수치(r41: poseDX · erase · fix · gun · sync · spec)는 tools/r41/measure41.py · rig41.json 이 재서 넣는다.
  //  file:// 로 열면 MANIFEST 를 못 읽으므로(BUILTIN) 이 층은 꺼지고 R40 원화 + 코드 그림으로 돈다.
  var r41Rig = () => state.manifest && state.manifest.r41 || null;
  var r41ActorKey = (A) => ACTOR_SPEC["era" + A.era + "_" + A.name] ? "era" + A.era + "_" + A.name : A.name;
  var R41_NEW6 = ["atk_prep", "atk3", "atk4_heavy", "atk5_fin", "air_atk", "ult_cast"];
  var R41_FIXED = {}; // 굽기 때 고친 그림(검증용): 경로 → "erase" | "fix"
  // ── 굽기 전 보정: 본체와 떨어진 파편 지우기(erase) · 이웃 그림에 들어가 있던 조각을 제자리에(fix). 원본 파일은 건드리지 않는다
  var r41FixAll = (files, poses, imgs) => {
    const R = r41Rig();
    if (!R || !R.erase && !R.fix) return;
    const raw = imgs.slice();
    for (let i = 0; i < poses.length; i++) {
      const path = files[poses[i]];
      const E = R.erase && R.erase[path], F = R.fix && R.fix[path];
      if (!E && !F) continue;
      const im = raw[i];
      const own = mkCanvas(im.width, im.height);
      const ox = own.getContext("2d");
      ox.drawImage(im, 0, 0);
      for (const r of E || []) ox.clearRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
      if (F) {
        const c = mkCanvas(im.width, im.height);
        const x = c.getContext("2d");
        const patch = (under) => {
          for (const f of F) {
            if (!!f.under !== under) continue;
            const j = poses.findIndex((p) => files[p] === f.from);
            if (j >= 0) x.drawImage(raw[j], f.src[0], f.src[1], f.src[2], f.src[3], f.dst[0], f.dst[1], f.src[2], f.src[3]);
          }
        };
        patch(true);
        x.drawImage(own, 0, 0);
        patch(false);
        own.width = own.height = 0;
        imgs[i] = c;
      } else imgs[i] = own;
      R41_FIXED[path] = F ? "fix" : "erase";
    }
  };
  // ── 총기 리그(무기 없는 몸 + 분리 총기): MANIFEST r41.gun[배우] = { kind, weapon, scale, grip, muzzle, single, frames: { 자세: [x, y, 각도, 층, (x2, y2, 각도2)] | null } }
  //  x · y = 쥔 자리(원본 512 픽셀). MANIFEST 의 자세별 gx · gy 를 그대로 쓴 자세와, 손 위치를 다시 잰 자세가 있다(src). 층 1 = 몸 뒤(등에 멘 총).
  var R41_GUN_NAME = {
    st08_yangheonsu: ["강화 포수의 화승총", "산포수의 화승총", "천보총"], st09_eojaeyeon_h: ["광성보 화승총", "산포수의 화승총", "천보총"],
    st10_hongbeomdo: ["포수의 화승총", "모신나강 소총", "체코 군단의 소총"], st11_kimwonbong: ["의열단 권총", "모젤 쌍권총", "의열 쌍권총"]
  };
  var R41_GUN_GLOW = { 1: null, 2: "#fde68a", 3: "#fb923c" };
  var r41GunRig = (A) => {
    const R = r41Rig();
    const key = r41ActorKey(A);
    const G = R && R.gun && R.gun[key];
    if (!G) return null;
    return { gun41: true, actor: key, kind: G.kind, weapon: G.weapon, scale: G.scale || 1, grip: G.grip || [70, 60], muzzle: G.muzzle, single: G.single || {}, frames: G.frames, src: G.src || {}, names: R41_GUN_NAME[key] || [], sprites: {} };
  };
  var r41LoadGuns = async (H, files, dpr, fails) => {
    const W = H.weapon;
    H.weapons = {};
    for (const t of [1, 2, 3]) {
      const path = "assets/weapon/" + W.weapon + "_t" + t + ".webp";
      if (!files[path]) continue;
      try {
        const img = await loadImage(path);
        await nextFrame();
        let src = img;
        const rects = W.single[t];
        if (rects) { // 쌍권총 원화에서 한 자루만(손마다 한 자루씩 쥔다)
          src = mkCanvas(img.width, img.height);
          const x = src.getContext("2d");
          for (const r of rects) x.drawImage(img, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
        }
        const c = prescale(src, H.k * W.scale * dpr);
        if (src !== img) src.width = src.height = 0;
        H.weapons[t] = { img: c, w: img.width, h: img.height, path };
        warmRaster([c]);
      } catch (e) {
        fails.push("gun t" + t + " " + e.message);
      }
    }
    if (!H.weapons[1]) { H.weapon = null; H.weapons = null; }
  };
  // 자세 name 에서 총구(발사 원점)의 자리 — dx = 주인공에서 바라보는 쪽으로(게임 단위) · up = 발에서 위로 · ang = 총의 각도(rad · + = 총구 아래)
  var r41MuzzleOf = (A, name, tier, kickDeg) => {
    const W = A && A.weapon;
    if (!W || !W.gun41) return null;
    const fr = W.frames[name] !== undefined ? W.frames[name] : W.frames.idle;
    if (!fr) return null;
    const k = A.k, sc = W.scale;
    const pdx = A.poseDX && A.poseDX[name] || 0;
    const gnd = A.poseGround && A.poseGround[name] || A.groundY;
    const a = (fr[2] + (kickDeg || 0)) * Math.PI / 180;
    const M = W.muzzle[tier] || W.muzzle[1];
    const fy = Math.cos(a) < 0 ? -1 : 1;
    const mx = (M[0] - W.grip[0]) * sc, my = (M[1] - W.grip[1]) * sc * fy;
    const lx = fr[0] - A.anchorX + pdx + mx * Math.cos(a) - my * Math.sin(a);
    const ly = fr[1] - gnd + mx * Math.sin(a) + my * Math.cos(a);
    return { dx: lx * k, up: -ly * k, ang: a, pose: name };
  };
  var R41_GUNFX = { kickMs: 150, kickRifle: 8, kickHeavy: 10, kickPistol: 6 };
  var R41_ACT = { on: false }; // 지금 구역이 '다른 병종 원화 갈래'인가(이름표도 그 갈래의 것으로)
  var R41_GAT = { full: false, n: 0 }; // 개틀링 진지: 픽셀 고정 3장이 들어왔으면 화염 조각 없이 통째로 프레임을 바꾼다
  var R41_GUNDRAW = { n: 0, hidden: 0, behind: 0, dual: 0, last: null };
  // ── MANIFEST 를 읽은 직후 한 번: 보폭 동기 일정 · 총기 4인의 몸통 축 · 옛 원화 건너뛰기 · 임시 원화 표기
  var r41OnManifest = (man) => {
    const R = man && man.r41, files = man && man.files || {};
    if (!R) return;
    if (R.sync) for (const k of Object.keys(R.sync)) R41_SYNC[k] = Object.assign({}, R41_SYNC[k], R.sync[k]);
    if (R.spec) for (const k of Object.keys(R.spec)) if (ACTOR_SPEC[k]) { ACTOR_SPEC[k].anchorX = R.spec[k].anchorX; ACTOR_SPEC[k].topY = R.spec[k].topY; }
    // 1시대 곰: 새 원화(era1_bear)가 오면 옛 era1_bear_mob 은 읽지 않는다
    if (files["assets/mob/era1_bear_idle.webp"]) { MOB_SPEC.bear_mob = Object.assign({}, MOB_SPEC.bear_mob, { skip: true }); MOB_SPEC.bear = { era: 1, role: "BEAR", h: 80, toned: true }; }
    if (files["assets/mob/era1_wolf_idle.webp"]) MOB_SPEC.wolf = Object.assign({}, MOB_SPEC.wolf, { toned: true });
    R41_GAT.full = !!(files["assets/fx/st08_gatling_idle.webp"] || {}).r41 && !!(files["assets/mob/st08_gatling_fire1.webp"] || {}).r41;
    // 정식 원화가 들어온 인물 · 병종의 '임시 원화' 표기를 지운다
    const S = R39_STAGES;
    if (files["assets/boss/st11_boss_final1945_idle.webp"] && S[10]) Object.assign(S[10].over, { bossName: "조선총독부 최종 사령관", bossTitle: "1945년 경성 — 식민 통치의 마지막 사령관(게임 설정). 군도 참격 → 서치라이트 제압 사격 → 흑적 폭주" });
    if (files["assets/hero/st08_yangheonsu_idle.webp"] && S[12]) S[12].over.heroTitle = "천총 양헌수";
    if (files["assets/mob/st04_khitan_inf_idle.webp"] && S[4]) S[4].bossUnits = { TANG_SHIELD: "거란 보병", HORSE_ARCHER: "거란 기마병", GG_CAV: "거란 기마병", BJ_GUARD: "거란 보병", GG_PIKE: "거란 보병", WA_RAIDER: "거란 보병", BJ_ARCHER: "거란 궁수" };
  };
  var r41Tmp = (name, path, note) => r41Has(path) ? name : name + " (" + note + ")";

  // ── 배우 사양: 총기 4인(18자세 · 몸통 축과 머리 끝은 MANIFEST r41.spec 이 덮는다) · 근접 3인의 새 자세 6장(있을 때만) · 조연
  R41_GUN_POSES = ["idle", "run", "atk1", "atk2", "hit"];
  R41_GUN_EXTRA = ["run2", "run3", "run4", "run5", "run6", "run7", "run8"].concat(R41_NEW6);
  for (const nm41 of ["st08_yangheonsu", "st09_eojaeyeon_h", "st10_hongbeomdo", "st11_kimwonbong"]) Object.assign(ACTOR_SPEC[nm41], { poses: R41_GUN_POSES, extra: R41_GUN_EXTRA, view: 0.296, topY: 35, footW: 64, feet: 26, atk: { melee: ["atk1"], shoot: "atk1" } });
  for (const nm41 of ["st04_hero", "st05_hero", "st08_hero"]) ACTOR_SPEC[nm41].opt41 = R41_NEW6.slice();
  ACTOR_SPEC.st09_kimjwajin.opt41 = ["walk", "shoot"];
  // 명 원군: 묶음에는 idle · walk · atk 3장(fall 없음 — 쓰러질 때는 idle 을 눕힌다) · 행주산성의 돌 나르는 여성 의병
  Object.assign(ACTOR_SPEC.st07_ming_ally, { poses: ["idle", "walk", "atk"], anchorX: 262, view: 0.3, topY: 60 });
  Object.assign(ACTOR_SPEC, {
    st07_haengju_women: { role: "npc", kind: "npc", poses: ["idle", "walk", "atk"], ext: "webp", groundY: 470, anchorX: 250, view: 0.29, topY: 80, footW: 56 },
    // 1945 조선총독부 최종 사령관(6자세) — 기갑 대장군(로봇)을 대신한다. walk 는 윗몸이 77.7px 흔들려 alignWalk 로 idle 몸통에 맞춘다
    st11_boss_final1945: { role: "boss", kind: "mech", poses: ["idle", "slash", "gun", "burst", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 402, view: 0.4, topY: 45, footW: 150, gait: 10, feet: [46, -46], alignWalk: true, final41: true }
  });
  R40_PROP_FILES.st07_haengju_women = ["mob", "st07_haengju_women_"];
  R40_MOB_ART.st04_khitan_inf = { h: 142, toned: true };
  R40_MOB_ART.st04_khitan_cav = { h: 172, toned: true };
  Object.assign(R41_RESERVED, { st11_boss_final1945: 1, st07_haengju_women: 1, st04_bg_cheonmun: 1, st05_bg_geumsansa: 1, st08_bg_jeongmyo: 1, st09_bg_jeonju: 1 });
  Object.assign(R41_ALLY.ming, { P: { idle: "idle", walk: "walk", atk: "atk", hit: "idle", fall: "idle" } });
  R41_ALLY.women = { art: "st07_haengju_women", hp: 3, reach: 150, k: 0.04, cd: 64, spd: 2.5, P: { idle: "idle", walk: "walk", atk: "atk", hit: "idle", fall: "idle" }, fig: ["#111827", "#e5e7eb", null, "#f8fafc"], name: "행주산성의 백성", thrower: true };

  // ── 스테이지 원화 표(내부 id): 새 배경 8장 · 거란 병종 · 최종 사령관 · 조연
  //  4 발해: 1 · 2막 천문령(698) / 최종막 = 926 거란 침공(거란 병종은 그 막에서만 — R41_MOB_ACT)
  R40_STAGE_ART[4] = Object.assign({}, R40_STAGE_ART[4], { plates: ["st04_bg_cheonmun", "st04_bg_cheonmun", null, null, "balhae"], mobs: { "TANG_SHIELD@khitan": "st04_khitan_inf", "BJ_GUARD@khitan": "st04_khitan_inf", "GG_PIKE@khitan": "st04_khitan_inf", "WA_RAIDER@khitan": "st04_khitan_inf", "HORSE_ARCHER@khitan": "st04_khitan_cav", "GG_CAV@khitan": "st04_khitan_cav" } });
  //  5 고려 건국: 공산 → 고창 → 금산사(935 견훤의 탈출 · 귀부) → 일리천
  R40_STAGE_ART[5] = Object.assign({}, R40_STAGE_ART[5], { plates: ["gongsan", "gochang", "st05_bg_geumsansa", "ilicheon"] });
  //  7 임진왜란: 행주산성의 백성(3막)
  R40_STAGE_ART[7] = Object.assign({}, R40_STAGE_ART[7], { props: R40_STAGE_ART[7].props.concat(["st07_haengju_women"]) });
  //  11 호란: 1 · 2막 정묘호란(1627) → 3 · 최종막 남한산성(1636)
  R40_STAGE_ART[11] = Object.assign({}, R40_STAGE_ART[11], { plates: ["st08_bg_jeongmyo", "st08_bg_jeongmyo", "st07_bg_namhansanseong", "st07_bg_namhansanseong"] });
  //  8 동학: 황룡촌 → 전주성(1894. 5 전주 화약) → 우금치
  R40_STAGE_ART[8] = Object.assign({}, R40_STAGE_ART[8], { plates: ["hwangryongchon", "st09_bg_jeonju", "st09_bg_jeonju", "ugeumchi"] });
  //  10 광복: 1945 최종 사령관
  R40_STAGE_ART[10] = Object.assign({}, R40_STAGE_ART[10], { kinds: Object.assign({}, R40_STAGE_ART[10].kinds, { mech: "st11_boss_final1945" }) });
  Object.assign(R33_BG_WEATHER, { st04_bg_cheonmun: "WAR_EMBERS", st05_bg_geumsansa: "WAR_EMBERS", st08_bg_jeongmyo: "WINTER_SNOW", st09_bg_jeonju: "WAR_EMBERS" });
  var R41_MOB_ACT = { 4: { 3: "khitan" } }; // 스테이지 → 구역 → 병종 원화 갈래(그 구역에서만 다른 원화)
  var r41MobAct = (g, unit) => { const A = R41_MOB_ACT[R39_CUR_STAGE]; const k = A && A[Math.min(3, g.zoneIdx)]; return k ? unit + "@" + k : null; };

  // ── 이펙트 원화(스테이지 묶음과 함께 받는다): 콤보 4종 · 총기 2종 · 필살 대형 수묵 FX(스테이지마다 1종)
  Object.assign(R40_FX_VIEW, { r41_fx_combo3_arc: 0.62, r41_fx_combo4_spin: 0.74, r41_fx_combo4_cross: 0.6, r41_fx_combo5_crater: 0.86, r41_fx_gun_pierce: 0.6, r41_fx_gun_shotgun: 0.5,
    r41_ultfx_balhae_phoenix: 1, r41_ultfx_gunner_sonic: 1, r41_ultfx_gwonyul_hwacha: 1, r41_ultfx_gyeonhwon_tiger: 1, r41_ultfx_haemosu_sword: 1, r41_ultfx_jeonbongjun_crescent: 1, r41_ultfx_kimwonbong_barrage: 1, r41_ultfx_silla_dragon: 1 });
  var R41_ULTFX = { 2: "haemosu_sword", 3: "silla_dragon", 4: "balhae_phoenix", 5: "gyeonhwon_tiger", 7: "gwonyul_hwacha", 11: "gwonyul_hwacha", 12: "gunner_sonic", 8: "jeonbongjun_crescent", 9: "gunner_sonic", 10: "kimwonbong_barrage" };
  var R41_CUTIN = { 2: "haemosu", 3: "hwarang", 4: "daejoyeong", 5: "wanggeon", 7: "gwonyul", 11: "gwonyul", 8: "jeonbongjun", 9: "hongbeomdo", 10: "kimwonbong" };
  // 보스 경고 배너: 스테이지 → { mid0 · mid1 = 그 막의 중간보스 · boss = 최종 보스 · phase2 = 최종 보스 2페이즈 }
  var R41_BOSSIN = { 5: { mid0: "gyeonhwon", mid1: "gyeonhwon", boss: "singeom" }, 6: { phase2: "ajibaldo" }, 11: { boss: "yonggoldae" }, 8: { boss: "ugeumchi" }, 10: { boss: "final1945" } };
  var R41_BANNER = { ms: 1500, slide: 600, guard: 2600 }; // 0.6초 슬라이드로 들어와 머물다 나간다 · guard = 이 시간이 지나면 무조건 지운다(틱이 멈춰도)
  // 스테이지가 받을 이펙트: 근접 = 콤보 4종 · 총기 = 총기 2종(+ 그 스테이지의 필살 FX)
  var r41StageFx = (stage) => {
    const base = R41_GUN_STAGE[stage] ? ["r41_fx_gun_pierce", "r41_fx_gun_shotgun"] : ["r41_fx_combo3_arc", "r41_fx_combo4_spin", "r41_fx_combo4_cross", "r41_fx_combo5_crater"];
    return R41_ULTFX[stage] ? base.concat(["r41_ultfx_" + R41_ULTFX[stage]]) : base;
  };

  // ── 낱장 이미지 저장소(컷인 · 배너 · 프롭 · 유적 · 저격 전경): MANIFEST 에 있을 때만 요청하고, 다 받은 뒤에만 그린다(그 전에는 옛 그림)
  var R41_IMG = {};
  var r41Img = (path) => {
    let e = R41_IMG[path];
    if (!e) {
      if (!r41Has(path)) return null;
      e = R41_IMG[path] = { img: null, st: "loading" };
      loadImage(path).then((im) => { e.img = im; e.st = "ready"; }, () => { e.st = "failed"; });
    }
    return e.img;
  };
  var r41ImgState = () => { const o = {}; for (const k of Object.keys(R41_IMG)) o[k.split("/").pop()] = R41_IMG[k].st; return o; };
  var R41_PROP = {
    crate: ["prop_crate_wood", "prop_crate_jar", "prop_barrel_fire", "prop_crate_comb"], // atlas.crateSprites 의 순서(나무 상자 · 옹기 · 화약통 · 빗살무늬 토기)
    relic: { 1: "relic_obj_era1_boulder", 2: "relic_obj_era2_dolmen", 3: "relic_obj_era3_stele", 4: "relic_obj_era4_pagoda", 5: "relic_obj_era5_lantern", 6: "relic_obj_era6_brick" },
    kCrate: 0.3, kPick: 0.17, kRelic: 0.3
  };
  var r41PropPath = (name) => "assets/prop/" + name + ".webp";
  var r41CrateImg = (cr, era) => r41Img(r41PropPath(R41_PROP.crate[era === 1 && cr.type === 1 && cr.x >= SEOKJANGRI_NEO_X ? 3 : cr.type] || R41_PROP.crate[0]));
  var r41PickImg = (pk) => pk.type === "MEAT" ? r41Img(r41PropPath("pickup_meat")) : pk.type === "GEM" ? r41Img(r41PropPath("pickup_gem")) : null;
  var r41RelicObjImg = (ro) => r41Img(r41PropPath(ro.broken ? "relic_obj_broken" : R41_PROP.relic[ro.era] || R41_PROP.relic[1]));
  var R41_PROPDRAW = { crate: 0, pick: 0, relic: 0 };
  var R41_RO = { v: null }; // 이번 프레임에 보이는 유적 오브젝트(몸 뒤 층이 원화로 그린다)
  // 스테이지에 들어갈 때 그 스테이지가 쓸 낱장을 미리 받아 둔다
  var r41WarmStage = (stage) => {
    const L = ["prop_crate_wood", "prop_crate_jar", "prop_barrel_fire", "prop_crate_comb", "pickup_meat", "pickup_gem", "relic_obj_broken"].map(r41PropPath);
    const S = R39_STAGES[stage];
    if (S && R41_PROP.relic[S.era]) L.push(r41PropPath(R41_PROP.relic[S.era]));
    if (R41_CUTIN[stage]) L.push("assets/fx/r41_cutin_" + R41_CUTIN[stage] + ".webp");
    const B = R41_BOSSIN[stage];
    if (B) for (const k of Object.keys(B)) L.push("assets/fx/r41_bossin_" + B[k] + ".webp");
    if (stage === 6) L.push("assets/fx/r41_snipe_ysg_aim.webp", "assets/fx/r41_snipe_ysg_fire.webp");
    for (const p of L) r41Img(p);
    return L.length;
  };

  // ── HUD 초상화(192×192): 영웅 12 + 단비 2
  var R41_FACE = { 1: "st01", 2: "st02", 3: "st03", 4: "st04", 5: "st05", 6: "st06", 7: "st07", 11: "st07", 8: "st09", 9: "st10", 10: "st11" };
  var r41FaceKey = (hero2) => R39_CUR_STAGE === 12 ? hero2 ? "st08_eojaeyeon" : "st08_yangheonsu" : R41_FACE[R39_CUR_STAGE] || null;
  var r41FaceUrl = (key) => key && r41Has("assets/ui/portrait_" + key + ".webp") ? ASSET_BASE + "ui/portrait_" + key + ".webp" : null;
  var r41Hero2 = (g) => R39_CUR_STAGE === 12 && g.zoneIdx >= 2;
  // 단비: 보스전 · 긴급 경고(구역 붙잡기 · 수성전 · 봉인) · 체력 35% 아래 = 놀란 얼굴
  var r41DanbiAlert = (g) => !!(g.bossActive && g.boss && !g.boss.dying || g.stats.hp < g.stats.maxHp * 0.35 || g.r41x && g.r41x.siege && g.r41x.siege.phase === "run" || g.r41alert > g.tick);

  // ── 타이틀: 키아트를 전면에 깔고(로고는 위쪽 어두운 하늘 · 시작 버튼은 아래) 옅은 그라데이션만 얹는다 — 영웅들의 얼굴을 가리지 않는다
  var R41_TITLE_ART = "assets/bg/title_keyart_r41.webp";
  var r41TitleStyle = (wide) => r41Has(R41_TITLE_ART) ? { justifyContent: "flex-start", paddingTop: "3%", paddingBottom: wide ? "33vh" : "7%",
    backgroundImage: "linear-gradient(180deg, rgba(2,6,23,0.5) 0%, rgba(2,6,23,0.06) 32%, rgba(2,6,23,0) 62%, rgba(2,6,23,0.5) 100%), url(" + ASSET_BASE + "bg/title_keyart_r41.webp)", backgroundSize: "cover", backgroundPosition: "50% 35%" } : void 0;
  var r41TitleBtn = () => r41Has(R41_TITLE_ART) ? { marginTop: "auto" } : void 0;
  var R41_ICO = { lib: { width: 22, height: 22, display: "inline-block", verticalAlign: "-6px", marginRight: 4 }, chip: { width: 16, height: 16, display: "inline-block" } };
  // ── 성물 13종(영구 장착) · 유물 17종 · 스테이지 고유 무기 보상 12종의 그림(256×256 webp)
  var r41HolyUrl = (id) => r41Has("assets/relic/r41_holy_" + id + ".webp") ? ASSET_BASE + "relic/r41_holy_" + id + ".webp" : null;
  relicIconUrl = (id) => ASSET_BASE + "relic/" + id + (r41Has("assets/relic/" + id + ".webp") ? ".webp" : ".png"); // 옛 PNG 는 남겨 두고(보호 목록) 읽는 쪽만 webp 로
  Object.assign(RELIC_ARTS, {
    st04_w_t2_cheonmun: { name: "천문령 승전검", fxName: "천문령 질풍 일섬", note: "698년 천문령에서 당의 추격군을 물리친 대조영의 검(게임 설정)", core: "#fff1f2", mid: "#ef4444", outer: "#7f1d1d", aura: "#fca5a5", fx: "streak" },
    st04_w_t3_jujak: { name: "해동성국 주작검", fxName: "주작 화염 폭발", note: "해동성국이라 불린 발해의 기상을 담은 주작 문양의 검(게임 설정)", core: "#fff7ed", mid: "#f97316", outer: "#9a3412", aura: "#fdba74", fx: "burst" },
    st05_w_t2_chungui: { name: "개국 공신의 충의검", fxName: "충의 먹빛 파편", note: "927년 공산에서 왕건을 지키다 전사한 신숭겸 등 개국 공신의 충의를 기리는 검(게임 설정)", core: "#f8fafc", mid: "#94a3b8", outer: "#0f172a", aura: "#cbd5e1", fx: "shard" },
    st05_w_t3_taejo: { name: "태조 왕건의 통일검", fxName: "통일의 금빛 고리", note: "936년 후삼국을 통일한 고려 태조 왕건의 검(게임 설정)", core: "#fffbeb", mid: "#facc15", outer: "#a16207", aura: "#fde047", fx: "ripple" },
    st08_w_t2_sanposu: { name: "산포수의 화승총", fxName: "산포수 관통 탄도", note: "1866년 병인양요 — 양헌수는 호랑이 잡던 산포수 500여 명을 이끌고 정족산성에서 프랑스군을 물리쳤다", core: "#ffffff", mid: "#cbd5e1", outer: "#334155", aura: "#e2e8f0", fx: "streak" },
    st08_w_t3_cheonbo: { name: "천보총", fxName: "천보 화약 폭발", note: "조선 후기에 만든 사거리 긴 대형 조총 — 천 걸음을 간다 하여 천보총", core: "#fffbeb", mid: "#fb923c", outer: "#7c2d12", aura: "#fdba74", fx: "burst" },
    st09_w_t2_jangtaesword: { name: "황룡촌 장태 환도", fxName: "장태 대지 충격파", note: "1894년 황룡촌 — 동학 농민군은 닭장 모양의 장태를 굴려 관군의 총탄을 막아 냈다(검은 게임 설정)", core: "#f8fafc", mid: "#a8a29e", outer: "#292524", aura: "#d6d3d1", fx: "quake" },
    st09_w_t3_boguk: { name: "보국안민의 검", fxName: "보국안민 공명 고리", note: "보국안민 · 제폭구민 — 동학 농민군이 내건 깃발의 뜻(검은 게임 설정)", core: "#f0fdfa", mid: "#14b8a6", outer: "#9f1239", aura: "#5eead4", fx: "ripple" },
    st10_w_t2_mosin: { name: "모신나강 소총", fxName: "모신나강 예광 탄도", note: "러시아제 볼트 액션 소총 — 독립군이 연해주에서 사들인 무기", core: "#ffffff", mid: "#d6d3d1", outer: "#44403c", aura: "#e7e5e4", fx: "streak" },
    st10_w_t3_czech: { name: "체코 군단의 소총", fxName: "푸른 번개 파편", note: "1920년 독립군은 블라디보스토크의 체코 군단에게서 무기를 사들였다 — 청산리 대첩의 밑거름", core: "#ecfeff", mid: "#22d3ee", outer: "#155e75", aura: "#67e8f9", fx: "shard" },
    st11_w_t2_mauser: { name: "모젤 쌍권총", fxName: "모젤 연사 탄도", note: "의열단 · 한인 애국단 의사들이 쓴 자동 권총(마우저 C96)", core: "#ffffff", mid: "#a1a1aa", outer: "#18181b", aura: "#d4d4d8", fx: "streak" },
    st11_w_t3_uibomb_dual: { name: "의열단 폭탄과 쌍권총", fxName: "의열 폭탄 폭발", note: "김원봉의 의열단 — 폭탄과 권총으로 일제의 식민 통치 기관을 겨눴다", core: "#fff1f2", mid: "#f43f5e", outer: "#4c0519", aura: "#fda4af", fx: "burst" }
  });
  // 스테이지(내부 id) → [2단계 · 3단계] 고유 무기 보상. 화면 4 · 5 · 8(2부 양요) · 9 · 10 · 11번
  var R41_WEAPON_REWARD = { 4: ["st04_w_t2_cheonmun", "st04_w_t3_jujak"], 5: ["st05_w_t2_chungui", "st05_w_t3_taejo"], 12: ["st08_w_t2_sanposu", "st08_w_t3_cheonbo"], 8: ["st09_w_t2_jangtaesword", "st09_w_t3_boguk"], 9: ["st10_w_t2_mosin", "st10_w_t3_czech"], 10: ["st11_w_t2_mauser", "st11_w_t3_uibomb_dual"] };
  var r39MidQuizList0 = r39MidQuizList;
  r39MidQuizList = (era) => {
    const L = r39MidQuizList0(era);
    const W = R41_WEAPON_REWARD[R39_CUR_STAGE];
    if (!W || !L) return L;
    return L.map((q, i) => W[i] && RELIC_ARTS[W[i]] && r41Has("assets/relic/" + W[i] + ".webp") && q.upgradeReward ? Object.assign({}, q, { upgradeReward: Object.assign({}, q.upgradeReward, { relic: W[i], weaponLabel: RELIC_ARTS[W[i]].name }) }) : q);
  };
  var preloadRelicIcons0 = preloadRelicIcons;
  preloadRelicIcons = (era) => {
    preloadRelicIcons0(era);
    try { (R41_WEAPON_REWARD[R39_CUR_STAGE] || []).forEach((id) => { const im = new Image(); im.src = relicIconUrl(id); }); } catch (e) {}
  };

  // ── 전투 안무: 3 · 4 · 5타 강타 = atk_prep 3틱(50ms) 응축 → 타격 장(atk3 / atk4_heavy / atk5_fin) → 잔심 10 ~ 14틱. 공중 = air_atk · 필살 = ult_cast
  var R41_CHOREO = { prepT: 3, hold: 14, ult: 30 };
  var R41_POSELOG = { on: false, L: [] }; // 검증용: 그린 자세의 순서
  var r41Choreo = (A, p) => {
    const F = A.frames;
    if ((p.y > 8 || p.plunge) && F.air_atk) return { prep: "air_atk", chain: ["air_atk"], key: "atk1", shoot: false, r41: "air", prepT: 0, hold: 99 };
    if (p._atkSrc !== "combo") return null;
    const name = p.rush || p._r41fin5 ? p._fin ? "atk5_fin" : null : p._fin || p.comboStep === 4 ? "atk4_heavy" : p.comboStep === 3 ? "atk3" : null; // _r41fin5 = 5단 마무리의 잔심(p.rush 가 풀린 뒤에도 atk5_fin 유지)
    if (!name || !F[name]) return null;
    return { prep: F.atk_prep ? "atk_prep" : name, chain: [name], key: name === "atk3" ? "atk1" : "atk2", shoot: false, r41: name, prepT: R41_CHOREO.prepT, hold: R41_CHOREO.hold };
  };
  var r41AttackPose = (o, p, plan) => {
    const el = p.maxAttackTimer - p.attackTimer; // 공격을 시작한 뒤 지난 틱
    const T0 = plan.prepT || 0;
    o.arc = null;
    if (el < T0) { // 선딜: 몸을 웅크려 힘을 모은다
      const u = (el + 1) / T0;
      o.name = plan.prep; o.rot = -0.09 * u; o.dx = -6 * u; o.sx = 1 - 0.04 * u; o.sy = 1 + 0.035 * u; o.atkPhase = "prep";
    } else if (el < T0 + plan.hold) { // 타격 장: 처음 3틱은 앞으로 뻗고, 그대로 잔심
      const u = Math.min(1, (el - T0) / 3), k = 1 - u;
      o.name = plan.chain[0]; o.dx = 4 + 9 * k; o.rot = 0.05 * k; o.sx = 1 + 0.05 * k; o.sy = 1 - 0.035 * k; o.atkPhase = el - T0 < 4 ? "swing" : "follow";
    } else { o.name = "idle"; o.dx = 2; o.atkPhase = "follow"; }
    return o;
  };
