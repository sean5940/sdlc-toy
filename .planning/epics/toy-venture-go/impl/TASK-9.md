<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-9
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 첫 화면 바닥 법적 링크 (/privacy·/operator)

## 판정 요약

- 만드는 것: 정적 랜딩(`index.html`)과 FAQ(`faq.html`) 바닥에 `/privacy`·`/operator` 링크 둘을 더한다. 계산기 첫 화면(`planner_home_page.dart`) 맨 아래에도 「개인정보처리방침」·「운영자 정보」 링크 줄을 둔다. 웹에서 같은 탭으로 이동시키는 작은 조건부 import 모듈 둘도 함께 둔다.
- 지금 판정할 것: brief 5.1(UX-toy-venture-go-01 `default` 명세)에 없는 요소를 화면 바닥에 더한다. 명세는 검색 칸·검색 버튼·도움말·결과 목록·연차 칸·계산 버튼만 적었다. 근거는 task 3절(법적 링크 규칙을 지키려고 더한 요소)이다. Key 는 UX 레지스트리에 올리지 않는다. 승인자는 이 추가 배치를 한 번 본다.
- 남은 위험:
  - 웹 같은 탭 이동(`window.location.assign`)은 VM 위젯 테스트로 닿지 않는다. 이동 자체는 TC-toy-venture-go-101(device_manual)과 S5 서명에서 본다.
  - 실제 `flutter build web` 과 `seo_static.py` 실행은 무인 환경에서 못 돌 수 있다. 못 돌면 PR 확인 표 「미확인(사람 확인)」에 남긴다.
  - V3 의 TC-001·038 은 `acceptance` 태그라 게이트 한 줄(`gate_verify.sh`)이 제외한다. 워커가 따로 돌려야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 링크 글자는 task 1·2절대로 「개인정보처리방침」·「운영자 정보」 둘이다. 경로는 `/privacy`·`/operator` 다. 두 페이지 파일과 본문은 만들지 않는다(S6 몫).
- A2: 정적 HTML 의 링크는 `index.html` 의 `<main id="seo-landing">` 안 `/faq` 링크 문단 뒤에 둔다. `flutter-first-frame` 이 오면 `seo-landing` 이 `hidden` 이 된다. 정적 링크도 같이 숨고 Flutter 화면의 링크 줄이 그 일을 이어받는다. `seo_static.py` 의 `legal_link_missing` 은 `index.html` 의 `<a href>` 끝이 `/privacy`·`/operator` 인지만 본다(`test/seo/seo_test_support.dart` 129~136행에 옮겨 있다).
- A3: `faq.html` 은 검사기가 보지 않는다. 그래도 task 2절·V2 대로 `<main>` 바닥에 같은 링크 둘을 둔다.
- A4: Flutter 링크 줄은 `Column` 맨 끝에 둔다. `if (_selected != null && !noResult) ...[...]` 블록 바깥이라 학교를 고르기 전에도 늘 보인다. 계산 버튼과 계산 실패 안내 아래에 놓인다(task 2절 「건드리면 회귀」 첫째 항목). 줄은 `Wrap` 안 `TextButton` 둘이다. 좁은 폭에서는 아래로 접힌다.
- A5: 웹 이동은 `package:web` 를 직접 import 하지 않고 조건부 import 로 가른다. `planner_home_page.dart` 가 VM 위젯 테스트에서도 컴파일돼야 하기 때문이다. 파일 둘이면 된다. `legal_link_navigation_stub.dart`(VM 용 빈 구현)와 `legal_link_navigation_web.dart`(`web.window.location.assign`)다. 둘 다 `void openLegalPage(String path)` 를 내놓는다. 페이지가 `import 'legal_link_navigation_stub.dart' if (dart.library.js_interop) 'legal_link_navigation_web.dart';` 로 받는다. 래퍼 파일은 따로 두지 않는다. `package:web` 는 `pubspec.yaml` 38행에 이미 있고 `lib/main_holiday_planner.dart` 5행이 쓴다. pubspec 은 건드리지 않는다.
- A6: 공개 생성자 시그니처(ADR-0004 6절)는 바꾸지 않는다. 새 필드나 인자 없이 페이지 안에서 `openLegalPage` 를 부른다.
- A7: 새 화면·뷰를 띄우는 task 가 아니다. 같은 탭 이동은 문서를 떠나는 링크일 뿐이다. 라우트·시트·모달 대안 비교는 해당 없다. 링크 줄은 화면 안 요소다.
- A8: 링크 줄을 찾기 위한 비공개 `ValueKey` 하나는 `planner_home_page.dart` 안에서 써도 된다. `ux_keys.dart` 에는 올리지 않는다. 시각 규격이 명세에 없으니 기본 테마의 `TextButton` 에 `bodySmall` 크기 글자를 쓴다.

