      // ═══════════ [R41 P5] 총기 리그 · 프롭 원화 · 필살 FX · 컷인 · 보스 배너(렌더 범위) ═══════════
      //  총기 리그: 무기 없는 몸 위(층 0) 또는 뒤(층 1)에 분리 총기를 그린다. 쥔 자리 · 각도는 MANIFEST r41.gun(자세별). 발사 순간 반동으로 총구가 튄다.
      const drawR41Rig = (A, P, p, g, layer) => {
        if (PERF_OFF.actors || !P || !A.weapons) return;
        const W = A.weapon;
        const fr = W.frames[P.name] !== undefined ? W.frames[P.name] : W.frames.idle;
        const now = performance.now();
        const tier = Math.max(1, Math.min(3, g.stats.weaponTier || 1));
        const WF = g.weaponFx && now - g.weaponFx.t0 < 1100 ? g.weaponFx : null;
        const age = WF ? now - WF.t0 : 1e9;
        const showTier = WF && age < 320 ? WF.from : tier;
        const spr = A.weapons[showTier] || A.weapons[tier] || A.weapons[1];
        if (!spr) return;
        if (layer === 0) {
          p._wDrawnTier = A.weapons[showTier] ? showTier : A.weapons[tier] ? tier : 1;
          R41_GUNDRAW.n++;
          R41_GUNDRAW.last = { pose: P.name, tier: p._wDrawnTier, hidden: !fr, layer: fr ? fr[3] : -1, src: W.src[P.name] || null, actor: W.actor, file: spr.path, at: fr ? [fr[0], fr[1], fr[2]] : null };
          if (WF && age >= 320 && !WF.burst) { // 퀴즈 정답 → 손에 든 총이 바뀌는 순간: 불꽃 + 새 총의 이름
            WF.burst = true;
            const hx = p.x + p.facing * 46;
            spawnSparks(hx, p.z, p.y + 70, 22, p.facing);
            addShock(hx, p.z, R41_GUN_GLOW[WF.to] || "#ffffff", 110, 16);
            const nm = W.names[WF.to - 1];
            if (nm) {
              addDamagePopup(p.x, p.z, p.y + 150, nm, true, `TI.${WF.to} 무기 변환!`, 0, R41_GUN_GLOW[WF.to] || "#fde047");
              const dp = g.damagePopups[g.damagePopups.length - 1];
              if (dp) { dp.life = dp.maxLife = 96; dp.vy = -1.2; }
            }
          }
        }
        if (!fr) { if (layer === 0) R41_GUNDRAW.hidden++; return; }
        if ((fr[3] ? 1 : 0) !== layer) return;
        if (layer === 1) R41_GUNDRAW.behind++;
        const F = frameAssets.cam;
        const k = A.k, sc = W.scale;
        const pdx = A.poseDX && A.poseDX[P.name] || 0;
        const gnd = A.poseGround && A.poseGround[P.name] || A.groundY;
        const K = p._r41kick;
        const kt = K ? (now - K.t0) / K.ms : 1;
        const kick = kt < 1 ? -K.deg * (kt < 0.22 ? kt / 0.22 : 1 - (kt - 0.22) / 0.78) : 0;
        screen.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
        screen.save();
        applyCam(screen, F);
        screen.translate(-F.camRX + p.x + p.facing * (P.dx || 0), p.z - p.y - (P.lift || 0));
        if (P.rot) screen.rotate(P.rot * p.facing);
        screen.scale(p.facing * (P.sx || 1), P.sy || 1);
        const bodyM = screen.getTransform();
        const one = (x, y, ang) => {
          screen.setTransform(bodyM);
          screen.translate((x - A.anchorX + pdx) * k, (y - gnd) * k);
          const a = (ang + kick) * Math.PI / 180;
          screen.rotate(a);
          if (Math.cos(a) < 0) screen.scale(1, -1);
          const ox = -W.grip[0] * sc * k, oy = -W.grip[1] * sc * k, dw = spr.w * sc * k, dh = spr.h * sc * k;
          const gc = R41_GUN_GLOW[showTier];
          if (gc && g.quality.tier < 2) {
            const gl = weaponGlow(spr.img, gc);
            const pd = gl._pad * (dw / spr.img.width);
            screen.globalCompositeOperation = "lighter";
            screen.globalAlpha = 0.4 + 0.12 * Math.sin(g.rtick * 0.13);
            screen.drawImage(gl, ox - pd, oy - pd, dw + pd * 2, dh + pd * 2);
            screen.globalCompositeOperation = "source-over";
            screen.globalAlpha = 1;
          }
          screen.imageSmoothingEnabled = true;
          screen.drawImage(spr.img, ox, oy, dw, dh);
          if (WF) {
            screen.globalAlpha = age < 320 ? 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(age * 0.09)) : Math.max(0, 1 - (age - 320) / 520);
            screen.drawImage(weaponWhite(spr.img), ox, oy, dw, dh);
            screen.globalAlpha = 1;
          }
        };
        one(fr[0], fr[1], fr[2]);
        if (fr.length >= 7 && showTier >= 2) { one(fr[4], fr[5], fr[6]); R41_GUNDRAW.dual++; } // 쌍권총(2 · 3단계): 다른 손에도 한 자루
        screen.restore();
      };
      // 몸 뒤 층(깊이 정렬 직후 · 사람들보다 먼저): 프롭 원화(유적 · 상자 · 화약통 · 아이템)와 필살 대형 수묵 FX — 고해상도 캔버스에 그린다
      const r41BackFx = (g, RO, visL, visR) => {
        const F = frameAssets.cam;
        let begun = false;
        const put = (im, x, y, k, gy, rot, alpha, flip, w, h) => {
          if (!begun) { flushLo(); begun = true; }
          screen.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
          screen.save();
          applyCam(screen, F);
          screen.translate(-F.camRX + x, y);
          if (rot) screen.rotate(rot);
          if (flip) screen.scale(flip * k, k); else screen.scale(k, k);
          if (alpha < 1) screen.globalAlpha = Math.max(0, alpha);
          screen.imageSmoothingEnabled = true;
          screen.drawImage(im, -(w || im.width) / 2, -gy, w || im.width, h || im.height);
          screen.restore();
        };
        if (RO && RO.x > visL && RO.x < visR) {
          const im = r41RelicObjImg(RO);
          if (im) { put(im, RO.x + (RO.shake > 0 && !RO.broken ? Math.sin(g.rtick * 1.7) * RO.shake * 0.6 : 0), RO.z + 4, R41_PROP.kRelic, 356, 0, 1); R41_PROPDRAW.relic++; }
        }
        for (let i = 0; i < g.crates.length; i++) {
          const cr = g.crates[i];
          if (cr.x < visL || cr.x > visR) continue;
          const im = r41CrateImg(cr, g.era);
          if (im) { put(im, cr.x, cr.z + 3, R41_PROP.kCrate, 236, cr.shake > 0 ? Math.sin(g.rtick * 1.4) * 0.09 * (cr.shake / 6) : 0, 1); R41_PROPDRAW.crate++; }
        }
        for (let i = 0; i < g.pickups.length; i++) {
          const pk = g.pickups[i];
          if (pk.x < visL || pk.x > visR) continue;
          const im = r41PickImg(pk);
          if (im) { put(im, pk.x, pk.z - pk.y + 6 + (pk.y <= 0 ? Math.sin(g.rtick * 0.1 + pk.seed) * 4 : 0), R41_PROP.kPick, 236, 0, 1); R41_PROPDRAW.pick++; }
        }
        const U = g.r41ultArt;
        if (U) {
          const el = performance.now() - U.t0;
          const FX = frameAssets.r40 && frameAssets.r40.fx[U.name];
          if (el > U.ms || !FX) { if (el > U.ms) g.r41ultArt = null; }
          else if (el >= 0) {
            const u = el / U.ms;
            put(FX.img, U.x, U.z - 150, 0.85 + 0.5 * (1 - (1 - u) * (1 - u)), FX.h / 2, 0, u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 2), U.dir, FX.w, FX.h);
            g.r41ultDrawn = (g.r41ultDrawn || 0) + 1;
          }
        }
      };
      // 아군 필살 컷인(원화 1280×260): 0.6초(36틱) — 가로로 미끄러져 들어와 머물다 빠진다. 원화가 없는 스테이지는 false → 옛 띠 컷인
      const drawR41Cutin = (g) => {
        const nm = R41_CUTIN[R39_CUR_STAGE];
        const im = nm ? r41Img("assets/fx/r41_cutin_" + nm + ".webp") : null;
        if (!im) return false;
        const c = g.cutin;
        if (!c.r41) { c.r41 = true; c.max = 36; c.t = Math.min(c.t, 36); g.r41cutins = (g.r41cutins || 0) + 1; }
        const k = 1 - c.t / c.max;
        const inn = 1 - Math.pow(1 - Math.min(1, k / 0.22), 3);
        const out = k > 0.8 ? (k - 0.8) / 0.2 : 0;
        const w = VIEW_W, h = w * im.height / im.width, y = VIEW_H * 0.5 - h * 0.58;
        const x = (1 - inn) * VIEW_W - out * VIEW_W * 0.9, a = 1 - out;
        const tt = c.title, ult = c.ult, col = c.color, tr = c.trueUlt;
        screenOverlay.push((o) => {
          o.save();
          o.fillStyle = `rgba(2,6,23,${0.5 * a})`;
          o.fillRect(0, 0, VIEW_W, VIEW_H);
          o.globalAlpha = a;
          o.imageSmoothingEnabled = true;
          o.drawImage(im, x, y, w, h);
          drawTextSprite(o, `✦ ${tt} · ${tr ? "진(眞) 각성 오의" : "각성 오의"} ✦`, VIEW_W * 0.5 + x * 0.35, y + h + 18, "900 13px system-ui, sans-serif", 13, tr ? "#fde047" : "#e2e8f0", "#05030a", 4);
          drawTextSprite(o, ult, VIEW_W * 0.5 + x * 0.35, y + h + 44, "900 22px system-ui, sans-serif", 22, col, "#05030a", 5);
          o.restore();
        });
        return true;
      };
      // 보스 경고 배너(원화 1280×260): 0.6초 슬라이드로 들어와 머물다 사라진다 — 화면 겹침일 뿐 입력은 잠그지 않는다
      const drawR41Banner = (g, c) => {
        const B = g.r41banner;
        if (!B) return;
        const el = performance.now() - B.t0;
        if (el > R41_BANNER.ms) { g.r41banner = null; return; }
        const im = r41Img("assets/fx/r41_bossin_" + B.name + ".webp");
        if (!im) return;
        const u = el < R41_BANNER.slide ? 1 - Math.pow(1 - el / R41_BANNER.slide, 3) : 1;
        const out = el > R41_BANNER.ms - 260 ? (el - (R41_BANNER.ms - 260)) / 260 : 0;
        const w = VIEW_W, h = w * im.height / im.width;
        c.save();
        c.globalAlpha = Math.max(0, 1 - out);
        c.imageSmoothingEnabled = true;
        c.drawImage(im, (1 - u) * VIEW_W - out * 140, VIEW_H * 0.24, w, h);
        c.restore();
        g.r41bannerDrawn = (g.r41bannerDrawn || 0) + 1;
      };
      // 1945 최종 사령관: 기갑 대장군의 전투 틀(3페이즈)을 그대로 쓰고 자세 이름만 새 원화로 — 1P 참격 · 돌진 = slash / 2P 제압 사격 = gun / 3P 폭주 = burst
      const r41FinalPose = (f0) => (b, g) => {
        const o = f0(b, g);
        if (R39_CUR_STAGE !== 10 || !r41Has("assets/boss/st11_boss_final1945_idle.webp")) return o;
        const n = o.name;
        o.name = n === "laser360" ? "burst" : n === "smash" ? (b.phase || 0) >= 1 ? "gun" : "slash" : n === "charge" ? "slash" : n === "walk1" ? "walk" : n === "walk2" ? "idle" : n;
        return o;
      };
