"""R41 P5-L — 아이폰 가로 HUD · 이모지 0 · 성물 재설계 · 컷씬 / NPC / 몹 · 전투 연출 · P5-M 사전 진단
(r41_p5.py 끝에서 P5-K 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 새 이미지 / 음원 없음 — shinsi-R40/ · MANIFEST.json 그대로)

[1] 모바일: 일시정지 / 음소거 = 캡슐과 K.O. 사이 틈 · 캡슐 구역 이름 = 전장 짧은 이름 1:1 표 · 보스 체력바 = 방향 패드와 행동 패드 사이 폭 · '막기' = 돌진 바로 위 고정(성물 뱃지 칩 제거)
[2] OS 컬러 이모지 0: DOM(React.createElement) · 캔버스(fillText / strokeText / measureText) 글자를 그리는 순간 바꾼다 — 📜 → 붉은 낙관 [史] · 알림 → 금빛 ◆ · ♥ → 단색 루비 하트(CSS)
[3] 성물: 단비 옆 24×24 금테 슬롯 · 성물 현현(0.7초 슬로 · 금빛 먹 비네트 · 印 · 종 · 1.2초 자동 복귀 · 공격 = 즉시) · 계열 패시브 4종 · 일시정지 성물함 · 광복 결과 한 줄
[4] 수자기 원래 3장(+1894 동학 · 우금치 다리 자막) · 송상현 접지(깊이 정렬 · 무거운 그림자) · 호랑이 증원 = 늑대 / 하이에나 원화 · 우금치 기관총 진지 원화 + 증원
[5] 이름표 40px 붓글씨 · 등장 섬광 + '적장 OOO!' 띠 · 단비 10영웅 0.12초 돌출 → 일격 → 0.5초 잔상 · 탄피 1/4 · 대조영 / 왕건 보폭(amp 5 · 접지 4)
[6] 소리: 숨결 '뚭'(breath_finisher) → cut_sever 녹음(P5-M 전 임시)
조각: r41_mod_p5l.js(모듈 범위) · r41_app_p5l.js(App 범위) · CSS 는 r41_css.css 끝(P5-L 블록)
"""


