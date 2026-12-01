"""R41 PHASE 4 — 스테이지 전용 배경음악 2곡 연결(시대 6곡 돌려쓰기 해소).

 · st05_wanggeon 「개국의 북소리」 = STAGE 5 고려 건국(궁예 오프닝 컷신 ~ 왕건 전 구간)
 · st09_bluebird 「파랑새」        = STAGE 9 동학 농민 운동 · 우금치(내부 id 8)
 곡 번호: R35_BGM 의 시대 1~6 뒤에 15(5번 스테이지) · 18(내부 8번)을 덧붙인다. 구간 위치(a = 전장 · b = 보스전)는 tools/r41/bgm/bgm_meta41.json 에서 읽는다.
 필드 곡을 고를 때(sfx.bgm "play" field{era}) 지금 스테이지에 전용 곡이 있으면 그 번호로 바꿔 준다 — 전용 곡을 못 읽으면(받는 중 · 실패) 예전처럼 합성 BGM → 시대 곡 순으로 잇는다."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def apply(B):
    rep = B.rep
    meta = json.load(open(os.path.join(HERE, "bgm", "bgm_meta41.json"), encoding="utf-8"))
    rows = []
    stage_map = []
    for f, T in meta.items():
        rows.append('  R35_BGM[%d] = { f: "%s", t: "%s", a: [%s, %s], b: [%s, %s] };' % (T["key"], f, T["title"], T["a"][0], T["a"][1], T["b"][0], T["b"][1]))
        stage_map.append("%d: %d" % (T["stage"], T["key"]))
    mod = """
  // ═══════════ [R41 P4] 스테이지 전용 배경음악 — 5번 「개국의 북소리」 · 9번(내부 8) 「파랑새」 (tools/r41/bgm/bgm_r41.py 가 구운 mp3) ═══════════
%s
  var R41_BGM_STAGE = { %s }; // 내부 스테이지 id → 곡 번호
  var r41BgmKey = (era) => { const k = R41_BGM_STAGE[R39_CUR_STAGE]; return k && R35_BGM[k] ? k : era; };
  // 다음 스테이지가 쓸 곡(미리 받아 둔다) — 전용 곡이 있으면 그 번호, 없으면 그 스테이지의 시대 곡
  var r41BgmNext = () => { const nx = r41NextId(R39_CUR_STAGE); const S = nx && R39_STAGES[nx]; if (!S) return 0; const k = R41_BGM_STAGE[nx]; return k && R35_BGM[k] ? k : S.era; };
  // 전용 곡이 있는 스테이지는 컷신 동안에도 곡을 끊지 않는다(5번: 궁예 오프닝부터 왕건의 북소리)
  var r41BgmCine = (state) => state === "CINEMA" && !!R41_BGM_STAGE[R39_CUR_STAGE];
""" % ("\n".join(rows), ", ".join(stage_map))
    rep("""  var R35_BGM_TAIL = 2.0;
""", """  var R35_BGM_TAIL = 2.0;
""" + mod)

    # 곡 고르기: field{시대} → 지금 스테이지의 전용 곡 번호
    rep("""            const m = /^field(\\d)$/.exec(arg);
            if (m) bgmEra = +m[1];""", """            const m = /^field(\\d)$/.exec(arg);
            if (m) bgmEra = r41BgmKey(+m[1]); // [R41 P4] 스테이지 전용 곡(없으면 시대 곡)""")
    # 디코딩해 들고 있는 곡 = 지금 곡 + 다음에 쓸 곡(다음 스테이지의 곡 · 없으면 다음 시대)
    rep("""    const prune = (era) => {
      Object.keys(cache).forEach((k) => {
        const e = +k;
        if (e !== era && e !== era + 1 && cache[k].state !== "loading") delete cache[k];
      });
    };""", """    const next41 = (era) => { const n = r41BgmNext(); return n && n !== era ? n : era < 10 ? era + 1 : 0; }; // [R41 P4]
    const prune = (era) => {
      const nx = next41(era);
      Object.keys(cache).forEach((k) => {
        const e = +k;
        if (e !== era && e !== nx && cache[k].state !== "loading") delete cache[k];
      });
    };""")
    rep("""        begin(era, sec, 0, 1, had ? 0.35 : 0.15);
        prune(era);
        load(era + 1);
        return true;""", """        begin(era, sec, 0, 1, had ? 0.35 : 0.15);
        prune(era);
        load(next41(era)); // [R41 P4] 다음 스테이지의 곡을 미리
        return true;""")
    # 스테이지가 바뀌면(같은 시대 안에서도) 곡을 다시 고른다 · 전용 곡 스테이지는 컷신 동안에도 이어 튼다
    rep("""        let want = null;
        let tempo = 1;
        if (state2 === "PLAYING") {
          const b = g.boss;
          if (b && (b.dying || b.quizTriggered)) want = null;""", """        let want = null;
        let tempo = 1;
        { // [R41 P4] 스테이지의 곡 번호가 바뀌었으면 필드 곡을 다시 건다
          const k41 = r41BgmKey(g.era);
          if (g.bgmKey41 !== k41) { g.bgmKey41 = k41; if (typeof g.bgmCur === "string" && g.bgmCur.indexOf("field") === 0) g.bgmCur = null; }
        }
        if (state2 === "PLAYING" || r41BgmCine(state2)) {
          const b = g.boss;
          if (b && (b.dying || b.quizTriggered)) want = null;""")
    # DEV 훅
    rep("""          // [R41 P3] 11스테이지 · 아군 · 미니게임 검증""", """          // [R41 P4] 배경음악 검증
          r41bgm: () => { const g = gameRef.current; const S = sfxRef.current; const st = S && S.bgmStats ? S.bgmStats : null; return { stage: R39_CUR_STAGE, era: g.era, key: r41BgmKey(g.era), next: r41BgmNext(), want: g.bgmCur || null, table: Object.keys(R35_BGM).map((k) => k + ":" + R35_BGM[k].f), map: Object.assign({}, R41_BGM_STAGE), fileOn: st ? !!st.fileOn : false, track: st ? st.track : null, file: st && st.file ? { era: st.file.era, sec: st.file.sec, playing: st.file.playing, loaded: st.file.loaded, failed: st.file.failed, starts: st.file.starts, loops: st.file.loops, marks: st.file.marks, cached: st.file.cached, log: st.file.log.slice(-8), pos: st.file.pos } : null, audio: S ? S.audioState : null }; },
          // [R41 P3] 11스테이지 · 아군 · 미니게임 검증""")
