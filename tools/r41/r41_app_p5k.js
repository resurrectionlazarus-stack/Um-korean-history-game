    // ═══════════ [R41 P5] P5-K 그랜드 피날레 마감 — App 범위 ═══════════
    // 타격음 가로채기(applyDamageToEnemy 의 소리 자리 맨 앞): 일반 근접 타격 = sfx_sword_cut_hit(콤보 피치 · 강타 = 낮고 크게) · 1시대 = 돌도끼(hit · heavy) ·
    //  정면 방패 막기(r39PreHit 가 _r41kBlk 표시) = 쇠 울림 · 총탄(gun) · 5단 질풍연참(r41fRushHit) · 녹음 엔진이 없을 때는 옛 길(false)
    const r41kHit = (g, target, o) => {
      if (R41K_SND_OFF || g._r31gun || r41fRushOn()) { R41K_STAT.hit.skip++; return false; }
      if (target._r41kBlk === g.tick) { sfx("guardShield"); R41K_STAT.hit.metal++; return true; }
      const E = r37();
      if (!E) return false;
      const pan = r37Pan(target.x), era1 = g.era === 1;
      const heavy = o.counter || o.cs >= o.lastStep || o.hitCount >= 2;
      const combo = Math.min(8, g.stats.combo || 0);
      const key = era1 ? heavy ? "sfx_stone_axe_heavy" : "sfx_stone_axe_hit" : "sfx_sword_cut_hit";
      const v = (heavy ? 1.04 : 0.84 + o.cs * 0.04) * (o.big ? 1.08 : 1);
      const r = (heavy ? 0.9 : 1.05 - o.cs * 0.02) * (1 + combo * 0.012) * (o.big ? 0.95 : 1);
      if (!E.play(key, { pan, v, r, maxv: 3 })) return false;
      if (era1) R41K_STAT.hit.axe++; else R41K_STAT.hit.cut++;
      if (!era1 && !target.mobRole && Math.random() < 0.3 && E.play("sfx_enemy_katana_hurt", { pan, v: 0.4, d: 0.02 })) R41K_STAT.hit.hurt++;
      return true;
    };
    // 어퍼 · 돌진 발동 = 밝은 칼바람 겹(whooshBlade + sfx_sword_slash 둘) — 폭발 '뚱' · 숨결 '뚭'은 r41kQ 로 끈다
    const r41kSkillSnd = (g, kind, p, evo) => {
      if (R41K_SND_OFF) { if (kind === "dash") sfx("dash"); return; }
      const E = r37(), pan = r37Pan(p.x);
      R41K_STAT.skill[kind]++;
      if (kind === "dash") {
        sfx("whooshBlade", { v: 1, r: 0.94 });
        if (E) E.play("sfx_sword_slash", { pan, v: 0.95, r: 1.08, maxv: 3 });
        if (E && evo) { E.play("sfx_sword_slash", { pan, v: 0.8, r: 1.24, d: 0.09, maxv: 3 }); R41K_STAT.skill.evo++; }
      } else {
        sfx("whooshBlade", { v: 1, r: 1.06 });
        if (E) { E.play("sfx_sword_slash", { pan, v: 1, r: 1.14, d: 0.02, maxv: 3 }); E.play("sfx_sword_slash", { pan, v: 0.78, r: 1.3, d: 0.11, maxv: 3 }); }
      }
    };
    // 기술 해금 · 진화(어퍼 · 돌진 진화 · 피니시 …) = 밝은 칼 울림(옛 낮은 북 thudHeavy 0.56배 '뚱' 대신)
    const r41kUnlockSnd = (g, U) => {
      if (R41K_SND_OFF) return false;
      const E = r37();
      R41K_STAT.skill.unlock++;
      sfx("whooshBlade", { v: 0.9, r: 1.12 });
      if (E) { E.play("sfx_sword_slash", { v: 0.85, r: 1.2, d: 0.04, maxv: 3 }); E.play("sfx_sword_cut_hit", { v: 0.7, r: 1.18, d: 0.16, maxv: 3 }); }
      return true;
    };
    // 아이폰 가로 상단 캡슐(모바일만): 「1-1 · 구석기 ♥♥♥」
    const r41kCap = (hud, stUi, era) => {
      if (!R41J_MOBILE.on) return null;
      const Z = r39ZoneLabels(stUi) || [], zo = Z.length ? Z[Math.max(0, Math.min(Z.length - 1, hud.zone | 0))] : null;
      const code = era === 1 ? getSeokjangriStageConfig(hud.zone).code : null;
      const n = Math.max(0, Math.min(3, hud.lives | 0));
      R41K_STAT.hdr++;
      return React.createElement("span", { className: "r41k-cap", "data-r41k-cap": "1", "data-testid": "hdr-cap" },
        React.createElement("b", null, r41kNo(era, hud.zone, stUi, code)),
        zo ? React.createElement("span", { className: "r41k-zn" }, "· ", r41kShort(zo.name)) : null,
        React.createElement("span", { className: "r41k-hp", "aria-label": "목숨 " + hud.lives }, "♥".repeat(n), React.createElement("i", null, "♥".repeat(3 - n))));
    };
    // 타이틀 난이도 칩
    const r41kModeChip = (M) => React.createElement("div", { className: "r41k-mode", "data-r41k-mode": M.key }, M.key === "musou" ? "무쌍 (쉬움·통쾌)" : M.key === "jeongsa" ? "정사 (표준·도전)" : M.tag || "");
    // 아이템 아이콘: 🔫(아이폰 초록 물총) → 건메탈 권총 원화
    const r41kIc = (ic) => {
      const u = R41K_ICO[ic];
      if (u && r41Has(u)) { R41K_STAT.ico++; return React.createElement("img", { src: u, alt: "", className: "r41k-ico", "data-r41k-ico": "pistol" }); }
      return React.createElement("span", null, ic);
    };
