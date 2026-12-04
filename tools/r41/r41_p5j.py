"""R41 P5-J — 아이폰 가로(Safari) 실기 피드백 일괄 패치
(r41_p5.py 끝에서 P5-I 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 새 에셋 없음 — shinsi-R40/ · MANIFEST.json 그대로)

[1] 모바일 UI: 상단 바 간소화(스테이지 · 이름 · 지금 전투 · 하트 — SCORE · HI · 격파 · DEV 는 일시정지 창) · 터치 기기에서 키보드 키 표기 → 터치 용어 ·
    해금 알림 / 유물 · 기술 배너 = 상단 12 ~ 16% 의 작은 토스트(약 58% · 1.3초) · 퀴즈 창 94dvh 스크롤 + 높이 450 이하 4지선다 2열 · 셸 100dvh
[2] 성물 · 유물 스테이지 매핑(내부 id 1:1): 들판 유물 사당 · 전설 성물 · 호란(내부 11) 무기 보상 · 깨진 legend6_seal.webp → PNG
[3] 소리: 합성음(오실레이터) 대체표 · 합성 폴백 무음 · 합성 징글 → 녹음 · 계측(R41J_SYN · ?r41jsnd=0 = 대체 끔) / 활 당김 → 발사 때 끊고 발사음 + 비행음 /
    불타는 전장 · 컷씬 amb_fire_loop(0.26 → 0.42)
[4] 이성계 화살 c40Arrow(9px · 철촉 · 깃털 · 충격파 · 잔상) · 500 K.O. 단위 대형 깃발 + 붓질 파동 + 북 · 함성 · 엔딩 +10초(다짐 샷 6초 · 태극기 9.5초 = 49.5초) ·
    ST.7 드랍 ×0.7 / 수성 경험치 ×0.3 / 1막 Lv.4 상한 · 우금치 첫 진지 3 · 이동식 3대(420 · 840 · 1260) · 대조영 달리기 poseDX · amp 6
조각: r41_mod_p5j.js(모듈 범위) · r41_app_p5j.js(App 범위) · CSS 는 r41_css.css 끝(P5-J 블록)
"""


