// R40 최종 아트팩 QA — 브라우저 콘솔용(테스트 부팅 페이지 /tools/r40/shimboot.html#/shinsi-R40/index.html 에서 fetch → eval).
//   const T = window.__T;  await T.start();  await T.stage(7);  ...
// built-in 브라우저의 javascript_tool 은 호출당 45초 제한이라 스테이지마다 나눠 부른다.
// T.shot(name) 은 게임 캔버스를 JPEG 으로 떠서 tools/r40/final/shot_server.py(127.0.0.1:8049)에 보낸다(창이 좁아 스크린샷으로는 그림을 판정할 수 없다).
(() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const waitFor = async (fn, ms = 10000) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { try { if (fn()) return true; } catch (e) {} await sleep(40); } return false; };
  const key = (k, code, kc) => { for (const t of ["keydown", "keyup"]) document.dispatchEvent(new KeyboardEvent(t, { key: k, code, keyCode: kc, which: kc, bubbles: true })); };
  const D = () => window.__RELIC_DEV, G = () => window.__RELIC;
  if (!window.__errs) { window.__errs = []; window.addEventListener("error", (e) => window.__errs.push(String(e.message || e) + " @" + (e.lineno || ""))); const ce = console.error.bind(console); console.error = (...a) => { window.__errs.push("console.error: " + a.map((x) => x && x.stack || String(x)).join(" ").slice(0, 300)); ce(...a); }; }
  const T = window.__T = { sleep, waitFor, key, D, G };
  T.safe = (on) => { clearInterval(window.__safeIv); if (on) window.__safeIv = setInterval(() => { const g = G(); if (g && g.player && g.stats) { g.player.invincibleTimer = Math.max(g.player.invincibleTimer, 600); g.stats.hp = g.stats.maxHp; } }, 100); };
  T.start = async (cine) => {
    await waitFor(() => D() && D().r40art && document.querySelector('[data-testid="library-btn"]'), 20000);
    await waitFor(() => D().assets.status(1) === "ready", 25000);
    D().r40noCine(!cine);
    D().r31autoQuiz(!cine); // 퀴즈 자동 통과(컷신 검사 때는 끈다 — 자동 통과면 컷신도 건너뛴다)
    if (!(G() && G().player && G().tick > 30 && D().r40fx().state === "PLAYING")) key("Enter", "Enter", 13);
    const ok = await waitFor(() => G() && G().player && G().stats && G().tick > 30, 10000);
    T.safe(true);
    return ok;
  };
  T.stage = async (st) => {
    D().r39stage(st);
    const g = G();
    const ok1 = await waitFor(() => D().assets.status(g.era) === "ready", 25000);
    const ok2 = await waitFor(() => D().r40art().status === "ready", 25000);
    await sleep(350);
    return ok1 && ok2;
  };
  T.skipQuiz = () => { const b = [...document.querySelectorAll("button")].find((x) => /스킵/.test(x.innerText)); if (b) { b.click(); return true; } return false; };
  T.wt = async (n) => { const g = G(); const t0 = g.tick; let last = g.tick, stuck = 0; await waitFor(() => { if (g.tick === last) { if (++stuck > 12) { T.skipQuiz(); stuck = 0; } } else { last = g.tick; stuck = 0; } return g.tick - t0 >= n; }, 15000); };
  T.zone = async (zi, lock) => { const g = G(), m = D().r38(); g.enemies.length = 0; g.zoneIdx = zi; g.zoneState = "ROAM"; g.player.x = m.zoneTrig[zi] + 40; g.player.z = 420; await T.wt(8); if (lock === false) { g.waves = []; g.spawnQ = []; } return { zone: g.zoneIdx, state: g.zoneState, cam: Math.round(g.cameraX) }; };
  T.arena = async () => { const g = G(), m = D().r38(); g.zoneIdx = 3; g.zoneState = "LOCKED"; g.waves = []; g.spawnQ = []; g.paleoWaves = null; g.enemies.length = 0; g.cameraX = m.zoneCam[3]; g.player.x = m.zoneCam[3] + 300; g.player.z = 420; await T.wt(4); return m.zoneCam[3]; };
  T.seen = (prefix) => D().r40artSeen().frames.filter((k) => k.startsWith(prefix + ":")).map((k) => k.split(":")[1]).sort();
  T.clearSeen = () => { G()._assetSeen = {}; };
  T.shot = async (name, o = {}) => {
    const cvs = [...document.querySelectorAll("canvas")].filter((c) => c.width >= 600 && c.getAttribute("data-testid") !== "cinema-canvas");
    const cv = o.cine ? document.querySelector('[data-testid="cinema-canvas"]') : cvs.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (!cv) return "no canvas";
    const c = o.crop || [0, 0, 1, 1];
    const sx = c[0] * cv.width, sy = c[1] * cv.height, sw = (c[2] - c[0]) * cv.width, sh = (c[3] - c[1]) * cv.height;
    const W = o.w || 960, H = Math.round(W * sh / sw);
    const t = document.createElement("canvas"); t.width = W; t.height = H;
    t.getContext("2d").drawImage(cv, sx, sy, sw, sh, 0, 0, W, H);
    const blob = await new Promise((r) => t.toBlob(r, "image/jpeg", o.q || 0.82));
    try { const res = await fetch("http://127.0.0.1:8049/save?name=" + name, { method: "POST", body: blob }); return name + ":" + res.status; } catch (e) { return name + ":ERR " + e.message; }
  };
  // 화면 가운데(주인공 둘레)만 크게
  T.shotHero = (name, w) => { const g = G(); const cx = (g.player.x - g.cameraX) / 960; const x0 = Math.max(0, Math.min(0.5, cx - 0.25)); return T.shot(name, { crop: [x0, 0.3, x0 + 0.5, 1], w: w || 900 }); };
  T.bad = () => performance.getEntriesByType("resource").filter((e) => e.responseStatus >= 400).map((e) => e.name.replace(location.origin, ""));
  T.net = (re) => performance.getEntriesByType("resource").filter((e) => re.test(e.name)).map((e) => e.name.split("/").slice(-2).join("/") + ":" + e.responseStatus);
  // 한 유닛을 주인공 앞에 세우고 idle / walk / atk 가 그려지는지 본다
  T.unit = async (id, ticks) => { const g = G(); g.enemies.length = 0; T.clearSeen(); D().spawnUnit(id, g.player.x + 260, g.player.z); await T.wt(ticks || 240); const en = g.enemies.find((e) => e.unit === id); return { unit: id, alive: !!en, art: en ? en._mobArt : null, frame: en ? en._assetFrame : null }; };
  "QA_FINAL ready";
})();
