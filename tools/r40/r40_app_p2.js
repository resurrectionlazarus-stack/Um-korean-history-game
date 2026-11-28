    // ═══════════ [R40 P2] 성물 12종 전투 효과 · 역사의 갈림길(App 범위) ═══════════
    const r40EachNear = (g, x, z, rx, rz, fn) => { // 사건 때만 부른다(패링 · 폭발) — 매 틱 경로 아님
      for (let i = 0; i < g.enemies.length; i++) {
        const en = g.enemies[i];
        if (en.state === "DYING" || en.state === "SPAWN") continue;
        if (Math.abs(en.x - x) < rx && Math.abs(en.z - z) < rz) fn(en);
      }
      if (g.bossActive && g.boss && !g.boss.dying && Math.abs(g.boss.x - x) < rx + 40) fn(g.boss);
    };
    // (3) 팔주령 — 저스트 패링 때 주변 220px 번개 충격파
    const r40OnParry = (g, p) => {
      if (!r40Has("bell")) return;
      r40Cnt(g, "bell");
      r40EachNear(g, p.x, p.z, 220, 110, (en) => applyDamageToEnemy(en, 1.1, 6, 5, 1, true, en.x >= p.x ? 1 : -1));
      addShock(p.x, p.z, "#7dd3fc", 220, 18);
      r38Hfx(23, p.x, p.z, 420, 1, 0, 2.2, "#7dd3fc", 0);
      addLight(p.x, p.z, p.y + 60, 220, "#7dd3fc", 0.9, 16);
      addDamagePopup(p.x, p.z, p.y + 122, "팔주령 번개!", true, "주변 220px 충격파", 0, "#7dd3fc");
      sfx("explosion", { v: 0.55 });
    };
    // (2) 빗살무늬 토기 — 15명 처치마다 체력 8% · 갈림길(청산리) 처치 각성
    const r40OnKill = (g, en) => {
      const st = g.stats;
      g.r40kills = (g.r40kills || 0) + 1;
      if (r40Has("pottery") && g.r40kills % 15 === 0 && st.hp > 0) {
        const heal = Math.round(st.maxHp * 0.08);
        st.hp = Math.min(st.maxHp, st.hp + heal);
        r40Cnt(g, "pottery");
        addDamagePopup(g.player.x, g.player.z, g.player.y + 104, "+" + heal, false, "빗살무늬 토기", 0, "#86efac");
        sfx("heal");
      }
      if (R40_BR && R40_BR.ultOnKill) st.ult = Math.min(100, st.ult + R40_BR.ultOnKill);
    };
    // 투사체 저스트 패링 = 반사(기본 기믹) · (7) 해동성국의 인장 — 반사 피해 ×2.0 · 각성 +15
    const r40Reflect = (g, s) => {
      const p = g.player;
      const dir = s.vx > 0 ? -1 : 1; // 쏜 쪽으로 되돌린다
      const k = r40Has("balhae") ? 2 : 1;
      g.projectiles.push({ x: p.x + dir * 44, z: p.z, y: s.y || 54, vx: dir * 24, facing: dir, eraNum: g.era, color1: "#fde047", color2: "#f59e0b", size: s.cannon ? 58 : 40, wz: 1.8, dmgRatio: (s.cannon ? 2.4 : 1.6) * k, hitCount: 1, life: 46, r40ref: k });
      r40Cnt(g, "reflect");
      if (k > 1) {
        g.stats.ult = Math.min(100, g.stats.ult + 15);
        r40Cnt(g, "balhae");
      }
      addDamagePopup(p.x, p.z, p.y + 76, "반사!", true, k > 1 ? "해동성국의 인장 ×2 · 각성 +15" : "투사체 패링", 0, "#fde047");
    };
    // (8) 팔만대장경 호부 — 구역당 1회 피격 무효
    const r40ShieldBlock = (g, p) => {
      if (!r40Has("tripitaka")) return false;
      const key = R39_CUR_STAGE * 10 + g.zoneIdx;
      if (g.r40shieldKey === key) return false;
      g.r40shieldKey = key;
      p.invincibleTimer = Math.max(p.invincibleTimer, 40);
      r40Cnt(g, "tripitaka");
      addDamagePopup(p.x, p.z, p.y + 60, "호부 보호막!", true, "구역당 1회 피격 무효", 0, "#fcd34d");
      addShock(p.x, p.z, "#fcd34d", 120, 14);
      sfx("guardUp");
      return true;
    };
    // (9) 화통도감 화약통 — 돌진 경로에 지연 폭발 지뢰 2개 · (6) 화랑의 맹세 — 돌진 잔상 추가 타격
    const r40OnDash = (g, p) => {
      const x0 = p.x, z0 = p.z, f = p.facing;
      if (r40Has("hwatong")) {
        const M = g.r40mines || (g.r40mines = []);
        M.push({ x: clamp(x0 + f * 90, 60, WORLD_WIDTH - 60), z: z0, t: 46 }, { x: clamp(x0 + f * 200, 60, WORLD_WIDTH - 60), z: z0, t: 58 });
        r40Cnt(g, "mine", 2);
      }
      if (r40Has("hwarang")) addTimer(12, () => r40DashEcho(x0, z0, f));
    };
    const r40DashEcho = (x0, z0, f) => {
      const g = gameRef.current;
      const p = g.player;
      let n = 0;
      for (let i = 0; i < g.enemies.length; i++) {
        const en = g.enemies[i];
        if (en.state === "DYING" || en.state === "SPAWN") continue;
        const dx = (en.x - x0) * f;
        if (dx > -30 && dx < 320 && Math.abs(en.z - z0) < 72) {
          applyDamageToEnemy(en, 0.7, 5, 3, 1, false, f);
          n++;
        }
      }
      if (g.bossActive && g.boss && !g.boss.dying) {
        const dx = (g.boss.x - x0) * f;
        if (dx > -40 && dx < 340) {
          applyDamageToEnemy(g.boss, 0.7, 2, 2, 1, false, f);
          n++;
        }
      }
      for (let i = 0; i < 4; i++) p.ghosts.push({ x: x0 + f * i * 72, z: z0, y: 0, facing: f, anim: "run", fi: i % 6, name: "run", alpha: 0.62 - i * 0.1 });
      pushSlashFx(x0 + f * 150, z0 - 56, 0.08, f, { len: 300, w: 4, dur: 220, sparks: 3 });
      r40Cnt(g, "hwarang");
      g.r40echoHits = (g.r40echoHits || 0) + n;
    };
    const r40MineBoom = (g, m) => {
      explode(m.x, m.z, 24, 1.5, "#fb923c");
      r40EachNear(g, m.x, m.z, 120, 74, (en) => applyDamageToEnemy(en, 1.5, 9, 8, 1, false, en.x >= m.x ? 1 : -1));
      addTrauma(0.2);
      sfx("bombBlast", { v: 0.6 });
      r40Cnt(g, "mineBoom");
    };
    // (10) 행주 화차 신기전 — 4타 피니시 · 어퍼 때 유도 불화살 3발(갈림길 행주: 피니시 +1)
    const r40FireArrows = (g, p, n) => {
      if (n <= 0 || syncRef.current.gameState !== "PLAYING") return;
      const A = g.r40arrows || (g.r40arrows = []);
      const cand = [];
      for (let i = 0; i < g.enemies.length; i++) {
        const en = g.enemies[i];
        if (en.state !== "DYING" && en.state !== "SPAWN" && Math.abs(en.x - p.x) < 640) cand.push(en);
      }
      if (g.bossActive && g.boss && !g.boss.dying) cand.push(g.boss);
      cand.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      for (let i = 0; i < n; i++) A.push({ x: p.x + p.facing * 20, z: p.z + (i - (n - 1) / 2) * 16, y: p.y + 70 + i * 8, dir: p.facing, target: cand.length ? cand[i % cand.length] : null, life: 64 });
      r40Cnt(g, "arrows", n);
      sfx("shot", { v: 0.7 });
    };
    const r40OnFinisher = (g, p) => {
      const n = (r40Has("hwacha") ? 3 : 0) + (R40_BR && R40_BR.arrowFin ? R40_BR.arrowFin : 0);
      if (n) addTimer(5, () => r40FireArrows(gameRef.current, gameRef.current.player, n));
    };
    const r40OnUpper = (g, p) => {
      if (r40Has("hwacha")) addTimer(8, () => r40FireArrows(gameRef.current, gameRef.current.player, 3));
    };
    // (4) 비파형 동검 — 공중 공격 2 · 3타마다 관통 검기
    const r40AirWave = (g, p) => {
      const eObj = eraObjOf();
      g.projectiles.push({ x: p.x + p.facing * 40, z: p.z, y: Math.max(24, p.y * 0.5), vx: p.facing * 20, facing: p.facing, eraNum: g.era, color1: eObj.trailMid, color2: eObj.trailOuter, size: 50, dmgRatio: 0.9, hitCount: 1, life: 34, hitIds: [], pierce: 5, r40wave: true });
      r40Cnt(g, "bipa");
    };
    // 매 PLAYING 틱 — 지뢰 · 불화살(배열을 그 자리에서 돌린다 · 할당 없음)
    const r40TickP2 = (g) => {
      const M = g.r40mines;
      if (M && M.length) for (let i = M.length - 1; i >= 0; i--) {
        const m = M[i];
        if (--m.t > 0) continue;
        M.splice(i, 1);
        r40MineBoom(g, m);
      }
      const A = g.r40arrows;
      if (A && A.length) for (let i = A.length - 1; i >= 0; i--) {
        const a = A[i];
        const T = a.target;
        if (T && T.hp > 0 && T.state !== "DYING" && (T !== g.boss || g.bossActive && g.boss === T)) {
          a.x += (T.x - a.x) * 0.16;
          a.z += (T.z - a.z) * 0.16;
          a.y += ((T.y || 0) + 48 - a.y) * 0.16;
          if (Math.abs(T.x - a.x) < 40 && Math.abs(T.z - a.z) < 36) {
            applyDamageToEnemy(T, 0.85, 4, 3, 1, false, a.dir);
            spawnHitSpark(a.x, a.z, a.y, false);
            r40Cnt(g, "arrowHit");
            A.splice(i, 1);
            continue;
          }
        } else a.x += a.dir * 14;
        if (--a.life <= 0) A.splice(i, 1);
      }
    };
    // 갈림길(9A 봉오동) — 구역 돌입 뒤 매복: 화면의 적 전부 경직
    const r40OnEngage = (g, zi) => {
      if (!(R40_BR && R40_BR.ambush)) return;
      const T = R40_BR.ambush;
      addTimer(72, () => {
        const gg = gameRef.current;
        let n = 0;
        for (let i = 0; i < gg.enemies.length; i++) {
          const en = gg.enemies[i];
          if (en.state === "DYING") continue;
          en.hitStun = Math.max(en.hitStun || 0, T);
          en.windupTimer = 0;
          n++;
        }
        if (n) {
          addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 126, "매복 성공!", true, "적 " + n + "명 2.5초 경직", 0, "#a7f3d0");
          sfx("warHorn", { r: 1.1, v: 0.8 });
          gg.r40ambush = (gg.r40ambush || 0) + n;
        }
      });
    };
    // ── 역사의 갈림길
    const r40BranchApply = (g, i, auto) => {
      const B = R40_BRANCHES[R39_CUR_STAGE];
      if (!B) return null;
      const C = i === 1 ? B.b : B.a;
      (g.r40branch || (g.r40branch = {}))[R39_CUR_STAGE] = C.key;
      R40_BR = C.fx;
      g.r40brName = C.name;
      g.r40brShort = C.short;
      const st = g.stats;
      if (C.fx.heal) st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * C.fx.heal));
      if (C.fx.ult) st.ult = Math.max(st.ult, C.fx.ult);
      (g.r40branchLog || (g.r40branchLog = [])).push({ stage: R39_CUR_STAGE, key: C.key, auto: !!auto, tick: g.tick });
      setPlayerBubble("⑂ " + C.name + " — " + C.eff, 170);
      addTimer(50, () => setCompanionBubble(C.story, 250));
      return C;
    };
    const r40BranchOffer = (g) => {
      const B = R40_BRANCHES[R39_CUR_STAGE];
      if (!B || g.r40rush || syncRef.current.gameState !== "PLAYING" || g.r40branch && g.r40branch[R39_CUR_STAGE]) return false;
      if (syncRef.current.autoPassQuiz) {
        r40BranchApply(g, 0, true);
        return true;
      }
      g.keys.left = g.keys.right = g.keys.up = g.keys.down = false;
      setR40Branch({ stage: R39_CUR_STAGE, B });
      setStateNow("BRANCH");
      sfx("coin");
      return true;
    };
    const r40BranchPick = (i) => {
      const g = gameRef.current;
      if (syncRef.current.gameState !== "BRANCH") return null;
      sfx("levelup");
      const C = r40BranchApply(g, i, false);
      setR40Branch(null);
      setStateNow("PLAYING");
      return C && C.key;
    };
    const r40BranchPickRef = useRef(null);
    r40BranchPickRef.current = r40BranchPick;
    const r40BranchView = () => {
      const V = r40Branch;
      const B = V.B;
      return H40("div", { className: "fixed inset-0 z-50 bg-slate-950/85 flex flex-col items-center justify-center gap-2 px-4", style: { pointerEvents: "auto" }, "data-testid": "branch" },
        H40("div", { className: "text-amber-300 font-black text-sm text-center" }, "⑂ 역사의 갈림길 · STAGE " + V.stage),
        H40("div", { className: "text-slate-200 font-bold text-[11px] text-center" }, B.title),
        H40("div", { className: "grid grid-cols-2 gap-2 w-full max-w-md" }, [B.a, B.b].map((C, i) => H40("button", { key: C.key, "data-branch": i, onClick: () => r40BranchPick(i), className: "p-2.5 rounded-2xl border-2 text-left active:scale-95 " + (i === 0 ? "border-sky-400/70 bg-sky-950/70" : "border-rose-400/70 bg-rose-950/70") },
          H40("div", { className: "text-[12px] font-black text-slate-100 leading-tight" }, (i + 1) + ". " + C.name),
          H40("div", { className: "text-[9px] font-bold text-amber-200" }, C.sub),
          H40("div", { className: "text-[10px] text-slate-300 mt-1 leading-snug" }, C.desc),
          H40("div", { className: "text-[10px] font-black mt-1 leading-snug " + (i === 0 ? "text-sky-200" : "text-rose-200") }, "▶ " + C.eff)))),
        H40("div", { className: "text-[9px] text-slate-400 text-center" }, "키보드 1 · 2 로도 고를 수 있어요 · 고른 길은 시공 서고의 연표 카드에 기록됩니다"));
    };
    // HUD 상단 — 장착 성물 미니 아이콘 + 고른 갈림길
    const r40RelicChips = () => {
      const eq = R40_SV.equippedRelics;
      if (!eq.length && !hud.r40br) return null;
      return H40("span", { className: "flex items-center gap-0.5 shrink-0", "data-testid": "relic-chips" },
        eq.map((id) => { const R = r40RelicById(id); return R ? H40("span", { key: id, title: R.name + " — " + R.eff, "data-relic-chip": id, className: "text-[11px] leading-none" }, R.icon) : null; }),
        hud.r40br ? H40("span", { className: "text-[8px] px-1 rounded-full border border-amber-400/60 text-amber-200 whitespace-nowrap", "data-testid": "branch-chip" }, "⑂" + hud.r40br) : null);
    };
