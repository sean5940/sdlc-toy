<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
task-id: TASK-4
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 브라우저 쪽 API 클라이언트·저장소·분석 인터페이스

## 판정 요약

- 만드는 것: `HttpPlannerApi` 네 메서드(POST `/api/...`, 오류를 `PlannerOffline`·`PlannerServerError` 둘로 나눔)와 `SharedPreferencesPlannerStore`·`InMemoryPlannerStore` 본문. 분석 파일은 스텁이 이미 최종 꼴이라 고치지 않는다.
- 지금 판정할 것: 없음. 아래 가정 A1~A5 는 가장 관습적인 선택이고 task V·brief 와 다르게 가는 결정은 없다.
- 남은 위험: TC-026·037 인수 테스트는 acceptance 태그라 게이트 래퍼에서 안 돈다. 워커가 래퍼 밖에서 따로 돌려야 하고 못 돌리면 메인이 돌린다(TASK-3 선례). 게이트 쪽 증거는 새 unit 테스트가 맡는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 요청 주소는 `baseUri.resolve('/api/...')` 로 만든다. baseUri 는 사이트 루트(`https://example.test/`)다. 하위 경로에 배포하는 경우는 이 task 범위 밖이다(ADR-0004 는 `/api/` 를 루트 아래로 둔다).
- A2: 요청은 모두 POST, 헤더 `content-type: application/json; charset=utf-8`, 본문은 `jsonEncode`. 응답 본문은 `utf8.decode(bodyBytes)` 로 읽는다(charset 헤더가 없어도 한글이 깨지지 않게).
- A3: 오류 매핑. `http.ClientException` 은 `PlannerOffline`. 2xx 아닌 응답은 `PlannerServerError(statusCode: 코드)`. 2xx 인데 본문이 JSON 이 아니거나 `School.fromJson`·`PlannerCalendar.fromJson` 이 `FormatException`·`TypeError` 를 내면 `PlannerServerError(statusCode: 응답 코드)`. `lookupSchool` 만 404 가 null 이다. `searchSchools` 의 400 `query_too_short` 도 `PlannerServerError(400)` 다(화면이 한 글자 검색은 보내지 않는다). `preregister` 는 2xx 면 본문을 읽지 않는다(서버는 201 `{}`).
- A4: 저장 키는 `holiday_planner.school`(학교 JSON 문자열)과 `holiday_planner.overrides.<학교 코드>`(`ClosureOverrides` JSON 문자열)다. 저장된 값이 깨졌으면(JSON 아님·꼴 틀림) 예외 대신 학교는 null, 보정은 빈 값으로 읽는다. 브라우저 저장소를 사용자가 손댈 수 있고 화면이 이 예외를 처리하는 자리가 없어서다.
- A5: 학교를 바꿔 `saveSchool` 해도 앞 학교의 보정은 지우지 않는다(학교 코드별 키라 서로 간섭이 없다. task 범위에 삭제 API 도 없다).
- A6: 이 task 의 "integration 층"은 TC 층 이름이고 인수 테스트 파일(acceptance 태그)이 정본이다. 게이트 칸은 TASK-3 선례대로 인수 테스트 실행을 `integration`(래퍼 밖), 같은 단언의 새 테스트를 `unit` 으로 둔다.
- A7: 새 테스트는 TASK-0b 의 `fakes.dart`·`harness.dart` 를 import 하지 않고 테스트 안에 학교·달력 자료를 둔다(acceptance 디렉터리와 결합하지 않기 위해). 값은 인수 테스트와 같다(학교 `7010001` 예시초등학교, 달력 `scheduleEnd 2027-05-04`).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/api/planner_api.dart` | 수정 | `HttpPlannerApi` 네 메서드 본문. 시그니처·예외 타입은 스텁 그대로 | qmd, read |
| `lib/holiday_planner/storage/planner_store.dart` | 수정 | `SharedPreferencesPlannerStore`·`InMemoryPlannerStore` 본문 | qmd, read |
| `lib/holiday_planner/analytics/planner_analytics.dart` | 변경 없음 확인 | 이벤트 이름 여섯 상수와 `NoopPlannerAnalytics` 가 스텁에 이미 있다. 이름을 `analytics-spec` 과 바꿀 근거가 task 에 없다 | read |
| `test/holiday_planner/api/planner_api_errors_test.dart` | 신규 | V2 와 같은 단언의 unit 시험 | read |
| `test/holiday_planner/api/planner_api_requests_test.dart` | 신규 | V1·V4 와 같은 단언의 unit 시험(`MockClient` 요청 기록) | read |
| `test/holiday_planner/storage/planner_store_test.dart` | 신규 | V3 왕복 시험(두 구현) | read |
| `test/acceptance/toy_venture_go/api_boundary_test.dart` | 읽기만 | TC-026·037 정본. 수정 금지, 래퍼 밖에서 실행 | read |

읽어서 확인한 연관 심볼: `School.toJson/fromJson`(`lib/holiday_planner/core/school.dart`), `PlannerCalendar.toJson/fromJson`·`ClosureOverrides.toJson/fromJson`(`lib/holiday_planner/core/planner_calendar.dart`), 서버 응답 꼴(`lib/holiday_planner/server/api_handler.dart`: search `{schools:[...]}`, lookup `{school:{...}}` 또는 404 `{error:not_found}`, calendar 는 `PlannerCalendar.toJson` 그대로, preregistrations 201 `{}`).

**손대지 말 것**: `School.toJson`·`PlannerCalendar.fromJson` 의 꼴(서버와 같은 JSON). `PlannerApi`·`PlannerStore`·`PlannerAnalytics` 인터페이스 시그니처와 `PlannerApiException` 계열. 인수 테스트 파일 전부와 `fakes.dart`·`harness.dart`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 전송 실패와 서버 오류를 나누는 요청 뼈대와 계산·사전 등록 호출 | `lib/holiday_planner/api/planner_api.dart`, `test/holiday_planner/api/planner_api_errors_test.dart` | 새 테스트(null 빈값·판정 순서: 본문 형식 판정·오류 분류). 래퍼 게이트 |
| 2 | 학교 검색·조회 호출과 요청 주소·본문 시험 | `lib/holiday_planner/api/planner_api.dart`, `test/holiday_planner/api/planner_api_requests_test.dart` | 새 테스트(null 빈값: 404 는 null). 래퍼 게이트, 래퍼 밖 TC-026·037 |
| 3 | 고른 학교와 학교별 보정을 브라우저 저장소에 두는 저장소 | `lib/holiday_planner/storage/planner_store.dart`, `test/holiday_planner/storage/planner_store_test.dart` | 새 테스트(null 빈값: 없는 학교·깨진 값). 래퍼 게이트 |

batch 별 상세.

- Batch 1: `HttpPlannerApi` 안에 비공개 `_post(path, body)`(`client.post` 호출을 `try` 로 감싸 `http.ClientException` 만 `PlannerOffline` 으로, 2xx 아니면 `PlannerServerError(statusCode:)`)와 `_decodeObject`(JSON 객체가 아니면 `PlannerServerError`)를 둔다. 이 batch 에서 채우는 메서드는 `fetchCalendar`(본문 `{'school': school.toJson(), 'from': from.toIso()}`)와 `preregister`(`{'email','consent'}`)다. `searchSchools`·`lookupSchool` 은 스텁을 그대로 둔다. 테스트: `ClientException` → `PlannerOffline`, 502 빈 본문 → `statusCode == 502`, 200 `JSON 아님` → `PlannerServerError`, 200 이지만 JSON 배열·`scheduleEnd` 꼴 틀림 → `PlannerServerError`, 정상 달력 왕복(`scheduleEnd` 2027-05-04), `preregister` 201 성공과 400 → `PlannerServerError(400)`. 모든 실패 케이스에서 `PlannerApiException` 이외의 예외가 안 나옴(`isA<PlannerApiException>` 로 한 번 더 묶어 단언).
- Batch 2: `searchSchools`(본문 `{'query': query}`, 응답 `schools` 배열을 `School.fromJson` 으로)·`lookupSchool`(본문 `{'schoolCode': code}`, 404 면 null, 200 이면 `school` 객체) 구현. 테스트: 네 메서드를 한 `MockClient` 로 부르고 요청 넷의 `method == 'POST'`·`url.host == 'example.test'`·`url.path` 가 `/api/` 로 시작·`url.query` 가 빔·`url.path` 와 `url.toString()` 에 `7010001`·`예시`(검색어)·`parent@example.com` 이 없음·본문에 그 값이 있음. 호스트 목록에 `open.neis.go.kr`·`apis.data.go.kr` 가 없음. `lookupSchool` 404 → null, 500 → `PlannerServerError(500)`. `searchSchools` 결과가 `School` 목록으로 돌아옴.
- Batch 3: `SharedPreferencesPlannerStore` 는 `prefs.setString/getString` 사용. `loadSchool` 은 문자열이 없거나 `jsonDecode`·`School.fromJson` 이 `FormatException`·`TypeError` 면 null. `loadOverrides` 도 같은 규칙으로 `const ClosureOverrides()`. `InMemoryPlannerStore` 는 `School? _school`, `Map<String, ClosureOverrides> _overrides` 필드. 테스트는 두 구현을 같은 케이스 목록으로 돌린다(`for (final make in factories)` 형태): 학교 저장→불러오기 왕복(다섯 필드 일치)·저장 전 `loadSchool` null·두 번째 학교 저장이 첫 번째를 덮음·보정 왕복(`added`·`removed` 날짜 일치)·없는 학교의 보정은 `added`·`removed` 모두 빔·학교 코드 A 의 보정이 B 에 안 보임. `SharedPreferencesPlannerStore` 에만: `SharedPreferences.setMockInitialValues({})` 로 시작하고 같은 `prefs` 로 새 store 를 만들어도 값이 남음(재진입)·깨진 JSON 문자열이 있으면 null/빈 값.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `test/acceptance/toy_venture_go/api_boundary_test.dart` 의 TC-026. 래퍼가 acceptance 태그를 빼므로 워커가 따로 돌린다: `flutter test test/acceptance/toy_venture_go/api_boundary_test.dart --plain-name "TC-toy-venture-go-026"`. 래퍼 밖 | V1: TC-toy-venture-go-026(integration 층)이 green 이다. `HttpPlannerApi` 네 메서드의 요청 넷이 모두 `host == 'example.test'` 이고 `path` 가 `/api/` 로 시작한다. 외부 API 호스트로 간 요청이 0건이다. |
| V1 | 2 | unit | `planner_api_requests_test.dart`: `MockClient` 가 기록한 요청 넷(검색·조회·달력·사전 등록)의 `url.host == 'example.test'`, `url.path` 가 `/api/` 로 시작, 호스트에 `open.neis.go.kr`·`apis.data.go.kr` 없음, 요청 수 4 | V1: TC-toy-venture-go-026(integration 층)이 green 이다. `HttpPlannerApi` 네 메서드의 요청 넷이 모두 `host == 'example.test'` 이고 `path` 가 `/api/` 로 시작한다. 외부 API 호스트로 간 요청이 0건이다. |
| V2 | 1, 2 | integration | `test/acceptance/toy_venture_go/api_boundary_test.dart` 의 TC-037(클라이언트 단언 셋과 서버 502 단언): `flutter test test/acceptance/toy_venture_go/api_boundary_test.dart --plain-name "TC-toy-venture-go-037"`. 래퍼 밖. 서버 502 부분은 TASK-3 으로 이미 green | V2: TC-toy-venture-go-037(integration 층)이 green 이다. `ClientException` 은 `PlannerOffline` 이 된다. 502 는 `statusCode == 502` 인 `PlannerServerError` 가 된다. JSON 이 아닌 200 본문은 `PlannerServerError` 가 된다. 다른 예외 종류가 나오지 않는다. |
| V2 | 1 | unit | `planner_api_errors_test.dart`: `fetchCalendar` 에 `ClientException` → `PlannerOffline`, 502 빈 본문 → `statusCode 502`, 200 `JSON 아님` → `PlannerServerError`, 200 JSON 배열·`scheduleEnd` 꼴 틀림 → `PlannerServerError`. 모든 케이스가 `PlannerApiException` 의 하위 타입 | V2: TC-toy-venture-go-037(integration 층)이 green 이다. `ClientException` 은 `PlannerOffline` 이 된다. 502 는 `statusCode == 502` 인 `PlannerServerError` 가 된다. JSON 이 아닌 200 본문은 `PlannerServerError` 가 된다. 다른 예외 종류가 나오지 않는다. |
| V3 | 3 | unit | `planner_store_test.dart`: `SharedPreferences.setMockInitialValues({})` 위 `SharedPreferencesPlannerStore` 와 `InMemoryPlannerStore` 에 같은 케이스. 학교 저장→불러오기 왕복, 보정 저장→불러오기 왕복, 없는 학교 `loadOverrides` 는 `added`·`removed` 빔 | V3: 단위 시험(`flutter test --exclude-tags acceptance ...`, unit 층)이 green 이다. `SharedPreferences.setMockInitialValues({})` 위에서 `SharedPreferencesPlannerStore` 의 학교 저장·불러오기가 왕복한다. 학교별 보정 저장·불러오기도 왕복한다. 없는 학교의 보정은 빈 값이다. `InMemoryPlannerStore` 가 같은 동작을 한다. |
| V4 | 2 | unit | `planner_api_requests_test.dart`: 요청 넷의 `url.path`·`url.query`·`url.toString()` 에 `7010001`·`예시`(검색어)·`parent@example.com` 이 없고 `url.query` 가 빔. 같은 값은 요청 본문에 있음. `MockClient` 기록 기반이라 integration 층 TC-026 과 같은 자료다 | V4: 요청 URL 의 경로·쿼리에 학교 코드·검색어·이메일이 들어가지 않는다(V1 의 `MockClient` 기록으로 본다, integration 층). `flutter analyze` 가 오류·경고 0건이다(CIC-0001). |
| V4 | 1, 2, 3 | static | 래퍼 안 `flutter analyze`(batch 마다 오류·경고 0건): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` | V4: 요청 URL 의 경로·쿼리에 학교 코드·검색어·이메일이 들어가지 않는다(V1 의 `MockClient` 기록으로 본다, integration 층). `flutter analyze` 가 오류·경고 0건이다(CIC-0001). |

