<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-0b
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-0b.md
related:
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 인수 테스트 작성 (자동 TC 36개)

## 판정 요약

- 만드는 것: `test/acceptance/toy_venture_go/` 아래 파일 16개. 공통 가짜·헬퍼 2개(`fakes.dart`, `harness.dart`)와 테스트 14개다. 테스트 이름은 `TC-toy-venture-go-NNN` 으로 시작한다. widget 22개와 integration 14개가 TASK-0a 스텁 위에서 `TestFailure` 로 red 가 된다. `lib/`·`pubspec.yaml`·`dart_test.yaml`·기존 테스트는 건드리지 않는다.
- 지금 판정할 것(무인 모드라 가장 관습적인 값으로 정했다. 1번은 TC 원문에 없던 단언을 더하므로 draft 로 사람 확인을 받는다):
  1. TC-033·038 에 선행 단언을 더한다(원문 `context/TASK-0b.md` 3절). 두 TC 의 기준은 "없다/예외 null" 이라 스텁(SizedBox·빈 로그)에서 그대로 green 이 된다. V3 가 green 허용을 막으므로 "그 상태에 실제로 도달했다"는 단언을 앞에 둔다. 원문 기준은 줄이지 않는다.
  2. 모든 단계 헬퍼(`tapKey`·`enterKey`·`textOf`)는 동작 전에 finder 존재를 `expect` 로 먼저 단언한다. 스텁 위젯(SizedBox)에서 `tester.tap` 이 `StateError` 로 새면 TestFailure 가 아닌 예외 실패가 된다(V2). 이를 막는 장치다.
  3. 테스트 계획 본문의 `PlannerServerError(502)` 는 스텁의 실제 생성자에 맞춰 `PlannerServerError(statusCode: 502)` 로 쓴다.
  4. 서버·`MockClient` 시험(integration 14개)은 `integration_test/` 가 아니라 같은 `flutter test` 안의 `test(...)` 다. 게이트 칸의 `integration` 은 테스트 계획의 계층 이름을 따른 것이고 `verification-gates.md` 의 integration_test 정의와는 다르다. task 2절이 `integration_test/` 를 금지하므로 이대로 간다.
  5. TC-033 은 V1 표에서 integration(`test`)이지만 측정(화면)이 TC-025 위젯 흐름이라 `testWidgets` + `tester.runAsync` 로 썼다. 서버 요청만 가짜 시계 밖에서 돈다.
  6. TC-038 (라)에는 원문에 없는 가격 시트 닫기 탭(`toyVentureGo03SheetCloseButton`)을 끼웠다. 가격 시트 모달이 뒤쪽 신고 링크를 가려서, 닫지 않으면 링크를 누를 수 없다.
- 남은 위험: 스텁은 예외 대신 빈 값(null·빈 문자열·501)을 돌려준다. `CalendarDate` 스텁에는 `==`/`hashCode` 가 없어 날짜 비교는 모두 불일치로 red 가 된다. 구현이 들어오면 같은 단언이 green 이 되어야 하므로 단언은 `CalendarDate` 객체끼리 비교한다. 이 환경에서는 Bash 로 `flutter` 를 직접 못 돌려 컴파일과 red 실측은 워커 몫이다. 래퍼 `gate_verify.sh` 와 V2 명령으로 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 36개 TC 의 본문(전제·동작·관측)은 `context/TASK-0b.md` 2~3절이 정본이다. 구현 본문(`lib/**`)은 오라클로 삼지 않는다. 시그니처(`context/TASK-0a.md` 2절)와 Key 상수 이름(`ux_keys.dart`)만 쓴다.
- A2: 모든 파일 머리는 `@Tags(['acceptance'])` 와 `library;` 다. 가짜·헬퍼 파일에도 같은 머리를 둔다. 태그 어노테이션과 `test`/`testWidgets` 는 `package:flutter_test/flutter_test.dart` 하나로 가져온다. `pubspec.yaml` 에 `test` 패키지가 없어 `package:test` 를 import 하면 analyze 경고(V5)가 난다. `flutter_test` 가 `Tags` 를 내보내지 않으면 `flutter analyze` 가 알려 주므로 batch 1 에서 확인한다.
- A3: 쓸 패키지는 이미 `pubspec.yaml` 에 있다. `http`(MockClient 는 `package:http/testing.dart`)와 `shelf`(`Request`·`Response`)와 `flutter_test` 다. 새 의존은 더하지 않는다.
- A4: 테스트 이름은 `'TC-toy-venture-go-NNN '` 뒤에 테스트 계획 제목을 그대로 붙인다. TC 하나가 화면·순수 함수·서버 단언을 함께 가지면 한 테스트 안에 둔다(task N절). TC-ID 로 시작하는 테스트가 TC 마다 정확히 하나라 `grep` 목록과 `authors` 가 일대일이다.
- A5: 시험 날짜는 `today: CalendarDate(2027, 5, 1)` 이다. 화면 크기는 TC-010·038 밖에서 `Size(1080, 4000)`·배율 1.0 이며 `addTearDown(tester.view.reset)` 한다. `harness.dart` 의 `useTallView(tester)` 가 맡는다.
- A6: device_manual TC(031·032·101·102·103)는 코드로 쓰지 않는다. 새 화면·뷰를 띄우는 task 가 아니라서 컨테이너 대안 검토는 해당 없음.
- A7: 쓰기 범위는 `test/acceptance/toy_venture_go/**` 와 이 문서뿐이다.

