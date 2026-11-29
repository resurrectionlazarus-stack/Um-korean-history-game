      // ═══════════ [R41 P1] 달리기 보폭 위상 동기화(렌더 범위) — drawAssetActor 가 달리기 프레임을 그릴 때만 부른다 ═══════════
      const r41RunSync = (S) => {
        const p = gameRef.current.player;
        if (p.state !== "RUN" || p.y > 2 || p.attackTimer > 0 || p.downTimer > 0 || p.flinch > 0 || p.guardTimer > 0) return null;
        const T = (p.stepT || 0) % S.cycle;
        let i = 0;
        while (i < S.t.length - 1 && T >= S.t[i + 1]) i++;
        const h = T % S.half;
        R41_SYNC_OUT.name = S.names[i];
        R41_SYNC_OUT.dx = h < S.stance ? S.amp * (1 - 2 * h / S.stance) : S.amp * (-1 + 2 * c40E((h - S.stance) / (S.half - S.stance)));
        p._r41sync = R41_SYNC_OUT.name;
        return R41_SYNC_OUT;
      };
      // ═══════════ [R41 P1] 대규모 웨이브 렌더 최적화(렌더 범위) ═══════════
      //  원화 몹 · 조연의 발밑 층(접지 그림자 · 공격 예고 고리 · 등장 고리 · 중간보스 오라)을 깊이 정렬 직후 한 번에 그리고 합성은 1회.
      //  전에는 몹마다 저해상도 층을 화면으로 옮겼다(flushLoPart — 25명이면 프레임당 25회 · 헤드리스 실측 30ms/프레임).
      //  몹의 체력바 · 방어 육각 같은 위쪽 층은 다음 합성(주인공 · 보스 · 프레임 끝) 때 함께 올라간다.
      const R41_PRE = { n: 0, crowd: 0, on: (() => { try { return !/(?:^|[?&])r41pre=0(?:&|$)/.test(location.search); } catch (e) { return true; } })() };
      // 군중 정리: 화면에 적이 10명을 넘으면 이름표는 주인공 가까이 · 다친 적만, 체력바는 다친 적 · 정예만(읽히는 화면 + 그리기 비용 ↓)
      const r41TagOn = (en, g) => R41_PRE.crowd <= 10 || en.hp < en.maxHp || Math.abs(en.x - g.player.x) < 200 && Math.abs(en.z - g.player.z) < 80;
      const r41BarOn = (en) => R41_PRE.crowd <= 10 || en.hp < en.maxHp || en.elite || en.isMidBoss;
      const r41UnderPass = (g, entities, eObj, qt) => {
        R41_PRE.n = 0;
        let crowd = 0;
        for (let i = 0; i < entities.length; i++) if (entities[i].k === "E") crowd++;
        R41_PRE.crowd = crowd;
        if (!R41_PRE.on) return 0;
        const sprites = spritesRef.current;
        const SA = frameAssets.r40;
        let n = 0;
        for (let i = 0; i < entities.length; i++) {
          const ent = entities[i];
          if (ent.k === "R4") {
            const o = ent.o;
            if (!SA || o === g.r40jt) continue;
            const up = o.role === "gwak" || o.role === "people";
            const A = up ? (o.role === "gwak" ? SA.props.st07_gwakjaeu : SA.props.st07_uibyeong_a) : SA.props[o.art];
            if (!A) continue;
            const lying = up ? !!o.down : o.pose === "fall" || o.pose === "fallen";
            if (!lying && (up || o.a > 0.4)) drawContactShadow(ctx, o.x, o.z, A.footW, 0);
            o._r41pre = g.rtick;
            n++;
            continue;
          }
          if (ent.k !== "E") continue;
          const en = ent.o;
          const mKey = en.isMidBoss ? en.mid ? en.mid.key : en.mobRole : null;
          const MA = mKey && frameAssets.kinds && frameAssets.kinds[mKey] || null;
          const MB = MA ? null : mobArtOf(en);
          if (!MA && !MB && !(en.unit === "GATLING" && SA && SA.props.st08_gatling)) continue;
          const sheet = en.unit && sprites.units && sprites.units[en.unit] ? sprites.units[en.unit] : en.mid && sprites.midbosses && sprites.midbosses[en.mid.key] ? sprites.midbosses[en.mid.key] : en.mid && sprites.midboss ? sprites.midboss : en.mobRole && sprites.paleo && sprites.paleo[en.mobRole] ? sprites.paleo[en.mobRole] : sprites.enemy;
          const scale = en.mobScale || (en.elite ? 1.3 : 1);
          const shR = sheet.bodyW ? Math.max(26, sheet.bodyW * 0.36) : 36;
          if (en.windupTimer > 0 && en.state !== "DYING") drawWindupRing(en, !!en.isMidBoss);
          if (en.state === "SPAWN") {
            const spawnT = en.stateTimer / 22;
            ctx.save();
            ctx.translate(en.x, en.z);
            ctx.scale(1, 0.36);
            ctx.globalCompositeOperation = "lighter";
            ctx.strokeStyle = eObj.bladeGlow;
            ctx.globalAlpha = spawnT;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 50 * (1.4 - spawnT * 0.4), 0, TAU);
            ctx.stroke();
            ctx.restore();
          }
          drawContactShadow(ctx, en.x, en.z, MA ? MA.footW : (sheet.footW || shR * 1.6) * scale, en.y);
          if (en.mid && en.mid.aura && en.state !== "DYING" && qt < 2) drawMidAura(en, g);
          en._r41pre = g.rtick;
          n++;
        }
        if (n) flushLo();
        R41_PRE.n = n;
        g.r41preN = n;
        return n;
      };
      // ═══════════ [R41 P1] 4층 수묵 테이퍼드 리본 검기 · 먹물 비산 · 바닥 빛 웅덩이 · K.O. HUD(렌더 범위) ═══════════
      //  한 획 = inkOuter(먹 밑선 · 갈필 가장자리) → primary → secondary(바깥 가장자리 쪽 밝은 띠) → core(가산 심지). 280ms.
      //  붓끝(head)은 수명의 42% 안에 다 긋고 꼬리는 늦게 말라 따라온다 — 폭은 꼬리 0 → 붓끝 앞 70%에서 최대 → 붓끝에서 뾰족(테이퍼).
      const R41_RB = { xs: new Float32Array(R41_INK_SEG + 2), ys: new Float32Array(R41_INK_SEG + 2), ws: new Float32Array(R41_INK_SEG + 2), nx: new Float32Array(R41_INK_SEG + 2), ny: new Float32Array(R41_INK_SEG + 2), front: 0 };
      const r41RibbonPts = (g, e, u) => {
        const p = g.player;
        const B = R41_RB;
        const head = 1 - Math.pow(1 - Math.min(1, u / 0.42), 2.2);
        const tail = Math.min(head - 0.04, Math.pow(Math.max(0, (u - 0.16) / 0.84), 1.35));
        const th = e.a0 + (e.a1 - e.a0) * head;
        const tt = e.a0 + (e.a1 - e.a0) * Math.max(0, tail);
        const cx = e.follow ? p.x + e.dir * e.dx : e.x;
        const cy = e.follow ? p.z - p.y - e.h : e.y;
        const N = R41_INK_SEG;
        const cr = Math.cos(e.rot);
        const sr = Math.sin(e.rot);
        let fr = 0;
        for (let i = 0; i <= N; i++) {
          const f = i / N;
          const a = tt + (th - tt) * f;
          const lx = e.rx * Math.cos(a);
          const ly = e.ry * Math.sin(a);
          B.xs[i] = cx + e.dir * (lx * cr - ly * sr);
          B.ys[i] = cy + lx * sr + ly * cr;
          const d = Math.sin(a);
          fr += d;
          B.ws[i] = e.w * (0.42 + 0.29 * (d + 1)) * Math.pow(Math.sin(Math.PI * Math.pow(f, 1.55)), 0.72);
        }
        // 법선은 늘 타원 바깥쪽(중심에서 멀어지는 쪽)을 향하게
        for (let i = 0; i <= N; i++) {
          const i0 = i > 0 ? i - 1 : 0;
          const i1 = i < N ? i + 1 : N;
          const tx = B.xs[i1] - B.xs[i0];
          const ty = B.ys[i1] - B.ys[i0];
          const tl = Math.hypot(tx, ty) || 1;
          let nx = -ty / tl;
          let ny = tx / tl;
          if (nx * (B.xs[i] - cx) + ny * (B.ys[i] - cy) < 0) { nx = -nx; ny = -ny; }
          B.nx[i] = nx;
          B.ny[i] = ny;
        }
        B.front = fr / (N + 1);
        B.cx = cx;
        B.cy = cy;
        return N;
      };
      // 한 붓 폴리곤 — wMul = 폭 배율 · off = 바깥쪽으로 치우침(국소 반폭의 배수) · jit = 갈필 가장자리 흔들림
      const r41RibbonFill = (S, N, wMul, off, jit, seed) => {
        const B = R41_RB;
        S.beginPath();
        for (let i = 0; i <= N; i++) {
          const h = B.ws[i] * 0.5;
          const w = h * wMul * (jit ? 1 + jit * (c40Rnd(i, seed) - 0.5) : 1) + h * off;
          const x = B.xs[i] + B.nx[i] * w;
          const y = B.ys[i] + B.ny[i] * w;
          if (i) S.lineTo(x, y); else S.moveTo(x, y);
        }
        for (let i = N; i >= 0; i--) {
          const h = B.ws[i] * 0.5;
          const w = h * wMul * (jit ? 1 + jit * 0.6 * (c40Rnd(i, seed + 9) - 0.5) : 1) - h * off;
          S.lineTo(B.xs[i] - B.nx[i] * w, B.ys[i] - B.ny[i] * w);
        }
        S.closePath();
        S.fill();
      };
      const drawR41Ink = (g, S) => {
        const now = performance.now();
        const p = g.player;
        let live = 0;
        // ── 바닥 빛 웅덩이(시그니처 · 필살기): 어두운 배경의 바닥을 팔레트 색으로 밝힌다
        const PL = g.r41pool;
        if (PL) {
          const u = (now - PL.t0) / PL.ms;
          if (u >= 1) g.r41pool = null;
          else if (u >= 0) {
            const env = u < 0.12 ? u / 0.12 : Math.pow(1 - (u - 0.12) / 0.88, 1.4);
            const fl = 1 + 0.07 * Math.sin(now * 0.031) + 0.04 * Math.sin(now * 0.083);
            const r = PL.r * (0.72 + 0.28 * Math.min(1, u / 0.2)) * fl;
            S.save();
            S.globalCompositeOperation = "lighter";
            S.globalAlpha = Math.min(1, PL.pal.pool[1] * 2.3 * env);
            S.drawImage(r41PoolSprite(PL.pal), PL.x - r, PL.z - r * 0.2, r * 2, r * 0.4);
            S.restore();
            g.r41poolDrawn = (g.r41poolDrawn || 0) + 1;
          }
        }
        const L = R41_INK;
        S.save();
        S.lineJoin = "round";
        for (let k = 0; k < L.length; k++) {
          const e = L[k];
          if (!e.on) continue;
          const u = (now - e.t0) / e.ms;
          if (u >= 1) { e.on = false; continue; }
          if (u < 0) continue;
          live++;
          const P = e.pal;
          const fade = u < 0.5 ? 1 : Math.max(0, 1 - (u - 0.5) / 0.5);
          const N = r41RibbonPts(g, e, u);
          const B = R41_RB;
          const dep = B.front < -0.35 ? 0.62 : 1; // 몸 뒤로 도는 획은 조금 옅게
          if (e.pool > 0) {
            const pr = e.rx * (0.9 + 0.5 * e.pool);
            S.globalCompositeOperation = "lighter";
            S.globalAlpha = Math.min(1, P.pool[1] * 1.5 * e.pool * fade);
            S.drawImage(r41PoolSprite(P), B.cx - pr, (e.follow ? p.z : B.cy + e.h * 0.9) - pr * 0.17, pr * 2, pr * 0.34);
          }
          // ① 먹 밑선(갈필) — 가장 넓고 거칠다
          S.globalCompositeOperation = "source-over";
          S.fillStyle = P.inkOuter;
          S.globalAlpha = 0.84 * fade * dep;
          r41RibbonFill(S, N, 1.44, 0, 0.55, e.seed);
          // ② 주색
          S.fillStyle = P.primary;
          S.globalAlpha = 0.95 * fade * dep;
          r41RibbonFill(S, N, 1, 0.04, 0.16, e.seed + 3);
          // ③ 보조색 — 바깥 가장자리 쪽으로 치우친 밝은 띠
          S.fillStyle = P.secondary;
          S.globalAlpha = 0.9 * fade * dep;
          r41RibbonFill(S, N, 0.5, 0.3, 0, 0);
          // ④ 심지(가산)
          S.globalCompositeOperation = "lighter";
          S.fillStyle = P.core;
          S.globalAlpha = fade * dep;
          r41RibbonFill(S, N, 0.19, 0.42, 0, 0);
          // 붓끝 섬광(강타 · 피니시)
          if (e.lvl >= 2 && u < 0.5) {
            S.globalAlpha = (1 - u / 0.5) * 0.9;
            const hx = B.xs[N - 2], hy = B.ys[N - 2], hr = e.w * 0.5;
            S.beginPath();
            S.moveTo(hx - hr, hy); S.lineTo(hx, hy - hr * 0.34); S.lineTo(hx + hr, hy); S.lineTo(hx, hy + hr * 0.34);
            S.closePath();
            S.fill();
          }
        }
        // ── 먹물 비산(포물선 · 속도 방향으로 늘어난 방울)
        const SP = R41_SPL;
        let sl = 0;
        S.globalCompositeOperation = "source-over";
        for (let k = 0; k < SP.length; k++) {
          const s = SP[k];
          if (!s.on) continue;
          const t = now - s.t0;
          if (t >= s.ms) { s.on = false; continue; }
          if (t < 0) continue;
          sl++;
          const u = t / s.ms;
          const x = s.x + s.vx * t;
          const vy = s.vy + s.g * t;
          const y = s.y + s.vy * t + 0.5 * s.g * t * t;
          const ang = Math.atan2(vy, s.vx);
          const st = 1 + Math.min(2.2, Math.hypot(s.vx, vy) * 4);
          S.globalAlpha = (1 - u * u) * 0.9;
          S.fillStyle = s.col;
          S.beginPath();
          S.ellipse(x, y, s.r * st * (1 - 0.4 * u), s.r * (1 - 0.5 * u), ang, 0, TAU);
          S.fill();
        }
        // ── 벼락(황룡 · 해모수)
        const BL = R41_BOLT;
        for (let k = 0; k < BL.length; k++) {
          const b = BL[k];
          if (!b.on) continue;
          const u = (now - b.t0) / b.ms;
          if (u >= 1) { b.on = false; continue; }
          const top = b.z - 430;
          S.globalCompositeOperation = "lighter";
          S.lineCap = "round";
          for (let pass = 0; pass < 3; pass++) {
            S.beginPath();
            S.moveTo(b.x + (c40Rnd(0, b.seed) - 0.5) * 120, top);
            for (let i = 1; i <= 7; i++) S.lineTo(b.x + (i === 7 ? 0 : (c40Rnd(i, b.seed) - 0.5) * 70 * (1 - i / 8)), top + (b.z - top) * (i / 7));
            S.globalAlpha = (1 - u) * [0.4, 0.75, 1][pass];
            S.strokeStyle = [b.pal.primary, b.pal.secondary, "#ffffff"][pass];
            S.lineWidth = [15, 7, 2.4][pass] * (1 - 0.5 * u);
            S.stroke();
          }
        }
        // ── 맹호 안광(시그니처)
        const EY = g.r41eyes;
        if (EY) {
          const u = (now - EY.t0) / EY.ms;
          if (u >= 1) g.r41eyes = null;
          else {
            S.globalCompositeOperation = "lighter";
            S.globalAlpha = Math.sin(Math.PI * Math.min(1, u * 1.2)) * 0.95;
            for (let j = 0; j < 2; j++) {
              const ex = EY.x + EY.dir * (j ? 26 : 2), ey = EY.y + (j ? -2 : 0);
              S.fillStyle = EY.pal.secondary;
              S.beginPath(); S.ellipse(ex, ey, 15, 4.4, -0.22 * EY.dir, 0, TAU); S.fill();
              S.fillStyle = "#fffbe6";
              S.beginPath(); S.ellipse(ex, ey, 7, 1.7, -0.22 * EY.dir, 0, TAU); S.fill();
            }
          }
        }
        S.restore();
        R41_STAT.inkLive = live;
        R41_STAT.splatLive = sl;
        if (live) { R41_STAT.drawn += live; g.r41inkDrawn = (g.r41inkDrawn || 0) + live; }
      };
      // ── 화면 오버레이: K.O. 카운터(붓글씨 · 조작 패드 바로 위 오른쪽) · 달성 연출(붉은 먹 섬광) · 필살기 화면 장악
      const R41_KO_FONT = "italic 900 40px 'Gungsuh','GungSeo','Nanum Myeongjo','Batang','Times New Roman',serif";
      const R41_KO_FONT_S = "italic 900 18px 'Gungsuh','GungSeo','Nanum Myeongjo','Batang','Times New Roman',serif";
      const r41Stroke = (c, x0, y0, x1, y1, w) => { // 테이퍼 붓 획(가운데가 굵다)
        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w * 0.5, ny = dx / l * w * 0.5;
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo(x0 + dx * 0.55 + nx * 2, y0 + dy * 0.55 + ny * 2, x1, y1);
        c.quadraticCurveTo(x0 + dx * 0.45 - nx * 2, y0 + dy * 0.45 - ny * 2, x0, y0);
        c.closePath();
        c.fill();
      };
      const drawR41Hud = (g, c) => {
        const now = performance.now();
        // 필살기 화면 장악: 위아래에서 번져 드는 먹 + 화면을 가르는 팔레트 붓 띠
        const U = g.r41ult;
        if (U) {
          const u = (now - U.t0) / U.ms;
          if (u >= 1) g.r41ult = null;
          else {
            const k = u < 0.16 ? u / 0.16 : u > 0.6 ? Math.max(0, 1 - (u - 0.6) / 0.4) : 1;
            const P = U.pal;
            c.save();
            c.fillStyle = P.inkOuter;
            c.globalAlpha = 0.8 * k;
            const hh = VIEW_H * (U.trueUlt ? 0.25 : 0.2) * k;
            c.beginPath();
            c.moveTo(0, 0); c.lineTo(VIEW_W, 0);
            for (let x = VIEW_W; x >= 0; x -= 40) c.lineTo(x, hh + (c40Rnd(x, 3) - 0.5) * 26 * k);
            c.closePath(); c.fill();
            c.beginPath();
            c.moveTo(0, VIEW_H); c.lineTo(VIEW_W, VIEW_H);
            for (let x = VIEW_W; x >= 0; x -= 40) c.lineTo(x, VIEW_H - hh - (c40Rnd(x, 7) - 0.5) * 26 * k);
            c.closePath(); c.fill();
            const sw = Math.min(1, u / 0.26);
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = 0.55 * k;
            c.fillStyle = P.primary;
            r41Stroke(c, -40, VIEW_H * 0.66, -40 + (VIEW_W + 80) * sw, VIEW_H * 0.3, 74);
            c.fillStyle = P.secondary;
            c.globalAlpha = 0.5 * k;
            r41Stroke(c, -40, VIEW_H * 0.7, -40 + (VIEW_W + 80) * sw, VIEW_H * 0.34, 30);
            c.fillStyle = P.core;
            c.globalAlpha = 0.6 * k;
            r41Stroke(c, -40, VIEW_H * 0.68, -40 + (VIEW_W + 80) * sw, VIEW_H * 0.32, 9);
            c.restore();
            g.r41ultDrawn = (g.r41ultDrawn || 0) + 1;
          }
        }
        const n = g.stats ? g.stats.ko || 0 : 0;
        const M = g.r41mile;
        if (!n && !M) return;
        const x = VIEW_W - 20, y = 358;
        if (M) {
          const u = (now - M.t0) / 1200;
          if (u >= 1) g.r41mile = null;
          else {
            const a = u < 0.1 ? u / 0.1 : Math.pow(1 - (u - 0.1) / 0.9, 1.5);
            c.save();
            c.fillStyle = "#b91c1c";
            for (let i = 0; i < 9; i++) {
              const ang = Math.PI + (c40Rnd(i, M.n) - 0.5) * 2.2;
              const len = (150 + c40Rnd(i, M.n + 5) * 260) * Math.min(1, u / 0.14);
              c.globalAlpha = a * (0.5 + 0.4 * c40Rnd(i, M.n + 9));
              r41Stroke(c, x - 70, y - 14, x - 70 + Math.cos(ang) * len, y - 14 + Math.sin(ang) * len * 0.62, 20 + c40Rnd(i, M.n + 2) * 26);
            }
            c.globalAlpha = a;
            c.textAlign = "right"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
            const sc = 1 + 0.5 * Math.pow(1 - Math.min(1, u / 0.16), 2);
            c.translate(x - 8, y - 62); c.rotate(-0.07); c.scale(sc, sc);
            c.font = "italic 900 58px 'Gungsuh','GungSeo','Nanum Myeongjo','Batang','Times New Roman',serif";
            c.lineWidth = 9; c.strokeStyle = "rgba(10,4,6,0.95)"; c.strokeText(M.n + " K.O.!", 0, 0);
            c.fillStyle = "#fee2e2"; c.fillText(M.n + " K.O.!", 0, 0);
            c.restore();
            g.r41mileDrawn = (g.r41mileDrawn || 0) + 1;
          }
        }
        if (!n) return;
        const age = now - (g.r41koT || 0);
        const pop = age < 170 ? 1 + 0.24 * (1 - age / 170) : 1;
        const txt = String(n);
        c.save();
        c.translate(x, y); c.rotate(-0.05); c.scale(pop, pop);
        c.fillStyle = "rgba(8,6,10,0.8)";
        r41Stroke(c, -176, 7, 6, 5, 9);
        c.textAlign = "right"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
        c.font = R41_KO_FONT;
        c.lineWidth = 6; c.strokeStyle = "rgba(8,6,10,0.94)";
        c.strokeText(txt, 0, 0);
        c.fillStyle = n >= 300 ? "#fca5a5" : n >= 100 ? "#fecaca" : "#fff7ed";
        c.fillText(txt, 0, 0);
        const w = c.measureText(txt).width;
        c.font = R41_KO_FONT_S;
        c.lineWidth = 4;
        c.strokeText("K.O.", -w - 9, -3);
        c.fillStyle = "#f43f5e";
        c.fillText("K.O.", -w - 9, -3);
        c.restore();
        g.r41koDrawn = (g.r41koDrawn || 0) + 1;
      };
