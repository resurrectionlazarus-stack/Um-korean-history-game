    // ═══════════ [R41 P5] P5-L — App 범위(성물 현현 · 계열 패시브 · 슬롯 / 성물함 / 광복 결과 · 적장 띠 · 우금치 기관총 증원 · 보스 바 폭) ═══════════
    const r41lGain = (g, id) => {
      const R = RELIC_ARTS[id];
      if (!R || R.hidden) return;
      const got = g.r41lGot || (g.r41lGot = []);
      if (got.indexOf(id) < 0) got.push(id);
      if (!R41L_GOT.some((x) => x.id === id)) R41L_GOT.push({ id, st: R39_CUR_STAGE });
      const fam = r41lFamOf(id);
      R41L_STAT.relic.gain++;
      if (g.r40rush) return;
      g.r41lMan = { id, fam, name: R.name, url: relicIconUrl(id), t0: performance.now() };
      g.slowMo = Math.max(g.slowMo || 0, 42); // 0.7초 슬로(0.35배속 42프레임)
      R41L_STAT.relic.man++;
      sfx("buddhaBell", { v: 0.8 });
      r41lFlash(g, fam);
    };
    // 플레이어 근접 타격마다(applyDamageToEnemy 소리 자리): 무기 계열 = 4타마다 검기
    const r41lOnHit = (g, target) => {
      if (g._r41lFx || !g.r41lGot || !g.r41lGot.length) return;
      const L = g.r41l || (g.r41l = {});
      if (!r41lFams(g).weapon) return;
      L.hits = (L.hits || 0) + 1;
      if (L.hits % 4 || g.tick - (L.wvT || -99) < 10) return;
      const W = L.waves || (L.waves = []);
      if (W.length >= 3) return;
      const p = g.player;
      W.push({ x: p.x + p.facing * 40, z: p.z, dir: p.facing, life: 26, hit: [] });
      L.wvT = g.tick;
      R41L_STAT.relic.wave++;
      sfx("whooshBlade", { v: 0.7, r: 1.2 });
      r41lFlash(g, "weapon");
    };
    // 화약 계열: 돌진 · 어퍼 = 불꽃 파편 5개(동시 10개 · 30틱 쿨)
    const r41lFire = (g, p, kind) => {
      if (!g.r41lGot || !g.r41lGot.length || !r41lFams(g).fire) return;
      const L = g.r41l || (g.r41l = {});
      if (g.tick - (L.frT || -99) < 30) return;
      const F = L.shards || (L.shards = []);
      if (F.length > 5) return;
      L.frT = g.tick;
      for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.24 + (kind === "upper" ? -0.1 : 0); F.push({ x: p.x + p.facing * 30, z: p.z, y: kind === "upper" ? 60 : 30, vx: Math.cos(a) * 11 * p.facing, vz: Math.sin(a) * 4.2, life: 24, hit: [] }); }
      R41L_STAT.relic.fire++;
      sfx("bombBlast", { v: 0.35, r: 1.35 });
      r41lFlash(g, "fire");
    };
    // 독립 · 인장 계열: 15초마다 받는 피해 1회 무효 + 각성 게이지 +15
    const r41lSeal = (g) => {
      if (!g.r41lSealOn) return false;
      g.r41lSealOn = 0;
      const p = g.player;
      g.stats.ult = Math.min(100, (g.stats.ult || 0) + 15);
      R41L_STAT.relic.sealBlock++;
      addShock(p.x, p.z, "#f87171", 120, 16);
      addDamagePopup(p.x, p.z, p.y + 84, "인장 결계 — 피해 무효", true, "각성 +15", 1, "#fca5a5");
      sfx("parryCounter", { v: 0.5 });
      r41lFlash(g, "seal");
      return true;
    };
    const r41lHitIn = (o, x, z, rx, rz) => Math.abs(o.x - x) < rx && Math.abs(o.z - z) < rz;
    const r41lTargets = (g) => { const T = g.enemies.filter((e) => e.state !== "DYING" && e.state !== "SPAWN" && e.hp > 0); if (g.bossActive && g.boss && !g.boss.dying) T.push(g.boss); return T; };
    const r41lDmg = (g, en, k, dir) => { g._r41lFx = 1; try { applyDamageToEnemy(en, k, 3, 0, 1, false, dir); } finally { g._r41lFx = 0; } };
    const r41lTick = (g) => {
      R41L_CAM.x = g.cameraX;
      const L = g.r41l || (g.r41l = {});
      // 성물 현현: 1.2초 자동 복귀 · 공격 입력 = 즉시
      const M = g.r41lMan;
      if (!M) R41L_MAN.force = 0;
      if (M) {
        const now = performance.now();
        if (R41L_MAN.force || R41L_MAN.killAt > M.t0 + R41L_MAN.grace) { g.r41lMan = null; g.slowMo = Math.min(g.slowMo || 0, 2); R41L_STAT.relic.dismiss++; R41L_MAN.force = 0; }
        else if (now - M.t0 >= R41L_MAN.ms) { g.r41lMan = null; R41L_STAT.relic.auto++; }
      }
      // 적장 등장: 중간 보스 · 이름 있는 장수 · 보스
      for (let i = 0; i < g.enemies.length; i++) {
        const e = g.enemies[i];
        if (e._r41lIn || !(e.isMidBoss || e.mid || e.r41name) || e.state === "DYING") continue;
        e._r41lIn = 1;
        r41lBand(g, e.r41name || e.name || "중간 보스", e.isMidBoss ? "#fb923c" : "#fde047");
      }
      const b = g.boss;
      if (b && g.bossActive && !b.dying && !b._r41lIn && !(g.bossIntro > 0) && (b._r41lW = (b._r41lW || 0) + 1) >= 150) { b._r41lIn = 1; r41lBand(g, r41lBossName(g), "#f87171", 1); } // 보스 등장 카드(약 2.5초) 걷힌 뒤
      const fams = g.r41lGot && g.r41lGot.length ? r41lFams(g) : null;
      const p = g.player;
      if (fams && fams.culture) {
        L.cu = (L.cu || 0) + 1;
        if (L.cu >= 720) {
          L.cu = 0; L.pulse = { x: p.x, z: p.z, t: 0 };
          let n = 0;
          for (const en of r41lTargets(g)) if (r41lHitIn(en, p.x, p.z, 230, 90)) { en.hitStun = Math.max(en.hitStun || 0, en === g.boss ? 12 : 40); n++; }
          g.stats.hp = Math.min(g.stats.maxHp, g.stats.hp + Math.round(g.stats.maxHp * 0.05));
          addShock(p.x, p.z, "#facc15", 230, 22);
          addDamagePopup(p.x, p.z, p.y + 84, "+" + Math.round(g.stats.maxHp * 0.05), true, "금빛 파동", 1, "#fde68a");
          sfx("buddhaChime", { v: 0.6 });
          R41L_STAT.relic.pulse++; R41L_STAT.relic.pulseHit += n;
          r41lFlash(g, "culture");
        }
      }
      if (fams && fams.seal && !g.r41lSealOn) { L.se = (L.se || 0) + 1; if (L.se >= 900) { L.se = 0; g.r41lSealOn = 1; R41L_STAT.relic.sealArm++; r41lFlash(g, "seal"); } }
      if (L.pulse && ++L.pulse.t > 26) L.pulse = null;
      // 검기 · 불꽃 파편 이동 · 명중
      if (L.waves && L.waves.length) {
        const T = r41lTargets(g);
        for (let i = L.waves.length - 1; i >= 0; i--) {
          const w = L.waves[i];
          w.x += w.dir * 14; w.life--;
          for (const en of T) if (w.hit.indexOf(en) < 0 && r41lHitIn(en, w.x, w.z, 38, 34)) { w.hit.push(en); r41lDmg(g, en, 0.55, w.dir); R41L_STAT.relic.waveHit++; }
          if (w.life <= 0) L.waves.splice(i, 1);
        }
      }
      if (L.shards && L.shards.length) {
        const T = r41lTargets(g);
        for (let i = L.shards.length - 1; i >= 0; i--) {
          const s = L.shards[i];
          s.x += s.vx; s.z += s.vz; s.y = Math.max(8, s.y - 1.5); s.life--;
          for (const en of T) if (s.hit.indexOf(en) < 0 && r41lHitIn(en, s.x, s.z, 28, 26)) { s.hit.push(en); r41lDmg(g, en, 0.3, s.vx > 0 ? 1 : -1); R41L_STAT.relic.fireHit++; s.life = Math.min(s.life, 2); }
          if (s.life <= 0) L.shards.splice(i, 1);
        }
      }
      // 우금치(내부 8 · 4구역): 청산리 기관총 진지 증원(최대 3 · 총 9) — 기존 고정 진지 · 이동 포대와 함께
      if (R39_CUR_STAGE === 8 && g.zoneIdx === 3 && !g.bossActive && !g.r40rush) {
        L.mgT = (L.mgT || 0) + 1;
        if (L.mgT >= R41L_MG.from && L.mgT % R41L_MG.every === R41L_MG.from % R41L_MG.every && (L.mgN || 0) < R41L_MG.total) {
          const n = g.enemies.filter((e) => e.unit === "MG_NEST" && e.state !== "DYING").length;
          if (n < R41L_MG.max) {
            const z = 378 + ((L.mgN || 0) % 3) * 34;
            spawnEnemyAt(g.cameraX + VIEW_W - 70 - ((L.mgN || 0) % 2) * 70, z, { unit: "MG_NEST" });
            L.mgN = (L.mgN || 0) + 1;
            R41L_STAT.mg.spawn++;
          }
        }
      }
    };
    const r41lBossName = (g) => { const b = g.boss || {}; return b.r41name || (eraObjOf() || {}).bossName || b.name || "적장"; };
    const r41lBand = (g, name, col, boss) => {
      g.r41lBand = { name: String(name).replace(/^[★◆]\s*/, ""), col, t0: performance.now() };
      g.flashAlpha = Math.max(g.flashAlpha || 0, boss ? 0.42 : 0.3);
      g.flashColor = boss ? "#b91c1c" : "#fbbf24";
      sfx("warHorn", { v: boss ? 0.5 : 0.35, r: boss ? 0.92 : 1.05 });
      R41L_STAT.tag.band++;
    };
    // 월드 층: 보스 이름표 · 검기 · 불꽃 파편 · 금빛 파동 · 인장 준비
    const r41lWorld = (g, o) => {
      r41lBossTagDraw(g, o);
      const L = g.r41l;
      if (!L) return;
      if (L.waves) for (const w of L.waves) {
        const a = Math.min(1, w.life / 8);
        o.save(); o.translate(w.x, w.z - 58); o.scale(w.dir, 1);
        o.globalAlpha = 0.75 * a; o.lineCap = "round"; o.strokeStyle = "#0b0806"; o.lineWidth = 11; o.beginPath(); o.arc(-20, 0, 50, -1.05, 1.05); o.stroke();
        o.globalAlpha = a; o.strokeStyle = "#fde68a"; o.lineWidth = 3.2; o.beginPath(); o.arc(-18, 0, 50, -1.0, 1.0); o.stroke();
        o.globalCompositeOperation = "lighter"; o.globalAlpha = 0.5 * a; o.drawImage(getGlowSprite("#fbbf24"), 0, -50, 60, 100);
        o.restore();
      }
      if (L.shards) for (const s of L.shards) {
        o.save(); o.globalCompositeOperation = "lighter"; o.globalAlpha = Math.min(1, s.life / 6);
        o.drawImage(getGlowSprite("#fb923c"), s.x - 14, s.z - s.y - 14, 28, 28);
        o.fillStyle = "#fde68a"; o.translate(s.x, s.z - s.y); o.rotate(Math.atan2(s.vz, s.vx)); o.beginPath(); o.moveTo(8, 0); o.lineTo(-6, 3); o.lineTo(-6, -3); o.closePath(); o.fill();
        o.restore();
      }
      if (L.pulse) { const q = L.pulse.t / 26; o.save(); o.globalAlpha = 0.8 * (1 - q); o.strokeStyle = "#facc15"; o.lineWidth = 5 * (1 - q) + 1; o.beginPath(); o.ellipse(L.pulse.x, L.pulse.z, 40 + q * 200, (40 + q * 200) * 0.3, 0, 0, TAU); o.stroke(); o.restore(); }
      if (g.r41lSealOn) { const p = g.player, q = 0.6 + 0.4 * Math.sin(g.tick * 0.12); o.save(); o.globalAlpha = 0.55 * q; o.strokeStyle = "#ef4444"; o.lineWidth = 2.5; o.setLineDash([6, 5]); o.beginPath(); o.ellipse(p.x, p.z, 46, 13, 0, 0, TAU); o.stroke(); o.restore(); }
    };
    const r41lScreen = (g, c) => { r41lBandDraw(g, c); r41lManDraw(g, c); };
    // 슬롯(왼쪽 영웅 패널 · 단비 옆): 24×24 금테 · 발동 때 깜박
    const r41lSlots = (hud) => {
      const L = hud.relics41;
      if (!L || !L.length) return null;
      R41L_STAT.relic.slots++;
      return React.createElement("div", { className: "r41l-slots", "data-testid": "relic-slots" }, L.slice(-6).map((r) => React.createElement("span", { key: r.id + "_" + r.fk, className: "r41l-slot" + (r.fk ? " r41l-fl" : ""), "data-fam": r.fam, "data-relic41": r.id, title: r.name }, React.createElement("img", { src: r.url, alt: "" }))));
    };
    // 일시정지 '획득한 성물함'
    const r41lPauseBox = () => {
      R41L_STAT.relic.box++;
      const L = R41L_GOT;
      return React.createElement("div", { className: "r41l-box", "data-testid": "relic-box" },
        React.createElement("div", { className: "r41l-box-h" }, React.createElement("span", { className: "r41l-shi" }, "印"), "획득한 성물함 ", React.createElement("b", null, L.length)),
        L.length ? React.createElement("div", { className: "r41l-box-l", "data-r40-scroll": "1" }, L.map((x) => { const R = RELIC_ARTS[x.id] || {}, fm = r41lFamOf(x.id); return React.createElement("div", { key: x.id, className: "r41l-row", "data-relic41": x.id },
          React.createElement("span", { className: "r41l-slot" }, React.createElement("img", { src: relicIconUrl(x.id), alt: "" })),
          React.createElement("div", { className: "r41l-txt" }, React.createElement("div", { className: "r41l-nm" }, R.name || x.id, React.createElement("i", { style: { color: R41L_FAM[fm].col } }, " ◆ " + R41L_FAM[fm].n)), React.createElement("div", { className: "r41l-note" }, R.note || ""), React.createElement("div", { className: "r41l-eff" }, R41L_FAM[fm].eff))); }))
          : React.createElement("div", { className: "r41l-note" }, "아직 얻은 성물이 없습니다 — 중간 시험 · 전설 시험으로 얻어요"));
    };
    // 광복 결과: 금빛 아이콘 한 줄
    const r41lEndRow = () => {
      if (!R41L_GOT.length) return null;
      R41L_STAT.relic.end++;
      return React.createElement("div", { className: "r41l-end", "data-testid": "end-relics" }, React.createElement("span", { className: "r41l-end-h" }, "획득한 성물 ", R41L_GOT.length),
        React.createElement("span", { className: "r41l-end-l" }, R41L_GOT.map((x) => React.createElement("span", { key: x.id, className: "r41l-slot", title: (RELIC_ARTS[x.id] || {}).name }, React.createElement("img", { src: relicIconUrl(x.id), alt: "" })))));
    };
    // 보스 체력바(모바일): 왼쪽 방향 패드 · 오른쪽 행동 패드와 겹치지 않는 폭
    const R41L_BP = { t: 0, v: null };
    const r41lBossPos = () => {
      const def = { left: "24%", right: "24%", bottom: 8 };
      if (!R41J_MOBILE.on) return def;
      const now = performance.now();
      if (R41L_BP.v && now - R41L_BP.t < 1000) return R41L_BP.v;
      R41L_BP.t = now;
      try {
        const a = document.querySelector('[data-testid="pad-action"]'), d = document.querySelector('[data-testid="pad-dir"]');
        if (!a || !d) return R41L_BP.v = def;
        const ra = a.getBoundingClientRect(), rd = d.getBoundingClientRect(), W = innerWidth;
        const l = Math.round(Math.max(W * 0.2, rd.right + 12)), r = Math.round(Math.max(W * 0.2, W - ra.left + 12));
        R41L_BP.v = W - l - r > 180 ? { left: l, right: r, bottom: 8 } : def;
      } catch (e) { R41L_BP.v = def; }
      return R41L_BP.v;
    };
