    // ═══════════ [R41 P5] P5-F 실플레이 외과 패치(App 범위) ═══════════
    // ── ② 5단(질풍연참 · 피니시) 타격음 = R37 실제 녹음만: 연참 = sfx_sword_slash 연사 · 마무리 = 낮은 sfx_sword_cut_hit(1시대 = sfx_stone_axe_hit 연사 · sfx_stone_axe_heavy)
    //    R31 / R35 합성 WAV(cutFlurry · cutSever · cutHeavy · breath)와 합성 swing / dash 로 떨어지지 않는다 — 녹음이 준비 전이면 조용히 넘어간다.
    const r41fRushOn = () => { const p = gameRef.current.player; return !!(p && p.rush) && !r41Gun(); };
    const r41fRushPlay = (fin, o) => {
      const g = gameRef.current, E = r37(), era1 = g.era === 1, R = R41F_STAT.rush;
      const key = fin ? (era1 ? "sfx_stone_axe_heavy" : "sfx_sword_cut_hit") : (era1 ? "sfx_stone_axe_hit" : "sfx_sword_slash");
      const ok = !!(E && E.play(key, o));
      if (!ok) R.mute++;
      else if (era1) R.axe++;
      else if (fin) R.fin++;
      else R.slash++;
      return ok;
    };
    // rushSlash 의 휘두름(합성 swing / dash 대신): 연참 한 줄기마다 베기 녹음 한 번 · 마지막 줄기는 조금 낮게
    const r41fRushSnd = (k, last) => {
      if (r41Gun()) { sfx(last ? "dash" : "swing"); return; }
      const p = gameRef.current.player;
      if (p.rush) p.rush.snd41 = k;
      r41fRushPlay(false, { v: last ? 1 : 0.85, r: last ? 0.9 : 1 + 0.015 * Math.min(6, k), pan: 0 });
    };
    // r37Hit 의 앞머리: 5단 동안의 적중음 — 같은 줄기에서 이미 베기를 울렸으면 연사는 건너뛰고, 마무리 / 양단 / 강타는 낮은 베기 적중음
    const r41fRushHit = (lv, o, target) => {
      if (lv === "gun" || !r41fRushOn()) return false;
      const g = gameRef.current, p = g.player, fin = !!p._fin || lv === "heavy" || lv === "crush" || lv === "sever";
      const pan = target ? r37Pan(target.x) : 0;
      if (fin) { if (g._r41fFinT !== g.tick) { g._r41fFinT = g.tick; r41fRushPlay(true, { v: 1.1, r: 0.8, pan }); } }
      else if (p.rush.snd41 !== p.rush.k && g._r41fHitT !== g.tick) { g._r41fHitT = g.tick; p.rush.snd41 = p.rush.k; r41fRushPlay(false, { v: 0.8, r: 1.04, pan }); }
      const L = g.r37snd || (g.r37snd = { r37: 0, r35: 0 });
      L.r41f = (L.r41f || 0) + 1;
      return true;
    };
    // ── ⑤ 콤보 해금 배너: 레벨이 먼저 닿아도 격파 문턱 전에는 띄우지 않고, 격파 문턱에서 열릴 때 띄운다(같은 단을 두 번 알리지 않는다)
    const r41fAnnounce = (g, step) => {
      const lv = step === 5 ? R41_COMBO.lv5 : R41_COMBO.lv4;
      const log = g.skillUnlockLog || [];
      for (let i = log.length - 1; i >= 0 && i >= log.length - 4; i--) if (log[i].lv === lv && g.tick - log[i].tick < 8) return;
      g._r41fAnn = 1;
      try { announceSkill(lv); } finally { g._r41fAnn = 0; }
      R41F_STAT.ann.sent++;
    };
    // ── ⑤ 동래성 60초 수성전: 조총 일제 사격 → 60틱 뒤 창칼 일제 돌격(같은 주기로 되풀이) · 압박 표 바꿔 끼우기 신호
    const r41fSiegeTick = (g) => {
      const on = r41fSiegeOn(g);
      R41F_SIEGE_ON.v = on;
      if (!on) return;
      const S = g.r41x.siege, F = R41F_SIEGE, L = g.enemies, p = g.player, ST = R41F_STAT.siege;
      ST.on++;
      if (S.hitCd41 > 0) S.hitCd41--;
      const SH0 = g.mobShots; // 수성 탄막 판정: 공격 · 연참이 주는 무적 프레임(마구 누르기)으로는 못 피한다 — 회피 · 막기 · 쓰러짐 · 피격 직후(40틱)만 지켜 준다
      if (SH0 && SH0.length && !(S.hitCd41 > 0) && p.downTimer <= 0 && p.y < 64 && (p.invincibleTimer <= 0 || p.rush || p.attackTimer > 0)) {
        for (let i = SH0.length - 1; i >= 0; i--) {
          const s = SH0[i]; if (!s.r41f) continue;
          const x0 = s.x - s.vx, lo = Math.min(x0, s.x) - 20, hi = Math.max(x0, s.x) + 20;
          if (p.x < lo || p.x > hi || Math.abs(p.z - s.z) >= 16) continue;
          const inv = p.invincibleTimer; p.invincibleTimer = 0;
          logUnit(g, "hit", s.src);
          const res = hurtPlayer(Math.floor(s.dmg * r40ShotK(g, s, p)), s.label, "#fde047");
          if (res === "parry") r40Reflect(g, s); else p.invincibleTimer = Math.max(p.invincibleTimer, inv);
          spawnSparks(p.x, p.z, s.y, 4, s.vx > 0 ? 1 : -1);
          SH0.splice(i, 1); S.hitCd41 = 40; ST.shotHit = (ST.shotHit || 0) + 1;
          break;
        }
      }
      if (S.t < F.from) return;
      const ph = S.t % F.volley;
      if (ph === F.volley - F.warn) { // 탄막 예고: 한 줄(두 칸)만 비운 조총 일렬 사격 — 그 틈으로 피하거나 막아라
        S.gap41 = Math.floor(Math.random() * (F.lanes - 1));
        S.z41 = Math.max(344 + F.laneGap * 0.5, Math.min(492 - F.laneGap * (F.lanes - 0.5), p.z - F.laneGap * (F.lanes - 1) / 2));
        g.r41alert = g.tick + F.warn + 30;
        addDamagePopup(p.x, p.z, p.y + 170, "조총 일제 사격!", false, "빈 줄로 피하라 · 막아라", 0, "#fca5a5");
      }
      if ((ph === 0 || ph === F.shot2) && S.z41 != null) { // 오른쪽 성벽 → 왼쪽 성벽 순으로 두 번
        const R = ph === 0, SH = g.mobShots || (g.mobShots = []);
        for (let j = 0; j < F.lanes; j++) { if (j === S.gap41 || j === S.gap41 + 1) continue; SH.push({ x: R ? g.cameraX + VIEW_W + 20 : g.cameraX - 20, z: S.z41 + j * F.laneGap, y: 54, vx: R ? -F.shotSpd : F.shotSpd, vz: 0, life: Math.ceil((VIEW_W + 60) / F.shotSpd), dmg: F.shotDmg, kind: "ball", label: "왜군 조총 일제 사격", src: "MID", r41f: 1 }); ST.shots++; }
        sfx("gunRifle");
      }
      if (ph === 0) { // 조총 일제 사격: 원거리 병이 거의 한꺼번에(2 ~ 8틱 사이로 흩어)
        let n = 0;
        for (let i = 0; i < L.length && n < F.volleyN; i++) { const en = L[i]; if (en.state === "DYING" || en.state === "SPAWN" || en.uBusy > 0 || en.charge || r41RoleOf(en) !== "ranged") continue; en.attackCooldown = Math.min(en.attackCooldown || 99, 2 + n % 4 * 2); n++; }
        ST.volley++;
        if (n) { g.r41alert = g.tick + 70; if (ST.volley % 2 === 1) addDamagePopup(p.x, p.z, p.y + 150, "조총 일제 사격!", false, "성벽 아래로 엎드려라", 0, "#fca5a5"); }
      } else if (ph === F.rushLag) { // 창칼 일제 돌격: 근접 · 특수 병이 한꺼번에 덮친다(잠깐 빨라짐)
        let n = 0;
        for (let i = 0; i < L.length && n < F.rushN; i++) { const en = L[i]; if (en.state === "DYING" || en.state === "SPAWN" || en.uBusy > 0 || en.charge || en.isMidBoss) continue; const r = r41RoleOf(en); if (r !== "melee" && r !== "special") continue; en.attackCooldown = Math.min(en.attackCooldown || 99, 3 + n % 5 * 2); if (en.speed && !en.r41fRush) { en.speed *= F.rushSpd; en.r41fRush = 1; } n++; }
        ST.rush++;
        if (n) { g.trauma = Math.max(g.trauma, 0.3); if (ST.rush % 2 === 1) addDamagePopup(p.x, p.z, p.y + 150, "창칼 일제 돌격!", false, "왜군 선봉이 성문으로", 0, "#fca5a5"); }
      }
    };
    // ── ③ 서희 담판 미니게임 바탕: 졸라맨 두 명 대신 원화 r41_seohui_02(서희 · 소손녕 마주 앉은 막사) → 없으면 r41_seohui_01 → 없으면 수묵 바탕(사람 그림 없음)
    const r41fMiniBg = (S, M, now) => {
      const p2 = c41Art("seohui_02"), p1 = c41Art("seohui_01");
      const img = r41Img(p2) || (r41Has(p2) && r40CineArt(p2)) || r41Img(p1) || (r41Has(p1) && r40CineArt(p1)) || null; // 담판 컷씬이 이미 읽은 그림(R41_IMG · 컷씬 캐시)
      if (!img) { // 아직 읽는 중: 처음 2.5초는 검은 화면으로 기다리고(사람 그림이 잠깐 비치지 않게) 그 뒤에는 수묵 바탕
        if (now - (M.t00 || now) < 2500 && r41Has(p2)) { S.fillStyle = "#000"; S.fillRect(0, 0, C40_W, C40_H); M.t00 = M.t00 || now; R41F_STAT.mini.wait = (R41F_STAT.mini.wait || 0) + 1; return false; }
        c41Ink(S, now / 1000, null, null); R41F_STAT.mini.ink++; return false;
      }
      const dt = now - (M.tr || 0);
      const sh = M.phase === "right" ? Math.sin(dt / 40) * 3 * Math.max(0, 1 - dt / 600) : 0;
      const k = Math.max(C40_W / img.width, C40_H / img.height) * 1.02;
      S.drawImage(img, (C40_W - img.width * k) / 2 + sh, (C40_H - img.height * k) / 2 - 8, img.width * k, img.height * k);
      const G = S.createLinearGradient(0, 300, 0, C40_H); // 아래 카드 자리는 먹빛으로 눌러 글자를 살린다
      G.addColorStop(0, "rgba(4,6,10,0)"); G.addColorStop(0.35, "rgba(4,6,10,0.8)"); G.addColorStop(1, "rgba(4,6,10,0.95)");
      S.fillStyle = G; S.fillRect(0, 300, C40_W, C40_H - 300);
      if (M.phase === "wrong") { S.fillStyle = "rgba(127,29,29," + (0.24 * Math.max(0, 1 - dt / 600)).toFixed(3) + ")"; S.fillRect(0, 0, C40_W, C40_H); }
      if (M.phase === "right") c40Disc(S, 260, 200, 220, "#fde68a", 0.14 * Math.max(0, 1 - dt / 900));
      R41F_STAT.mini.art++;
      return true;
    };
