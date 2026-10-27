<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0004 공개 API 인터페이스 스텁

## 판정 요약

- 만드는 것: ADR-0004 6절 공개 API 를 시그니처 그대로 세운 스텁 Dart 파일 25개(lib 23개, bin 2개)와 이미 추가된 의존 패키지 7개의 pubspec 커밋. 몸통은 타입 기본값만 돌려준다. `ux_keys.dart` 의 Key 43개 상수만 실제 값을 둔다.
- 지금 판정할 것:
  - 프로젝트에 `web/` 디렉터리가 없다(`.metadata` 플랫폼도 root·android·ios 뿐). `flutter build web` 은 `web/index.html` 이 없으면 시작하지 않으므로 V5 는 `web/` 이 생기기 전에는 못 받는다. task 2절은 공용 `web/index.html` 을 건드리지 말라고 하고 영향 모듈에도 `web/` 이 없다. 사람이 `flutter create --platforms web .` 를 대신 돌릴지 이 task 에서 V5 를 뺄지 정해야 한다. 아래 미결 표 1행.
  - V4(스텁이 기본값 반환)는 테스트 작성이 non-goal 이라 영구 테스트로 못 받는다. 임시 테스트 파일을 만들어 한 번 돌리고 지우는 `unit` 점검으로 배정했다. 상시 게이트는 TASK-0b 인수 테스트의 red 다. 아래 미결 표 2행.
  - task 2절 스텁 규칙은 `lib/main_holiday_planner.dart` 의 `main()` 을 따로 말하지 않는다. V5 가 조건부 export 의 웹 파일을 컴파일하려면 `main()` 이 `createGa4PlannerAnalytics` 를 참조해야 한다. 그래서 `runApp` 까지 최소로 연결한다. school 쿼리·`history.replaceState`·`SharedPreferencesPlannerStore` 는 구현 task 몫이다. context 2절 `main()` 주석과 다른 점이다.
- 남은 위험: V5 선결 조건(`web/`), V4 상시 게이트 부재. `flutter analyze` 는 info 도 실패로 치므로 스텁 코드가 린트(`flutter_lints`)에 걸릴 수 있음.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `web/` 가 없어 V5(`flutter build web`)가 시작되지 않음 | 사람(오케스트레이터) | batch 8 전에 `flutter create --platforms web .` 로 `web/`·`.metadata` 갱신을 만들어 커밋하거나 V5 를 이 task 에서 뺀다는 결정. toy-lite-forced 에픽과 `web/index.html` 충돌 여부 확인 |
| V4 를 상시 통과시킬 기계 게이트가 task 범위에 없음 | 사람(오케스트레이터) | 임시 `unit` 점검(커밋 안 함)으로 갈음하는 것을 승인하거나 TASK-0b 인수 테스트 red 로 갈음하는 것을 승인 |

## 1. 가정·전제

- A1: 시그니처의 기준은 `context/TASK-0a.md` 2절이다. 불일치가 보이면 임의로 고치지 않고 blocker 로 보고한다.
- A2: "타입 기본값"은 `null`, `0`, `''`, `false`, 빈 컬렉션이다. 값 타입의 메서드(`toIso`·`addDays`·`toJson` 등)도 같은 원칙으로 기본값을 돌려준다. `CalendarDate.parse`·`fromDateTime`·`School.fromJson` 같은 factory 는 기본 인스턴스(`CalendarDate(0, 0, 0)` 꼴)를 돌려준다.
- A3: `==`·`hashCode`·`compareTo` 의 실제 비교는 동작이라 구현하지 않는다(`compareTo` 는 `0`). 그래서 `Set<CalendarDate>` 가 값으로 중복을 거르지 않는다. TASK-0b 인수 테스트가 이 때문에 red 인 것은 의도다.
- A4: 새 화면은 없다. 위젯은 `build` 에서 `const SizedBox()` 를 돌려준다. `HolidayPlannerApp` 만 `MaterialApp(title: '가족 연휴 계산기', home: PlannerHomePage(...))` 꼴을 둔다. 컨테이너(라우트·시트) 선택은 구현 task 의 일이라 스텁은 `showDialog`·`Navigator.push` 를 호출하지 않는다.
- A5: `ga4_planner_analytics_web.dart` 는 `NoopPlannerAnalytics` 를 돌려주는 최소 본문이다. `package:web` 를 import 하지 않아 린트 `unused_import` 가 안 난다. `web` 패키지는 pubspec 에만 있고 구현 task 가 쓴다.
- A6: 의존 패키지 7개는 메인이 이미 `flutter pub add` 로 넣었고 working tree 에 `M pubspec.yaml`, `M pubspec.lock` 으로 있다. batch 1 은 그 두 파일을 그대로 커밋한다(편집하지 않는다).
- A7: `flutter analyze` 는 error·warning·info 모두 종료 코드를 실패로 만든다. `prefer_const_constructors`·`unused_import`·`unused_field` 같은 린트를 스텁에서 피한다. 매개변수만 받고 쓰지 않는 것은 린트 대상이 아니다.
- A8: 이 task 는 결함 수정이 아니므로 근본 원인 표는 없다.

