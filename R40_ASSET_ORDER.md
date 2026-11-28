# R40 정식 원화 발주서 (제미나이용) — 브랜치 `r40-spine`

> 대상: `shinsi-R40/` 빌드. 지금은 **이 문서의 원화가 하나도 없어도** 게임이 끝까지 돈다 — 신규 주인공 · 보스 · 병종은 기준 시대 원화를 빌려 쓰고(`(임시 원화: …)` 이름표), 컷신 9편 · 전술 기믹 5종은 코드로 그린 먹 실루엣이다.
> 대조 근거: `shinsi-R39/assets/MANIFEST.json`(520항목 · `actors` · `mobs` · `files`) · `R39_ASSET_TODO.md`(R39 이월분은 아래 배치에 합침).
> 납품 총계: **배치 1 = 50장 · 배치 2 = 47장 · 배치 3 = 45장 · 배치 4 = 59장 → 201장**(배치 3의 선택 배경 4장 제외).

## 0. 공통 규격 — 기존 MANIFEST와 똑같이

| 종류 | 캔버스 | 발 기준선 | 파일 규칙 | 포즈 | 톤 |
| --- | --- | --- | --- | --- | --- |
| 주인공 | **512×512** RGBA | **groundY 470**(불투명 맨 아래 줄 y = 469) | `assets/hero/st{NN}_hero_{pose}.webp` | `idle` `run` `atk1` `atk2` `hit` + `run2`~`run8` = **12장** | 원색(톤다운 금지) |
| 조연 · 아군 · 컷인 인물 | 512×512 RGBA | groundY 470 | `assets/hero/st{NN}_{이름}_{pose}.webp` | 표에 적은 포즈 | 원색 |
| 일반 병종(몹) | **512×512** RGBA | **groundY 470** | `assets/mob/st{NN}_{병종}_{pose}.webp` | `idle` `walk` `atk` = 3장 | **12% 저채도 · 어둡게** — MANIFEST `"tone": "low_sat_dark_12pct"` |
| 중간보스 · 최종 보스 | **768×640** RGBA | **groundY 600**(y = 599) | `assets/boss/st{NN}_boss_{이름}_{pose}.webp` | `idle` `walk` `slash` `hit`(4대 보스 규격) 또는 표의 포즈 | 원색 |
| 소품 · 이펙트 | 512×512 RGBA(작은 것은 256×256) | 표 참조 | `assets/fx/st{NN}_{이름}_{프레임}.webp` | 표 참조 | 원색(가산 합성용은 검은 배경 금지 · 투명) |
| 성물 아이콘 | **256×256** RGBA | — | `assets/relic/r40_{id}.webp` | 1장 | 원색 · 가장자리 2px 잉크라인 |
| 컷신 원화 | 1920×1080 RGB | — | `assets/cine/r40_{컷신키}_{샷번호}.webp` | 샷당 1장 | 수묵 채색 · 글자 넣지 않기 |
| 배경(선택) | 1920×1080 RGB | **지평선 y = 670** | `assets/bg/st{NN}_{far,mid,ground}.webp` · `st{NN}_arena_z4.webp` | — | 기존 시대 배경과 같은 채도 |

- **보는 방향**: 전부 오른쪽 3/4(`facing: right_3_4`). 왼쪽 보기는 엔진이 뒤집는다.
- **몹 톤(12% 저채도)**: 몹은 주인공보다 채도 · 밝기를 약 12% 낮춘 톤으로 그려 납품하고 MANIFEST에 `"tone": "low_sat_dark_12pct"`를 단다 — 그러면 엔진의 "12% 어둡게 굽기"를 건너뛴다(예: `assets/mob/era6_jp_officer_idle.webp`). 톤을 낮추지 않고 납품할 때는 `tone` 키를 빼면 엔진이 굽는다. **주인공 · 아군(의병 · 독립군 · 피란민) · 보스 · 이펙트는 톤다운 금지.**
- **그리지 말 것**: 바닥 그림자(엔진이 그림) · 글자 · 워터마크 · 배경. 투명 여백은 캔버스 안에서 발 기준선과 좌우 중심(주인공 anchorX ≈ 228 · 보스는 두 발 가운데)을 기존 시트와 맞춘다.
- **걷기 8프레임**: 주인공 `run`~`run8`은 권율 시트(`assets/hero/era5_hero_run*.png`)와 **발 닿는 위치가 같아야** 한다 — 걸음걸이 코드(`HERO_STEP*` · `stepHeroWalk`)를 모든 주인공이 공유한다.
- **형식**: WebP(무손실 또는 q ≥ 90 · 알파 유지). 한 이름에 png/webp를 함께 두지 않는다. MANIFEST `files`에 `size` · `groundY` · `bottomOpaqueY` · `facing` · `bytes`를 적고 **항목 수 = 디스크 파일 수**를 맞춘다.
- **화풍**: 기존 시대 원화와 같은 굵은 잉크라인 + 반실사 채색. 복식 · 무기는 표의 연도 기준.