## 2. 영향 파일

모두 신규다. `test/acceptance/` 는 아직 없다(`test/` 에 `widget_test.dart` 만 있음, Glob 확인). 아래 `lib/` 파일은 시그니처 확인용으로 Read 했고 수정하지 않는다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/toy_venture_go/fakes.dart` | 신규 | 공용 가짜 `FakePlannerApi`·`RecordingAnalytics`·`FakeNeis`·`FakeHolidays` 와 고정 자료(`school`·`schools3`·`cal006`·`today`) | read |
| `test/acceptance/toy_venture_go/harness.dart` | 신규 | 단계 헬퍼(`tapKey`·`enterKey`·`textOf`·`settle`)와 `pumpApp`·`openResult`·`tapClosureButton`. 서버 `makeHandler`·`post`·`get`. TC-025 흐름 `driveSixEventFlow`(TC-033 이 재사용) | read |
| `test/acceptance/toy_venture_go/school_search_test.dart` | 신규 | TC-001~004 | read |
| `test/acceptance/toy_venture_go/leave_input_test.dart` | 신규 | TC-005 | read |
| `test/acceptance/toy_venture_go/plan_result_test.dart` | 신규 | TC-006~012 | read |
| `test/acceptance/toy_venture_go/closure_override_test.dart` | 신규 | TC-013·014 | read |
| `test/acceptance/toy_venture_go/report_test.dart` | 신규 | TC-015·016 | read |
| `test/acceptance/toy_venture_go/school_index_page_test.dart` | 신규 | TC-017·018(서버 HTML)과 TC-019(위젯) | read |
| `test/acceptance/toy_venture_go/alert_sheet_test.dart` | 신규 | TC-020~023 | read |
| `test/acceptance/toy_venture_go/request_state_test.dart` | 신규 | TC-027~029 | read |
| `test/acceptance/toy_venture_go/analytics_events_test.dart` | 신규 | TC-024·025(V6) | read |
| `test/acceptance/toy_venture_go/preregistration_server_test.dart` | 신규 | TC-030·034 | read |
| `test/acceptance/toy_venture_go/neis_source_test.dart` | 신규 | TC-035·036 | read |
| `test/acceptance/toy_venture_go/api_boundary_test.dart` | 신규 | TC-026·037 | read |
| `test/acceptance/toy_venture_go/privacy_log_test.dart` | 신규 | TC-033 | read |
| `test/acceptance/toy_venture_go/layout_test.dart` | 신규 | TC-038 | read |
| `.planning/epics/toy-venture-go/impl/TASK-0b.md` | 신규 | 이 문서 | read |
| `lib/holiday_planner/**`, `lib/main_holiday_planner.dart` | 확인만(변경 없음) | 공개 시그니처와 스텁 동작 확인. 위젯은 `SizedBox` 이고 순수 함수는 null·빈 값이다. 핸들러는 501 이고 `HttpPlannerApi`·`HttpNeisSource` 는 요청 없이 빈 값이다 | read |
| `dart_test.yaml` | 확인만(변경 없음) | `acceptance` 태그 선언 확인 | read |
| `test/widget_test.dart` | 확인만(변경 없음) | 태그 없는 기존 시험. V4 실행 목록에 남아야 한다 | read |

**손대지 말 것**: `lib/**`, `pubspec.yaml`, `dart_test.yaml`, `test/widget_test.dart`, 다른 에픽의 `test/acceptance/` 하위, `integration_test/`(만들지 않음).

## 3. Commit 로드맵

batch 하나가 독립 커밋 하나다. 한 batch 의 diff 가 200줄을 넘으면 같은 batch 안에서 파일 단위로 나눠 커밋한다. 우려 지점은 batch 3·6이다. batch 2~13 은 화면 동작 판정·경계값·null 빈값 같은 판정을 시험하므로 검증 칸에 그 테스트 파일을 적었고 포함 파일에도 넣었다. 검증 명령은 모든 batch 가 같다.

- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go`
- red-first: `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공통 가짜와 헬퍼 | `fakes.dart`, `harness.dart` | 게이트(analyze 오류·경고 0과 `--exclude-tags acceptance` green). 테스트가 없어 red-first 대상 아님 |
| 2 | 학교 검색·연차 입력 TC-001~005 | `school_search_test.dart`, `leave_input_test.dart` | 위 두 명령. 5개 TC 가 TestFailure |
| 3 | 결과 계산 TC-006~012 | `plan_result_test.dart` | 7개 TC red |
| 4 | 휴업일 보정·오류 신고 TC-013~016 | `closure_override_test.dart`, `report_test.dart` | 4개 TC red |
| 5 | 색인 페이지 TC-017~019 | `school_index_page_test.dart` | 3개 TC red |
| 6 | 알림 시트 TC-020~023 | `alert_sheet_test.dart` | 4개 TC red |
| 7 | 요청 상태 TC-027~029 | `request_state_test.dart` | 3개 TC red |
| 8 | 분석 이벤트 TC-024·025 | `analytics_events_test.dart` | 2개 TC red |
| 9 | 사전 등록 서버 TC-030·034 | `preregistration_server_test.dart` | 2개 TC red |
| 10 | NEIS 소스 TC-035·036 | `neis_source_test.dart` | 2개 TC red |
| 11 | API 경계 TC-026·037 | `api_boundary_test.dart` | 2개 TC red |
| 12 | 개인정보 로그 TC-033 | `privacy_log_test.dart` | 1개 TC red(선행 단언으로) |
| 13 | 레이아웃 TC-038 | `layout_test.dart` | 1개 TC red(선행 단언으로) |

batch 8 과 12 는 batch 1 의 `driveSixEventFlow` 를 쓰므로 헬퍼를 batch 1 에서 먼저 완성한다.

### 3.1 red-first 설계 규칙 (모든 batch 공통)

스텁 위에서 `UnimplementedError` 를 던지는 곳은 없다. 위젯은 `SizedBox` 이고 순수 함수는 null·빈 값이다. `createApiHandler` 는 501 을 돌려주고 HTTP 클라이언트·소스는 요청 없이 빈 값을 돌려준다. 저장소는 빈 동작이다. 그래서 예외를 감싸기보다 "꺼내 쓰기 전에 단언"이 핵심이다.

- R1 (finder): `tapKey`·`enterKey`·`textOf`·`buttonOf` 는 `expect(find.byKey(k), findsOneWidget, reason: ...)` 를 먼저 한 뒤에 `tester.tap`·`widget<T>` 를 부른다. 없는 위젯에 바로 부르면 `StateError` 가 나서 TestFailure 가 아니게 된다. 줄 안 버튼(`tapClosureButton`)도 날짜 Text 와 Key 후손을 `expect` 로 먼저 확인한다.
- R2 (nullable): `planBreak` 결과는 `expectPlan` 헬퍼로만 쓴다. `expect(p, isNotNull, reason: ...)` 를 한 뒤에 `p!` 를 꺼낸다. `tester.widget<Text>(...).data` 는 `textOf` 가 존재를 단언한 뒤 읽는다.
- R3 (pump 예외): `settle(tester)` 는 `pumpAndSettle` 뒤 `tester.takeException()` 을 받는다. null 이 아니면 `fail('프레임워크 예외: $e')` 한다. 구현이 부분 완성인 상태에서도 예외 실패가 아니라 TestFailure 가 되게 한다. TC-038 은 이 헬퍼 대신 `takeException()` 을 직접 단언한다.
- R4 (JSON·HTTP): 스텁 핸들러 본문은 빈 문자열이라 `jsonDecode` 가 `FormatException` 을 낸다. `decodeBody(String)` 은 실패하면 null 을 돌려주고 시험은 `expect(json, isA<Map>())` 를 먼저 단언한다. `HttpPlannerApi` 스텁은 예외 없이 빈 값을 돌려주므로 TC-037 은 `captureError(() => ...)` 가 받은 값(null)을 `expect(err, isA<PlannerOffline>())` 로 비교해 TestFailure 가 되게 한다.
- R5 (부정 단언 TC): "없다/0회" 만으로 끝나는 단언은 스텁에서 green 이다. TC-004·023 은 같은 TC 안에 긍정 단언이 있어 그대로 둔다. 긍정 단언이 없는 TC-033·038 에만 선행 단언을 더한다.
  - TC-033: `recorder.events.length == 6`(TC-025 흐름)과 `logger.lines.length == 6`(서버 요청 여섯)을 먼저 단언한다. 외부 실패 요청의 502 `{"error": "upstream"}` 단언은 원문에 있다.
  - TC-038: 상태마다 도달 단언을 앞에 둔다. (가) `toyVentureGo01SchoolResultList` 가 있다. (나) `toyVentureGo02BreakRange` 가 있다. (다) `toyVentureGo03PriceText` 가 있다. (라) `toyVentureGo04ReasonOther` 가 있다. 그다음 `takeException()` 이 null 이다.
- R6 (가짜): `FakePlannerApi` 는 호출을 종류별 목록(`searchCalls`·`lookupCalls`·`calendarCalls`·`preregisterCalls`)에 쌓는다. 응답 값과 지연(`Duration`)과 던질 예외는 시험이 바꾼다. 지연은 `Future.delayed` 라 `testWidgets` 의 가짜 시계가 `pump(Duration)` 으로 진행한다. `RecordingAnalytics.events` 는 `(name, parameters)` 목록이다. `FakeNeis`·`FakeHolidays` 는 호출 수와 `UpstreamFailure` 스위치를 가진다. 저장소는 `InMemoryPlannerStore` 를 쓴다(스텁은 저장하지 않아 TC-004·013·019 가 red).
- R7 (TC-021): `SystemChannels.navigation` 의 모의 핸들러를 달고 `addTearDown` 으로 해제한다.
- R8 (진행 표시): `pumpAndSettle` 은 진행 표시기가 도는 요청 중에는 쓰지 않는다(TC-027 은 `pump(Duration)`).
- R9 (문체): 코드 주석과 테스트 이름은 자연스러운 한국어로 쓴다. 번역투와 한자를 쓰지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2~8·13 | widget | 아래 4.1 표의 widget 22개(TC-001~016·019~025·027~029·038)를 `testWidgets` 로 쓴다. 이름은 `TC-toy-venture-go-NNN ...` | V1: 자동 TC 36개마다 그 TC-ID 로 시작하는 테스트가 하나 이상 있다. 계층은 테스트 계획과 같다.<br>- widget(`testWidgets`): TC-toy-venture-go-001~016, 019~025, 027~029, 038<br>- integration(`test`, shelf 처리기·`MockClient`): TC-toy-venture-go-017·018·026·030·033~037<br>- `grep -rhoE "TC-toy-venture-go-[0-9]{3}" test/acceptance/toy_venture_go \| sort -u` 의 결과가 frontmatter `authors` 목록과 같다. |
| V1 | 5·9~12 | integration | 서버·`MockClient` TC 14개를 `test(...)` 로 쓴다. 계층 이름은 테스트 계획을 따른다(판정 요약 4번). TC-017·018·026·030·033~037 | (V1 문구는 위 행과 같다) |
| V1 | 2~13 | static | 마지막 batch 뒤 `grep -rhoE "TC-toy-venture-go-[0-9]{3}" test/acceptance/toy_venture_go \| sort -u` 가 `authors` 의 36개 ID 와 같은지 비교한다. 4.1 표로 TC 와 파일과 계층을 대조한다 | (V1 문구는 위 행과 같다) |
| V2 | 2~8·13 | widget | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go` 를 스텁 위에서 돌려 widget 22개가 컴파일 오류 없이 TestFailure 로 실패한다. 보고 JSON 의 실패 메시지에 `Bad state`·`NoSuchMethodError`·`FormatException`·`type 'Null'` 이 0건이어야 한다 | V2: red-first. 다음 명령을 TASK-0a 스텁 위에서 돌린다: `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`(CIC-0005 명령). 결과는 다음과 같아야 한다.<br>- 컴파일 오류가 0건이다.<br>- 36개 TC 가 모두 assertion(`TestFailure`) 으로 실패한다.<br>- 승인된 테스트 계획에는 `baseline: green` 을 단 TC 가 없다. 그래서 green 예외는 없다. |
| V2 | 5·9~12 | integration | 같은 명령에서 integration 14개가 스텁(501·빈 값) 상대로 단언 불일치로 실패한다. `jsonDecode` 예외가 새지 않게 R4 를 지킨다 | (V2 문구는 위 행과 같다) |
| V3 | 2~8·13 | widget | red-first 보고 JSON 에서 `TC-toy-venture-go-` 로 시작하는 widget 테스트 22개가 모두 실패(성공·skip 0)인지 센다. 성공하는 TC 가 보이면 green 허용으로 풀지 않고 task 를 blocked 로 둔다 | V3: 스텁 위에서 green 으로 지나는 TC 를 이 task 에서 green 허용으로 풀지 않는다. 그런 TC 가 보이면 테스트 계획을 고칠 상류 결함으로 보고 이 task 를 blocked 로 둔다. |
| V3 | 5·9~12 | integration | 같은 보고 JSON 확인을 integration 14개에 적용한다. 부정 단언 TC-033 은 R5 선행 단언으로 red 를 만든다 | (V3 문구는 위 행과 같다) |
| V4 | 1~13 | unit | `gate_verify.sh` 가 도는 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이다. 보고 JSON 의 실행 목록에 `test/acceptance/` 경로가 0건이고 `test/widget_test.dart` 가 든다. 태그 빠진 파일이 없다는 확인이다 | V4: 필수 게이트에서 빠지는지 확인한다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002·로컬 게이트)이 green 이고, 이 디렉토리의 시험이 실행되지 않는다. 태그를 빠뜨린 파일이 없다는 확인이다. <!-- style-exempt: task V4 원문 인용 --> |
| V5 | 1~13 | static | `flutter analyze`(게이트 래퍼가 돌림)가 오류·경고 0건이다. import 는 `flutter_test`·`http/testing.dart`·`shelf`·`sdlc_toy` 패키지 경로만 쓴다(`depend_on_referenced_packages` 방지) | V5: `flutter analyze` 가 오류·경고 0건이다(CIC-0001). |
| V6 | 8 | widget | `analytics_events_test.dart` 의 TC-024(`plan_calculated` 한 번과 매개변수 정확히 4개 값과 보정 뒤에도 한 번)와 TC-025(다섯 이벤트 순서와 빈 매개변수) | V6: 이벤트 TC 가 들어 있다. TC-toy-venture-go-024(EVT-toy-venture-go-02)와 TC-toy-venture-go-025(EVT-toy-venture-go-01·03·04·05·06)가 `analytics_events_test.dart` 에 있다. 웹 venture 의 지표 이벤트를 인수 테스트가 덮는다는 확인이다. |

### 4.1 TC → 파일 → 계층 → batch 매핑

테스트 이름은 `TC-toy-venture-go-NNN ` 뒤에 `context/TASK-0b.md` 2~3절의 제목을 그대로 붙인다. 전제·동작·관측은 같은 절이 정본이다. 비고 열은 이 문서가 더한 스텁 대응이다.

| TC | 파일 | 계층 | batch | 비고(red-first 대응) |
|---|---|---|---|---|
| 001 | school_search_test | widget | 2 | R1: 검색 칸이 없으면 `enterKey` 단언 실패 |
| 002 | school_search_test | widget | 2 | `isSearchableQuery('예')` false 는 스텁에서 맞다. `' 예시 '` true 와 화면·서버 400 단언이 red |
| 003 | school_search_test | widget | 2 | R1 |
| 004 | school_search_test | widget | 2 | `InMemoryPlannerStore` 스텁이 저장하지 않아 `loadSchool` null 로 red |
| 005 | leave_input_test | widget | 2 | `parseLeaveDays('0')` 단언에서 red |
| 006 | plan_result_test | widget | 3 | R2 `expectPlan` |
| 007 | plan_result_test | widget | 3 | R2 |
| 008 | plan_result_test | widget | 3 | R2 |
| 009 | plan_result_test | widget | 3 | R2 |
| 010 | plan_result_test | widget | 3 | `Size(390, 844)` 고정. `getRect` 는 존재 단언 뒤에 호출 |
| 011 | plan_result_test | widget | 3 | R2 |
| 012 | plan_result_test | widget | 3 | `planBreak` null 단언은 스텁에서 맞다. 화면 `NoScheduleMessage` 가 없어 red |
| 013 | closure_override_test | widget | 4 | `tapClosureButton`(R1). 다시 들어오기는 같은 `store` |
| 014 | closure_override_test | widget | 4 | `apply` 스텁이 빈 집합이라 `{05-03}` 단언 red |
| 015 | report_test | widget | 4 | R1 |
| 016 | report_test | widget | 4 | 보내기 `onPressed == null` 은 `buttonOf` 존재 단언이 먼저 |
| 017 | school_index_page_test | integration | 5 | 핸들러 501과 빈 HTML. R4 |
| 018 | school_index_page_test | integration | 5 | `breakHints` 스텁 `[]` 이라 길이 1 단언 red |
| 019 | school_index_page_test | widget | 5 | `href` 는 정규식으로 읽는다. `lookupCalls` 단언 red |
| 020 | alert_sheet_test | widget | 6 | R1 |
| 021 | alert_sheet_test | widget | 6 | R7 |
| 022 | alert_sheet_test | widget | 6 | R1 |
| 023 | alert_sheet_test | widget | 6 | `validateSignup` 스텁 null 이라 `consentMissing` 단언 red |
| 024 | analytics_events_test | widget | 8 | recorder 가 비어 "하나" 단언 red |
| 025 | analytics_events_test | widget | 8 | R1 |
| 026 | api_boundary_test | integration | 11 | 스텁이 요청을 안 보내 `mock` 4건 단언 red |
| 027 | request_state_test | widget | 7 | R8 `pump(Duration)` |
| 028 | request_state_test | widget | 7 | `PlannerServerError(statusCode: 502)` |
| 029 | request_state_test | widget | 7 | `PlannerOffline()` |
| 030 | preregistration_server_test | integration | 9 | `deleteAll()` 스텁 0 이라 3 단언 red |
| 033 | privacy_log_test | integration(`testWidgets`+`runAsync` 로 구현: 측정(화면)이 TC-025 위젯 흐름이라 판정 요약 5번) | 12 | R5 선행 단언 |
| 034 | preregistration_server_test | integration | 9 | 핸들러 501 이라 201 단언 red |
| 035 | neis_source_test | integration | 10 | 스텁 `[]` 이라 셋 단언 red |
| 036 | neis_source_test | integration | 10 | 스텁 `closures` 빈 집합 |
| 037 | api_boundary_test | integration | 11 | R4 `captureError` |
| 038 | layout_test | widget | 13 | R5 선행 단언 |

batch 합계: 2(001~005) 5개, 3(006~012) 7개, 4(013~016) 4개, 5(017~019) 3개, 6(020~023) 4개, 7(027~029) 3개, 8(024·025) 2개, 9(030·034) 2개, 10(035·036) 2개, 11(026·037) 2개, 12(033) 1개, 13(038) 1개. 합 36.

verification_commands: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 와 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`.

## 5. 리스크·트레이드오프

- 리스크: 스텁 위에서 green 으로 지나가는 TC. 단언이 "없다/0회/예외 null" 뿐인 TC-033·038. 대응: 3.1 R5 선행 단언. batch 12·13 에서 red-first 명령을 돌려 TestFailure 인지 확인한다. green 이면 V3 에 따라 blocked 로 둔다.
- 리스크: 스텁 `SizedBox` 에서 `tester.tap`·`widget<T>` 가 `StateError` 로 새어 TestFailure 가 아니게 됨(V2 위반). 대응: R1·R2 헬퍼가 모든 접근 앞에 `expect` 를 둔다. 보고 JSON 에서 `Bad state` 0건을 확인한다.
- 리스크: `CalendarDate` 스텁에 `==` 가 없어 날짜 비교가 스텁에서 불일치가 된다. 구현 뒤에는 같은 코드가 일치해야 한다. 대응: 단언은 `CalendarDate` 객체로 비교하고 `toIso()` 문자열로 우회하지 않는다. ADR 시그니처가 `==` 를 정한다.
- 리스크: 한 TC 에 화면·순수 함수·서버 단언이 섞여(TC-002) 앞선 task 검증에서 뒤 task 를 기다리는 red 로 남을 수 있다(task N절). 대응: 정상으로 본다. 통과 기준은 TC 전체다.
- 리스크: `flutter_test` 가 `Tags` 를 내보내지 않을 가능성과 모의 메신저 API(`setMockMethodCallHandler`)의 버전 차이. 대응: batch 1·6 에서 analyze 로 확인하고 다르면 해당 파일의 import 만 고친다.
- 리스크: 이 환경은 `flutter` 직접 실행이 막혀 있어 컴파일과 실측은 워커가 한다. 대응: batch 마다 래퍼와 red-first 명령 결과를 6절에 옮긴다.
- 리스크: 게이트 이름 `integration` 이 `verification-gates.md` 정의(integration_test)와 다르다. 대응: 판정 요약 4번에 적었다. 서버 TC 는 HTTP 서버를 띄우지 않고 `flutter test` 안에서 돈다.
- 공용 심볼 fan-in: 이 task 는 신규 테스트 파일만 만든다. export 된 hook·util·공용 type 을 수정하지 않는다. graphify skip 사유: 신규 파일뿐이며 이 worktree 에서 graphify MCP 가 막혀 있다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 충족 · static 게이트 래퍼 green(`--exclude-tags acceptance` tests_run=1, 신규 파일은 태그 달림)<br>V5 충족 · static `flutter analyze` 오류·경고 0건(`Tags` 는 `flutter_test` import 로 통과)<br>V1~V3, V6 은 테스트가 없는 batch 라 해당 없음 | skip: 신규 테스트 보조 파일뿐, export 심볼 변경 없음 | 해당 없음: 테스트가 없는 보조 파일이라 red 대상 아님 | 테스트: 미작성 — 판정을 새로 쓰지 않는 가짜·헬퍼 파일(다음 batch 의 TC 가 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget `school_search_test.dart`(TC-001~004)·`leave_input_test.dart`(TC-005) 5개 작성<br>V2 충족 · widget red-first 5개 모두 TestFailure(첫 `expect` 에서 실패, 컴파일 오류 0)<br>V3 충족 · 5개 모두 실패, 성공·skip 0(보고 JSON 의 success 둘은 파일 로딩 항목)<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측: 5개 중 5개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: school_search_test.dart·leave_input_test.dart ← V1·V2·V3 — 케이스 5개 / 경계값 1(TC-005)·단위 변환 0·판정 순서 0·null 빈값 1(TC-003)·화면 동작 3(TC-001·002·004)<br>테스트 이름: 제목 5개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(TC 한 개에 화면·순수 함수·서버 단언이 함께 있는 것은 테스트 계획 N절 지시)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · widget `plan_result_test.dart`(TC-006~012) 7개 작성<br>V2 충족 · widget red-first 7개 모두 TestFailure(`openResult` 안 연차 칸 존재 단언에서 실패, 컴파일 오류 0)<br>V3 충족 · 7개 모두 실패, 성공·skip 0(보고 JSON 의 success 하나는 파일 로딩 항목)<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측: 7개 중 7개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: plan_result_test.dart ← V1·V2·V3 — 케이스 7개 / 경계값 3(TC-007·008·011)·단위 변환 0·판정 순서 1(TC-009)·null 빈값 2(TC-008 연차 0일 빈 문자열·TC-012)·화면 동작 1(TC-010)<br>테스트 이름: 제목 7개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응(TC 한 개에 화면과 순수 함수 단언이 함께 있는 것은 테스트 계획 지시)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · widget `closure_override_test.dart`(TC-013·014)·`report_test.dart`(TC-015·016) 4개 작성<br>V2 충족 · widget red-first 4개 모두 TestFailure(연차 칸 존재 단언에서 실패, 컴파일 오류 0)<br>V3 충족 · 4개 모두 실패, 성공·skip 0(보고 JSON 의 success 는 파일 로딩 항목뿐)<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(batch 1~4 전체 실행): TC 16개 중 16개 TestFailure(error 16건 전부 TestFailure), `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: closure_override_test.dart·report_test.dart ← V1·V2·V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4(TC-013~016)<br>테스트 이름: 제목 4개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · integration `school_index_page_test.dart`(TC-017·018 `test`)·widget(TC-019 `testWidgets`) 3개 작성<br>V2 충족 · red-first 3개 모두 TestFailure(017 상태 코드 200 대 501, 018 힌트 목록 비어 있음, 019 링크 없음 단언), 컴파일 오류 0<br>V3 충족 · 3개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측: 3개 중 3개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: school_index_page_test.dart ← V1·V2·V3 — 케이스 3개 / 경계값 1(TC-018 3일 이상 구간)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(TC-017·019)<br>테스트 이름: 제목 3개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(TC 한 개에 서버 응답과 순수 함수 단언이 함께 있는 것은 테스트 계획 지시)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · widget `alert_sheet_test.dart`(TC-020~023) 4개 작성<br>V2 충족 · red-first 4개 모두 TestFailure(`openResult` 안 연차 칸 존재 단언에서 실패, 컴파일 오류 0)<br>V3 충족 · 4개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측: 4개 중 4개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: alert_sheet_test.dart ← V1·V2·V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1(TC-023 동의 검사가 이메일 검사보다 먼저)·null 빈값 0·화면 동작 3(TC-020~022)<br>테스트 이름: 제목 4개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(TC-023 은 화면 단언과 `validateSignup` 단언을 한 TC 에 둔다. 테스트 계획 지시)<br>모킹: 없음. 경로 보고만 `SystemChannels.navigation` 모의 핸들러로 받는다(TC-021)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · widget `request_state_test.dart`(TC-027~029) 3개 작성<br>V2 충족 · red-first 3개 모두 TestFailure(검색 칸·연차 칸 존재 단언에서 실패, 컴파일 오류 0)<br>V3 충족 · 3개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측: 3개 중 3개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: request_state_test.dart ← V1·V2·V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3(TC-027~029)<br>테스트 이름: 제목 3개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(TC-027·029 는 요청 종류 둘 이상을 한 TC 에 둔다. 테스트 계획 지시)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · widget `analytics_events_test.dart`(TC-024·025) 2개 작성<br>V6 충족 · widget TC-024(plan_calculated 한 번과 매개변수 4개 값, 보정 뒤에도 한 번)와 TC-025(다섯 이벤트 순서와 빈 매개변수)가 `analytics_events_test.dart` 에 있다<br>V2 충족 · red-first 2개 모두 TestFailure(연차 칸·검색 칸 존재 단언에서 실패, 컴파일 오류 0)<br>V3 충족 · 2개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측: 2개 중 2개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: analytics_events_test.dart ← V1·V6 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(TC-025 이벤트 순서)·null 빈값 1(TC-025 빈 매개변수)·화면 동작 0 (분석 이벤트 단언은 test-conventions 「쓰지 않는 것」 대상이지만 task V6 이 이 파일에 두 TC 를 요구해 쓴다)<br>테스트 이름: 제목 2개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V6 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · integration `preregistration_server_test.dart`(TC-030·034 `test`) 2개 작성<br>V2 충족 · red-first 2개 모두 TestFailure(030 삭제 개수 3 대 0, 034 상태 코드 201 대 501), 스텁 핸들러 본문 읽기 hang 없음, 컴파일 오류 0<br>V3 충족 · 2개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(batch 1~9 전체 실행): TC 30개 중 30개 실패(widget 26개 보고 JSON 의 error 이벤트 전부 `The following TestFailure`, `test` 4개 isFailure true), `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: preregistration_server_test.dart ← V1·V2·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(TC-034 거절 사유 순서: 동의 없음·이메일 꼴·본문 형식)·null 빈값 0·화면 동작 1(TC-030 삭제 절차, 서버 응답으로 관측)<br>테스트 이름: 제목 2개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(TC-034 는 요청 넷을 한 TC 에 둔다. 테스트 계획 지시)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 충족 · integration `neis_source_test.dart`(TC-035·036 `test` + `MockClient`) 2개 작성<br>V2 충족 · red-first 2개 모두 TestFailure(035 길이 3 대 0, 036 휴업일 집합 불일치), 컴파일 오류 0<br>V3 충족 · 2개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(neis_source_test.dart 단독): 2개 중 2개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: neis_source_test.dart ← V1·V2·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(TC-035 유치원 제외·TC-036 해당없음 행 제외와 마지막 날)·화면 동작 0<br>테스트 이름: 제목 2개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(TC-036 은 소스 읽기와 처리기 응답을 한 TC 에 둔다. 테스트 계획 지시)<br>모킹: 없음. 외부 응답만 `MockClient` 로 대신한다<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 충족 · integration `api_boundary_test.dart`(TC-026·037 `test` + `MockClient`) 2개 작성<br>V2 충족 · red-first 2개 모두 TestFailure(026 요청 수 4 대 0, 037 전송 실패에서 PlannerOffline 대 null), 컴파일 오류 0<br>V3 충족 · 2개 모두 실패, 성공·skip 0<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(api_boundary_test.dart 단독): 2개 중 2개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음 | 테스트: api_boundary_test.dart ← V1·V2·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (요청 경계와 예외 구분은 다섯 종류 밖이지만 task 의 V 가 두 TC 를 요구해 쓴다)<br>테스트 이름: 제목 2개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응(TC-026 은 클라이언트 요청과 서버 응답 본문을, TC-037 은 클라이언트 예외 셋과 서버 502 를 한 TC 에 둔다. 테스트 계획 지시)<br>모킹: 없음. 외부 응답과 브라우저 쪽 전송만 `MockClient` 로 대신한다<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 충족 · `privacy_log_test.dart`(TC-033) 1개 작성. 계층 판단: 화면 이벤트 매개변수 측정이 `driveSixEventFlow`(위젯 흐름)를 요구하고 서버 쪽 단언만으로는 TC 원문의 이벤트 측정을 못 덮어, `test` 대신 `testWidgets` 로 썼다(서버 요청은 `tester.runAsync` 안에서 보낸다)<br>V2 충족 · red-first 1개 TestFailure(검색 칸 존재 단언에서 실패, 컴파일 오류 0)<br>V3 충족 · 1개 실패, 성공·skip 0. 선행 단언(이벤트 여섯 개·서버 로그 줄 여섯 개)을 "없다" 단언 앞에 뒀다<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(privacy_log_test.dart 단독): 1개 중 1개 TestFailure, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check` 0건, green 으로 지난 TC 없음. 스텁에서는 화면 흐름 단계에서 먼저 실패해 서버 쪽 선행 단언은 실행되지 않았다 | 테스트: privacy_log_test.dart ← V1·V2·V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (개인정보 부재는 다섯 종류 밖이지만 task V 가 TC-033 을 요구해 쓴다)<br>테스트 이름: 제목 1개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응(이벤트와 서버 로그를 한 TC 에 둔다. 테스트 계획 지시)<br>모킹: 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V1 충족 · widget `layout_test.dart`(TC-038) 1개 작성. 상태마다 도달 단언(결과 목록·구간 카드·가격 글자·신고 사유 칸)을 `takeException()` 단언 앞에 뒀다<br>V2 충족 · red-first 1개 TestFailure(검색 칸 존재 단언에서 실패, 컴파일 오류 0). 전체 폴더 실측은 아래 revert-to-red 칸<br>V3 충족 · 전체 36개 모두 실패, 성공·skip 0(보고 JSON 의 success 14건은 파일 로딩 항목)<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1)<br>V1 static 대조 충족 · `TC-toy-venture-go-NNN` ID 36개가 task `authors` 36개와 정확히 같다(빠진 것·남는 것 0) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(전체 폴더): TC 36개 중 36개 실패(보고 JSON 의 failure 8건·error 28건, widget 28건의 예외는 전부 `The following TestFailure`), `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check`·`type 'Null'` 0건, green 으로 지난 TC 0건 | 테스트: layout_test.dart ← V1·V2·V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(TC-038 넷 상태에서 레이아웃 예외 없음)<br>테스트 이름: 제목 1개 대조(테스트 계획 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응(화면 넷을 한 TC 에 둔다. 테스트 계획 지시)<br>모킹: 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V1~V3 충족 · 리뷰 지적 5건 반영: TC-021 경로 비교를 `location == '/'` 로, TC-033 선행 단언을 `lines` 비어 있지 않음과 `upstream` 줄 `any` 로 낮춤, `fieldText` 를 `EditableText` 자손의 controller 로, TC-026 외부 응답 mock 을 `fakes.dart` 공용 생성 함수(`neisSchoolInfoBody`·`neisScheduleBody`·`neisSchoolRow`)로 TC-035·036 과 같은 꼴로 맞춤, TC-028 은 `School` 필드 전부 비교<br>V4·V5 충족 · static 게이트 래퍼 green(analyze 0건, 비acceptance 테스트 tests_run=1) | skip: 신규 테스트 파일뿐, export 심볼 변경 없음 | 스텁 위 red 실측(전체 폴더): TC 36개 중 36개 실패(보고 JSON 의 failure·error 36건, success 14건은 파일 로딩 항목), skip 0, `Bad state`·`NoSuchMethodError`·`FormatException`·`Null check`·`type 'Null'` 0건 | 테스트: 기존 TC 단언 수정뿐, 케이스 수 변동 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 테스트 계획 본문의 정본은 Product 의 `test-plan.md` 이고 이 task 는 `context/TASK-0b.md` 사본을 읽는다. 사본이 다르게 읽히면 Product 정본이 이긴다(사본 N절).