## 2. 영향 파일

신규 파일의 경로는 아직 없다(`lib/holiday_planner/ui/`·`test/seo/`·`test/holiday_planner/ui/` 목록에서 부재를 확인했다). 수정 파일은 모두 Read 로 실재를 확인했다. qmd codebase lex 질의는 0건이었다. Grep 과 Read 로 보완했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `web_holiday_planner/index.html` | 수정 | `<main id="seo-landing">` 끝(`/faq` 링크 문단 뒤)에 `<a href="/privacy">개인정보처리방침</a>`·`<a href="/operator">운영자 정보</a>` 문단 | read |
| `web_holiday_planner/faq.html` | 수정 | `<main>` 바닥(`가족 연휴 계산기로 돌아가기` 문단 뒤)에 같은 두 링크 | read |
| `test/seo/seo_legal_links_test.dart` | 신규 | 치환한 두 HTML 에 두 href 가 있고 `legal_link_missing` 이 사라졌는지 단언(V1·V2 의 dart 판) | read |
| `lib/holiday_planner/ui/legal_link_navigation_stub.dart` | 신규 | VM 용 `openLegalPage` 빈 구현 | read |
| `lib/holiday_planner/ui/legal_link_navigation_web.dart` | 신규 | 웹 용 `openLegalPage`: `web.window.location.assign(path)` | read |
| `lib/holiday_planner/ui/planner_home_page.dart` | 수정 | `build()` 의 `Column` 맨 끝에 링크 줄(`Wrap` + `TextButton` 둘)과 조건부 import | read |
| `test/holiday_planner/ui/planner_home_legal_links_test.dart` | 신규 | 첫 화면 링크 글자·위치(계산 버튼보다 아래)·360 폭 넘침 없음 | read |
| `test/holiday_planner/ui/home_page_fakes.dart` | 읽기만 | `FakePlannerApi`·`RecordingAnalytics`·`school`·`today` 재사용. 수정 없음 | read |
| `test/seo/seo_test_support.dart` | 읽기만 | `substitute`·`seoFindingCodes`·`writeSubstituted` 재사용. 수정 없음 | read |
| `test/acceptance/toy_venture_go/layout_test.dart` | 읽기만 | TC-038(360 폭 넘침 없음) 원본. 수정 없음 | read |
| `lib/main_holiday_planner.dart` | 읽기만 | `package:web` 사용 선례. 수정 없음 | read |

**손대지 말 것**
- `pubspec.yaml`·`pubspec.lock`. 의존성 편집 금지.
- `lib/holiday_planner/ui/ux_keys.dart` 와 UX Key 레지스트리. 링크 줄 Key 를 올리지 않는다.
- `PlannerHomePage` 공개 생성자(ADR-0004 6절)와 `holiday_planner_app.dart`.
- `/privacy`·`/operator` 페이지 파일과 운영자 정보 값(S6). 결과 화면·시트·대화 상자(`plan_result_page.dart`·`alert_sheet.dart`·`report_dialog.dart`).
- TASK-8 이 만든 `tool/build_holiday_planner_web.sh`·`seo_test_support.dart`·기존 `test/seo/*`. 이 task 는 그 위에 얹기만 한다.

## 3. Commit 로드맵