## 배치 1 — STAGE 4 · 5: 왕건 · 궁예 · 견훤 · 신검 (50장)

| # | 파일 | 장수 | 캔버스 · 기준선 | 포즈 | 톤 | 연출 메모 | 지금 폴백 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1-1 | `assets/hero/st05_hero_{pose}.webp` | 12 | 512×512 · 470 | idle · run · atk1 · atk2 · hit · run2~run8 | 원색 | **고려 태조 왕건** — 10세기 고려 장수 갑옷 · 붉은 전포 · 환도. 40대의 침착한 얼굴 | `era4_hero`(척준경) |
| 1-2 | `assets/boss/st05_boss_gyeonhwon_{pose}.webp` | 4 | 768×640 · 600 | idle · walk · slash · hit | 원색 | **후백제 왕 견훤** — 거구 · 붉은 갑옷 · 긴 창. Z1 공산 전투의 전선 보스 | `era4_boss_sosonnyeong` |
| 1-3 | `assets/boss/st05_boss_singeom_{pose}.webp` | 4 | 768×640 · 600 | idle · walk · slash · hit | 원색 | **신검** — 견훤의 맏아들 · 젊고 날 선 인상 · 쌍검. 최종 보스(936 일리천) | `era4_boss_paduban` |
| 1-4 | `assets/hero/st05_gungye_{pose}.webp` | 3 | 512×512 · 470 | idle · command · flee | 원색 | **궁예** — 안대 · 금관 · 붉은 법의. 컷신 `gungye` 전용 인물 | 코드 실루엣 |
| 1-5 | `assets/mob/st05_hubaekje_inf_{pose}.webp` | 3 | 512×512 · 470 | idle · walk · atk | 12% 저채도 | 후백제 보병(창 · 방패) | `era4_khitan_inf` |
| 1-6 | `assets/mob/st05_hubaekje_cav_{pose}.webp` | 3 | 512×512 · 470 | idle · walk · atk | 12% 저채도 | 후백제 기병 | `era4_jurchen_cav` |
| 1-7 | `assets/cine/r40_gungye_{01,02,03}.webp` | 3 | 1920×1080 | — | — | ① 철원 궁궐 · 옥좌의 궁예와 엎드린 신하 ② 장수 넷이 왕건을 추대 · '고려' 깃발 ③ 남쪽 지평선의 견훤과 후백제군 | 코드 그림 |
| 1-8 | `assets/cine/r40_goryeo_{01,02}.webp` | 2 | 1920×1080 | — | — | ① 일리천 — 무릎 꿇은 신검과 고려 깃발 ② 해 뜨는 개경 궁궐 · 만세 부르는 군사(제목 글자는 엔진이 얹음) | 코드 그림 |
| 1-9 | `assets/hero/st04_hero_{pose}.webp` | 12 | 512×512 · 470 | idle · run · atk1 · atk2 · hit · run2~run8 | 원색 | (R39 이월) **대조영** — 고구려 유민 장수 · 털 달린 갑옷 | `era3_hero`(김유신) |
| 1-10 | `assets/fx/st04_pirate_ship_{idle,hit,sink}.webp` | 3 | 768×640 · 수면선 y = 560 | idle · hit · sink | 원색 | 청해진 해적선(9세기 정크선) — 포격 반사 기믹의 과녁 | 코드 실루엣 |
| 1-11 | `assets/fx/st04_cannonball.webp` | 1 | 256×256 | — | 원색 | 불붙은 돌덩이(해적선 투석기의 불덩이 — 9세기라 화약 포탄이 아님 · 가산 합성 불꽃은 엔진이 얹음) | 코드 원 |

