# 신시 — 맥 없이 앱스토어 올리기(오너용 안내)

필요한 돈: **애플 개발자 프로그램 99달러/년**(카드 결제). 나머지(Codemagic 빌드 · 테스트플라이트)는 무료 범위.
필요한 것: 아이폰 1대(테스트 · 스크린샷), 이 저장소(GitHub), 웹 브라우저.

준비된 것(저장소 안):
- `codemagic.yaml` — 클라우드 맥에서 앱을 만들고 테스트플라이트에 올리는 설정
- `app-ios/` — Capacitor 앱 껍데기(설정 · 아이콘 1024 · 시작 화면 원본). `www/` `ios/` 는 빌드 때 새로 만든다
- `tools/app/build_www.py` — 게임 전체(본편 + 훈련장 + React + 글꼴)를 앱 안에 넣는 묶음(인터넷 없이 실행 · 심사 4.2 대비)
- `privacy.html` — 개인정보 처리방침(주소: https://resurrectionlazarus-stack.github.io/Um-korean-history-game/privacy.html)

앱 정보: 이름 「신시」 · 번들 ID `io.github.resurrectionlazarus.shinsi` · 버전 1.0 · 아이폰 전용(아이패드 스크린샷 불필요)

---

## 1단계 — 애플 개발자 등록(오너 · 1~2일)
1. https://developer.apple.com/programs/ → Enroll → 애플 계정(2단계 인증 켜기)으로 **개인(Individual)** 가입 · 99달러 결제.
2. 승인 메일이 오면 다음 단계.

## 2단계 — App Store Connect 에 앱 만들기(오너)
1. https://developer.apple.com/account/resources/identifiers → **+** → App IDs → App → 설명 `Shinsi` · Bundle ID(Explicit) `io.github.resurrectionlazarus.shinsi` → 등록.
2. https://appstoreconnect.apple.com → 나의 앱 → **+ 신규 앱** → 플랫폼 iOS · 이름 `신시: 시공의 수호자들`(다른 앱이 쓰면 조금 바꾸기) · 기본 언어 한국어 · 번들 ID 위에서 만든 것 · SKU `shinsi001`.

## 3단계 — API 키 만들기(오너 · Codemagic 이 대신 올려 주게)
1. App Store Connect → 사용자 및 액세스 → **통합(Integrations)** → App Store Connect API → 팀 키 **+** → 이름 `codemagic` · 권한 **App Manager**.
2. **Issuer ID**, **Key ID** 를 적어 두고 `.p8` 파일을 내려받는다(한 번만 받을 수 있다 · 남에게 보내지 말 것).

## 4단계 — Codemagic 연결(오너)
1. https://codemagic.io → GitHub 로 가입 → 저장소 `Um-korean-history-game` 추가 → 설정 방식은 **codemagic.yaml**.
2. Team settings → **Integrations → Developer Portal → Connect** → 이름을 정확히 `shinsi-asc` 로 · Issuer ID · Key ID · .p8 넣기.
3. Team settings → **Code signing identities**
   - iOS certificates → **Generate certificate**(Apple Distribution) → 참조 이름 아무거나.
   - iOS provisioning profiles → **Fetch profiles** — 없으면 App Store 용 프로필을 그 화면에서 만든다(번들 ID 위와 같게).

## 5단계 — 빌드(오너 · 버튼 하나)
1. Codemagic → 앱 → **Start new build** → 브랜치 `master` · 워크플로 `신시 iOS → TestFlight`.
2. 20~40분 뒤 끝나면 App Store Connect 로 자동 업로드 → 10~30분 처리 후 **TestFlight** 에 뜬다.
3. 아이폰에 **TestFlight** 앱 설치 → 내 계정으로 로그인 → 신시 설치 → 실제로 해 본다.
   (실패하면 Codemagic 빌드 화면의 빨간 단계 로그를 통째로 복사해 Claude 에게 주면 된다.)

## 6단계 — 심사 제출(오너 · 앱 정보 입력)
App Store Connect → 앱 → 1.0 제출 준비:
- 스크린샷: 아이폰 6.9인치(1320×2868 또는 가로) 3~10장 — 아이폰으로 찍은 것을 사용(가장 큰 크기만 있어도 된다).
- 설명 · 키워드(예: 한국사, 역사, 액션, 벨트스크롤, 학습) · 지원 URL · **개인정보 처리방침 URL**(위 privacy.html 주소).
- 앱 개인정보: **데이터를 수집하지 않음**.
- 연령 등급 설문: 만화 · 판타지 폭력 「드물게/경미」 쪽으로 답하면 보통 12+ 근처.
- 카테고리: 게임 > 액션(부 카테고리 교육).
- 빌드: TestFlight 로 올라온 빌드 선택 → **심사에 제출**. 보통 1~3일.

## 거절되면
사유 문장을 그대로 Claude 에게 보여 주면 고쳐서 다시 빌드한다. 흔한 것:
- 4.2(최소 기능) — 웹 감싸기로 볼 때. 지금 묶음은 게임 전체가 앱 안에 있다 → 답변에 「오프라인으로 도는 완성 게임(11스테이지 · 학습 모드)」이라고 적는다.
- 2.1(멈춤 · 버그) — TestFlight 로 미리 충분히 해 본다.

## 다시 올릴 때(업데이트)
게임을 고쳐 master 에 올린 뒤 5단계만 다시 하면 된다(빌드 번호는 Codemagic 이 자동으로 올린다). 버전을 1.1 로 올리려면 `codemagic.yaml` 의 `MARKETING_VERSION` 을 바꾼다.

## 알아 둘 것
- 아이폰 무음 스위치를 켜 두면 게임 소리가 안 날 수 있다(앱 기본값). 필요하면 다음 빌드에서 「무음에도 소리」로 바꿀 수 있다.
- 웹판(GitHub Pages)은 그대로 둔다. 앱과 웹판의 저장 기록은 서로 따로다.