def p5l_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5l.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5l.js") + """    const advanceToNextEraImmediate = () => {
""")


def p5l_sound(B):
    B.rep('''Object.assign(R41_SND, R41K_SND); // [R41 P5] P5-K 돌 녹음(rock_hit) · 막힘 / 돌진 재배치
''', '''Object.assign(R41_SND, R41K_SND); // [R41 P5] P5-K 돌 녹음(rock_hit) · 막힘 / 돌진 재배치
    Object.assign(R41_SND, R41L_SND); // [R41 P5] P5-L 숨결 '뚭'(breath_finisher) → cut_sever 녹음(P5-M sfx_combo5_burst 전 임시)
''')


def p5l_ui(B):
    rep = B.rep
    # 패드: 성물 · 전설 글자 뱃지 제거(부적 남은 시간만 — 칩 줄은 CSS 로 패드 위에 띄워 격자를 밀지 않는다)
    rep('(hud.relic || hud.legend || hud.item && hud.item.charmT > 0) && /* @__PURE__ */ React.createElement(',
        '(hud.item && hud.item.charmT > 0) && /* @__PURE__ */ React.createElement( /* [R41 P5] P5-L 성물 뱃지 → 단비 옆 슬롯 */')
    rep('hud.relic && /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded-full bg-amber-500/20',
        'false && hud.relic && /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded-full bg-amber-500/20')
    rep('hud.legend && /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded-full bg-yellow-400/20',
        'false && hud.legend && /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded-full bg-yellow-400/20')
    # '막기' 표식(격자 9 ~ 12열 · 1행 고정 = 돌진 바로 위)
    rep('"aria-label": "\\uB9C9\\uAE30"', '"aria-label": "\\uB9C9\\uAE30", "data-r41l-guard": "1"')
    # 보스 체력바: 모바일 = 패드 사이 폭
    rep('hud.boss && /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-1 left-2 right-2 z-20 rounded-lg px-2 py-1 pointer-events-none", style: { ...hudFrame(currentEra), borderColor: "#be123c", ...wide ? { left: "24%", right: "24%", bottom: 8 } : {} } }',
        'hud.boss && /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-1 left-2 right-2 z-20 rounded-lg px-2 py-1 pointer-events-none", "data-r41l-boss": "1", style: { ...hudFrame(currentEra), borderColor: "#be123c", ...wide ? r41lBossPos() : {} } }')
    # 성물 슬롯(단비 옆)
    rep('legend: g.legend ? { icon: g.legend.icon, name: g.legend.name } : null,',
        'legend: g.legend ? { icon: g.legend.icon, name: g.legend.name } : null, relics41: r41lHud(g), /* [R41 P5] P5-L */')
    rep('React.createElement("span", { className: "text-sky-400" }, "AUTO"))',
        'React.createElement("span", { className: "text-sky-400" }, "AUTO")), r41lSlots(hud) /* [R41 P5] P5-L 성물 슬롯 */')
    # 일시정지 성물함 · 광복 결과 한 줄
    rep('r41jPauseStats(hud, Math.max(hiScore, hud.score), hud.killGoal || eraData.requiredKills, devMode, setDevMode)',
        'r41jPauseStats(hud, Math.max(hiScore, hud.score), hud.killGoal || eraData.requiredKills, devMode, setDevMode), r41lPauseBox()')
    rep('" \\uCD5C\\uC885 \\uC561\\uC158 & \\uD55C\\uAD6D\\uC0AC \\uB9AC\\uD3EC\\uD2B8"),',
        '" \\uCD5C\\uC885 \\uC561\\uC158 & \\uD55C\\uAD6D\\uC0AC \\uB9AC\\uD3EC\\uD2B8"), r41lEndRow(),')
    # DOM 직접 글자(textContent)의 ⚠
    rep('el.textContent = warn ? "⚠ 남은 시간 "', 'el.textContent = warn ? "▲ 남은 시간 "')


def p5l_game(B):
    rep = B.rep
    rep('      r41kSongTick(g); // [R41 P5] P5-K', '      r41lTick(g); // [R41 P5] P5-L 성물 현현 · 계열 패시브 · 적장 띠 · 우금치 기관총 증원\n      r41kSongTick(g); // [R41 P5] P5-K')
    # 성물 획득(유물 각성 · 전설 성물) → 슬롯 · 현현
    rep('''      (Array.isArray(g.relicLog) ? g.relicLog : g.relicLog = []).push({ id, tick: g.tick, era: g.era });
''', '''      (Array.isArray(g.relicLog) ? g.relicLog : g.relicLog = []).push({ id, tick: g.tick, era: g.era });
      r41lGain(g, id); // [R41 P5] P5-L 성물 현현 · 슬롯
''')
    rep('''      g.stats.relicId = null;
''', '''      g.stats.relicId = null;
      g.r41lGot = []; g.r41l = {}; g.r41lSealOn = 0; g.r41lMan = null; g.r41lBand = null; // [R41 P5] P5-L 스테이지 성물 슬롯 · 패시브 초기화
''')
    rep('''      if (syncRef.current.gameState !== "TITLE") return;
      if (sfxRef.current) sfxRef.current.unlock();''', '''      if (syncRef.current.gameState !== "TITLE") return;
      R41L_GOT.length = 0; // [R41 P5] P5-L 새 판 = 성물함 비움
      if (sfxRef.current) sfxRef.current.unlock();''')
    # 계열 패시브 연결
    rep('''        if (r41kHit(g, target, { cs, lastStep, big, hitCount, crit: dealtCrit, counter: isCounter })) ;''',
        '''        r41lOnHit(g, target); // [R41 P5] P5-L 무기 계열 4타 검기
        if (r41kHit(g, target, { cs, lastStep, big, hitCount, crit: dealtCrit, counter: isCounter })) ;''')
    rep('r41kSkillSnd(g, "upper", p);', 'r41kSkillSnd(g, "upper", p); r41lFire(g, p, "upper");')
    rep('r41kSkillSnd(g, "dash", p, evo);', 'r41kSkillSnd(g, "dash", p, evo); r41lFire(g, p, "dash");')
    rep('if (r41iProt(g)) { R41I_STAT.guardBlock++; return "shield"; }', 'if (r41lSeal(g)) return "shield"; /* [R41 P5] P5-L 인장 결계 */ if (r41iProt(g)) { R41I_STAT.guardBlock++; return "shield"; }')
    # 1시대 호랑이 증원(역할 없음 → 절차 노란 줄무늬 사각) = 늑대 / 하이에나 원화
    rep('''      if (opts.role && era === 1) {
''', '''      if (era === 1 && !opts.role && !opts.unit && !opts.elite && !opts.mid) { R41L_STAT.tiger.role++; opts = Object.assign({}, opts, { role: R41L_STAT.tiger.role % 3 === 2 ? "HYENA" : "WOLF" }); } // [R41 P5] P5-L 호랑이 증원 = 원화 짐승
      if (opts.role && era === 1) {
''')
    # 우금치 4구역 기관총 진지 동시 3까지
    rep('(R39_CUR_STAGE === 9 || R39_CUR_STAGE === 10 ? 2 : 1)) id = melee;', '(R39_CUR_STAGE === 8 && g.zoneIdx === 3 ? 3 : R39_CUR_STAGE === 9 || R39_CUR_STAGE === 10 ? 2 : 1)) id = melee;')
    # 이름표 40px 붓글씨
    rep('overlay.push((o) => drawTextSprite(o, tag, tx, ty, "900 15px system-ui, sans-serif", 15, tc, "#090d16", 3));',
        'overlay.push((o) => r41lTag(o, en, tag, tx, ty, tc)); // [R41 P5] P5-L 중간 보스 · 장수 = 40px 붓글씨')
    rep('drawContactShadow(ctx, b.x, b.z, AB ? AB.footW : sheet.footW || 120, b.y);',
        'drawContactShadow(ctx, b.x, b.z, AB ? AB.footW : sheet.footW || 120, b.y); g._r41lBT = { x: b.x, y: b.z - b.y - (AB && AB.topH || sheet.topH || 200) - 30, f: performance.now(), name: r41lBossName(g) }; // [R41 P5] P5-L 보스 이름표')
    # 송상현 = 깊이 정렬 개체
    rep('        if (g.bossActive && g.boss) entities.push({ z: g.boss.z, k: "B", o: g.boss });',
        '        if (g.bossActive && g.boss) entities.push({ z: g.boss.z, k: "B", o: g.boss });\n        if (g.r41kSong) entities.push({ z: g.r41kSong.z, k: "SS", o: g.r41kSong }); // [R41 P5] P5-L 송상현 깊이 정렬')
    rep('          if (ent.k === "R4") drawR40Ent(ent.o, g);', '          if (ent.k === "SS") r41lSongBody(g, ctx); // [R41 P5] P5-L\n          else if (ent.k === "R4") drawR40Ent(ent.o, g);')
    # 월드 · 화면 층
    rep('        if (g.boss && g.boss._r41i) { overlay.push((o) => r41iDraw(g, o, frameAssets.hero));',
        '        overlay.push((o) => r41lWorld(g, o)); screenOverlay.push((c) => r41lScreen(g, c)); // [R41 P5] P5-L 검기 · 파편 · 파동 · 보스 이름표 / 적장 띠 · 성물 현현\n        if (g.boss && g.boss._r41i) { overlay.push((o) => r41iDraw(g, o, frameAssets.hero));')


def p5l_dev(B):
    B.rep("""          r41gCineAt: (i, sec) => {""", """          // [R41 P5] P5-L 검증(이모지 · 캡슐 표 · 성물 · 수자기 · 송상현 · 호랑이 증원 · 기관총 · 이름표 · 소환 · 탄피 · 보폭 · 소리)
          r41p5l: () => { const g = gameRef.current, N = g.r41kSong; return { stat: JSON.parse(JSON.stringify(R41L_STAT)), zones: [1, 2, 3, 4, 5, 6, 7, 11, 12, 8, 9, 10].map((st) => ({ st, z: r39ZoneLabels(st).map((z) => z.name), s: r39ZoneLabels(st).map((z) => r41kShort(z.name)) })), sujagi: R40_CINE.sujagi.shots.map((s) => ({ d: s.d, cap: s.cap, k: s.k41 || null })), sum: { life: R41I.life, strikeAt: R41I.strikeAt, open: R41I.open, end: R41I_END, em9: R41I_EM[R41I_EM.length - 1] }, cas: { w: R41I_CASE.w, h: R41I_CASE.h }, run: { st04: R41_SYNC.st04_hero ? Object.assign({}, R41_SYNC.st04_hero) : null, st05: R41_SYNC.st05_hero ? Object.assign({}, R41_SYNC.st05_hero) : null }, got: R41L_GOT.slice(), stageGot: (g.r41lGot || []).slice(), fams: r41lFams(g), man: g.r41lMan ? { id: g.r41lMan.id, fam: g.r41lMan.fam } : null, band: g.r41lBand ? g.r41lBand.name : null, sealOn: !!g.r41lSealOn, slow: g.slowMo, song: N ? { z: N.z, x: Math.round(N.x) } : null, snd: R41L_SND, r41snd: sfxRef.current && sfxRef.current.sampleStats ? sfxRef.current.sampleStats.r41 : null, mgPlan: (() => { const SA = r40SA(); const M = SA && SA.mobs && SA.mobs.MG_NEST; return M ? (M.name || (M.A && M.A.name) || "art") : SA && SA.mobs ? "keys:" + Object.keys(SA.mobs).join(",") : null; })(), l: g.r41l ? { hits: g.r41l.hits || 0, waves: (g.r41l.waves || []).length, shards: (g.r41l.shards || []).length, mgN: g.r41l.mgN || 0 } : null }; },
          r41lAwaken: (id) => { awakenRelic(id); return !!gameRef.current.r41lMan; },
          r41lKill: () => { R41L_MAN.force = 1; return true; },
          r41lHurt: (d) => hurtPlayer(d || 10, "TEST", "#ffffff"),
          r41lFam: (k, v) => { const L = gameRef.current.r41l || (gameRef.current.r41l = {}); L[k] = v; return true; },
          r41gCineAt: (i, sec) => {""")


def apply_l(B):
    p5l_frag(B)
    p5l_sound(B)
    p5l_ui(B)
    p5l_game(B)
    p5l_dev(B)