결함 종류 다섯 중 새로 쓰는 판정은 없다. 링크는 늘 보이는 정적 요소이고 조건 분기가 없다. 그래도 링크 존재는 테스트로 고정한다. 커밋 메시지 끝에 공동 저자 줄을 붙인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 정적 랜딩·FAQ 바닥 법적 링크 | `web_holiday_planner/index.html` `web_holiday_planner/faq.html` `test/seo/seo_legal_links_test.dart` | `flutter test test/seo/`. 커밋 초안: `feat: 정적 랜딩과 FAQ 바닥에 개인정보처리방침·운영자 정보 링크를 더한다` |
| 2 | 계산기 첫 화면 바닥 링크 줄 | `lib/holiday_planner/ui/legal_link_navigation_stub.dart` `lib/holiday_planner/ui/legal_link_navigation_web.dart` `lib/holiday_planner/ui/planner_home_page.dart` `test/holiday_planner/ui/planner_home_legal_links_test.dart` | `flutter test test/holiday_planner/ui/planner_home_legal_links_test.dart`. 커밋 초안: `feat: 계산기 첫 화면 바닥에 법적 링크 줄을 더한다` |

각 batch 는 파일 4개 이하이고 변경은 200줄 미만이다. batch 2 는 모듈 둘과 사용처와 테스트를 한 커밋에 둔다. 링크 줄 신설과 배치를 나누지 않는다.

마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 를 돌린다(analyze 와 `flutter test --exclude-tags acceptance`). 이어서 V3 의 acceptance 두 건을 따로 돌린다.

### batch 별 구현 메모

batch 1 `index.html`
- `<p><a href="/faq">자주 묻는 질문</a></p>` 바로 뒤 `</main>` 앞에 `<p><a href="/privacy">개인정보처리방침</a> · <a href="/operator">운영자 정보</a></p>` 를 둔다. `<footer>` 로 감싸도 되지만 `<main>` 바깥으로 빼지 않는다(A2).
- 본문 글자 수(검사 기준 200자 이상)는 늘기만 한다.

batch 1 `faq.html`
- `<p><a href="/">가족 연휴 계산기로 돌아가기</a></p>` 뒤에 같은 문단을 둔다. 둘 다 `<main>` 안이다.

batch 1 `seo_legal_links_test.dart` (`seo_test_support.dart` 의 `substitute`·`writeSubstituted`·`seoFindingCodes` 재사용. 기준 주소 `https://example.test`)
- `index.html` 원본에서 `<main id="seo-landing">` 부터 `</main>` 까지 잘라낸다. 그 안에 `href="/privacy"` 와 `href="/operator"` 가 각각 있다.
- `faq.html` 에 같은 두 href 가 있다.
- 임시 폴더에 여섯 정적 파일을 치환 복사한 뒤 `seoFindingCodes` 가 빈 집합이다. TASK-8 테스트는 `legal_link_missing` 을 빼고 비교했다. 여기서는 빼지 않는다.
- 링크 글자 「개인정보처리방침」·「운영자 정보」 가 `index.html` 의 `visibleText` 에 있다.

batch 2 `legal_link_navigation_web.dart`
- `import 'package:web/web.dart' as web;` 를 두고 `void openLegalPage(String path) => web.window.location.assign(path);` 를 쓴다. 같은 탭 이동이다.

batch 2 `legal_link_navigation_stub.dart`
- `void openLegalPage(String path) {}`. VM 에서는 아무 일도 없다.

batch 2 `planner_home_page.dart`
- 파일 위쪽에 조건부 import 한 줄을 더한다. 시그니처와 상태 필드는 바꾸지 않는다.
- `build()` 의 `Column` `children` 마지막(`if (_selected != null && !noResult) ...[...]` 블록 뒤)에 `const SizedBox(height: 24)` 와 링크 줄을 둔다. 줄은 `Wrap(spacing: 8, children: [TextButton(onPressed: () => openLegalPage('/privacy'), child: Text('개인정보처리방침')), TextButton(onPressed: () => openLegalPage('/operator'), child: Text('운영자 정보'))])` 모양이다. 글자는 `bodySmall` 크기로 맞춘다. 줄에 비공개 `ValueKey('home-legal-links')` 를 단다.
- `_ux()` 로 감싸지 않는다. UX Key 가 아니기 때문이다.

