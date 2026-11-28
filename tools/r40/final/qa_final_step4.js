// R40 최종 아트팩 STEP 4 통합 QA — 풀포즈 실측 · 배경 · 컷신 · 레이아웃 · 증빙 저장(qa_final.js 다음에 fetch → eval).
//  순서: await T.start() → await T.qa.s4() … s10() → T.qa.fx(5|7|8) · fxRocket() → await T.qa.cine1()~cine4() · snipe() → T.qa.layout(tag) → await T.qa.save()
//  자세가 자연 행동으로 몇 초 안에 안 나오면 그 상태(공격 중 · 피격 중 · 이동 중)를 직접 걸어 그 자세를 그리게 한다 — 그런 것은 forced 에 적는다.
(() => {
  const T = window.__T, D = T.D, G = T.G, sleep = T.sleep;
  const EV = window.__EV || (window.__EV = { seen: {}, forced: [], plates: {}, stages: {}, layout: {}, cine: {}, notes: [] });
  T.EV = EV;
  T.mark = () => {
    const a = D().r40artSeen();
    for (const k of a.frames) EV.seen[k] = 1;
    for (const k in a.fx) EV.seen["fx:" + k] = a.fx[k];
    if (a.rocket) EV.seen["fx:r40_singijeon_rocket"] = (EV.seen["fx:r40_singijeon_rocket"] || 0) + a.rocket;
    for (const e of G().r33bgLog || []) EV.plates[e.bg] = 1;
    const st = G().r33bg;
    if (st && G().r40plateOn) EV.plates[st.cur] = 1;
  };
  const has = (art, pose) => T.seen(art).includes(pose);
  const clear = () => { const g = G(); g.enemies.length = 0; g.waves = []; g.spawnQ = []; };
  T.hero = async (art) => {
    const g = G(); clear(); T.clearSeen();
    g.keys.right = true; await T.wt(34); g.keys.right = false; await T.wt(4);
    D().spawnUnit(undefined, g.player.x + 90, g.player.z); await T.wt(10);
    for (let i = 0; i < 5; i++) { T.key("j", "KeyJ", 74); await T.wt(11); }   // 4연타(atk1 · atk2 교차)
    await T.wt(14); D().r40upper(); await T.wt(24);                             // 어퍼(atk2)
    if (!has(art, "atk2")) { const p = g.player; p.atkAnim = "atk2"; p._atkSrc = "upper"; p.maxAttackTimer = 16; p.attackTimer = 16; p.state = "ATTACK"; EV.forced.push(art + ":atk2"); await T.wt(12); }
    D().r40hurt(5); await T.wt(8);
    clear(); T.mark();
    return T.seen(art);
  };
  T.unit = async (id, art) => {
    const g = G(); clear();
    D().spawnUnit(id, g.player.x + 170, g.player.z); await T.wt(30);
    const en = g.enemies.find((e) => e.unit === id);
    if (!en) { EV.notes.push("unit not spawned " + id); return []; }
    for (let n = 0; n < 14 && !(has(art, "atk") && has(art, "walk")); n++) await T.wt(10);
    if (!has(art, "atk")) { en.windupTimer = 0; en.hitStun = 0; en.atkAnim = 14; EV.forced.push(art + ":atk"); await T.wt(3); }
    if (!has(art, "walk")) { EV.forced.push(art + ":walk"); for (let i = 0; i < 10 && !has(art, "walk"); i++) { en.moving = true; en._mvHold = 8; en.walkCycle = i * 2; await T.wt(2); } }
    T.mark();
    return T.seen(art);
  };
  T.mid = async (key, art, poses) => {
    const g = G(); clear();
    D().spawnMidKey(key); await T.wt(60);
    const en = g.enemies.find((e) => e.isMidBoss);
    if (!en) { EV.notes.push("mid not spawned " + key); return []; }
    for (let n = 0; n < 16 && !poses.every((p) => p === "hit" || has(art, p)); n++) await T.wt(10);
    for (const p of poses) {
      if (has(art, p)) continue;
      EV.forced.push(art + ":" + p);
      if (p === "hit") { en.hitStun = 24; await T.wt(4); }
      else if (p === "slash" || p === "cone") { en.hitStun = 0; en.windupTimer = 0; en.curPat = "cone"; en.atkAnim = 14; await T.wt(3); }
      else if (p === "volley") { en.hitStun = 0; en.curPat = "volley"; en.uBusy = 20; en.windupTimer = 8; await T.wt(4); }
      else if (/^walk/.test(p)) { for (let i = 0; i < 24 && !has(art, p); i++) { en.hitStun = 0; en.atkAnim = 0; en.windupTimer = 0; en.uBusy = 0; en.moving = true; en.gaitT = (en.gaitT || 0) + 5; await T.wt(1); } }
      else if (p === "idle") { for (let i = 0; i < 40 && !has(art, p); i++) { en.hitStun = 0; en.atkAnim = 0; en.windupTimer = 0; en.uBusy = 0; en.charge = null; en.moving = false; en.attackCooldown = 60; await T.wt(1); } }
    }
    T.mark();
    return T.seen(art);
  };
  T.boss = async (art, poses, p2) => {
    const g = G(); await T.arena(); D().r33final(); await T.wt(130);
    T.skipQuiz();
    let b = g.boss;
    if (!b) { EV.notes.push("boss not spawned " + art); return []; }
    if (p2) { b.hp = Math.round(b.maxHp * 0.45); await T.wt(80); b = g.boss; }
    for (let n = 0; n < 14 && !poses.every((p) => p === "hit" || has(art, p)); n++) await T.wt(10);
    for (const p of poses) {
      if (has(art, p)) continue;
      EV.forced.push(art + ":" + p);
      if (p === "hit") { b.hitStun = 24; await T.wt(4); b.hitStun = 0; }
      else if (p === "slash") { b.hitStun = 0; b.stunT = 0; b.windupTimer = 0; b.atkAnim = 20; await T.wt(3); }
      else if (/^walk/.test(p)) { for (let i = 0; i < 30 && !has(art, p); i++) { b.hitStun = 0; b.stunT = 0; b.atkAnim = 0; b.windupTimer = 0; b.moving = true; b.gaitT = (b.gaitT || 0) + 5; await T.wt(1); } }
    }
    T.mark();
    return { seen: T.seen(art), boss: D().r40boss().name, plate: D().r40art().plate };
  };
  const stageIn = async (st) => {
    const ok = await T.stage(st);
    T.clearSeen();
    EV.stages[st] = { ok, art: (({ hero, kinds, mobs, props, fx, plates, fails }) => ({ hero, kinds, mobs, props, fx, plates, fails }))(D().r40art()) };
    return ok;
  };
  const Q = T.qa = {};
  Q.s4 = async () => { const r = { in: await stageIn(4) }; r.hero = await T.hero("st04_hero"); r.boss = await T.boss("st04_boss_khitan", ["idle", "walk", "slash", "hit"]); return r; };
  Q.s5a = async () => { const r = { in: await stageIn(5) }; r.hero = await T.hero("st05_hero"); await T.zone(0); await T.wt(40); T.mark(); r.plate = D().r40art().plate; r.inf = await T.unit("KHITAN_INF", "st05_hubaekje_inf"); r.cav = await T.unit("JURCHEN_CAV", "st05_hubaekje_cav"); return r; };
  Q.s5b = async () => {
    const r = {}; const g = G(); g.zoneIdx = 0; g.zoneState = "LOCKED";
    r.gyeonhwon = await T.mid("MB_SOSON", "st05_boss_gyeonhwon", ["idle", "walk", "slash", "hit"]);
    D().r33kill("mid"); await T.wt(70);
    r.ssgOn = !!(g.r40x && g.r40x.ssg);
    const e = (g.r40ents || []).find((x) => x.role === "ssg");
    for (let n = 0; n < 20 && !["idle", "fight", "hit"].every((p) => has("st05_shinsunggyeom", p)); n++) await T.wt(12);
    if (e && !has("st05_shinsunggyeom", "hit")) { e.hurt = 12; EV.forced.push("st05_shinsunggyeom:hit"); await T.wt(4); }
    T.mark(); r.ssg = T.seen("st05_shinsunggyeom");
    return r;
  };
  Q.s5c = async () => { const r = {}; r.boss = await T.boss("st05_boss_singeom", ["idle", "walk", "slash", "hit"]); return r; };
  Q.s6 = async () => { const r = { in: await stageIn(6) }; r.boss = await T.boss("st06_boss_ajibaldo", ["idle", "walk", "slash", "hit"], true); return r; };
  Q.s7a = async () => {
    const r = { in: await stageIn(7) }; r.hero = await T.hero("hero");
    await T.zone(0); await T.wt(50); T.mark(); r.plate0 = D().r40art().plate;
    for (const e of G().r40ents || []) if (e.role === "vig") e.life = Math.min(e.life, 60);
    r.u = {};
    for (const [id, art] of [["RONIN", "st07_ronin"], ["YARI", "st07_yari"]]) r.u[id] = await T.unit(id, art);
    T.mark(); r.vig = T.seen("st07_uibyeong_a");
    return r;
  };
  Q.s7b = async () => {
    const r = { u: {} };
    for (const [id, art] of [["JP_GUNNER_DEMON", "era5_gunner_demon"], ["SAMURAI_DEMON", "era5_samurai_demon"]]) r.u[id] = await T.unit(id, art);
    await T.zone(1); await T.wt(30);
    const up = G().r40up; if (up) up.t = 9999;
    await T.wt(120);
    if (up && up.allies[2]) up.allies[2].down = G().tick;
    await T.wt(20); T.mark();
    r.plate1 = D().r40art().plate; r.gwak = T.seen("st07_gwakjaeu"); r.uib = T.seen("st07_uibyeong_a");
    return r;
  };
  Q.s7c = async () => { const r = {}; G().zoneIdx = 1; G().zoneState = "LOCKED"; r.ukita = await T.mid("MB_WAJANG", "st07_boss_ukita", ["idle", "walk1", "walk2", "cone", "volley", "hit"]); r.gwak = T.seen("st07_gwakjaeu"); r.uib = T.seen("st07_uibyeong_a"); return r; };
  Q.s7d = async () => { const r = { u: {} }; await T.zone(2); await T.wt(40); T.mark(); r.plate2 = D().r40art().plate; for (const [id, art] of [["QING_ARCHER", "st07_qing_archer"], ["QING_AXE", "st07_qing_axe"], ["QING_SABER", "st07_qing_saber"]]) r.u[id] = await T.unit(id, art); return r; };
  Q.s7e = async () => { const r = {}; r.boss = await T.boss("st07_boss_yonggoldae_foot", ["idle", "walk", "slash", "hit"], true); return r; };
  Q.s8a = async () => {
    const r = { in: await stageIn(8) }; r.hero = await T.hero("st08_hero"); T.mark();
    r.rally = T.seen("st08_nongmin_a").concat(T.seen("st08_flag"));
    await T.zone(0); await T.wt(40); T.mark(); r.plate0 = D().r40art().plate;
    r.u = {};
    for (const [id, art] of [["GWANGUN_GUNNER", "st08_gwangun_gunner"], ["JP_INFANTRY", "st08_jp_infantry"]]) r.u[id] = await T.unit(id, art);
    return r;
  };
  Q.s8b = async () => {
    const r = {}; const g = G();
    await T.zone(1); await T.wt(30); clear();
    const jt = g.r40jt;
    for (let k = 0; k < 4 && T.seen("st08_jangtae").length < 4; k++) { g.player.x = jt.x - 58; g.player.z = jt.z; g.player.facing = 1; await T.wt(3); D().r40dash(); await T.wt(46); }
    T.mark(); r.jangtae = T.seen("st08_jangtae");
    r.gg = await T.mid("MB_WAJANG", "st08_boss_gyeonggun", ["idle", "walk1", "walk2", "cone", "volley", "hit"]);
    return r;
  };
  Q.s8c = async () => {
    const r = {}; const g = G();
    await T.zone(3); await T.wt(200); T.mark();
    r.plate = D().r40art().plate; r.waves = g.waves.slice();
    for (let n = 0; n < 16 && !(has("st08_gatling", "fire1") && has("st08_gatling", "fire2") && has("st08_nongmin_a", "fall") && has("st08_nongmin_b", "fall")); n++) await T.wt(12);
    for (let n = 0; n < 30 && !(has("st08_nongmin_a", "fall") && has("st08_nongmin_b", "fall")); n++) await T.wt(12);
    for (const art of ["st08_nongmin_a", "st08_nongmin_b"]) if (!has(art, "fall")) { const e = (g.r40ents || []).find((x) => x.role === "nong" && x.art === art); if (e) { e.role = "down"; e.pose = "fall"; e.t = 0; e.keep = 300; EV.forced.push(art + ":fall"); await T.wt(4); } }
    T.mark(); r.gat = T.seen("st08_gatling"); r.na = T.seen("st08_nongmin_a"); r.nb = T.seen("st08_nongmin_b");
    return r;
  };
  Q.s8d = async () => { const r = {}; G().r40preBoss = false; r.boss = await T.boss("st08_boss_ugeumchi", ["idle", "walk", "slash", "hit"]); return r; };
  Q.s9a = async () => {
    const r = { in: await stageIn(9) }; r.hero = await T.hero("st09_hero");
    await T.zone(1); await T.wt(150); T.mark();
    r.suj = T.seen("st09_sujagi"); r.eoj = T.seen("st09_eojaeyeon");
    const g = G();
    for (let n = 0; n < 14 && g.zoneIdx < 2; n++) { g.waves = []; g.spawnQ = []; D().r33kill("mid"); g.enemies = g.enemies.filter((e) => e.isMidBoss || e.state === "DYING"); await T.wt(30); T.skipQuiz(); }
    await T.wt(20); T.mark();
    r.zone = g.zoneIdx + "/" + g.zoneState; r.suj = T.seen("st09_sujagi"); r.eoj = T.seen("st09_eojaeyeon");
    r.after = D().r40ents().map((e) => e.role + "/" + e.pose);
    return r;
  };
  Q.s9b = async () => {
    const r = {};
    await T.zone(2); await T.wt(60); T.mark(); r.plate2 = D().r40art().plate; r.rim = D().r40art().rim;
    await T.zone(3); await T.wt(120); T.mark(); r.plate3 = D().r40art().plate;
    for (let n = 0; n < 20 && !["idle", "atk1", "point"].every((p) => has("st09_kimjwajin", p)); n++) await T.wt(12);
    T.mark(); r.kjj = T.seen("st09_kimjwajin");
    return r;
  };
  Q.s9c = async () => { const r = {}; G().r40preBoss = false; r.boss = await T.boss("st09_boss_gando", ["idle", "walk", "slash", "hit"]); return r; };
  Q.s10 = async () => {
    const r = { in: await stageIn(10) };
    G().zoneIdx = 1; G().zoneState = "LOCKED";
    r.kenpei = await T.mid("MB_FRENCH", "st10_mid_kenpei", ["idle", "walk1", "walk2", "slash", "hit"]);
    G().zoneIdx = 2;
    r.kw = await T.mid("MB_US", "st10_mid_kwantung", ["idle", "walk1", "walk2", "slash", "hit"]);
    return r;
  };
  // 이펙트 8종: 타격 섬광(강타) · 총구 불꽃(총탄) · 폭발(폭탄) · 신기전(성물 불화살) · 탄착(우금치) · 검기 3종(ST.5 · 7 · 8)
  Q.fx = async (st) => {
    const r = {}; await stageIn(st); const g = G(); clear();
    D().spawnUnit(undefined, g.player.x + 80, g.player.z); await T.wt(16);
    for (let i = 0; i < 4; i++) { T.key("j", "KeyJ", 74); await T.wt(12); }
    await T.wt(10); T.mark();
    r.slash = D().r40artSeen().frames.filter((k) => /^r40_slash/.test(k)); r.fx = D().r40artSeen().fx;
    return r;
  };
  Q.fxRocket = async () => {
    const r = {}; const g = G(); clear();
    r.give = D().r40give(["hwacha"]);
    D().spawnUnit(undefined, g.player.x + 170, g.player.z); D().spawnUnit(undefined, g.player.x + 230, g.player.z + 20); await T.wt(24);
    D().r40finisher(); await T.wt(14); T.mark();
    r.rocket = D().r40artSeen().rocket;
    D().r40give([]);
    if (D().r31bomb) { D().r31bomb(); await T.wt(70); T.mark(); }
    r.fx = D().r40artSeen().fx;
    return r;
  };
  // 컷신: 12편 27샷 + 저격 화면(배경 · 아지발도 idle · unmasked)
  T.cine = async (key) => {
    const out = [];
    D().r40cine(key);
    await T.waitFor(() => D().r40cineState().state === "CINEMA", 3000);
    let n = 0;
    while (D().r40cineState().state === "CINEMA" && n++ < 8) {
      await T.waitFor(() => { const a = D().r40cineArtInfo(); return a && a.artFrames > 0 && a.key === key; }, 4000);
      await sleep(260);
      const a = D().r40cineArtInfo();
      out.push(a ? a.i + ":" + (a.art ? a.art.split("/").pop().replace(".webp", "") : "-") : "null");
      D().r40cineNext();
      await sleep(420);
    }
    EV.cine[key] = out;
    return out;
  };
  Q.cine1 = async () => { D().r40noCine(false); D().r31autoQuiz(false); const r = {}; for (const k of ["balhae", "gungye", "goryeo", "manbugyo"]) r[k] = await T.cine(k); return r; };
  Q.cine2 = async () => { const r = {}; for (const k of ["ajibaldo", "snipe_hit", "snipe_dodge", "wihwado"]) r[k] = await T.cine(k); return r; };
  Q.cine3 = async () => { const r = {}; for (const k of ["samjeondo", "gatling"]) r[k] = await T.cine(k); return r; };
  Q.cine4 = async () => { const r = {}; for (const k of ["sujagi", "gando"]) r[k] = await T.cine(k); return r; };
  Q.snipe = async () => {
    const r = {};
    D().r39stage(6); await sleep(700);
    D().r40cine("ending");
    await T.waitFor(() => D().r40cineState().state === "CINEMA", 3000);
    for (let n = 0; n < 2; n++) { await sleep(700); D().r40cineNext(); await sleep(450); }
    await T.waitFor(() => D().r40cineState().state === "SNIPE", 4000);
    await T.waitFor(() => D().r40cineState().snipe && D().r40cineState().snipe.phase === "run", 4000);
    await sleep(600);
    r.runArt = D().r40cineArtInfo().snipeArt;
    r.press = D().r40snipePress(10.02);
    await sleep(1100);
    const a = D().r40cineArtInfo();
    r.unmasked = a.unmasked;
    EV.cine.snipe = { art: a.snipeArt, unmasked: a.unmasked, res: r.press };
    if (a.unmasked > 0) EV.seen["st06_boss_ajibaldo:unmasked"] = a.unmasked;
    await sleep(900);
    D().r40cineSkip(); D().r40noCine(true); D().r31autoQuiz(true);
    return r;
  };
  Q.layout = (tag) => {
    const rect = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), inView: b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1 }; };
    const out = { vp: [innerWidth, innerHeight], overflowX: document.documentElement.scrollWidth > innerWidth, overflowY: document.documentElement.scrollHeight > innerHeight + 1 };
    for (const id of ["top-header", "game-frame", "hud-party", "pad-dir", "pad-action", "pad-items", "timeline-bar", "relic-chips", "mode-tag", "mode-select", "library-btn", "seal-trial", "seal-sec", "cinema", "cinema-canvas", "cinema-cap", "cinema-skip", "library", "lib-tabs"]) { const v = rect('[data-testid="' + id + '"]'); if (v) out[id] = v; }
    out.bad = Object.keys(out).filter((k) => out[k] && out[k].inView === false);
    EV.layout[tag] = out;
    return out;
  };
  // 기대 목록(게임이 꼽은 220장) ↔ 실제로 그린 자세 · 배경 · 이펙트 · 컷신
  Q.report = () => {
    const files = D().r40artFiles();
    const names = [].concat(...Object.values(EV.stages).map((s) => [s.art.hero].concat((s.art.kinds || []).map((k) => k.split("=")[1]), (s.art.mobs || []).map((k) => k.split("=")[1]), s.art.props || []))).filter(Boolean);
    const actors = [...new Set(names)].sort((a, b) => b.length - a.length);
    const cache = {};
    for (const e of D().r40cineCache()) cache[e.k] = e;
    const miss = [], okk = [];
    for (const f of files) {
      const parts = f.split("/"); const dir = parts[1]; const base = parts[2].replace(".webp", "");
      let key = null, ok = false;
      if (dir === "bg") { key = "plate:" + base.split("_bg_")[1]; ok = !!EV.plates[base.split("_bg_")[1]]; }
      else if (dir === "cine") { key = "cine:" + base; ok = !!(cache[f] && cache[f].ok && cache[f].complete && cache[f].w > 0); }
      else if (dir === "fx" && base.startsWith("r40_")) { key = "fx:" + base; ok = !!EV.seen[key] || Object.keys(EV.seen).some((k) => k.startsWith(base + ":t")); }
      else if (base.startsWith("era5_hero_run")) { key = "hero:" + base.replace("era5_hero_", ""); ok = !!EV.seen[key]; }
      else { const a = actors.find((n) => base.startsWith(n + "_")); key = a ? a + ":" + base.slice(a.length + 1) : "?:" + base; ok = !!EV.seen[key]; }
      (ok ? okk : miss).push(key);
    }
    const res = performance.getEntriesByType("resource").filter((e) => /\/assets\//.test(e.name)).map((e) => ({ path: decodeURIComponent(e.name.replace(/^.*\/shinsi-R40\//, "")).split("?")[0], status: e.responseStatus }));
    const images = {};
    for (const k in cache) images[k] = { complete: cache[k].complete, w: cache[k].w, h: cache[k].h, ok: cache[k].ok };
    return { files: files.length, rendered: okk.length, missing: miss, forced: EV.forced.slice(), plates: Object.keys(EV.plates), cine: EV.cine, layout: EV.layout, stages: EV.stages, notes: EV.notes, resources: res, images, errors: (window.__errs || []).slice(), bad: T.bad(), when: new Date().toISOString() };
  };
  Q.save = async () => {
    const R = Q.report();
    const res = await fetch("http://127.0.0.1:8049/save?name=qa_evidence.json", { method: "POST", body: JSON.stringify(R) });
    return { save: res.status, files: R.files, rendered: R.rendered, missing: R.missing, forced: R.forced, plates: R.plates.length, errors: R.errors, bad: R.bad, resources: R.resources.length };
  };
  "QA_FINAL step4 ready";
})();
// 220 files: explicit fetch (no cache) + decode -> HTTP status and natural size for every file (the resource-timing buffer holds only 250 entries)
(() => {
  const T = window.__T, D = T.D;
  T.qa.fetchAll = async (from, to) => {
    const files = D().r40artFiles().slice(from || 0, to || 9999);
    const EV = T.EV; EV.fetch = EV.fetch || {};
    // 6 at a time (the browser's per-host limit). A burst of 110 parallel connections overflowed the test server's listen
    // backlog (python http.server: 5) - "Failed to fetch", the request never reached the server log. A network-level
    // failure is retried once and the number of tries is recorded; an HTTP status other than 200 is recorded as is (no retry).
    let qi = 0;
    const one = async (f) => {
      let last = null;
      for (let tries = 1; tries <= 2; tries++) {
        let res = null;
        try { res = await fetch("/shinsi-R40/" + f, { cache: "no-store" }); } catch (e) { last = e; await new Promise((r) => setTimeout(r, 400)); continue; }
        if (res.status !== 200) { EV.fetch[f] = { status: res.status, w: 0, h: 0, tries }; return; }
        try {
          const blob = await res.blob();
          const bmp = await createImageBitmap(blob);
          EV.fetch[f] = { status: 200, w: bmp.width, h: bmp.height, bytes: blob.size, tries };
          bmp.close && bmp.close();
        } catch (e) { EV.fetch[f] = { status: 200, w: 0, h: 0, err: String(e.message || e), tries }; }
        return;
      }
      EV.fetch[f] = { status: 0, w: 0, h: 0, err: String(last && last.message || last), tries: 2 };
    };
    const worker = async () => { while (qi < files.length) await one(files[qi++]); };
    await Promise.all([0, 1, 2, 3, 4, 5].map(worker));
    const all = Object.values(EV.fetch);
    return { n: all.length, ok: all.filter((x) => x.status === 200 && x.w > 0).length, retried: Object.keys(EV.fetch).filter((k) => EV.fetch[k].tries > 1), bad: Object.keys(EV.fetch).filter((k) => EV.fetch[k].status !== 200 || !(EV.fetch[k].w > 0)) };
  };
  const rep0 = T.qa.report;
  T.qa.report = () => { const R = rep0(); R.fetch = T.EV.fetch || {}; return R; };
})();
// keep cutscene image evidence across reloads (the game's art cache is per page load): merge into EV.images
(() => {
  const T = window.__T, D = T.D;
  const rep1 = T.qa.report;
  T.qa.keepImages = () => { const EV = T.EV; EV.images = EV.images || {}; for (const e of D().r40cineCache()) if (e.ok && e.complete && e.w > 0) EV.images[e.k] = { complete: e.complete, w: e.w, h: e.h, ok: e.ok }; return Object.keys(EV.images).length; };
  T.qa.report = () => {
    T.qa.keepImages();
    const R = rep1();
    const EV = T.EV;
    R.images = Object.assign({}, EV.images);
    const still = [];
    for (const k of R.missing) { const m = /^cine:(.+)$/.exec(k); if (m && EV.images["assets/cine/" + m[1] + ".webp"]) continue; still.push(k); }
    R.rendered = R.files - still.length;
    R.missing = still;
    return R;
  };
})();