게이트와 테스트는 위 래퍼로만 돌린다. 래퍼 밖 두 명령(TC-026·037)은 acceptance 태그 때문에 위 `--plain-name` 으로 따로 돌리는 것이 TASK-3 에서 정한 절차다. 워커의 Bash 권한이 막으면 `v_items_check` 에 "미실행, 메인이 확인 필요" 로 적는다.

## 5. 리스크·트레이드오프

- 리스크: 인수 테스트(TC-026·037)가 게이트 밖이라 unit 테스트와 단언이 어긋나도 래퍼는 green 이다. 대응: unit 테스트 단언을 인수 테스트와 같은 값(호스트 `example.test`·502·`JSON 아님`)으로 쓰고 래퍼 밖 실행을 V 대조에 남긴다.
- 리스크: `baseUri.resolve('/api/...')` 는 baseUri 의 경로를 버린다(A1). 하위 경로 배포 시 깨진다. 대응: 가정으로 명시, ADR-0004 배포 구조(루트 아래 `/api/`)와 일치.
- 리스크: 깨진 저장값을 조용히 null·빈 값으로 읽으면 사용자는 학교를 다시 골라야 한다(A4). 대응: 예외로 화면이 죽는 것보다 낫다고 보고 테스트로 명시한다.
- 리스크: 요청에 타임아웃이 없다. 서버가 외부 5초 초과를 502 로 돌려주므로(TASK-0a 부연 11) 클라이언트 쪽 타임아웃은 두지 않는다. 브라우저 자체 한계는 `ClientException` 으로 `PlannerOffline` 이 된다.
- 공용 심볼 fan-in: graphify skip 사유 — worktree 에서 graphify MCP 가 hook 으로 막히고, 변경은 스텁 본문 채우기뿐이라 공개 시그니처가 불변이다. 호출처는 `test/acceptance/toy_venture_go/harness.dart`·`api_boundary_test.dart`·`request_state_test.dart` 등 테스트 파일이고 `lib` 안 호출처는 TASK-5 이후 화면 task 가 만든다. caller 5 이하로 본다(단정 근거: 스텁이 `lib/holiday_planner/ui/` 에서 아직 쓰이지 않음을 이 task 에서 grep 으로 다시 확인하지는 않았다. 시그니처가 불변이라 영향이 없다).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit test/holiday_planner/api/planner_api_errors_test.dart (래퍼 green) + integration test/acceptance/toy_venture_go/api_boundary_test.dart TC-037 (래퍼 밖 green)<br>V4 static 충족 · 래퍼 flutter analyze 0건 (요청 URL 단언은 batch 2 몫) | skip: 공개 시그니처·예외 타입 불변, 스텁 본문 채우기만. graphify CLI 는 호출하지 않았다 | `ClientException` → `PlannerOffline` 매핑을 `PlannerServerError` 로 되돌리자 `전송이 끊기면 PlannerOffline 이 나온다` 가 `Expected: <Instance of 'PlannerOffline'> Actual: <Instance of 'PlannerServerError'>` 로 실패(1건만). 복구 후 green | - 테스트: test/holiday_planner/api/planner_api_errors_test.dart ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 6·화면 동작 0<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응. 계획에 있던 정상 달력 왕복·preregister 성공은 요청 주소·본문 확인용 보조 케이스<br>- 주석 문체: 직역·의인화·자리 0건<br>- 비고: 인수 TC-037 의 `http.Response('JSON 아님', 200)` 은 latin1 인코딩이 호출 쪽에서 ArgumentError 를 던져 응답이 오지 않는다. 그래서 `_post` 가 `ClientException` 외 예외를 `PlannerServerError()` 로 묶는다(계획 A3 보다 넓힘) |
| 2 | V1 충족 · unit test/holiday_planner/api/planner_api_requests_test.dart (래퍼 green) + integration test/acceptance/toy_venture_go/api_boundary_test.dart TC-026 (래퍼 밖 green)<br>V2 회귀 충족 · integration TC-037 (래퍼 밖 green)<br>V4 충족 · unit 같은 파일(요청 주소·쿼리에 학교 코드·검색어·이메일 없음) + static 래퍼 flutter analyze 0건 | skip: 공개 시그니처·예외 타입 불변, 스텁 본문 채우기만. graphify CLI 는 호출하지 않았다 | `lookupSchool` 의 404 → null 분기를 지우자 `조회가 404 로 답하면 null 이 나온다` 가 `Instance of 'PlannerServerError'` (planner_api.dart `_post`)로 실패(1건만, analyze 는 unused_catch_clause 경고). 복구 후 green, 트리 해시가 변형 전 green 과 같음 | - 테스트: test/holiday_planner/api/planner_api_requests_test.dart ← V1·V4 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 7·화면 동작 0<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응(요청 주소·본문 판정과 404 null·오류 매핑은 null 빈값의 응답 없음 처리로 분류)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · unit test/holiday_planner/storage/planner_store_test.dart (래퍼 green, 두 구현 같은 케이스)<br>V4 static 충족 · 래퍼 flutter analyze 0건<br>V1·V2 회귀 · batch 2 에서 확인한 TC-026·037 (이 batch 는 api 를 안 건드림, 래퍼 밖 재실행은 안 함) | skip: 공개 시그니처·`toJson/fromJson` 꼴 불변, 스텁 본문 채우기만. graphify CLI 는 호출하지 않았다 | 보정 키에서 학교 코드를 빼고 하나로 두자 `SharedPreferencesPlannerStore 한 학교의 보정을 저장해도 다른 학교의 보정은 비어 있다` 가 실패(래퍼 red, 실패 1건만. `InMemoryPlannerStore` 쪽은 통과). 복구 후 green, 트리 해시가 변형 전 green(1fa21d8c) 과 같음 | - 테스트: test/holiday_planner/storage/planner_store_test.dart ← V3 — 케이스 8개(두 구현에 공통 5개는 구현마다 한 번씩 돌아 test 13건) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 13개(고유 8개) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개. null 빈값 5개(저장 전 학교·없는 학교 보정·학교 코드별 분리·깨진 학교·깨진 보정)는 결함 종류 대응. 나머지 3개(학교 왕복·보정 왕복·같은 저장소 재진입)는 V3 가 왕복을 직접 요구해 둔 케이스라 종류 칸에는 안 셈<br>- 리뷰 반영 추가 케이스: `저장된 값이 문자열이 아니면 예외 없이 학교는 null, 보정은 빈 값이다`(SharedPreferences 전용, null 빈값 1개 추가, 합계 케이스 9개). `getString` 을 `try` 밖으로 되돌리면 `type 'int' is not a subtype of type 'String?' in type cast` 로 실패(래퍼 red, 196건 중 1건), 복구 후 green<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 25258de
- 커밋 제목 초안(본문 끝에 `Refs: TASK-toy-venture-go-4` 한 줄, Refs 에는 TASK·REQ·AC·DEF ID 만):
  - Batch 1: `feat: 전송 실패와 서버 오류를 두 예외로 나눠 달력 조회와 사전 등록을 호출한다`
  - Batch 2: `feat: 학교 검색·조회를 자기 서버 /api/ 로만 보내고 요청 주소에 값이 안 실리는지 확인한다`
  - Batch 3: `feat: 고른 학교와 학교별 휴업일 보정을 브라우저 저장소에 둔다`
- 분석 인터페이스(`planner_analytics.dart`)는 스텁이 task 요구(이름 상수 여섯과 no-op)를 이미 채워 이 task 에서 편집하지 않는다. GA4 웹 어댑터는 TASK-10 몫이다.
- 영향 파일 좌표는 task 가 적은 세 경로와 인수 테스트를 직접 Read 해서 확인했다.
