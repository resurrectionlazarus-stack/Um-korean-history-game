# 단비의 역사 훈련장 — 효과음 만들기 (S01 ~ S05 · 일레븐랩스용)

배경 음악 11곡(SHINSI_STUDY_AUDIO_11)은 연결을 마쳤습니다. 효과음 5개는 오너가 직접 만듭니다.
만드는 곳은 **일레븐랩스(ElevenLabs) Sound Effects**입니다. 전장 효과음 33개(P5-M)도 여기서 만들었습니다.
원본을 주시면 자르기 · 음량 맞추기 · MP3 변환은 Claude가 전장 때와 같은 도구(`build_sfx41.py` 공정)로 합니다.

## 만드는 방법

1. 일레븐랩스 → **Sound Effects**를 엽니다. 상업 이용은 유료 요금제에서만 됩니다.
2. 아래 표의 영어 프롬프트를 그대로 붙여 넣습니다.
3. 설정을 맞춥니다.
   - **Duration**: 표의 길이. 0.5초보다 짧게는 안 되니 0.5초로 만들면, 실제 길이는 Claude가 잘라 맞춥니다.
   - **Prompt influence**: 0.7 정도.
4. 한 번에 여러 개가 나오면 마음에 드는 것만 내려받습니다. 한 번호에 2~4개를 주시면 Claude가 파형을 재서 고릅니다.
5. 파일 이름 앞에 번호를 붙여(예: `S01_a.mp3`, `S01_b.mp3`) zip 하나로 주세요. WAV · MP3 둘 다 됩니다.

## 목록

| 번호 | 쓰이는 곳 | 원하는 소리 | 길이 | 일레븐랩스 프롬프트 |
|---|---|---|---|---|
| S01 `sfx_stamp` | 정답(正 도장) | 나무 도장을 한지에 꾹 누르는 "탁" — 낮고 단단하게 | 0.5초 → 0.4초 | `a single wooden seal stamp pressed firmly onto thick mulberry paper, short low dry thud, close mic, no reverb, no music` |
| S02 `sfx_brush` | 오답 | 붓이 종이를 스치는 "스윽" — 부드럽고 짧게(벌받는 느낌 금지) | 0.5초 | `a single soft calligraphy brush stroke sweeping across rice paper, gentle short swish, close mic, no music` |
| S03 `sfx_tap` | 버튼 · 낱말 칩 · 카드 | 한지를 살짝 두드리는 아주 작은 소리 | 0.5초 → 0.15초 | `a very light single fingertip tap on a sheet of hanji paper, tiny soft paper tick, close mic, no music` |
| S04 `sfx_equip` | 수장고에서 성물 끼우기 | 놋쇠 쇠붙이가 맞물리는 "찰칵" — 묵직하고 짧게 | 0.5초 → 0.3초 | `a heavy brass clasp snapping shut, single short metallic click with weight, close mic, no reverb, no music` |
| S05 `sfx_relic_new` | 새 유물 획득 | 비단 보자기 펼치는 "사락" + 작은 풍경 한 번 | 1초 → 0.8초 | `silk cloth unfolding with a soft rustle, followed by one small clear wind chime ding, gentle, no music` |

## 고를 때 기준

- **바로 시작하는 소리:** 누르는 순간 나야 해서, 앞이 길게 비거나 서서히 커지는 것은 빼 주세요.
- **피하는 것:** 쇳소리처럼 날카로운 것, 게임 같은 "띵동" · 코인 소리, 음악이 섞인 것.
- **S03:** 가장 자주 나는 소리라 가장 작고 가벼운 것으로 골라 주세요.
- **S05:** 결과 알림음 J01과 같이 나오니, 종소리가 너무 길지 않은 것이 좋습니다.

## Claude가 하는 일 (원본을 받은 뒤)

- **다듬기:** 앞 무음을 자르고 표의 길이에 맞춥니다. 그다음 페이드, 음량 약 -16 LUFS, 피크 -1 dB로 맞춘 MP3를 만들어 `shinsi-study/audio/`에 넣습니다.
- **연결:** 정답 · 오답 · 누르기 · 끼우기 · 새 유물 때 소리가 나게 합니다. 소리 버튼이 켜져 있을 때만 납니다.
- **기록:** 출처는 `LICENSE_AND_MANIFEST.txt`에 "ElevenLabs Sound Effects · 오너 생성"으로 적습니다. 일레븐랩스 원본은 저장소에 넣지 않습니다.
