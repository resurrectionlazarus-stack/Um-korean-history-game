// 자동 생성: tools/r41/qa/make_qa40_r41.py — tools/r40/qa40_console.js 를 R41 스테이지 배치에 맞춘 판(치환 14곳 · 까닭은 생성 스크립트에)
// R40 통합 QA — 브라우저 콘솔용(테스트 부팅 페이지 /tools/r40/shimboot.html#/shinsi-R40/index.html 에서 붙여 넣는다).
// window.__QA40.a() ~ .e() 를 차례로 await 한다(built-in 브라우저의 javascript_tool 은 호출당 45초 제한이라 다섯 토막).
//   a 세이브 · 서고 / b 성물 12종 · 갈림길 / c 컷신 9편 · 10.00초 저격 · 스테이지 전환 / d 전술 기믹 5종 / e 보스러시 3연승
// 각 토막은 { 항목: true | false | 값 } 과 fails[] 를 돌려준다. 레이아웃은 __QA40.layout() 을 뷰포트를 바꿔 가며 부른다.
(() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const q = (s) => document.querySelector(s), qa = (s) => [...document.querySelectorAll(s)];
  const G = () => window.__RELIC, D = () => window.__RELIC_DEV;
  const waitFor = async (fn, ms = 10000) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { try { if (fn()) return true; } catch (e) {} await sleep(40); } return false; };
  const key = (k, code, kc) => { for (const t of ["keydown", "keyup"]) document.dispatchEvent(new KeyboardEvent(t, { key: k, code, keyCode: kc, which: kc, bubbles: true })); };
  const wt = async (n) => { const g = G(); const t0 = g.tick; await waitFor(() => g.tick - t0 >= n, 8000); };
  const ready = async () => { const g = G(); await waitFor(() => D().assets.status(g.era) === "ready", 15000); await sleep(220); };
  const safe = (on) => { clearInterval(window.__safeIv); if (on) window.__safeIv = setInterval(() => { const g = G(); if (g && g.player && g.stats) { g.player.invincibleTimer = Math.max(g.player.invincibleTimer, 600); if (g.stats.hp < g.stats.maxHp * 0.5) g.stats.hp = g.stats.maxHp; } }, 100); };
  const skipQuiz = async () => { const b = qa("button").find((x) => /스킵/.test(x.innerText)); if (b) { b.click(); await sleep(350); return true; } return false; };
  const done = (r) => { r.fails = Object.keys(r).filter((k) => r[k] === false); return r; };
  const start = async () => { if (G() && G().player && D().r40fx().state === "PLAYING") return true; await waitFor(() => D() && D().r40give && q('[data-testid="library-btn"]'), 15000); await waitFor(() => D().assets.status(1) === "ready", 20000); key("Enter", "Enter", 13); const ok = await waitFor(() => { if (D().r40cineState && D().r40cineState().state === "CINEMA") D().r40cineSkip(); return G() && G().player && G().stats && G().tick > 30; }, 10000); safe(true); return ok; };
  const shots = async () => { const Dv = D(); const seen = []; let n = 0; while (Dv.r40cineState().state === "CINEMA" && n++ < 14) { seen.push(Dv.r40cineState().key + ":" + Dv.r40cineState().i); Dv.r40cineNext(); await sleep(110); } return seen; };
  const pix = () => { const cv = q('[data-testid="cinema-canvas"]'); if (!cv) return 0; const c = cv.getContext("2d"); const set = new Set(); for (let y = 0.1; y < 1; y += 0.1) for (let x = 0.05; x < 1; x += 0.05) { const d = c.getImageData(Math.floor(cv.width * x), Math.floor(cv.height * y), 1, 1).data; set.add((d[0] >> 4) + "," + (d[1] >> 4) + "," + (d[2] >> 4)); } return set.size; };
  const clearZone = async (zi, ms = 12000) => { const Dv = D(), g = G(), m = Dv.r38(); if (g.zoneState !== "LOCKED" || g.zoneIdx !== zi) { g.zoneIdx = zi; g.zoneState = "ROAM"; g.player.x = m.zoneTrig[zi] + 30; await wt(6); } const t0 = performance.now(); while (performance.now() - t0 < ms && g.zoneIdx <= zi && !g.bossActive) { if (Dv.r40fx().state !== "PLAYING") { if (!(await skipQuiz())) break; continue; } g.enemies.forEach((e) => { if (e.state !== "DYING" && e.state !== "SPAWN") e.hp = 0; }); await sleep(200); } return g.zoneIdx; };

  const QA = {};
  // ── a. 세이브 · 서고(타이틀에서)
  QA.a = async () => {
    const r = {};
    await waitFor(() => D() && D().r40give && q('[data-testid="library-btn"]'), 15000);
    const Dv = D();
    r.syntax = (await window.__R39SYN(location.hash.slice(1) || "/shinsi-R40/index.html")).ok;
    Dv.r40reset(); await sleep(150);
    r.titleButtons = !!q('[data-testid="library-btn"]') && !!q('[data-testid="mode-select"]') && !q('[data-testid="resume-btn"]');
    Dv.r40lib("campaign"); await sleep(250);
    r.tabs4 = qa('[data-testid="lib-tabs"] button').length === 4;
    r.cards11 = qa("[data-stage]").length === 11 && qa('[data-unlocked="1"]').length === 1;
    r.libBgOpaque = getComputedStyle(q('[data-testid="library"]')).backgroundColor !== "rgba(0, 0, 0, 0)";
    r.rowScrolls = getComputedStyle(q('[data-testid="campaign-row"]')).overflowX === "auto";
    Dv.r40lib("deck"); await sleep(200); r.deck13 = qa("[data-relic]").length === 13;
    Dv.r40lib("cracks"); await sleep(200); q('[data-testid="confuse-toggle"]').click(); await sleep(150); r.confuse16 = /16세트 전체/.test(document.body.innerText);
    Dv.r40lib("rush"); await sleep(200); r.rushTab = !!q('[data-testid="rush-start"]');
    q('[data-testid="save-export"]').click(); await sleep(250);
    const ex = JSON.parse(q('[data-testid="save-io"]').value); r.exportOk = ex.shinsi === "R40" && !!ex.save.stages[10];
    ex.save.stages[1].clears = 1; ex.save.stages[1].grade = "S"; ex.save.stages[2].unlocked = true; ex.save.unlockedRelics = ["axe", "pottery"]; ex.save.cracks.sealedCount = 8;
    const im = Dv.r40import(JSON.stringify(ex)); r.importOk = im.ok && im.cleared === 1 && Dv.r40().slots === 3;
    r.importBadRejected = Dv.r40import("{nope").ok === false;
    Dv.r40wrong("qa"); Dv.r40wrongTime(2); Dv.r40lib("cracks"); await sleep(200);
    q('[data-testid="crack-start"]').click(); await sleep(250);
    const rec = Dv.r40().save.cracks.wrongQuiz[0]; qa("[data-crack-opt]")[rec.a].click(); await sleep(1150);
    for (const nm of ["단군", "진개", "위만", "왕검성"]) { const b = qa("[data-crack-card]").find((x) => x.innerText.includes(nm)); if (b) { b.click(); await sleep(140); } }
    await sleep(1150);
    const C = Dv.r40().save.cracks; r.crackSealed2 = C.wrongQuiz.length === 0 && C.wrongTimelineStages.length === 0 && C.sealedCount === 10;
    Dv.r40lib(null); Dv.r40reset(); await sleep(150);
    return done(r);
  };
  // ── b. 성물 12종 · 갈림길
  QA.b = async () => {
    const r = {}; r.started = await start(); const Dv = D(), g = G(), p = g.player;
    Dv.r40noCine(true); Dv.r39stage(5); await ready(); Dv.setLevel(6);
    const clr = () => { g.enemies.length = 0; g.mobShots = []; g.projectiles.length = 0; };
    Dv.r40give(["axe", "pottery", "bell"]); await sleep(150); r.chips3 = qa("[data-relic-chip]").length === 3;
    g.stats.hp = 1000; Dv.r40kill(15); r.pottery = g.stats.hp === 1000 + Math.round(g.stats.maxHp * 0.08);
    Dv.spawnUnit("KHITAN_INF", p.x + 120, p.z); await wt(28); const h0 = g.enemies[0].hp; Dv.r39parry(); await wt(3); r.bell = Dv.r40fx().fx.bell === 1 && g.enemies[0].hp < h0;
    if (!g.enemies.some((e) => e.state !== "DYING")) { Dv.spawnUnit("KHITAN_INF", p.x + 120, p.z); await wt(28); } g.enemies.forEach((e) => { e.hp = e.maxHp; e.breakT = 0; e.hitStun = 200; e.x = p.x + p.facing * 70; e.z = p.z; e.facing = -p.facing; }); p.cdUpper = 0; Dv.r40upper(); await wt(12); r.axe = (Dv.r40fx().fx.axe || 0) >= 1;
    clr(); await wt(50); Dv.r40give(["bipa", "chilji", "hwarang"]);
    g.stats.combo = 20; r.chilji = Dv.r40fx().atkK === 1.15 && Dv.r40fx().critAdd === 0.12; g.stats.combo = 0;
    const pj = g.projectiles.length; Dv.r40airwave(); r.bipa = g.projectiles.length === pj + 1;
    p.cdDash = 0; p.attackTimer = 0; p.state = "IDLE"; p.pendingHit = null; await wt(2); Dv.r40dash(); const cd = p.cdDash; await wt(30); r.hwarang = cd === 112 && Dv.r40fx().fx.hwarang === 1;
    clr(); await wt(40); Dv.r40give(["balhae", "tripitaka", "hwatong"]); safe(false);
    g.stats.hp = g.stats.maxHp; g.r40shieldKey = null; const a1 = Dv.r40hurt(100, false), a2 = Dv.r40hurt(100, false); g.stats.hp = g.stats.maxHp; const a3 = Dv.r40hurt(100, true);
    r.tripitaka = a1.res === "shield" && a1.lost === 0 && a2.lost === 260 && a3.lost === 156;
    g.stats.hp = g.stats.maxHp; Dv.r40shot(100, true, 14, true); await wt(4); const rp = g.projectiles.find((x) => x.r40ref); r.balhae = !!rp && rp.dmgRatio === 3.2;
    await wt(50); p.cdDash = 0; p.attackTimer = 0; p.state = "IDLE"; p.pendingHit = null; await wt(2); Dv.r40dash(); await wt(4); const mines = Dv.r40fx().mines; await wt(70); r.hwatong = mines === 2 && Dv.r40fx().fx.mineBoom === 2;
    clr(); await wt(40); Dv.r40give(["hwacha", "jangtae", "taegukgi"]);
    g.stats.hp = g.stats.maxHp; let hp = g.stats.hp; Dv.r40shot(100, true, 14, false); await wt(3); const front = hp - g.stats.hp; await wt(40); g.stats.hp = g.stats.maxHp; hp = g.stats.hp; Dv.r40shot(100, false, 14, false); await wt(3); r.jangtae = front === 52 && hp - g.stats.hp === 260;
    g.stats.hp = Math.round(g.stats.maxHp * 0.3); r.taegukgi = Dv.r40fx().atkK === 1.35 && Dv.r40fx().ultK === 1.5; g.stats.hp = g.stats.maxHp;
    await wt(40); p.cdUpper = 0; Dv.r40upper(); await wt(14); r.hwacha = Dv.r40fx().fx.arrows === 3;
    safe(true); Dv.r40give([]);
    // 갈림길 4종 × 2택: 제안 → 카드 → 효과 키
    const want = { 6: ["seohui", "gwiju"], 7: ["hansan", "haengju"], 8: ["jeonju", "ugeumchi"], 9: ["bongo", "cheongsan"] };
    for (const st of [6, 7, 8, 9]) for (const i of [0, 1]) { Dv.r39stage(st); await ready(); Dv.r40branch(); await waitFor(() => q('[data-branch="' + i + '"]'), 3000); q('[data-branch="' + i + '"]').click(); await sleep(220); r["branch" + st + (i ? "b" : "a")] = Dv.r40fx().branch[st] === want[st][i] && Dv.r40fx().state === "PLAYING"; }
    r.branchChip = !!q('[data-testid="branch-chip"]');
    Dv.advance(); await sleep(400); await ready(); r.branchSaved = Dv.r40().save.stages[9].branch === "cheongsan" && Dv.r40fx().br === null;
    return done(r);
  };
  // ── c. 컷신 9편 · 저격 · 스테이지 전환
  QA.c = async () => {
    const r = {}; r.started = await start(); const Dv = D(), g = G();
    Dv.r40noCine(false); Dv.r40cineSkip(); await sleep(150);
    r.cines36 = Dv.r40cines().length === 36; // [R40 final art] 9 + balhae / manbugyo / gando
    let minPix = 99; for (const k of ["gungye", "goryeo", "ajibaldo", "snipe_hit", "snipe_dodge", "wihwado", "samjeondo", "gatling", "sujagi", "balhae", "manbugyo", "gando", "samgukyusa", "daeyaseong", "balhae_found", "gochang", "gwibu", "seohui", "seohui_win", "seohui_end", "imjin_despair", "yisunsin", "bridge230", "open_st01", "open_st07", "open_st11", "open_st12", "open_st08", "open_st09", "open_st10", "end_st01", "end_st02", "end_st03", "gongsan_sacrifice"]) { Dv.r40cine(k); await waitFor(() => q('[data-testid="cinema-canvas"]') && Dv.r40cineState().frames > 20, 3000); minPix = Math.min(minPix, pix()); Dv.r40cineSkip(); await sleep(120); }
    r.allDrawn = minPix >= 4; r.minColors = minPix;
    const n45 = (g.r40cineLog || []).length; Dv.r39stage(4); await ready(); Dv.advance(); await sleep(300);
    r.ending4 = (await waitFor(() => Dv.r40cineState().state === "CINEMA", 4000)) && Dv.r40cineState().key === "balhae"; await shots(); // [R40 final art] ST.4 ending = Balhae 926
    // The ST.5 opening is checked on the game's own cutscene log: on a cold load the era switch and the asset load take seconds,
    // so by the time this test looks, shot 0 may already have advanced by itself (or the loop above may have run straight through it).
    r.opening5 = await waitFor(() => (g.r40cineLog || []).slice(n45).join(",").startsWith("balhae,gungye"), 12000); await sleep(200); await shots(); await sleep(300); await ready();
    Dv.advance(); await sleep(200); r.ending5 = Dv.r40cineState().key === "goryeo"; await shots(); await sleep(300); await ready(); r.to6 = Dv.r39stage().stage === 6; await sleep(500); Dv.r40cineSkip(); await sleep(250); await ready();
    const sc = g.stats.score; Dv.advance(); await sleep(200); r.ajibaldo = Dv.r40cineState().key === "ajibaldo"; await shots();
    r.snipeOpen = await waitFor(() => Dv.r40cineState().snipe && Dv.r40cineState().snipe.phase === "run", 4000);
    r.snipeMissRetry = Dv.r40snipePress(4.2) === "miss" && (await waitFor(() => { const s = Dv.r40cineState().snipe; return s && s.phase === "run" && s.tries === 1; }, 5000));
    r.snipePerfect = Dv.r40snipePress(10.2) === "perfect"; await waitFor(() => Dv.r40cineState().state === "CINEMA", 4000);
    r.hitCine = Dv.r40cineState().key === "snipe_hit"; const s2 = await shots(); r.wihwado = s2.includes("wihwado:1"); await sleep(300); await ready();
    r.to7 = Dv.r39stage().stage === 7 && g.stats.score - sc >= 10000 && Dv.r40().save.stages[6].snipe === "perfect";
    Dv.advance(); await sleep(200); r.yisunsin = Dv.r40cineState().key === "yisunsin"; await shots(); await sleep(300); await ready(); r.to8a = Dv.r39stage().stage === 11;
    Dv.advance(); await sleep(200); r.samjeondo = Dv.r40cineState().key === "samjeondo"; const s3 = await shots(); r.bridge230 = s3.includes("bridge230:0"); await sleep(300); await ready(); r.to8b = Dv.r39stage().stage === 12;
    Dv.advance(); await sleep(200); r.sujagi = Dv.r40cineState().key === "sujagi"; await shots(); await sleep(300); await ready(); r.toDonghak = Dv.r39stage().stage === 8;
    Dv.advance(); await sleep(200); r.gatling = Dv.r40cineState().key === "gatling"; await shots(); await sleep(300); await ready(); r.to9 = Dv.r39stage().stage === 9;
    Dv.r39stage(6); await ready(); Dv.advance(); await sleep(300); key("Escape", "Escape", 27); await sleep(400); await ready(); r.skipDodge = Dv.r39stage().stage === 7 && Dv.r40cineState().last.res === "dodge" && Dv.r40cineState().last.skipped === true;
    return done(r);
  };
  // ── d. 전술 기믹 5종
  QA.d = async () => {
    const r = {}; r.started = await start(); const Dv = D(), g = G(), p = g.player, m = Dv.r38();
    Dv.r40noCine(true);
    Dv.r39stage(3); await ready(); g.zoneIdx = 2; g.zoneState = "ROAM"; p.x = m.zoneTrig[2] + 30; await wt(8); await skipQuiz(); safe(false);
    for (let i = 0; i < 3; i++) { g.enemies.forEach((e) => { e.hitStun = 300; }); g.stats.hp = g.stats.maxHp; Dv.r40seaFire(); const s = g.mobShots[g.mobShots.length - 1]; s.z = p.z; s.x = p.x + 16; p.invincibleTimer = 0; p.guardTimer = 16; p.guardCd = 0; await wt(34); }
    safe(true); r.seaSunk = Dv.r40p3().sea.sunk === true && Dv.r40p3().sea.hits === 3;
    Dv.r39stage(7); await ready(); g.zoneIdx = 2; g.zoneState = "ROAM"; p.x = m.zoneTrig[2] + 30; await wt(10);
    r.siegeWaves = Dv.r40p3().up.phase === 1 && Dv.r40p3().waves.length >= 4;
    for (let i = 0; i < 12 && Dv.r40p3().up.phase === 1; i++) { await waitFor(() => g.enemies.some((e) => e.state === "ACTIVE"), 4000); g.enemies.forEach((e) => { if (e.state === "ACTIVE" && !e.isMidBoss) e.hp = 0; }); await wt(26); }
    r.uprising = Dv.r40p3().up.phase === 2 && Dv.r40p3().up.allies === 5 && Dv.r40p3().atkBuff === 1.15;
    await waitFor(() => g.enemies.some((e) => e.state === "ACTIVE"), 5000); await wt(120); r.alliesFight = Dv.r40p3().up.dmg > 0;
    Dv.r39stage(8); await ready(); g.zoneIdx = 1; g.zoneState = "ROAM"; p.x = m.zoneTrig[1] + 30; await wt(10); g.enemies.length = 0; const J = g.r40jt;
    for (let i = 0; i < 3; i++) Dv.spawnUnit("SAMURAI", J.x + 130 + i * 70, J.z); await wt(26); g.enemies.forEach((e) => { e.hitStun = 300; });
    p.x = J.x - 70; p.z = J.z; p.facing = 1; p.cdDash = 0; p.attackTimer = 0; p.state = "IDLE"; p.pendingHit = null; await wt(2); const x0 = J.x; Dv.r40dash(); await wt(54);
    r.jangtaeRoll = g.r40jt.x - x0 > 200 && g.r40jt.hits >= 2;
    g.mobShots = [{ x: g.r40jt.x + 120, z: g.r40jt.z, y: 54, vx: -12, vz: 0, life: 60, dmg: 100, kind: "arrow", label: "QA", src: "MID" }]; await wt(16); r.jangtaeBlock = g.r40jt.blocks === 1;
    Dv.r39stage(9); await ready(); const R = Dv.r40p3();
    r.stage10Map = R.roster.every((u) => /^(JP_|MG_NEST)/.test(u)) && R.mid === null;
    g.zoneIdx = 1; g.zoneState = "ROAM"; p.x = m.zoneTrig[1] + 30; await wt(8); await skipQuiz();
    await waitFor(() => g.enemies.filter((e) => e.state === "ACTIVE").length >= 3, 8000); await wt(8); p.x = g.r40sig.x - 20; p.z = g.r40sig.z + 20; await wt(40);
    r.signal = g.r40sig.used === true && g.r40sig.hits >= 3;
    Dv.r40refugee(); await wt(4); { const keep = Dv.r39stage().stage; Dv.r39stage(12); await ready(); const R8 = Dv.r40p3(); r.yangyoMap = R8.roster.includes("FR_RIFLE") && Dv.r41info().gun === "posu"; Dv.r39stage(keep); await ready(); Dv.r40refugee(); await wt(4); } const rx = g.r40ref.x; p.x += 500; await wt(90); await skipQuiz(); r.refugeeFollow = g.r40ref.x - rx > 150;
    return done(r);
  };
  // ── e. 3분 선후 판별 보스러시(타이틀에서 시작 — 새로 로드한 뒤 부른다)
  QA.e = async () => {
    const r = {}; await waitFor(() => D() && D().r40give && q('[data-testid="library-btn"]'), 15000); const Dv = D();
    await waitFor(() => Dv.assets.status(1) === "ready", 20000); safe(true);
    r.rushStart = Dv.r40rush() === true; r.pair = await waitFor(() => q('[data-testid="rush-pair"]') && G().r40pair, 20000); const g = G();
    const kill = async () => { const ok = await waitFor(() => g.boss && g.bossActive, 8000); const st = Dv.r40rushState(); let dmg = 0, n = 0; while (dmg <= 0 && n++ < 40) { if (!g.boss) break; g.boss.hp = 2; dmg = Dv.hitBoss(); if (dmg <= 0) await sleep(150); } await waitFor(() => !g.boss, 9000); return { ok, stun: st.bossHitStun, enraged: st.enraged }; };
    const out = [];
    for (let i = 0; i < 3; i++) { if (!(await waitFor(() => q('[data-testid="rush-pair"]') && g.r40pair && !g.r40pair.done, 9000))) break; const wrong = i === 1; qa("[data-pair]")[wrong ? 1 - g.r40pair.earlier : g.r40pair.earlier].click(); await sleep(1300); out.push(await kill()); }
    r.passGroggy = out.length === 3 && out[0].stun > 100 && !out[0].enraged; r.failEnrage = out.length === 3 && out[1].enraged === true;
    r.result = await waitFor(() => q('[data-testid="rush-result"]'), 9000); r.clearText = /보스러시 클리어/.test((q('[data-testid="rush-result"]') || {}).innerText || "");
    if (q('[data-testid="rush-ok"]')) { q('[data-testid="rush-ok"]').click(); await sleep(600); }
    r.backToLibrary = !!q('[data-testid="library"]') && Dv.r40().save.rushBest && Dv.r40().save.rushBest.wins === 3; safe(false);
    return done(r);
  };
  // 레이아웃: 지금 열려 있는 R40 오버레이 · HUD 가 화면 안에 있는지
  QA.layout = () => {
    const rect = (s) => { const el = q(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), inView: b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1 }; };
    const out = { vp: [innerWidth, innerHeight], overflowX: document.documentElement.scrollWidth > innerWidth };
    for (const id of ["library", "lib-tabs", "branch", "rush-pair", "rush-result", "cinema", "cinema-canvas", "cinema-cap", "cinema-skip", "seal-trial", "pad-dir", "pad-action", "pad-items", "timeline-bar", "relic-chips", "mode-tag"]) { const v = rect('[data-testid="' + id + '"]'); if (v) out[id] = v; }
    out.bad = Object.keys(out).filter((k) => out[k] && out[k].inView === false);
    return out;
  };
  window.__QA40 = QA;
  window.__QA40_R41 = 14;
  return "QA40(R41 layout) ready — await __QA40.a() … __QA40.e(), __QA40.layout()";
})();