## 배치 2 — STAGE 6 · 7: 아지발도 · 이성계 · 인조 컷신 (47장)

| # | 파일 | 장수 | 캔버스 · 기준선 | 포즈 | 톤 | 연출 메모 | 지금 폴백 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2-1 | `assets/boss/st06_boss_ajibaldo_{pose}.webp` | 5 | 768×640 · 600 | idle · walk · slash · hit · unmasked | 원색 | **아지발도** — 10대 후반의 왜구 장수 · **붉은 가면(구리 면갑)** · 뿔 투구 · 긴 창. `unmasked` = 투구가 벗겨진 순간 | 코드 실루엣 |
| 2-2 | `assets/hero/st06_yiseonggye_{pose}.webp` | 4 | 512×512 · 470 | idle · aim · shoot · point | 원색 | **이성계** — 14세기 고려 장수 갑옷 · 대초명적 · 각궁. `aim` = 활을 가득 당김(저격 미니게임 왼쪽 큰 그림) · `point` = 회군 지시 | 코드 실루엣 |
| 2-3 | `assets/hero/st06_yijiran_{idle,shoot}.webp` | 2 | 512×512 · 470 | idle · shoot | 원색 | 이지란(여진 출신 · 이성계의 의형제) — 명중 컷신의 둘째 화살 | 자막만 |
| 2-4 | `assets/cine/r40_ajibaldo_{01,02}.webp` | 2 | 1920×1080 | — | — | ① 쓰러진 홍건적 뒤에서 덮치는 붉은 가면 ② 달밤 황산 — 무릎 꿇은 장수 · 창을 든 아지발도 · 먼 언덕의 궁수 | 코드 그림 |
| 2-5 | `assets/cine/r40_snipe_bg.webp` | 1 | 1920×1080 | — | — | 저격 미니게임 배경 — 달밤 황산 벌판(인물 없이 · 타이머 숫자는 엔진이 얹음) | 코드 그림 |
| 2-6 | `assets/cine/r40_snipe_hit_{01,02}.webp` · `r40_snipe_dodge_01.webp` | 3 | 1920×1080 | — | — | ① 슬로모션 화살(가면이 화면 오른쪽) ② 투구가 날아가고 쓰러지는 아지발도 / 회피: 몸을 날리는 장수와 빗나간 화살 | 코드 그림 |
| 2-7 | `assets/cine/r40_wihwado_{01,02}.webp` | 2 | 1920×1080 | — | — | ① 빗속 압록강 위화도 — 말머리를 돌리는 군대 ② 해 뜨는 한양 · 경복궁 | 코드 그림 |
| 2-8 | `assets/boss/st07_boss_ukita_{pose}.webp` | 6 | 768×640 · 600 | idle · cone · volley · hit · walk1 · walk2 | 원색 | **왜장 우키타 히데이에** — 1593 행주산성 총대장 · 금박 투구 · 진바오리(기존 왜장과 같은 포즈 구성) | `era5_waejang` |
| 2-9 | `assets/hero/st07_gwakjaeu_{pose}.webp` | 3 | 512×512 · 470 | idle · walk · atk | 원색 | **홍의장군 곽재우** — 붉은 철릭 · 갓 · 환도(아군 NPC) | 코드 실루엣(붉은 옷) |
| 2-10 | `assets/mob/st07_uibyeong_{a,b}_{pose}.webp` | 6 | 512×512 · 470 | idle · walk · atk (×2종) | **원색(아군)** | 의병 a = 죽창 든 농민 · b = 낫 든 승병. 아군이므로 톤다운 금지 | 코드 실루엣(흰 옷) |
| 2-11 | `assets/hero/st07_injo_{pose}.webp` | 4 | 512×512 · 470 | stand · kneel · bow_up · bow_down | 원색 | **인조** — 남색 융복(왕의 예복이 아닌 군복 차림) · 삼배구고두례 4단계 | 코드 실루엣(남색) |
| 2-12 | `assets/hero/st07_hongtaiji_seated.webp` | 1 | 512×512 · 470 | seated | 원색 | 청 태종 — 수항단 위 황금 장막 아래 앉은 모습 | 코드 실루엣 |
| 2-13 | `assets/cine/r40_samjeondo_{01,02,03}.webp` | 3 | 1920×1080 | — | — | ① 눈 덮인 남한산성과 에워싼 청군 깃발 ② 삼전도 수항단(인물 없이 — 인조는 스프라이트로 얹음) ③ 끌려가는 백성의 행렬(어두운 설원) | 코드 그림 |
| 2-14 | `assets/fx/st06_ajibaldo_spear_fx.webp` · `assets/fx/st06_arrow_{fly,stuck}.webp` | 3 | 512×512 | — | 원색 | 창 휘두름 잔상 1장 · 화살(날아감 · 박힘) 2장 | 코드 선 |
| 2-15 | `assets/fx/st07_blood_ink_{1,2}.webp` | 2 | 256×256 | — | 원색 | 삼전도 — 붉은 **먹 번짐**(사실적인 피가 아닌 수묵 번짐 2종) | 코드 원 |

