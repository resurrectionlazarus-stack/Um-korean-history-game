# R40 신규 효과음 발주서 (일레븐랩스용) — 브랜치 `r40-spine`

> 지금 빌드(`shinsi-R40/`)는 **새 음원 없이** 기존 122개(`assets/sfx/` · R37 엔진 `createR37Sfx` · 키 표 `assets/sfx/sfx_manifest.json`)만으로 컷신 · 미니게임 · 기믹의 소리를 낸다. 아래 표의 "지금 폴백"이 그 임시 소리다.
> 이 문서의 음원이 들어오면 폴백 호출을 새 키로 바꾼다(§3). R37 엔진 · 기존 122개는 그대로 둔다(보존 대상).
> 총 **43키 · 파일 64개**(변주 포함) — 그중 1차 납품(필수)은 **34키 · 55개**(§2).

## 0. 공통 규격 — R37 굽기 규칙과 같게(`tools/r37/build_sfx.py` · `R37-handoff.md` 2절)

| 항목 | 규격 |
| --- | --- |
| 형식 | **MP3 · 44.1kHz**. 단발(타격 · 스윙) 모노 96kbps / 목소리 · 활 · 총 모노 112kbps / 공간감(군중 · 포격 · 팡파르 · 루프) 스테레오 128kbps |
| 파일 이름 | `assets/sfx/{키}_{01~03}.mp3`(변주가 하나면 번호 없이 `{키}.mp3`) — 키는 전부 `sfx_r40_`으로 시작 |
| 음량 | 타격 · 총 · 포격 · 포효 **RMS −13.5dBFS** / 스윙 · 활 · 기합 · 군중 **−15.5dBFS** / 분위기 루프 **−20dBFS** · 피크 −1.0dBFS |
| 앞 무음 | 25ms 이하로 자름(타이밍이 화면과 맞아야 한다) · 뒤 꼬리는 −42dBFS에서 40ms 뒤 컷 |
| 루프 | 표에 '루프'라고 적힌 것은 이음매 없이 반복되게 만들고 `sfx_manifest.json`에 `loop: [시작초, 끝초]` |
| 원본 | 일레븐랩스 출력 원본(WAV 48kHz)은 저장소에 넣지 않는다 — 굽기 도구로 트림 · 정규화 · MP3 변환한 것만 |
| 금지 | 음악 · 멜로디(팡파르 2종 제외) · 사람 말소리(한국어 대사 포함) · 현대 총기음 · 과한 잔향 |

- **일레븐랩스 설정 권장**: Sound Effects · 길이는 표의 초 · Prompt influence 0.6~0.8 · 키마다 4개 뽑아 가장 맞는 것을 고른다(변주 수만큼).
- 프롬프트는 영어로 넣는다(아래 그대로 복사). 괄호 안 한국어는 의도 설명.

## 1. 발주 목록

### A. 이성계 저격 미니게임 · 아지발도(STAGE 6)

