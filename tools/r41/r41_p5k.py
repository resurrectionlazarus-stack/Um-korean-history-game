"""R41 P5-K — 그랜드 피날레 마감(26 원화 이관 후속 · 소리 · 아이폰 가로 UI · 이야기 / 원화 연결)
(r41_p5.py 끝에서 P5-J 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 원화는 tools/r41/apply_k41.py 가 이미 옮겼다 — shinsi-R40/ 그대로)

[1] 소리: 어퍼 · 돌진 = 밝은 칼바람(whooshBlade + sfx_sword_slash 겹 · 기술 안의 폭발 '뚱' · 숨결 '뚭' 끔) · 해금 / 진화 = 밝은 칼 울림 ·
    일반 근접 타격(잡몹 · 장수 · 보스) = sfx_sword_cut_hit(1시대 = 돌도끼) · 쇠 울림(parry_counter)은 주인공 막기 · 패링 성공 · 적 방패 정면 막기 · 보스 결계만 ·
    돌 · 사당 · 투석 = rock_hit · 장태 = 나무 '탁' · 잠긴 기술 = 헛바람 · 잡기 = 몸 부딪힘 · 적 가드 자세 = 무음
[2] 아이폰 가로 UI: 가운데 베젤 캡슐 상단 바 · 일시정지 / 음소거 = 오른쪽 위 여백 · 부활 시험 94dvh + 2열 · 광복 결과 2열 · 서희 담판 카드 한 벌(캔버스) + 안내 한 줄 ·
    패드 '링' → '⇄ 교체' · 난이도 칩(무쌍 (쉬움·통쾌) · 정사 (표준·도전)) · 김원봉 권총 아이콘
[3] 이야기 · 원화: 수자기 끝 = 1871 광성보 → 척화비 → 1894 고부 · 동학 · 대조영 8장 보행 정식값(MANIFEST) · 척준경 ult_cast · 동래성 송상현 ·
    우금치 개틀링 사수(대기 · 사격 · 피격) · 엔딩 2026 원화 2장(+5초 = 54.5초) · 단비 10영웅 ×1.2
조각: r41_mod_p5k.js(모듈 범위) · r41_app_p5k.js(App 범위) · CSS 는 r41_css.css 끝(P5-K 블록)
"""