## 2. 영향 파일

신규 파일은 모두 `git ls-files` 와 `ls lib` 로 아직 없음을 확인했다(현재 `lib/` 는 `main.dart` 하나). 시그니처 출처는 `context/TASK-0a.md` 2절이다. 수정 대상 `pubspec.yaml`·`pubspec.lock` 은 실재한다. qmd·graphify skip 사유: 신규 파일뿐이라 기존 심볼 탐색과 fan-in 조회 대상이 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `pubspec.yaml` | 수정(메인이 이미 편집) | 의존 패키지 7개 선언 | read |
| `pubspec.lock` | 수정(메인이 이미 갱신) | 위 의존성 해석 결과 | read |
| `lib/holiday_planner/core/calendar_date.dart` | 신규 | `CalendarDate`, `koreanWeekdayLabel` | read |
| `lib/holiday_planner/core/school.dart` | 신규 | `SchoolLevel`, `schoolLevelLabel`, `School` | read |
| `lib/holiday_planner/core/planner_calendar.dart` | 신규 | `PlannerCalendar`, `ClosureOverrides` | read |
| `lib/holiday_planner/core/break_planner.dart` | 신규 | `BreakPlan`, `planBreak`, `BreakHint`, `breakHints`, `upcomingClosures` | read |
| `lib/holiday_planner/core/validation.dart` | 신규 | `parseLeaveDays`, `minSearchLength`, `isSearchableQuery`, `SignupProblem`, `validateSignup` | read |
| `lib/holiday_planner/api/planner_api.dart` | 신규 | `PlannerApiException` 계열, `PlannerApi`, `HttpPlannerApi` | read |
| `lib/holiday_planner/storage/planner_store.dart` | 신규 | `PlannerStore`, `SharedPreferencesPlannerStore`, `InMemoryPlannerStore` | read |
| `lib/holiday_planner/analytics/planner_analytics.dart` | 신규 | 이벤트 이름 상수 6개, `PlannerAnalytics`, `NoopPlannerAnalytics` | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics.dart` | 신규 | 조건부 export 한 줄 | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics_stub.dart` | 신규 | VM 용 `createGa4PlannerAnalytics` | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics_web.dart` | 신규 | 웹 용 `createGa4PlannerAnalytics`(같은 시그니처) | read |
| `lib/holiday_planner/ui/ux_keys.dart` | 신규 | Key 상수 43개와 `uxKeyValue` | read |
| `lib/holiday_planner/ui/holiday_planner_app.dart` | 신규 | `HolidayPlannerApp` | read |
| `lib/holiday_planner/ui/planner_home_page.dart` | 신규 | `PlannerHomePage` | read |
| `lib/holiday_planner/ui/plan_result_page.dart` | 신규 | `PlanResultPage` | read |
| `lib/holiday_planner/ui/alert_sheet.dart` | 신규 | `AlertSheet` | read |
| `lib/holiday_planner/ui/report_dialog.dart` | 신규 | `ReportDialog` | read |
| `lib/holiday_planner/server/sources.dart` | 신규 | `NeisSource`, `NeisSchedule`, `HolidaySource`, `UpstreamFailure`, `HttpNeisSource`, `HttpKasiHolidaySource` | read |
| `lib/holiday_planner/server/preregistration_store.dart` | 신규 | `PreregistrationStore`, `FirestorePreregistrationStore`, `InMemoryPreregistrationStore` | read |
| `lib/holiday_planner/server/server_logger.dart` | 신규 | `ServerLogger`, `StdoutServerLogger`, `RecordingServerLogger` | read |
| `lib/holiday_planner/server/api_handler.dart` | 신규 | `createApiHandler`(501 응답 Handler) | read |
| `lib/holiday_planner/server/school_pages.dart` | 신규 | `uxKeyAttribute`, `renderSchoolIndexPage`, `renderSchoolSitemap`, `schoolPageUri` | read |
| `lib/main_holiday_planner.dart` | 신규 | 웹 진입점. 최소 연결(판정 요약 참고) | read |
| `bin/holiday_planner_server.dart` | 신규 | `Future<void> main()` 빈 본문 | read |
| `bin/purge_preregistrations.dart` | 신규 | `Future<void> main(List<String> args)` 빈 본문 | read |

**손대지 말 것**: `lib/main.dart`, `test/widget_test.dart`(V2 가 그대로 통과해야 한다), 공용 `web/index.html`(toy-lite-forced 에픽이 쓴다), `web_holiday_planner/`·`firebase.json`·`Dockerfile*`·`tool/` 빌드 스크립트(non-goal). `test/` 아래에 새 테스트를 영구 추가하지 않는다(TASK-0b 몫).

## 3. Commit 로드맵

레이어 순서로 의존 방향(core 다음 api·storage·analytics 다음 ui 다음 server·bin·main)을 따른다. 앞 batch 의 파일만 import 하므로 batch 마다 `flutter analyze` 가 통과한다. 모든 batch 의 검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 한 줄이다. 아래 칸에는 그 위에 더하는 것만 적는다. 이 task 는 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 어느 것도 새로 쓰거나 고치지 않는다(몸통이 기본값 반환뿐). 그래서 포함 파일에 테스트가 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 의존 패키지 7개 pubspec 반영 | `pubspec.yaml`, `pubspec.lock` | gate_verify. `git diff --stat` 이 이 두 파일뿐인지 확인 |
| 2 | core 값 타입·계산·검증 스텁 | `lib/holiday_planner/core/calendar_date.dart`, `school.dart`, `planner_calendar.dart`, `break_planner.dart`, `validation.dart` | gate_verify. 시그니처를 context 2절과 대조 |
| 3 | api·storage 스텁 | `lib/holiday_planner/api/planner_api.dart`, `lib/holiday_planner/storage/planner_store.dart` | gate_verify |
| 4 | analytics 스텁과 조건부 export | `lib/holiday_planner/analytics/planner_analytics.dart`, `ga4_planner_analytics.dart`, `ga4_planner_analytics_stub.dart`, `ga4_planner_analytics_web.dart` | gate_verify. 두 파일의 `createGa4PlannerAnalytics` 시그니처가 같은지 대조 |
| 5 | Key 상수 43개와 시트·신고 창 위젯 | `lib/holiday_planner/ui/ux_keys.dart`, `alert_sheet.dart`, `report_dialog.dart` | gate_verify + `grep -c "^const Key " lib/holiday_planner/ui/ux_keys.dart` 가 43. 값을 brief 5절 표의 UXKEY 에서 `uxkey:` 를 뗀 것과 대조 |
| 6 | 계산 화면과 앱 루트 위젯 | `lib/holiday_planner/ui/planner_home_page.dart`, `plan_result_page.dart`, `holiday_planner_app.dart` | gate_verify. `HolidayPlannerApp` 이 `PlannerHomePage` 를 `home` 으로 둔다(위젯 신설과 배치를 한 batch 에 묶음) |
| 7 | server 스텁 | `lib/holiday_planner/server/sources.dart`, `preregistration_store.dart`, `server_logger.dart`, `api_handler.dart`, `school_pages.dart` | gate_verify |
| 8 | 진입점 3개 | `lib/main_holiday_planner.dart`, `bin/holiday_planner_server.dart`, `bin/purge_preregistrations.dart` | gate_verify + `flutter build web -t lib/main_holiday_planner.dart`(`web/` 선결, 미결 표 1행). V4 임시 점검(아래 4절 V4 행) |

batch 별 줄 수는 스텁이라 모두 200줄 안이다(가장 큰 batch 5·7 이 각 150줄 안팎). 넘으면 파일 단위로 분할한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2~8 | static | batch 마다 `flutter analyze` 오류·경고·info 0건(gate_verify). 마지막 batch 에서 `for f in <context 2절 Dart 경로 25개>; do test -f $f; done` 으로 경로 존재를 보고 공개 이름은 `grep` 으로 클래스·함수명 존재 확인 | `context/TASK-0a.md` 2절의 파일 경로와 공개 이름이 모두 있다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001 과 같은 명령, static 층). |
| V2 | 1~8 | unit | gate_verify 안의 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green. 기존 `test/widget_test.dart` 의 카운터 테스트가 그대로 통과 | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이다. 기존 `test/widget_test.dart` 가 그대로 통과한다(CIC-0002 와 같은 명령, unit 층). |
| V3 | 5 | static | `grep -c "^const Key " lib/holiday_planner/ui/ux_keys.dart` 출력 43. 이름 규칙은 `ux.toy_venture_go.02.break_range` 가 `toyVentureGo02BreakRange` 로 바뀌는 것. 구성은 01:12 02:12 03:13 04:6. Key 선언은 한 줄에 하나이고 줄 머리가 `const Key ` | `ux_keys.dart` 에 Key 상수가 정확히 43개 있다. 각 값은 brief 5절 표의 UXKEY 에서 `uxkey:` 를 뗀 문자열이다. `grep -c "^const Key " lib/holiday_planner/ui/ux_keys.dart` 가 43 이다. |
| V4 | 8 | unit | 임시 점검(커밋하지 않음): `test/tmp_stub_check_test.dart` 를 만들어 `planBreak(...)` 는 null, `parseLeaveDays('2')` 는 null, `validateSignup(email: 'a@b.c', consent: true)` 는 null 임을 단언한다. `flutter test` 로 한 번 돌리고 파일을 지운다. 결과를 6절 V 대조 칸에 적는다. 영구 테스트는 non-goal 이라 만들지 않는다 | 스텁 몸통이 동작을 구현하지 않는다. 예를 들어 `planBreak(...)` 는 null, `parseLeaveDays('2')` 는 null, `validateSignup(...)` 은 null 을 돌려준다. 그래서 TASK-0b 의 인수 테스트가 assertion 으로 red 가 될 수 있다. |
| V5 | 8 | static | `flutter build web -t lib/main_holiday_planner.dart` 가 오류 없이 끝난다. `main` 이 `createGa4PlannerAnalytics` 를 참조하므로 웹 빌드가 `_web.dart` 를 고른다. `web/` 가 없으면 이 명령은 시작하지 않는다(미결 표 1행) | `flutter build web -t lib/main_holiday_planner.dart` 가 컴파일 오류 없이 끝난다. 조건부 export 의 웹 파일이 컴파일된다는 확인이다. |

배정 근거: V5 는 다섯 게이트 중 컴파일 가능 여부를 보는 `static` 에 가장 가깝다. 상시 게이트(gate_verify) 밖의 추가 명령이다. V4 는 기계로 받을 수단이 영구 테스트인데 non-goal 과 충돌하므로 임시 `unit` 점검으로 두고 판정 요약에 올렸다. 상시 확인은 TASK-0b 인수 테스트가 맡는다.

## 5. 리스크·트레이드오프

- 리스크: `web/` 부재로 V5 가 환경 문제로 실패(미결 표 1행). 대응: batch 8 시작 전에 사람이 `web/` 를 만들거나 V5 를 뺀다. 워커는 임의로 `web/` 를 만들지 않고 blocked 로 보고한다.
- 리스크: `flutter analyze` info 린트(`prefer_const_constructors`·`unused_import`·`unused_field`)로 게이트 실패. 대응: 생성자와 `Key` 는 `const` 로 쓴다. 쓰지 않는 import 를 만들지 않는다. 필드는 public `final` 로 둔다.
- 리스크: sealed 클래스 `PlannerApiException` 과 `final class` 하위 타입은 한 파일에 있어야 한다(Dart 3). 대응: `planner_api.dart` 한 파일에 둔다. `pubspec.yaml` 의 `environment.sdk` 가 3.x 인지 batch 3 에서 확인한다.
- 리스크: `ux_keys.dart` 이름 변환 오타. 대응: V3 의 `grep -c` 를 돌린다. 이름은 `ux.toy_venture_go.<NN>.<element>` 를 camelCase 로 바꿔 값 문자열과 1:1 로 대조한다(값은 문자열 리터럴 그대로).
- 리스크: 값 타입의 `==`·`hashCode` 를 스텁에서 구현하지 않아 이후 task 가 같은 파일을 채울 때 시그니처 밖의 변경이 생긴다. 대응: 의도된 것이며 TASK-0b 의 인수 테스트가 red 로 알려 준다.
- 리스크: `main_holiday_planner.dart` 최소 연결이 context 주석과 다름. 대응: 판정 요약에 올렸다. 나머지(`SharedPreferences`·school 쿼리·`replaceState`)는 구현 task 가 채운다.
- fan-in: 공용 심볼 수정이 아니라 신규 파일뿐이다. graphify skip 사유: 신규 파일뿐이고 `lib/main.dart`·`test/widget_test.dart` 는 건드리지 않는다.

## 6. 자가검증 기록

<!-- batch 를 끝낸 워커가 채운다. 비어 있다는 것 자체가 미실행 신호다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · 메인이 flutter pub add 로 커밋(4개 커밋으로 나눔: 커밋 크기 가드). 워커는 batch 2 이후 gate_verify green 으로 패키지 설치 상태 확인 | skip: 신규 의존 선언뿐, 심볼 변경 없음 | 해당 없음(결함 수정 아님) | 테스트: 미작성. 사유: 의존 패키지 선언뿐이고 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않음 |
| 2 | V1 충족 · static gate_verify(flutter analyze) green. V2 충족 · unit gate_verify(flutter test) green, test/widget_test.dart 통과 | skip: 신규 파일뿐, 기존 심볼 변경 없음 | 해당 없음 | 테스트: 미작성. 사유: 몸통이 타입 기본값 반환뿐이고 판정 로직을 구현하지 않음(task non-goal)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static gate_verify green. V2 충족 · unit gate_verify green | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 사유: 기본값 반환 스텁뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static gate_verify green. V2 충족 · unit gate_verify green. 두 createGa4PlannerAnalytics 시그니처 동일(`{required String measurementId}` → PlannerAnalytics) 대조함 | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 사유: 기본값 반환 스텁뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static gate_verify green. V2 충족 · unit gate_verify green. V3 충족 · static `grep -c "^const Key " lib/holiday_planner/ui/ux_keys.dart` = 43 (01:12 02:12 03:13 04:6 구성으로 작성, 값은 brief 5절 표의 uxkey: 뗀 문자열) | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 사유: 상수 선언과 빈 위젯뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static gate_verify green. V2 충족 · unit gate_verify green. HolidayPlannerApp 이 PlannerHomePage 를 home 으로 둠 | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 사유: 빈 위젯 스텁뿐, 화면 동작 판정을 구현하지 않음(task non-goal)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · static gate_verify green(처음 red: googleapis/firestore/v1.dart 가 deprecated_member_use info. ADR 시그니처가 FirestoreApi 를 쓰므로 import 에 `// ignore: deprecated_member_use` 와 사유 주석을 달아 해소). V2 충족 · unit gate_verify green | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 사유: 기본값·501 응답 스텁뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static gate_verify green, 25개 Dart 경로 존재 확인(Glob). V2 충족 · unit gate_verify green. V4 충족 · unit 임시 점검 test/tmp_stub_check_test.dart(planBreak null, parseLeaveDays('2') null, validateSignup(a@b.c, true) null)를 gate_verify 로 돌려 tests_run=2 green 후 삭제. V5 미실행 · 임시 web/index.html 을 만들어 `flutter build web -t lib/main_holiday_planner.dart` 를 시도했으나 권한(don't ask mode)으로 거부돼 실행 못 함. 임시 web/index.html 은 삭제함. 조건부 export 의 _web.dart 는 gate_verify 의 VM analyze 로 컴파일되지 않음 | skip: 신규 파일뿐 | 해당 없음 | 테스트: 임시 점검 후 삭제(영구 테스트 없음)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

_N/A_