| # | 키 | 변주 | 길이 | 채널 | 쓰이는 곳 | 지금 폴백 | 일레븐랩스 프롬프트 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | `sfx_r40_ajibaldo_ambush` | 1 | 1.2초 | 모노 112 | 컷신 `ajibaldo` 샷 1 · 2.0초(가면의 왜장이 덮침) | `alarm` + `bossRoar` | `Sudden ambush: a fast armored lunge from behind, a spear whooshing through air, a short guttural battle shout muffled behind a metal mask, tense, no music` (등 뒤 기습 · 가면 속에서 울리는 기합) |
| A2 | `sfx_r40_snipe_bow_draw` | 1 | 2.5초 | 모노 112 | 저격 준비 0.9초 · 컷신 `ajibaldo` 샷 2 | `breath` · `guardUp` | `A heavy horn composite war bow being slowly drawn to full, creaking horn and sinew under strain, a steady held breath, very close and quiet, no music` (각궁을 끝까지 당기는 삐걱임 + 숨 참기) |
| A3 | `sfx_r40_snipe_tick_loop` | 1(루프) | 2.0초 | 모노 96 | 저격 타이머가 도는 동안(0 → 10초) | (없음) | `A slow tense heartbeat with a faint taut bowstring hum underneath, 60 beats per minute, seamless loop, no music` (심장 박동 + 팽팽한 시위 울림) |
| A4 | `sfx_r40_snipe_arrow_release` | 2 | 0.8초 | 모노 112 | 저격 발사(명중 · 완벽) | `shot` | `A powerful war bow release, sharp string snap and a whistling signal arrow leaving at high speed, dry, close, no reverb` (우는살이 떠나는 소리) |
| A5 | `sfx_r40_snipe_arrow_slowmo` | 1 | 2.4초 | 스테레오 128 | 컷신 `snipe_hit` 샷 1(슬로모션 화살) | `shot` + `killcam` | `Slow motion arrow flight passing from left to right, deep stretched whoosh with a rising whistle, time slowing down, cinematic, no music` (왼쪽 → 오른쪽으로 지나가는 느린 화살) |
| A6 | `sfx_r40_snipe_mask_hit` | 2 | 0.9초 | 모노 96 | 컷신 `snipe_hit` 샷 2 · 0.05초(투구가 벗겨짐) | `crit` + `megaCrash` | `An arrow striking a bronze helmet and knocking it off, bright metallic clang, a face mask cracking, the helmet clattering onto hard ground` (청동 투구에 맞아 벗겨져 구르는 소리) |
| A7 | `sfx_r40_snipe_miss_whiff` | 2 | 0.6초 | 모노 96 | 저격 빗나감 · 컷신 `snipe_dodge` 0.1초 | `bad` · `swing` | `An arrow narrowly missing, a thin fast whiff past the ear and a distant thud into dirt` (귀 옆을 스치고 멀리 박힘) |
| A8 | `sfx_r40_ajibaldo_fall` | 1 | 1.4초 | 모노 96 | 컷신 `snipe_hit` 샷 2 · 1.2초 | `ko` | `A heavily armored warrior collapsing onto the ground, lamellar armor rattling, a long spear dropping, final thud` (갑옷 무사가 쓰러짐) |

### B. 삼전도(STAGE 7)

| # | 키 | 변주 | 길이 | 채널 | 쓰이는 곳 | 지금 폴백 | 일레븐랩스 프롬프트 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B1 | `sfx_r40_samjeondo_kowtow_thud` | 3 | 0.8초 | 모노 96 | 컷신 `samjeondo` 샷 2 · 1.6 / 3.4 / 5.2초("쿵!" 세 번 — 뒤로 갈수록 무겁게) | `thudHit2` + `stomp` · 셋째 `megaCrash` | `A forehead striking frozen packed earth in a deep ceremonial bow, dull heavy low thud with a short cold ground resonance, no voice, no music` (얼어붙은 땅에 이마가 닿는 둔탁한 소리 — 01 가볍게 · 02 중간 · 03 가장 무겁게) |
| B2 | `sfx_r40_samjeondo_wind_loop` | 1(루프) | 8.0초 | 스테레오 128 | 컷신 `samjeondo` 전체 바탕 | (없음 · 기존 `amb_blizzard_loop`은 전투 전용) | `Bleak winter wind over a wide frozen river plain, distant war banners flapping, a faint far-off ceremonial drum every few seconds, seamless loop, no music` (겨울 강바람 + 먼 북) |
| B3 | `sfx_r40_samjeondo_bell` | 1 | 4.0초 | 스테레오 128 | 컷신 `samjeondo` 샷 3 · 0.3초 | `buddhaBell` | `A single low mournful temple bell strike with a very long decaying tail, cold and empty` (낮고 긴 종 한 번) |
| B4 | `sfx_r40_uprising_crowd` | 2 | 2.5초 | 스테레오 128 | STAGE 7 의병 봉기 순간 | `warHorn` | `A crowd of villagers and farmers raising a defiant roar, wooden tools and bamboo spears clattering, one brass gong strike at the start, outdoors, no music` (백성들의 함성 + 징 한 번) |

### C. 우금치 · 장태(STAGE 8)