def p5k_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5k.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5k.js") + """    const advanceToNextEraImmediate = () => {
""")


def p5k_sound(B):
    rep = B.rep
    rep('''    Object.assign(R41_SND, R41J_SND); // [R41 P5] P5-J 남은 합성음(오실레이터) → 이미 있는 녹음
''', '''    Object.assign(R41_SND, R41J_SND); // [R41 P5] P5-J 남은 합성음(오실레이터) → 이미 있는 녹음
    Object.assign(SMP, R41K_SMP); Object.assign(SMP_VOL, R41K_SMP_VOL); Object.assign(SMP_MAXV, R41K_SMP_MAXV); Object.assign(SMP_JIT, R41K_SMP_JIT); Object.assign(R41_SND, R41K_SND); // [R41 P5] P5-K 돌 녹음(rock_hit) · 막힘 / 돌진 재배치
''')
    rep('''    const sfx = (name, o) => sfxRef.current && sfxRef.current.play(name, o);
''', '''    const sfx = (name, o) => r41kMuted(name) ? void 0 : sfxRef.current && sfxRef.current.play(name, o); // [R41 P5] P5-K 어퍼 · 돌진 안의 둔탁한 합성 이름(폭발 · 숨결)은 r41kQ 동안 끈다
''')
    # 일반 근접 타격 = 칼 절단 타격음(1시대 돌도끼) · 정면 방패 막기 = 쇠 울림
    rep('''        if (isCounter) sfx("counter");
        else if (r41fRushHit(''', '''        if (r41kHit(g, target, { cs, lastStep, big, hitCount, crit: dealtCrit, counter: isCounter })) ; // [R41 P5] P5-K 일반 타격 = sfx_sword_cut_hit · 1시대 돌도끼 · 정면 방패 = 쇠 울림
        else if (isCounter) sfx("counter");
        else if (r41fRushHit(''')
    rep('''          g.r39guarded = (g.r39guarded || 0) + 1;
''', '''          g.r39guarded = (g.r39guarded || 0) + 1;
          target._r41kBlk = g.tick; // [R41 P5] P5-K 정면 방패 막기 = 쇠 울림(타격음 대신)
''')
    # 쇠 아닌 '막힘' 재사용 자리
    rep('''      ro.shake = 7;
      sfx("guard");''', '''      ro.shake = 7;
      sfx("guardRock"); // [R41 P5] P5-K 돌 사당 = 돌 소리''')
    rep('''      sfx("guard");
      addDamagePopup(p.x, p.z, p.y + 78,''', '''      sfx("guardLock"); // [R41 P5] P5-K 잠긴 기술 = 헛바람(쇠 소리 아님)
      addDamagePopup(p.x, p.z, p.y + 78,''')
    rep('''      grabLog(g).grabs++;
      sfx("guard");''', '''      grabLog(g).grabs++;
      sfx("grabThud"); // [R41 P5] P5-K 잡기 = 몸 부딪힘''')
    rep('sfx("guard", { v: 0.6, r: 0.75 }); // 전용 음원: sfx_r40_jangtae_block', 'sfx("guardWood", { v: 0.6 }); // [R41 P5] P5-K 장태 = 나무 · 짚 \'탁\'(쇠 울림 아님) — 전용 음원: sfx_r40_jangtae_block')
    rep('sfx("guard", { v: 0.4, r: 0.72 });', 'sfx("guardRock", { v: 0.55 }); // [R41 P5] P5-K 투석 = 돌')
    rep('''              en.guardCd = roleSpec ? roleSpec.guardCd : en.guardCdBase || 210;
              sfx("guard");''', '''              en.guardCd = roleSpec ? roleSpec.guardCd : en.guardCdBase || 210;
              sfx("guardStance"); // [R41 P5] P5-K 적이 방패를 드는 순간 = 무음(맞을 때 울린다)''')
    # 어퍼: 폭발 '뚱' · 숨결 '뚭' 끄고 밝은 칼바람
    rep('''        explode(p.x + p.facing * 55, p.z, 10, 1.4);
        spawnDust(p.x + p.facing * 55, p.z, 9, 4);''', '''        r41kQ(() => explode(p.x + p.facing * 55, p.z, 10, 1.4)); r41kSkillSnd(g, "upper", p); // [R41 P5] P5-K 어퍼 = 밝은 칼바람(폭발 '뚱' 끔)
        spawnDust(p.x + p.facing * 55, p.z, 9, 4);''')
    rep('''        breathFX(2, -1.1);
''', '''        r41kQ(() => breathFX(2, -1.1)); // [R41 P5] P5-K 숨결 '뚭' 끔
''')
    # 돌진
    rep('''      sfx("dash");
      const dashNames = {''', '''      r41kSkillSnd(g, "dash", p, evo); // [R41 P5] P5-K 돌진 = 밝은 칼바람 겹(진화 = 둘째 베기)
      const dashNames = {''')
    rep('''        breathFX(2, 0.05);
        if (evo) {''', '''        r41kQ(() => breathFX(2, 0.05)); // [R41 P5] P5-K
        if (evo) {''')
    # 해금 · 진화
    rep('      sfx("relicAwaken", { v: 0.8 }); // [R41 P5] P5-D 기술 해금', '      if (!r41kUnlockSnd(g, U)) sfx("relicAwaken", { v: 0.8 }); // [R41 P5] P5-D 기술 해금')


def p5k_ui(B):
    rep = B.rep
    # 상단 캡슐(모바일): 원래 줄에 표식 · 캡슐 조각 · 단추 묶음 표식
    rep('React.createElement("div", { className: "flex items-center gap-1.5 min-w-0 text-[10px] font-black" }, /* @__PURE__ */ React.createElement("span", { className: "text-slate-950 px-1.5 py-0.5 rounded shrink-0", style: { background: (ERA_HUD[currentEra]',
        'React.createElement("div", { className: "flex items-center gap-1.5 min-w-0 text-[10px] font-black", "data-r41k-row": "1" }, r41kCap(hud, r39StageUi, currentEra), /* @__PURE__ */ React.createElement("span", { className: "text-slate-950 px-1.5 py-0.5 rounded shrink-0", style: { background: (ERA_HUD[currentEra]')
    rep('React.createElement("div", { className: "flex items-center gap-1 shrink-0" }, devMode && ',
        'React.createElement("div", { className: "flex items-center gap-1 shrink-0", "data-r41k-ctl": "1" }, devMode && ')
    # 부활 시험: 94dvh 스크롤 · 낮은 화면 2열
    rep('{ className: "fixed inset-0 z-50 bg-slate-950/94 flex items-center justify-center p-3" }, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-md bg-gradient-to-b from-stone-900 to-slate-950 border-2 border-amber-500/80 rounded-3xl overflow-hidden shadow-2xl" }',
        '{ className: "fixed inset-0 z-50 bg-slate-950/94 flex items-center justify-center p-3", "data-r41k-revive": "1" }, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-md bg-gradient-to-b from-stone-900 to-slate-950 border-2 border-amber-500/80 rounded-3xl max-h-[94dvh] overflow-y-auto shadow-2xl", "data-r40-scroll": "1", "data-testid": "revive-box" }')
    # (4지선다 묶음은 전설 · 부처님 시험과 같은 글자라 표식 대신 CSS 로 고른다: [data-testid="revive-box"] .grid.gap-1\.5)
    # 광복 결과: 높이 450 이하 2열(왼쪽 = 깃발 · 제목 · 설명 · 다시 / 오른쪽 = 리포트)
    rep('gameState === "VICTORY" && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 w-full max-w-md rounded-3xl border-2 border-amber-400 shadow-2xl p-6 text-center flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "w-16 h-16 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-3xl shadow-xl mb-3 animate-bounce" }',
        'gameState === "VICTORY" && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-4", "data-r41k-victory": "1" }, /* @__PURE__ */ React.createElement("div", { className: "bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 w-full max-w-md rounded-3xl border-2 border-amber-400 shadow-2xl p-6 text-center flex flex-col items-center max-h-[94dvh] overflow-y-auto", "data-r41k-vbox": "1", "data-r40-scroll": "1" }, /* @__PURE__ */ React.createElement("div", { className: "w-16 h-16 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-3xl shadow-xl mb-3 animate-bounce", "data-r41k-flag": "1" }')
    rep('{ className: "bg-slate-950/90 p-3.5 rounded-2xl border border-slate-800 w-full mb-4 text-xs space-y-1.5 text-left font-bold" }',
        '{ className: "bg-slate-950/90 p-3.5 rounded-2xl border border-slate-800 w-full mb-4 text-xs space-y-1.5 text-left font-bold", "data-r41k-report": "1" }')
    rep('className: "w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-slate-950 font-black text-xs rounded-xl shadow-lg hover:brightness-110 flex items-center justify-center gap-2"\n        },\n        /* @__PURE__ */ React.createElement(RotateCcw',
        'className: "w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-slate-950 font-black text-xs rounded-xl shadow-lg hover:brightness-110 flex items-center justify-center gap-2",\n          "data-r41k-again": "1"\n        },\n        /* @__PURE__ */ React.createElement(RotateCcw')
    # 서희 담판: 캔버스 카드 한 벌 + 안내 한 줄(카드 위) — DOM 카드는 보이지 않게(키보드 · 스크린리더 · 검증용으로 남김)
    rep('"r40-cap bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-[13px] font-bold leading-snug text-slate-100 text-center", "data-testid": "cinema-cap" }',
        '"r40-cap bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-[13px] font-bold leading-snug text-slate-100 text-center", "data-r41k-mini": V.mode === "mini" ? "1" : "0", "data-testid": "cinema-cap" }')
    rep('H40("div", { className: "flex gap-2 mt-1", "data-testid": "mini-cards" }', 'H40("div", { className: "flex gap-2 mt-1 r41k-sr", "data-testid": "mini-cards" }')
    # 패드 아이템 링 글자 '링' → '⇄ 교체'
    rep('React.createElement("span", { className: "mt-0.5" }, "\\uB9C1")', 'React.createElement("span", { className: "mt-0.5 r41k-ring" }, "\\u21C4 \\uAD50\\uCCB4")')
    # 타이틀 난이도 칩
    rep('''            /* @__PURE__ */ React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, M.sub)
          ))''', '''            /* @__PURE__ */ React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, M.sub),
            r41kModeChip(M)
          ))''')
    # 아이템 단추 아이콘(🔫 → 권총 원화)
    rep('''            /* @__PURE__ */ React.createElement("span", null, ic),
            /* @__PURE__ */ React.createElement("span", { className: "truncate" }, nm),''', '''            r41kIc(ic), /* [R41 P5] P5-K */
            /* @__PURE__ */ React.createElement("span", { className: "truncate" }, nm),''')


def p5k_game(B):
    rep = B.rep
    # 우금치 개틀링 사수 원화
    rep('drawAssetActor(A, f41, en.x + shk - en.facing * kick', 'const k41 = r41kGatF(en, A, f41, firing); /* [R41 P5] P5-K 우금치 개틀링 사수(대기 · 사격 · 피격) */ drawAssetActor(A, k41 || f41, en.x + shk - en.facing * kick')
    rep('''        r40Seen(g, A, f41);
        if (firing && R41_GAT.full) { en._r40fire = g.tick; R41_GAT.n++; }
        if (firing && !R41_GAT.full) {''', '''        r40Seen(g, A, k41 || f41);
        if (firing && (R41_GAT.full || k41)) { en._r40fire = g.tick; R41_GAT.n++; }
        if (firing && !R41_GAT.full && !k41) {''')
    # 동래성 송상현
    rep('      r41iTick(g); // [R41 P5] P5-I', '      r41kSongTick(g); // [R41 P5] P5-K 동래성 부사 송상현(대기 · 독려 · 방어)\n      r41iTick(g); // [R41 P5] P5-I')
    rep('''        overlay.push((o) => drawR41P5b(g, o)); // [R41 P5] 행주산성 백성의 투석
''', '''        overlay.push((o) => drawR41P5b(g, o)); // [R41 P5] 행주산성 백성의 투석
        if (g.r41kSong) overlay.push((o) => r41kSongDraw(g, o)); // [R41 P5] P5-K 동래성 송상현
''')


def p5k_dev(B):
    B.rep("""          r41gCineAt: (i, sec) => {""", """          // [R41 P5] P5-K 검증(소리 가로채기 · 캡슐 · 개틀링 사수 · 송상현 · 엔딩 54.5초 · 단비 ×1.2 · 수자기 · 척준경 · 대조영)
          r41p5k: () => { const g = gameRef.current, N = g.r41kSong; return { stat: JSON.parse(JSON.stringify(R41K_STAT)), sndOff: R41K_SND_OFF, snd: { dash: R41_SND_K("dash"), guard: R41_SND_K("guard"), guardRock: R41_SND_K("guardRock"), smp: Object.keys(R41K_SMP) }, r41snd: sfxRef.current && sfxRef.current.sampleStats ? sfxRef.current.sampleStats.r41 : null, song: N ? { x: Math.round(N.x), z: N.z, mode: N.mode, n: N.n, say: !!(N.say && g.tick < N.say) } : null, end: { secs: R41_FIN.secs, trib: R40_CINE.tribute.shots.map((s) => s.d), arts: R40_CINE.tribute.shots.map((s) => s.art41 || null) }, hk: R41I.hk, cheok: (R41I_HEROES.find((h) => h.key === "cheok") || {}).figs, sujagi: R40_CINE.sujagi.shots.map((s) => ({ d: s.d, cap: s.cap, k: s.k41 || null })), run: { pdx: Object.assign({}, ACTOR_SPEC.st04_hero.poseDX, ((r41Rig() || {}).poseDX || {}).st04_hero || {}), sync: R41_SYNC.st04_hero ? Object.assign({}, R41_SYNC.st04_hero) : null }, png: Object.assign({}, R41J_PNG), seal: relicIconUrl("legend6_seal"), gatFrames: (() => { const SA = r40SA(), A = SA && SA.props.st08_gatling; return A && A.frames ? Object.keys(A.frames) : null; })(), heroUlt: (() => { const A = r41HA(g); return A && A.frames ? { name: A.name, ult: !!A.frames.ult_cast } : null; })() }; },
          r41kSong: (t) => { const g = gameRef.current, S = g.r41x && g.r41x.siege; if (!S) return false; if (t != null) S.t = t; return true; },
          r41kHitTest: (era1) => { const g = gameRef.current, en = g.enemies.find((e) => e.state !== "DYING"); if (!en) return null; const s0 = JSON.stringify(R41K_STAT.hit); const ok = r41kHit(g, en, { cs: 0, lastStep: 3, big: false, hitCount: 1, crit: false, counter: false }); return { ok, before: JSON.parse(s0), after: Object.assign({}, R41K_STAT.hit) }; },
          r41gCineAt: (i, sec) => {""")
    # R41_SND 는 소리 엔진 안의 상수 — DEV 가 읽을 수 있게 같은 표를 모듈 쪽에서 다시 묻는다
    B.rep("""  var R41K_SND_OFF = R41K_Q("r41ksnd") === "0";""", """  var R41K_SND_OFF = R41K_Q("r41ksnd") === "0";
  var R41_SND_K = (n) => { const q = (typeof R41K_SND !== "undefined" && R41K_SND[n] !== void 0) ? R41K_SND[n] : R41J_SND[n]; return q === void 0 ? null : q; };""")


def apply_k(B):
    p5k_frag(B)
    p5k_sound(B)
    p5k_ui(B)
    p5k_game(B)
    p5k_dev(B)
