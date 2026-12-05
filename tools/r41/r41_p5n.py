"""R41 P5-N — 최종 실기 피드백 마감(새 원화 · 음원 없음 — 코드 · 레이아웃 · 달리기 원화 캔버스 정렬만)
(r41_p5.py 끝에서 P5-M 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 원화 정렬 = tools/r41/apply_n41.py)

[1] 하단 보스 체력바: 패드 사이 가운데 · 폭 +32%(게임 화면의 54% · 좌우 패드 12px 이상) · 배지 / 이름 / PHASE / HP flex + gap(겹침 · 말줄임 0)
[2] 머리 위 이름표 42 / 40 → 22 / 21px · 석장리 동굴곰 = 'MID BOSS' · '中 BOSS' · 역할 띠 없이 이름만
[3] 12시 캡슐 = 전 스테이지 · 구역 정식 전장명 표 · 최대 34vw
[4] 대조영 · 왕건 달리기: poseDX 0(원화 정렬) · amp 1 · 8장 4틱
[5] 우금치 개틀링 진지 1 ~ 4구역 지속 증원 · 사격 엇박 · 피격 경직 완화
[6] ST.11 단비 첫 대형 포탈 임팩트(portal_open_01 정점 동기) · 대사 1.1초 · 10영웅 릴레이 섬광 / 링 / 흔들림
[7] 서희의 담판 말풍선 · 안내 띠 · 카드 3장 레이아웃
[8] 방패 · 방어막 · 아머 · 결계 · 막기 · 패링 · 반격 쇳소리 0(둔탁음 + 500Hz 저역 통과)
[9] 최종 엔딩 ×1.08 · 엔딩곡 박 정수배
조각: r41_mod_p5n.js(모듈 범위) · r41_app_p5n.js(App 범위) · CSS 는 r41_css.css 끝(P5-N 블록)
"""


