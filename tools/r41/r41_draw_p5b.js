      // ═══════════ [R41 P5] P5-B 통합 마감(렌더 · 루프 범위) — 투석 그리기 · 1945 최종 사령관 전용 패턴 / 연출 / 자세 ═══════════
      // 월드 층(HD 오버레이): 행주산성 백성의 돌 — 바닥 그림자 + 구르는 돌 + 짧은 꼬리
      const drawR41P5b = (g, S) => {
        const L = R41_STONE;
        let n = 0;
        for (let i = 0; i < L.length; i++) {
          const s = L[i];
          if (!s.on) continue;
          n++;
          const sy = s.z - s.y;
          S.save();
          S.globalAlpha = 0.3 * Math.max(0.3, 1 - s.y / 200);
          S.fillStyle = "#020617";
          S.beginPath();
          S.ellipse(s.x, s.z, 11, 3.8, 0, 0, TAU);
          S.fill();
          S.globalAlpha = 0.34;
          S.strokeStyle = "#d6d3d1";
          S.lineWidth = 3;
          S.lineCap = "round";
          S.beginPath();
          S.moveTo(s.x - s.vx * 2.6, sy + s.vy * 2.6);
          S.lineTo(s.x, sy);
          S.stroke();
          S.globalAlpha = 1;
          S.translate(s.x, sy);
          S.rotate(s.rot);
          S.fillStyle = "#57534e";
          S.strokeStyle = "#1c1917";
          S.lineWidth = 1.6;
          S.beginPath();
          for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, r = 8 + 2.6 * c40Rnd(k, s.seed); if (k) S.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.86); else S.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.86); }
          S.closePath();
          S.fill();
          S.stroke();
          S.fillStyle = "#a8a29e";
          S.beginPath();
          S.ellipse(-2, -2.6, 3.2, 1.8, 0.5, 0, TAU);
          S.fill();
          S.restore();
        }
        if (n) R41_STONE_STAT.drawn += n;
      };

      // ── 1945 최종 사령관 전용 패턴(예고 → 판정은 기존 보스 예고 틀을 쓴다 · 모양 / 박자 / 문구 / 연출은 전용)
      //    군도 일섬 = 넓은 부채꼴(패링 가능) · 돌진 베기 = 직선 돌진 · 십자 참격 = 앞 → 13틱 뒤 뒤(엇박자) ·
      //    조준 사격 = 가는 조준선 3발(9틱 간격) · 제압 사격 = 탐조등 추적 · 포격 요청 = 원형 5발 · 흑적 폭주 = 8방 먹빛 파동 + 몸 둘레
      const r41F45Sig = (g, b, p, pat) => {
        if (pat.indexOf("f45") !== 0 || !r41F45On()) return false;
        const enr = b.enraged, B = bossBase(g, b), L = R41_F45.labels;
        const dir = p.x >= b.x ? 1 : -1;
        R41_F45_STAT.sig++;
        R41_F45_STAT.log.push(pat);
        if (R41_F45_STAT.log.length > 24) R41_F45_STAT.log.shift();
        b._f45pat = pat;
        if (pat === "f45slash") {
          b.facing = dir;
          addTele(g, { shape: "cone", x: b.x, z: b.z, dir, r: 270, hz: 74, t: enr ? 22 : 28, dmg: B * 1.15, label: L.f45slash, fx: "f45slash", color: "#f43f5e", parryCue: true });
          sfx("swing", { v: 0.8, r: 0.7 });
        } else if (pat === "f45cross") {
          const t0 = enr ? 24 : 30;
          b.facing = dir;
          addTele(g, { shape: "cone", x: b.x, z: b.z, dir, r: 240, hz: 70, t: t0, dmg: B * 0.95, label: L.f45cross, fx: "f45slash", color: "#f43f5e", parryCue: true });
          addTele(g, { shape: "cone", x: b.x, z: b.z, dir: -dir, r: 240, hz: 70, t: t0 + 13, dmg: B * 0.95, label: L.f45cross, fx: "f45slash", color: "#fb7185" });
          sfx("swing", { v: 0.8, r: 0.62 });
        } else if (pat === "f45dash") {
          const delay = enr ? 26 : 34;
          addTele(g, { shape: "lane", x0: b.x, x1: dir > 0 ? ARENA_R() + 60 : ARENA_L() - 60, z: b.z, hz: 44, t: delay, dir, fx: "none", visualOnly: true, color: "#e11d48" });
          b.chargePending = { dir, t: delay };
          b.facing = dir;
          sfx("swing", { v: 0.7, r: 0.55 });
        } else if (pat === "f45aim") {
          b.facing = dir;
          const base = dir > 0 ? 0 : Math.PI;
          const aim = Math.atan2((p.z - b.z) * 2, Math.abs(p.x - b.x) + 1) * dir;
          const t0 = enr ? 30 : 38;
          for (let k = 0; k < 3; k++) addTele(g, { shape: "ray", x: b.x + dir * 40, z: b.z, ang: base + aim + [0, -0.17, 0.17][k] * dir, len: 720, hw: 20, t: t0 + k * 9, dmg: B * 0.7, label: L.f45aim, fx: "f45shot", color: "#fde047" });
          b.windupTimer = t0;
          sfx("alarm");
        } else if (pat === "f45search") {
          b.search = { x: p.x - b.facing * 140, z: p.z, t: enr ? 84 : 100, lockAt: 44 };
        } else if (pat === "f45shell") {
          for (let k = 0; k < 5; k++) {
            const x = k === 0 ? p.x : clampAX(p.x + rand(-190, 190));
            const z = k === 0 ? p.z : clampZ(p.z + rand(-58, 58));
            addTele(g, { shape: "circle", x, z, r: 60, t: 42 + k * 7, dmg: B * 0.7, label: L.f45shell, fx: "boom", color: "#f97316" });
          }
          b._f45cmd = g.tick + 40;
          sfx("alarm");
        } else if (pat === "f45burst") {
          const off = b.patIdx % 2 * (Math.PI / 8);
          for (let k = 0; k < 8; k++) addTele(g, { shape: "ray", x: b.x, z: b.z, ang: off + k * Math.PI / 4, len: 640, hw: 38, t: 42, dmg: B * 0.9, label: L.f45burst, fx: k === 0 ? "f45burst" : "none", color: "#e11d48" });
          addTele(g, { shape: "circle", x: b.x, z: b.z, r: 150, t: 30, dmg: B * 0.8, label: L.f45burst, fx: "f45core", color: "#7f1d1d" });
          sfx("alarm");
        }
        return true;
      };
      // 예고가 터지는 순간의 연출: 검붉은 먹 참격 · 권총 탄도 · 흑적 먹빛 파동
      const r41F45Fx = (g, b, tl) => {
        const P = R41_F45.pal, now = performance.now();
        R41_F45_STAT.fx++;
        b._f45fx = tl.fx;
        b._f45fxT = g.tick;
        if (tl.fx === "f45slash") {
          const d = tl.dir || b.facing;
          r41InkPush({ follow: false, x: b.x + d * 96, y: b.z - 88, rx: 236, ry: 66, rot: -0.12 * d, a0: Math.PI * 1.08, a1: -0.25, w: 46, dir: d, ms: 340, pool: 1.2, lvl: 3, pal: P }, now);
          r41InkPush({ follow: false, x: b.x + d * 76, y: b.z - 66, rx: 196, ry: 40, rot: 0.2 * d, a0: Math.PI, a1: -0.1, w: 20, dir: d, ms: 300, delay: 50, lvl: 2, pal: P }, now);
          r41Splat(b.x + d * 226, b.z - 84, d, 12, P, 1.5, now);
          spawnDust(b.x + d * 150, b.z, 6, 3.4);
          addTrauma(0.28);
          sfx("dash", { v: 0.7, r: 0.8 });
        } else if (tl.fx === "f45shot") {
          const ca = Math.cos(tl.ang), sa = Math.sin(tl.ang);
          r41Tracer(tl.x, tl.z - 98, tl.x + ca * tl.len, tl.z + sa * tl.len * 0.5 - 58, "#fde68a", 4, 150);
          r40Fx("r40_muzzle_tracer", tl.x + (ca >= 0 ? 16 : -16), tl.z, 98, 0.6, 6, 0, ca >= 0 ? 1 : -1, 1);
          addLight(tl.x, tl.z, 98, 90, "#fde047", 0.9, 6);
          addTrauma(0.12);
          sfx("gunPistol", { v: 0.8 });
        } else if (tl.fx === "f45burst") {
          for (let k = 0; k < 8; k++) {
            const a = tl.ang + k * Math.PI / 4, dx = Math.cos(a) * 300, dy = Math.sin(a) * 150;
            r41InkPush({ follow: false, x: b.x + dx * 0.56, y: b.z - 60 + dy * 0.56, rx: 190, ry: 11, rot: Math.atan2(dy, dx), a0: Math.PI, a1: 0, w: 23, dir: 1, ms: 380, delay: (k % 4) * 18, lvl: k % 2 ? 2 : 3, pal: P }, now);
          }
          r41Splat(b.x, b.z - 90, 1, 12, P, 1.9, now);
          r41Splat(b.x, b.z - 90, -1, 12, P, 1.9, now);
          explode(b.x, b.z, 80, 1.5, "#e11d48");
          g.r41pool = { x: b.x, z: b.z, t0: now, ms: 900, r: 520, pal: P };
          g.flashAlpha = Math.max(g.flashAlpha, 0.3);
          g.flashColor = "#7f1d1d";
          addTrauma(0.5);
          sfx("explosion");
        } else if (tl.fx === "f45core") {
          addShock(b.x, b.z, "#e11d48", tl.r * 1.2, 16);
          spawnDust(b.x, b.z, 8, 4.6);
        }
        return true;
      };
      // 자세: 새 6장(idle · walk · slash · gun · burst · hit)을 전용 패턴에 맞춘다. o0 = 기갑 대장군 틀의 결과(걷기 · 숨쉬기 변형은 그대로 받는다)
      const r41F45Pose = (b, g, o0) => {
        const o = { name: "idle", sx: 1, sy: 1, rot: 0, lift: 0 };
        const tele = g.bossTele || [];
        let slash = false, gun = false, burst = false;
        for (let i = 0; i < tele.length; i++) {
          const f = tele[i].fx;
          if (f === "f45slash") slash = true;
          else if (f === "f45shot") gun = true;
          else if (f === "f45burst" || f === "f45core") burst = true;
        }
        const since = g.tick - (b._f45fxT != null ? b._f45fxT : -999), fx = b._f45fx;
        const breaking = b.phaseInv > FINAL_PHASE_INV - 30;
        if (b.dying || b.hitStun > 10) o.name = "hit";
        else if (breaking) { o.name = (b.phase || 0) >= 3 ? "burst" : "hit"; }
        else if (b.quizTriggered) { o.name = "hit"; o.rot = 0.05; o.sy = 0.95; o.sx = 1.02; }
        else if (b.charge) { o.name = "slash"; o.rot = 0.06; o.lift = Math.abs(Math.sin(g.rtick * 0.5)) * 3; }
        else if (since < 18 && fx === "f45slash") { const k = 1 - since / 18; o.name = "slash"; o.sx = 1 + 0.04 * k; o.sy = 1 - 0.04 * k; o.rot = 0.05 * k; }
        else if (since < 28 && fx === "f45burst") { o.name = "burst"; o.sx = 1 + 0.02 * Math.sin(g.rtick * 1.4); }
        else if (since < 9 && fx === "f45shot") { o.name = "gun"; o.rot = -0.04 * (1 - since / 9); }
        else if (gun || b.search && b.search.t > 0 || b._f45cmd > g.tick) { o.name = "gun"; o.sx = 1 + 0.006 * Math.sin(g.rtick * 1.7); }
        else if (burst) { o.name = "burst"; o.sy = 1.02; o.rot = -0.03; }
        else if (slash || b.chargePending) { o.rot = -0.08; o.sy = 1.03; }
        else if (b.windupTimer > 0) { o.rot = -0.05 * Math.min(1, (26 - b.windupTimer) / 10); o.sy = 1.03; }
        else {
          const n = o0.name;
          o.name = n === "walk1" ? "walk" : n === "walk2" || n === "charge" || n === "smash" || n === "laser360" ? "idle" : n;
          o.sx = o0.sx; o.sy = o0.sy; o.rot = o0.rot; o.lift = o0.lift;
        }
        R41_F45_STAT.pose[o.name] = (R41_F45_STAT.pose[o.name] || 0) + 1;
        return o;
      };