| # | 키 | 변주 | 길이 | 채널 | 쓰이는 곳 | 지금 폴백 | 일레븐랩스 프롬프트 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | `sfx_r40_gatling_burst` | 3 | 1.2초 | 모노 112 | 컷신 `gatling` 샷 2(0.3 ~ 5.5초 사이 20회 → 버스트 6~7회로 교체) | `gunRifle` ×20 | `An 1890s hand-cranked Gatling gun firing a short burst of eight shots, heavy mechanical crank rattle, black powder reports, outdoors on a hill, no modern machine gun sound` (손으로 돌리는 개틀링 8발 버스트) |
| C2 | `sfx_r40_gatling_loop` | 1(루프) | 3.0초 | 모노 112 | 컷신 `gatling` 샷 2 바탕 | (없음) | `Continuous hand-cranked Gatling gun fire at a steady rate, mechanical crank and brass casings dropping, seamless loop` (연속 사격 루프) |
| C3 | `sfx_r40_gatling_winddown` | 1 | 1.5초 | 모노 112 | 컷신 `gatling` 샷 2 끝(5.6초) | (없음) | `A Gatling gun crank slowing to a stop, last two shots, hot barrels ticking, a few brass casings rolling on dirt` (크랭크가 멈춤) |
| C4 | `sfx_r40_ugeumchi_charge` | 2 | 3.0초 | 스테레오 128 | 컷신 `gatling` 샷 1 | `warHorn` | `Hundreds of peasant soldiers charging uphill on foot, shouting together, straw sandals on frozen dirt, bamboo spears rattling, a large brass gong, no music` (고개를 오르는 농민군의 함성 · 징) |
| C5 | `sfx_r40_ugeumchi_silence` | 1 | 5.0초 | 스테레오 128 | 컷신 `gatling` 샷 3 | `buddhaBell` | `Aftermath of a battle at dusk, cold wind over an empty hillside, one distant crow, a single cloth flag flapping slowly, no music` (전투 뒤의 바람 · 깃발 하나) |
| C6 | `sfx_r40_jangtae_roll_loop` | 1(루프) | 2.0초 | 모노 96 | STAGE 8 장태가 굴러가는 동안 | `stomp`(굴리기 시작 한 번) | `A large hollow bamboo-woven barrel stuffed with straw rolling over packed dirt, creaking and rustling, seamless loop` (짚을 채운 대나무 통이 구르는 소리) |
| C7 | `sfx_r40_jangtae_impact` | 2 | 0.5초 | 모노 96 | 장태가 적을 깔아뭉갤 때 | 타격음 공용 | `A heavy bamboo barrel slamming into armored soldiers, bamboo crunch and a body thud` (대나무 통이 병사를 들이받음) |
| C8 | `sfx_r40_jangtae_block` | 2 | 0.3초 | 모노 96 | 장태가 화살 · 총알을 막을 때 | `guard` | `A musket ball thudding into thick bamboo and straw, short dull thwack, no ricochet` (총알이 대나무 · 짚에 박힘) |

### D. 수자기 · 봉오동 · 간도 · 청해진(STAGE 9 · 4)

