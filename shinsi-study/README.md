# 단비의 역사 훈련장 (신시 학습 모드 · 독립 모듈)

본편(`shinsi-R41/`)과 분리된 정적 페이지. 빌드 없음 · 프레임워크 없음 · 서버 전송 없음(localStorage 만).
본편에서 읽기만 하는 것: 단비 초상 `../shinsi-R41/assets/ui/portrait_danbi_idle.webp`, 파비콘.

- 로컬 실행: 저장소 루트에서 `python -m http.server 8061` → `http://127.0.0.1:8061/shinsi-study/` (file:// 로는 JSON fetch 가 막힌다)
- 배포: master 에 들어가면 `…github.io/Um-korean-history-game/shinsi-study/`

## 단원 추가
`data/study/unit_XX.json`(v2.0) 을 넣고 `data/study/manifest.json` 의 `units` 에 이름을 더한다. 끝.
불러올 때 무결성 검사(마커 ↔ target · 단서 Exact Substring · 보기 4개 · UX 상한 1~3 · 단원 간 vid/qid 중복)를 돌려
`ShinsiStudy.data.warnings` 와 콘솔에 남긴다(설정 화면에 건수 표시).

## 파일
| 파일 | 역할 |
| --- | --- |
| `js/store.js` | localStorage 계층. 키는 `unit_meta.storage_keys` 를 따른다 |
| `js/data.js` | 로더 · `[[Vxxx]]` 치환 · 단서 범위 · 검사 |
| `js/engine.js` | 1단 해독 → 2단 퀴즈 → 결과 · 오답 큐 · 어휘 숙달 · 이벤트 버스 |
| `js/rewards.js` | 영웅 해금 · 부활 부적 (규칙 숫자는 `RULES` 한 곳) |
| `js/puzzles.js` | 미니 퍼즐 3종 + 등록 인터페이스 |
| `js/ui.js` | 해시 라우팅 화면(`#home` `#unit/<id>` `#play/...` `#dex` `#puzzle` `#settings`) |

## 학습 규칙
- 해독: 대상 어휘 뜻 3지선다(easy_meaning + distractor 2). 첫 시도 정답 → `decoded`, 틀리면 `undecoded` + 단비 귀띔(danbi_tip).
- 퀴즈: 첫 오답 → danbi_hint + 그 보기 잠금 + 오답 큐 등록, 두 번째 오답 → 정답 공개. 점수는 첫 시도 정답만, 문항당 1회.
- 오답 다시 풀기에서 첫 시도로 맞히면 큐에서 빠지고 점수를 만회한다.

## 연동 훅 (`window.ShinsiStudy`)
```js
ShinsiStudy.on('question:resolved', e => {})   // { unitId, q, ok, first, points, mode }
// 그 밖: question:start · decode:right · decode:wrong · decode:complete · quiz:answer
//        unit:cleared · hero:unlock · talisman:change · puzzle:result · '*'(전부)
ShinsiStudy.talisman.get()          // 보유 부적
ShinsiStudy.talisman.spend(1)       // 본편 부활 때 — 모자라면 false
ShinsiStudy.talisman.grant(n, why)
ShinsiStudy.rewards.RULES           // talismanPerFirstTry 10 · UnitClear 2 · PuzzlePerfect 1(하루 3) · heroUnlockPoints 60
ShinsiStudy.puzzles.register({ id, title, icon, desc, available(pool), mount(el, ctx) })  // ctx.done({ score, max, misses, perfect })
```
본편은 이 모듈을 싣지 않고도 `localStorage['shinsi_danbi_talisman_count']`(정수 문자열)를 직접 읽고 줄일 수 있다.

## 고지
화면 · 설정에 JSON 의 `disclaimer` 를 그대로 보인다. 로그인 · 개인정보 수집 없음.

## 전투 훈련 (js/battle.js)
- 주소: `#battle/<unit_id>` (단원 5문제) · `#battle/review` (오답 노트 5문제)
- 낱말 풀기 = 기 모으기 · 문제 정답 = 공격(첫 시도 20 + 콤보마다 +5, 다시 맞히면 10) · 적 체력 100 · 하트 5(틀린 시도 · 시간 초과마다 -1)
- 하트 0 → 부활 부적 1장으로 하트 3 (한 판에 한 번) · 별: 끝까지 버티기 / 적 쓰러뜨리기 / 한 번도 안 틀리기 · 별 3개 = 부적 +1 (하루 3번)
- 기록 · 점수 · 오답 노트는 SS.engine 그대로(한 문제씩 풀기와 같은 기록)
- 이벤트: `battle:start` · `battle:answer` · `battle:end` { stars, firstOk, count, maxCombo, points, ko, defeated, reward }
- 설정(이 기기): `shinsi_study_sound` (기본 켜짐) · `shinsi_study_battle_timer` (기본 꺼짐, 25초)
- 그림 · 효과음은 `../shinsi-R41/assets/` 를 그대로 씀(새 파일 없음)