// run a list of T.qa steps one after another; results land in window.__qaRes (poll from the next calls)
(() => {
  const T = window.__T;
  T.qa.chain = (keys) => { window.__qaRes = window.__qaRes || {}; window.__qaDone = false; (async () => { if (!window.__safeIv) { const ok = await T.start(false); if (!ok) T.EV.notes.push("start failed"); } for (const k of keys) { const t = performance.now(); try { const a = k.split(":"); window.__qaRes[k] = await T.qa[a[0]](a[1] ? +a[1] : undefined); } catch (e) { window.__qaRes[k] = { EXC: String(e && e.stack || e).slice(0, 300) }; T.EV.notes.push("EXC " + k + " " + (e && e.message)); } window.__qaRes[k + ".sec"] = Math.round((performance.now() - t) / 1000); sessionStorage.setItem("__EV", JSON.stringify(window.__EV)); } window.__qaDone = true; })(); return keys.length; };
})();

// console errors and failed resources belong to one page load: each page stores its own record before the next reload,
// and the report merges them (a reload for the mobile viewports must not wipe the record of the full-pose page)
(() => {
  const T = window.__T;
  try { performance.setResourceTimingBufferSize(6000); } catch (e) {}
  T.qa.pageDone = (tag) => {
    const EV = T.EV; EV.pages = EV.pages || {};
    EV.pages[tag] = { vp: [innerWidth, innerHeight], errors: (window.__errs || []).slice(), bad: T.bad(), resources: performance.getEntriesByType("resource").length, at: new Date().toISOString() };
    try { sessionStorage.setItem("__EV", JSON.stringify(window.__EV)); } catch (e) {}
    return EV.pages[tag];
  };
  const rep2 = T.qa.report;
  T.qa.report = () => {
    const R = rep2(); const P = T.EV.pages || {};
    R.pages = P;
    const errs = new Set(R.errors || []), bad = new Set(R.bad || []);
    for (const k of Object.keys(P)) { for (const e of P[k].errors || []) errs.add(k + ": " + e); for (const b of P[k].bad || []) bad.add(b); }
    R.errors = [...errs]; R.bad = [...bad];
    return R;
  };
})();
