      // ═══════════ [R41 P2] 총기 이펙트(렌더 범위): 화약 연기 · 투척물 · 탄도 · 빔 · 총구 화염 — 전부 고정 풀 ═══════════
      const drawR41Gun = (g, S) => {
        const now = performance.now();
        S.save();
        S.lineCap = "round";
        S.lineJoin = "round";
        // 화약 연기(회백색이 퍼지며 위로)
        const SM = R41_SMK;
        S.globalCompositeOperation = "source-over";
        S.fillStyle = "#d6d3d1";
        for (let i = 0; i < SM.length; i++) {
          const k = SM[i];
          if (!k.on) continue;
          const t = now - k.t0;
          if (t >= k.ms) { k.on = false; continue; }
          if (t < 0) continue;
          const u = t / k.ms;
          S.globalAlpha = 0.36 * Math.pow(1 - u, 1.3);
          S.beginPath();
          S.arc(k.x + k.vx * t, k.y + k.vy * t, k.r * (1 + 1.5 * u), 0, TAU);
          S.fill();
        }
        // 투척물: 바닥 그림자 + 몸(화약통 · 수류탄 · 시한폭탄)
        const NL = R41_NADE;
        for (let i = 0; i < NL.length; i++) {
          const n = NL[i];
          if (!n.on) continue;
          const sy = n.z - n.y - 9;
          S.globalAlpha = 0.34 * Math.max(0.25, 1 - n.y / 220);
          S.fillStyle = "#020617";
          S.beginPath();
          S.ellipse(n.x, n.z, 13, 4.5, 0, 0, TAU);
          S.fill();
          S.globalAlpha = 1;
          S.save();
          S.translate(n.x, sy);
          S.rotate(n.rot);
          if (n.kind === "keg") {
            S.fillStyle = "#7c4a1e"; S.fillRect(-11, -9, 22, 18);
            S.fillStyle = "#3f2a12"; S.fillRect(-11, -6, 22, 2.4); S.fillRect(-11, 3.6, 22, 2.4);
            S.strokeStyle = "#1c1208"; S.lineWidth = 1.6; S.strokeRect(-11, -9, 22, 18);
          } else if (n.kind === "time") {
            S.fillStyle = "#1f2937"; S.fillRect(-10, -7, 20, 14);
            S.strokeStyle = "#0b0f1a"; S.lineWidth = 1.6; S.strokeRect(-10, -7, 20, 14);
            S.fillStyle = (n.fuse >> 2) & 1 ? "#ef4444" : "#7f1d1d";
            S.beginPath(); S.arc(0, 0, 3.4, 0, TAU); S.fill();
          } else {
            S.fillStyle = "#1f2937"; S.beginPath(); S.arc(0, 0, 7.5, 0, TAU); S.fill();
            S.fillStyle = "#4b5563"; S.fillRect(-2.5, -11, 5, 5);
          }
          S.restore();
          // 도화선 불씨
          S.globalCompositeOperation = "lighter";
          S.globalAlpha = 0.9;
          S.drawImage(getGlowSprite("#fb923c"), n.x - 9 + Math.sin(n.rot) * 9, sy - 9 - Math.cos(n.rot) * 9, 18, 18);
          S.globalCompositeOperation = "source-over";
        }
        // 탄도(가산): 바깥 빛 + 흰 심
        S.globalCompositeOperation = "lighter";
        const BL = R41_BUL;
        for (let i = 0; i < BL.length; i++) {
          const b = BL[i];
          if (!b.on) continue;
          const len = (b.kind === "pellet" ? 24 : b.kind === "pistol" ? 46 : 62) * Math.min(1, b.age / 2);
          const y1 = b.z - b.y;
          const x0 = b.x - b.dir * len;
          const y0 = y1 - b.vz * (len / Math.abs(b.vx));
          S.globalAlpha = 0.55;
          S.strokeStyle = b.kind === "pistol" ? "#fca5a5" : "#f59e0b";
          S.lineWidth = b.kind === "pellet" ? 3 : 5;
          S.beginPath(); S.moveTo(x0, y0); S.lineTo(b.x, y1); S.stroke();
          S.globalAlpha = 1;
          S.strokeStyle = "#fffbeb";
          S.lineWidth = b.kind === "pellet" ? 1.3 : 2;
          S.beginPath(); S.moveTo(x0 + (b.x - x0) * 0.35, y0 + (y1 - y0) * 0.35); S.lineTo(b.x, y1); S.stroke();
        }
        // 빔(대구경 저격 · 하향 사격 · 필살 탄막)
        const BM = R41_BEAM;
        for (let i = 0; i < BM.length; i++) {
          const b = BM[i];
          if (!b.on) continue;
          const u = (now - b.t0) / b.ms;
          if (u >= 1) { b.on = false; continue; }
          const a = Math.pow(1 - u, 1.5);
          S.strokeStyle = b.col;
          S.globalAlpha = 0.34 * a; S.lineWidth = b.w * 2.3;
          S.beginPath(); S.moveTo(b.x0, b.y0); S.lineTo(b.x1, b.y1); S.stroke();
          S.globalAlpha = 0.75 * a; S.lineWidth = b.w * (1 - 0.5 * u);
          S.beginPath(); S.moveTo(b.x0, b.y0); S.lineTo(b.x1, b.y1); S.stroke();
          S.strokeStyle = "#ffffff";
          S.globalAlpha = a; S.lineWidth = Math.max(1, b.w * 0.34 * (1 - u));
          S.beginPath(); S.moveTo(b.x0, b.y0); S.lineTo(b.x1, b.y1); S.stroke();
        }
        // 총구 화염(앞으로 길게 찢어지는 여섯 갈래)
        const MZ = R41_MUZ;
        for (let i = 0; i < MZ.length; i++) {
          const m = MZ[i];
          if (!m.on) continue;
          const u = (now - m.t0) / m.ms;
          if (u >= 1) { m.on = false; continue; }
          const s = m.s * (1 - 0.35 * u);
          S.globalAlpha = 1 - u;
          S.fillStyle = "#fde047";
          S.beginPath();
          S.moveTo(m.x + m.dir * 46 * s, m.y);
          S.lineTo(m.x + m.dir * 12 * s, m.y - 7 * s);
          S.lineTo(m.x + m.dir * 20 * s, m.y - 22 * s);
          S.lineTo(m.x, m.y - 8 * s);
          S.lineTo(m.x - m.dir * 8 * s, m.y);
          S.lineTo(m.x, m.y + 8 * s);
          S.lineTo(m.x + m.dir * 20 * s, m.y + 22 * s);
          S.lineTo(m.x + m.dir * 12 * s, m.y + 7 * s);
          S.closePath();
          S.fill();
          S.fillStyle = "#ffffff";
          S.beginPath();
          S.ellipse(m.x + m.dir * 8 * s, m.y, 13 * s, 5.5 * s, 0, 0, TAU);
          S.fill();
        }
        S.restore();
        g.r41gunDrawn = (g.r41gunDrawn || 0) + 1;
      };
