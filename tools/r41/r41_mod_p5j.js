  // ═══════════ [R41 P5] P5-J 아이폰 가로(Safari) 실기 피드백 — 모듈 범위 ═══════════
  //  ① 모바일 상단 바 · 키보드 표기 → 터치 용어 · 해금 알림 소형 토스트 · 퀴즈 2열(R41J_TOUCH · r41jK · r41jMs)
  //  ② 성물 · 유물 스테이지 매핑(내부 스테이지 id 1:1 — 들판 사당 · 전설 성물 · 무기 보상 · 그림 별칭)
  //  ③ 소리: 합성음(오실레이터) 발동 계측 R41J_SYN · 녹음 대체표 R41J_SND · 합성 징글 대체 · 활 당김 / 발사 분리 · 불 루프
  //  ④ 이성계 화살(c40Arrow) · 500 K.O. 대형 깃발 · 엔딩 +10초 · ST.7 / 우금치 밸런스 · 대조영 달리기 보정
  var R41J_Q = (k) => { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };
  var R41J_STAT = { keys: 0, toast: 0, hdr: 0 };

  // ── ① 터치 감지: pointer: coarse · (터치 점 + hover 없음) · ?touch=1 / 0(검증용)
  var R41J_TOUCH = { on: false, why: "" };
  var R41J_MOBILE = { on: false };
  var r41jTouchDetect = () => {
    let on = false, why = "";
    try {
      const q = R41J_Q("touch");
      if (q === "1") { on = true; why = "query"; }
      else if (q === "0") why = "query0";
      else if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) { on = true; why = "coarse"; }
      else if ((navigator.maxTouchPoints || 0) > 0 && window.matchMedia && window.matchMedia("(hover: none)").matches) { on = true; why = "touch"; }
    } catch (e) {}
    R41J_TOUCH.on = on; R41J_TOUCH.why = why;
    return on;
  };
  r41jTouchDetect();
  // 모바일 상단 바 = 터치 기기 또는 폭 좁은 가로 화면(높이 450 이하 · 폭 960 이하)
  var r41jMob = (layout) => R41J_TOUCH.on || !!(layout && layout.wide && typeof window !== "undefined" && window.innerHeight <= 450 && window.innerWidth <= 960);
  // 키보드 키 → 터치 용어(총기 주인공은 패드 이름 그대로)
  var R41J_KEYRE = (() => { try { return new RegExp("(?<![A-Za-z0-9.])(WASD|J|K|L|E|C|U|F|I|V|Z|X|P|Space|Shift|ESC|Esc|Enter)(?![A-Za-z0-9.])", "g"); } catch (e) { return /\b(WASD|J|K|L|E|C|U|F|I|V|Z|X|P|Space|Shift|ESC|Esc|Enter)\b(?!\.)/g; } })();
  var r41jKeyWord = (k) => {
    const gk = typeof r41Gun === "function" ? r41Gun() : null, P = gk && R41_PAD[gk];
    if (k === "J" || k === "Space") return P ? P[0] : "공격";
    if (k === "K" || k === "Z") return P ? P[1] : "돌진";
    if (k === "L" || k === "X") return P ? P[2] : "어퍼";
    if (k === "E" || k === "Shift") return "막기";
    if (k === "C") return "점프";
    if (k === "U" || k === "F") return "각성";
    if (k === "I" || k === "V") return "아이템";
    if (k === "Enter") return "터치";
    if (k === "WASD") return "이동 패드";
    return "일시정지";
  };
  var r41jK = (s) => {
    if (!R41J_TOUCH.on || typeof s !== "string" || !s) return s;
    let t = s.replace(/\s*\((?:스페이스|Space)[^)]*\)/g, "").replace(/\s?\((?:[JKLECUIFVZX]|Space|Shift|ESC|Esc)(?:\s*·\s*(?:[JKLECUIFVZX]|Space|Shift))*\)/g, "");
    t = t.replace(/\s*·\s*(?:스페이스|Space|Enter|ESC|Esc)(?=\s*(?:·|=|\/|$))/g, ""); // 「터치 · 스페이스 · Enter」 → 「터치」
    t = t.replace(R41J_KEYRE, (m, k) => r41jKeyWord(k));
    t = t.replace(/([가-힣]+)(?: · \1)+/g, "$1");
    if (t !== s) R41J_STAT.keys++;
    return t;
  };
  // 잡기 안내(보호 구간 drawHeroEnt 안의 캔버스 글자): 터치 기기에서 그 한 줄만 터치 용어로 바꿔 그린다
  var R41J_GRAB = { src: "J 무릎치기 · ←/→+J 던지기", out: null, n: 0 };
  (() => {
    try {
      const P = CanvasRenderingContext2D.prototype, f0 = P.fillText, s0 = P.strokeText;
      const sw = (t) => { if (t !== R41J_GRAB.src || !R41J_TOUCH.on) return t; R41J_GRAB.n++; return R41J_GRAB.out || (R41J_GRAB.out = r41jK(t)); };
      P.fillText = function (t, x, y, m) { return arguments.length > 3 ? f0.call(this, sw(t), x, y, m) : f0.call(this, sw(t), x, y); };
      P.strokeText = function (t, x, y, m) { return arguments.length > 3 ? s0.call(this, sw(t), x, y, m) : s0.call(this, sw(t), x, y); };
    } catch (e) {}
  })();
  // 해금 알림 · 유물 / 기술 배너 = 모바일에서 1.3초 소형 토스트(위치 · 크기는 r41_css.css)
  var R41J_TOAST = { ms: 1300 };
  var r41jMs = (ms) => { if (R41J_TOUCH.on || R41J_MOBILE.on) { R41J_STAT.toast++; return R41J_TOAST.ms; } return ms; };

  // ── ② 성물 · 유물 스테이지 매핑(내부 id 1,2,3,4,5,6,7,11,12,8,9,10) — 옛 표는 시대(era 1~6) 묶음이라 발해(내부 4 = 3시대)에 백제 칠지도 ·
  //  양요(내부 12 = 6시대)에 광복군 태극기 · 임시 정부 인장 · 호란(내부 11)에 임진왜란 무기가 나왔다. 그림은 기존 원화만(새 파일 없음 — 별칭으로 다시 쓴다)
  var R41J_IMG = { r41j_st11_t2: "era4_byeolmuban_sword", r41j_st11_t3: "era4_hwatong_sword", r41j_lg04: "legend4_gwiju_flag", r41j_lg05: "legend4_gwiju_flag", r41j_lg11: "legend4_gwiju_flag", r41j_lg12: "legend4_gwiju_flag", r41j_lg08: "legend4_gwiju_flag" };
  var R41J_PNG = { legend6_seal: true }; // R41 리터치 legend6_seal.webp 는 붓 한 획만 남은 깨진 그림 → 옛 PNG(태극 인장)로
  var r41jImg = (id) => R41J_IMG[id] || id;
  (() => {
    const F = RELIC_ARTS.legend4_gwiju_flag;
    Object.assign(RELIC_ARTS, {
      r41j_st11_t2: Object.assign({}, RELIC_ARTS.era4_byeolmuban_sword, { name: "백마산성 수비대 환도", fxName: "백마산성 질풍 일섬", note: "1636년 병자호란 — 임경업이 지킨 의주 백마산성 수비대의 칼(게임 설정)" }),
      r41j_st11_t3: Object.assign({}, RELIC_ARTS.era4_hwatong_sword, { name: "임경업 장군의 추련도", fxName: "추련도 화염 참격", note: "병자호란 때 청에 맞선 임경업 장군이 지녔다고 전하는 칼(추련도)" }),
      r41j_lg04: Object.assign({}, F, { name: "천문령의 깃발", fxName: "천문령 질풍", note: "698년 천문령 — 대조영이 당나라 추격군을 물리치고 발해를 세운 싸움의 깃발(게임 설정)", mid: "#f97316", aura: "#fdba74" }),
      r41j_lg05: Object.assign({}, F, { name: "일리천 통일의 깃발", fxName: "통일의 질풍", note: "936년 일리천 — 후삼국 통일을 이룬 고려군의 깃발(게임 설정)", mid: "#facc15", aura: "#fde047" }),
      r41j_lg11: Object.assign({}, F, { name: "백마산성의 깃발", fxName: "설원의 질풍", note: "1636년 병자호란 — 임경업이 끝까지 지킨 의주 백마산성의 깃발(게임 설정)", mid: "#93c5fd", aura: "#bfdbfe" }),
      r41j_lg12: Object.assign({}, F, { name: "광성보의 수자기(帥字旗)", fxName: "광성보 질풍", note: "1871년 신미양요 — 어재연 장군이 광성보에서 지킨 장수의 깃발(2007년 장기 대여로 돌아왔다)", mid: "#fde047", aura: "#fef08a" }),
      r41j_lg08: Object.assign({}, F, { name: "보국안민의 깃발", fxName: "보국안민 질풍", note: "1894년 동학 농민군이 내건 깃발 — 나라를 돕고 백성을 편안하게(보국안민)", mid: "#14b8a6", aura: "#5eead4" })
    });
  })();
  var r41jIcon0 = relicIconUrl; // 별칭 → 원래 그림 파일 · 깨진 legend6_seal.webp → PNG
  relicIconUrl = (id) => { const f = r41jImg(id); return R41J_PNG[f] ? ASSET_BASE + "relic/" + f + ".png" : r41jIcon0(f); };
  // 전설 성물(퍼펙트 시험 → 다음 스테이지 시작 때) — 키 = 그 성물을 받는 스테이지(내부 id)
  var R41J_LEGEND = {
    2: { art: "legend2_cheonbuin", icon: "🔱" }, 3: { art: "legend3_hyangno", icon: "🏮" }, 4: { art: "r41j_lg04", icon: "🚩" }, 5: { art: "r41j_lg05", icon: "🚩" },
    6: { art: "legend4_gwiju_flag", icon: "🚩" }, 7: { art: "legend5_turtle_dragon", icon: "🐉" }, 11: { art: "r41j_lg11", icon: "🚩" }, 12: { art: "r41j_lg12", icon: "🚩" },
    8: { art: "r41j_lg08", icon: "🚩" }, 9: { art: "legend6_seal", icon: "🇰🇷" }, 10: { art: "legend6_seal", icon: "🇰🇷" }
  };
  var R41J_LEGEND_OLD = { legend2_cheonbuin: 2, legend3_hyangno: 3, legend4_gwiju_flag: 4, legend5_turtle_dragon: 5, legend6_seal: 6 };
  var r41jLegend = (st) => {
    const L = R41J_LEGEND[st], A = L && RELIC_ARTS[L.art];
    if (!A) return null;
    const O = R41J_LEGEND_OLD[L.art] ? LEGEND_RELICS[R41J_LEGEND_OLD[L.art]] : null;
    return { art: L.art, icon: O ? O.icon : L.icon, name: O ? O.name : A.name, note: O ? O.note : A.note, st };
  };
  // 들판 유물 사당(유적 부수기) — 시대 표 위에 스테이지별 바꿈(1 · 2 · 3 · 6 · 7 · 10 은 옛 표 그대로)
  var R41J_ROOM = {
    4: { obj: "lantern", objName: "상경성 석등 터", relic: "발해 이불병좌상", icon: "🪷", note: "두 부처가 나란히 앉은 발해의 불상 — 고구려 불교 미술을 이었다" },
    5: { obj: "stele", objName: "개태사 터 석비", relic: "태조 왕건 청동상", icon: "🗿", note: "개성 현릉에서 나온 고려 태조 왕건의 청동 좌상" },
    11: { obj: "brick", objName: "남한산성 성벽", relic: "수어장대 현판", icon: "🏯", note: "남한산성의 지휘소 수어장대 — 병자호란 때 장수들이 여기서 성을 지휘했다" },
    12: { obj: "stele", objName: "외규장각 터 비석", relic: "외규장각 의궤", icon: "📚", note: "1866년 병인양요 때 프랑스군이 빼앗아 간 조선 왕실의 기록 — 145년 만인 2011년에 돌아왔다" },
    8: { obj: "stele", objName: "황토현 전적비", relic: "사발통문", icon: "📜", note: "1893년 고부 — 주모자가 드러나지 않게 이름을 사발 모양으로 둥글게 적은 격문" },
    9: { obj: "brick", objName: "만세 운동 거리 담장", relic: "3·1 독립 선언서", icon: "📜", note: "1919년 3월 1일 — 민족 대표 33인의 이름으로 발표한 독립 선언서" }
  };
  var R41J_ROOM_C = {};
  var r41jRoom = (ro) => {
    const st = ro && ro.st != null ? ro.st : R39_CUR_STAGE, era = ro && ro.era, base = RELIC_ROOMS[era];
    if (!base) return null;
    const o = R41J_ROOM[st];
    if (!o) return base;
    const k = st + ":" + era;
    return R41J_ROOM_C[k] || (R41J_ROOM_C[k] = Object.assign({}, base, o));
  };
  var R41J_OBJ_ERA = { boulder: 1, dolmen: 2, stele: 3, pagoda: 4, lantern: 5, brick: 6 };
  var r41jObjEra = (ro) => { const R = r41jRoom(ro); return R && R41J_OBJ_ERA[R.obj] || ro.era; };
  // 무기 각성 보상: 내부 11(호란 · 임경업)만 시대 기본(임진왜란 비격진천뢰 · 행주 화차)이 나왔다
  R41_WEAPON_REWARD[11] = ["r41j_st11_t2", "r41j_st11_t3"];

  // ── ③ 소리 — 합성음 발동 계측(감사용) + 녹음 대체표
  var R41J_SYN = { n: {}, by: {}, trace: false };
  var r41jSyn = (name, via) => {
    const k = via + ":" + name;
    R41J_SYN.n[k] = (R41J_SYN.n[k] || 0) + 1;
    if (!R41J_SYN.trace) return;
    try {
      const fr = String(new Error().stack || "").split("\n").map((l) => (/at (?:Object\.)?([\w$]+)/.exec(l) || [])[1]).filter((f) => f && !/^(r41jSyn|play|sfx|Error|bgm|eval|anonymous|r36Voice|r35HitSnd|r36Roar)$/.test(f));
      const kk = k + " @ " + fr.slice(0, 3).join(" < ");
      R41J_SYN.by[kk] = (R41J_SYN.by[kk] || 0) + 1;
    } catch (e) {}
  };
  // 합성 DEFS 이름 → 이미 있는 녹음(SMP 키 = assets/sfx/*.wav). "" = 무음. ?r41jsnd=0 = 대체 끔(감사 비교용)
  var R41J_SND_OFF = R41J_Q("r41jsnd") === "0";
  var R41J_SND = R41J_SND_OFF ? {} : {
    swing: { to: "whooshBlade", v: 0.75, r: 1 },
    hit: { to: "thudHit1", v: 0.8, r: 1 },
    crit: { to: "thudHeavy", v: 0.85, r: 1 },
    counter: { to: "parryCounter", v: 0.85, r: 1 },
    explosion: { to: "bombBlast", v: 0.8, r: 1 },
    dash: { to: "whooshHeavy", v: 0.7, r: 1 },
    jump: { to: "whooshBlade", v: 0.4, r: 1, fr: 0.85 },
    hurt: { to: "thudHit2", v: 0.8, r: 1 },
    heal: "",
    ult: { to: "thunder1", v: 0.7, r: 1 },
    ko: { to: "thudCrush", v: 0.9, r: 1, fr: 0.8 },
    bossRoar: { to: "warCry", v: 0.8, r: 1 },
    stomp: { to: "thudCrush", v: 0.85, r: 1, fr: 0.72 },
    good: { to: "missionGong", v: 0.45, r: 1, fr: 1.25 },
    break: { to: "thudCrush", v: 0.6, r: 1, fr: 1.1 },
    pickup: { to: "whooshBlade", v: 0.35, r: 1, fr: 1.3 },
    throw: { to: "whooshHeavy", v: 0.7, r: 1 },
    guard: { to: "thudHit2", v: 0.6, r: 1, fr: 1.15 },
    shot: { to: "gunRifle", v: 0.6, r: 1 },
    megaCrash: { to: "bombBlast", v: 0.8, r: 1, fr: 0.85 },
    gameover: ""
  };
  // 샘플이 아직 없을 때(받는 중)의 합성 폴백도 녹음 대체표로 — 녹음도 없으면 무음(삡 · 뚱 합성음 없음)
  var R41J_FB = { n: 0, mute: 0 };
  // 합성 징글(사각파 멜로디: 스테이지 클리어 · 승리 · 게임오버) → 녹음 [지연 ms, SMP 키, 옵션]
  var R41J_JINGLE = R41J_SND_OFF ? {} : { clear: [[0, "missionGong", { v: 0.85 }], [220, "warHorn", { v: 0.45, r: 1.05 }]], victory: [[0, "missionGong", { v: 0.95 }], [260, "warHorn", { v: 0.6 }]], gameover: [[0, "thudHeavy", { v: 0.75, r: 0.6 }], [420, "thudHeavy", { v: 0.55, r: 0.5 }]] };
  var R41J_JSTAT = { n: 0, by: {} };

  // 활: 당김(sfx_bow_draw)은 핸들로 잡아 두고, 발사 순간 25ms 페이드로 끊은 뒤 발사음 + 바람 가르는 비행음(whoosh_heavy 0.62배 · 60ms 뒤)
  var R41J_BOW = { buf: {}, st: "idle", draw: null, stat: { draw: 0, shoot: 0, stop: 0, fly: 0, miss: 0 } };
  var R41J_BOW_F = { draw: "assets/sfx/sfx_bow_draw.mp3", shoot: "assets/sfx/sfx_bow_shoot_01.mp3", fly: "assets/sfx/whoosh_heavy.wav" };
  var r41jBowLoad = (ac) => {
    if (R41J_BOW.st !== "idle" || !ac || typeof fetch !== "function") return;
    R41J_BOW.st = "loading";
    const K = Object.keys(R41J_BOW_F);
    let n = 0;
    for (const k of K) fetch(R41J_BOW_F[k]).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))).then((ab) => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej))).then((b) => { R41J_BOW.buf[k] = b; }).catch(() => {}).then(() => { if (++n === K.length) R41J_BOW.st = "ready"; });
  };
  var r41jBowStop = (ac, fade) => {
    const D = R41J_BOW.draw;
    if (!D) return;
    try { const t = ac.currentTime; D.g.gain.cancelScheduledValues(t); D.g.gain.setValueAtTime(D.g.gain.value, t); D.g.gain.linearRampToValueAtTime(0, t + fade); D.s.stop(t + fade + 0.02); } catch (e) {}
    R41J_BOW.draw = null;
    R41J_BOW.stat.stop++;
  };
  var r41jBowPlay = (ac, out, kind, o) => {
    r41jBowLoad(ac);
    if (kind === "load") return true;
    const B = R41J_BOW.buf, t = ac.currentTime, v = o && o.v || 1;
    const one = (b, vol, rate, delay) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(out); s.start(t + (delay || 0)); return { s, g }; };
    if (kind === "stop") { r41jBowStop(ac, 0.04); return true; }
    if (kind === "draw") { if (!B.draw) { R41J_BOW.stat.miss++; return false; } r41jBowStop(ac, 0.02); R41J_BOW.draw = one(B.draw, 0.55 * v, 1); R41J_BOW.stat.draw++; return true; }
    if (kind === "shoot") {
      if (!B.shoot) { R41J_BOW.stat.miss++; return false; }
      r41jBowStop(ac, 0.025);
      one(B.shoot, 0.95 * v, 1, 0.005);
      if (B.fly) { one(B.fly, 0.8 * v, 0.62, 0.06); R41J_BOW.stat.fly++; }
      R41J_BOW.stat.shoot++;
      return true;
    }
    return false;
  };
  var r41jBowRoute = (S, name, o) => {
    const kind = name === "sfx_bow_draw" ? "draw" : name === "sfx_bow_shoot" ? "shoot" : null;
    return !!(kind && S && S.bow41 && S.bow41(kind, o));
  };
  // 불타는 전장 · 컷씬 = amb_fire_loop(체감 볼륨 보강: 0.26 → 0.42 · 컷씬 1.5배)
  var R41J_FIRE = { cine: { imjin_despair: 1, open_st07: 1 }, capRe: /불태|불길|화염|불타|불바다|잿더미|불을 질|불길 속/, stage: { 7: 0.85 }, cineV: 1.5, playV: 1.3, stat: { cine: 0, play: 0 } };
  var r41jAmb = (g, state, AW, R) => {
    if (state === "CINEMA" && R && R.key) {
      const sh = R.shots && R.shots[R.i];
      if (R41J_FIRE.cine[R.key] || sh && R41J_FIRE.capRe.test(String(sh.cap || ""))) { R41J_FIRE.stat.cine++; return ["fire", R41J_FIRE.cineV]; }
      return null;
    }
    if (state !== "PLAYING") return AW;
    if (AW && AW[0] === "fire") { R41J_FIRE.stat.play++; return ["fire", Math.max(1, AW[1]) * R41J_FIRE.playV]; }
    if (!AW && R41J_FIRE.stage[R39_CUR_STAGE]) { R41J_FIRE.stat.play++; return ["fire", R41J_FIRE.stage[R39_CUR_STAGE]]; }
    return AW;
  };

  // ── ④-1 이성계 화살: 굵은 화살대(9px · 먹 외곽선) · 묵직한 철촉 · 깃털 · 고속 충격파 원뿔 · 황금빛 / 먹빛 잔상 궤적
  var R41J_ARROW = { w: 9, n: 0 };
  c40Arrow = (S, x, y, ang, len, col) => {
    const L = len * 1.3, W = R41J_ARROW.w, miss = col === "#94a3b8";
    S.save(); S.translate(x, y); S.rotate(ang);
    // 잔상 궤적(뒤로 길게): 먹빛 → 황금빛
    let G = S.createLinearGradient(-L - 300, 0, -L * 0.3, 0);
    G.addColorStop(0, "rgba(8,6,4,0)"); G.addColorStop(0.45, "rgba(28,16,6,0.5)"); G.addColorStop(0.8, miss ? "rgba(148,163,184,0.45)" : "rgba(217,119,6,0.55)"); G.addColorStop(1, miss ? "rgba(203,213,225,0.55)" : "rgba(253,224,71,0.85)");
    S.fillStyle = G; S.beginPath(); S.moveTo(-L - 300, -2); S.quadraticCurveTo(-L * 0.6, -W * 1.9, -L * 0.3, -W * 0.9); S.lineTo(-L * 0.3, W * 0.9); S.quadraticCurveTo(-L * 0.6, W * 1.9, -L - 300, 2); S.closePath(); S.fill();
    S.globalAlpha = 0.75; S.strokeStyle = miss ? "rgba(226,232,240,0.7)" : "rgba(254,240,138,0.9)"; S.lineWidth = 3;
    for (const s of [-1, 1]) { S.beginPath(); S.moveTo(-L * 0.2, s * W * 1.4); S.lineTo(-L - 180, s * W * 2.6); S.stroke(); }
    // 고속 충격파 원뿔(촉 앞에서 뒤로 벌어진다)
    S.globalAlpha = 1;
    G = S.createLinearGradient(40, 0, -70, 0); G.addColorStop(0, "rgba(255,255,255,0.75)"); G.addColorStop(1, "rgba(255,255,255,0)");
    S.fillStyle = G; S.beginPath(); S.moveTo(44, 0); S.lineTo(-70, -W * 3.4); S.quadraticCurveTo(-40, 0, -70, W * 3.4); S.closePath(); S.fill();
    S.strokeStyle = "rgba(255,255,255,0.55)"; S.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) { S.beginPath(); S.ellipse(-10 - k * 20, 0, 5 + k * 3, W * (1.6 + k * 0.8), 0, -1.25, 1.25); S.stroke(); }
    // 깃털(꼬리 셋 · 붉은 끝)
    S.lineJoin = "round";
    for (const s of [-1, 1]) {
      S.fillStyle = "#0b0906"; S.beginPath(); S.moveTo(-L + 4, 0); S.lineTo(-L - 26, s * (W + 11)); S.lineTo(-L - 40, s * (W + 9)); S.lineTo(-L - 18, 0); S.closePath(); S.fill();
      S.fillStyle = miss ? "#cbd5e1" : "#f1f5f9"; S.beginPath(); S.moveTo(-L + 1, s * 1.5); S.lineTo(-L - 24, s * (W + 8)); S.lineTo(-L - 34, s * (W + 6)); S.lineTo(-L - 16, s * 1.5); S.closePath(); S.fill();
      S.fillStyle = "#b91c1c"; S.beginPath(); S.moveTo(-L - 26, s * (W + 7)); S.lineTo(-L - 34, s * (W + 6)); S.lineTo(-L - 24, s * (W + 1)); S.closePath(); S.fill();
    }
    // 화살대(먹 외곽선 + 대나무 빛 + 윗선 하이라이트)
    S.lineCap = "round"; S.strokeStyle = "#0b0906"; S.lineWidth = W + 4; S.beginPath(); S.moveTo(-L, 0); S.lineTo(-4, 0); S.stroke();
    S.strokeStyle = miss ? "#94a3b8" : "#c8a466"; S.lineWidth = W; S.beginPath(); S.moveTo(-L, 0); S.lineTo(-4, 0); S.stroke();
    S.strokeStyle = col || "#f8fafc"; S.globalAlpha = 0.75; S.lineWidth = 2.2; S.beginPath(); S.moveTo(-L + 6, -W * 0.28); S.lineTo(-10, -W * 0.28); S.stroke();
    S.globalAlpha = 1;
    // 묵직한 철촉(검은 쇠 + 강철 날빛) · 촉 묶음
    S.fillStyle = "#0b0906"; S.beginPath(); S.moveTo(40, 0); S.lineTo(-10, -W * 1.7); S.lineTo(-2, 0); S.lineTo(-10, W * 1.7); S.closePath(); S.fill();
    S.fillStyle = "#475569"; S.beginPath(); S.moveTo(34, 0); S.lineTo(-6, -W * 1.25); S.lineTo(0, 0); S.closePath(); S.fill();
    S.strokeStyle = "#f8fafc"; S.lineWidth = 1.6; S.beginPath(); S.moveTo(36, -0.5); S.lineTo(-4, -W * 1.2); S.stroke();
    S.fillStyle = "#7c2d12"; S.fillRect(-14, -W * 0.7, 6, W * 1.4);
    S.restore();
    R41J_ARROW.n++;
  };

  // ── ④-2 500 K.O. 단위 대형 강조(500 · 1000 · 1500 … 무한): 금 · 혈홍 대형 깃발 + 화면 가장자리 붓질 파동 + 북 · 함성
  var R41J_KO = { every: 500, ms: 2800, n: 0, drawn: 0, log: [] };
  var r41jKoName = (n) => n === 500 ? "일기당천(一騎當千)" : n === 1000 ? "천인참(千人斬)" : n === 1500 ? "천하무적(天下無敵)" : n === 2000 ? "무쌍(無雙)" : "무쌍(無雙) · " + Math.round(n / 500) + "번째 깃발";
  var r41jKoDraw = (g, c) => {
    const M = g.r41jKo;
    if (!M) return;
    const u = (performance.now() - M.t0) / R41J_KO.ms;
    if (u >= 1) { g.r41jKo = null; return; }
    const W = VIEW_W, H = VIEW_H, a = u < 0.08 ? u / 0.08 : u > 0.8 ? (1 - u) / 0.2 : 1;
    c.save();
    // 가장자리 붓질 파동: 두 번 밀려 들어왔다 빠진다(금 · 혈홍 번갈아)
    const wave = Math.pow(Math.sin(Math.min(1, u / 0.9) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5, 0.8);
    const seg = 26;
    for (let side = 0; side < 4; side++) {
      const horiz = side < 2, span = horiz ? W : H;
      for (let i = 0; i < seg; i++) {
        const p = (i + 0.5) / seg * span, j = c40Rnd(i, side + M.n), len = (34 + j * 62) * (0.45 + wave * 0.75) * (0.8 + 0.2 * Math.sin(u * 20 + i));
        const w = span / seg * (1.2 + j * 0.6);
        c.globalAlpha = a * (0.55 + 0.35 * j);
        c.fillStyle = (i + side) % 3 === 0 ? "#fbbf24" : (i + side) % 3 === 1 ? "#b91c1c" : "#7f1d1d";
        c.beginPath();
        if (side === 0) { c.moveTo(p - w / 2, 0); c.quadraticCurveTo(p, len * 1.25, p + w / 2, 0); }
        else if (side === 1) { c.moveTo(p - w / 2, H); c.quadraticCurveTo(p, H - len * 1.25, p + w / 2, H); }
        else if (side === 2) { c.moveTo(0, p - w / 2); c.quadraticCurveTo(len * 1.25, p, 0, p + w / 2); }
        else { c.moveTo(W, p - w / 2); c.quadraticCurveTo(W - len * 1.25, p, W, p + w / 2); }
        c.closePath(); c.fill();
      }
    }
    // 대형 깃발(제비꼬리 · 금테) — 화면 위쪽 가운데
    const s = u < 0.1 ? 1.45 - 0.45 * (u / 0.1) : 1;
    c.globalAlpha = a;
    c.translate(W / 2, H * 0.3); c.scale(s, s); c.rotate(-0.03);
    const fw = 560, fh = 128;
    c.fillStyle = "rgba(10,4,6,0.6)"; c.fillRect(-fw / 2 + 8, -fh / 2 + 10, fw, fh);
    c.fillStyle = "#7f1d1d";
    c.beginPath(); c.moveTo(-fw / 2, -fh / 2); c.lineTo(fw / 2, -fh / 2); c.lineTo(fw / 2 - 34, 0); c.lineTo(fw / 2, fh / 2); c.lineTo(-fw / 2, fh / 2); c.lineTo(-fw / 2 + 34, 0); c.closePath(); c.fill();
    c.strokeStyle = "#fbbf24"; c.lineWidth = 5; c.stroke();
    c.strokeStyle = "rgba(253,230,138,0.55)"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-fw / 2 + 14, -fh / 2 + 10); c.lineTo(fw / 2 - 14, -fh / 2 + 10); c.moveTo(-fw / 2 + 14, fh / 2 - 10); c.lineTo(fw / 2 - 14, fh / 2 - 10); c.stroke();
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.font = "italic 900 64px 'Gungsuh','GungSeo','Nanum Myeongjo','Batang','Times New Roman',serif";
    c.lineWidth = 9; c.strokeStyle = "rgba(10,4,6,0.95)"; c.strokeText(M.n + " K.O.!", 0, -14);
    c.fillStyle = "#fde68a"; c.fillText(M.n + " K.O.!", 0, -14);
    c.font = "900 22px 'Nanum Myeongjo','Noto Serif KR','Batang',serif";
    c.lineWidth = 5; c.strokeText(r41jKoName(M.n), 0, 38); c.fillStyle = "#fff7ed"; c.fillText(r41jKoName(M.n), 0, 38);
    c.restore();
    R41J_KO.drawn++;
  };

  // ── ④-3 최종 엔딩 +10초: 7샷(백범) 뒤 「다음 세대를 향한 다짐」 6초 샷 + 태극기 피날레 5.5 → 9.5초(39.5 → 49.5초)
  var R41J_END = { vowD: 6000, taegukD: 9500, l1: "이제, 우리의 차례입니다.", l2: "우리도 다음 세대를 위해, 이 빛을 이어가겠습니다.", gap: 2.2, stat: { vow: 0, l2: 0, taeguk: 0 } };
  var r41jVowPaint = (S, t, u, A) => {
    const im = A(c41Art("end_seoul_day"));
    if (im) r41hKB(S, im, t, R41J_END.vowD, [1.13, 1.02, 0.08, -0.08, -0.06, 0.06], null, "end_seoul_day"); else c41Ink(S, t, null, null);
    // 새벽빛(금빛 사선 광) — 위로 천천히 차오른다
    const k = r41gE(t / 3.2);
    S.save(); S.globalCompositeOperation = "lighter";
    const G = S.createLinearGradient(0, C40_H, C40_W * 0.4, 0); G.addColorStop(0, "rgba(253,186,116," + (0.2 * k).toFixed(3) + ")"); G.addColorStop(0.6, "rgba(253,230,138," + (0.1 * k).toFixed(3) + ")"); G.addColorStop(1, "rgba(253,230,138,0)");
    S.fillStyle = G; S.fillRect(0, 0, C40_W, C40_H); S.restore();
    r41hVig(S, 1);
    r41gEmbers(S, t, 0.7);
    const t1 = 0.6, t2 = t1 + R41J_END.gap, end = R41J_END.vowD / 1000;
    r41hType(S, R41J_END.l1, t, t1, end, { y: C40_H * R41H.capY - 30 });
    r41hType(S, R41J_END.l2, t, t2, end, { y: C40_H * R41H.capY + 22, px: 22, col: R41H.gold, sp: 3 });
    R41J_END.stat.vow++;
    if (t >= t2) R41J_END.stat.l2++;
    return !!im;
  };
  var r41jTaeguk = (S, t, A) => {
    const D = R41J_END.taegukD / 1000;
    r41gInk(S, t);
    const im = A(c41Art("tribute_taegeuk")), e = r41gE((t - 0.2) / 2.8);
    if (im) { r41hKB(S, im, t, R41J_END.taegukD, [1.12, 1.0, 0, 0, -0.2, 0.05], e, "tribute_taegeuk"); R41H_STAT.taeguk++; }
    r41hVig(S, 0.9);
    r41gEmbers(S, t, 0.9 + 0.3 * r41gE((t - 4) / 3));
    r41hType(S, "신시(神市) : 시공의 수호자들", t, 1.7, null, { px: 34, col: R41H.gold, sp: 6, wt: 800 });
    const k = r41gE((t - (D - 1.6)) / 1.5); // 마지막 1.6초 먹빛으로 닫는다(옛 5.5초 샷의 3.9초 → 7.9초)
    if (k > 0) { S.save(); S.globalAlpha = k; S.fillStyle = "#050507"; S.fillRect(0, 0, C40_W, C40_H); S.restore(); }
    R41J_END.stat.taeguk++;
    return !!im;
  };
  (() => {
    const T = R40_CINE.tribute && R40_CINE.tribute.shots;
    if (!T || T.length !== 4 || T.some((s) => s.vow41)) return;
    T.splice(3, 0, { d: R41J_END.vowD, art41: c41Art("end_seoul_day"), cap: R41J_END.l1, sfx: [], vow41: true, paint41: r41jVowPaint });
    T[4] = Object.assign({}, T[4], { d: R41J_END.taegukD, paint41: (S, t, u, A) => r41jTaeguk(S, t, A) });
    R41_FIN.secs = Math.round([].concat(R40_CINE.liberation1945.shots, T).reduce((s, x) => s + x.d, 0) / 100) / 10; // 49.5
  })();

  // ── ④-4 밸런스: ST.7 임진왜란 드랍 ×0.70 · 동래성 수성 중 경험치 ×0.30 · 1막 동안 Lv.4 상한(2막 평양성 진입 때 권율 Lv.4 이하) / 우금치(내부 8) 첫 고정 진지 3(위 · 가운데 · 아래) + 뒤 진지 1 · 이동식 3대(420 · 840 · 1260틱)
  var R41J_BAL = { st7Drop: 0.7, siegeExp: 0.3, st7Cap: { 0: 4 }, st8Nests: [[120, 372], [190, 420], [150, 468]], stat: { cut: 0, keep: 0, expIn: 0, expOut: 0, capped: 0 } };
  var r41jDropK = () => R39_CUR_STAGE === 7 ? R41J_BAL.st7Drop : 1;
  var r41jDropCut = (g) => {
    if (R39_CUR_STAGE !== 7 || g._r41jKeep) return false;
    if (Math.random() < R41J_BAL.st7Drop) { R41J_BAL.stat.keep++; return false; }
    R41J_BAL.stat.cut++;
    return true;
  };
  var r41jCap = (g) => R39_CUR_STAGE === 7 && !g.r40rush ? R41J_BAL.st7Cap[g.zoneIdx] || 0 : 0;
  var r41jCapped = (g) => { const c = r41jCap(g); return c > 0 && g.stats.level >= c; };
  var r41jExp = (g, n) => {
    const st = g.stats;
    let v = n;
    if (r41fSiegeOn(g)) v = Math.round(n * R41J_BAL.siegeExp);
    R41J_BAL.stat.expIn += n;
    if (r41jCapped(g)) { st.exp = Math.min(st.exp, st.maxExp - 1); R41J_BAL.stat.capped++; v = 0; }
    R41J_BAL.stat.expOut += v;
    return v;
  };
  R41_GATX.mobileMax = 3;
  R41_GATX.mobileAt = [420, 840, 1260];

  // ── ④-5 대조영(st04_hero) 달리기: 몸통 정렬 poseDX(원화 몸통 가운데를 x 266 에 맞춤) + 보폭 동기 amp 9 → 6
  //  (시뮬레이션: 몸통 앞뒤 출렁임 28 → 12px · 틱당 튐 10.5 → 2.9px · 디딘 발 미끄러짐 5.8 → 5.6px/틱)
  var R41J_RUN = { amp: 6, pdx: { run: -2, run2: -3, run3: 2, run4: 10, run5: -2, run6: 1, run7: 2, run8: 18 }, pdx0: Object.assign({}, ACTOR_SPEC.st04_hero.poseDX) };
  Object.assign(ACTOR_SPEC.st04_hero.poseDX, R41J_RUN.pdx);
  var r41jSyncFix = () => { if (R41_SYNC.st04_hero) R41_SYNC.st04_hero = Object.assign({}, R41_SYNC.st04_hero, { amp: R41J_RUN.amp }); };
  r41jSyncFix();