def p5j_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5j.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5j.js") + """    const advanceToNextEraImmediate = () => {
""")


def p5j_ui(B):
    rep = B.rep
    # 루트: 모바일 상단 바 · 터치 표식
    rep('''        "data-cine": hud.cine ? "1" : "0"
      },''', '''        "data-cine": hud.cine ? "1" : "0",
        "data-r41mob": (R41J_MOBILE.on = r41jMob({ wide })) ? "1" : "0", /* [R41 P5] P5-J 모바일 상단 바(터치 · 낮은 가로 화면) */
        "data-r41touch": R41J_TOUCH.on ? "1" : "0"
      },''')
    # 상단 바 1줄: 스테이지 · 이름 뒤에 지금 전투 · 하트(모바일만)
    rep('React.createElement("span", { className: "text-amber-200 truncate" }, eraData.name))',
        'React.createElement("span", { className: "text-amber-200 truncate" }, eraData.name), r41jHdr(hud, r39StageUi))')
    rep('''            "aria-label": "\\uAC1C\\uBC1C\\uC790 \\uBC14"
          },''', '''            "aria-label": "\\uAC1C\\uBC1C\\uC790 \\uBC14",
            "data-r41j-dev": "1"
          },''')
    rep('{ className: "flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1 text-[10px] font-black tabular-nums" }',
        '{ className: "flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1 text-[10px] font-black tabular-nums", "data-r41j-row": "score" }')
    # 일시정지 창: SCORE · HI · 격파 · K.O. · DEV
    rep('BRAND_KO), /* @__PURE__ */ React.createElement("table", { className: "w-full mt-4 text-[10px] font-bold text-left" }',
        'BRAND_KO), r41jPauseStats(hud, Math.max(hiScore, hud.score), hud.killGoal || eraData.requiredKills, devMode, setDevMode), /* @__PURE__ */ React.createElement("table", { className: "w-full mt-4 text-[10px] font-bold text-left" }')
    rep('React.createElement("td", { className: "py-1 text-right text-amber-300 font-black" }, k)',
        'React.createElement("td", { className: "py-1 text-right text-amber-300 font-black" }, r41jK(k))')
    rep('className: "w-full max-w-sm bg-slate-900 border-2 border-sky-400/70 rounded-3xl p-5 text-center shadow-2xl" }',
        'className: "w-full max-w-sm bg-slate-900 border-2 border-sky-400/70 rounded-3xl p-5 text-center shadow-2xl", "data-r41j-pause": "1", "data-r40-scroll": "1" }')
    # 퀴즈: 94dvh 스크롤 · 낮은 화면 2열(CSS)
    rep('gameState === "SPEED_QUIZ" && activeSpeedQuiz && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4" }',
        'gameState === "SPEED_QUIZ" && activeSpeedQuiz && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4", "data-r41j-quiz": "1" }')
    rep('"bg-slate-900 w-full max-w-md rounded-3xl border-2 border-amber-400 shadow-2xl overflow-hidden"',
        '"bg-slate-900 w-full max-w-md rounded-3xl border-2 border-amber-400 shadow-2xl max-h-[94dvh] overflow-y-auto", "data-r40-scroll": "1", "data-testid": "quiz-box"')
    rep('React.createElement("div", { className: "grid grid-cols-1 gap-2" }, activeSpeedQuiz.options.map(',
        'React.createElement("div", { className: "grid grid-cols-1 gap-2 r41j-qopts", "data-testid": "quiz-opts" }, activeSpeedQuiz.options.map(')
    # 알림: 모바일 1.3초 토스트
    rep('setTimeout(() => setRelicBanner(null), 3700)', 'setTimeout(() => setRelicBanner(null), r41jMs(3700))')
    rep('setTimeout(() => setSkillBanner(null), 3700)', 'setTimeout(() => setSkillBanner(null), r41jMs(3700))')
    rep('ms: R41_UNLOCK.ms, title:', 'ms: r41jMs(R41_UNLOCK.ms), title:')
    rep('className: "r24-bn r24-sk", "data-testid": "skill-banner",', 'className: "r24-bn r24-sk", "data-testid": "skill-banner", "data-r41j2": relicBanner ? "1" : "0",')
    # 키보드 키 표기 → 터치 용어(터치 기기만 · r41jK)
    rep('React.createElement("kbd", null, C.keys[0])', 'React.createElement("kbd", null, r41jK(C.keys[0]))')
    rep('React.createElement("div", { className: "r41-call-sub" }, C.sub)) : ', 'React.createElement("div", { className: "r41-call-sub" }, r41jK(C.sub))) : ')
    rep('"\\uC870\\uC791 \\xB7 ", skillBanner.keys)', '"\\uC870\\uC791 \\xB7 ", r41jK(skillBanner.keys))')
    rep('React.createElement("div", { className: "r24-note" }, skillBanner.desc)', 'React.createElement("div", { className: "r24-note" }, r41jK(skillBanner.desc))')
    rep('"\\u25B8LV.", nx.lv, " ", nx.short)', '"\\u25B8LV.", nx.lv, " ", r41jK(nx.short))')
    # (잡기 안내 「J 무릎치기 · ←/→+J 던지기」는 보호 구간 drawHeroEnt 안 — 모듈의 R41J_GRAB 심이 그 글자만 바꿔 그린다)
    rep('sn ? "화면 어디든 터치 · 스페이스 · Enter" : "터치 · Enter = 다음"', 'sn ? r41jK("화면 어디든 터치 · 스페이스 · Enter") : r41jK("터치 · Enter = 다음")')
    rep('"\\uAC74\\uB108\\uB6F0\\uAE30 (Esc)"', 'r41jK("\\uAC74\\uB108\\uB6F0\\uAE30 (Esc)")')
    rep('r40SnipeCap("⏱ 지금! 10.00초에 맞춰 터치! (스페이스 · Enter)", N)', 'r40SnipeCap(r41jK("⏱ 지금! 10.00초에 맞춰 터치! (스페이스 · Enter)"), N)')
    rep('''    const setPlayerBubble = (text, duration = 115) => {
''', '''    const setPlayerBubble = (text, duration = 115) => {
      text = r41jK(text); // [R41 P5] P5-J 터치 기기: 키 표기 → 터치 용어
''')
    rep('''    const setCompanionBubble = (text, duration = 105) => {
''', '''    const setCompanionBubble = (text, duration = 105) => {
      text = r41jK(text); // [R41 P5] P5-J
''')
    rep('''    const addDamagePopup = (x, z, y, value, isCrit, badge = null, stackIdx = 0, customColor = null) => {
''', '''    const addDamagePopup = (x, z, y, value, isCrit, badge = null, stackIdx = 0, customColor = null) => {
      if (R41J_TOUCH.on) { value = r41jK(value); badge = r41jK(badge); } // [R41 P5] P5-J
''')


def p5j_relic(B):
    rep = B.rep
    rep('const R = RELIC_ROOMS[era];\n    if (!R) return null;', 'const R = r41jRoom({ era, st: R39_CUR_STAGE }); // [R41 P5] P5-J 스테이지(내부 id)별 사당\n    if (!R) return null;')
    rep('return { era, x: R.x, z: 360, hits: 0, broken: false, shake: 0, cd: 0, brokenT: 0 };', 'return { era, st: R39_CUR_STAGE, x: R.x, z: 360, hits: 0, broken: false, shake: 0, cd: 0, brokenT: 0 };')
    rep('const R = RELIC_ROOMS[ro.era];', 'const R = r41jRoom(ro); /* [R41 P5] P5-J */', 2)
    rep('R41_PROP.relic[ro.era] || R41_PROP.relic[1]', 'R41_PROP.relic[r41jObjEra(ro)] || R41_PROP.relic[1]')
    rep('if (S && R41_PROP.relic[S.era]) L.push(r41PropPath(R41_PROP.relic[S.era]));',
        'const oe41 = S && r41jObjEra({ era: S.era, st: stage }); /* [R41 P5] P5-J */ if (oe41 && R41_PROP.relic[oe41]) L.push(r41PropPath(R41_PROP.relic[oe41]));')
    rep('''if (g.legendPending && LEGEND_RELICS[targetEra]) {
        const LR = LEGEND_RELICS[targetEra];
        g.legend = { era: targetEra, name: LR.name, icon: LR.icon, note: LR.note, art: LEGEND_ART[targetEra] };''',
        '''if (g.legendPending && (r41jLegend(R39_CUR_STAGE) || LEGEND_RELICS[targetEra])) { // [R41 P5] P5-J 전설 성물 = 받는 스테이지(내부 id) 기준
        const LR = r41jLegend(R39_CUR_STAGE) || LEGEND_RELICS[targetEra];
        g.legend = { era: targetEra, name: LR.name, icon: LR.icon, note: LR.note, art: LR.art || LEGEND_ART[targetEra] };''')
    rep('const nextRelic = LEGEND_RELICS[lt.era + 1];', 'const nextRelic = r41jLegend(r41NextId(R39_CUR_STAGE)) || LEGEND_RELICS[lt.era + 1]; /* [R41 P5] P5-J */')
    rep('r41Has("assets/relic/" + W[i] + ".webp")', 'r41Has("assets/relic/" + r41jImg(W[i]) + ".webp")')
    # relicIconUrl 별칭 · PNG 강제는 모듈 조각(r41_mod_p5j.js)에서 감싼다(R41 P5 정적 검사 문자열 보존)


def p5j_sound(B):
    rep = B.rep
    rep('''    const r41snd = { asked: {}, sent: {}, mute: 0, horn: 0, t: {} };
''', '''    Object.assign(R41_SND, R41J_SND); // [R41 P5] P5-J 남은 합성음(오실레이터) → 이미 있는 녹음
    const r41snd = { asked: {}, sent: {}, mute: 0, horn: 0, t: {} };
''')
    rep('''            if (!fb) return;
            DEFS[fb]();
            return;''', '''            if (!fb) return;
            r41jSyn(fb, "fb"); // [R41 P5] P5-J 샘플 받는 중: 합성 폴백 대신 무음(?r41jsnd=0 이면 예전처럼)
            if (R41J_SND_OFF) DEFS[fb](); else R41J_FB.mute++;
            return;''')
    rep('if (DEFS[name]) DEFS[name](); // [R41 P5] P5-D', 'if (DEFS[name]) r41jSyn(name, "def"); if (DEFS[name]) DEFS[name](); // [R41 P5] P5-D')
    rep('''          if (bgmSeq[cmd]) bgmSeq[cmd](arg);
''', '''          if (cmd === "jingle" && R41J_JINGLE[arg]) { // [R41 P5] P5-J 사각파 징글 → 녹음(징 · 나팔 · 낮은 북)
            if (bgmSeq.stop) bgmSeq.stop(0.12);
            R41J_JSTAT.n++; R41J_JSTAT.by[arg] = (R41J_JSTAT.by[arg] || 0) + 1;
            for (const J of R41J_JINGLE[arg]) setTimeout(() => { if (!muted && smpBuf[J[1]]) playSample(J[1], J[2]); }, J[0]);
          } else if (bgmSeq[cmd]) { if (cmd === "jingle" || cmd === "play") r41jSyn(String(arg), "bgm-" + cmd); bgmSeq[cmd](arg); }
''')
    rep('            if (!end41) bgmSeq.play(arg);', '            if (!end41) { r41jSyn(String(arg), "bgm-synth"); bgmSeq.play(arg); }')
    rep('if (bgmWant !== "ending" && bgmSeq) bgmSeq.play(bgmWant);', 'if (bgmWant !== "ending" && bgmSeq) { r41jSyn(String(bgmWant), "bgm-synth"); bgmSeq.play(bgmWant); }')
    rep('const AMB_VOL = { rain: 0.24, blizzard: 0.28, wind: 0.28, fire: 0.26 };', 'const AMB_VOL = { rain: 0.24, blizzard: 0.28, wind: 0.28, fire: 0.42 }; // [R41 P5] P5-J 불 루프 0.26 → 0.42')
    rep('''          const AW = state2 === "PLAYING" && g.weatherMotes ? R34_AMB_BY_WEATHER[g.weatherMotes.wt] : null;
''', '''          const AW = r41jAmb(g, state2, state2 === "PLAYING" && g.weatherMotes ? R34_AMB_BY_WEATHER[g.weatherMotes.wt] : null, r40CineRef.current); // [R41 P5] P5-J 불타는 전장 · 컷씬
''')
    # 활: 당김 핸들 · 발사 때 끊기 · 비행음
    rep('''      // [R37] 새 효과음 엔진(첫 입력 전에는 null) · 시대별 미리 받기
      get r37() {''', '''      // [R41 P5] P5-J 활: draw = 당김(핸들 유지) · shoot = 당김을 25ms 페이드로 끊고 발사음 + 비행음 · load = 미리 받기
      bow41(kind, o) {
        if (!ensure()) return false;
        if (kind !== "load" && muted) return true;
        if (ac.state === "suspended") ac.resume();
        return r41jBowPlay(ac, master, kind, o);
      },
      // [R37] 새 효과음 엔진(첫 입력 전에는 null) · 시대별 미리 받기
      get r37() {''')
    rep('    const r41Bow = (name, o) => { try { const E = r37();',
        '    const r41Bow = (name, o) => { try { if (r41jBowRoute(sfxRef.current, name, o)) { R41_BOW_STAT[name] = (R41_BOW_STAT[name] || 0) + 1; return true; } /* [R41 P5] P5-J */ const E = r37();')


def p5j_game(B):
    rep = B.rep
    # 500 K.O. 단위 대형 강조
    rep('''      for (let i = 0; i < R41_KO_MILE.length; i++) if (st.ko === R41_KO_MILE[i]) { r41KoMilestone(g, st.ko); break; }
''', '''      for (let i = 0; i < R41_KO_MILE.length; i++) if (st.ko === R41_KO_MILE[i]) { r41KoMilestone(g, st.ko); break; }
      if (st.ko % R41J_KO.every === 0) r41jKoFire(g, st.ko); // [R41 P5] P5-J 500 K.O. 단위 대형 깃발 · 붓질 파동 · 북 · 함성(무한)
''')
    rep('''        screenOverlay.push((c) => drawR41Hud(g, c));''', '''        screenOverlay.push((c) => drawR41Hud(g, c));
        screenOverlay.push((c) => r41jKoDraw(g, c)); // [R41 P5] P5-J 500 K.O. 깃발''')
    # ST.7 밸런스
    rep('      } else if (Math.random() < 0.6 * r39Mode().drop) {', '      } else if (Math.random() < 0.6 * r39Mode().drop * r41jDropK()) { /* [R41 P5] P5-J ST.7 ×0.7 */')
    rep('      st.exp += 55;\n      while (st.exp >= st.maxExp) {', '      st.exp += r41jExp(g, 55); // [R41 P5] P5-J 동래성 수성 ×0.3 · ST.7 1막 Lv.4 상한\n      while (st.exp >= st.maxExp) {')
    rep('''      if (type === "MEAT" && r41fSiegeOn(g)) { R41F_STAT.siege.meat++; return; }''', '''      if (type === "MEAT" && r41fSiegeOn(g)) { R41F_STAT.siege.meat++; return; }
      if (r41jDropCut(g)) return; // [R41 P5] P5-J ST.7 임진왜란 아이템 드랍 ×0.70''')
    rep('        if (k === 0) { spawnPickup(px + 170, 424, "HEAL");', '        if (k === 0) { g._r41jKeep = 1; spawnPickup(px + 170, 424, "HEAL"); g._r41jKeep = 0;')
    # 우금치 첫 진지 3(위 · 가운데 · 아래)
    rep('''          spawnEnemyAt(R - 120, 372, { unit: "GATLING", keepPos: true });
          spawnEnemyAt(R - 150, 468, { unit: "GATLING", keepPos: true });''', '''          for (const N of R41J_BAL.st8Nests) spawnEnemyAt(R - N[0], N[1], { unit: "GATLING", keepPos: true }); // [R41 P5] P5-J 첫 진지 3(Z 위 · 가운데 · 아래)''')
    # 대조영 보폭 동기(MANIFEST sync 가 늦게 덮으므로 그 뒤에 amp 를 다시 맞춘다)
    rep('if (R.sync) for (const k of Object.keys(R.sync)) R41_SYNC[k] = Object.assign({}, R41_SYNC[k], R.sync[k]);',
        'if (R.sync) for (const k of Object.keys(R.sync)) R41_SYNC[k] = Object.assign({}, R41_SYNC[k], R.sync[k]);\n    if (typeof r41jSyncFix === "function") r41jSyncFix(); // [R41 P5] P5-J 대조영 amp 9 → 6')


def p5j_dev(B):
    B.rep("""          r41gCineAt: (i, sec) => {""", """          // [R41 P5] P5-J 검증(모바일 UI · 성물 매핑 · 합성음 감사 · 활 · 불 · 500 K.O. · 엔딩 +10초 · 밸런스 · 대조영)
          r41p5j: () => ({ touch: Object.assign({}, R41J_TOUCH), mob: R41J_MOBILE.on, stat: Object.assign({}, R41J_STAT), syn: Object.assign({}, R41J_SYN.n), synBy: Object.assign({}, R41J_SYN.by), sndOff: R41J_SND_OFF, fb: Object.assign({}, R41J_FB), jingle: JSON.parse(JSON.stringify(R41J_JSTAT)), r41snd: sfxRef.current && sfxRef.current.sampleStats ? sfxRef.current.sampleStats.r41 : null, bow: Object.assign({ st: R41J_BOW.st, bufs: Object.keys(R41J_BOW.buf) }, R41J_BOW.stat), fire: Object.assign({}, R41J_FIRE.stat), amb: sfxRef.current && sfxRef.current.ambStats ? { want: sfxRef.current.ambStats.want, vol: sfxRef.current.ambStats.wantVol } : null, ko: { n: R41J_KO.n, drawn: R41J_KO.drawn, log: R41J_KO.log.slice(), live: !!gameRef.current.r41jKo }, end: Object.assign({ secs: R41_FIN.secs, trib: R40_CINE.tribute.shots.map((s) => s.d) }, R41J_END.stat), bal: Object.assign({ lv: gameRef.current.stats.level, cap: r41jCap(gameRef.current), gat: (gameRef.current.enemies || []).filter((e) => e.unit === "GATLING" && e.state !== "DYING").length, mobileMax: R41_GATX.mobileMax, mobileAt: R41_GATX.mobileAt.slice() }, R41J_BAL.stat), arrow: R41J_ARROW.n, run: { pdx: Object.assign({}, ACTOR_SPEC.st04_hero.poseDX), sync: R41_SYNC.st04_hero ? Object.assign({}, R41_SYNC.st04_hero) : null } }),
          r41jTouch: (on) => { R41J_TOUCH.on = !!on; R41J_TOUCH.why = "dev"; return R41J_TOUCH.on; },
          r41jSynTrace: (on) => { R41J_SYN.trace = !!on; R41J_SYN.n = {}; R41J_SYN.by = {}; return true; },
          r41jKoAt: (n) => { const g = gameRef.current; g.stats.ko = n - 1; r41Ko(g, null); return !!g.r41jKo; },
          r41jRelicMap: () => [1, 2, 3, 4, 5, 6, 7, 11, 12, 8, 9, 10].map((st) => { const S = R39_STAGES[st], R = r41jRoom({ era: S.era, st }), L = r41jLegend(st), W = R41_WEAPON_REWARD[st] || null; return { st, no: r41No(st), era: S.era, room: R ? R.relic : null, obj: R ? R.obj : null, objImg: R41_PROP.relic[r41jObjEra({ era: S.era, st })] || null, legend: L ? L.name : null, legendImg: L ? relicIconUrl(L.art) : null, weapon: W ? W.map((id) => RELIC_ARTS[id] ? RELIC_ARTS[id].name : "?" + id) : null, weaponImg: W ? W.map((id) => relicIconUrl(id)) : null }; }),
          r41jKeys: (s) => r41jK(s),
          r41jCineCues: () => { const o = {}; for (const k of Object.keys(R40_CINE)) for (const sh of R40_CINE[k].shots || []) for (const q of sh.sfx || []) { const n = String(q[1]); (o[n] || (o[n] = { n: 0, cines: [] })).n++; if (!o[n].cines.includes(k)) o[n].cines.push(k); } return o; },
          r41gCineAt: (i, sec) => {""")


def p5j_css(B):
    # r41_css.css 는 R41 UI 스킨 단계에서 <style id="r41-ui"> 로 들어간다 — P5-J 블록은 그 파일 끝에 있다(따로 할 일 없음)
    pass


def apply_j(B):
    p5j_frag(B)
    p5j_ui(B)
    p5j_relic(B)
    p5j_sound(B)
    p5j_game(B)
    p5j_dev(B)