## 배치 3 — STAGE 8: 전봉준 · 장태 · 개틀링건 (45장 + 선택 4장)

| # | 파일 | 장수 | 캔버스 · 기준선 | 포즈 | 톤 | 연출 메모 | 지금 폴백 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3-1 | `assets/hero/st08_hero_{pose}.webp` | 12 | 512×512 · 470 | idle · run · atk1 · atk2 · hit · run2~run8 | 원색 | **녹두장군 전봉준** — 작은 체구 · 흰 무명 바지저고리 · 흰 머리띠 · 죽창(atk1 찌르기 · atk2 휘두르기) | `era5_hero`(권율) |
| 3-2 | `assets/fx/st08_jangtae_roll_{1,2,3,4}.webp` | 4 | 512×512 · 470 | 회전 4프레임(90°씩) | 원색 | **장태** — 대나무를 엮은 지름 약 1.5m 통(닭장 모양 · 안에 볏짚). 옆에서 본 원통 · 구를 때 4프레임 순환 | 코드 원통 |
| 3-3 | `assets/fx/st08_gatling_{idle,fire1,fire2}.webp` | 3 | 512×512 · 470 | idle · fire1 · fire2 | 원색 | **개틀링 기관총**(1890년대 · 수레바퀴 포가 · 6열 총신) — 총구 화염 2프레임 | 코드 실루엣 |
| 3-4 | `assets/boss/st08_boss_ugeumchi_{pose}.webp` | 4 | 768×640 · 600 | idle · walk · slash · hit | 원색 | **우금치 일본군 지휘관** — 1894 일본 육군 장교(검은 군복 · 군도) | `era5_yonggoldae` |
| 3-5 | `assets/boss/st08_boss_gyeonggun_{pose}.webp` | 6 | 768×640 · 600 | idle · cone · volley · hit · walk1 · walk2 | 원색 | **경군 선봉장(황룡촌)** — 조선 신식 군대 장교 · 전립 · 환도 | `era5_waejang` |
| 3-6 | `assets/mob/st08_gwangun_gunner_{pose}.webp` | 3 | 512×512 · 470 | idle · walk · atk | 12% 저채도 | 관군 포수(화승총 → 신식 소총) | `era5_gunner` |
| 3-7 | `assets/mob/st08_jp_infantry_{pose}.webp` | 3 | 512×512 · 470 | idle · walk · atk | 12% 저채도 | 1894 일본군 보병(무라타 소총 · 검은 군복) | `era5_samurai` |
| 3-8 | `assets/mob/st08_nongmin_{a,b}_{idle,run,fall}.webp` | 6 | 512×512 · 470 | idle · run · fall (×2종) | **원색(아군)** | 동학 농민군(컷신 · 배경 군중용) — 흰 옷 · 머리띠 · 죽창 | 코드 실루엣 |
| 3-9 | `assets/fx/st08_flag_boguk.webp` | 1 | 512×512 | — | 원색 | '보국안민' 깃발(흰 바탕 먹글씨 · 깃대 포함) | 코드 깃발 |
| 3-10 | `assets/cine/r40_gatling_{01,02,03}.webp` | 3 | 1920×1080 | — | — | ① 우금치 고개를 오르는 농민군 ② 고개 위 기관총 진지(인물 없이 — 쓰러지는 농민군은 스프라이트) ③ 해 질 녘 깃발을 쥔 전봉준과 흩날리는 녹두꽃 | 코드 그림 |
| 3-11 | `assets/bg/st08_{far,mid,ground}.webp` · `st08_arena_z4.webp` | 4(선택) | 1920×1080 · 지평선 670 | — | — | 호남 들판(봄) 3겹 · 우금치 고개(초겨울) 결전장 | `era5_*` 배경 |

