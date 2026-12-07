"""R41 PHASE 5 — 289장 마스터 아트 + 12트랙 사운드트랙 통합 · AAA 연출 마감.

 조각: r41_mod_p5.js(모듈 범위) · r41_app_p5.js(App 범위) · r41_draw_p5.js(렌더 범위)
 ① 풀트랙 BGM 엔진(fullLoop · 보스 무중단 · 온디맨드 캐시 · 엔딩곡)         — p5_bgm
 ② 원화 연결: 파생 수치(MANIFEST r41: poseDX · erase · fix · gun · sync) · 스테이지 원화 표  — p5_art
 ③ 총기 4인 무기 분리 리그 · 전 영웅 전투 안무 · 콤보 FX · 컷인 · 보스 배너         — p5_combat
 ④ ST.11 최종 보스 · 배우 / 기믹 교체                                           — p5_actors
 ⑤ 타이틀 · HUD 초상화 · 프롭 · 유적 · 성물                                    — p5_ui
 ⑥ 문구 보정(이전 PHASE 5 초안) · DEV 훅                                       — p5_misc
 곡별 게인 = tools/r41/bgm/bgm_full41.json(브라우저 디코더 실측 → -16 LUFS)"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def p5_bgm(B):
    rep = B.rep
    full = json.load(open(os.path.join(HERE, "bgm", "bgm_full41.json"), encoding="utf-8"))["tracks"]
    rows, stage = [], {}
    end_key = 0
    for f, T in full.items():
        rows.append('  R35_BGM[%d] = { f: "%s", t: "%s", full: true, g: %s, len: %s };' % (T["key"], f, T["title"], T["gain"], T["durationSec"]))
        for s in T["stage"]:
            stage[s] = T["key"]
        if not T["stage"]:
            end_key = T["key"]
    mod = """
  // ═══════════ [R41 P5] 풀트랙 배경음악 10곡(신시 bgm.zip · 원본 그대로) — full = 표지음 · A/B 구간 없이 0초부터 전곡 반복 ═══════════
  //  g = 곡별 출력 게인: 브라우저 디코더로 잰 통합 음량을 -16 LUFS 에 맞춘 배율(tools/r41/bgm/gain41.py) — 타격음 · 합성곡(P4)과 같은 높이
%s
  Object.assign(R41_BGM_STAGE, { %s }); // 내부 스테이지 id → 곡 번호(11스테이지 전부 전용 곡 · 화면 8번의 1 · 2부는 한 곡)
  var R41_BGM_END = %d; // 광복 엔딩 · 크레딧 전용
  // fade = 한 바퀴 끝의 자연 페이드(초 · 다음 바퀴가 그만큼 겹쳐 시작) · bossK = 보스 아레나 강조(+10%%) · rageK = 광폭화 · endXf = 엔딩곡 크로스페이드(초)
  var R41_FULL = { fade: 0.6, bossK: 1.1, rageK: 1.16, endXf: 1.4, keep: 2 };
  // 마지막 스테이지(광복)는 마무리 퀴즈 동안에도 곡을 끊지 않는다 — 엔딩곡으로 크로스페이드하려면 앞 곡이 흐르고 있어야 한다
  var R41_LASTQ = { v: false };
  r41BgmCine = (state) => (state === "CINEMA" || state === "SPEED_QUIZ" && R41_LASTQ.v) && !!R41_BGM_STAGE[R39_CUR_STAGE];
""" % ("\n".join(rows), ", ".join("%d: %d" % (s, k) for s, k in sorted(stage.items())), end_key)
    rep("""  var r41BgmCine = (state) => state === "CINEMA" && !!R41_BGM_STAGE[R39_CUR_STAGE];
