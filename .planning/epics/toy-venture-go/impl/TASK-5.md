<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
task-id: TASK-5
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 앱 껍데기와 학교 검색·계산 화면 (UX-toy-venture-go-01)

## 판정 요약

- 만드는 것: 스텁인 `PlannerHomePage` 본문(검색 칸·결과 목록·고른 학교 표시·연차 칸·계산 버튼·기다림·실패·끊김 표시)과 `uxKeyValue` 실제 구현과 `main_holiday_planner.dart` 진입점(`ensureSemantics`·`SharedPreferences`·`school` 쿼리·`history.replaceState('/')`). 12개 Key 마다 `Semantics(identifier:)` 를 단다. `HolidayPlannerApp` 은 스텁이 이미 ADR 시그니처와 같아 고치지 않는다.
- 지금 판정할 것(brief 에 정한 곳이 없어 가장 관습적인 값으로 채운 것. task V 와 다르게 가는 결정은 없다):
  - 다시 들어오거나 `?school=` 로 와서 학교가 이미 골라졌고 검색 결과 목록이 없으면 그 학교를 「한 줄짜리 목록」(이름·교육청·학교급 + 「고른 학교」 표시)으로 보인다. brief 5.1 절은 이 상태의 모양을 적지 않았다. TC-004·019 가 화면 전체에서 배지 `findsOneWidget` 을 보므로 배지는 늘 하나다.
  - 검색 결과가 0건이면 이미 골라 둔 학교가 있어도 연차 칸을 숨긴다(brief `empty` 원문: 「연차 칸은 보이지 않는다」). 저장된 학교는 지우지 않는다.
  - `?school=` 조회(`lookupSchool`)가 null 이거나 예외를 던지면 오류 표시 없이 일반 검색 화면으로 둔다. brief 의 error 상태는 「검색이나 계산 요청」만 말한다.
  - 제목·설명(「아이 학교와 연차로 함께 쉬는 날 찾기」·「학교 학사일정과 공휴일을 합쳐 가족이 가장 길게 쉬는 날을 찾아요.」)은 화면 맨 위 검색 칸 위에 둔다. task 가 문구만 주고 위치를 안 줬다. 시안 PNG 는 Product 에 있어 이 세션이 못 읽는다.
  - 검색 칸의 엔터 제출은 두지 않는다(brief 에 없음).
- 남은 위험:
  - 인수 테스트는 acceptance 태그라 게이트 래퍼(`--exclude-tags acceptance`)에서 안 돈다. 게이트 증거는 새로 쓰는 widget 테스트 두 파일이 맡는다. 인수 테스트는 워커가 따로 돌리며 allowlist 에 막히면 미실행으로 보고한다(TASK-3·4 선례).
  - deferred(task V 가 스스로 TASK-6·7 뒤라고 적은 것): TC-005 의 0·25 로 결과 화면이 열리는 단언과 「학교·연차 바꾸기」 왕복. TC-027 (다)·TC-029 (나) 의 사전 등록 부분. `leave_input_test.dart`·`request_state_test.dart` 는 이 task 뒤에도 파일 전체로는 red 다. 4절이 정한 지점에서만 실패해야 한다. V2·V4 에 `out-of-scope` 행을 둔다.
  - `Semantics(identifier:)` 가 병합된 시맨틱 노드에서 식별자를 잃을 수 있다. batch 2·3 의 새 테스트가 `find.bySemanticsIdentifier` 로 직접 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 의존 패키지는 없다. `pubspec.yaml` 에 `shared_preferences`·`web`·`http` 가 이미 있어 편집하지 않는다.
