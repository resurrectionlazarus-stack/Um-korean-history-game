  // ═══════════ [R40 P1] 영구 세이브 · 자동 이어하기 · 시공 서고 데이터(모듈 범위) ═══════════
  //  localStorage: shinsi.save.v1(영구) · shinsi.run.v1(중단 저장) · 파손 가드 = 버전 확인 + 필드별 형 검사 + 원본은 .bak 으로 보존
  var R40_SAVE_KEY = "shinsi.save.v1";
  var R40_RUN_KEY = "shinsi.run.v1";
  var R40_SAVE_VER = 1;
  var R40_GRADES = ["C", "B", "A", "S"];
  var R40_SLOT_AT = [0, 3, 8]; // 균열 봉인 누계 0 → 1슬롯 · 3 → 2슬롯 · 8 → 3슬롯
  var r40SlotsAt = (n) => n >= R40_SLOT_AT[2] ? 3 : n >= R40_SLOT_AT[1] ? 2 : 1;
  var r40Slots = (sv) => r40SlotsAt(sv && sv.cracks ? sv.cracks.sealedCount | 0 : 0);
  // ── 영구 장착 성물 12종(전투 효과는 Phase 2 · 해금 = 그 스테이지 클리어)
  var R40_RELICS = [
    { id: "axe", n: 1, name: "석장리 주먹도끼", icon: "🪨", stage: 1, key: "guardBreak", eff: "어퍼 · 강타의 가드 브레이크 피해 +35%" },
    { id: "pottery", n: 2, name: "빗살무늬 토기", icon: "🏺", stage: 1, key: "heal15", eff: "적 15명 처치마다 체력 8% 회복" },
    { id: "bell", n: 3, name: "팔주령", icon: "🔔", stage: 2, key: "parryBolt", eff: "저스트 패링 때 주변 220px 번개 충격파" },
    { id: "bipa", n: 4, name: "비파형 동검", icon: "🗡️", stage: 2, key: "airWave", eff: "공중 공격 2 · 3타마다 관통 검기 발사" },
    { id: "chilji", n: 5, name: "칠지도", icon: "🔱", stage: 3, key: "combo15", eff: "15 HIT 이상이면 공격력 +15% · 치명타 +12%" },
    { id: "hwarang", n: 6, name: "화랑의 맹세", icon: "🌸", stage: 3, key: "dash", eff: "돌진 쿨타임 −25% · 돌진 잔상 추가 타격" },
    { id: "balhae", n: 7, name: "해동성국의 인장", icon: "🔏", stage: 4, key: "reflect", eff: "투사체 패링 반사 피해 ×2.0 · 각성 게이지 +15%" },
    { id: "tripitaka", n: 8, name: "팔만대장경 호부", icon: "📿", stage: 5, key: "shield", eff: "구역당 1회 피격 무효 보호막 · 보스 반격 피해 40% 경감" },
    { id: "hwatong", n: 9, name: "화통도감 화약통", icon: "🧨", stage: 6, key: "mine", eff: "돌진 경로에 지연 폭발 화약 지뢰 2개" },
    { id: "hwacha", n: 10, name: "행주 화차 신기전", icon: "🎇", stage: 7, key: "arrows", eff: "4타 피니시 · 어퍼 때 유도 불화살 3발" },
    { id: "jangtae", n: 11, name: "녹두장군 장태", icon: "🛡️", stage: 8, key: "jangtae", eff: "저스트 패링 판정 +2틱 · 정면 투사체 피해 80% 감소" },
    { id: "taegukgi", n: 12, name: "대한독립 서명 태극기", icon: "🇰🇷", stage: 9, key: "flag", eff: "체력 35% 이하면 공격력 +35% · 각성 충전 ×1.5" }
  ];
  var r40RelicById = (id) => R40_RELICS.find((R) => R.id === id) || null;
  // ── 3분 선후 판별 보스러시 — 한능검 핵심 사건 쌍(먼저 일어난 것, 나중 것) 35세트
  var R40_PAIRS = [
    [["단군 조선 건국", "BC 2333"], ["위만 집권", "BC 194"]],
    [["고조선 멸망(왕검성)", "BC 108"], ["고구려 건국", "BC 37"]],
    [["신라 건국", "BC 57"], ["백제 건국", "BC 18"]],
    [["살수대첩(을지문덕)", "612"], ["안시성 전투", "645"]],
    [["황산벌 전투(계백)", "660"], ["평양성 함락", "668"]],
    [["매소성 · 기벌포 전투", "675 · 676"], ["발해 건국(대조영)", "698"]],
    [["청해진 설치(장보고)", "828"], ["후백제 건국(견훤)", "900"]],
    [["공산 전투", "927"], ["고창 전투", "930"]],
    [["견훤 귀부 · 신라 항복", "935"], ["일리천 전투 · 후삼국 통일", "936"]],
    [["서희의 담판(강동 6주)", "993"], ["귀주대첩(강감찬)", "1019"]],
    [["별무반 · 동북 9성(윤관)", "1107"], ["무신정변", "1170"]],
    [["처인성 전투(김윤후)", "1232"], ["삼별초 항쟁", "1270~1273"]],
    [["공민왕 반원 개혁", "1356"], ["진포대첩(최무선)", "1380"]],
    [["위화도 회군(이성계)", "1388"], ["조선 건국", "1392"]],
    [["훈민정음 창제", "1443"], ["훈민정음 반포", "1446"]],
    [["한산도 대첩(이순신)", "1592"], ["행주 대첩(권율)", "1593"]],
    [["명량 해전", "1597"], ["노량 해전", "1598"]],
    [["정묘호란", "1627"], ["병자호란", "1636"]],
    [["병인양요(프랑스)", "1866"], ["신미양요(미국)", "1871"]],
    [["강화도 조약", "1876"], ["임오군란", "1882"]],
    [["갑신정변", "1884"], ["동학 농민 운동", "1894"]],
    [["고부 봉기", "1894. 1"], ["우금치 전투", "1894. 11"]],
    [["을미사변", "1895"], ["아관파천", "1896"]],
    [["대한제국 선포", "1897"], ["을사늑약", "1905"]],
    [["헤이그 특사", "1907"], ["안중근 하얼빈 의거", "1909"]],
    [["국권 피탈(경술국치)", "1910"], ["3·1 운동", "1919"]],
    [["대한민국 임시정부 수립", "1919. 4"], ["한인애국단 조직(김구)", "1931"]],
    [["봉오동 전투(홍범도)", "1920. 6"], ["청산리 대첩(김좌진)", "1920. 10"]],
    [["의열단 창단(김원봉)", "1919"], ["윤봉길 훙커우 의거", "1932"]],
    [["6·10 만세운동", "1926"], ["광주 학생 항일 운동", "1929"]],
    [["한국광복군 창설", "1940"], ["8·15 광복", "1945"]],
    [["신석기 시대 시작", "약 1만 년 전"], ["청동기 시대 시작", "약 4천 년 전"]],
    [["과전법 실시", "1391"], ["경국대전 완성", "1485"]],
    [["임진왜란 발발", "1592"], ["광해군 중립 외교", "1619"]],
    [["나·당 연합군 사비성 함락", "660"], ["신라 삼국 통일", "676"]]
  ];
  var r40ShufflePairs = () => R40_PAIRS.slice().sort(() => Math.random() - 0.5);
  // ── 한능검 헷갈리는 짝꿍 비교표 16세트(오답 노트의 문항 · 보기 글에 키워드가 있으면 자동 매칭)
  var R40_CONFUSE = [
    { keys: ["병인양요", "신미양요", "외규장각", "수자기", "어재연", "양헌수"], a: ["병인양요", "1866", "프랑스 · 외규장각 의궤 약탈 · 양헌수 정족산성"], b: ["신미양요", "1871", "미국 · 어재연 광성보 · 수자기(帥字旗) 피탈"], tip: "병(丙)인 1866 → 신(辛)미 1871 — 프랑스가 먼저, 미국이 나중" },
    { keys: ["살수", "안시성", "을지문덕", "양만춘"], a: ["살수대첩", "612", "을지문덕 · 수나라 양제의 30만 별동대 격파"], b: ["안시성 전투", "645", "당 태종의 침입 · 안시성 성주(양만춘)의 농성"], tip: "수나라 = 살수(612) · 당나라 = 안시성(645)" },
    { keys: ["봉오동", "청산리", "홍범도", "김좌진"], a: ["봉오동 전투", "1920. 6", "홍범도 · 대한독립군 · 골짜기 매복"], b: ["청산리 대첩", "1920. 10", "김좌진 북로군정서 + 홍범도 연합 · 백운평 · 어랑촌"], tip: "6월 봉오동 → 10월 청산리 — 홍범도는 둘 다, 김좌진은 청산리" },
    { keys: ["갑신정변", "갑오개혁", "김옥균", "군국기무처"], a: ["갑신정변", "1884", "김옥균 등 급진 개화파 · 우정총국 · 3일 천하"], b: ["갑오개혁", "1894", "군국기무처 · 신분제 폐지 · 과거제 폐지"], tip: "갑신(1884) = 정변 · 갑오(1894) = 개혁 — 10년 차이" },
    { keys: ["한산도", "행주", "학익진", "이순신", "권율"], a: ["한산도 대첩", "1592", "이순신 · 학익진 · 바다"], b: ["행주 대첩", "1593", "권율 · 행주산성 · 육지 · 신기전"], tip: "임진왜란 3대첩: 한산도(1592 · 바다) · 진주(1592) · 행주(1593 · 육지)" },
    { keys: ["공산", "고창", "신숭겸", "견훤"], a: ["공산 전투", "927", "고려 대패 · 신숭겸이 왕건을 구함"], b: ["고창 전투", "930", "고려 대승 · 후삼국의 흐름이 고려로"], tip: "공(927, 짐) → 고(930, 이김) → 훤 · 신(935) → 일(936)" },
    { keys: ["처인성", "충주성", "김윤후", "살리타이"], a: ["처인성 전투", "1232", "김윤후(승려) + 부곡민 · 몽골 장수 살리타이 사살"], b: ["충주성 전투", "1253", "김윤후 · 노비 문서 불태워 백성과 함께 70일 농성"], tip: "김윤후는 두 번 — 처인성(1232)에서 살리타이, 충주성(1253)에서 노비 해방" },
    { keys: ["위화도", "회군", "조선 건국", "이성계"], a: ["위화도 회군", "1388", "이성계 · 4불가론 · 군사 권력 장악"], b: ["조선 건국", "1392", "이성계 즉위 · 1394 한양 천도"], tip: "1388 회군 → 1391 과전법 → 1392 건국 → 1394 한양" },
    { keys: ["정묘호란", "병자호란", "삼전도", "형제", "군신"], a: ["정묘호란", "1627", "후금 · 형제 관계 맺고 물러감"], b: ["병자호란", "1636", "청 · 남한산성 45일 · 삼전도의 굴욕(군신 관계)"], tip: "정묘(1627) = 형제 · 병자(1636) = 군신 · 삼전도" },
    { keys: ["임오군란", "동학", "구식 군인", "농민"], a: ["임오군란", "1882", "구식 군인 봉기 · 별기군 차별 · 청군 개입"], b: ["동학 농민 운동", "1894", "전봉준 · 고부 봉기 → 전주화약 → 우금치"], tip: "군란(1882) = 군인 · 농민 운동(1894) = 농민" },
    { keys: ["을사늑약", "국권 피탈", "경술국치", "외교권"], a: ["을사늑약", "1905", "외교권 박탈 · 통감부 설치"], b: ["국권 피탈(경술국치)", "1910", "한일 병합 · 총독부 설치"], tip: "을사(1905) = 외교권 → 경술(1910) = 나라 전체" },
    { keys: ["3·1", "3.1", "6·10", "6.10", "만세"], a: ["3·1 운동", "1919", "고종 인산일 · 전국 · 임시정부 수립의 계기"], b: ["6·10 만세운동", "1926", "순종 인산일 · 학생 중심 · 신간회의 계기"], tip: "고종 → 3·1(1919) · 순종 → 6·10(1926)" },
    { keys: ["의열단", "한인애국단", "김원봉", "이봉창", "윤봉길"], a: ["의열단", "1919", "김원봉 · 만주 지린 · 일제 기관 파괴 · 요인 암살"], b: ["한인애국단", "1931", "김구 · 상하이 · 이봉창(1932. 1) · 윤봉길(1932. 4)"], tip: "의열단 = 김원봉 · 애국단 = 김구" },
    { keys: ["서희", "강감찬", "강동 6주", "귀주"], a: ["서희의 담판", "993", "거란 1차 침입 · 소손녕과 외교 담판 · 강동 6주"], b: ["귀주대첩", "1019", "거란 3차 침입 · 강감찬 · 10만 거란군 격파"], tip: "1차(993) 외교 서희 → 2차(1010) 양규 → 3차(1019) 강감찬" },
    { keys: ["훈민정음", "창제", "반포"], a: ["훈민정음 창제", "1443", "세종이 글자를 만듦"], b: ["훈민정음 반포", "1446", "해례본과 함께 백성에게 알림"], tip: "창제 1443 → 반포 1446 — 3년 차이" },
    { keys: ["발해", "후백제", "대조영", "견훤 건국", "동모산"], a: ["발해 건국", "698", "대조영 · 천문령 전투 뒤 동모산"], b: ["후백제 건국", "900", "견훤 · 완산주(전주)"], tip: "남북국(698~) 다음이 후삼국(900~)" }
  ];
  var r40ConfuseFor = (text) => R40_CONFUSE.filter((C) => C.keys.some((k) => String(text || "").includes(k)));
  // ── 세이브 스키마
  var r40BlankStage = (id) => ({ id, unlocked: id === 1, clear: { musou: false, jeongsa: false }, clears: 0, best: 0, grade: null, seal: { ok: 0, try: 0 }, branch: null, branches: [], snipe: null });
  var r40BlankSave = () => {
    const stages = {};
    for (let i = 1; i <= 10; i++) stages[i] = r40BlankStage(i);
    return { v: R40_SAVE_VER, t: 0, stages, unlockedRelics: [], equippedRelics: [], cracks: { wrongQuizIds: [], wrongQuiz: [], wrongTimelineStages: [], sealedCount: 0 }, rushBest: null, rushLast: null, titles: [], runs: 0, lastClear: null };
  };
  var r40Arr = (v, f) => Array.isArray(v) ? v.filter(f || (() => true)) : [];
  var r40Normalize = (raw) => {
    const b = r40BlankSave();
    if (!raw || typeof raw !== "object") return b;
    const st = raw.stages && typeof raw.stages === "object" ? raw.stages : {};
    for (let i = 1; i <= 10; i++) {
      const s = st[i] || st[String(i)];
      if (!s || typeof s !== "object") continue;
      const d = b.stages[i];
      d.unlocked = i === 1 || !!s.unlocked;
      d.clear = { musou: !!(s.clear && s.clear.musou), jeongsa: !!(s.clear && s.clear.jeongsa) };
      d.clears = Math.max(0, s.clears | 0);
      d.best = Math.max(0, Number(s.best) || 0);
      d.grade = R40_GRADES.includes(s.grade) ? s.grade : null;
      d.seal = { ok: Math.max(0, (s.seal || {}).ok | 0), try: Math.max(0, (s.seal || {}).try | 0) };
      d.branch = typeof s.branch === "string" ? s.branch : null;
      d.branches = r40Arr(s.branches, (x) => typeof x === "string");
      d.snipe = s.snipe === "perfect" || s.snipe === "hit" || s.snipe === "dodge" ? s.snipe : null;
    }
    const ids = R40_RELICS.map((R) => R.id);
    b.unlockedRelics = r40Arr(raw.unlockedRelics, (x) => ids.includes(x));
    b.equippedRelics = r40Arr(raw.equippedRelics, (x) => b.unlockedRelics.includes(x));
    const C = raw.cracks && typeof raw.cracks === "object" ? raw.cracks : {};
    b.cracks.wrongQuiz = r40Arr(C.wrongQuiz, (r) => r && typeof r === "object" && typeof r.q === "string" && Array.isArray(r.opts)).slice(-60);
    b.cracks.wrongQuizIds = b.cracks.wrongQuiz.map((r) => r.id);
    b.cracks.wrongTimelineStages = r40Arr(C.wrongTimelineStages, (x) => x >= 1 && x <= 10).map((x) => x | 0);
    b.cracks.sealedCount = Math.max(0, C.sealedCount | 0);
    b.equippedRelics = b.equippedRelics.slice(0, r40Slots(b));
    const rush = (r) => r && typeof r === "object" ? { clear: !!r.clear, wins: r.wins | 0, ms: r.ms | 0, t: r.t | 0 } : null;
    b.rushBest = rush(raw.rushBest);
    b.rushLast = rush(raw.rushLast);
    b.titles = r40Arr(raw.titles, (x) => typeof x === "string");
    b.runs = Math.max(0, raw.runs | 0);
    b.lastClear = raw.lastClear && typeof raw.lastClear === "object" ? raw.lastClear : null;
    b.t = raw.t | 0;
    return b;
  };
  var r40Load = () => {
    let txt = null;
    try {
      txt = window.localStorage.getItem(R40_SAVE_KEY);
      if (!txt) return r40BlankSave();
      const raw = JSON.parse(txt);
      if (!raw || typeof raw !== "object" || raw.v !== R40_SAVE_VER) { try { window.localStorage.setItem(R40_SAVE_KEY + ".bak", txt); } catch (e) {} }
      return r40Normalize(raw);
    } catch (e) {
      try { if (txt) window.localStorage.setItem(R40_SAVE_KEY + ".bak", txt); } catch (e2) {}
      return r40BlankSave();
    }
  };
  var R40_SV = r40Load();
  var R40_SV_REV = 0;
  var r40Save = (mut) => {
    if (typeof mut === "function") mut(R40_SV);
    R40_SV.t = Date.now();
    R40_SV_REV++;
    try { window.localStorage.setItem(R40_SAVE_KEY, JSON.stringify(R40_SV)); } catch (e) {}
    return R40_SV;
  };
  var r40LoadRun = () => {
    try {
      const r = JSON.parse(window.localStorage.getItem(R40_RUN_KEY) || "null");
      return r && typeof r === "object" && r.v === 1 && r.stage >= 1 && r.stage <= 10 && r.stats && typeof r.stats === "object" ? r : null;
    } catch (e) { return null; }
  };
  var r40SaveRun = (run) => { try { if (run) window.localStorage.setItem(R40_RUN_KEY, JSON.stringify(run)); else window.localStorage.removeItem(R40_RUN_KEY); } catch (e) {} };
  var r40Reset = () => { R40_SV = r40BlankSave(); r40Save(); r40SaveRun(null); return R40_SV; };
  var r40Export = () => JSON.stringify({ shinsi: "R40", v: R40_SAVE_VER, t: Date.now(), save: R40_SV, run: r40LoadRun() });
  var r40Import = (text) => {
    let obj;
    try { obj = JSON.parse(String(text || "").trim()); } catch (e) { return { ok: false, error: "JSON 형식이 아닙니다" }; }
    const save = obj && obj.save && typeof obj.save === "object" ? obj.save : obj && obj.stages ? obj : null;
    if (!save) return { ok: false, error: "세이브 데이터(save.stages)가 없습니다" };
    R40_SV = r40Normalize(save);
    r40Titles(R40_SV);
    r40Save();
    if (obj.run && typeof obj.run === "object" && obj.run.v === 1 && obj.run.stage >= 1 && obj.run.stage <= 10 && obj.run.stats) r40SaveRun(obj.run);
    const cleared = Object.values(R40_SV.stages).filter((s) => s.clears > 0).length;
    return { ok: true, cleared, relics: R40_SV.unlockedRelics.length, sealed: R40_SV.cracks.sealedCount };
  };
  var r40Titles = (sv) => { // 칭호 — 조건을 만족하면 추가(지워지지 않는다)
    const add = (t) => { if (!sv.titles.includes(t)) sv.titles.push(t); };
    const S = sv.stages;
    if (S[1].clears > 0) add("첫 발걸음");
    if (S[3].clears > 0) add("삼국 통일의 증인");
    if (S[6].clears > 0) add("고려의 수호자");
    if (S[10].clears > 0) add("시공의 수호자");
    if (S[10].clear.jeongsa) add("정사(正史)의 증인");
    if (Object.values(S).every((s) => s.grade === "S")) add("완벽한 연표");
    if (sv.cracks.sealedCount >= 3) add("균열 봉인자");
    if (sv.cracks.sealedCount >= 8) add("시공의 대봉인");
    if (sv.rushBest && sv.rushBest.wins >= 3) add("선후 판별 달인");
    return sv.titles;
  };
  var R40_PENDING = null; // 타이틀에서 예약한 시작 방식 — engineReset 끝에서 적용: { kind: "resume" | "deploy" | "rush", ... }