| # | 키 | 변주 | 길이 | 채널 | 쓰이는 곳 | 지금 폴백 | 일레븐랩스 프롬프트 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D1 | `sfx_r40_sujagi_naval_gun` | 2 | 1.6초 | 스테레오 128 | 컷신 `sujagi` 샷 1 · 0.6 / 2.2 / 3.8초 | `bombBlast` | `An 1870s naval cannon firing from a warship offshore, deep boom rolling across water, shell whistling overhead, distant impact on a stone fortress` (군함의 함포와 성벽 명중) |
| D2 | `sfx_r40_sujagi_flag_fall` | 1 | 1.6초 | 모노 96 | 컷신 `sujagi` 샷 2 · 1.0초 | `megaCrash` + `ko` | `A tall wooden flagpole cracking and falling, a very large heavy hemp banner dropping and folding onto stone, no voice` (깃대가 부러지고 큰 삼베 깃발이 떨어짐) |
| D3 | `sfx_r40_sujagi_lament` | 1 | 4.5초 | 스테레오 128 | 컷신 `sujagi` 샷 3 · 0.3초 | `buddhaBell` | `One slow strike of a large Korean barrel drum followed by a long low gong tail, sea waves far below, sorrowful, no melody` (큰북 한 번 + 징의 긴 꼬리 · 먼 파도) |
| D4 | `sfx_r40_bongo_ambush_bugle` | 2 | 1.8초 | 모노 112 | STAGE 9 매복 신호 깃발에 닿는 순간 · 컷신 `sujagi` 샷 3 · 4.6초 | `warHorn` | `A short urgent military bugle signal call echoing in a narrow mountain valley, 1920, three rising notes, no music bed` (골짜기에 울리는 신호 나팔 세 음) |
| D5 | `sfx_r40_bongo_volley` | 2 | 1.5초 | 스테레오 128 | 매복 일제 사격 3회 | `gunRifle` ×3 | `Twenty bolt-action rifles firing a ragged volley from ridges on both sides of a valley, echoes bouncing between hills, 1920` (양쪽 능선에서 쏟아지는 소총 일제 사격) |
| D6 | `sfx_r40_refugee_alarm` | 1 | 1.0초 | 모노 112 | 간도 — 피란민 위험 게이지가 찰 때 | `hurt` | `A wooden cart jolting to a stop, a bundle dropping, a short frightened gasp from a small group, no words` (피란 행렬이 멈칫함 · 말소리 없이) |
| D7 | `sfx_r40_refugee_saved` | 1 | 2.0초 | 스테레오 128 | 피란민 구출 정산 | `levelup` | `A small group exhaling in relief, hurried footsteps reaching safety, a warm soft gong swell` (안도의 숨 · 따뜻한 징) |
| D8 | `sfx_r40_cheonghaejin_cannon` | 2 | 1.0초 | 스테레오 128 | STAGE 4 해적선 포격 | `bombBlast` | `A 9th century ship-mounted catapult launching a burning stone projectile, wooden arm slamming, fire whooshing away over water` (배 위 투석기 · 불붙은 포탄 — 9세기라 화약 대포음 금지) |
| D9 | `sfx_r40_cannon_reflect` | 2 | 0.8초 | 모노 96 | 포탄 저스트 패링 반사 | `parryCounter` | `A sword blade deflecting a heavy flying stone with a ringing clang, then the projectile whooshing back the way it came` (칼로 쳐 내 되돌림) |
| D10 | `sfx_r40_ship_sink` | 1 | 2.5초 | 스테레오 128 | 해적선 격침 | `megaCrash` | `A wooden sailing ship breaking apart and sinking, mast cracking, timber groaning, water rushing in` (목선이 부서져 가라앉음) |
| D11 | `sfx_r40_ship_warn` | 1 | 0.9초 | 모노 96 | 포격 경보(46틱 예고) | `alarm` | `A lookout's wooden clapper alarm struck rapidly five times, urgent, close` (딱딱이 경보 다섯 번) |

### E. 건국 컷신 · 시공 서고 · 성물

| # | 키 | 변주 | 길이 | 채널 | 쓰이는 곳 | 지금 폴백 | 일레븐랩스 프롬프트 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | `sfx_r40_founding_fanfare` | 2 | 3.5초 | 스테레오 128 | 컷신 `goryeo` 샷 2 · `wihwado` 샷 2(고려 · 조선 건국) | `missionGong` + `levelup` | `A short triumphant Korean royal procession fanfare, taepyeongso shawm, long brass nabal trumpet, barrel drums and a large gong, ending on a held note` (대취타풍 팡파르 — 01 고려용 묵직하게 · 02 조선용 밝게) |
| E2 | `sfx_r40_gungye_tyrant` | 1 | 2.5초 | 스테레오 128 | 컷신 `gungye` 샷 1 | `bossRoar` | `An ominous throne hall, one deep court drum strike, torches crackling, a frightened crowd falling silent, no music` (폭군의 궁정 — 북 한 번과 숨죽인 군중) |
| E3 | `sfx_r40_army_turn` | 1 | 3.0초 | 스테레오 128 | 컷신 `wihwado` 샷 1 | `warHorn` | `A large army halting and turning around in heavy rain, horses snorting, armor and spears shifting, officers' horn call, muddy footsteps` (빗속에서 군대가 말머리를 돌림) |
| E4 | `sfx_r40_crack_open` | 1 | 0.8초 | 스테레오 128 | 서고 「균열 봉인전 시작」 | `alarm` | `A crack in time splitting open, glassy ice-like fracture with a low reversed whoosh, magical` (시공의 균열이 벌어짐) |
| E5 | `sfx_r40_crack_seal` | 2 | 1.2초 | 스테레오 128 | 균열 봉인 성공 | `good` | `A magical rift sealing shut, shimmering glass shards drawing together into a deep resonant lock click and a soft bell` (균열이 닫히며 잠기는 소리) |
| E6 | `sfx_r40_slot_unlock` | 1 | 1.5초 | 스테레오 128 | 성물 슬롯 해금(봉인 3 · 8회) | `levelup` | `An ancient stone seal sliding open, a bronze chime cascade rising, warm and rewarding` (돌 봉인이 열리고 청동 방울이 울림) |
| E7 | `sfx_r40_pair_tick` | 1 | 3.5초 | 모노 96 | 보스러시 선후 판별 3.5초 | `alarm`(시작 한 번) | `Seven accelerating wooden clock ticks over 3.5 seconds, tense, ending just before a final strike` (점점 빨라지는 나무 초침 7번) |
| E8 | `sfx_r40_branch_choice` | 1 | 1.2초 | 스테레오 128 | 역사의 갈림길 카드 등장 · 선택 | `coin` · `levelup` | `Two heavy paper scrolls unrolling side by side, then a brush stroke and a decisive seal stamp` (두루마리 두 개가 펼쳐지고 도장이 찍힘) |
| E9 | `sfx_r40_relic_bell_zap` | 2 | 0.7초 | 모노 96 | 성물 팔주령 — 패링 번개 충격파 | `explosion` | `Eight small bronze bells ringing at once into a sharp crackling lightning burst` (청동 방울 여덟 개 + 번개) |
| E10 | `sfx_r40_relic_fire_arrow` | 3 | 0.6초 | 모노 96 | 성물 화차 신기전 · 갈림길 행주 — 불화살 | `shot` | `A gunpowder rocket arrow igniting and shrieking away, short fizz and whoosh` (신기전이 불붙어 날아감) |
| E11 | `sfx_r40_relic_shield` | 1 | 0.8초 | 모노 96 | 성물 팔만대장경 호부 — 피격 무효 | `guardUp` | `A wooden printing block barrier flaring with golden light, deep wooden knock and a soft protective hum` (목판의 금빛 보호막) |
| E12 | `sfx_r40_relic_mine_fuse` | 1 | 0.9초 | 모노 96 | 성물 화통도감 화약통 — 지뢰 심지 | (없음 · 폭발은 `bombBlast`) | `A black powder fuse hissing and sputtering for one second` (화약 심지가 타 들어감) |

