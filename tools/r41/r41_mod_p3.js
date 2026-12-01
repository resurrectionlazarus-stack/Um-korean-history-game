  // ═══════════ [R41 P3] 11스테이지 대서사 재편(모듈 범위) ═══════════
  //  화면 번호(1~11)와 내부 스테이지 id 를 나눈다. 내부 id 는 R40 그대로라 옛 세이브(shinsi.save.v1) · 원화 파일 이름(st08_ = 동학 · st09_ = 독립전쟁)이 그대로 맞는다.
  //    화면  1 선사 · 2 고조선 · 3 삼국 · 4 발해 · 5 고려 건국 · 6 고려 외침 · 7 임진왜란 · 8 호란 · 양요 · 9 동학 · 10 독립전쟁 · 11 광복
  //    내부  1      · 2        · 3      · 4      · 5           · 6           · 7          · 11 → 12      · 8      · 9           · 10
  //  화면 8번은 2부 구성: 1부(내부 11 · 조선 · 정묘/병자호란) → 삼전도 · 230년 컷신 → 2부(내부 12 · 개항기 · 병인/신미양요 · 포수 주인공).
  var R41_ORDER = [1, 2, 3, 4, 5, 6, 7, 11, 8, 9, 10];
  var R41_LEG2 = { 11: 12 };
  var R41_LEG_OF = { 12: 11 };
  var R41_SLOTS = 11; // 세이브 칸(내부 id 1~11)
  var r41Slot = (id) => R41_LEG_OF[id] || id;
  var r41No = (id) => { const i = R41_ORDER.indexOf(r41Slot(id)); return i < 0 ? 0 : i + 1; };
  var r41Id = (no) => R41_ORDER[no - 1] || 0;
  var r41NextSlot = (id) => { const i = R41_ORDER.indexOf(r41Slot(id)); return i >= 0 && i < R41_ORDER.length - 1 ? R41_ORDER[i + 1] : 0; };
  var r41NextId = (id) => R41_LEG2[id] || r41NextSlot(id);
  var r41Pad2 = (id) => String(r41No(id)).padStart(2, "0");
  // 세이브 보정: 옛 배치(10스테이지)에서 넘어온 세이브 — 앞 스테이지를 깬 기록이 있으면 새로 생긴 칸(호란 · 양요)을 연다
  var r41FixUnlock = (sv) => {
    for (let i = 1; i < R41_ORDER.length; i++) {
      const prev = sv.stages[R41_ORDER[i - 1]], cur = sv.stages[R41_ORDER[i]];
      if (prev && cur && prev.clears > 0) cur.unlocked = true;
    }
    sv.layout = 11;
    return sv;
  };
  // 총기 아키타입: 화면 8번 2부(양헌수 · 어재연) · 10번(홍범도) = 포수 / 11번(김원봉) = 쌍권총
  R41_GUN_STAGE = { 12: "posu", 9: "posu", 10: "ssang" };
  // 테마 · 물량(내부 id)
  R41_STAGE = {
    1: { theme: "seonsa", sig: "ember", cap: 0, mul: 1.5 },
    2: { theme: "haemosu", sig: "sun", cap: 14, mul: 1.6 },
    3: { theme: "hwangryong", sig: "hwangryong", cap: 15, mul: 3 },
    4: { theme: "jujak", sig: "jujak", cap: 15, mul: 3 },
    5: { theme: "maengho", sig: "maengho", cap: 16, mul: 2.6, z: { 1: { cap: 18, mul: 3 } } },
    6: { theme: "cheongryong", sig: "cheongryong", cap: 16, mul: 2.6 },
    7: { theme: "hwacha", sig: "hwacha", cap: 28, mul: 4 },
    11: { theme: "seolwon", sig: "cheongryong", cap: 16, mul: 2.6 },
    12: { theme: "hwayak", sig: "volley", cap: 15, mul: 2.4 },
    8: { theme: "nokdu", sig: "nokdu", cap: 16, mul: 3, z: { 3: { cap: 28, mul: 4 } } },
    9: { theme: "dongnip", sig: "volley", cap: 16, mul: 3 },
    10: { theme: "uiyeol", sig: "volley", cap: 16, mul: 3 }
  };
  R41_MOB_RIM[11] = 0.2;
  // 팔만대장경 부처님의 가호 = ST.6 3막(대몽 항쟁 · 살리타이전) 전용. 최종 보스에게는 걸지 않고(r41BuddhaOn = false), r41Tick6 이 3막 중간보스에게 건다
  r41BuddhaOn = (g) => false;
  var r41BudOf = (g) => g.r41bud || g.boss; // 결계 · 기원 · 강림 연출의 대상
  var r41BudLabel = (b) => b && b.isMidBoss ? "⛩ 몽골 철기 방진 — 피해 95% 감소" : "⛩ 홍건적 요술 결계 — 피해 95% 감소";
  // ── 스테이지 정의 고쳐 쓰기
  (() => {
    const S = R39_STAGES;
    const QA = (a, b, ok) => [{ label: "A", text: a, isCorrect: ok === 0 }, { label: "B", text: b, isCorrect: ok === 1 }];
    // 3 삼국 — 642 대야성(오프닝) → 660 황산벌 → 668 평양성 → 676 매소성 · 기벌포(3막 = 기벌포 해전 포격 기믹) → 에필로그 828 청해진
    S[3].zones = [{ b: "살·안", name: "살수 · 안시성", year: "612 · 645" }, { b: "황", name: "황산벌", year: "660" }, { b: "매·기", name: "매소성 · 기벌포 해전", year: "675 · 676" }, { b: "통", name: "삼국 통일", year: "676" }];
    S[3].over = Object.assign({}, S[3].over, { shortName: "3.삼국", subTitle: "642 대야성의 눈물 → 660 황산벌 → 676 기벌포", fieldName: "STAGE 03 · 삼국 통일 전쟁 — 대야성에서 기벌포까지" });
    S[3].story = { 1: ["📜 642년 백제가 대야성을 빼앗았어요. 김춘추는 딸 고타소를 잃고 삼국 통일을 다짐했지요.", "📜 660년 황산벌 — 김유신의 신라군과 계백의 백제 결사대 5천이 맞섰어요. 화랑 관창의 용기가 신라군을 일으켰지요."],
      2: ["📜 660년 백제가, 668년에는 고구려가 무너졌어요. 그런데 당나라가 한반도를 통째로 차지하려 했지요.", "📜 신라는 당나라와 맞서기로 했어요(나당 전쟁). 675년 매소성에서 당의 20만 대군을 물리쳤답니다. 이제 바닷가 기벌포로!"],
      3: ["📜 676년 기벌포 — 신라 수군은 설인귀가 이끈 당 수군을 스물두 번 싸워 물리쳤어요.", "📜 당나라 군대는 대동강 북쪽으로 물러갔어요. 신라가 삼국 통일을 이룬 거예요!", "📜 마지막 결전이에요. 당나라 대군의 우두머리를 꺾어요!"] };
    // 4 발해 — 698 건국(오프닝) · 696 영주 탈출 → 당의 추격 → 698 천문령(산악 매복 · 화공) → 해동성국 그리고 926
    S[4].zones = [{ b: "영", name: "영주 탈출", year: "696" }, { b: "추", name: "당의 추격", year: "697" }, { b: "천", name: "천문령 전투", year: "698" }, { b: "발", name: "발해 건국 · 해동성국", year: "698 ~ 926" }];
    S[4].over = Object.assign({}, S[4].over, { name: "남북국 시대 — 발해", shortName: "4.발해", subTitle: "696 영주 탈출 → 698 천문령 → 발해 건국 → 해동성국", fieldName: "STAGE 04 · 발해 — 고구려를 이은 해동성국" });
    S[4].mids = { 1: { name: "당나라 추격군 선봉장", title: "대조영의 무리를 뒤쫓아 온 당나라 추격군의 선봉(게임 설정)" }, 2: { name: "당나라 장수 이해고", title: "698년 천문령에서 대조영에게 크게 패한 당나라 추격군의 장수" } };
    S[4].units = { BJ_GUARD: "당나라 추격병", BJ_ARCHER: "당나라 궁수", GG_PIKE: "당나라 창병", GG_CAV: "거란 기병(당군)", TANG_SHIELD: "당 방패병", WA_RAIDER: "당나라 돌격병", HORSE_ARCHER: "거란 기마 궁수(당군)" };
    S[4].story = { 1: ["📜 668년 고구려가 무너진 뒤, 많은 유민이 당나라 땅 영주로 끌려갔어요. 대조영도 그곳에 있었지요.", "📜 696년 영주에서 거란 사람들이 반란을 일으키자, 대조영은 고구려 유민과 말갈 사람들을 이끌고 동쪽으로 떠났어요."],
      2: ["📜 당나라는 군대를 보내 뒤쫓았어요. 말갈 무리를 이끌던 걸사비우가 싸우다 쓰러졌지요.", "📜 대조영은 흩어진 사람들을 모아 천문령으로 향했어요. 험한 고갯길에서 당군을 기다려요!"],
      3: ["📜 698년 천문령 — 대조영은 고갯길에 숨어 있다가 당나라 추격군을 크게 물리쳤어요.", "📜 그리고 동모산에 나라를 세웠어요. 처음 이름은 '진', 뒤에 '발해'가 되었지요. 고구려를 이은 나라예요!", "📜 발해는 무왕 · 문왕 · 선왕을 거치며 '해동성국'이라 불릴 만큼 강해졌어요. 그리고 926년…"] };
    S[4].midQuiz = [S[4].midQuiz[0], { title: "해동성국 발해", oneLineSummary: "발해는 고구려를 이은 나라예요. 9세기 선왕 때 가장 강해져 '바다 동쪽의 융성한 나라' 해동성국이라 불렸어요.", keyword: "발해 · 해동성국", keywordMeaning: "전성기의 발해를 부르던 이름", question: "전성기의 발해를 가리켜 부르던 이름은?", options: QA("해동성국", "동북 9성", 0) }];
    R40_ACTS[4] = { 0: ["1막 · 696 영주 탈출", "고구려 유민과 말갈 사람들을 이끌고 동쪽으로 — 대조영의 길"], 1: ["2막 · 당의 추격", "걸사비우가 쓰러졌다 — 흩어진 무리를 모아 천문령으로"], 2: ["3막 · 698 천문령 전투", "고갯길 깊숙이 끌어들여라 — 매복 깃발에 닿으면 통나무와 불화살!"], 3: ["최종막 · 발해 건국 그리고 926", "동모산의 새 나라 해동성국 — 그 마지막 싸움"] };
    // 5 고려 건국(후삼국 통일) — 거란 · 여진 · 몽골 내용은 전부 6번으로
    S[5].over = Object.assign({}, S[5].over, { name: "후삼국 통일", shortName: "5.고려건국", subTitle: "[공-고-훤-신-일] 918 고려 건국에서 936 통일까지", fieldName: "STAGE 05 · 고려 건국 — 후삼국 통일", heroTitle: "고려 태조 왕건", bossName: "후백제 왕 신검", enemyName: "후백제 병사" });
    // 4시대 기본 문구(척준경 · 최무선 · 팔만대장경)가 5번에 새지 않게: 방패 이름 · 필살 대사 · 정수 해설 · 보스 피니시 퀴즈
    Object.assign(S[5].over, {
      shieldName: "개국 공신의 방패",
      ultQuote: "“삼한을 하나로! 고려의 깃발 아래 모여라 — 이 왕건이 앞장선다!”",
      essenceNotes: ["👑 왕건: 송악(개성)의 호족 출신으로 918년 궁예를 몰아내고 고려를 세웠어요. 호족들을 끌어안아 후삼국을 통일했지요!",
        "🛡 신숭겸: 927년 공산 전투에서 왕건의 갑옷을 대신 입고 싸우다 전사한 개국 공신이에요!",
        "🤝 후삼국 통일: 견훤의 귀부(935)와 신라 경순왕의 항복(935), 일리천 전투(936)로 고려가 삼한을 하나로 만들었어요!",
        "📜 훈요 10조: 태조 왕건이 후대 왕들에게 남긴 열 가지 가르침이에요!"],
      speedQuiz: Object.assign({}, ERAS_DATA[3].speedQuiz, { title: "고려의 후삼국 통일", oneLineSummary: "왕건은 918년 고려를 세우고, 공산 · 고창 · 일리천 전투를 거쳐 936년 후삼국을 통일했어요!", keyword: "일리천 전투", keywordMeaning: "936년 고려가 신검의 후백제군을 꺾고 후삼국 통일을 마무리한 싸움", question: "936년 고려가 후백제 신검의 군대를 꺾고 후삼국 통일을 이룬 마지막 전투는?", options: [{ label: "A", text: "일리천 전투 (936년 — 후삼국 통일!)", isCorrect: true }, { label: "B", text: "살수 대첩 (612년 을지문덕)", isCorrect: false }] })
    });
    Object.assign(S[4].over, { ultQuote: "“고구려의 뜻을 잇는다 — 동모산에 새 나라를 세우리라!”" });
    Object.assign(S[8].over, { ultQuote: "“보국안민! 사람이 곧 하늘이다 — 녹두꽃이여, 일어나라!”" });
    S[5].mids = { 0: S[5].mids[0], 1: { name: "후백제 왕 견훤(맹호)", title: "930년 고창(안동) — 몸소 대군을 이끌고 온 후백제의 왕. 여기서 고려가 전세를 뒤집었다" } };
    S[5].story = { 1: S[5].story[1], 2: S[5].story[2],
      3: ["📜 935년 6월 — 견훤이 금산사를 빠져나와 고려로 왔어요. 왕건은 그를 '상보'라 부르며 아버지처럼 맞았지요.", "📜 같은 해 겨울, 신라 경순왕도 나라를 고려에 바쳤어요. 이제 남은 것은 신검의 후백제뿐!", "📜 936년 일리천 — 견훤이 고려군 앞에 서자 후백제 장수들이 싸울 뜻을 잃었어요. 마지막 결전이에요! [일]리천!"] };
    S[5].midQuiz = [S[5].midQuiz[0], { title: "견훤의 귀부와 신라의 항복", oneLineSummary: "935년 견훤은 아들 신검에게 쫓겨나 고려로 왔고, 같은 해 신라 경순왕도 고려에 항복했어요.", keyword: "견훤 귀부 · 경순왕 · 935", keywordMeaning: "후삼국 통일 직전의 두 사건", question: "935년 아들 신검에게 왕위를 빼앗기고 고려로 넘어온 후백제의 왕은?", options: QA("견훤", "궁예", 0), upgradeName: "개국 공신의 보검" }];
    S[5].midQuiz[0] = Object.assign({}, S[5].midQuiz[0], { upgradeName: "태조 왕건의 환두대도" });
    R40_RELICS.forEach((R) => { if (R.id === "tripitaka") R.stage = 6; }); // 성물 '팔만대장경 호부'의 해금 = 대몽 항쟁(6번) 클리어 — 5번(후삼국 통일)에 몽골 이야기가 새지 않게
    R40_ACTS[5] = { 0: ["1막 · 927 공산 전투", "팔공산 — 견훤의 대군에 포위된 왕건. 신숭겸이 왕의 갑옷을 입고 대신 싸운다"], 1: ["2막 · 930 고창 전투", "고창(안동) — 후백제 장수 애술과 맹호 견훤. 여기서 전세를 뒤집는다"], 2: ["3막 · 935 견훤 귀부 · 신라 항복", "금산사를 빠져나온 견훤을 지켜라 — 경순왕도 나라를 바친다"], 3: ["최종막 · 936 일리천 전투", "일리천(구미) — 견훤과 함께, 신검의 후백제군과 마지막 결전"] };
    // 6 고려 외침 4연전 — 거란(서희 · 강감찬) → 여진(윤관) → 몽골(김윤후 · 삼별초 · 팔만대장경) → 홍건적 · 왜구(최무선 · 이성계)
    S[6].zones = [{ b: "거", name: "거란 침입 · 귀주대첩", year: "993 · 1019" }, { b: "여", name: "여진 정벌 · 동북 9성", year: "1107" }, { b: "몽", name: "대몽 항쟁 · 처인성", year: "1232" }, { b: "홍·왜", name: "홍건적 · 진포 · 황산", year: "1361 · 1380" }];
    S[6].over = Object.assign({}, S[6].over, { name: "고려의 대외 항쟁", shortName: "6.고려항쟁", subTitle: "거란 → 여진 → 몽골 → 홍건적 · 왜구", fieldName: "STAGE 06 · 고려 — 외침을 이겨 낸 500년", heroTitle: "고려 무신 척준경 (전 전역 출전은 게임 설정)", bossName: "홍건적 대장 파두반" });
    S[6].mids = { 0: { name: "거란 장수 소배압", title: "1018년 10만 대군으로 쳐들어왔다가 이듬해 귀주에서 강감찬에게 크게 패한 거란의 장수" }, 1: { name: "여진 완안부 추장 우야소", title: "1107년 윤관의 별무반과 맞선 완안부 여진의 추장(게임 설정)" }, 2: { name: "몽골 장수 살리타이", title: "1232년 처인성에서 김윤후와 백성들에게 쓰러진 몽골 장수" } };
    S[6].units = {};
    S[6].story = { 1: ["📜 993년 거란의 1차 침입 — 서희는 소손녕과 담판해 싸우지 않고 강동 6주를 얻었어요.", "📜 1019년 귀주대첩 — 강감찬 장군이 거란 10만 대군을 크게 무찔렀어요. 다음은 북쪽의 여진!"],
      2: ["📜 1107년 윤관은 별무반(신기군 · 신보군 · 항마군)을 이끌고 여진을 몰아내 동북 9성을 쌓았어요.", "📜 1231년부터 몽골이 쳐들어왔어요. 고려는 강화도로 도읍을 옮기고 40년 가까이 버텼답니다."],
      3: ["📜 1232년 처인성 — 승려 김윤후와 백성들이 몽골 장수 살리타이를 쓰러뜨렸어요. 삼별초는 진도 · 제주로 옮기며 끝까지 싸웠지요.", "📜 부처님의 힘으로 나라를 지키려 팔만대장경을 새겼어요. 1361년에는 홍건적이 개경까지 쳐들어왔지요.", "📜 1380년 진포 — 최무선의 화포가 왜구의 배 500척을 불태웠어요. 그리고 황산의 이성계… 마지막 결전이에요!"] };
    S[6].midQuiz = [{ title: "귀주대첩과 강감찬", oneLineSummary: "1019년 강감찬 장군은 귀주에서 거란의 10만 대군을 크게 무찔렀어요. 그 앞서 993년에는 서희가 담판으로 강동 6주를 얻었지요.", keyword: "강감찬 · 귀주대첩 · 1019", keywordMeaning: "거란의 3차 침입을 물리친 큰 승리", question: "1019년 귀주에서 거란 10만 대군을 크게 무찌른 고려의 장군은?", options: QA("강감찬", "서희", 0) }, S[6].midQuiz[0]];
    R40_ACTS[6] = { 0: ["1막 · 거란 침입 — 993 서희의 담판 · 1019 귀주대첩", "말로 강동 6주를 얻고, 귀주 벌판에서 10만 대군을 꺾는다"], 1: ["2막 · 1107 여진 정벌", "윤관의 별무반 — 동북 9성을 쌓다"], 2: ["3막 · 1232 처인성 · 대몽 항쟁", "김윤후와 백성들 · 삼별초 · 팔만대장경 — 부처님의 가호가 함께한다"], 3: ["최종막 · 1361 홍건적 · 1380 진포와 황산", "최무선의 화포가 바다를 불태운다 — 그리고 황산의 아지발도"] };
    R40_BRANCHES[6] = R40_BRANCHES[5]; // 서희의 담판 / 귀주대첩 갈림길은 거란 침입(6번 1막) 뒤로
    delete R40_BRANCHES[5];
    // 7 임진왜란 롱 캠페인 — 절망(동래성 60초) → 분노(파천 · 방화 · 만행) → 반격(평양성 · 행주) → 왜장 결전 · 이순신의 최후
    S[7].zones = [{ b: "부·동", name: "부산진 · 동래성", year: "1592. 4" }, { b: "평", name: "평양성 탈환", year: "1593. 1" }, { b: "행", name: "행주대첩", year: "1593. 2" }, { b: "정", name: "정유재란 · 왜장 결전", year: "1597 · 1598" }];
    S[7].over = Object.assign({}, S[7].over, { name: "임진왜란", shortName: "7.임진왜란", subTitle: "절망 → 분노 → 반격 — 1592 ~ 1598", fieldName: "STAGE 07 · 임진왜란 — 7년 전쟁", heroTitle: "도원수 권율", bossName: "왜군 총대장 우키타 히데이에", bossTitle: "임진왜란 왜군의 총대장 — 행주에서 권율에게 패했고 정유재란 때 다시 쳐들어왔다(결전 장면은 게임 설정)", enemyName: "왜군 병사" });
    S[7].mids = { 1: { name: "왜장 고니시 유키나가", title: "평양성을 차지했던 왜군 선봉장 — 1593년 1월 조선 · 명 연합군에게 성을 내주고 물러났다" }, 2: { name: "왜장 구로다 나가마사", title: "1593년 2월 행주산성 공격에 나선 왜군 장수 가운데 하나(게임 설정)" } };
    S[7].units = {};
    S[7].story = { 1: ["📜 1592년 4월 — 20만 왜군이 부산에 닿았어요. 부산진의 정발, 동래성의 송상현이 끝까지 싸웠지만 성은 무너졌지요.", "📜 임금은 의주로 피란했지만, 바다에서는 이순신이 옥포 · 한산도에서 이겼고 곳곳에서 의병이 일어났어요. 이제 평양성을 되찾으러 가요!"],
      2: ["📜 1593년 1월 — 조선군과 명나라 원군이 힘을 합쳐 평양성을 되찾았어요.", "📜 1593년 2월 행주산성 — 권율 장군과 백성들이 화차와 신기전으로 3만 왜군을 물리쳐요. [옥포 → 한산도 → 진주 → 행주]!"],
      3: ["📜 1597년 왜군이 다시 쳐들어왔어요(정유재란). 이순신은 누명을 쓰고 벼슬을 잃은 채 백의종군했지요.", "📜 명량 — '신에게는 아직 열두 척의 배가 남아 있습니다.' 이순신은 13척으로 130여 척을 물리쳤어요.", "📜 1598년 노량 — 물러가는 왜군과의 마지막 싸움이에요. 뭍에서도 결전을 치러요!"] };
    S[7].midQuiz = [{ title: "행주대첩과 권율", oneLineSummary: "1593년 권율 장군과 백성들은 행주산성에서 화차와 신기전으로 왜군을 물리쳤어요. 한산도 · 진주와 함께 임진왜란 3대첩이에요.", keyword: "행주대첩 · 권율 · 1593", keywordMeaning: "임진왜란 3대첩 가운데 하나", question: "1593년 행주산성에서 왜군을 물리친 장군은?", options: QA("권율", "강감찬", 0) },
      { title: "명량 대첩과 이순신", oneLineSummary: "1597년 이순신은 명량에서 13척의 배로 130여 척의 왜 수군을 물리쳤어요.", keyword: "명량 · 이순신 · 1597", keywordMeaning: "열두 척으로 일군 기적의 승리", question: "'신에게는 아직 열두 척의 배가 남아 있습니다'라고 말한 장군은?", options: QA("이순신", "권율", 0) }];
    R40_ACTS[7] = { 0: ["1막 · 1592. 4 부산진 · 동래성", "'싸워서 죽기는 쉬워도 길을 빌려주기는 어렵다' — 60초를 버텨라"], 1: ["2막 · 1593. 1 평양성 탈환", "조선 · 명 연합군과 함께 성문을 넘어라"], 2: ["3막 · 1593. 2 행주대첩", "권율과 백성들 — 화차와 신기전의 반격"], 3: ["최종막 · 정유재란 — 왜장 결전", "7년 전쟁의 끝 — 마지막 왜장을 꺾어라"] };
    // 11 → 12 호란과 양요(화면 8번 · 2부 구성). events = 연표 봉인 카드(두 부 공통)
    const EV8 = [{ b: "정", name: "정묘호란", year: "1627" }, { b: "병", name: "병자호란 · 삼전도", year: "1636 ~ 1637" }, { b: "병인", name: "병인양요", year: "1866" }, { b: "신미", name: "신미양요", year: "1871" }];
    S[11] = { id: 11, era: 5, events: EV8,
      zones: [{ b: "정", name: "정묘호란 · 압록강", year: "1627" }, { b: "용", name: "용골산성의 의병", year: "1627" }, { b: "병", name: "병자호란 · 한양으로", year: "1636" }, { b: "남", name: "남한산성", year: "1636 ~ 1637" }],
      over: { name: "호란과 양요", shortName: "8.호란·양요", subTitle: "정묘 · 병자호란 → 230년 뒤 병인 · 신미양요", fieldName: "STAGE 08 · 호란과 양요 — 북쪽의 말발굽", ultQuote: "“물러서지 마라 — 조선의 산하는 우리가 지킨다!”", heroTitle: "조선 장수 임경업 (임시 원화: 권율)", bossName: "청 팔기군 대장 용골대", bossTitle: "병자호란 때 청군의 선봉을 이끈 장수 — 남한산성을 에워쌌다", enemyName: "후금 · 청 병사" },
      mids: {}, units: {},
      story: { 1: ["📜 1627년 정묘호란 — 후금이 압록강을 건너 쳐들어왔어요. 정봉수 같은 의병이 용골산성에서 맞섰지요.", "📜 조선은 후금과 '형제의 나라'가 되기로 하고 싸움을 멈췄어요. 하지만 9년 뒤…"],
        2: ["📜 1636년 겨울, 나라 이름을 청으로 바꾼 후금이 다시 쳐들어왔어요(병자호란). 임경업이 지키던 백마산성을 피해 한양으로 곧장 달렸지요.", "📜 인조 임금은 남한산성으로 피했어요. 성 안에서는 싸우자는 주전파와 화해하자는 주화파가 맞섰답니다."],
        3: ["📜 남한산성에서 47일 — 추위와 굶주림 속에서 버텼어요.", "📜 청의 대군이 성을 에워쌌고, 강화도마저 무너졌다는 소식이 들려와요.", "📜 청 장수 용골대의 기마대예요. 물러설 곳이 없어요!"] },
      midQuiz: [{ title: "정묘호란과 병자호란", oneLineSummary: "1627년 후금이 쳐들어온 것이 정묘호란, 1636년 청이 다시 쳐들어온 것이 병자호란이에요.", keyword: "정묘 1627 · 병자 1636", keywordMeaning: "후금(청)의 두 차례 침입", question: "1636년 청나라가 쳐들어온 전쟁의 이름은?", options: QA("병자호란", "임진왜란", 0) },
        { title: "남한산성과 삼전도", oneLineSummary: "병자호란 때 인조는 남한산성에서 47일을 버텼지만, 1637년 삼전도에서 청 태종에게 항복했어요.", keyword: "남한산성 · 삼전도 · 1637", keywordMeaning: "병자호란의 항전과 굴욕", question: "병자호란 때 인조 임금이 47일 동안 버틴 곳은?", options: QA("남한산성", "행주산성", 0) }] };
    S[12] = { id: 12, era: 6, events: EV8,
      zones: [{ b: "문", name: "병인양요 · 강화 상륙", year: "1866. 9" }, { b: "정", name: "정족산성", year: "1866. 10" }, { b: "초", name: "신미양요 · 초지진", year: "1871. 4" }, { b: "광", name: "광성보", year: "1871. 4" }],
      over: { name: "호란과 양요", shortName: "8.호란·양요", subTitle: "정묘 · 병자호란 → 230년 뒤 병인 · 신미양요", fieldName: "STAGE 08 · 호란과 양요 — 강화도의 포성", ultQuote: "“한 발도 물러서지 마라 — 강화도는 우리가 지킨다!”", heroTitle: "천총 양헌수 (임시 원화: 홍범도)", bossName: "미군 상륙 부대 지휘관", bossTitle: "1871년 광성보를 공격한 미국 해병 · 수병 상륙 부대의 지휘관(게임 설정)", enemyName: "프랑스 · 미국 군인" },
      mids: { 1: { name: "프랑스 해군 올리비에 대령", title: "1866년 10월 정족산성을 공격했다가 양헌수의 포수 부대에게 패한 프랑스군 지휘관" } }, units: {},
      story: { 1: ["📜 1866년 프랑스 함대가 강화도에 쳐들어왔어요(병인양요). 강화읍이 불타고 외규장각의 의궤를 빼앗겼지요.", "📜 양헌수는 포수 500여 명을 이끌고 밤에 몰래 바다를 건너 정족산성에 숨었어요."],
        2: ["📜 정족산성 — 숨어 있던 포수들의 일제 사격에 프랑스군이 물러났어요. 한 달 만에 함대는 떠났지요.", "📜 5년 뒤 1871년, 이번에는 미국 함대가 왔어요(신미양요). 어재연 장군이 광성보를 지켜요."],
        3: ["📜 미군은 초지진 · 덕진진을 차례로 빼앗고 광성보로 몰려왔어요.", "📜 조선군은 낡은 무기로도 끝까지 싸웠어요. 총알이 떨어지자 돌과 흙을 던지며 맞섰지요.", "📜 광성보 — 장수의 깃발 '수자기'가 휘날려요. 어재연 장군, 마지막 싸움이에요!"] },
      midQuiz: [{ title: "병인양요와 양헌수", oneLineSummary: "1866년 프랑스군이 강화도를 침입하자 양헌수 부대가 정족산성에서 물리쳤어요. 프랑스군은 외규장각 의궤를 빼앗아 갔지요.", keyword: "병인양요 · 정족산성 · 1866", keywordMeaning: "프랑스의 강화도 침입과 양헌수의 승리", question: "1866년 정족산성에서 프랑스군을 물리친 사람은?", options: QA("양헌수", "어재연", 0) },
        { title: "신미양요와 어재연", oneLineSummary: "1871년 미군이 강화도를 침입하자 어재연 장군이 광성보에서 끝까지 싸우다 전사했어요. 장수의 깃발 수자기를 빼앗겼지요.", keyword: "신미양요 · 광성보 · 1871", keywordMeaning: "미국의 강화도 침입과 어재연의 항전", question: "1871년 광성보에서 미군에 맞서 끝까지 싸운 장군은?", options: QA("어재연", "양헌수", 0) }] };
    R40_ACTS[11] = { 0: ["1막 · 1627 정묘호란", "후금의 기병이 얼어붙은 압록강을 건넜다"], 1: ["1막 · 용골산성의 의병", "정봉수와 의병들 — 끝까지 버틴 산성"], 2: ["2막 · 1636 병자호란", "청의 대군이 한양으로 — 임금은 남한산성으로"], 3: ["2막 · 남한산성", "47일의 항전 — 용골대와 맞선다"] };
    R40_ACTS[12] = { 0: ["3막 · 1866 병인양요", "강화도 — 프랑스 원정군의 소총 일제사격. 포수의 총으로 맞서라"], 1: ["3막 · 정족산성", "양헌수와 포수들 — 숨어 기다렸다가 쏴라"], 2: ["4막 · 1871 신미양요", "초지진 · 덕진진이 무너졌다 — 어재연 장군, 광성보로!"], 3: ["4막 · 광성보", "수자기 아래 — 끝까지 싸운다"] };
    // 8 동학 농민 운동(화면 9번) — 표기는 「우금치」, 농민군의 외침에서만 "우금티"
    Object.assign(S[8].over, { shortName: "9.동학", fieldName: "STAGE 09 · 개항기와 동학 농민 운동" });
    R40_ACTS[8][3] = ["최종막 · 1894. 11 우금치", "공주로 가는 고개 — 죽창을 든 농민군과 함께 일본군의 신식 화력에 맞선다"];
    // 9 무장 독립전쟁(화면 10번) — 봉오동(1 · 2막) → 청산리(3막) → 간도 참변(4막). 양요는 8번 2부로
    S[9].zones = [{ b: "삼", name: "삼둔자 · 봉오동으로", year: "1920. 6. 4" }, { b: "봉", name: "봉오동 전투", year: "1920. 6. 7" }, { b: "청", name: "청산리 대첩", year: "1920. 10" }, { b: "간·자·삼·미", name: "간도 참변 · 자유시 · 3부 · 미쓰야", year: "1920 ~ 1925" }];
    Object.assign(S[9].over, { name: "무장 독립전쟁", shortName: "10.독립전쟁", subTitle: "[봉-청-간-자-삼-미]", fieldName: "STAGE 10 · 무장 독립전쟁 — 봉오동에서 청산리로", heroTitle: "대한독립군 사령관 홍범도", enemyName: "일본군 토벌대" });
    S[9].mids = { 1: { name: "일본군 월강 추격대장", title: "1920년 6월 두만강을 건너 봉오동 골짜기로 유인된 일본군 추격 대대의 지휘관(게임 설정)" }, 2: { name: "일본군 청산리 연대장", title: "1920년 10월 청산리에서 김좌진 · 홍범도 부대에 패한 일본군(게임 설정)" } };
    S[9].story = { 1: ["📜 1919년 3·1 운동 뒤, 만주에서는 독립군이 무기를 들었어요. 1920년 6월 삼둔자에서 독립군이 일본군을 쳤지요.", "📜 화가 난 일본군이 두만강을 건너 쫓아왔어요. 홍범도 장군은 봉오동 골짜기로 끌어들이기로 했답니다."],
      2: ["📜 1920년 6월 7일 봉오동 — 골짜기 깊숙이 들어온 일본군을 사방에서 쳐서 크게 이겼어요. [봉]오동!", "📜 10월에는 청산리에서 김좌진의 북로군정서와 홍범도 부대가 엿새 동안 10여 차례 싸웠어요. [청]산리!"],
      3: S[9].story[3] };
    R40_ACTS[9] = { 0: ["1막 · 1920. 6 삼둔자에서 봉오동으로", "치고 빠져라 — 일본군을 골짜기로 끌어들인다"], 1: ["2막 · 1920. 6. 7 봉오동 전투", "골짜기 깊숙이 — 신호 깃발에 닿으면 매복 사격"], 2: ["3막 · 1920. 10 청산리 대첩", "백운평 · 어랑촌 — 김좌진의 북로군정서와 함께"], 3: ["최종막 · 간도 참변", "피란민을 지키며 간도 토벌대와 맞선다"] };
    delete R40_BRANCHES[9].z; // 봉오동 / 청산리 갈림길은 1막 뒤(양요 장면이 빠졌으므로)
    // 10 의열단 · 광복(화면 11번)
    Object.assign(S[10].over, { shortName: "11.광복", fieldName: "STAGE 11 · 의열단에서 1945 광복까지", heroTitle: "의열단 단장 김원봉" });
    // ── 시대 기본 문구(무기 · 방패 · 필살기 이름 · 정수 해설 · 보스 피니시 퀴즈)를 스테이지의 주인공 · 사건에 맞춘다(다른 스테이지의 이야기가 새지 않게)
    const SQ = (era, o) => Object.assign({}, ERAS_DATA[era - 1].speedQuiz || {}, o);
    Object.assign(S[4].over, { weaponName: "발해 환두대도", shieldName: "발해 철방패", ultName: "해동성국 대격파",
      essenceNotes: ["🏔 천문령 전투(698): 대조영은 험한 고갯길에서 당나라 추격군을 크게 물리치고 동모산에 발해를 세웠어요!", "🌊 해동성국: 발해는 고구려를 이은 나라예요. 9세기 선왕 때 '바다 동쪽의 융성한 나라'라 불릴 만큼 강해졌지요!"] });
    Object.assign(S[7].over, { essenceNotes: ["⚔️ 권율: 1593년 행주산성에서 백성들과 힘을 합쳐 3만 왜군을 물리친 도원수예요!", "🏯 행주대첩(1593): 권율이 행주산성에서 화차와 신기전으로 훨씬 많은 왜군을 물리친 임진왜란 3대 대첩이에요 (한산도 · 진주 · 행주)!", "🐢 거북선과 학익진: 이순신 장군이 학이 날개를 편 모양의 학익진 전술로 한산도 대첩을 거두었어요!", "🚀 신기전과 화차: 세종대왕 때 개발된 다연장 로켓 불화살 무기로 과학 기술의 결정체예요!"] });
    Object.assign(S[11].over, { weaponName: "조선 환도 & 편전", shieldName: "조선 등패", hazardName: "청군 홍이포 포격", ultName: "남한산성 결사 항전",
      essenceNotes: ["⚔️ 임경업: 병자호란 때 백마산성을 지킨 조선의 명장이에요. 청군은 그를 피해 한양으로 곧장 달렸지요!", "🏔 남한산성: 인조와 조정이 47일 동안 청의 대군에 맞서 버틴 산성이에요!", "📜 정묘호란(1627)과 병자호란(1636): 후금 · 청의 두 차례 침입이에요. 1637년 삼전도에서 굴욕적인 항복을 했지요.", "🏹 의병장 정봉수: 정묘호란 때 용골산성에서 후금군을 끝까지 막아 낸 의병장이에요!"] });
    Object.assign(S[12].over, { weaponName: "화승총 & 강화 포수의 환도", shieldName: "면제배갑(무명 방탄 갑옷)", hazardName: "함포 사격", ultName: "강화 포수 일제 사격",
      essenceNotes: ["🔫 병인양요(1866): 프랑스군이 강화도를 침입하자 양헌수 부대가 정족산성에서 물리쳤어요. 프랑스군은 외규장각 의궤를 빼앗아 갔지요!", "🚩 신미양요(1871): 미군이 강화도를 침입하자 어재연 장군이 광성보에서 끝까지 싸웠어요. 장수의 깃발 '수자기'를 빼앗겼지요!", "🪨 척화비: 두 양요 뒤 흥선 대원군은 서양과 화친하지 않겠다는 뜻을 새긴 척화비를 전국에 세웠어요!"],
      speedQuiz: SQ(6, { title: "병인양요와 신미양요", oneLineSummary: "1866년 프랑스(병인양요), 1871년 미국(신미양요)이 강화도를 침입했지만 조선은 끝까지 맞섰고, 흥선 대원군은 척화비를 세웠어요!", keyword: "척화비", keywordMeaning: "서양 세력과 화친하지 않겠다는 뜻을 새겨 전국에 세운 비석", question: "병인양요 · 신미양요 뒤 흥선 대원군이 서양과 화친하지 않겠다는 뜻으로 전국에 세운 것은?", options: [{ label: "A", text: "척화비 (서양 세력과 화친하지 않는다!)", isCorrect: true }, { label: "B", text: "광개토 대왕릉비 (고구려의 영토 확장 기록)", isCorrect: false }] }) });
    Object.assign(S[8].over, { weaponName: "죽창 & 녹두장군의 환도", shieldName: "장태(대나무 방패)", ultName: "보국안민 대격파",
      essenceNotes: ["🌱 전봉준: 키가 작아 '녹두장군'이라 불린 동학 농민 운동의 지도자예요. 1894년 고부에서 봉기를 이끌었지요!", "🛡 장태: 대나무를 엮어 만든 통이에요. 황룡촌 전투에서 농민군이 굴리며 총알을 막았답니다!", "📜 폐정 개혁 12조와 집강소: 전주화약 뒤 농민군은 집강소를 세워 스스로 개혁을 실천했어요!", "⛰ 우금치 전투(1894. 11): 신식 무기로 무장한 일본군 · 관군에 맞서 수십 차례 고개를 향해 달려 올랐어요."] });
    Object.assign(S[9].over, { weaponName: "독립군 장총 & 모젤 권총", shieldName: "대한독립군 군기", ultName: "봉오동 · 청산리 일제 사격",
      essenceNotes: ["🔫 봉오동 전투(1920. 6): 홍범도의 대한독립군이 일본군을 골짜기로 유인해 크게 이겼어요!", "⛰ 청산리 대첩(1920. 10): 김좌진의 북로군정서와 홍범도 부대가 엿새 동안 10여 차례 싸워 대승을 거뒀어요!", "🕯 간도 참변(1920): 패한 일본군은 간도의 한인 마을을 불태우고 수많은 사람을 해쳤어요. 잊지 말아야 해요."],
      speedQuiz: SQ(6, { title: "봉오동 전투와 청산리 대첩", oneLineSummary: "1920년 홍범도의 봉오동 전투, 김좌진 · 홍범도의 청산리 대첩 — 독립군은 일본군에 큰 승리를 거뒀어요!", keyword: "청산리 대첩", keywordMeaning: "1920년 10월 북로군정서와 대한독립군이 일본군을 크게 무찌른 싸움", question: "1920년 10월 김좌진의 북로군정서와 홍범도 부대가 일본군에 대승을 거둔 싸움은?", options: [{ label: "A", text: "청산리 대첩 (1920. 10 — 독립군 최대의 승리!)", isCorrect: true }, { label: "B", text: "행주대첩 (1593년 권율)", isCorrect: false }] }) });
    // 스테이지 구역 → 엔진 병종 · 중간보스 구역
    R40_ROSTER_MAP = { 8: [0, 1, 1, 1], 9: [3, 3, 3, 3], 10: [3, 3, 3, 3], 12: [0, 1, 2, 2] };
    R40_MID_MAP = { 5: { 0: 0, 1: 1 }, 7: { 1: 1, 2: 1 }, 9: { 1: 1, 2: 2 }, 11: {}, 12: { 1: 1 } };
  })();
  R39_FIRST_STAGE_OF_ERA = { 1: 1, 2: 2, 3: 3, 4: 5, 5: 7, 6: 9 };
  // 병종 명단 · 새 유닛 · 4막 보스 전 웨이브(무쌍 배율은 r41ScaleWaves 가 얹는다)
  R40_STAGE_UNITS = { 7: ["JP_GUNNER_DEMON", "SAMURAI_DEMON", "RONIN", "YARI"], 11: ["QING_ARCHER", "QING_AXE", "QING_SABER"], 8: ["GWANGUN_GUNNER", "GWANGUN_RUSH", "JP_INFANTRY", "GATLING"] };
  R40_ROSTER = {
    7: { 0: ["JP_GUNNER", "SAMURAI", "RONIN", "YARI"], 1: ["YARI", "JP_GUNNER", "RONIN", "SAMURAI", "YARI"], 2: ["JP_GUNNER_DEMON", "YARI", "RONIN", "SAMURAI", "YARI"], 3: ["SAMURAI_DEMON", "JP_GUNNER_DEMON", "RONIN", "YARI"] },
    11: { 0: ["QING_RIDER", "QING_ARCHER", "QING_SABER"], 1: ["QING_SABER", "QING_ARCHER", "QING_AXE"], 2: ["QING_SABER", "QING_ARCHER", "QING_AXE", "QING_RIDER"], 3: ["QING_SABER", "QING_ARCHER", "QING_AXE"] },
    8: R40_ROSTER[8]
  };
  R40_WAVES = { 7: { 0: [6, 7, 7], 1: [6, 7, 7], 2: [7, 8, 8] } };
  R40_Z4_WAVES = { 7: [6, 7], 8: [7, 8, 9, 8], 9: [5, 6], 12: [5, 6] };
  // 보스 원화 별칭(최종 보스로 쓰는 6자세 지휘관) — 우키타(임진왜란 최종 보스) · 미군 지휘관(신미양요 최종 보스)
  Object.assign(ACTOR_SPEC, {
    st07_boss_ukita_b: { role: "boss", kind: "r41wajang", poses: ["idle", "cone", "volley", "hit"], extra: ["walk1", "walk2"], ext: "webp", groundY: 600, anchorX: 315, view: 0.36, topY: 16, footW: 130, gait: 9, feet: [58, -67], alignWalk: true },
    st08_boss_us: { role: "boss", kind: "r41wajang", poses: ["idle", "cone", "bombard", "hit"], extra: ["walk1", "walk2"], groundY: 600, anchorX: 372, view: 0.35, topY: 22, footW: 124, gait: 9, feet: [27, -27] },
    // 예약 원화: 후백제 장수 애술(중간보스 4자세) · 명나라 원군(조연 4자세)
    st05_mid_aesul: { role: "mid", kind: "MB_SOSON", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 300, view: 0.33, topY: 30, footW: 130, gait: 9, feet: [40, -40], alignWalk: true },
    st07_ming_ally: { role: "npc", kind: "npc", poses: ["idle", "walk", "atk", "fall"], ext: "webp", groundY: 470, anchorX: 256, view: 0.3, topY: 30, footW: 60 }
  });
  var R41_ACTOR_FILES = {
    st07_boss_ukita_b: "st07_boss_ukita_",
    st08_boss_us: { idle: "assets/boss/era6_us_idle.png", cone: "assets/boss/era6_us_cone.png", bombard: "assets/boss/era6_us_bombard.png", hit: "assets/boss/era6_us_hit.png", walk1: "assets/boss/era6_us_walk1.png", walk2: "assets/boss/era6_us_walk2.png" }
  };
  // 농민군: 새 자세 슬롯(run2 · atk)은 원화가 MANIFEST 에 오면 쓴다(opt41 = 있을 때만 읽는 선택 자세)
  ACTOR_SPEC.st08_nongmin_a.opt41 = ["run2", "atk"];
  ACTOR_SPEC.st08_nongmin_b.opt41 = ["run2", "atk"];
  // 예약 원화(미술팀 R41 아트팩) — MANIFEST 에 실제로 들어오기 전에는 계획에 넣지 않는다
  R41_RESERVED = { st08_yangheonsu: 1, st09_eojaeyeon_h: 1, st10_hongbeomdo: 1, st11_kimwonbong: 1, st05_mid_aesul: 1, st07_ming_ally: 1, gochang: 1, pyongyang: 1, st08_bg_jeongjok: 1, st08_bg_gwangseongbo: 1 };
  R40_PROP_FILES.st07_ming_ally = ["mob", "st07_ming_ally_"];
  // 스테이지 원화 표(내부 id). hero = 후보 목록(앞의 것부터 — MANIFEST 에 필수 자세가 다 있을 때만) · hero2 = 3 · 4구역 주인공(양요의 어재연)
  //  plates = 구역(0~3) · 보스 아레나(4)의 배경. "stNN_bg_이름" 처럼 적으면 그 파일을 그대로 쓴다(다른 번호의 배경 · 예약 배경)
  R40_STAGE_ART = {
    4: { hero: "st04_hero", kinds: { cavalry: "st04_boss_khitan" }, plates: [null, null, null, null, "balhae"] },
    5: { hero: "st05_hero", kinds: { MB_SOSON: "st05_boss_gyeonhwon", MB_AGUDA: "st05_boss_gyeonhwon", paduban: "st05_boss_singeom", "r41:aesul": "st05_mid_aesul" },
      mobs: { KHITAN_INF: "st05_hubaekje_inf", JURCHEN_INF: "st05_hubaekje_inf", WAKOU_SWORD: "st05_hubaekje_inf", REDTURBAN_INF: "st05_hubaekje_inf", REDTURBAN_ELITE: "st05_hubaekje_inf", JURCHEN_CAV: "st05_hubaekje_cav", MONGOL_RIDER: "st05_hubaekje_cav" },
      plates: ["gongsan", "gochang", null, "ilicheon"], props: ["st05_shinsunggyeom"] },
    6: { kinds: { "r40:phase2": "st06_boss_ajibaldo" }, props: ["st07_uibyeong_a"] }, // 처인성의 백성(임시 원화: 의병)
    7: { kinds: { bannerman: "st07_boss_ukita_b" },
      mobs: { JP_GUNNER_DEMON: "era5_gunner_demon", SAMURAI_DEMON: "era5_samurai_demon", RONIN: "st07_ronin", YARI: "st07_yari" },
      plates: ["dongnae", "pyongyang", "haengju", "dongnae"], props: ["st07_gwakjaeu", "st07_uibyeong_a", "st07_ming_ally"] },
    11: { kinds: { "r40:phase2": "st07_boss_yonggoldae_foot" }, mobs: { QING_ARCHER: "st07_qing_archer", QING_AXE: "st07_qing_axe", QING_SABER: "st07_qing_saber" }, plates: [null, null, "st07_bg_namhansanseong", "st07_bg_namhansanseong"], props: ["st07_uibyeong_a"] },
    12: { hero: ["st08_yangheonsu", "st09_hero"], hero2: ["st09_eojaeyeon_h", "st09_hero"], kinds: { mech: "st08_boss_us" }, plates: ["st08_bg_jeongjok", "st08_bg_jeongjok", "st08_bg_gwangseongbo", "st08_bg_gwangseongbo"], props: ["st09_sujagi"], fx: ["r40_gatling_impact"] },
    8: { hero: "st08_hero", kinds: { MB_WAJANG: "st08_boss_gyeonggun", bannerman: "st08_boss_ugeumchi" },
      mobs: { GWANGUN_GUNNER: "st08_gwangun_gunner", GWANGUN_RUSH: "st08_gwangun_gunner", JP_INFANTRY: "st08_jp_infantry" },
      plates: ["hwangryongchon", "hwangryongchon", "hwangryongchon", "ugeumchi"], props: ["st08_nongmin_a", "st08_nongmin_b", "st08_jangtae", "st08_flag", "st08_gatling"], fx: ["r40_gatling_impact"] },
    9: { hero: ["st10_hongbeomdo", "st09_hero"], kinds: { mech: "st09_boss_gando", MB_FRENCH: "st10_mid_kenpei", MB_US: "st10_mid_kwantung" }, plates: ["bongodong", "bongodong", "cheongsanri", "cheongsanri", "gando"], props: ["st09_kimjwajin"], fx: ["r40_gatling_impact"] },
    10: { hero: ["st11_kimwonbong"], kinds: { MB_FRENCH: "st10_mid_kenpei", MB_US: "st10_mid_kwantung" }, fx: ["r40_gatling_impact"] }
  };
  // "stNN_bg_이름" 배경도 같은 시인성 · 날씨 정책을 쓴다
  R40_BG_TUNE.st07_bg_namhansanseong = R40_BG_TUNE.namhansanseong;
  Object.assign(R33_BG_WEATHER, { st07_bg_namhansanseong: "WINTER_SNOW", gochang: "WAR_EMBERS", pyongyang: "WINTER_SNOW", st08_bg_jeongjok: "GUNSMOKE", st08_bg_gwangseongbo: "GUNSMOKE" });
  // 새 조합(우키타 최종 보스 · 미군 지휘관 · 다른 번호의 배경)도 file:// 내장 목록에 — 예약 원화는 계획에 없으므로 들어가지 않는다
  Object.assign(BUILTIN.files, Object.fromEntries(r40AllArtFiles().map((f) => [f, {}])));
  // ── 실제 피격 아군(R41): hp = 맞을 수 있는 횟수 · k = 한 번 때릴 때 적 최대 체력 비율 · P = 자세 이름(원화)
  var R41_ALLY = {
    uib: { art: "st07_uibyeong_a", hp: 3, reach: 54, k: 0.05, cd: 52, spd: 2.8, P: { idle: "idle", walk: "walk", atk: "atk", hit: "idle", fall: "fall" }, fig: ["#111827", "#e5e7eb", null, "#f8fafc"] },
    ming: { art: "st07_ming_ally", hp: 4, reach: 60, k: 0.06, cd: 46, spd: 3, P: { idle: "idle", walk: "walk", atk: "atk", hit: "idle", fall: "fall" }, fig: ["#0b0f1a", "#b91c1c", "helmet", null], name: "명 원군" },
    nong: { art: "st08_nongmin_a", hp: 2, reach: 62, k: 0.045, cd: 54, spd: 3.7, P: { idle: "idle", walk: "run", run: "run", run2: "run2", atk: "atk", hit: "idle", fall: "fall" }, fig: ["#111827", "#f5f5f4", null, "#f8fafc"] },
    gyeon: { art: "r41_gyeonhwon", kindArt: "MB_SOSON", hp: 99, immortal: true, reach: 96, k: 0.16, bossK: 0.0035, cd: 40, spd: 3.1, P: { idle: "idle", walk: "walk", atk: "slash", hit: "hit", fall: "hit" }, name: "견훤" }
  };
  // ── 4시대 문제 은행을 5번(후삼국 통일)과 6번(외침)이 나눠 쓴다: 5번에서는 외침 · 고려 후기 문제를 빼고 낸다(후삼국 문항 보강 5 + 고난도 3)
  QUIZ_BANK[4].push(
    Q("R41-4-01", "송악의 호족 출신으로 918년 궁예를 몰아내고 새 나라를 세웠다.", "이 사람은 누구일까?", ["왕건", "견훤", "궁예", "장보고"], 0, "왕건은 918년 고려를 세우고 936년 후삼국을 통일했다."),
    Q("R41-4-02", "900년 완산주(전주)에 도읍을 정하고 후백제를 세웠다.", "이 사람은 누구일까?", ["견훤", "왕건", "신검", "대조영"], 0, "견훤은 900년 후백제를 세웠고, 935년 고려에 귀부했다."),
    Q("R41-4-03", "901년 후고구려를 세우고 스스로 미륵이라 칭했으나, 민심을 잃고 쫓겨났다.", "이 사람은 누구일까?", ["궁예", "견훤", "왕건", "경순왕"], 0, "궁예는 후고구려(태봉)를 세웠지만 918년 왕건에게 왕위를 내주었다."),
    Q("R41-4-04", "935년 신라의 마지막 왕은 나라를 고려에 넘겨주었다.", "이 왕은 누구일까?", ["경순왕", "진흥왕", "문무왕", "선덕 여왕"], 0, "경순왕의 항복(935)으로 천 년 왕국 신라가 막을 내렸다."),
    Q("R41-4-05", "태조 왕건은 후대 왕들이 지켜야 할 열 가지 가르침을 남겼다.", "이 가르침의 이름은?", ["훈요 10조", "시무 28조", "8조법", "폐정 개혁 12조"], 0, "훈요 10조 — 태조 왕건이 남긴 열 가지 당부."));
  HARD_QUIZ_BANK[4].push(
    Q("R41-H4-01", "후삼국 시대에 나라를 세운 인물들이다.", "나라와 세운 사람이 바르게 짝지어진 것은?", ["후백제 — 견훤", "후고구려 — 왕건", "고려 — 궁예", "발해 — 견훤"], 0, "후백제 견훤(900) · 후고구려 궁예(901) · 고려 왕건(918)."),
    Q("R41-H4-02", "936년 일리천 전투에서 고려군의 맨 앞에 서서 후백제군의 사기를 꺾었다.", "아들 신검에게 쫓겨나 고려로 온 이 사람은?", ["견훤", "궁예", "경순왕", "신숭겸"], 0, "견훤은 935년 고려에 귀부했고, 936년 일리천에서 고려군과 함께했다."),
    Q("R41-H4-03", "(가) 공산 전투 (나) 고창 전투 (다) 신라 경순왕의 항복", "일어난 순서대로 늘어놓은 것은?", ["(가) → (나) → (다)", "(나) → (가) → (다)", "(다) → (가) → (나)", "(가) → (다) → (나)"], 0, "공산(927) → 고창(930) → 신라 항복(935)."));
  QUIZ_BANK_SIZE = Object.values(QUIZ_BANK).reduce((n, list) => n + list.length, 0);
  HARD_QUIZ_SIZE = Object.values(HARD_QUIZ_BANK).reduce((n, list) => n + list.length, 0);
  var R41_QUIZ_SPLIT = /거란|여진|몽골|몽고|서희|강감찬|귀주|별무반|윤관|동북 9성|강동 6주|팔만대장경|삼별초|김윤후|처인성|홍건적|왜구|최무선|화통도감|진포|공민왕|무신|이성계|위화도|쌍성총관부|묘청|이자겸|척준경|삼국사기|직지|원나라|원 간섭/;
  var r41QuizPool = (pool, era, count) => {
    if (era !== 4 || R39_CUR_STAGE !== 5) return pool;
    const keep = pool.filter((q) => !R41_QUIZ_SPLIT.test([q.src, q.q, (q.opts || []).join(" "), q.exp].join(" ")));
    return keep.length >= Math.min(count || 3, 3) ? keep : pool;
  };
  // ST.5(후삼국 통일)의 무기 각성 유물 이름표 — 그림 · 효과는 그대로 두고 이름만 바꾼다(별무반 · 화통도감은 6번의 이야기)
  var R41_RELIC_TEXT = { 5: { era4_byeolmuban_sword: { name: "태조 왕건의 환두대도", fxName: "개국의 질풍 일섬", note: "918년 고려를 세운 태조 왕건의 검(게임 설정)" }, era4_hwatong_sword: { name: "개국 공신의 보검", fxName: "통일의 폭발 참격", note: "936년 일리천 — 후삼국 통일을 이룬 고려 개국 공신들의 검(게임 설정)" } } };
  var R41_RELIC_TEXT0 = null;
  var r41RelicText = (stage) => {
    if (!R41_RELIC_TEXT0) { R41_RELIC_TEXT0 = {}; for (const k of Object.keys(R41_RELIC_TEXT[5])) if (RELIC_ARTS[k]) R41_RELIC_TEXT0[k] = { name: RELIC_ARTS[k].name, fxName: RELIC_ARTS[k].fxName, note: RELIC_ARTS[k].note }; }
    const T = R41_RELIC_TEXT[stage] || {};
    for (const k of Object.keys(R41_RELIC_TEXT0)) Object.assign(RELIC_ARTS[k], R41_RELIC_TEXT0[k], T[k] || {});
  };
  var r41EntArt = (SA, e) => e.r41art && SA.kinds ? SA.kinds[e.r41art] || null : null; // 보스 · 중간보스 원화를 아군으로(일리천의 견훤)
  // 보스 패턴 · 예고 문구 · 2페이즈(내부 id)
  R40_BOSS_PAT = { 4: R40_BOSS_PAT[4], 7: ["slash", "arrowfan", "charge", "slash", "stomp"], 8: R40_BOSS_PAT[8], 9: R40_BOSS_PAT[9], 12: ["slash", "bombard", "charge", "slash", "stomp"] };
  R40_BOSS_LABELS = Object.assign({}, R40_BOSS_LABELS, { 7: { slash: "우키타의 대도 가르기!", arrowfan: "왜군 철포대 일제 사격!", charge: "왜군 선봉 돌진!" }, 12: { slash: "미군 총검 돌격!", bombard: "미 함대 함포 사격!", charge: "상륙군 돌격 지휘!" } });
  R40_BOSS_PHASE2 = { 6: R40_BOSS_PHASE2[6], 11: R40_BOSS_PHASE2[7] };
  // 4시대 전선 보스 · 전선 안내 문구: 5번은 후삼국 통일전으로 전부 덮고(거란 · 여진 · 몽골 이름이 새지 않게), 6번은 원문 + 귀주대첩
  R40_MID_TEXT[5].MB_AGUDA = { labels: { cone: "견훤의 맹호 발톱!", charge: "맹호 돌격!", lunge: "호랑이 도약 베기!", storm: "맹호 연환 발톱!", dash3: "맹호 3연 발톱!" }, toast: ["2막 보스 · 후백제 왕 견훤", "930 고창(안동) — 견훤이 몸소 대군을 이끌고 왔다"], p2line: "🐯 견훤: '이 견훤이 직접 간다!' — 맹호 2페이즈!", fairy: "📜 930년 고창(안동) 전투 — 안동의 호족 김선평 · 권행 · 장길이 고려를 도왔어요. 견훤은 8천 군사를 잃고 물러났지요." };
  delete R40_MID_TEXT[5].MB_SARTAI;
  R40_MID_TEXT[6] = { MB_SOSON: { labels: { cone: "소배압의 언월도 베기!", lunge: "거란 철기 돌진!", volley: "거란 궁기병 일제 사격!", storm: "10만 대군 호령 연격!" }, toast: ["1막 보스 · 거란 장수 소배압", "1019 귀주 — 강감찬의 고려군이 10만 거란군을 몰아넣었다"], p2line: "🗡️ 소배압: '물러설 길이 없다!' — 분노 2페이즈!", fairy: "📜 1019년 귀주대첩 — 강감찬 장군은 달아나는 거란군을 귀주 벌판에서 크게 무찔렀어요. 살아 돌아간 이는 수천 명뿐이었지요." },
    MB_AGUDA: { labels: { cone: "우야소의 거대 도끼 내려찍기!", charge: "여진 철기 돌격!", lunge: "도끼 돌진 베기!", storm: "완안부 도끼 폭풍!", dash3: "우야소 3연 도약 참격!" }, toast: ["2막 보스 · 여진 완안부 추장 우야소", "1107 — 윤관의 별무반이 동북쪽 여진을 몰아낸다"], p2line: "🪓 우야소의 포효! 도끼 폭풍 2페이즈!", fairy: "📜 1107년 윤관의 별무반이 여진을 몰아내고 동북 9성을 쌓았어요. 완안부 여진은 훗날(1115) 금나라를 세워요." },
    MB_SARTAI: { toast: ["3막 보스 · 몽골 장수 살리타이", "1232 처인성 — 김윤후와 백성들이 맞선다"] } };
  // 컷신 배치(내부 id): 오프닝 · 끝 — steps = [{ cine } | { mini } | { snipe } | { cineBy }]
  var R41_OPENING = {
    2: [{ cine: "samgukyusa" }], 3: [{ cine: "daeyaseong" }], 4: [{ cine: "balhae_found" }], 5: [{ cine: "gungye" }],
    6: [{ cine: "seohui" }, { mini: "seohui" }, { cineBy: () => R41_MINI_RES.seohui && R41_MINI_RES.seohui.win ? "seohui_win" : "seohui_end" }]
  };
  var R41_ENDING = {
    3: [{ cine: "cheonghaejin" }], 4: [{ cine: "balhae" }], 5: [{ cine: "goryeo" }, { cine: "manbugyo" }],
    6: [{ cine: "ajibaldo" }, { snipe: true }, { cineBy: "snipe" }, { cine: "wihwado" }], // "snipe" = 저격 결과에 따라 명중 / 회피 컷신(App 의 r41Steps 가 함수로 바꾼다)
    7: [{ cine: "yisunsin" }], 11: [{ cine: "samjeondo" }, { cine: "bridge230" }], 12: [{ cine: "sujagi" }], 8: [{ cine: "gatling" }], 9: [{ cine: "gando" }]
  };
  var R41_MINI_RES = {};
  // 스테이지 버프(서희 담판 3연승 = 강동 6주 가호: 그 스테이지 동안 받는 피해 −15% · 공격 +10%)
  var R41_BUFF = null;
  var r41BuffAtk = () => R41_BUFF && R41_BUFF.atkK ? R41_BUFF.atkK : 1;
  var r41BuffTaken = () => R41_BUFF && R41_BUFF.takenK ? R41_BUFF.takenK : 1;
  // 예약 원화가 MANIFEST 에 들어왔는지(들어오기 전에는 요청하지 않는다 — 404 0건)
  var r41Has = (path) => !!(state.manifest && state.manifest.files && state.manifest.files[path]);
