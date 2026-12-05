"""R41 P5-M — 본편 최종: 새 녹음 22(음향추가 33 WAV → MP3) · 원화 22 이관 · 송상현 3포즈 자동 정렬 · 연출 연결
(r41_p5.py 끝에서 P5-L 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 에셋 = tools/r41/build_sfx41.py · apply_m41.py 가 넣는다)

[1] 소리: SMP 에 MP3 22개(.mp3 는 확장자 그대로 받는다) · R41_SND 대체 표에 변주(vs) · 연타 감쇠(soft) — 방패 / 가드 / 보스 결계 = 갑옷 타격 · 주인공 막기 = 쇳날 흘림 ·
    저스트 패링 = 밝은 튕김 · 숨결 = 정기 폭발 · 활 당김 = 팽팽한 시위 · 발사 25ms 컷 + 우는살 비행음 · 성물 현현 / 검기 / 문화 파동 / 불꽃 파편 / 인장 결계 / 적장 띠 녹음 ·
    우금치 · 청산리 개틀링 연사(난사 한 번 = 녹음 한 번) · 군민 위기(동래성 1막 · 병자호란 · 우금치) · 단비 첫 대형 포탈 · 10영웅 릴레이 포탈
[2] 원화: 이성계 저격 조준 → draw1 → draw2 → draw3 → 발사 · 화살 스프라이트 + 가산 잔상 · 우금치 개틀링 진지 · 印 도장 · 붓 띠 · 史 낙관 · 루비 하트 ·
    엔딩 2026 반도체 · K-팝(와이프 뒤 2.9초씩) · 왕건 달리기 poseDX · 보폭 재보정
[3] 송상현: R41L_SONG_FC 전부 228
조각: r41_mod_p5m.js(모듈 범위) · r41_app_p5m.js(App 범위) · CSS 는 r41_css.css 끝(P5-M 블록)
"""


