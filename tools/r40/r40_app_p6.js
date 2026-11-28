    // ═══════════ [R40 P6] 최종 아트팩 — 스테이지 연출 로직(App 범위) ═══════════
    //  조연 · 아군 · 오브젝트는 g.r40ents(스테이지가 바뀔 때 비움)에 두고, 그리기 쪽(r40_draw_p6)이 깊이 순서에 끼워 그린다.
    const r40Dpr = () => gameRef.current.quality.dpr || 1;
    const r40SA = () => stageArtAny(R39_CUR_STAGE, r40Dpr());
    const r40PropOn = (name) => { const SA = r40SA(); return !!(SA && SA.props[name]); };
    // ── 이펙트 풀(고정 40칸 — 프레임당 할당 없음). mode 0 = 3겹(먹 밑선 → 원화 → 가산 심지) · 1 = 가산만 · 2 = 원화만
    const r40FxRef = useRef(null);
    if (!r40FxRef.current) {
      const L = [];
      for (let i = 0; i < 40; i++) L.push({ on: false, name: "", x: 0, z: 0, y: 0, t: 0, life: 1, sc: 1, sc1: 1, rot: 0, flip: 1, mode: 0, vx: 0, vy: 0, tint: 0 });
      r40FxRef.current = { L, head: 0, n: 0, seen: {} };
    }
    const r40Fx = (name, x, z, y, sc, life, rot, flip, mode, sc1, vx, vy) => {
      const SA = r40SA();
      if (!SA || !SA.fx[name]) return null;
      const P = r40FxRef.current;
      let e = null;
      for (let i = 0; i < P.L.length; i++) { const c = P.L[(P.head + i) % P.L.length]; if (!c.on) { e = c; P.head = (P.head + i + 1) % P.L.length; break; } }
      if (!e) { e = P.L[P.head]; P.head = (P.head + 1) % P.L.length; }
      e.on = true; e.name = name; e.x = x; e.z = z; e.y = y || 0; e.t = 0; e.life = life || 12; e.sc = sc || 1; e.sc1 = sc1 != null ? sc1 : e.sc; e.rot = rot || 0; e.flip = flip || 1; e.mode = mode || 0; e.vx = vx || 0; e.vy = vy || 0; e.tint = 0;
      P.n++;
      P.seen[name] = (P.seen[name] || 0) + 1;
      return e;
    };
    // 강타 · 피니시 · 치명타의 타격 섬광(원화) — 무기 등급이 오를수록 크고 오래 남는다
    const r40HitFx = (x, z, y) => { const t = Math.max(1, Math.min(3, gameRef.current.stats.weaponTier || 1)); r40Fx("r40_hit_spark", x, z, y, 0.3 + 0.1 * t, 8 + t, Math.random() * 1.2 - 0.6, 1, 1, 0.55 + 0.17 * t); };
    // ── 조연 · 아군 · 오브젝트
    const r40Ent = (g, art, x, z, o) => {
      const e = Object.assign({ art, pose: null, x, z, y: 0, face: 1, a: 1, t: 0, role: "", cd: 0, atk: 0, hp: 3, mv: 0, flash: 0, lift: 0, gone: false, name: null }, o || {});
      (g.r40ents || (g.r40ents = [])).push(e);
      return e;
    };
    const r40Near = (g, x, z, maxD) => {
      let best = null, bd = maxD;
      for (let i = 0; i < g.enemies.length; i++) {
        const en = g.enemies[i];
        if (en.state === "DYING" || en.state === "SPAWN") continue;
        const d = Math.abs(en.x - x) + Math.abs(en.z - z) * 1.5;
        if (d < bd) { bd = d; best = en; }
      }
      return best;
    };
    const r40AllyStrike = (g, en, k) => {
      const dmg = Math.round(Math.max(240, en.maxHp * (en.isMidBoss ? 0.012 : k || 0.07)));
      en.hp -= dmg;
      en.hitStun = Math.max(en.hitStun || 0, 12);
      en.flashTimer = 6;
      spawnHitSpark(en.x, en.z, 60, false);
      return dmg;
    };
    // 아군 한 명의 한 틱 — 가까운 적에게 다가가 때린다. 돌려주는 값: "hit"(지금 때림) · "atk"(공격 자세 유지) · "mv" · "idle"
    const r40AllyStep = (g, e, o) => {
      if (e.atk > 0) e.atk--;
      if (e.cd > 0) e.cd--;
      const reach = o.reach || 50;
      let en = r40Near(g, e.x, e.z, o.seek || 700);
      if (en && e.hx != null && Math.abs(en.x - e.hx) > (o.leash || 9999)) en = null; // 자리를 지키는 조연(어재연)은 멀리 쫓지 않는다
      let tx = e.hx != null ? e.hx : g.player.x - 90 - (e.slot || 0) * 34, tz = e.hz != null ? e.hz : g.player.z + (e.side || 20);
      if (en) { tx = en.x + (e.x < en.x ? -reach : reach); tz = en.z + (e.side || 6) * 0.4; e.face = en.x >= e.x ? 1 : -1; }
      if (!en && Math.abs(tx - e.x) > 640) e.x = tx + (e.x < tx ? -600 : 600); // 화면 밖으로 멀리 떨어지면 곧 따라붙는다
      const sp = o.spd || 3;
      const dx = clamp(tx - e.x, -sp, sp), dz = clamp(tz - e.z, -1.6, 1.6);
      if (!(e.atk > 0)) { e.x = clamp(e.x + dx, 40, WORLD_WIDTH - 40); e.z = clamp(e.z + dz, 352, 484); }
      e.mv = Math.abs(dx) > 0.5 && !(e.atk > 0) ? e.mv + 1 : 0;
      if (!en && Math.abs(dx) > 0.5) e.face = dx > 0 ? 1 : -1;
      if (en && e.cd <= 0 && Math.abs(en.x - e.x) < reach + 24 && Math.abs(en.z - e.z) < 30) { r40AllyStrike(g, en, o.k); e.cd = o.cd || 46; e.atk = 12; return "hit"; }
      return e.atk > 0 ? "atk" : e.mv ? "mv" : "idle";
    };
    const r40Say = (e, txt, ticks) => { e.say = txt; e.sayT = ticks || 150; };
    // ── 스테이지가 바뀔 때(r39SetStage 끝) — 이름표 · 묶음 읽기 · 지난 묶음 해제 · 붙박이 오브젝트
    const r40StageSetupP6 = (g, st) => {
      r40StageText(st);
      const S = R39_STAGES[st];
      if (S && S.over) { const E = r39EraObjFor(S.era, st); const base = ERAS_DATA[S.era - 1]; E.bossName = S.over.bossName || base.bossName; E.bossTitle = S.over.bossTitle || base.bossTitle; }
      g.r40ents = [];
      g.r40x = { st, ssg: null, vig: false, charge: false, kjj: false, navy: 0, navyCd: 0 };
      g.r40bossLabels = null;
      g.r40preBoss = false;
      R40_BOSS_ON = false;
      g.r40plateOn = false;
      g.r40pl = { on: false, t0: 0, fresh: true };
      const P = r40FxRef.current;
      for (let i = 0; i < P.L.length; i++) P.L[i].on = false;
      loadStageArt(st, r40Dpr());
      if (!PERF_OFF.release) releaseStageArt([st, st + 1]);
      if (st === 8) { // 1막 백산 집결 — 보국안민 깃발 아래 모인 농민군(구역을 정리하면 황토현으로 달려 나간다)
        const fx0 = ZONE_CAM[0] + 250;
        r40Ent(g, "st08_flag", fx0, 364, { role: "flag", pose: "boguk" });
        for (let i = 0; i < 4; i++) r40Ent(g, i % 2 ? "st08_nongmin_b" : "st08_nongmin_a", fx0 - 70 + i * 52 + (i > 1 ? 30 : 0), 372 + (i % 2) * 12, { role: "rally", pose: "idle", face: i < 2 ? 1 : -1 });
      }
      if (st === 9) { // 2막 광성보 — 수자기와 어재연 장군
        const sx = ZONE_CAM[1] + 560;
        r40Ent(g, "st09_sujagi", sx, 362, { role: "sujagi", pose: "wave1" });
        r40Ent(g, "st09_eojaeyeon", sx - 52, 376, { role: "eoj", pose: "idle", hx: sx - 52, hz: 376, name: "어재연 장군", hp: 99 });
      }
    };
    // ── 구역 돌입
    const r40OnEngageP6 = (g, zi) => {
      const st = R39_CUR_STAGE, X = g.r40x, p = g.player;
      if (!X) return;
      if (st === 7 && zi === 0 && !X.vig) { // 동래성 — 먼저 맞서 싸우던 의병 셋(차례로 쓰러진다)
        X.vig = true;
        for (let i = 0; i < 3; i++) r40Ent(g, "st07_uibyeong_a", p.x + 60 + i * 44, 372 + i * 36, { role: "vig", pose: "idle", life: 300 + i * 190, slot: i, side: i * 14 - 14 });
        addTimer(50, () => setCompanionBubble("📜 1592년 4월 — 부산진과 동래성이 무너졌어요. 그래도 백성들은 스스로 무기를 들었지요. 의병이에요!", 240));
      }
      if (st === 8 && zi === 3 && !X.charge) { // 우금치 — 고개 위 개틀링 진지 둘 · 함께 달려 오르는 농민군
        X.charge = true;
        const L = ZONE_CAM[3], R = ZONE_CAM[3] + VIEW_W;
        addTimer(4, () => {
          spawnEnemyAt(R - 120, 372, { unit: "GATLING", keepPos: true });
          spawnEnemyAt(R - 150, 468, { unit: "GATLING", keepPos: true });
        });
        for (let i = 0; i < 6; i++) r40Ent(g, i % 2 ? "st08_nongmin_b" : "st08_nongmin_a", L - 30 - i * 40, 360 + (i * 47) % 120, { role: "nong", pose: "run", slot: i, side: (i % 3 - 1) * 16 });
        addTimer(40, () => setPlayerBubble("⚠️ 고개 위 기관포 진지! 농민군과 함께 올라가 진지를 부숴라!", 170));
      }
      if (st === 9 && zi === 3 && !X.kjj) { // 청산리 — 북로군정서 김좌진 합류
        X.kjj = true;
        const k = r40Ent(g, "st09_kimjwajin", p.x - 150, 400, { role: "kjj", pose: "point", name: "김좌진 장군", hold: 110, side: -18 });
        r40Say(k, "백운평 골짜기로 끌어들여라!", 150);
        addTimer(60, () => setCompanionBubble("📜 1920년 10월 청산리 — 김좌진의 북로군정서와 홍범도의 대한독립군이 엿새 동안 일본군을 크게 무찔렀어요.", 250));
      }
    };
    // ── 구역 클리어 직후(g.zoneIdx = 방금 올라간 번호)
    const r40OnZoneClearP6 = (g) => {
      const st = R39_CUR_STAGE, zi = g.zoneIdx, L = g.r40ents || [];
      if (st === 5 && zi === 3 && r40CineOk(g)) addTimer(50, () => { if (syncRef.current.gameState === "PLAYING") r40PlayCine("manbugyo"); });
      if (st === 8 && zi === 1) for (let i = 0; i < L.length; i++) if (L[i].role === "rally") { L[i].role = "leave"; L[i].pose = "run"; L[i].face = 1; }
      if (st === 9 && zi === 2) { // 광성보 함락 — 어재연 전사 · 수자기 피탈(뒤이어 수자기 컷신)
        for (let i = 0; i < L.length; i++) {
          if (L[i].role === "eoj") { L[i].role = "down"; L[i].pose = "fall"; L[i].t = 0; r40Say(L[i], "…깃발을… 내리지 마라…", 120); }
          if (L[i].role === "sujagi") { L[i].role = "still"; L[i].pose = "fallen"; }
        }
        addDamagePopup(g.player.x, g.player.z, g.player.y + 150, "광성보 함락…", true, "어재연 장군 전사 · 수자기 피탈(1871)", 0, "#fca5a5");
      }
      if (st === 7 && zi === 1) for (let i = 0; i < L.length; i++) if (L[i].role === "vig") L[i].life = Math.min(L[i].life, 40 + i * 30);
    };
    // ── 신숭겸(ST.5 1막): 견훤을 쓰러뜨린 순간 후백제군이 사방을 에워싼다 → 신숭겸이 왕의 갑옷으로 바꿔 입고 대신 싸우다 쓰러진다
    const r40SsgStart = (g) => {
      const X = g.r40x, p = g.player;
      if (!X || X.ssg) return;
      const L = g.cameraX + 30, R = g.cameraX + VIEW_W - 30;
      for (let i = 0; i < 8; i++) {
        const left = i % 2 === 0;
        addTimer(6 + i * 5, () => spawnEnemyAt(left ? L - 20 : R + 20, 360 + (i * 37) % 120, { unit: i % 4 === 3 ? "JURCHEN_CAV" : "KHITAN_INF", keepPos: true }));
      }
      const e = r40Ent(g, "st05_shinsunggyeom", clamp(p.x - 80, L + 40, R - 40), clamp(p.z + 14, 356, 480), { role: "ssg", pose: "idle", name: "신숭겸 장군", hp: 5, hold: 56, side: 14 });
      r40Say(e, "폐하, 갑옷을 바꿔 입으소서 — 제가 적을 끌어내겠습니다!", 170);
      X.ssg = { ent: e, done: false, t0: g.tick };
      addDamagePopup(p.x, p.z, p.y + 150, "포위!", true, "후백제 대군이 사방을 에워쌌다", 0, "#fca5a5");
      sfx("alarm");
      sfx("warHorn", { v: 0.9, r: 0.85 });
      g.flashAlpha = Math.max(g.flashAlpha, 0.35);
      g.flashColor = "#fecaca";
      addTimer(70, () => setCompanionBubble("📜 927년 공산 — 견훤의 대군에 포위된 왕건. 신숭겸 장군이 왕의 갑옷을 입고 수레에 올라 적을 끌어냈어요.", 260));
    };
    const r40SsgEnd = (g, e, fell) => {
      const X = g.r40x;
      if (!X || !X.ssg || X.ssg.done) return;
      X.ssg.done = true;
      e.role = "down";
      e.pose = "hit";
      e.t = 0;
      r40Say(e, "폐하… 부디 뜻을 이루소서…", 150);
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 160, "신숭겸 장군 전사", true, "왕건은 포위를 벗어났다 — 927 공산", 0, "#fde68a");
      sfx("ko", { v: 0.7 });
      if (fell) for (let i = 0; i < g.enemies.length; i++) if (g.enemies[i].state !== "DYING") g.enemies[i].hitStun = Math.max(g.enemies[i].hitStun || 0, 110);
      g.stats.hp = Math.min(g.stats.maxHp, g.stats.hp + Math.round(g.stats.maxHp * 0.2));
      addTimer(60, () => setCompanionBubble("📜 신숭겸은 왕건을 대신해 싸우다 전사했어요. 왕건은 그를 '장절공'이라 부르며 슬퍼했고, 뒷날 도이장가가 그를 기렸지요.", 270));
    };
    // ── 최종 보스가 나타난 직후 — 스테이지별 패턴 · 해설(기갑 대장군 전용 3페이즈는 ST.9 에서 쓰지 않는다)
    const R40_BOSS_LINES = {
      4: "📜 926년 거란(요)의 야율아보기가 발해로 쳐들어왔어요. 15대 229년을 이어 온 해동성국의 마지막 싸움이에요.",
      6: "📜 파두반은 1361년 개경을 빼앗은 홍건적의 장수예요 — 그리고 1380년, 왜구가 진포로 몰려와요. 마지막까지 방심하지 마세요!",
      8: "📜 1894년 11월 우금치 — 일본군과 관군이 고개 위에서 신식 무기를 겨누고 있어요. 녹두장군, 마지막 싸움이에요!",
      9: "📜 간도의 한인 마을을 덮친 토벌대예요. 피란민을 지켜 내요, 홍범도 장군!"
    };
    const r40BossSpawned = (g) => {
      const b = g.boss, st = R39_CUR_STAGE;
      if (!b) return;
      R40_BOSS_ON = true;
      b._r40p2 = false;
      b._r40skin = null;
      b._r40pat = R40_BOSS_PAT[st] || null;
      g.r40bossLabels = R40_BOSS_LABELS[st] || null;
      if (st === 9) b.phase = 0;
      if (R40_BOSS_LINES[st]) addTimer(150, () => setCompanionBubble(R40_BOSS_LINES[st], 250));
      const L = g.r40ents || [];
      for (let i = 0; i < L.length; i++) if (L[i].role === "kjj") { L[i].pose = "point"; L[i].hold = 120; r40Say(L[i], "간도 토벌대다 — 물러서지 마라!", 140); }
    };
    // 2페이즈 원화 교체(ST.6 파두반 → 아지발도 · ST.7 기마 용골대 → 낙마)
    const r40BossPhaseStep = (g) => {
      const b = g.boss, P2 = R40_BOSS_PHASE2[R39_CUR_STAGE];
      if (!P2 || !b || !g.bossActive || b._r40p2 || b.dying || b.quizTriggered || g.bossIntro > 0) return;
      if (b.hp > b.maxHp * P2.at) return;
      const SA = r40SA();
      if (!SA || !SA.kinds["r40:phase2"]) return;
      b._r40p2 = true;
      b._r40skin = "r40:phase2";
      b._r40pat = P2.pat;
      b.patIdx = 0;
      b.hp = Math.max(b.hp, Math.round(b.maxHp * P2.hp));
      b.stunT = 56;
      b.charge = null;
      b.chargePending = false;
      b.windupTimer = 0;
      b.attackCooldown = 110;
      if (g.bossTele) g.bossTele.length = 0;
      g.r40bossLabels = P2.labels;
      const E = eraObjOf();
      E.bossName = P2.name;
      E.bossTitle = P2.title;
      explode(b.x, b.z, 60, 2, "#fca5a5");
      r40Fx("r40_hit_spark", b.x, b.z, 90, 1.5, 16, 0, 1, 1, 2.4);
      addTrauma(0.5);
      g.flashAlpha = Math.max(g.flashAlpha, 0.5);
      g.flashColor = "#fee2e2";
      g.hitStop = Math.max(g.hitStop || 0, 8);
      sfx("megaCrash", { v: 0.8 });
      sfx("bossRoar", { v: 0.9, r: 1.1 });
      setStageToast({ era: g.era, fieldName: P2.toast[0], name: P2.name, detail: P2.toast[1] });
      setTimeout(() => setStageToast((t) => t && t.fieldName === P2.toast[0] ? null : t), 3200);
      setPlayerBubble(P2.line, 170);
      if (P2.fairy) addTimer(120, () => setCompanionBubble(P2.fairy, 260));
      (g.r40phaseLog || (g.r40phaseLog = [])).push({ stage: R39_CUR_STAGE, tick: g.tick, hp: b.hp });
    };
    // ── 매 PLAYING 틱
    const r40TickP6 = (g) => {
      const st = R39_CUR_STAGE, p = g.player, X = g.r40x;
      // 이펙트 풀
      const FP = r40FxRef.current.L;
      for (let i = 0; i < FP.length; i++) { const f = FP[i]; if (!f.on) continue; f.t++; f.x += f.vx; f.y += f.vy; if (f.t >= f.life) f.on = false; }
      // 총탄이 나가는 순간 총구 불꽃(적 조총 · 소총 · 기관포)
      const SH = g.mobShots;
      if (SH && SH.length) for (let i = 0; i < SH.length; i++) {
        const s = SH[i];
        if (s._r40) continue;
        s._r40 = 1;
        if (s.kind === "bullet" || s.kind === "mg") r40Fx("r40_muzzle_tracer", s.x + (s.vx > 0 ? 34 : -34), s.z, s.y + 4, 0.62, 7, 0, s.vx >= 0 ? 1 : -1, 1);
      }
      r40BossPhaseStep(g);
      if (!X) return;
      // ST.5 신숭겸 — 견훤(1막 중간보스)이 쓰러지는 순간을 기다린다
      if (st === 5 && !X.ssg && g.zoneIdx === 0 && g.zoneState === "LOCKED") {
        for (let i = 0; i < g.enemies.length; i++) { const en = g.enemies[i]; if (en.isMidBoss && (en.state === "DYING" || en.hp <= 0)) { r40SsgStart(g); break; } }
      }
      // ST.7 의병 봉기 — 싸우던 백성이 하나둘 쓰러진다(곽재우와 두 명은 끝까지 남는다)
      const up = g.r40up;
      if (up && up.phase === 2 && g.tick % 150 === 149) {
        let down = 0, pick = null;
        for (let k = 0; k < up.allies.length; k++) { const a = up.allies[k]; if (a.down) down++; else if (a.role !== "gwak" && r40Near(g, a.x, a.z, 110)) pick = a; }
        if (pick && down < 2) { pick.down = g.tick; addDamagePopup(pick.x, pick.z, 90, "의병이 쓰러졌다…", false, null, 0, "#fca5a5"); sfx("hurt", { v: 0.6 }); }
      }
      // ST.8 우금치 — 기관포가 불을 뿜는 동안 달려 오르던 농민군이 쓰러진다
      let gatFire = false;
      if (st === 8 && X.charge) for (let i = 0; i < g.enemies.length; i++) { const en = g.enemies[i]; if (en.unit === "GATLING" && en.state !== "DYING" && en.uBusy > 0 && !(en.windupTimer > 0)) { gatFire = true; if (g.tick % 5 === 0) r40Fx("r40_gatling_impact", clamp(en.x - 140 - Math.random() * 520, g.cameraX + 30, en.x - 60), p.z + (Math.random() - 0.5) * 70, 0, 0.5 + Math.random() * 0.25, 11, 0, -1, 0); } }
      if (X.fallCd > 0) X.fallCd--;
      const L = g.r40ents;
      if (!L || !L.length) return;
      for (let i = L.length - 1; i >= 0; i--) {
        const e = L[i];
        e.t++;
        if (e.sayT > 0) e.sayT--;
        if (e.flash > 0) e.flash--;
        const role = e.role;
        if (role === "ssg") {
          if (e.hold > 0) { e.hold--; e.pose = "idle"; continue; }
          const r = r40AllyStep(g, e, { reach: 58, k: 0.09, cd: 40, spd: 3.2 });
          if (e.hurt > 0) { e.hurt--; e.pose = "hit"; }
          else e.pose = r === "hit" || r === "atk" ? "fight" : "idle";
          if (e.t % 150 === 149 && r40Near(g, e.x, e.z, 120)) { e.hurt = 16; e.flash = 8; e.hp--; spawnHitSpark(e.x, e.z, 70, true); sfx("hurt", { v: 0.5 }); }
          const left = r40Near(g, e.x, e.z, 4000);
          if (e.hp <= 0) r40SsgEnd(g, e, true);
          else if (!left && e.t > 150) r40SsgEnd(g, e, false);
        } else if (role === "vig") {
          if (e.life > 0) e.life--;
          if (e.life <= 0) { e.role = "down"; e.pose = "fall"; e.t = 0; e.keep = 420; addDamagePopup(e.x, e.z, 80, "의병이 쓰러졌다…", false, null, 0, "#fca5a5"); continue; }
          const r = r40AllyStep(g, e, { reach: 54, k: 0.05, cd: 52, spd: 2.8 });
          e.pose = r === "hit" || r === "atk" ? "atk" : r === "mv" ? (e.mv >> 3 & 1 ? "walk" : "idle") : "idle";
        } else if (role === "kjj") {
          if (e.hold > 0) { e.hold--; e.pose = "point"; e.face = 1; continue; }
          if (g.bossActive && g.boss && !g.boss.dying && Math.abs(g.boss.x - e.x) < 170) { e.x += e.x < g.boss.x ? -2.4 : 2.4; e.pose = "idle"; continue; } // 보스에게는 붙지 않는다(지휘)
          const r = r40AllyStep(g, e, { reach: 60, k: 0.08, cd: 44, spd: 3 });
          e.pose = r === "hit" || r === "atk" ? "atk1" : "idle";
          e.lift = r === "mv" ? Math.abs(Math.sin(e.mv * 0.45)) * 2.2 : 0;
        } else if (role === "eoj") {
          if (g.zoneIdx !== 1) { e.pose = "idle"; continue; }
          const r = r40AllyStep(g, e, { reach: 66, k: 0.08, cd: 50, spd: 2.2, seek: 260, leash: 150 });
          e.pose = r === "hit" || r === "atk" ? "slash" : "idle";
        } else if (role === "sujagi") {
          e.pose = (g.tick >> 4) & 1 ? "wave2" : "wave1"; // 두 장을 번갈아 — 펄럭임
        } else if (role === "rally") {
          e.pose = "idle";
          e.lift = 0;
        } else if (role === "leave") { // 황토현으로 달려 나간다
          e.x += 4.6;
          e.pose = "run";
          e.lift = Math.abs(Math.sin(e.t * 0.5)) * 2.5;
          if (e.x > g.cameraX + VIEW_W + 80) e.a -= 0.05;
          if (e.a <= 0) L.splice(i, 1);
        } else if (role === "nong") { // 우금치 돌격 — 달리다가(run) 기관포에 쓰러진다(fall) · 적이 없으면 숨을 고른다(idle)
          if (gatFire && !(X.fallCd > 0) && e.x > g.cameraX + 40) { // 한 번의 사격에 한 명씩(90틱 간격) — 마지막 두 명은 끝까지 남는다
            let alive = 0;
            for (let k = 0; k < L.length; k++) if (L[k].role === "nong") alive++;
            if (alive > 2) { X.fallCd = 90; e.role = "down"; e.pose = "fall"; e.t = 0; e.keep = 520; e.flash = 6; r40Fx("r40_gatling_impact", e.x, e.z, 0, 0.7, 12, 0, -1, 0); continue; }
          }
          const r = r40AllyStep(g, e, { reach: 60, k: 0.035, cd: 60, spd: 3.4 });
          e.pose = r === "mv" || r === "hit" || r === "atk" ? "run" : "idle";
          e.lift = r === "mv" ? Math.abs(Math.sin(e.mv * 0.5)) * 2.5 : 0;
        } else if (role === "down") { // 쓰러진 뒤 — 잠시 남았다가 옅어진다(신숭겸 · 어재연은 그 구역이 끝날 때까지)
          if (e.keep != null) { if (e.t > e.keep) e.a -= 0.02; if (e.a <= 0) L.splice(i, 1); }
          else if (e.art === "st05_shinsunggyeom" && e.t > 300) { e.a -= 0.012; if (e.a <= 0) L.splice(i, 1); }
        }
      }
    };
    // ── 10.00초 저격 화면(원화): 황산 골짜기 배경 + 아지발도 원화 — 명중하면 투구가 벗겨진 얼굴(unmasked)과 깨져 날아가는 가면
    const r40SnipeDrawArt = (S, N, now) => {
      const bg = r40CineArt(R40_SNIPE_ART.bg), idle = r40CineArt(R40_SNIPE_ART.idle), un = r40CineArt(R40_SNIPE_ART.unmasked);
      if (!bg || !idle || !un) return false;
      const t = N.phase === "ready" ? 0 : N.phase === "result" ? N.at : (now - N.t0) / 1000;
      const hide = R39_MODE === "jeongsa" && N.phase === "run" && t > R40_SNIPE.hideAt;
      S.drawImage(bg, 0, 0, C40_W, C40_H);
      c40Fade(S, 0.3, "#020617");
      const hitRes = N.phase === "result" && N.res !== "miss";
      const k = N.phase === "result" ? Math.min(1, (now - N.tr) / 500) : 0;
      const sc = 0.5, sway = N.phase === "result" ? 0 : Math.sin(now / 240) * 4;
      const bx = 748 + sway, by = 492;
      const mx = bx - 16 * sc, my = by - 452 * sc; // 투구(원화 388, 148)
      S.save();
      S.fillStyle = "rgba(0,0,0,0.45)";
      S.beginPath(); S.ellipse(bx, by - 2, 96, 14, 0, 0, TAU); S.fill();
      S.translate(bx, by);
      S.scale(-sc, sc);
      S.drawImage(hitRes && k >= 1 ? un : idle, -372, -600);
      S.restore();
      // 앞쪽 실루엣 — 활을 당기는 이성계
      const pull = N.phase === "result" ? 0 : Math.min(1, 0.3 + t / 10 * 0.7);
      c40Fig(S, 150, 520, 3.3, { col: "#000", hat: "helmet", pose: "aim", pull, arrow: N.phase !== "result" });
      S.save();
      S.strokeStyle = "#fca5a5"; S.lineWidth = 3; S.beginPath(); S.arc(mx, my, 30, 0, TAU); S.stroke();
      if (N.phase === "run" && !hide) { const rr = 30 + Math.max(0, R40_SNIPE.target - t) * 13; S.globalAlpha = 0.85; S.strokeStyle = t > 9 ? "#fde047" : "#f8fafc"; S.lineWidth = 2.5; S.beginPath(); S.arc(mx, my, rr, 0, TAU); S.stroke(); }
      S.restore();
      const txt = N.phase === "ready" ? "0.00" : hide ? "?.??" : t.toFixed(2);
      c40Title(S, txt, 92, 96, N.phase === "result" ? N.res === "miss" ? "#fca5a5" : "#fde047" : t > 9 && !hide ? "#fde047" : "#f8fafc", 1);
      c40Title(S, N.phase === "ready" ? "준비…" : "목표 10.00초", 168, 26, "#cbd5e1", 0.9);
      if (N.phase === "result") {
        if (N.res === "miss") c40Arrow(S, 300 + k * 700, 150 - k * 40, -0.06, 90, "#94a3b8");
        else {
          c40Arrow(S, 300 + k * (mx - 300), 330 + k * (my - 330), Math.atan2(my - 330, mx - 300), 90, "#f8fafc");
          if (k >= 1) { // 가면 파괴 — 붉은 가면 조각과 초승달 투구 장식이 튀어 오른다
            const u = Math.min(1.6, (now - N.tr - 500) / 700);
            c40Disc(S, mx, my, 46 * (1 - Math.min(1, u)), "#fff", 0.6 * (1 - Math.min(1, u)));
            for (let i = 0; i < 7; i++) {
              const a = -2.6 + i * 0.42, d = 30 + u * (90 + i * 9);
              S.save();
              S.globalAlpha = Math.max(0, 1 - u / 1.6);
              S.fillStyle = i % 3 === 0 ? "#facc15" : "#b91c1c";
              S.translate(mx + Math.cos(a) * d, my + Math.sin(a) * d + u * u * 46);
              S.rotate(a + u * 3);
              S.beginPath(); S.moveTo(-7, -4); S.lineTo(8, 0); S.lineTo(-5, 6); S.closePath(); S.fill();
              S.restore();
            }
          }
        }
        c40Title(S, N.res === "perfect" ? "완벽한 명중!" : N.res === "hit" ? "명중!" : "빗나감!", 250, 54, N.res === "miss" ? "#fca5a5" : "#fde047", 1);
      }
      const R = r40CineRef.current;
      if (R) R.snipeArt = (R.snipeArt || 0) + 1;
      if (R && hitRes && k >= 1) R.unmasked = (R.unmasked || 0) + 1;
      return true;
    };
