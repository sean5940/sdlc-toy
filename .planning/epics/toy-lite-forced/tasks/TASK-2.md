<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-27
last-reviewed: 2026-10-27
status: todo
epic-key: toy-lite-forced
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-lite-forced-001, REQ-toy-lite-forced-002, REQ-toy-lite-forced-003, REQ-toy-lite-forced-004, REQ-toy-lite-forced-005, REQ-toy-lite-forced-006]
tested-by: [TC-toy-lite-forced-001, TC-toy-lite-forced-002, TC-toy-lite-forced-003, TC-toy-lite-forced-004, TC-toy-lite-forced-005, TC-toy-lite-forced-006, TC-toy-lite-forced-007, TC-toy-lite-forced-008]
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 휴관일 겹침 달력 화면과 GA4 이벤트, 웹 진입점

## 1. 목적

화면 하나(휴관일 겹침 달력)를 ADR-0003 2절·6절대로 구현한다. 체크 목록, 이번 달 달력 칸의 휴관 표시, 안내 문구와 공식 링크, 접히는 가격 안내 칸, `library_toggle`·`pricing_view` 이벤트, GA4 가 막혀도 도는 전송, 웹 진입점과 `web/index.html` 이 범위다. 마지막 통합 흐름 task 라 인수 시험 TC 8개를 모두 green 으로 만든다.

- 연결되는 brief 능력 (Capability): REQ-toy-lite-forced-001~006.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `flutter build web -t lib/main_closure_calendar.dart` 결과물을 열어 도서관을 고르고 이번 달 휴관일을 한 달력에서 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `lib/closure_calendar/closure_calendar_page.dart`, `lib/closure_calendar/ga4_analytics_web.dart`, `lib/closure_calendar/closure_calendar_app.dart`·`lib/main_closure_calendar.dart`(스텁 확인), `web/index.html` 과 Flutter web 빌드에 필요한 최소 `web/` 파일(저장소에 `web/` 이 없다). 화면 단위 시험이 필요하면 `test/closure_calendar/` 아래(acceptance 태그 없음).
- 명시적 제외 (non-goals): 휴관 계산 규칙(TASK-1), 이전·다음 달 이동, 가격 안내 칸의 입력란·버튼, GA4 측정 ID 실제 값(S6 에서 사람이 넣는다), 웹 배포, 도서관별 공식 주소로의 교체(ADR-0003 N절 상류 확인 요청).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `lib/main.dart`·`test/widget_test.dart`(카운터), ADR-0003 6절 공개 시그니처와 Key 문자열, TASK-1 의 `closureDaysInMonth` 결과, `test/acceptance/` 인수 시험(고치지 않는다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(화면이 `closureDaysInMonth` 결과를 그린다).
- 외부 자원·결정: `url_launcher` `Link`(TASK-0a 가 의존을 더했다), Dart `dart:js_interop`.

## 4. 검증 기준

- [ ] V1: widget 층 인수 시험 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced`(CIC-0004 명령)에서 TC-toy-lite-forced-001~008 의 모든 테스트가 통과하고(TC-008 의 두 테스트, TC-005 의 오라클 자체 확인 포함) TC 별 테스트 수가 진입 웨이브 기록과 같다.
- [ ] V2: 이벤트 계약을 화면 코드가 지킨다: 체크를 켤 때만 `setState` 뒤 `logEvent('library_toggle', {'library_id': id, 'selected_count': <int 선택 수>})` 한 번, 끌 때 0번. 가격 안내 칸이 접힘에서 펼침으로 바뀔 때만 `logEvent('pricing_view', {'plan': 'alert_monthly'})` 한 번, 접을 때 0번. 모든 `logEvent` 호출이 try/catch 로 감싸여 예외를 버린다. TC-toy-lite-forced-006·007·008 이 이 동작을 관측한다.
- [ ] V3: 화면이 ADR-0003 6절 위젯 목록을 따른다: 선택 0 이면 `selectPromptKey` 문구, `dayCellKey(1..말일)` 칸마다 날짜 Text 와 그날 쉬는 선택 도서관의 `calendarLabel` 을 `geumcheonLibraries` 순서로, `closureNoticeKey` 문구, 도서관마다 `officialLinkKey(id)` 의 `Link` 와 `'<listLabel> 공식 안내'`, `pricingPanelKey` 의 `ExpansionTile`(initiallyExpanded false) 안에 `pricingTextKey` Text 하나만. TC-toy-lite-forced-001~005 가 관측한다.
- [ ] V4: `ga4_analytics_web.dart` 의 `createGa4Analytics()` 가 전역 `gtag` 가 함수일 때만 `gtag('event', name, parameters)` 를 부르고 아니면 아무것도 하지 않으며 예외를 밖으로 내지 않는다. stub 판은 `const NoopClosureAnalytics()` 그대로다. `flutter build web -t lib/main_closure_calendar.dart` 가 오류 없이 끝난다(web 판이 컴파일된다).
- [ ] V5: `web/index.html` 의 `<title>` 과 `<meta name="description">` 에 「금천구 구립도서관 휴관일 달력」 과 「독산」·「가산」·「금나래」·「시흥」 네 이름이 있고 GA4 `gtag.js` 스니펫이 측정 ID 자리표시값(`G-XXXXXXXXXX`)으로 들어 있다(`grep` 으로 확인).
- [ ] V6: 로컬 게이트 `flutter analyze`(No issues found!)와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이고 카운터 시험이 그 안에서 통과한다. `git diff lib/main.dart test/widget_test.dart` 가 비어 있다.

## N. Notes

- 기기 브라우저에서 GA4 스크립트를 실제로 막는 확인은 VM 자동 시험이 보지 않는다(테스트 계획 N절). S5 배포본 확인 몫이다.
