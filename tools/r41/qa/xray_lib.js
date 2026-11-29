// X-ray helpers, evaluated after the page has loaded (uses the game's own DEV hooks: window.__RELIC_DEV / window.__RELIC).
(() => {
  const X = window.__xr;
  const D = () => window.__RELIC_DEV, G = () => window.__RELIC;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // real-time wait (the virtual clock must not be used for timeouts)
  const waitFor = async (fn, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (fn()) return true; } catch (e) {} await sleep(40); } return false; };
  const KC = { Enter: 13, Escape: 27, a: 65, d: 68, w: 87, s: 83, j: 74, k: 75, l: 76, u: 85, i: 73, e: 69, q: 81, c: 67, p: 80 };
  const keyEv = (type, k) => { const code = k.length === 1 ? "Key" + k.toUpperCase() : k; const kc = KC[k] || 0; for (const t of [window, document]) { try { t.dispatchEvent(new KeyboardEvent(type, { key: k, code, keyCode: kc, which: kc, bubbles: t === document, cancelable: true })); } catch (e) {} if (t === window) break; } };
  const down = (k) => keyEv("keydown", k), up = (k) => keyEv("keyup", k);
  const tap = (k) => { down(k); up(k); };
  const state = () => { try { return D().r40fx().state; } catch (e) { return "?"; } };
  const T = X.T = { D, G, sleep, waitFor, down, up, tap, state };
  // invincible + full HP every frame (the hero must survive long measurements); counts the hits that got through
  T.hits = { n: 0, dmg: 0 };
  let safeOn = false;
  X.samplers.push(() => {
    if (!safeOn) return; const g = G(); if (!g || !g.player || !g.stats) return;
    // boost: a huge HP pool so the hero can be hit (hit reactions and counts stay real) but never dies; level-ups reset maxHp, so re-apply
    if (T.boost && g.stats.maxHp < 1e6) { T.hpBase = g.stats.maxHp; g.stats.maxHp = 1e7; g.stats.hp = 1e7; }
    if (g.stats.hp < g.stats.maxHp) { T.hits.n++; T.hits.dmg += g.stats.maxHp - g.stats.hp; g.stats.hp = g.stats.maxHp; }
  });
  T.safe = (on, invincible, boost) => { safeOn = !!on; T.inv = !!invincible; if (T.boost && !boost) { const g = G(); if (g && g.stats && T.hpBase) { g.stats.maxHp = T.hpBase; g.stats.hp = T.hpBase; } } T.boost = !!boost; };
  X.samplers.push(() => { if (!T.inv) return; const g = G(); if (g && g.player) g.player.invincibleTimer = Math.max(g.player.invincibleTimer || 0, 600); });
  T.ticks = async (n, until) => { const g = G(); const t0 = g.tick; let guard = 0; while (g.tick - t0 < n && guard++ < n * 6 + 600) { await X.pump(1); if (until && until()) break; } return g.tick - t0; };
  T.frames = (n, until) => X.pump(n, until);
  T.start = async (cine) => {
    await waitFor(() => D() && D().r40art && document.querySelector('[data-testid="library-btn"]'), 60000);
    await waitFor(() => D().assets.status(1) === "ready", 90000);
    D().r40noCine(!cine);
    D().r31autoQuiz(!cine);
    if (!(G() && G().player && G().tick > 30 && state() === "PLAYING")) tap("Enter");
    const ok = await waitFor(() => G() && G().player && G().stats && G().tick > 30, 20000);
    T.safe(true, true);
    return ok;
  };
  T.stage = async (st) => {
    D().r39stage(st);
    const g = G();
    // a DEV stage jump keeps the previous stage's timed front mission on the HUD (natural play ends it first): drop it
    g.mission = null; g.front4 = null;
    const ok1 = await waitFor(() => D().assets.status(g.era) === "ready", 90000);
    const ok2 = await waitFor(() => D().r40art().status === "ready", 90000);
    await T.frames(20);
    return ok1 && ok2;
  };
  T.clearEnemies = () => { const g = G(); g.enemies.length = 0; if (g.mobShots) g.mobShots.length = 0; g.spawnQ = []; };
  T.meta = () => D().r38();
  // put the hero just past a zone trigger: the game engages the zone by itself on the next tick
  T.engage = async (zi) => { const g = G(), m = T.meta(); T.clearEnemies(); g.waves = []; g.zoneIdx = zi; g.zoneState = "ROAM"; g.bossActive = false; g.player.x = m.zoneTrig[zi] + 40; g.player.z = 420; await T.ticks(3); return { zone: g.zoneIdx, state: g.zoneState }; };
  T.alive = () => { const g = G(); let n = 0; for (const e of g.enemies) if (e.state !== "DYING") n++; return n; };
  T.attackers = () => { const g = G(); let n = 0; for (const e of g.enemies) if (e.state !== "DYING" && (e.token || e.atkAnim > 0 || e.windupTimer > 0 || e.uBusy > 0 || e.charge)) n++; return n; };
  T.skipQuiz = () => { const b = [...document.querySelectorAll("button")].find((x) => /스킵/.test(x.innerText)); if (b) { b.click(); return true; } return false; };
  T.toast = () => { const el = document.querySelector('div.absolute.top-24.z-20.pointer-events-none'); return el ? [...el.children].map((c) => c.innerText).join(" | ") : null; };
  T.bossHud = () => { const el = [...document.querySelectorAll("span")].find((s) => /^(MID BOSS|ERA BOSS)$/.test(s.innerText)); return el ? el.parentElement.innerText.replace(/\s+/g, " ") : null; };
  T.snap = () => { const g = G(); const p = g.player; return { stage: D().r39stage().stage, era: g.era, zone: g.zoneIdx, zoneState: g.zoneState, tick: g.tick, state: state(), alive: T.alive(), attackers: T.attackers(), waves: (g.waves || []).slice(), queue: (g.spawnQ || []).length, boss: !!g.bossActive, bossHp: g.boss ? Math.round(g.boss.hp) : null, bossMax: g.boss ? g.boss.maxHp : null, px: Math.round(p.x), cam: Math.round(g.cameraX), hp: g.stats.hp, maxHp: g.stats.maxHp, level: g.stats.level, tier: g.stats.weaponTier, ents: (g.r40ents || []).map((e) => e.role + ":" + e.pose) }; };
  "XRAY lib ready";
})();