""", """  var r41BgmCine = (state) => state === "CINEMA" && !!R41_BGM_STAGE[R39_CUR_STAGE];
""" + mod)

    # ── createFileBgm: 풀트랙 갈래
    rep("""        c.buf = b;
        c.t0 = findMark(b);
        c.state = "ready";""", """        c.buf = b;
        c.t0 = T.full ? 0 : findMark(b); // [R41 P5] 풀트랙: 표지음 없음 — 0초부터
        c.state = "ready";""")
    rep("""      }).catch(() => {
        c.state = "failed";
        stats.failed++;
      });
    };""", """      }).catch(() => {
        c.state = "failed";
        stats.failed++;
        if (opts.onFail) opts.onFail(era); // [R41 P5]
      });
    };""")
    rep("""    const next41 = (era) => { const n = r41BgmNext(); return n && n !== era ? n : era < 10 ? era + 1 : 0; }; // [R41 P4]
    const prune = (era) => {
      const nx = next41(era);
      Object.keys(cache).forEach((k) => {
        const e = +k;
        if (e !== era && e !== nx && cache[k].state !== "loading") delete cache[k];
      });
    };""", """    let pin41 = 0; // [R41 P5] 미리 받아 둔 곡(엔딩곡) — prune 이 지우지 않는다
    // [R41 P5] 풀트랙(3분 · 디코딩하면 곡당 약 60MB)은 미리 받지 않는다 — 스테이지에 들어갈 때 그 곡만 받는다(모바일 메모리)
    const next41 = (era) => { const n = r41BgmNext(); if (R35_BGM[n] && R35_BGM[n].full) return 0; return n && n !== era ? n : era < 10 ? era + 1 : 0; }; // [R41 P4]
    const prune = (era) => {
      const nx = next41(era);
      Object.keys(cache).forEach((k) => {
        const e = +k;
        if (e !== era && e !== nx && e !== pin41 && cache[k].state !== "loading") { delete cache[k]; stats.freed = (stats.freed || 0) + 1; }
      });
    };""")
    rep("""      src.playbackRate.value = c.rate;
      src.connect(c.bus);
      src.start(when, c.t0 + c.start + pos, c.len - pos + R35_BGM_TAIL);
      c.srcs.push(src);
      src.onended = () => {
        const i = c.srcs.indexOf(src);
        if (i >= 0) c.srcs.splice(i, 1);
        try {
          src.disconnect();
        } catch (e) {
        }
      };""", """      src.playbackRate.value = c.rate;
      if (c.full) { // [R41 P5] 풀트랙: 전곡을 0초부터 · 끝 R41_FULL.fade 초는 자연 페이드(다음 바퀴가 그만큼 겹쳐 시작한다)
        const ig = ac.createGain();
        const left = Math.max(0.05, c.dur - pos);
        ig.gain.setValueAtTime(pos > 0.02 ? 1 : 1e-4, when);
        if (pos <= 0.02) ig.gain.linearRampToValueAtTime(1, when + 0.03);
        ig.gain.setValueAtTime(1, when + Math.max(0.04, left - R41_FULL.fade));
        ig.gain.linearRampToValueAtTime(1e-4, when + left);
        src.connect(ig);
        ig.connect(c.bus);
        src.start(when, pos);
        src._ig41 = ig;
      } else {
        src.connect(c.bus);
        src.start(when, c.t0 + c.start + pos, c.len - pos + R35_BGM_TAIL);
      }
      c.srcs.push(src);
      src.onended = () => {
        const i = c.srcs.indexOf(src);
        if (i >= 0) c.srcs.splice(i, 1);
        try {
          src.disconnect();
          if (src._ig41) src._ig41.disconnect();
        } catch (e) {
        }
      };""")
    rep("""    const begin = (era, sec, pos, rate, fadeIn) => {
      const T = R35_BGM[era];
      const C = cache[era];
      const seg = T[sec];
      const bus = ac.createGain();
      const t = ac.currentTime;
      bus.gain.setValueAtTime(1e-4, t);
      bus.gain.linearRampToValueAtTime(1, t + fadeIn);
      bus.connect(out);
      const c = { era, sec, bus, buf: C.buf, t0: C.t0, start: seg[0], len: seg[1], rate, srcs: [], timer: null, refT: t + 0.05, refPos: pos, nextT: 0 };""", """    // [R41 P5] 곡의 출력 세기 = 곡별 게인 × (풀트랙의 보스전 +10% · 광폭화 +16%)
    const lvl41 = (T, sec, rage) => (T.g || 1) * (T.full ? rage ? R41_FULL.rageK : sec === "b" ? R41_FULL.bossK : 1 : 1);
    const emph41 = (c, rage) => {
      const t = ac.currentTime;
      try {
        c.bus.gain.cancelScheduledValues(t);
        c.bus.gain.setTargetAtTime(lvl41(R35_BGM[c.era], c.sec, rage), t, 0.3);
      } catch (e) {
      }
      c.lvl = lvl41(R35_BGM[c.era], c.sec, rage);
    };
    const begin = (era, sec, pos, rate, fadeIn) => {
      const T = R35_BGM[era];
      const C = cache[era];
      const seg = T.full ? [0, Math.max(1, C.buf.duration - R41_FULL.fade)] : T[sec]; // [R41 P5] 풀트랙의 한 바퀴 = 전곡 − 겹치는 페이드
      const bus = ac.createGain();
      const t = ac.currentTime;
      bus.gain.setValueAtTime(1e-4, t);
      bus.gain.linearRampToValueAtTime(lvl41(T, sec, false), t + fadeIn);
      bus.connect(out);
      const c = { era, sec, bus, buf: C.buf, t0: C.t0, start: seg[0], len: seg[1], rate: T.full ? 1 : rate, full: !!T.full, dur: C.buf.duration, lvl: lvl41(T, sec, false), srcs: [], timer: null, refT: t + 0.05, refPos: pos, nextT: 0 };
      if (T.full) rate = 1;""")
    rep("""      play(era, sec) {
        if (!R35_BGM[era]) return false;
        load(era);
        if (!cache[era] || cache[era].state !== "ready") return false;
        if (cur && cur.era === era && cur.sec === sec) return true;
        const had = !!cur;
        kill(cur, 0.4);
        cur = null;
        begin(era, sec, 0, 1, had ? 0.35 : 0.15);
        prune(era);
        load(next41(era)); // [R41 P4] 다음 스테이지의 곡을 미리
        return true;
      },""", """      play(era, sec, xf41) {
        if (!R35_BGM[era]) return false;
        load(era);
        if (!cache[era] || cache[era].state !== "ready") return false;
        if (cur && cur.era === era && cur.sec === sec) return true;
        if (cur && cur.era === era && cur.full) { // [R41 P5] 풀트랙: 보스 아레나에 들어가도 곡을 끊거나 다시 시작하지 않는다 — 세기만 +10%
          cur.sec = sec;
          stats.sec = sec;
          emph41(cur, false);
          stats.keep41 = (stats.keep41 || 0) + 1;
          return true;
        }
        const had = !!cur;
        const xf = xf41 > 0 ? xf41 : 0.4;
        kill(cur, xf);
        cur = null;
        begin(era, sec, 0, 1, had ? Math.max(0.35, xf * 0.9) : 0.15);
        if (pin41 === era) pin41 = 0;
        prune(era);
        load(next41(era)); // [R41 P4] 다음 스테이지의 곡을 미리
        return true;
      },
      // [R41 P5] 곡 상태 · 미리 받기(엔딩곡 — 마지막 보스의 체력이 줄었을 때 한 곡만)
      state: (era) => cache[era] ? cache[era].state : R35_BGM[era] ? "none" : "missing",
      preload(era) {
        if (!R35_BGM[era]) return;
        pin41 = era;
        load(era);
      },
      // 검증용: 지금 곡의 재생 위치를 옮긴다(한 바퀴 끝의 페이드 · 다음 바퀴 겹침을 3분 기다리지 않고 본다)
      seek(pos) {
        if (!cur) return false;
        const c = cur;
        kill(c, 0.05);
        cur = null;
        begin(c.era, c.sec, Math.max(0, Math.min(c.len - 0.05, pos)), 1, 0.05);
        return true;
      },""")
    rep("""      setTempo(m) {
        if (!cur || Math.abs(cur.rate - m) < 1e-3) return;
        const c = cur;""", """      setTempo(m) {
        if (cur && cur.full) { // [R41 P5] 풀트랙은 빠르기를 바꾸지 않는다(다시 시작하지 않는다) — 광폭화는 세기로
          emph41(cur, m > 1.01);
          stats.rate = m;
          return;
        }
        if (!cur || Math.abs(cur.rate - m) < 1e-3) return;
        const c = cur;""")
    rep("""        return { ...stats, playing: !!cur, paused: !!paused, pos: cur ? Math.round(posNow(cur) * 100) / 100 : null, live: cur ? cur.srcs.length : 0, cached: Object.keys(cache).map((k) => k + ":" + cache[k].state) };""",
        """        return { ...stats, playing: !!cur, paused: !!paused, pos: cur ? Math.round(posNow(cur) * 100) / 100 : null, live: cur ? cur.srcs.length : 0, cached: Object.keys(cache).map((k) => k + ":" + cache[k].state),
          full: cur ? !!cur.full : false, lvl: cur ? Math.round(cur.lvl * 1e3) / 1e3 : 0, dur: cur ? Math.round(cur.dur * 100) / 100 : 0, period: cur ? Math.round(cur.len * 100) / 100 : 0, bufs: Object.keys(cache).filter((k) => cache[k].buf).length, pin: pin41 }; // [R41 P5]""")

    # ── 효과음 엔진의 bgm(): 엔딩곡 · 받는 중에는 기다리기 · 실패하면 합성 BGM
    rep("""    let bgmFileOn = false;
    let bgmHold = false;""", """    let bgmFileOn = false;
    let bgmHold = false;
    let bgmPend41 = 0; // [R41 P5] 받는 중이라 기다리는 곡 번호""")
    rep("""        bgmFileInit();
        if (bgmFile) bgmFile.load(1);""", """        bgmFileInit();
        if (bgmFile) bgmFile.load(r41BgmKey(1)); // [R41 P5] 지금 스테이지의 곡 하나만""")
    rep("""        onReady: (era) => {
          if (!bgmWant || bgmHold || era !== bgmEra || bgmFileOn) return;
          if (bgmFile.play(era, bgmWant === "boss" ? "b" : "a")) {
            bgmFileOn = true;
            if (bgmSeq) bgmSeq.stop(0.5);
          }
        }
      });""", """        onReady: (era) => {
          if (!bgmWant || bgmHold || era !== bgmEra || bgmFileOn) return;
          if (bgmFile.play(era, bgmWant === "boss" ? "b" : "a", bgmWant === "ending" ? R41_FULL.endXf : 0)) {
            bgmFileOn = true;
            bgmPend41 = 0;
            if (bgmSeq && bgmWant !== "ending") bgmSeq.stop(0.5);
          }
        },
        // [R41 P5] 곡을 못 받았으면(연결 실패) 예전 합성 BGM 으로 잇는다(엔딩은 승리 징글이 이미 울렸다)
        onFail: (era) => {
          if (!bgmWant || era !== bgmEra || bgmFileOn) return;
          bgmPend41 = 0;
          if (bgmWant !== "ending" && bgmSeq) bgmSeq.play(bgmWant);
        }
      });""")
    rep("""            if (m) bgmEra = r41BgmKey(+m[1]); // [R41 P4] 스테이지 전용 곡(없으면 시대 곡)
            bgmWant = arg;
            bgmHold = false;
            const sec = arg === "boss" ? "b" : m ? "a" : null;
            if (bgmFile && sec && bgmEra && bgmFile.play(bgmEra, sec)) {
              if (!bgmFileOn) bgmSeq.stop(0.3);
              bgmFileOn = true;
              return;
            }
            if (bgmFileOn) {
              bgmFile.stop(0.3);
              bgmFileOn = false;
            }
            bgmSeq.play(arg);
            return;""", """            if (m) bgmEra = r41BgmKey(+m[1]); // [R41 P4] 스테이지 전용 곡(없으면 시대 곡)
            const end41 = arg === "ending"; // [R41 P5] 광복 엔딩 · 크레딧 곡
            if (end41) bgmEra = R41_BGM_END;
            else if (arg === "boss" && R41_BGM_STAGE[R39_CUR_STAGE] && R35_BGM[R41_BGM_STAGE[R39_CUR_STAGE]]) bgmEra = R41_BGM_STAGE[R39_CUR_STAGE];
            bgmWant = arg;
            bgmHold = false;
            const sec = arg === "boss" ? "b" : m || end41 ? "a" : null;
            if (bgmFile && sec && bgmEra && bgmFile.play(bgmEra, sec, end41 ? R41_FULL.endXf : 0)) {
              if (!bgmFileOn && !end41) bgmSeq.stop(0.3);
              bgmFileOn = true;
              bgmPend41 = 0;
              return;
            }
            // [R41 P5] 풀트랙을 받는 중이면 합성 BGM 으로 때우지 않고 기다린다(받으면 onReady 가 튼다) — 앞 곡은 부드럽게 내린다
            if (bgmFile && sec && bgmEra && R35_BGM[bgmEra] && R35_BGM[bgmEra].full && bgmFile.state(bgmEra) === "loading") {
              if (bgmFileOn) {
                bgmFile.stop(end41 ? R41_FULL.endXf : 0.6);
                bgmFileOn = false;
              }
              if (!end41 && bgmPend41 !== bgmEra) bgmSeq.stop(0.3);
              bgmPend41 = bgmEra;
              return;
            }
            bgmPend41 = 0;
            if (bgmFileOn) {
              bgmFile.stop(0.3);
              bgmFileOn = false;
            }
            if (!end41) bgmSeq.play(arg);
            return;""")
    rep("""          if (cmd === "stop" || cmd === "jingle") {
            bgmWant = null;""", """          if (cmd === "stop" || cmd === "jingle") {
            bgmWant = null;
            bgmPend41 = 0;""")
    rep("""        return bgmFileOn ? { ...s, track: bgmWant, playing: true, file: f, fileOn: true } : { ...s, file: f, fileOn: false };
      },""", """        return bgmFileOn ? { ...s, track: bgmWant, playing: true, file: f, fileOn: true } : bgmPend41 ? { ...s, track: bgmWant, playing: false, file: f, fileOn: false, pending: bgmPend41 } : { ...s, file: f, fileOn: false };
      },
      // [R41 P5] 곡이 준비됐는지 · 미리 받기(엔딩곡)
      bgmReady: (k) => !!(bgmFile && bgmFile.ready(k)),
      bgmPreload(k) {
        if (!ensure()) return;
        bgmFileInit();
        if (bgmFile) bgmFile.preload(k);
      },
      bgmSeek: (p) => bgmFile ? bgmFile.seek(p) : false,""")

    # ── syncBgm: 마지막 보스가 쓰러지는 동안 곡 유지 · 엔딩곡 미리 받기 · VICTORY = 엔딩곡
    rep("""        if (state2 === "PLAYING" || r41BgmCine(state2)) {
          const b = g.boss;
          if (b && (b.dying || b.quizTriggered)) want = null;
          else if (g.bossActive && b) {
            want = "boss";
            tempo = b.enraged ? 1.12 : 1;
          } else want = "field" + g.era;
        }""", """        const last41 = !r41NextId(R39_CUR_STAGE) && !g.r40rush && !!R35_BGM[R41_BGM_END]; // [R41 P5] 마지막 스테이지(광복) — 엔딩곡으로 넘어간다
        R41_LASTQ.v = last41 && !!g.bossActive;
        if (state2 === "PLAYING" || r41BgmCine(state2)) {
          const b = g.boss;
          if (b && (b.dying || b.quizTriggered)) want = last41 ? "boss" : null; // [R41 P5] 마지막 보스는 마무리 퀴즈 · 쓰러지는 동안에도 곡을 끊지 않는다(엔딩곡으로 크로스페이드)
          else if (g.bossActive && b) {
            want = "boss";
            tempo = b.enraged ? 1.12 : 1;
          } else want = "field" + g.era;
          // [R41 P5] 마지막 보스의 체력이 45% 아래로 내려가면 엔딩곡을 미리 받아 둔다(디코딩한 곡은 최대 2개)
          if (last41 && b && g.bossActive && !g._end41 && (b.dying || b.hp <= b.maxHp * 0.45) && S.bgmPreload) {
            g._end41 = true;
            S.bgmPreload(R41_BGM_END);
          }
        } else if (state2 === "VICTORY" && R35_BGM[R41_BGM_END] && !g.r40rush) want = "ending"; // [R41 P5] 광복 엔딩 · 크레딧 = 엔딩곡(예전: PLAYING 이 아니면 무음)""")
    rep("""        if (sfxRef.current) sfxRef.current.bgm("jingle", "victory");
        g.bgmCur = "__jingle";
        setGameState("VICTORY");""", """        // [R41 P5] 엔딩곡이 준비돼 있으면 징글 없이 스테이지 곡 → 엔딩곡 크로스페이드(syncBgm 의 VICTORY 갈래). 아직이면 징글을 먼저 울리고 곡은 받는 대로 잇는다
        if (sfxRef.current && sfxRef.current.bgmReady && sfxRef.current.bgmReady(R41_BGM_END)) {
          if (g.bgmCur === "__jingle") g.bgmCur = null;
        } else {
          if (sfxRef.current) sfxRef.current.bgm("jingle", "victory");
          g.bgmCur = "__jingle";
          if (sfxRef.current && sfxRef.current.bgmPreload) sfxRef.current.bgmPreload(R41_BGM_END);
        }
        setGameState("VICTORY");""")
    # DEV 훅: 풀트랙 상태
    rep("""pos: st.file.pos } : null, audio: S ? S.audioState : null }; },""", """pos: st.file.pos, full: st.file.full, lvl: st.file.lvl, dur: st.file.dur, period: st.file.period, bufs: st.file.bufs, pin: st.file.pin, freed: st.file.freed || 0, keep41: st.file.keep41 || 0, live: st.file.live } : null, audio: S ? S.audioState : null, pending: st ? st.pending || 0 : 0, endKey: R41_BGM_END, full: R41_FULL, gains: Object.fromEntries(Object.keys(R35_BGM).filter((k) => R35_BGM[k].full).map((k) => [k, R35_BGM[k].g])) }; },
          r41bgmPreload: (k) => { const S = sfxRef.current; if (S && S.bgmPreload) S.bgmPreload(k || R41_BGM_END); return S && S.bgmReady ? S.bgmReady(k || R41_BGM_END) : false; },
          r41bgmSeek: (p) => { const S = sfxRef.current; return S && S.bgmSeek ? S.bgmSeek(p) : false; },""")


def p5_misc(B):
    rep = B.rep
    # 절망 3컷의 자막: 코 · 귀를 베어 간 일은 주로 정유재란(1597) 때의 일 — 시기를 밝혀 적는다
    rep("""왜군은 가는 곳마다 마을을 불태우고 백성을 해쳤으며, 전공의 증거라며 코와 귀를 베어 갔다(일본 교토에는 지금도 그 무덤이 남아 있다). 절망의 봄 — 그러나 백성들이 스스로 일어선다.""",
        """왜군은 가는 곳마다 마을을 불태우고 백성을 해쳤다. 뒷날 정유재란 때에는 전공의 증거라며 코와 귀까지 베어 갔다(일본 교토에 그 무덤이 남아 있다). 절망의 봄 — 그러나 백성들이 스스로 일어선다.""")
    # 서희 담판: 답 카드 3장을 캔버스 아래 DOM 버튼으로도 낸다(세로 화면의 휴대폰에서는 캔버스 속 글씨가 작다) — 새 CSS 클래스 없음
    rep("""    const r41MiniCine = (R, M) => setR40Cine({ key: R.key, i: M.round, n: 3, cap: r41MiniCap(M), mode: "mini" });""",
        """    const r41MiniCine = (R, M) => setR40Cine({ key: R.key, i: M.round, n: 3, cap: r41MiniCap(M), mode: "mini", cards: M.cards.slice(), phase: M.phase, pick: M.pick });""")
    rep("""        H40("button", { onPointerDown: (e) => { e.stopPropagation(); e.preventDefault(); r40SeqSkip(); }, "data-testid": "cinema-skip",""",
        """        V.mode === "mini" && V.cards ? H40("div", { className: "flex gap-2 mt-1", "data-testid": "mini-cards" }, V.cards.map((txt, i) => H40("button", { key: i, "data-mini": i, onPointerDown: (e) => { e.stopPropagation(); e.preventDefault(); r41MiniPick(i); }, className: "px-3 py-2 rounded-xl border font-black text-[11px] active:scale-95 " + (V.pick === i && V.phase !== "ask" ? "bg-amber-400 text-slate-950" : "bg-slate-800 border-slate-600 text-slate-200") }, (i + 1) + ". " + txt))) : null,
        H40("button", { onPointerDown: (e) => { e.stopPropagation(); e.preventDefault(); r40SeqSkip(); }, "data-testid": "cinema-skip",""")


def p5_art(B):
    rep, readf = B.rep, B.readf
    # 조각
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      const drawR40P3 = (g, S) => {""", readf("r41_draw_p5.js") + """      const drawR40P3 = (g, S) => {""")
    # 굽기: 파편 지우기 · 조각 붙이기(원본 파일은 그대로)
    rep("""    const poses = all.filter((p, i) => loaded[i]);
    const imgs = loaded.filter(Boolean);
    const view = spec ? spec.view : def.view;""", """    const poses = all.filter((p, i) => loaded[i]);
    const imgs = loaded.filter(Boolean);
    r41FixAll(A.files, poses, imgs); // [R41 P5] 파편 지우기 · 이웃 그림에 들어가 있던 조각 붙이기
    const view = spec ? spec.view : def.view;""")
    rep("""    const poses = all.filter((p, i) => loaded[i]);
    const imgs = loaded.filter(Boolean);
    const im0 = imgs[0];""", """    const poses = all.filter((p, i) => loaded[i]);
    const imgs = loaded.filter(Boolean);
    r41FixAll(M.files, poses, imgs); // [R41 P5]
    const im0 = imgs[0];""")
    rep("""      weapon: spec && spec.weapon || null,""", """      weapon: spec && spec.weapon || r41GunRig(A) || null, // [R41 P5] 총기 리그(MANIFEST r41.gun)""")
    rep("""    if (spec && spec.poseDX) Object.assign(out.poseDX, spec.poseDX);""", """    if (spec && spec.poseDX) Object.assign(out.poseDX, spec.poseDX);
    { const R41 = r41Rig(); const D41 = R41 && R41.poseDX && R41.poseDX[r41ActorKey(A)]; if (D41) Object.assign(out.poseDX, D41); } // [R41 P5] 실측 가로 보정(새 전투 자세 · 새 달리기)""")
    rep("""    const RUN_ORDER = ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"];
    out.runs = [];""", """    out.choreo41 = !!(out.frames.atk3 && out.frames.atk4_heavy && out.frames.atk5_fin); // [R41 P5] 새 전투 안무(8 ~ 18자세)
    const RUN_ORDER = ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"];
    out.runs = [];""")
    rep("""      state.manifest = await r.json();
      state.log.push("manifest ok");""", """      state.manifest = await r.json();
      state.log.push("manifest ok");
      r41OnManifest(state.manifest); // [R41 P5] 파생 수치(보폭 동기 · 몸통 축) · 표기""")
    rep("""      try { if (plan.hero2) out.hero2 = await bake(plan.hero2); } catch (e) { fails.push("hero2 " + e.message); } // [R41 P3]""",
        """      try { if (plan.hero2) out.hero2 = await bake(plan.hero2); } catch (e) { fails.push("hero2 " + e.message); } // [R41 P3]
      for (const H41 of [out.hero, out.hero2]) if (H41 && H41.weapon && H41.weapon.gun41 && !H41.weapons) await r41LoadGuns(H41, man.files || {}, dpr, fails); // [R41 P5] 분리 총기 3등급""")
    rep("""    for (const nm of [...R40_COMMON_FX, ...SA.fx || []]) { const k = `assets/fx/${nm}.webp`; if (files[k] || !Object.keys(files).length) P.fx[nm] = k; }
    return P;""", """    for (const nm of [...R40_COMMON_FX, ...SA.fx || []]) { const k = `assets/fx/${nm}.webp`; if (files[k] || !Object.keys(files).length) P.fx[nm] = k; }
    for (const nm of typeof r41StageFx === "function" ? r41StageFx(stage) : []) { const k = `assets/fx/${nm}.webp`; if (files[k]) P.fx[nm] = k; } // [R41 P5] 콤보 · 총기 · 필살 FX(MANIFEST 에 있을 때만 · 모듈 초기화 중의 호출은 건너뜀)
    return P;""")
    rep("""        for (const a of acts) { for (const c of Object.values(a.frames || {})) zero(c); for (const c of Object.values(a.white || {})) zero(c); }""",
        """        for (const a of acts) { for (const c of Object.values(a.frames || {})) zero(c); for (const c of Object.values(a.white || {})) zero(c); for (const w41 of Object.values(a.weapons || {})) zero(w41 && w41.img); }""")
    # 병종 원화 갈래(4번 최종막 = 거란) · 이름표
    rep("""        if (en.unit) return M.byUnit[en.unit] || null;""", """        if (en.unit) { const a41 = r41MobAct(gameRef.current, en.unit); return a41 && M.byUnit[a41] || M.byUnit[en.unit] || null; } // [R41 P5] 구역별 병종 원화""")
    rep("""        const U = spec.unit ? UNIT_SPECS[spec.unit] : null;
        const ranged = !!U && (U.tactic === "ranged" || U.tactic === "mg");""", """        const U = spec.unit ? UNIT_SPECS[String(spec.unit).split("@")[0]] : null;
        const ranged = !!U && (U.tactic === "ranged" || U.tactic === "mg");""")
    rep("""    const LB6 = R40_BOSS_ON && S.bossUnits && en && en.unit && S.bossUnits[en.unit]; // [R40 P6]""", """    const LB6 = (R40_BOSS_ON || R41_ACT.on) && S.bossUnits && en && en.unit && S.bossUnits[en.unit]; // [R40 P6] · [R41 P5] 병종 원화 갈래의 이름표""")
    # 우금치 개틀링 진지: 픽셀 고정 3장을 통째로 바꾼다(화염 조각 얹기 없음)
    rep("""        drawAssetActor(A, "idle", en.x + shk - en.facing * kick, en.z - en.y + yOff, en.facing,""", """        const f41 = R41_GAT.full && firing ? (g.tick >> 1) & 1 ? "fire2" : "fire1" : "idle"; // [R41 P5] 통째 프레임 스왑
        drawAssetActor(A, f41, en.x + shk - en.facing * kick, en.z - en.y + yOff, en.facing,""")
    rep("""        r40Seen(g, A, "idle");
        if (firing) {
          const f = (g.tick >> 1) & 1 ? "fire2" : "fire1";""", """        r40Seen(g, A, f41);
        if (firing && R41_GAT.full) { en._r40fire = g.tick; R41_GAT.n++; }
        if (firing && !R41_GAT.full) {
          const f = (g.tick >> 1) & 1 ? "fire2" : "fire1";""")
    # 김좌진: 사격 자세(shoot) · 어재연 표기 · 최종 사령관 자세
    rep("""      e.pose = e.atk > 0 || aim ? "atk1" : "idle";""", """      e.pose = e.atk > 0 ? r41HasPose(e, "shoot") ? "shoot" : "atk1" : e.mv > 0 && r41HasPose(e, "walk") ? "walk" : aim ? r41HasPose(e, "shoot") ? "shoot" : "atk1" : "idle"; // [R41 P5] 쏘는 순간 · 서서 겨눌 때 = shoot · 자리를 옮길 때 = walk(걷는 동안은 한 장을 유지 — 몸은 lift 로 출렁인다)
      if (e.pose === "walk") J.walk = (J.walk || 0) + 1;""")
    rep("""eraObjOf().heroTitle = "진무중군 어재연 (임시 원화: 홍범도)";""", """eraObjOf().heroTitle = r41Tmp("진무중군 어재연", "assets/hero/st09_eojaeyeon_run.webp", "임시 원화: 홍범도");""")
    rep("""      BOSS_POSE.r40foot = r40FootBossPose; // [R40 P6] 새 도보 보스 · 5자세 중간보스""", """      BOSS_POSE.r40foot = r40FootBossPose; // [R40 P6] 새 도보 보스 · 5자세 중간보스
      BOSS_POSE.mech = r41FinalPose(BOSS_POSE.mech); // [R41 P5] 1945 최종 사령관(기갑 대장군의 3페이즈 틀 · 새 6자세)""")


def p5_combat(B):
    rep = B.rep
    # ── 총기 리그 그리기(보존 구간 drawHeroEnt 는 그대로 — 그 안에서 부르는 두 함수의 머리에서 갈라진다)
    rep("""      const drawHeroWeapon = (A, P, p, g, eObj) => {
        if (PERF_OFF.actors) return;""", """      const drawHeroWeapon = (A, P, p, g, eObj) => {
        if (PERF_OFF.actors) return;
        if (A.weapon && A.weapon.gun41) return drawR41Rig(A, P, p, g, 0); // [R41 P5] 분리 총기(몸 앞 층)""")
    rep("""      const drawHeroAura = (g, p, HA, back, S0) => {
        if (PERF_OFF.particles || !HA || !p) return;""", """      const drawHeroAura = (g, p, HA, back, S0) => {
        if (back && !S0 && HA && p && HA.weapon && HA.weapon.gun41 && p._poseLast) drawR41Rig(HA, p._poseLast, p, g, 1); // [R41 P5] 등에 멘 총(몸 뒤 층)
        if (PERF_OFF.particles || !HA || !p) return;""")
    # ── 전투 안무: 3 · 4 · 5타 = atk_prep → 타격 장 · 공중 = air_atk (1 · 2타는 옛 두 장 그대로)
    rep("""        const F = A.frames;
        const sp = A.atk || {};
        const shoot = p.atkAnim === "shoot";""", """        const F = A.frames;
        const sp = A.atk || {};
        const shoot = p.atkAnim === "shoot";
        if (A.choreo41 && !shoot) { const C41 = r41Choreo(A, p); if (C41) return C41; } // [R41 P5] 새 전투 안무""")
    rep("""        let prep = F[base + "_prep"] ? base + "_prep" : F.atk_prep ? "atk_prep" : null;""", """        let prep = F[base + "_prep"] ? base + "_prep" : F.atk_prep && !A.choreo41 ? "atk_prep" : null; // [R41 P5] 새 안무의 atk_prep 은 강타 전용""")
    rep("""        const plan = heroAtkPlan(A, p);
        const cls = heroWeaponClass(g.era, g.stats.weaponTier || 1);""", """        const plan = heroAtkPlan(A, p);
        if (plan.r41) return r41AttackPose(o, p, plan); // [R41 P5] 선딜 3틱 → 타격 장 → 잔심
        const cls = heroWeaponClass(g.era, g.stats.weaponTier || 1);""")
    rep("""      p._spinAtk = step === 4 && r41Lv(g) >= SKILL_LV.finisher && g.era !== 2;""", """      p._spinAtk = step === 4 && r41Lv(g) >= SKILL_LV.finisher && g.era !== 2 && !(r41HA(g) || {}).choreo41; // [R41 P5] 새 4타 원화(atk4_heavy)가 있으면 몸을 접어 돌리지 않는다""")
    rep("""      queueActiveFrame(T.hit, () => {
        const isFinisher = step === 4;""", """      queueActiveFrame(T.hit, () => {
        const isFinisher = step === 4;
        r41ComboFx(g, p, step); // [R41 P5] 3타 호 · 4타 회전 고리(원화)""")
    rep("""    const airRaidImpact = (kind) => {
      const g = gameRef.current;
      const p = g.player;""", """    const airRaidImpact = (kind) => {
      const g = gameRef.current;
      const p = g.player;
      if (r40Fx("r41_fx_combo4_cross", p.x, p.z, p.y + 40, 0.7, 16, 0, p.facing, 2, 1.25)) g.r41cfx = (g.r41cfx || 0) + 1; // [R41 P5] 공중 강타 = 십자 수묵""")
    rep("""          r41Signature(g2, pp); // [R41 P1] 5콤보 = 시대별 시그니처 폭발""", """          r41FinFx(g2, pp); // [R41 P5] 5타 크레이터(원화) · 성물 「의열단 폭탄」
          r41Signature(g2, pp); // [R41 P1] 5콤보 = 시대별 시그니처 폭발""")
    rep("""      r41UltFx(g, trueUlt); // [R41 P1] 필살기: 화면 전체 장악""", """      r41UltFx(g, trueUlt); // [R41 P1] 필살기: 화면 전체 장악
      r41UltArt(g, trueUlt); // [R41 P5] ult_cast 자세 + 대형 수묵 FX(몸 뒤 층)""")
    rep("""      const drawUltCutin = (g) => {
        const c = g.cutin;""", """      const drawUltCutin = (g) => {
        if (drawR41Cutin(g)) return; // [R41 P5] 아군 필살 컷인(원화) 0.6초 슬라이드
        const c = g.cutin;""")
    # ── 몸 뒤 층 · 프롭 원화 · 보스 배너
    rep("""        r41UnderPass(g, entities, eObj, qt); // [R41 P1] 발밑 층 한 번에 + 합성 1회""", """        r41UnderPass(g, entities, eObj, qt); // [R41 P1] 발밑 층 한 번에 + 합성 1회
        r41BackFx(g, R41_RO.v, visL, visR); // [R41 P5] 프롭 원화 · 필살 FX(사람들보다 먼저)
        R41_RO.v = null;""")
    rep("""          drawRelicObject(ctx, RO, g.rtick);""", """          R41_RO.v = RO;
          if (!r41RelicObjImg(RO)) drawRelicObject(ctx, RO, g.rtick); // [R41 P5] 유적 원화가 준비되면 도형 대신 원화""")
    rep("""          drawCrate(ctx, atlasRef.current, cr, g.rtick, g.era);""", """          if (r41CrateImg(cr, g.era)) drawContactShadow(ctx, cr.x, cr.z, 46, 0); else drawCrate(ctx, atlasRef.current, cr, g.rtick, g.era); // [R41 P5] 상자 · 옹기 · 화약통 원화""")
    rep("""          drawPickup(ctx, pk, g.rtick);""", """          if (r41PickImg(pk)) drawContactShadow(ctx, pk.x, pk.z, 26, pk.y + 12); else drawPickup(ctx, pk, g.rtick); // [R41 P5] 고기 · 보석 원화""")
    rep("""        screenOverlay.push((c) => drawR41Hud(g, c)); // [R41 P1] K.O. · 달성 연출 · 필살기 화면 장악""", """        screenOverlay.push((c) => drawR41Hud(g, c)); // [R41 P1] K.O. · 달성 연출 · 필살기 화면 장악
        if (g.r41banner) screenOverlay.push((c) => drawR41Banner(g, c)); // [R41 P5] 보스 경고 배너""")
    rep("""    const r41TickGun = (g) => {
      const p = g.player;""", """    const r41TickGun = (g) => {
      const p = g.player;
      r41P5Tick(g); // [R41 P5] 낱장 미리 받기 · 보스 배너 · 행주산성의 백성""")
    # ── 총구 화염 · 탄환의 원점 = 실제 총열 끝(리그) · 반동
    rep("""      m.on = true; m.x = p.x + dir * 60; m.y = p.z - p.y - (yOff || 58); m.dir = dir; m.s = s || 1; m.ms = 85; m.t0 = performance.now();
      addLight(p.x + dir * 60, p.z, 60, 74 * (s || 1), "#fde047", 0.85, 6);""", """      const Z = r41MuzPt(g, p, dir, yOff); // [R41 P5] 총구 화염 = 실제 총열 끝(자세별 리그)
      m.on = true; m.x = Z.x; m.y = p.z - p.y - Z.up; m.dir = dir; m.s = s || 1; m.ms = 85; m.t0 = performance.now();
      addLight(Z.x, p.z, Z.up, 74 * (s || 1), "#fde047", 0.85, 6);
      p._r41kick = { t0: performance.now(), ms: R41_GUNFX.kickMs, deg: (s || 1) >= 1.6 ? R41_GUNFX.kickHeavy : r41Gun() === "ssang" ? R41_GUNFX.kickPistol : R41_GUNFX.kickRifle }; // 반동 킥
      r40Fx("r40_muzzle_tracer", Z.x + dir * 18 * Math.cos(Z.ang), p.z, p.y + Z.up - 18 * Math.sin(Z.ang), 0.5 * (s || 1), 6, Z.ang * dir, dir, 1, 0.62 * (s || 1));
      g.r41muz = { x: Math.round(Z.x - p.x), up: Math.round(Z.up), rig: Z.rig, pose: Z.pose, tick: g.tick, dir };""")
    rep("""      const x0 = p.x + dir * 14;
      const z0 = p.z;""", """      const Z41 = r41MuzPt(g, p, dir, o.y); // [R41 P5] 탄환의 원점 = 총구
      const x0 = Z41.rig ? Z41.x - dir * 8 : p.x + dir * 14;
      const z0 = p.z;""")
    rep("""b.y = (p.y || 0) + (o.y || 58); b.vx = dir * sp;""", """b.y = (p.y || 0) + (Z41.rig ? Z41.up : o.y || 58); b.vx = dir * sp;""")
    # ── 총기 자세(18장): 1타 서서 조준 · 2타 무릎 쏴 · 3타 · 4타(atk4_heavy) · 5타(atk5_fin) · 공중(air_atk) · 투척(ult_cast)
    rep("""        p.maxAttackTimer = p.attackTimer = 15;
        queueActiveFrame(4, () => { const gg = gameRef.current; r41Shot(gg, gg.player, { kind: "ball",""", """        p.maxAttackTimer = p.attackTimer = 15;
        r41Pose(g, p, [["atk1", "atk2", "atk3"][step - 1], "atk2"], 15, 0); // [R41 P5]
        queueActiveFrame(4, () => { const gg = gameRef.current; r41Shot(gg, gg.player, { kind: "ball",""")
    rep("""        p.maxAttackTimer = p.attackTimer = 20;
        queueActiveFrame(6, () => { const gg = gameRef.current; r41Shotgun(""", """        p.maxAttackTimer = p.attackTimer = 20;
        r41PoseSeq(g, p, "atk4_heavy", 20); // [R41 P5]
        queueActiveFrame(6, () => { const gg = gameRef.current; r41Shotgun(""")
    rep("""        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 22);
        queueActiveFrame(12, () => { const gg = gameRef.current; r41Snipe(gg, gg.player); }, false);""", """        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 22);
        r41PoseSeq(g, p, "atk5_fin", 30); // [R41 P5]
        queueActiveFrame(12, () => { const gg = gameRef.current; r41Snipe(gg, gg.player); }, false);""")
    rep("""r41Pose(g, p, [step % 2 ? "pistol" : "dual", "atk2"], 11, 0);""", """r41Pose(g, p, [["atk1", "atk2", "atk3"][step - 1], step % 2 ? "pistol" : "dual", "atk2"], 11, 0);""")
    rep("""r41Pose(g, p, ["spin", "dual", "atk2"], 24, 0);""", """r41Pose(g, p, ["atk4_heavy", "spin", "dual", "atk2"], 24, 0);""")
    rep("""r41Pose(g, p, ["bomb", "atk2"], 12, 0);""", """r41Pose(g, p, ["atk5_fin", "bomb", "atk2"], 12, 0);""")
    rep("""r41Pose(g3, p3, ["dual", "atk2"], 18, 0);""", """r41Pose(g3, p3, ["air_atk", "dual", "atk2"], 18, 0);""")
    rep("""r41Pose(g, p, ["jumpshot", "atk2"], 12, 0);""", """r41Pose(g, p, ["air_atk", "jumpshot", "atk2"], 12, 0);""")
    rep("""r41Pose(g, p, ["dual", "pistol", "atk2"], 26, 0);""", """r41Pose(g, p, ["air_atk", "dual", "pistol", "atk2"], 26, 0);""")
    rep("""r41Pose(g, p, ["step", "dual", "pistol", "atk2"], 17, 0);""", """r41Pose(g, p, ["atk_prep", "step", "dual", "pistol", "atk2"], 17, 0);""")
    rep("""if (!r41Pose(g, p, ["slide"], 12, 0)) r41Pose(g, p, ["run4", "run"], 12, -8);""", """if (!r41Pose(g, p, ["slide", "atk_prep"], 12, 0)) r41Pose(g, p, ["run4", "run"], 12, -8);""")
    rep("""r41Pose(g, p, ["throw", "bomb", "atk2"], 16, 0);""", """r41Pose(g, p, ["ult_cast", "throw", "bomb", "atk2"], 16, 0);""")
    # ── 총기 이펙트(원화): 4타 산탄 화염 · 5타 관통 고리 + 성물 폭탄
    rep("""      r41Muzzle(g, p, dir, 1.7, 58);
      r41Smoke(p.x + dir * 70, p.z - p.y - 58, 4, 1.3);""", """      r41Muzzle(g, p, dir, 1.7, 58);
      { const Z = r41MuzPt(g, p, dir, 58); if (r40Fx("r41_fx_gun_shotgun", Z.x + dir * 72, p.z, p.y + Z.up, 0.7, 12, 0, dir, 2, 1.05)) g.r41cfx = (g.r41cfx || 0) + 1; } // [R41 P5]
      r41Smoke(p.x + dir * 70, p.z - p.y - 58, 4, 1.3);""")
    rep("""      r41Muzzle(g, p, dir, 2.3, 60);""", """      r41Muzzle(g, p, dir, 2.3, 60);
      { const Z = r41MuzPt(g, p, dir, 60); if (r40Fx("r41_fx_gun_pierce", Z.x + dir * 150, p.z, p.y + Z.up, 0.9, 16, slope * dir, dir, 2, 1.3)) g.r41cfx = (g.r41cfx || 0) + 1; r41UiBomb(g, p.x + dir * 300, p.z); } // [R41 P5]""")


def p5_ui(B):
    rep = B.rep
    # ── HUD 초상화: 영웅(스테이지 · 양요의 양헌수 → 어재연 실시간) · 단비(평소 / 놀람)
    #  (원문의 이모지는 \u 이스케이프로 적혀 있다 → 정규식으로 그 식 전체를 잡아 초상화가 있을 때만 바꾼다)
    B.sub(r'/\* @__PURE__ \*/ React\.createElement\("div", \{ className: "w-7 h-7 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 font-black flex items-center justify-center text-xs shadow" \}, currentEra === 1 \? [^)]*\)',
          lambda m: 'hud.face41 ? /* @__PURE__ */ React.createElement("img", { src: hud.face41, alt: "", "data-testid": "hud-face", style: { width: 44, height: 44, flex: "none", borderRadius: 10 } }) : ' + m.group(0), 1)
    B.sub(r'/\* @__PURE__ \*/ React\.createElement\("div", \{ className: "w-7 h-7 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white font-black flex items-center justify-center text-xs shadow" \}, "[^"]*"\)',
          lambda m: 'hud.danbi41 ? /* @__PURE__ */ React.createElement("img", { src: hud.danbi41, alt: "", "data-testid": "hud-danbi", "data-alert": hud.danbiAlert41 ? "1" : "0", style: { width: 36, height: 36, flex: "none", borderRadius: 10 } }) : ' + m.group(0), 1)
    rep("""            relicArt: activeRelicId(g),""", """            relicArt: activeRelicId(g),
            face41: r41FaceUrl(r41FaceKey(r41Hero2(g))), danbiAlert41: r41DanbiAlert(g), danbi41: r41FaceUrl(r41DanbiAlert(g) ? "danbi_alert" : "danbi_idle"), // [R41 P5] HUD 초상화""")
    # ── 타이틀: 키아트를 전면에 · 로고는 위쪽 어두운 하늘에 · 시작 버튼은 아래로(영웅들의 얼굴을 가리지 않는다 — 옅은 그라데이션만)
    rep("""gameState === "TITLE" && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 z-30 flex flex-col items-center justify-center text-center px-4 bg-gradient-to-b from-slate-950/80 via-slate-950/25 to-slate-950/85" }, /* @__PURE__ */ React.createElement(
          "h2",""", """gameState === "TITLE" && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 z-30 flex flex-col items-center justify-center text-center px-4 bg-gradient-to-b from-slate-950/80 via-slate-950/25 to-slate-950/85", "data-testid": "title-screen", style: r41TitleStyle(wide) }, /* @__PURE__ */ React.createElement(
          "h2",""")
    rep("""            onClick: startGame,
            className: "rh-blink mt-5 px-8 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm tracking-[0.25em] shadow-lg active:scale-95\"""", """            onClick: startGame,
            style: r41TitleBtn(),
            className: "rh-blink mt-5 px-8 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm tracking-[0.25em] shadow-lg active:scale-95\"""")
    # ── 성물 13종: 이모지 대신 원화(r41_holy_*) · 13번째 「의열단 폭탄」(광복 클리어로 해금)
    rep("""    { id: "taegukgi", n: 12, name: "대한독립 서명 태극기", icon: "🇰🇷", stage: 9, key: "flag", eff: "체력 35% 이하면 공격력 +35% · 각성 충전 ×1.5" }
  ];""", """    { id: "taegukgi", n: 12, name: "대한독립 서명 태극기", icon: "🇰🇷", stage: 9, key: "flag", eff: "체력 35% 이하면 공격력 +35% · 각성 충전 ×1.5" },
    { id: "uibomb", n: 13, name: "의열단 폭탄", icon: "💣", stage: 10, key: "uibomb", eff: "5타 마무리(질풍연참 · 저격) 때 의열 폭탄이 한 번 더 터진다" } // [R41 P5]
  ];""")
    rep("""R.icon + " " + R.name, H40("span", { className: "ml-1 text-[8px] text-slate-500" }, "ST." + r41No(R.stage))""",
        """r41HolyUrl(R.id) ? H40("img", { src: r41HolyUrl(R.id), alt: "", "data-holy": R.id, style: R41_ICO.lib }) : R.icon + " ", R.name, H40("span", { className: "ml-1 text-[8px] text-slate-500" }, "ST." + r41No(R.stage))""")
    rep("""className: "text-[11px] leading-none" }, R.icon) : null; }),""", """className: "text-[11px] leading-none" }, r41HolyUrl(R.id) ? H40("img", { src: r41HolyUrl(R.id), alt: R.name, style: R41_ICO.chip }) : R.icon) : null; }),""")
    rep("""unlocked.map((R) => R.icon + " " + R.name).join(" · ")""", """unlocked.map((R) => R.name).join(" · ")""")
    # DEV 훅
    rep("""          // [R41 P4] 배경음악 검증""", """          // [R41 P5] 원화 연결 검증
          r41p5: () => { const g = gameRef.current; const HA = r41HA(g); const R = r41Rig(); return { stage: R39_CUR_STAGE, rig: !!R, fixed: Object.assign({}, R41_FIXED), hero: HA ? { name: HA.name, poses: Object.keys(HA.frames).length, choreo: !!HA.choreo41, gun: !!(HA.weapon && HA.weapon.gun41), tiers: HA.weapons ? Object.keys(HA.weapons).length : 0, anchorX: HA.anchorX, poseDX: Object.assign({}, HA.poseDX) } : null, gun: Object.assign({}, R41_GUNDRAW), muz: g.r41muz || null, frame: g.player._assetFrame || null, prop: Object.assign({}, R41_PROPDRAW), img: r41ImgState(), fx: Object.keys((r40SA() || { fx: {} }).fx).filter((k) => k.indexOf("r41_") === 0), cfx: g.r41cfx || 0, cutins: g.r41cutins || 0, ults: g.r41ults || 0, ultDrawn: g.r41ultDrawn || 0, banners: (g.r41banners || []).slice(), bannerDrawn: g.r41bannerDrawn || 0, face: r41FaceKey(r41Hero2(g)), danbiAlert: r41DanbiAlert(g), sync: R41_SYNC.st04_hero, gat: Object.assign({}, R41_GAT), relics: R40_RELICS.length, reward: (r39MidQuizList(g.era) || []).map((q) => q.upgradeReward ? q.upgradeReward.relic : null) }; },
          r41banner: (slot) => r41BossIn(gameRef.current, slot || "boss"),
          // [R41 P4] 배경음악 검증""")


def apply(B):
    p5_bgm(B)
    p5_art(B)
    p5_combat(B)
    p5_ui(B)
    p5_misc(B)
    # P5-B(최종 통합 마감) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5b.py
    import importlib.util
    spec = importlib.util.spec_from_file_location("r41_p5b", os.path.join(HERE, "r41_p5b.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_b(B)
    # P5-C(왕건 · 척준경 전용 FX — R41-Patch-24) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5c.py
    spec = importlib.util.spec_from_file_location("r41_p5c", os.path.join(HERE, "r41_p5c.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_c(B)
    # P5-D(오너 피드백 외과 패치 — 제거 · 버그 · 척준경 FX 절제 · 공산 전투 · Lv.1 초기화 · UI) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5d.py
    spec = importlib.util.spec_from_file_location("r41_p5d", os.path.join(HERE, "r41_p5d.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_d(B)
    # P5-E(최종 통합 — 30장 풀팩 · 컷씬 / 엔딩 · 배경 · 퀴즈 · 개틀링 · 활시위) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5e.py
    spec = importlib.util.spec_from_file_location("r41_p5e", os.path.join(HERE, "r41_p5e.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_e(B)
    # P5-F(실플레이 외과 패치 — 알림 벨 · 5단 녹음 · 졸라맨 · 자막 · 콤보 해금 감속 · 동래성 · 퀴즈 감사 · 전선 배경 해제) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5f.py
    spec = importlib.util.spec_from_file_location("r41_p5f", os.path.join(HERE, "r41_p5f.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_f(B)
    # P5-G(연출 2건 — 김원봉 이동 잔상 · 기류 · 탄피 / 최종 엔딩 · 감사 재연출) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5g.py
    spec = importlib.util.spec_from_file_location("r41_p5g", os.path.join(HERE, "r41_p5g.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_g(B)
    # P5-H(최종 엔딩 「시공의 보고(1945 → 2026)」 전면 교체 — R41-Ending-8 · 몽타주 / 호명 크레딧 삭제 · 백범 편입) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5h.py
    spec = importlib.util.spec_from_file_location("r41_p5h", os.path.join(HERE, "r41_p5h.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_h(B)
    # P5-I(최종 보스 3페이즈 강화 · 단비 「신시 어셈블」 10영웅 릴레이 소환 · 김원봉 탄피 / 잔상 보정) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5i.py
    spec = importlib.util.spec_from_file_location("r41_p5i", os.path.join(HERE, "r41_p5i.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_i(B)
    # P5-J(아이폰 가로 실기 피드백 — 모바일 상단 바 · 터치 용어 · 소형 토스트 · 퀴즈 2열 · 성물 스테이지 매핑 · 합성음 대체 · 활 · 불 · 화살 · 500 K.O. · 엔딩 +10초 · 밸런스 · 대조영) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5j.py
    spec = importlib.util.spec_from_file_location("r41_p5j", os.path.join(HERE, "r41_p5j.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_j(B)
    # P5-K(그랜드 피날레 마감 — 26 원화 이관 후속 · 어퍼 / 돌진 · 타격 · 막힘 소리 재배치 · 아이폰 가로 캡슐 상단 바 · 부활 / 광복 결과 2열 · 서희 카드 한 벌 · 수자기 → 척화비 → 고부 · 송상현 · 개틀링 사수 · 엔딩 2026 · 단비 ×1.2) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5k.py
    spec = importlib.util.spec_from_file_location("r41_p5k", os.path.join(HERE, "r41_p5k.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_k(B)
    # P5-L(아이폰 가로 HUD · 이모지 0 · 성물 재설계(슬롯 · 현현 · 계열 패시브 · 성물함) · 수자기 3장 · 송상현 접지 · 호랑이 증원 원화 · 우금치 기관총 · 이름표 40px · 단비 10영웅 컷인 · 탄피 1/4 · 보폭 · '뚭' 임시) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5l.py
    spec = importlib.util.spec_from_file_location("r41_p5l", os.path.join(HERE, "r41_p5l.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_l(B)
    # P5-M(본편 최종 — 새 녹음 22(음향추가 33 WAV → MP3) · 원화 22 이관(왕건 달리기 · 이성계 활 / 화살 · 우금치 개틀링 진지 · 수묵 UI 4 · 엔딩 2026 두 컷) · 송상현 3포즈 정렬 · 연출 연결) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5m.py
    spec = importlib.util.spec_from_file_location("r41_p5m", os.path.join(HERE, "r41_p5m.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_m(B)
    # P5-N(최종 실기 피드백 마감 — 하단 보스바 패드 사이 확장 · 이름표 축소 · 동굴곰 이름만 · 전장명 표 · 대조영 / 왕건 달리기 정렬 · 우금치 개틀링 증원 · 단비 포탈 임팩트 · 서희 카드 · 쇳소리 0 · 엔딩 ×1.08 박 정렬) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5n.py
    spec = importlib.util.spec_from_file_location("r41_p5n", os.path.join(HERE, "r41_p5n.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_n(B)
    # P5-O(골드마스터 영웅 원화 통합 — hero_fixed 280 → FINAL_36 → GAIT_24 · 파편 14 소거 · 김원봉 그림 총(muz41) · 대사냥꾼 / 해모수 / 척준경 달리기 쥔 자리 이동) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5o.py
    spec = importlib.util.spec_from_file_location("r41_p5o", os.path.join(HERE, "r41_p5o.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_o(B)
    # P5-P(타이틀 메뉴에 「단비의 역사 훈련장」 입구 — 독립 학습 모드 ../shinsi-study/ · 부적 보유 수 표시) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5p.py
    spec = importlib.util.spec_from_file_location("r41_p5p", os.path.join(HERE, "r41_p5p.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_p(B)
    # P5-Q(오너 실기 피드백 — 일시정지 「멈춤」 글자 · 일시정지 창 맨 위 [계속하기 | 타이틀로] · START 밑 키보드 안내 → 역사 고지) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5q.py
    spec = importlib.util.spec_from_file_location("r41_p5q", os.path.join(HERE, "r41_p5q.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_q(B)
    # P5-R(본편에 「신시 역사 훈련장」 개편 녹이기 — 메뉴 버튼 이름 · 부적 표시 제거 · 캐시 우회 주소 · 고지 문구) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5r.py
    spec = importlib.util.spec_from_file_location("r41_p5r", os.path.join(HERE, "r41_p5r.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_r(B)
    # P5-S(성물 발동 이펙트 · 출격 배너 · 성물 수로 장착 칸 · 훈련장 전환 덮개) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5s.py
    spec = importlib.util.spec_from_file_location("r41_p5s", os.path.join(HERE, "r41_p5s.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_s(B)
    # P5-T(훈련장 · 수장고 = 본편 위 iframe 오버레이 · PWA 매니페스트 · 표준 문서 선언) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5t.py
    spec = importlib.util.spec_from_file_location("r41_p5t", os.path.join(HERE, "r41_p5t.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_t(B)
    # P5-U(타이틀 곡 · 첫 터치 오디오 깨우기 · 타이틀 메뉴 칸 통일 · 로딩 막대 · 2단계 누름) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5u.py
    spec = importlib.util.spec_from_file_location("r41_p5u", os.path.join(HERE, "r41_p5u.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_u(B)
    # P5-V(밀어 바꾸는 방향 패드 · 패드 뒤 주인공이면 그 패드를 옅게 — iOS 빌드 7 소정방전 「오른쪽 끝 갇힘」) — 같은 PHASE 5 빌드에 이어 얹는다: tools/r41/r41_p5v.py
    spec = importlib.util.spec_from_file_location("r41_p5v", os.path.join(HERE, "r41_p5v.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.apply_v(B)