## 배치 4 — STAGE 9: 수자기 · 홍범도 · 김좌진 + 성물 아이콘 12종 (59장)

| # | 파일 | 장수 | 캔버스 · 기준선 | 포즈 | 톤 | 연출 메모 | 지금 폴백 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4-1 | `assets/hero/st09_hero_{pose}.webp` | 12 | 512×512 · 470 | idle · run · atk1 · atk2 · hit · run2~run8 | 원색 | **홍범도** — 포수 출신 · 털모자 · 콧수염 · 소총(atk1 사격 · atk2 총검) | `era6_hero`(김원봉) |
| 4-2 | `assets/hero/st09_kimjwajin_{idle,atk1,point}.webp` | 3 | 512×512 · 470 | idle · atk1 · point | 원색 | **김좌진** — 북로군정서 사령관 · 군도 · 망토(갈림길 카드 · 컷인) | 글자만 |
| 4-3 | `assets/hero/st09_eojaeyeon_{idle,slash,fall}.webp` | 3 | 512×512 · 470 | idle · slash · fall | 원색 | **어재연** — 1871 진무중군 · 두정갑 · 환도(컷신 `sujagi`) | 코드 실루엣 |
| 4-4 | `assets/fx/st09_sujagi_{wave1,wave2,fallen}.webp` | 3 | 512×512 | wave1 · wave2 · fallen | 원색 | **수자기(帥字旗)** — 누런 삼베 바탕 · 검은 '帥' 한 글자 · 가로 4.15m × 세로 4.35m의 큰 깃발(거의 정사각). 펄럭임 2프레임 + 떨어진 모습 | 코드 깃발 |
| 4-5 | `assets/boss/st09_boss_gando_{pose}.webp` | 4 | 768×640 · 600 | idle · walk · slash · hit | 원색 | **일본군 간도 토벌대장** — 1920 일본 육군 좌관(카키 군복 · 군도 · 망토) | `era6_mech` |
| 4-6 | `assets/mob/st09_dongnipgun_{pose}.webp` | 3 | 512×512 · 470 | idle · walk · atk | **원색(아군)** | 독립군 소총수(무명옷 · 탄띠) — 매복 사격 · 컷신 | 코드 실루엣 |
| 4-7 | `assets/mob/st09_refugee_{a,b,c}_{idle,walk}.webp` | 6 | 512×512 · 470 | idle · walk (×3명) | **원색(아군)** | 간도 피란민 — a 아이 업은 어머니 · b 아이(작게) · c 봇짐 진 노인 | 코드 실루엣 |
| 4-8 | `assets/fx/st09_signal_flag_{idle,ready}.webp` | 2 | 256×256 | idle · ready | 원색 | 매복 신호 깃발(붉은 삼각기 · `ready`는 밝게) | 코드 깃발 |
| 4-9 | `assets/mob/st09_us_marine_carry_{1,2}.webp` | 2 | 512×512 · 470 | 깃발 든 걸음 2프레임 | 12% 저채도 | 수자기를 메고 가는 미 해병(1871) | 코드 실루엣 |
| 4-10 | `assets/cine/r40_sujagi_{01,02,03}.webp` | 3 | 1920×1080 | — | — | ① 광성보 성벽과 강화 해협의 미 군함 ② 함락된 성벽(깃발 · 인물은 스프라이트) ③ 멀어지는 군함과 어두운 바다 | 코드 그림 |
| 4-11 | `assets/boss/st10_mid_{kenpei,kwantung}_{pose}.webp` | 6(선택 12) | 768×640 · 600 | idle · hit · walk1 (종당 3장 · 여유 되면 6장) | 원색 | STAGE 10 중간보스 — 헌병대장 · 관동군 연대장(지금은 프랑스 · 미군 지휘관 원화) | `era6_france` · `era6_us` |
| 4-12 | `assets/relic/r40_{id}.webp` | **12** | **256×256** | — | 원색 | 아래 표 | 이모지 |