def p5n_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5n.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5n.js") + """    const advanceToNextEraImmediate = () => {
""")


def p5n_sound(B):
    rep = B.rep
    rep("Object.assign(R41_SND, R41M_SND);", "Object.assign(R41_SND, R41M_SND); Object.assign(R41_SND, R41N_SND); /* [R41 P5] P5-N 막힘 계열 쇳소리 0 */")
    # 표 경로(변주 아님): 저역 통과 · 재생 시작점(포탈 정점 맞춤)을 녹음까지 넘긴다
    rep("          name = Q41.to;\n          o = { v:", "          name = Q41.to; const off41n = o && o.off || 0;\n          o = { v:")
    rep("          r41snd.sent[name] = (r41snd.sent[name] || 0) + 1;\n          } /* [R41 P5] P5-M */",
        "          if (Q41.lp) o.lp = Q41.lp; if (off41n) o.off = off41n; // [R41 P5] P5-N 저역 통과 · 재생 시작점\n          r41snd.sent[name] = (r41snd.sent[name] || 0) + 1;\n          } /* [R41 P5] P5-M */")
    rep("      gn.gain.value = (SMP_VOL[name] || 0.7) * (o && o.v || 1);\n      src.connect(gn);",
        "      gn.gain.value = (SMP_VOL[name] || 0.7) * (o && o.v || 1);\n      if (o && o.lp) { const lp41n = ac.createBiquadFilter(); lp41n.type = \"lowpass\"; lp41n.frequency.value = o.lp; lp41n.Q.value = 0.5; src.connect(lp41n); lp41n.connect(gn); R41N_STAT.snd++; } else /* [R41 P5] P5-N 500Hz 저역 통과(쇳소리 0) */\n      src.connect(gn);")
    # 합성음 폴백(녹음 못 받았을 때)의 반격 '깡'(1320Hz 삼각파) → 낮고 둔탁한 충격
    rep("      counter: () => {\n        tone(\"triangle\", 1320, 660, 0.18, 0.26);", "      counter: () => {\n        tone(\"triangle\", 300, 120, 0.12, 0.2); // [R41 P5] P5-N 쇳소리 1320Hz → 300Hz 둔탁음")
    rep("      src.start();\n      smpStat.played++;","      src.start(0, Math.min(o && o.off || 0, Math.max(0, b.duration - 0.05))); // [R41 P5] P5-N 재생 시작점(포탈 정점)\n      smpStat.played++;")


def p5n_ui(B):
    rep, s = B.rep, B.s
    # [1] 보스 체력바: 자리 + 머리줄
    rep("...wide ? r41lBossPos() : {}", "...wide ? r41nBossPos() : {}")
    i0 = s.index('"data-r41l-boss": "1"')
    a = s.index('React.createElement("div", { className: "flex items-center justify-between text-[10px] font-black leading-none" }', i0)
    b = s.index(', /* @__PURE__ */ React.createElement("div", { className: "relative w-full h-1.5 bg-slate-900', a)
    head = s[a:b]
    assert "PHASE " in head and "hud.boss.hp.toLocaleString()" in head and b - a < 1600, head[:200]
    rep(head, "r41nBossHead(hud) /* [R41 P5] P5-N 배지 · 이름 · PHASE · HP = flex + gap */")
    # [2] 중간 보스 머리 위 = 이름만(1시대 동굴곰의 역할 띠 '동굴곰·강타' 도 뺀다)
    rep("          overlay.push((o) => drawPaleolithicRoleBadge(o, snap, barY - 5));",
        "          if (!en.isMidBoss) overlay.push((o) => drawPaleolithicRoleBadge(o, snap, barY - 5)); else R41N_STAT.tag.badgeCut++; // [R41 P5] P5-N")
    # [3] 12시 캡슐 전장명
    rep('zo ? React.createElement("span", { className: "r41k-zn" }, "· ", r41kShort(zo.name)) : null,',
        'zo ? React.createElement("span", { className: "r41k-zn", "data-r41n-title": "1" }, "· ", r41nTitle(stUi, hud.zone, zo.name)) : null, /* [R41 P5] P5-N 정식 전장명 */')


def p5n_mini(B):
    rep = B.rep
    # [7] 말풍선 = 내용 높이 · 줄간격 1.55
    rep("      S.beginPath(); S.roundRect(310, 54, 350, 136, 14); S.fill(); S.stroke();\n      S.beginPath(); S.moveTo(612, 190); S.lineTo(664, 214); S.lineTo(636, 190); S.closePath(); S.fill();",
        "      S.font = \"800 19px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif\"; const nB41 = Math.min(4, r41Wrap(S, \"\\\"\" + q.say + \"\\\"\", 318).length), bh41 = Math.round(34 + nB41 * R41N_MINI.sayLh + 12); // [R41 P5] P5-N 내용 높이\n"
        "      S.beginPath(); S.roundRect(310, 54, 350, bh41, 14); S.fill(); S.stroke();\n      S.beginPath(); S.moveTo(612, 54 + bh41); S.lineTo(664, 78 + bh41); S.lineTo(636, 54 + bh41); S.closePath(); S.fill();")
    rep("      for (let i = 0; i < L0.length && i < 4; i++) S.fillText(L0[i], 326, 90 + i * 24);",
        "      for (let i = 0; i < L0.length && i < 4; i++) S.fillText(L0[i], 326, 86 + i * R41N_MINI.sayLh + (R41N_MINI.sayLh - 19) / 2); R41N_STAT.mini.bubble++; // [R41 P5] P5-N 줄간격 1.55")
    # 카드 3장: 높이 150 → 92 · 번호 / 문장 세로 가운데 · 줄간격 1.5 · 자간
    rep("        const x = 22 + i * 308, y = 372, w = 296, h = 150;", "        const x = 22 + i * 308, y = R41N_MINI.y, w = 296, h = R41N_MINI.h; // [R41 P5] P5-N 컴팩트 카드")
    rep("        S.fillText(String(i + 1), x + 14, y + 10);",
        "        S.textBaseline = \"middle\"; S.font = \"900 28px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif\"; S.fillText(String(i + 1), x + 18, y + h / 2 + 1);\n"
        "        S.save(); S.globalAlpha = 0.45; S.fillStyle = \"#fbbf24\"; S.fillRect(x + 46, y + 18, 1.5, h - 36); S.restore(); // [R41 P5] P5-N 번호 · 문장 사이 금선")
    rep("        const L1 = r41Wrap(S, M.cards[i], w - 30);\n        for (let k = 0; k < L1.length && k < 4; k++) S.fillText(L1[k], x + 16, y + 42 + k * 24);",
        "        if (\"letterSpacing\" in S) S.letterSpacing = \"0.3px\";\n"
        "        const L1 = r41Wrap(S, M.cards[i], w - 74), n141 = Math.min(3, L1.length), y141 = y + h / 2 - (n141 - 1) * R41N_MINI.lh / 2;\n"
        "        S.textBaseline = \"middle\"; for (let k = 0; k < n141; k++) S.fillText(L1[k], x + 58, y141 + k * R41N_MINI.lh); // [R41 P5] P5-N 세로 가운데 · 줄간격 1.5\n"
        "        if (\"letterSpacing\" in S) S.letterSpacing = \"0px\"; S.textBaseline = \"top\"; R41N_STAT.mini.card++;")
    # 논파 / 오답 표식 = 카드 윗변에 걸친 작은 꼬리표(문장과 겹치지 않게)
    rep('S.fillText("✔ 논파!", x + w - 96, y + 10); }', 'S.fillStyle = "#052e16"; S.fillRect(x + w - 104, y - 13, 92, 26); S.fillStyle = "#4ade80"; S.fillText("✔ 논파!", x + w - 96, y - 10); }')
    rep('S.fillText("✖", x + w - 34, y + 10); }', 'S.fillStyle = "#450a0a"; S.fillRect(x + w - 42, y - 13, 30, 26); S.fillStyle = "#f87171"; S.fillText("✖", x + w - 34, y - 10); }')
    rep("if (y < 366 || y > 528) return;", "if (y < R41N_MINI.y - 8 || y > R41N_MINI.y + R41N_MINI.h + 8) return; // [R41 P5] P5-N 컴팩트 카드 판정")


def p5n_game(B):
    rep = B.rep
    rep("r41mTick(g); // [R41 P5] P5-M", "r41nTick(g); /* [R41 P5] P5-N 포탈 정점 · 우금치 개틀링 증원 */ r41mTick(g); // [R41 P5] P5-M")
    # [5] 기관총 조준 엇박 · 피격 경직 완화
    rep('} else if (S.tactic === "mg") {\n          first = S.aim;', '} else if (S.tactic === "mg") {\n          first = S.aim + r41nMgLag(g, en); // [R41 P5] P5-N 우금치 사격 엇박')
    rep('              if (hurtPlayer(Math.floor(s.dmg * r40ShotK(g, s, p)), s.label, "#fde047") === "parry") r40Reflect(g, s); // [R40 P2] 투사체 패링 반사',
        '              if (hurtPlayer(Math.floor(s.dmg * r40ShotK(g, s, p)), s.label, "#fde047") === "parry") r40Reflect(g, s); // [R40 P2] 투사체 패링 반사\n              r41nMgHit(g, s, p); // [R41 P5] P5-N 기관총 피격 = 짧은 경직 · 긴 무적')
    # [6] 단비 포탈
    rep('          sfx("portalOpen1", { v: 1 }); R41M_STAT.portal.open++;', '          if (!r41nPortalOpen(g, b, I)) sfx("portalOpen1", { v: 1 }); R41M_STAT.portal.open++; /* [R41 P5] P5-N 정점 동기 */')
    rep('{ sfx("portalOpen2", { v: 1 }); R41M_STAT.portal.hero++; }', '{ sfx("portalOpen2", { v: 1 }); R41M_STAT.portal.hero++; r41nRelay(g, I, i); /* [R41 P5] P5-N 릴레이 섬광 · 링 · 흔들림 */ }')
    rep("overlay.push((o) => r41lWorld(g, o)); screenOverlay.push((c) => r41lScreen(g, c));",
        "overlay.push((o) => r41lWorld(g, o)); screenOverlay.push((c) => r41lScreen(g, c)); overlay.push((o) => r41nWorld(g, o)); screenOverlay.push((c) => r41nScreen(g, c)); /* [R41 P5] P5-N */")


def p5n_dev(B):
    B.rep("""          r41gCineAt: (i, sec) => {""", """          // [R41 P5] P5-N 검증(보스바 · 이름표 · 캡슐 · 달리기 · 개틀링 · 포탈 · 서희 · 쇳소리 · 엔딩)
          r41p5n: () => { const g = gameRef.current, P = g.r41nP; return { stat: JSON.parse(JSON.stringify(R41N_STAT)), off: R41N_OFF, tag: { px: Object.assign({}, R41N_TAG), stat: Object.assign({}, R41N_STAT.tag) }, portal: P ? { peak: P.peak ? 1 : 0, u: Math.round(performance.now() - P.t0), syncMs: R41N_STAT.portal.syncMs } : null, relayLive: (g.r41nR || []).length, cfg: Object.assign({}, R41N_PORTAL), cast: R41I.cast, em: R41I_EM.slice(), endT: R41I_END, run: { st04: R41_SYNC.st04_hero ? Object.assign({}, R41_SYNC.st04_hero) : null, st05: R41_SYNC.st05_hero ? Object.assign({}, R41_SYNC.st05_hero) : null, pdx04: Object.assign({}, ACTOR_SPEC.st04_hero.poseDX), pdx05: Object.assign({}, ACTOR_SPEC.st05_hero.poseDX), eff: (() => { const H = r41HA(g); return H ? { name: H.name, pdx: Object.assign({}, H.poseDX) } : null; })() }, snd: ["guard", "guardShield", "guardDeflect", "parryJust", "parryCounter", "counter", "sealShield", "guardUp"].reduce((o, n) => (o[n] = R41_SND_K(n), o), {}), end: { secs: R41_FIN.secs, before: R41N_END.before, after: R41N_END.after, beat: R41N_END.beat, k: R41N_END.k }, titles: R41N_TITLE, mini: Object.assign({}, R41N_MINI), mg: { cfg: R41N_MG, l: Object.assign({}, R41L_MG), live: (g.enemies || []).filter((e) => e.unit === "MG_NEST" && e.state !== "DYING").length, z: g.r41nMg ? JSON.parse(JSON.stringify(g.r41nMg.z)) : null } }; },
          r41nPlay: (n, o) => { sfx(n, o || {}); return true; },
          r41gCineAt: (i, sec) => {""")


def apply_n(B):
    p5n_frag(B)
    p5n_sound(B)
    p5n_ui(B)
    p5n_mini(B)
    p5n_game(B)
    p5n_dev(B)