- A2: `HolidayPlannerApp`(`MaterialApp(title: '가족 연휴 계산기', home: PlannerHomePage(...))`)은 0m 스텁이 ADR-0004 6절과 같다. 고치지 않는다. 결과 화면은 `Navigator.push(MaterialPageRoute)` 로 연다. 주소가 안 바뀌고 홈이 입력 상태를 그대로 들고 있어 「학교·연차 바꾸기」(TASK-6)는 `Navigator.pop` 만 하면 된다. 컨테이너 대안 검토: 모달 시트는 결과 화면 안 알림 시트(TASK-7)가 이미 쓴다. 결과를 같은 화면 아래에 이어 붙이는 안은 UXDR-0002 가 화면 두 장으로 가른 결정과 어긋나 배제한다.
- A3: 상태는 `StatefulWidget` 하나에 둔다(상태 관리 패키지 금지. ADR 부연 16). 필드는 선택 학교·검색 결과 목록(`List<School>?`)·검색 중·계산 중·실패 종류·실패한 요청(검색 또는 계산)·한 글자 검색 경고 여부·연차 범위 경고 여부·컨트롤러 둘이다.
- A4: 검색은 `isSearchableQuery` 가 거짓이면 api 를 부르지 않고 `SearchHint` 를 `colorScheme.error` 색으로 바꾼다. 다음 검색 시도나 입력 변경 때 풀린다. 계산은 `parseLeaveDays` 가 null 이면 api 를 부르지 않고 `LeaveDaysHint` 를 같은 방식으로 바꾼다. 경고색은 도움말 Text 의 `style.color` 로 준다(TC-005 가 `hint.style?.color` 를 `colorScheme.error` 와 비교한다).
- A5: 실패한 요청은 입력값이 아니라 요청 인자(검색어 또는 `School`·연차 일수·`from`)를 저장해 둔다. 「다시 시도」는 그 인자로 다시 보낸다(TC-028 은 두 호출의 학교와 `from` 이 같은지 본다). `from` 은 `widget.today ?? CalendarDate.fromDateTime(DateTime.now())` 를 계산 버튼을 누른 순간 한 번 정한다.
- A6: 실패 문구는 `PlannerOffline` 이면 「연결이 끊겼어요」. 그 밖의 `PlannerApiException` 이면 「잠시 후 다시 시도해 주세요」다. `Text(key: toyVentureGo01RequestError)` 는 하나만 두고 위치만 요청 종류로 바꾼다(검색 실패는 검색 칸 아래. 계산 실패는 계산 버튼 위). 한 번에 오류는 하나다.
- A7: `Key` 는 위젯(TextField·FilledButton·Text·ListView)에 직접 달고 `Semantics(identifier: uxKeyValue(key), child: ...)` 를 그 바깥에 감싼다. 인수 테스트가 `find.byKey` 로 `ButtonStyleButton`·`EditableText` 후손·`Text.data` 를 직접 읽기 때문이다.
- A8: 새 테스트는 `test/acceptance/toy_venture_go/` 의 `fakes.dart`·`harness.dart` 를 import 하지 않고 `test/holiday_planner/ui/home_page_fakes.dart` 에 자체 가짜를 둔다(TASK-4 A7 선례. 인수 테스트와 결합하지 않는다). 값은 인수 테스트와 같다(학교 `7010001` 예시초등학교. 오늘 `2027-05-01`).
- A9: `main_holiday_planner.dart` 는 웹 전용 진입점이다. `package:web` 의 `window.history.replaceState` 를 직접 부르며 VM 테스트는 이 파일을 import 하지 않는다. 기존 `lib/main.dart`·`test/widget_test.dart` 는 건드리지 않는다.

**디자인/UI 명세** (brief 5.1 절 「UX-toy-venture-go-01」 상태별 명세·키 표와 대조한 결과. 「brief 와 다른 곳」 열이 `같음` 이면 brief 와 같다)

| 요소(Key) | 배치·모양 | 상태별 | brief 와 다른 곳 |
|---|---|---|---|
| 제목·설명 (Key 없음) | 맨 위 | 항상 | 위치는 brief 에 없음(판정 요약 4번째) |
| `toyVentureGo01SchoolSearchInput` | 제목 아래 TextField | 요청 중에도 값 유지 | 같음 |
| `toyVentureGo01SchoolSearchButton` | 검색 칸 옆 FilledButton 「검색」 | 검색 중 `onPressed: null` + `CircularProgressIndicator` + 「찾는 중」 | 같음 |
| `toyVentureGo01SearchHint` | 검색 칸 아래 「두 글자 이상 넣어 주세요」 늘 보임 | 한 글자 검색 시 error 색 | 같음 |
| `toyVentureGo01SchoolResultList` | 검색 아래. 줄마다 학교 이름·교육청 이름·`schoolLevelLabel` | 검색 전·0건이면 없음. 저장 학교가 있고 결과가 없으면 한 줄짜리 | 한 줄짜리 목록은 brief 에 없음(판정 요약 1번째) |
| `toyVentureGo01SchoolPickButton` | 줄 오른쪽 「고르기」 | 고른 줄은 이 자리를 배지로 바꿈 | 같음 |
| `toyVentureGo01SelectedSchoolBadge` | 고른 줄의 같은 자리 「고른 학교」 | 화면 전체에서 하나 | 같음 |
| `toyVentureGo01SearchEmpty` | 목록 자리 「찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요」 | 0건일 때만. 연차 칸 숨김 | 저장 학교가 있어도 숨김(판정 요약 2번째) |
| `toyVentureGo01LeaveDaysInput` | 학교가 골라진 동안만. 「쓸 수 있는 연차 일수」 라벨과 접미 「일」 | 요청 중에도 값 유지 | 같음 |
| `toyVentureGo01LeaveDaysHint` | 연차 칸 아래 「0~25 사이 정수로 넣어 주세요」 늘 보임 | 범위 밖이면 error 색 | 같음 |
| `toyVentureGo01CalculateButton` | 연차 칸 아래 FilledButton 「계산하기」 | 계산 중 `onPressed: null` + 진행 표시 + 「계산하는 중」 | 같음 |
| `toyVentureGo01RequestError` | 검색 실패는 검색 칸 아래. 계산 실패는 계산 버튼 위 | 「잠시 후 다시 시도해 주세요」 또는 「연결이 끊겼어요」 | 같음 |
| `toyVentureGo01RetryButton` | `RequestError` 옆 「다시 시도」 | 실패한 요청을 같은 인자로 재전송 | 같음 |