## 2. 수량 요약

| 묶음 | 키 | 파일 |
| --- | --- | --- |
| A 저격 · 아지발도 | 8 | 11 |
| B 삼전도 · 의병 | 4 | 7 |
| C 우금치 · 장태 | 8 | 13 |
| D 수자기 · 봉오동 · 간도 · 청해진 | 11 | 16 |
| E 건국 · 서고 · 성물 | 12 | 17 |
| **합계** | **43** | **64** |

> **1차 납품(필수) = 34키 · 55개**: 지금 폴백이 "(없음)"이라 없어도 연출이 성립하는 5키(A3 · B2 · C2 · C3 · E12)와 선택 4키(C5 · D6 · D7 · E7)를 뺀 수. 여유가 되면 43키 · 64개 전부.

## 3. 연결 방법(음원이 들어오면)

1. `tools/r37/build_sfx.py`와 같은 절차로 굽는다(트림 → 44.1kHz → RMS 정규화 → 피크 −1.0dBFS 리미터 → MP3). 결과를 `assets/sfx/`에 넣고 `sfx_manifest.json`의 `keys` · `files`와 `MANIFEST.json`의 `files`에 병합한다(항목 수 = 파일 수).
2. 엔진(`createR37Sfx`)은 보존 대상이라 고치지 않는다 — 새 키는 `sfx_manifest.json`만으로 읽힌다. 게임 쪽 이름 표(`sfx("이름")`가 고르는 키 표)에 R40 이름을 추가한다.
3. 폴백 호출을 바꿀 곳: 컷신 = `tools/r40/r40_data_p3.js`의 `R40_CINE[컷신키].shots[샷].sfx` 배열(`[초, 이름, 옵션]`) · 저격 = `tools/r40/r40_app_p3.js`의 `r40SnipeStart` / `r40SnipeJudge` · 기믹 = 같은 파일의 `r40SeaFire` · `r40ShipHit` · `r40UprisingRise` · `r40SignalFire` · `r40TickP3`(장태 · 피란민) · 성물 = `tools/r40/r40_app_p2.js` · 서고 = `tools/r40/r40_app_p1.js`. 표의 "쓰이는 곳" 초 단위가 그대로 대본의 시각이다.
4. 루프(A3 · B2 · C2 · C6)는 컷신 · 기믹이 끝날 때 반드시 멈춘다(컷신은 `r40SeqEnd`, 장태는 속도 0, 저격은 판정 순간).