### 성물 아이콘 12종 (`assets/relic/r40_{id}.webp` · 256×256 · 투명 배경 · 정면 45°)

| id | 성물 | 그릴 것 | 고증 메모 |
| --- | --- | --- | --- |
| `axe` | 석장리 주먹도끼 | 양면을 떼어 낸 물방울꼴 뗀석기 | 구석기 · 공주 석장리 |
| `pottery` | 빗살무늬 토기 | 밑이 뾰족한 포탄꼴 토기 · 빗금 무늬 | 신석기 · 암사동 |
| `bell` | 팔주령 | 여덟 가지 끝에 방울이 달린 청동 방울 | 청동기 의례 도구 |
| `bipa` | 비파형 동검 | 비파 모양 검몸 · 가운데 돌기 | 고조선 |
| `chilji` | 칠지도 | 좌우로 가지 셋씩 뻗은 철검 · 금 상감 글자 | 백제 |
| `hwarang` | 화랑의 맹세 | 임신서기석(돌에 새긴 맹세) + 화랑 깃털 | 신라 |
| `balhae` | 해동성국의 인장 | 발해 연꽃무늬 수막새 + 관인 | 발해 |
| `tripitaka` | 팔만대장경 호부 | 대장경 목판 한 장 + 붉은 술 | 고려 · 해인사 |
| `hwatong` | 화통도감 화약통 | 고려 화통(화포)과 화약 단지 | 1377 화통도감 · 최무선 |
| `hwacha` | 행주 화차 신기전 | 화차 발사틀과 신기전 다발 | 1593 행주대첩 |
| `jangtae` | 녹두장군 장태 | 대나무 통(작게) + 녹두꽃 | 1894 황룡촌 |
| `taegukgi` | 대한독립 서명 태극기 | 서명과 '대한독립' 글씨가 적힌 태극기(한국광복군 서명 태극기 모양 참고) | 1945 광복군 |

## 5. 연결 방법(원화가 들어오면)

1. `assets/` 아래 표의 경로에 넣고 `MANIFEST.json`의 `files`에 병합(새 항목만 · 항목 수 = 파일 수). `tools/r38/guard38.py`의 MANIFEST 동일 검사는 그 라운드의 기준 빌드를 바꿔 통과시킨다.
2. **컷신 원화**: `tools/r40/r40_data_p3.js`의 해당 샷에 `art: "assets/cine/r40_gungye_01.webp"` 한 줄 — 읽기에 성공하면 그 그림을 4% 천천히 당기며 쓰고, 실패하면 지금의 코드 그림으로 돌아간다(엔진 `r40CineArt` · DEV `r40cineArt(key, i, path)`로 시험). 그림 위에 얹을 제목 · 효과는 샷의 `over(S, t, u)`에 적는다.
3. **성물 아이콘**: `R40_RELICS[i]`에 `art` 키를 달고 서고 · HUD 칩에서 이모지 대신 그리게 한다(다음 라운드).
4. **주인공 · 보스 · 병종**: `ACTOR_SPEC` · `UNIT_SPECS` · `MIDBOSS_SPECS`에 스테이지 키를 추가하고 `R39_STAGES[n]`에서 고르게 한다(다음 라운드) — 그때 이름표의 `(임시 원화: …)`를 지운다.
5. 기믹 소품(장태 · 개틀링 · 수자기 · 해적선 · 신호 깃발 · 의병 · 피란민)은 `tools/r40/r40_p3_patch.py`의 `drawR40P3`에서 `c40Fig` · 도형 대신 스프라이트를 그리도록 바꾼다.