batch 2 `planner_home_legal_links_test.dart` (`home_page_fakes.dart` 의 `FakePlannerApi`·`RecordingAnalytics`·`school`·`today` 와 `HolidayPlannerApp` 사용. 저장소는 `planner_home_calculate_test.dart` 가 쓰는 방식을 따른다)
- 학교를 고르기 전 첫 화면: 「개인정보처리방침」·「운영자 정보」 글자가 각각 하나씩 보인다.
- 학교를 저장해 둔 상태(계산 버튼이 보이는 상태): 두 링크의 세로 위치(`getTopLeft().dy`)가 계산 버튼보다 아래다. 두 링크를 한 번씩 탭해도 예외가 없다(VM 에서는 스텁이 아무 일도 하지 않는다).
- 360x800 뷰(`tester.view.physicalSize = Size(360, 800)` 배율 1.0 `addTearDown(tester.view.reset)`)에서 첫 화면과 학교 선택 상태를 그린 뒤 `tester.takeException()` 이 null 이다. 링크는 `ensureVisible` 로 스크롤해 보이게 한 다음 확인한다.
- `pumpHome` 은 1080x4000 으로 고정돼 있다. 360 케이스는 이 파일 안에서 `HolidayPlannerApp` 을 직접 띄운다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `test/seo/seo_legal_links_test.dart`: 여섯 정적 파일을 치환 복사한 폴더에서 `seoFindingCodes` 가 빈 집합(`legal_link_missing` 포함). 실제 검사기는 `SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh` 다음 `python3 ~/.ai-config/scripts/sdlc/seo_static.py build/web --base-url https://example.test` | `SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh` 를 돌린다. 그 `build/web` 에 `~/.ai-config/scripts/sdlc/seo_static.py` 를 돌리면 `legal_link_missing` 이 없고 다른 지적도 0건이다(static 층). |
| V2 | 1 | static | `test/seo/seo_legal_links_test.dart`: 치환한 `index.html`(`<main id="seo-landing">` 안)·`faq.html` 에 `href="/privacy"`·`href="/operator"` 가 각 1건 이상 | `build/web/index.html`·`build/web/faq.html` 에 `href="/privacy"` 와 `href="/operator"` 가 각 1건 이상 있다(static 층). TC-toy-venture-go-101(device_manual)의 `/` 첫 응답에 두 링크가 함께 보인다. |
| V3 | 2 | widget | `test/holiday_planner/ui/planner_home_legal_links_test.dart`: 두 링크 글자가 보이고 계산 버튼보다 아래이며 360x800 에서 `takeException()` 이 null | TC-toy-venture-go-001·038(widget 층)이 그대로 green 이다. 링크 줄이 배치와 360px 넘침을 깨지 않는다는 확인이다. CIC-0005 명령으로 확인한다. |
| V3 | 2 | widget | `flutter test --tags acceptance test/acceptance/toy_venture_go/` 를 링크 줄이 들어간 코드에서 돌려 TC-001 과 `layout_test.dart` 의 TC-038 이 green. CIC-0005 의 명령 원문은 task 가 번호로만 적었다. 워커는 CIC-0005 정의를 따른다. 다르면 그 명령으로 바꾼다 | TC-toy-venture-go-001·038(widget 층)이 그대로 green 이다. 링크 줄이 배치와 360px 넘침을 깨지 않는다는 확인이다. CIC-0005 명령으로 확인한다. |
| V4 | 2 | static | `flutter analyze` 오류·경고 0건. `gate_verify.sh` 가 analyze 를 포함한다 | `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |

PR 확인 표 「미확인(사람 확인)」에 남기는 것
- 실제 `sh tool/build_holiday_planner_web.sh` 와 `seo_static.py` 지적 0건(V1). `web/` 템플릿이 없으면 빌드가 못 돈다(TASK-8 미결 사안).
- 배포 뒤 `/` 첫 응답에 두 링크가 보이는지(V2 의 TC-101)와 계산기 첫 화면 링크가 같은 탭에서 `/privacy`·`/operator` 로 가는지(S5 서명).

## 5. 리스크·트레이드오프

- 리스크: 링크 줄이 TC-001·038 의 위치 가정을 깨거나 360 폭에서 넘친다. 대응: `Wrap` 이라 줄바꿈으로 접히고 `SingleChildScrollView` 안이라 세로로 늘어난다. 새 위젯 테스트가 360 폭을 직접 보고 V3 에서 TC-038 을 다시 돌린다.
- 리스크: `if (dart.library.js_interop)` 조건이 틀려 VM 테스트가 `package:web` 를 끌어온다. 대응: 기본 import 를 스텁으로 둔다. VM 에서는 스텁만 컴파일되므로 `flutter test` 가 곧 확인이다. 웹 쪽은 `flutter analyze` 와 `flutter build web`(V1)이 컴파일한다.
- 리스크: 웹 이동이 실제로 안 돼도 VM 테스트는 green 이다. 대응: 이동은 한 줄(`location.assign`)이다. 배포 뒤 TC-101 과 S5 서명에서 본다. 미확인 표에 올렸다.
- 리스크: 정적 링크가 `flutter-first-frame` 에 숨는 `seo-landing` 안에 있어 사람 눈에는 Flutter 링크 줄만 보인다. 대응: 의도한 동작이다(A2). 검색 엔진과 JS 를 끈 환경은 정적 링크를 본다.
- 트레이드오프: brief 5.1 에 없는 요소를 더한다(판정 요약). 법적 링크 규칙(`legal_link_missing`)을 지키려면 계산기 첫 화면에도 사람이 누를 링크가 있어야 한다. Key 를 올리지 않으니 Key 레지스트리와 UX 명세는 그대로다.
- 공용 심볼 fan-in: 수정하는 export 심볼은 `PlannerHomePage` 하나이고 시그니처는 같다. 호출처는 `lib/holiday_planner/ui/holiday_planner_app.dart` 31행 한 곳이다(Grep 확인. caller 1 이라 5 이하). 같은 Grep 이 `planner_home_page.dart` 13행의 정의도 찾아 질의가 동작함을 확인했다. graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다. qmd lex 도 0건이라 Grep 으로 대신했다.
- 후보 단일성: 링크 줄을 놓을 곳은 `planner_home_page.dart` 의 `build()` 하나뿐이다. 경합 후보가 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(치환 폴더 검사 지적 코드 0건) · static test/seo/seo_legal_links_test.dart / V2 충족 · static 같은 파일(index·faq 본문 href 단언). 실제 빌드 스크립트와 seo_static.py 는 미확인(무인 환경 allowlist 밖), TC-101 은 사람 확인. gate_verify green(tests_run=221) | skip: 공용 심볼 변경 없음(정적 HTML·테스트만) | 안 돌림 — 링크 문단 제거 시 테스트가 빨개짐은 코드 읽기로만 확인(allowlist 밖 반복 실행 회피) | 테스트: test/seo/seo_legal_links_test.dart ← V1·V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (정적 링크 존재 단언, 결함 종류 다섯에 안 들어가나 V1·V2 가 지목해 둔 정적 층 게이트)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · widget test/holiday_planner/ui/planner_home_legal_links_test.dart(링크 글자·계산 버튼보다 아래·360x800 넘침 없음) + acceptance 36건 전부 통과(TC-toy-venture-go-001·038 포함, `flutter test --tags acceptance ... test/acceptance/toy_venture_go`) / V4 충족 · static gate_verify green(analyze 0건, tests_run=225). 웹 같은 탭 이동은 VM 으로 닿지 않아 TC-101·S5 사람 확인 | skip: 공용 심볼 시그니처 변경 없음(PlannerHomePage 공개 생성자 그대로, build 내부 추가만). 호출처 1곳(holiday_planner_app.dart) | 안 돌림 — 링크 줄 제거 시 테스트가 빨개짐은 코드 읽기로만 확인(반복 실행 회피) | 테스트: test/holiday_planner/ui/planner_home_legal_links_test.dart ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4 (링크 늘 보임·계산 버튼 아래 배치·탭 무예외, 360 폭 넘침 둘)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응 (360 폭 둘은 전제가 다른 쌍: 학교 전/후)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

_N/A_