def p5m_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5m.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5m.js") + """    const advanceToNextEraImmediate = () => {
""")


def p5m_sound(B):
    rep = B.rep
    # 새 녹음 표 합치기(P5-L 표 뒤 = P5-L 숨결 임시 cut_sever 를 덮는다)
    rep('''    Object.assign(R41_SND, R41L_SND); // [R41 P5] P5-L 숨결 '뚭'(breath_finisher) → cut_sever 녹음(P5-M sfx_combo5_burst 전 임시)
''', '''    Object.assign(R41_SND, R41L_SND); // [R41 P5] P5-L 숨결 '뚭'(breath_finisher) → cut_sever 녹음(P5-M sfx_combo5_burst 전 임시)
    Object.assign(SMP, R41M_SMP); Object.assign(SMP_VOL, R41M_SMP_VOL); Object.assign(SMP_MAXV, R41M_SMP_MAXV); Object.assign(SMP_JIT, R41M_SMP_JIT); Object.assign(R41_SND, R41M_SND); // [R41 P5] P5-M 새 녹음 22(MP3) · 갑옷 / 쇳날 / 숨결 / 성물 / 개틀링 / 군민 / 포탈
''')
    # 샘플 로더: .mp3 는 확장자 그대로
    rep("fetch(`assets/sfx/${SMP[key]}.wav`)", "fetch(`assets/sfx/${r41mSmpFile(SMP[key])}`)")
    rep('''          smpBuf[key] = b;
''', '''          smpBuf[key] = b; if (R41M_SMP[key]) R41M_STAT.ready[key] = 1; // [R41 P5] P5-M 새 녹음 받음
''')
    # 대체 표의 변주(vs): 번갈아 고르고 연타는 작게
    rep('''          if (!smpBuf[Q41.to]) { r41snd.mute++; return; }
''', '''          if (Q41.vs) { const M41 = r41mPick(Q41, smpBuf, o); if (!M41) { r41snd.mute++; return; } name = M41.to; o = M41.o; r41snd.sent[name] = (r41snd.sent[name] || 0) + 1; } else { // [R41 P5] P5-M 변주 · 연타 감쇠
          if (!smpBuf[Q41.to]) { r41snd.mute++; return; }
''')
    rep('''          r41snd.sent[name] = (r41snd.sent[name] || 0) + 1;
        }
        voices++;''', '''          r41snd.sent[name] = (r41snd.sent[name] || 0) + 1;
          } /* [R41 P5] P5-M */
        }
        voices++;''')
    # 주인공 저스트 패링 · 능동 막기 = 쇳날(서로 다른 녹음) — 적 가드 칩 · 보스 결계 · 방패 정면 = 'guard' / 'guardShield' = 갑옷 타격(표)
    rep('''      addTrauma(0.16);
      sfx("counter");
      st.ult = Math.min(100, st.ult + PARRY_ULT_GAIN);''', '''      addTrauma(0.16);
      sfx("parryJust"); // [R41 P5] P5-M 저스트 패링 = 밝은 쇳날 튕김(sfx_guard_deflect_02)
      st.ult = Math.min(100, st.ult + PARRY_ULT_GAIN);''')
    rep('''        addTrauma(0.08);
        sfx("guard");
        spawnSparks(p.x + p.facing * 26''', '''        addTrauma(0.08);
        sfx("guardDeflect"); // [R41 P5] P5-M 주인공 막기 = 쇳날 흘림(sfx_guard_deflect_01)
        spawnSparks(p.x + p.facing * 26''')
    # P5-L 성물 연출의 빌린 소리 → 새 녹음
    rep('sfx("buddhaBell", { v: 0.8 });', 'sfx("relicManifest", { v: 1 }); /* [R41 P5] P5-M 성물 현현 = 공명(종 대신) */')
    rep('sfx("whooshBlade", { v: 0.7, r: 1.2 });', 'sfx("swordWave", { v: 1 }); /* [R41 P5] P5-M 무기 계열 검기 */')
    rep('sfx("bombBlast", { v: 0.35, r: 1.35 });', 'sfx("fireShard", { v: 1, r: 0.88 + Math.random() * 0.3 }); /* [R41 P5] P5-M 화약 계열 불꽃 파편(피치 변주) */')
    rep('sfx("parryCounter", { v: 0.5 });', 'sfx("sealShield", { v: 1 }); /* [R41 P5] P5-M 인장 결계 */')
    rep('sfx("buddhaChime", { v: 0.6 });', 'sfx("culturePulse", { v: 1 }); /* [R41 P5] P5-M 문화 계열 금빛 파동 */')
    rep('sfx("warHorn", { v: boss ? 0.5 : 0.35, r: boss ? 0.92 : 1.05 });', 'sfx("generalBand", { v: boss ? 1 : 0.75, r: boss ? 0.97 : 1.03 }); /* [R41 P5] P5-M 적장 띠 = 장수 북 · 나팔 */')
    # 개틀링 · 기관총 연사(우금치 · 청산리): 난사 한 번 = 녹음 한 번
    rep('        if (!(r37() && !tl.mg && (tl.shot === "arrow"', '        if (tl.mg && r41mMgShot(g, o, tl)) ; /* [R41 P5] P5-M 개틀링 연사 */ else if (!(r37() && !tl.mg && (tl.shot === "arrow"')
    # 군민 위기
    rep('      r41lTick(g); // [R41 P5] P5-L', '      r41mTick(g); // [R41 P5] P5-M 군민 위기(동래성 1막 · 병자호란 · 우금치)\n      r41lTick(g); // [R41 P5] P5-L')
    # 단비 「신시 어셈블」: 첫 대형 포탈 · 10영웅 릴레이 소환 포탈
    rep('          R41I_STAT.trig = { why', '          sfx("portalOpen1", { v: 1 }); R41M_STAT.portal.open++; // [R41 P5] P5-M 첫 대형 포탈(Reverse swelling)\n          R41I_STAT.trig = { why')
    rep('          if (vt === R41I_EM[i] - R41I.open + 2) sfx("swing"', '          if (vt === R41I_EM[i] - R41I.open) { sfx("portalOpen2", { v: 1 }); R41M_STAT.portal.hero++; } /* [R41 P5] P5-M 영웅 소환 포탈(Powerful vortex) */\n          if (vt === R41I_EM[i] - R41I.open + 2) sfx("swing"')


def p5m_art(B):
    rep = B.rep
    # 이성계 저격 전경: 조준 → draw1 ~ 3 → 발사(새 원화) · 못 받았으면 옛 2장
    rep('      r41SnipeFg(S, N, now, pull); // [R41 P5] P5-F', '      if (!r41mSnipeFg(S, N, now, pull)) r41SnipeFg(S, N, now, pull); // [R41 P5] P5-F')
    # 성물 현현 印 = 붉은 인주 돌 도장 원화
    rep('c.fillStyle = "#b91c1c"; c.fillRect(-ss / 2, -ss / 2, ss, ss);',
        'const si41 = r41Img(R41M_UI.seal); if (si41) { const s2 = ss * 1.32; c.drawImage(si41, -s2 / 2, -s2 / 2, s2, s2); R41M_STAT.ui.seal++; c.restore(); } else { /* [R41 P5] P5-M 印 도장 원화 */ c.fillStyle = "#b91c1c"; c.fillRect(-ss / 2, -ss / 2, ss, ss);')
    rep('c.fillText("印", 0, 2);\n      c.restore();\n    }', 'c.fillText("印", 0, 2);\n      c.restore(); } /* [R41 P5] P5-M */\n    }')
    # 적장 띠 = 먹 붓자국 원화(양끝 갈필) · 글자 바탕 한 번 더 짙게
    rep('c.fillStyle = "rgba(8,5,3,0.9)";', 'const bg41 = r41mBandBg(c, y, h, w, env); /* [R41 P5] P5-M 붓 띠 원화 */ c.fillStyle = bg41 ? "rgba(8,5,3,0)" : "rgba(8,5,3,0.9)";')
    rep('c.fillStyle = B.col; c.globalAlpha = env * 0.85;', 'c.fillStyle = B.col; c.globalAlpha = env * (bg41 ? 0 : 0.85);')
    rep('c.lineJoin = "round"; c.lineWidth = Math.max(5, px * 0.2);', 'c.lineJoin = "round"; c.lineWidth = Math.max(bg41 ? 7 : 5, px * (bg41 ? 0.26 : 0.2));')


def p5m_dev(B):
    B.rep("""          r41gCineAt: (i, sec) => {""", """          // [R41 P5] P5-M 검증(새 녹음 · 변주 · 활 · 개틀링 · 군민 · 포탈 · 저격 · 화살 · 진지 · UI · 엔딩 · 송상현 · 왕건 보폭)
          r41p5m: () => { const g = gameRef.current, S = sfxRef.current, ss = S && S.sampleStats; const SA = r40SA(); const MG = SA && SA.mobs && SA.mobs.MG_NEST; return { stat: JSON.parse(JSON.stringify(R41M_STAT)), off: R41M_OFF, smp: R41M_SMP, snd: R41M_SND, live: { guard: R41_SND_K("guard"), guardShield: R41_SND_K("guardShield"), breath: R41_SND_K("breath") }, loaded: ss ? ss.loaded : null, failed: ss ? ss.failed : null, by: ss ? Object.assign({}, ss.by) : null, r41snd: ss && ss.r41 ? { sent: Object.assign({}, ss.r41.sent), mute: ss.r41.mute } : null, bow: { f: Object.assign({}, R41J_BOW_F), st: R41J_BOW.st, buf: Object.keys(R41J_BOW.buf), stat: Object.assign({}, R41J_BOW.stat), cfg: R41M_BOW }, snipe: R41M_SNIPE.last, fg: R41_SNIPE_FG.last, mgPlan: MG ? MG.name || (MG.A && MG.A.name) || "art" : SA && SA.mobs ? "keys:" + Object.keys(SA.mobs).join(",") : null, mgFiles: MG && MG.files ? Object.values(MG.files) : MG && MG.A && MG.A.files ? Object.values(MG.A.files) : null, mgRes: performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /mg_nest/.test(n)).map((n) => n.split("/").pop()), songFc: Object.assign({}, R41L_SONG_FC), song: g.r41kSong ? { mode: g.r41kSong.mode, x: Math.round(g.r41kSong.x) } : null, run: R41_SYNC.st05_hero ? Object.assign({}, R41_SYNC.st05_hero) : null, pdx: Object.assign({}, ACTOR_SPEC.st05_hero.poseDX), secs: R41_FIN.secs, lib: R40_CINE.liberation1945.shots.map((s) => ({ d: s.d, art: s.art41 || null, cap: s.cap, carry: !!s.carry41, wipe: !!s.wipe41, m: s.m41 || null })), trib: R40_CINE.tribute.shots.map((s) => s.d), mark: { semicon: R41H_MARK.end_semicon_2026, kpop: R41H_MARK.end_kpop_2026 }, warm: R41H_WARM.filter((p) => /2026/.test(p)), panic: g.r41m ? Object.assign({}, g.r41m) : null, ui: { seal: R41M_UI.seal, img: [R41M_UI.seal, R41M_UI.band, R41M_UI.shi, R41M_UI.heart].map((p) => p.split("/").pop() + ":" + (R41_IMG[p] ? R41_IMG[p].st : "none")) } }; },
          r41mPlay: (n, o) => { sfx(n, o || {}); return true; },
          r41mBow: (k, o) => !!(sfxRef.current && sfxRef.current.bow41 && sfxRef.current.bow41(k, o || {})),
          r41gCineAt: (i, sec) => {""")


def apply_m(B):
    p5m_frag(B)
    p5m_sound(B)
    p5m_art(B)
    p5m_dev(B)