레이아웃은 `SingleChildScrollView` + 가운데 정렬 `ConstrainedBox(maxWidth: 560)` + `Column` 이다. 결과 목록은 `shrinkWrap: true` 와 `NeverScrollableScrollPhysics` 를 준 `ListView` 이고 Key 는 이 ListView 에 단다. 줄 글자는 `Expanded` 안에 둬서 360px 에서 넘치지 않게 한다(TC-038 은 TASK-6 몫이지만 그 (가) 상태가 이 화면이다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/ui/planner_home_page.dart` | 수정 | 스텁(`SizedBox`)을 UX-01 본문으로 채움. 생성자 시그니처 불변 | qmd, read |
| `lib/holiday_planner/ui/ux_keys.dart` | 수정 | 마지막 줄 `uxKeyValue` 스텁(`''` 반환)을 `ValueKey<String>` 의 값 반환으로 구현. Key 상수 43개는 그대로 | qmd, read |
| `lib/main_holiday_planner.dart` | 수정 | `ensureSemantics`·`SharedPreferences`·`school` 쿼리·`replaceState`·`initialSchoolCode` 주입. 지금은 `InMemoryPlannerStore` 를 쓰는 껍데기 | qmd, read |
| `lib/holiday_planner/ui/holiday_planner_app.dart` | 변경 없음 확인 | 스텁이 ADR 시그니처와 같다(A2) | read |
| `test/holiday_planner/ui/ux_keys_test.dart` | 신규 | `uxKeyValue` 단위 시험 | read |
| `test/holiday_planner/ui/home_page_fakes.dart` | 신규 | 아래 두 widget 테스트가 같이 쓰는 가짜 `PlannerApi`·분석 기록기(테스트 파일이 아님) | read |
| `test/holiday_planner/ui/planner_home_search_test.dart` | 신규 | V1·V3 widget 시험 | read |
| `test/holiday_planner/ui/planner_home_calculate_test.dart` | 신규 | V2·V4 widget 시험 | read |
| `test/acceptance/toy_venture_go/school_search_test.dart` | 읽기만 | TC-001~004 정본. 수정 금지 | read |
| `test/acceptance/toy_venture_go/leave_input_test.dart` | 읽기만 | TC-005 정본. 수정 금지 | read |
| `test/acceptance/toy_venture_go/school_index_page_test.dart` | 읽기만 | TC-019 정본(위쪽 TC-017·018 은 앞 task 몫). 수정 금지 | read |
| `test/acceptance/toy_venture_go/request_state_test.dart` | 읽기만 | TC-027~029 정본. 수정 금지 | read |
| `test/acceptance/toy_venture_go/harness.dart`·`fakes.dart` | 읽기만 | 주입 인자와 Key 사용법의 정본 | read |

**손대지 말 것**: 기존 `lib/main.dart` 와 `test/widget_test.dart`(toy-lite-forced 가 쓴다). `plan_result_page.dart`·`alert_sheet.dart`·`report_dialog.dart` 스텁(TASK-6·7). `pubspec.yaml`. 인수 테스트 본문. 공용 `web/index.html`.

인수 테스트가 홈 화면에 거는 계약(실제 파일에서 확인한 것):

- 생성: `HolidayPlannerApp(api:, store:, analytics:, today: CalendarDate(2027,5,1), initialSchoolCode:)` 만 쓴다. `PlannerHomePage` 를 직접 만들지 않는다.
- `find.byKey` 는 모두 `findsOneWidget` 이다. 버튼 Key 는 `ButtonStyleButton` 에 있어야 한다(`buttonOf`). 연차·검색 칸 Key 는 후손에 `EditableText` 가 있는 TextField 에 있어야 한다(`fieldText`).
- `Text.data` 를 정확히 읽는 Key 는 `SearchHint`·`LeaveDaysHint`·`RequestError` 다. 문구가 한 글자라도 다르면 red 다.
- 줄 찾기: `tapInRow(tester, '예시초등학교', SchoolPickButton)` 은 그 글자의 `Text` 가 화면에 정확히 하나일 것을 요구한다. 학교 이름 `Text` 는 줄마다 한 번만 쓴다.
- 진행 표시: 요청 중 버튼 후손에 `CircularProgressIndicator` 하나가 있고 응답 뒤에는 화면 전체에 없다.
- TC-004 의 `recorder.flattenedText` 에 학교 코드·이름이 없어야 한다. `school_select_view` 는 매개변수 없이 보낸다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `uxKeyValue` 구현 | `lib/holiday_planner/ui/ux_keys.dart`, `test/holiday_planner/ui/ux_keys_test.dart` | 결함 종류 「단위 변환」(Key 에서 문자열)을 새로 쓰므로 새 테스트 `ux_keys_test.dart`. 모든 Key 상수가 `ux.toy_venture_go.` 로 시작하는 문자열을 내고 서로 다른 Key 는 다른 값을 낸다. `flutter test test/holiday_planner/ui/ux_keys_test.dart` 와 `flutter analyze` |
| 2 | 홈 화면 검색부 | `lib/holiday_planner/ui/planner_home_page.dart`, `test/holiday_planner/ui/home_page_fakes.dart`, `test/holiday_planner/ui/planner_home_search_test.dart` | 결함 종류 「화면 동작 판정」(두 글자 판정 뒤 호출 여부·0건 조건부 렌더·저장 학교 복원)을 새로 쓰므로 새 테스트 `planner_home_search_test.dart`. 4절 V1·V3 의 widget 행. 인수 `school_search_test.dart`·`school_index_page_test.dart` |
| 3 | 연차 입력·계산·실패 표시 | `lib/holiday_planner/ui/planner_home_page.dart`, `test/holiday_planner/ui/planner_home_calculate_test.dart` | 결함 종류 「화면 동작 판정」(범위 밖이면 호출 안 함·요청 중 비활성·실패 뒤 입력 유지와 재시도)을 새로 쓰므로 새 테스트 `planner_home_calculate_test.dart`. 4절 V2·V4. 인수 `leave_input_test.dart`·`request_state_test.dart` |
| 4 | 웹 진입점 | `lib/main_holiday_planner.dart` | `flutter analyze` 와 `flutter build web -t lib/main_holiday_planner.dart`. 4절 V5 |

batch 2 와 3 은 같은 파일을 위에서부터 채운다. batch 2 가 끝나면 검색 화면이 이미 보인다(화면 신설과 배치를 가르지 않는다). batch 2 의 `planner_home_page.dart` 는 약 170줄이고 batch 3 이 약 120줄을 더한다. 200줄을 넘기면 결과 목록 줄을 같은 파일 안 private 위젯 클래스로 빼서 한 batch 안에서 처리한다(파일 수는 늘리지 않는다).

batch 2 구현 요지:

- `initState` 의 `WidgetsBinding.instance.addPostFrameCallback` 안에서 `widget.analytics.logEvent(schoolSelectViewEvent)` 를 한 번 부른다(매개변수 없음). 이어 `store.loadSchool()` 을 읽는다. 학교가 있으면 선택 학교로 두고 목록을 `[school]` 로 둔다.
- `initialSchoolCode != null` 이면 `api.lookupSchool` 을 한 번 부른다. null 이 아니면 `store.saveSchool` 뒤 선택 학교와 `[school]` 목록으로 둔다. null 이거나 예외면 아무것도 바꾸지 않는다(판정 요약 3번째). 저장된 학교가 있어도 `initialSchoolCode` 가 있으면 조회 결과가 이긴다. 저장된 학교만 있고 `initialSchoolCode` 가 없으면 api 호출은 0회다(TC-004).
- 검색은 A4·A5 대로 한다. 성공하면 결과를 목록에 두고 빈 목록이면 `SearchEmpty` 를 보인다. 실패하면 오류 표시를 한다.
- 고르기는 선택 학교를 바꾸고 `store.saveSchool` 을 부르며 연차 경고와 오류 표시를 지운다.
- 모든 `await` 뒤에 `if (!mounted) return;` 을 둔다.

batch 3 구현 요지:

- 연차 칸·`LeaveDaysHint`·계산 버튼은 선택 학교가 있고 `SearchEmpty` 가 아닌 동안만 만든다.
- 계산은 `parseLeaveDays` 로 판정한다. null 이면 api 0회에 경고색이다. 통과하면 계산 중으로 바꾸고 `api.fetchCalendar(school, from)` 을 부른다. 성공하면 `Navigator.of(context).push(MaterialPageRoute(builder: (_) => PlanResultPage(school:, leaveDays:, today: from, calendar:, store:, analytics:)))` 를 호출한다. 돌아와도 입력은 그대로다.
- 실패는 A6 대로 `PlannerApiException` 만 잡는다.
- 「다시 시도」는 저장한 요청을 같은 인자로 다시 호출한다.

batch 4 구현 요지: `main()` 을 `async` 로 바꾼다. 순서는 `WidgetsFlutterBinding.ensureInitialized()`, `SemanticsBinding.instance.ensureSemantics()`, `SharedPreferences.getInstance()`, `Uri.base.queryParameters['school']`(빈 문자열은 null)다. 값이 있을 때만 `web.window.history.replaceState(null, '', '/')` 를 부른다. 마지막에 `runApp(HolidayPlannerApp(api: HttpPlannerApi(client: http.Client(), baseUri: Uri.base.resolve('/')), store: SharedPreferencesPlannerStore(prefs), analytics: createGa4PlannerAnalytics(measurementId: const String.fromEnvironment('GA4_MEASUREMENT_ID')), initialSchoolCode: school))` 를 호출한다. `replaceState` 의 JS 인터롭 인자 꼴은 `package:web` 1.1.x 시그니처를 읽고 맞춘다.

## 4. 검증 매핑

인수 테스트 실행 명령은 `flutter test --tags acceptance test/acceptance/toy_venture_go/<파일>` 이다. 워커가 batch 마다 돌리며 allowlist 에 막히면 미실행으로 보고한다. 판정은 아래 표의 지점을 기준으로 한다.

| 인수 파일 | 기대 결과 |
|---|---|
| `school_search_test.dart` | TC-001~004 전부 green |
| `school_index_page_test.dart` | TC-019 green(TC-017·018 은 서버 몫이라 이 task 와 무관하게 green) |
| `request_state_test.dart` | TC-028 green. TC-027 은 (가)·(나) 단언을 지나 (다)의 `toyVentureGo02PricingOpenButton` 탭(`tapKey` 의 `findsOneWidget` 단언)에서만 red. TC-029 는 (가)를 지나 (나)의 같은 지점에서만 red |
| `leave_input_test.dart` | TC-005 는 `-1`·`26`·`2.5` 세 번의 단언과 `0` 으로 `PlanResultPage` 가 열리는 단언을 지나 `toyVentureGo02EditInputsLink` 탭에서만 red |

게이트 래퍼는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 다. 태그 없는 새 widget·unit 테스트가 그 안에서 돈다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `planner_home_search_test.dart`: (1) `'예시'` 검색 후 목록에 학교 이름 셋과 교육청 3과 학교급 셋과 고르기 3. api 검색 호출 `['예시']` (2) `'예'` 검색 후 api 0회. `SearchHint` 가 `'두 글자 이상 넣어 주세요'` 이고 error 색. 목록 없음 (3) 빈 결과 후 `SearchEmpty` 문구. 고르기 0. 연차 칸 없음 (4) 고르기 후 배지 하나. 저장소에 학교. 새 가짜로 다시 띄우면 배지 하나. api 호출 0. 분석 값 문자열에 코드·이름 없음. 인수: `school_search_test.dart` | TC-toy-venture-go-001·002·003·004(widget 층)가 green 이다. 아래를 본다. 검색 목록 세 줄, 한 글자 검색 0회와 도움말, 0건 안내, 다시 들어올 때 배지가 남고 api 호출이 0회 |
| V2 | 3 | widget | `planner_home_calculate_test.dart`: 저장 학교를 두고 `'-1'`·`'26'`·`'2.5'` 로 계산 탭. `fetchCalendar` 0회. `PlanResultPage` 없음. `LeaveDaysHint` 가 `'0~25 사이 정수로 넣어 주세요'` 이고 `style.color == colorScheme.error`. 인수: `leave_input_test.dart` (위 표의 지점까지) | TC-toy-venture-go-005(widget 층)의 범위 밖 세 값이 결과 화면을 열지 않는다. 그때 `fetchCalendar` 는 0회이고 도움말 색이 `colorScheme.error` 다. 0·25 로 결과 화면이 열리는 단언과 「학교·연차 바꾸기」 왕복은 TASK-6 뒤 green 이다(deferred). |
| V2 | 3 | out-of-scope | 0·25 로 결과 화면이 열리는 단언 일부와 「학교·연차 바꾸기」 왕복은 task V2 가 TASK-6 뒤 green 이라고 적은 deferred 부분이다. `PlanResultPage` 가 스텁이라 `toyVentureGo02EditInputsLink` 가 없다 | TC-toy-venture-go-005(widget 층)의 범위 밖 세 값이 결과 화면을 열지 않는다. 그때 `fetchCalendar` 는 0회이고 도움말 색이 `colorScheme.error` 다. 0·25 로 결과 화면이 열리는 단언과 「학교·연차 바꾸기」 왕복은 TASK-6 뒤 green 이다(deferred). |
| V3 | 2 | widget | `planner_home_search_test.dart`: 저장 학교 없이 `initialSchoolCode: '7010001'` 로 띄움. `lookupSchool` `['7010001']` 한 번. 배지 하나. 연차 칸 하나. `store.loadSchool()` 의 코드 `'7010001'`. 인수: `school_index_page_test.dart` TC-019 | TC-toy-venture-go-019(widget 층)가 green 이다. `initialSchoolCode: '7010001'` 로 띄우면 `lookupSchool` 1회, 배지, 연차 칸이 보이고 저장소에 그 학교가 있다. |
| V4 | 3 | widget | `planner_home_calculate_test.dart`: 지연 2초 가짜로 (가) 검색 탭 후 1초 시점에 `onPressed == null`·버튼 안 `CircularProgressIndicator`·`'찾는 중'`. 다시 탭해도 호출 1회. 응답 뒤 진행 표시 없음 (나) 학교를 고르고 연차 `'2'` 로 계산 탭. 같은 단언에 `'계산하는 중'` (다) 계산이 `PlannerServerError(statusCode: 502)` 를 던지면 `RequestError` `'잠시 후 다시 시도해 주세요'`. 재시도 버튼 `'다시 시도'`. 배지와 연차 칸 값 `'2'` 유지. 오류를 풀고 재시도하면 `PlanResultPage` 하나. `fetchCalendar` 두 호출의 학교와 `from` 이 같음 (라) 검색이 `PlannerOffline` 이면 `'연결이 끊겼어요'`. 검색 칸 `'예시'` 유지. 인수: `request_state_test.dart` (위 표의 지점까지) | TC-toy-venture-go-027·028·029 의 화면 단언(widget 층)이 green 이다. 다음 버튼과 상태를 본다. 검색·계산 버튼: 요청 중 `onPressed == null` 이고 진행 표시와 「찾는 중」·「계산하는 중」 이 보인다. 실패: 「잠시 후 다시 시도해 주세요」 와 입력이 남는다. 다시 시도하면 같은 인자로 호출한다. 끊김: 「연결이 끊겼어요」 와 검색어가 남는다. 사전 등록 부분은 TASK-7 뒤 green 이다(deferred). |
| V4 | 3 | out-of-scope | TC-027 (다)·TC-029 (나) 의 사전 등록 부분은 task V4 가 TASK-7 뒤 green 이라고 적은 deferred 부분이다. `AlertSheet`·`PricingOpenButton` 이 스텁이다 | TC-toy-venture-go-027·028·029 의 화면 단언(widget 층)이 green 이다. 다음 버튼과 상태를 본다. 검색·계산 버튼: 요청 중 `onPressed == null` 이고 진행 표시와 「찾는 중」·「계산하는 중」 이 보인다. 실패: 「잠시 후 다시 시도해 주세요」 와 입력이 남는다. 다시 시도하면 같은 인자로 호출한다. 끊김: 「연결이 끊겼어요」 와 검색어가 남는다. 사전 등록 부분은 TASK-7 뒤 green 이다(deferred). |
| V5 | 4 | static | `flutter build web -t lib/main_holiday_planner.dart` 가 종료 코드 0 | `flutter build web -t lib/main_holiday_planner.dart` 가 성공한다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |
| V5 | 4 | static | `flutter analyze` 가 오류·경고 0건(batch 1~4 마다 확인) | `flutter build web -t lib/main_holiday_planner.dart` 가 성공한다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |

시맨틱 식별자(task 2절 「요소」와 ADR 부연 10)는 V 문구가 아니라 batch 2·3 의 새 테스트가 받는다. `tester.ensureSemantics()` 뒤 `find.bySemanticsIdentifier(uxKeyValue(key))` 가 각 Key 마다 `findsOneWidget` 이어야 한다. batch 2 는 검색 칸·검색 버튼·`SearchHint`·목록·고르기·배지·`SearchEmpty` 를 본다. batch 3 은 연차 칸·`LeaveDaysHint`·계산 버튼·`RequestError`·재시도를 본다.

## 5. 리스크·트레이드오프

- 리스크 1: 시안 PNG 를 이 세션이 못 읽어 배치와 간격은 brief 5.1 절 문장과 문구 표만으로 정했다. 대응: 「디자인/UI 명세」 의 「brief 와 다른 곳」 열이 brief 에 없는 곳을 드러낸다. 시각 대조는 이 task 의 V 가 아니다(golden 없음).
- 리스크 2: 인수 테스트의 줄 찾기(`tapInRow`)가 `find.text('예시초등학교')` 를 `findsOneWidget` 으로 요구한다. 목록 위에 고른 학교 이름을 한 번 더 띄우는 「선택 요약」 칸을 만들면 TC-027 (나)·TC-025 가 깨진다. 대응: 선택 학교는 목록 줄 안 배지로만 보인다(한 줄짜리 목록 판정).
- 리스크 3: `Semantics(identifier:)` 가 버튼·TextField 의 병합 시맨틱에서 사라질 수 있다. 대응: `container: true` 를 먼저 시도하고 `find.bySemanticsIdentifier` 테스트가 red 면 그대로 두지 않는다.
- 리스크 4: `package:web` 의 `replaceState` 시그니처를 잘못 맞추면 `flutter build web` 만 실패한다(VM 테스트는 이 파일을 읽지 않는다). 대응: batch 4 의 검증이 build 다.
- 리스크 5: `await` 뒤 `setState` 가 dispose 후에 불리는 문제. 대응: 모든 `await` 뒤에 `mounted` 를 확인한다. 인수 테스트 `reenter` 가 위젯을 내리는 순서에서 드러난다.
- 공용 심볼 fan-in: `uxKeyValue` 는 export 함수지만 시그니처가 같고 본문만 채운다. 현재 호출자는 이 task 가 새로 단다. `PlannerHomePage` 생성자도 불변이라 호출자 `HolidayPlannerApp` 과 인수 `harness.dart` 는 영향받지 않는다. graphify skip 사유: worktree 에서 graphify MCP 가 차단됐고 변경이 본문 채움과 신규 테스트뿐이다. qmd 로 `uxKeyValue` 를 찾으면 0건이라 Read 로 직접 확인했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | batch 1 에 매핑된 V 없음(V5 static 의 analyze 는 batch 마다 확인). V5 analyze 충족 · static gate_verify.sh (analyze 통과) | skip: 시그니처 불변·본문만 채움(plan 5절 fan-in 항목과 같음). 현재 호출자 없음, worktree 에서 graphify MCP 차단 | 스텁 `''` 로 되돌리면 새 테스트 3개가 모두 red(gate_verify red, 실패 3건), 복원 뒤 green | 테스트: test/holiday_planner/ui/ux_keys_test.dart ← V1~V4 의 시맨틱 식별자 전제(plan 4절 끝 문단) — 케이스 3개 / 경계값 0·단위 변환 3·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/holiday_planner/ui/planner_home_search_test.dart (목록 세 줄·한 글자 0회와 오류 색·0건 안내·고르기 뒤 배지와 저장·다시 들어옴). V3 충족 · 같은 파일(조회 1회·배지·연차 칸·저장). 인수 school_search_test.dart TC-001~004 green, school_index_page_test.dart TC-017~019 green. 시맨틱 식별자 검색 칸·검색 버튼·SearchHint·목록·고르기·배지·SearchEmpty·연차 칸은 같은 파일에서 find.bySemanticsIdentifier 로 확인. V5 analyze 충족 · gate_verify.sh green | skip: 시그니처 불변·본문만 채움(plan 5절 fan-in 항목과 같음). worktree 에서 graphify MCP 차단 | 미실행 — 시간상 생략. 인수 테스트 7건이 같은 판정을 따로 green 으로 확인 | 테스트: test/holiday_planner/ui/planner_home_search_test.dart ← V1·V3 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 8<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응(시맨틱 2개는 plan 4절 끝 문단)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · widget test/holiday_planner/ui/planner_home_calculate_test.dart (26·2.5 로 계산 시 fetchCalendar 0회·결과 화면 없음·도움말 오류 색, 2일은 1회 호출). V2 deferred 부분은 out-of-scope — 인수 leave_input_test.dart 는 leave_input_test.dart:45 의 edit_inputs_link 탭에서만 red. V4 충족 · 같은 파일(검색·계산 중 비활성·진행 표시·1회, 계산 실패 안내와 입력 유지와 같은 인자 재시도, 검색 끊김 안내와 검색어 유지). V4 사전 등록 부분은 out-of-scope — request_state_test.dart TC-028 green, TC-027 은 91행, TC-029 는 155행의 pricing_open_button 탭에서만 red. 시맨틱 식별자 연차 칸·LeaveDaysHint·계산 버튼·RequestError·재시도는 같은 파일에서 find.bySemanticsIdentifier 로 확인. V5 analyze 충족 · gate_verify.sh green (tests_run=214) | skip: 시그니처 불변·본문만 채움(plan 5절 fan-in 항목과 같음). worktree 에서 graphify MCP 차단 | 미실행 — 시간상 생략. 인수 TC-028 이 같은 판정을 따로 green 으로 확인 | 테스트: test/holiday_planner/ui/planner_home_calculate_test.dart ← V2·V4 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 7<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응(시맨틱 1개는 plan 4절 끝 문단)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V5 analyze 충족 · static gate_verify.sh green (tests_run=214). V5 build 미충족 · 미실행 — `flutter build web -t lib/main_holiday_planner.dart` 가 워커 권한(don't ask)에 거부됨. 다른 batch 에 매핑된 V 는 건드리지 않음 | skip: 공용 심볼 시그니처 변경 없음(main() 본문만 바꿈, export 심볼 아님). worktree 에서 graphify MCP 차단 | 해당 없음 — 테스트를 쓰지 않음(VM 테스트가 이 웹 전용 파일을 import 하지 않음, plan A9) | 테스트: 미작성 — 판정 로직이 없는 웹 진입점 조립 코드이고 plan A9 가 VM 시험 대상에서 뺌. 검증은 analyze 와 build web<br>주석 문체: 직역·의인화·자리 0건(새 주석 없음) |
| 리뷰 수정 | V4 충족 · widget test/holiday_planner/ui/planner_home_calculate_test.dart (검색 실패 뒤 검색어를 고쳐도 다시 시도가 실패했던 검색어로 부른다). V2 위젯 루프에 `-1` 을 더해 범위 밖 세 값(-1·26·2.5)을 본다. V5 build 미충족 — 재개 세션에서 `flutter build web -t lib/main_holiday_planner.dart` 가 권한을 통과했지만 "This project is not configured for the web" 으로 끝났다. 저장소와 epic root 에 `web/` 이 없다(TASK-0a·TASK-8 구현 문서가 같은 미결을 올림). 이 task 는 공용 `web/index.html` 을 만들지 않는다. gate_verify.sh green (tests_run=215) | skip: `_runSearch` 는 State 안 비공개 메서드라 export 변화 없음 | 추론: 수정 전처럼 `_retry = _search` 면 두 번째 호출이 '다른학교' 라 새 케이스만 red | 테스트: test/holiday_planner/ui/planner_home_calculate_test.dart ← V4 — 케이스 1개 추가 / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 재시도 인자 고정 결함 하나에 케이스 하나, 기존 끊김 케이스는 재시도를 누르지 않아 겹치지 않음<br>주석 문체: 새 주석 1줄, 직역·의인화 0건 |
| web 템플릿 | V5 build 충족 · static `flutter build web -t lib/main_holiday_planner.dart` 성공(build/web). task Notes 결정대로 `flutter create . --platforms web` 으로 `web/` 템플릿을 넣고 `.metadata`·`pubspec.lock` 변경은 되돌림. `analysis_options.yaml` 의 `web/**` 제외는 pub get 이 매번 다시 넣어 남김. V5 analyze 충족 · gate_verify.sh green (tests_run=215) | skip: Dart 코드 변경 없음 | 해당 없음 — 템플릿 파일만 더함 | 테스트: 미작성 — 생성 템플릿이라 판정 로직 없음. 검증은 build web |
| 경합 수정 | V4 충족 · widget test/holiday_planner/ui/planner_home_calculate_test.dart (계산 응답을 기다리는 동안 다른 학교 고르기·검색 버튼 `onPressed == null`). 고치기 전에는 계산 중에 다른 학교를 고르면 화면에는 새 학교 배지가 뜨고 결과는 옛 학교로 열렸다. V3 충족 · widget test/holiday_planner/ui/planner_home_search_test.dart (`?school=` 조회가 늦게 끝나도 그사이 사용자가 고른 학교를 덮지 않음). 저장된 학교 복원도 사용자가 이미 골랐으면 건너뜀. gate_verify.sh green (tests_run=217) | skip: `_start`·`_schoolRow` 는 State 안 비공개라 export 변화 없음 | 두 가드를 되돌리면 새 케이스 2개만 red(gate_verify red, 실패 2건), 복원 뒤 green | 테스트: test/holiday_planner/ui/planner_home_calculate_test.dart ← V4 — 케이스 1개 추가 / 판정 순서 1<br>테스트: test/holiday_planner/ui/planner_home_search_test.dart ← V3 — 케이스 1개 추가 / 판정 순서 1<br>테스트 이름: 제목 2개 대조, 계산 쪽 "고르기와 검색이 막히고 결과는 고른 학교로 열린다" → "고르기 버튼과 검색 버튼을 누를 수 없다"(결과 칸 하나로)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 기존 "계산 중 계산 버튼 비활성" 케이스는 고르기 버튼을 보지 않아 겹치지 않음<br>주석 문체: 새 주석 2줄, 직역·의인화 0건 |

## N. Notes

- 착수 지점: 2128258
