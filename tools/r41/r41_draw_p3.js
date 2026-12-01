      // ═══════════ [R41 P3] 그리기(렌더 범위): 6자세 지휘관 최종 보스 · 원화가 아직 없는 아군의 먹 실루엣 · 호랑이 오라 · 수성전 HUD ═══════════
      // 6자세(idle / walk1 / walk2 / cone / volley 또는 bombard / hit) 지휘관을 최종 보스로 — 우키타 히데이에(임진왜란) · 미군 상륙 부대 지휘관(신미양요)
      const r41WajangBossPose = (b, g) => {
        const o = { name: "idle", sx: 1, sy: 1, rot: 0, lift: 0 };
        const F = b._gaitA ? b._gaitA.frames : null;
        const fire = F && F.volley ? "volley" : F && F.bombard ? "bombard" : "cone";
        const cmd = g.bossTele && g.bossTele.some((t) => t.fx === "arrows" || t.fx === "boom");
        if (b.dying || b.hitStun > 10 || b.stunT > 0) o.name = "hit";
        else if (b.charge) { o.name = "cone"; o.rot = 0.05; }
        else if (b.chargePending) { o.rot = -0.07; o.sy = 1.03; }
        else if (cmd) { o.name = fire; o.sy = 1 + 8e-3 * Math.sin(g.rtick * 0.7); }
        else if (b.atkAnim > 0) { o.name = "cone"; const k = b.atkAnim / 20; o.sx = 1 + 0.03 * k; o.sy = 1 - 0.05 * k; }
        else if (b.windupTimer > 0) { o.rot = -0.05; o.sy = 1.03; }
        else if (b.moving) bigWalk(o, b);
        else breathe(o, g.rtick, 0.05, 0.01);
        return o;
      };
      const r41Horse = (S, x, y, s, col) => { // 달리는 말(먹 실루엣) — 신기군
        S.save();
        S.translate(x, y);
        S.scale(s, s);
        S.fillStyle = col;
        S.strokeStyle = col;
        S.lineCap = "round";
        S.beginPath(); S.ellipse(0, -44, 40, 15, -0.04, 0, TAU); S.fill();
        S.beginPath(); S.moveTo(28, -52); S.lineTo(52, -84); S.lineTo(66, -78); S.lineTo(44, -44); S.closePath(); S.fill();
        S.beginPath(); S.ellipse(62, -84, 13, 7, 0.5, 0, TAU); S.fill();
        S.lineWidth = 6;
        S.beginPath(); S.moveTo(26, -38); S.lineTo(52, -8); S.moveTo(16, -36); S.lineTo(2, -2); S.moveTo(-24, -38); S.lineTo(-50, -10); S.moveTo(-30, -36); S.lineTo(-22, -2); S.stroke();
        S.lineWidth = 4;
        S.beginPath(); S.moveTo(-38, -50); S.quadraticCurveTo(-64, -54, -70, -30); S.stroke();
        S.restore();
      };
      const drawR41P3 = (g, S) => {
        const X = g.r41x;
        if (!X) return;
        const L = g.r40ents;
        const SA = frameAssets.r40;
        const vL = g.cameraX - 90, vR = g.cameraX + VIEW_W + 90;
        if (L) for (let i = 0; i < L.length; i++) {
          const e = L[i];
          if (!(e.r41 || e.r41was) || e.x < vL || e.x > vR) continue;
          const has = SA && (SA.props[e.art] || r41EntArt(SA, e));
          if (!has) { // 원화가 아직 없다(예약 원화 · 읽는 중) → 먹 실루엣
            const f = e.K && e.K.fig || ["#111827", "#e5e7eb", null, null];
            const down = e.role === "down";
            S.save();
            S.globalAlpha = Math.max(0, Math.min(1, e.a));
            if (!down) { S.fillStyle = "rgba(0,0,0,0.3)"; S.beginPath(); S.ellipse(e.x, e.z + 2, 20, 6, 0, 0, TAU); S.fill(); }
            c40Fig(S, e.x, e.z - (down ? 0 : e.lift || 0), 1.3, figO(e.flash > 0 ? "#f8fafc" : f[0], f[1], f[2], f[3], down ? "fall" : e.cheer > 0 ? "arms" : e.atk > 0 ? "spear" : e.mv ? "run" : "stand", true, e.face < 0));
            S.restore();
            if (e.name && !down) { S.save(); S.font = "900 12px 'Pretendard','Noto Sans KR',sans-serif"; S.textAlign = "center"; S.lineWidth = 3; S.strokeStyle = "#090d16"; S.strokeText(e.name, e.x, e.z - 126); S.fillStyle = "#fde68a"; S.fillText(e.name, e.x, e.z - 126); S.restore(); }
            g.r41figDrawn = (g.r41figDrawn || 0) + 1;
          }
          if (e.r41 && !e.immortal && e.hp0 > 0 && e.hp < e.hp0) { // 맞은 아군의 남은 목숨(눈금)
            S.save();
            for (let k = 0; k < e.hp0; k++) { S.fillStyle = k < e.hp ? "#86efac" : "#3f1d1d"; S.fillRect(e.x - e.hp0 * 5 + k * 10, e.z - 118, 8, 4); }
            S.restore();
          }
          if (e.aura && e.r41) { // 견훤 — 호랑이 기운
            S.save();
            S.globalCompositeOperation = "lighter";
            S.globalAlpha = 0.2 + 0.08 * Math.sin(g.rtick * 0.12);
            S.drawImage(getGlowSprite("#f59e0b"), e.x - 96, e.z - 220, 192, 240);
            S.strokeStyle = "#fdba74";
            S.lineWidth = 3;
            S.lineCap = "round";
            for (let k = 0; k < 3; k++) {
              const ph = g.rtick * 0.09 + k * 2.1;
              S.globalAlpha = 0.24 + 0.2 * Math.sin(ph);
              S.beginPath();
              S.arc(e.x, e.z - 84, 62 + k * 12, -0.9 + Math.sin(ph) * 0.3, 0.2 + Math.sin(ph) * 0.3);
              S.stroke();
              S.beginPath();
              S.arc(e.x, e.z - 84, 62 + k * 12, Math.PI - 0.2 + Math.sin(ph) * 0.3, Math.PI + 0.9 + Math.sin(ph) * 0.3);
              S.stroke();
            }
            S.restore();
          }
        }
        const T = X.tiger; // 고창의 맹호 견훤 — 눈 광원(붉은 두 점 + 잔상)
        if (T && T.state !== "DYING" && T.hp > 0 && T.x > vL && T.x < vR) {
          const hy = T.z - T.y - (T._gaitA ? T._gaitA.topH * 0.86 : 150);
          const hx = T.x + T.facing * 16;
          S.save();
          S.globalCompositeOperation = "lighter";
          const pu = 0.75 + 0.25 * Math.sin(g.rtick * 0.3);
          for (let k = 0; k < 2; k++) {
            const ex = hx + (k ? 9 : -5) * T.facing;
            S.globalAlpha = 0.9 * pu;
            S.drawImage(getGlowSprite("#e11d48"), ex - 11, hy - 11, 22, 22);
            S.globalAlpha = pu;
            S.drawImage(getGlowSprite("#fff1f2"), ex - 4, hy - 4, 8, 8);
            S.strokeStyle = "#f59e0b";
            S.lineWidth = 2;
            S.globalAlpha = 0.5 * pu;
            S.beginPath();
            S.moveTo(ex, hy);
            S.lineTo(ex - T.facing * (16 + 6 * Math.sin(g.rtick * 0.4 + k)), hy - 3);
            S.stroke();
          }
          S.restore();
        }
        const SW = g.r41sweep; // 별무반 신기군 돌격
        if (SW) {
          for (let k = 0; k < 3; k++) {
            const x = SW.x - k * 86, z = SW.z + (k - 1) * 34;
            const bob = Math.sin(g.rtick * 0.9 + k) * 4;
            S.fillStyle = "rgba(0,0,0,0.3)";
            S.beginPath(); S.ellipse(x, z + 2, 46, 9, 0, 0, TAU); S.fill();
            r41Horse(S, x, z + bob, 1.05, "#0b1220");
            c40Fig(S, x - 4, z - 44 + bob, 0.95, figO("#0b1220", "#1d4ed8", "helmet", null, "spear", true, false));
          }
        }
        const V = g.r41volleyFx; // 북로군정서 측면 일제사격의 총구 섬광
        if (V) {
          const u = (performance.now() - V.t0) / V.ms;
          if (u >= 1) g.r41volleyFx = null;
          else {
            S.save();
            S.globalCompositeOperation = "lighter";
            for (let k = 0; k < 6; k++) {
              const a = Math.max(0, 1 - Math.abs(u * 6 - k) * 0.9);
              if (a <= 0) continue;
              S.globalAlpha = a;
              S.drawImage(getGlowSprite("#fde68a"), V.x0 - 22 + (k % 2) * 10 * V.side, 268 + k * 9 - 22, 44, 44);
            }
            S.restore();
          }
        }
      };
      // 화면 고정 HUD: 동래성 수성 남은 시간 · 스테이지 버프(강동 6주 가호)
      const drawR41P3Hud = (g, c) => {
        const X = g.r41x;
        const S = X && X.siege;
        if (S && S.phase === "run" && g.zoneIdx === 0 && g.zoneState === "LOCKED") {
          const left = Math.max(0, Math.ceil((S.max - S.t) / 60));
          const warn = left <= 10;
          const A = g.r41al || { falls: 0 };
          c.save();
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.lineJoin = "round";
          c.font = "900 15px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
          c.lineWidth = 4;
          c.strokeStyle = "rgba(2,6,23,0.9)";
          c.strokeText("동래성 사수 — 버텨라", VIEW_W / 2, 106);
          c.fillStyle = "#fecaca";
          c.fillText("동래성 사수 — 버텨라", VIEW_W / 2, 106);
          c.font = "900 " + (warn ? 40 + 4 * Math.abs(Math.sin(g.rtick * 0.2)) : 34) + "px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
          c.lineWidth = 6;
          const txt = "0:" + String(left).padStart(2, "0");
          c.strokeText(txt, VIEW_W / 2, 138);
          c.fillStyle = warn ? "#f87171" : "#f8fafc";
          c.fillText(txt, VIEW_W / 2, 138);
          c.font = "800 12px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
          c.lineWidth = 3;
          c.strokeText("쓰러진 군민 " + A.falls, VIEW_W / 2, 164);
          c.fillStyle = "#cbd5e1";
          c.fillText("쓰러진 군민 " + A.falls, VIEW_W / 2, 164);
          c.restore();
          g.r41siegeHud = (g.r41siegeHud || 0) + 1;
        }
        if (R41_BUFF && R41_BUFF.slot === r41Slot(R39_CUR_STAGE)) {
          c.save();
          c.textAlign = "left";
          c.textBaseline = "middle";
          c.lineJoin = "round";
          c.font = "900 12px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
          c.lineWidth = 3;
          c.strokeStyle = "rgba(2,6,23,0.9)";
          const t = "🛡 " + R41_BUFF.name + " · 피해 −15% · 공격 +10%";
          c.strokeText(t, 18, 128);
          c.fillStyle = "#bae6fd";
          c.fillText(t, 18, 128);
          c.restore();
        }
      };
