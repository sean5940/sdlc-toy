<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-1
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 날짜·학교 값 타입과 연휴 계산 규칙 (순수 Dart)

## 판정 요약

- 만드는 것: TASK-0a 가 세운 `lib/holiday_planner/core/` 다섯 스텁의 몸통. 날짜 값 타입, 학교·계산 자료의 JSON 왕복, 연휴 계산(`planBreak`·`breakHints`·`upcomingClosures`), 입력 검증 세 함수. 공개 이름과 매개변수는 그대로다. 단위 시험 6개 파일을 `test/holiday_planner/core/` 아래에 태그 없이 더한다.
- 지금 판정할 것: V·brief 와 다르게 가는 결정은 없다. 디자인/UI 명세 표는 없다(순수 Dart, 화면·위젯 없음). 아래 두 해석은 입력이 말하지 않은 틈을 채운 것이라 근거와 함께 밝힌다.
  - JSON 키 이름: ADR 사본이 `toJson` 의 키를 정하지 않았다. 인수 테스트도 `toJson`→`fromJson` 왕복만 쓰고 키를 하드코딩하지 않는다(`api_boundary_test.dart`·`neis_source_test.dart` 확인). 그래서 필드 이름을 그대로 키로 쓴다. 서버·클라이언트가 같은 코드를 쓰므로 일관되면 충분하다.
  - `validateSignup` 은 이메일을 trim 하지 않는다. 사본이 "공백 없이"라 했으므로 앞뒤 공백이 있으면 `invalidEmail` 이다. 화면이 trim 할지는 TASK-7 이 정한다.
- 남은 위험: V1 의 위젯 단언(TC-006~009)은 TASK-6 전까지 못 돈다(task 가 스스로 deferred 라 적음). 이 task 는 같은 숫자를 단위 시험으로 받는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 계산 규칙의 기준은 `context/TASK-0a.md` 1절 「계산 규칙(부연 4)」이다. 부모 휴일 = 토·일 ∪ 공휴일. 아이 휴일 = 부모 휴일 ∪ 학교 휴업일(보정 뒤). 연차가 필요한 날 = 아이 휴일이면서 부모 휴일이 아닌 날, 곧 평일이면서 공휴일이 아닌 학교 휴업일.
- A2: 계산 기간은 `[today, scheduleEnd]` 양끝 포함이다. `scheduleEnd` 가 null 이거나 `today` 보다 이르면 기간이 빈 것이라 `planBreak` 는 null, `breakHints`·`upcomingClosures` 는 빈 목록이다. 예외를 던지지 않는다.
- A3: 구간은 기간 안에서 아이 휴일만 이어진 연속 날짜(run)다. 수업일 평일은 run 을 끊고 연차로 메우지 않는다. TC-009 가 이 해석의 근거다(연차 5일이어도 05-06·05-07 은 수업일이라 05-01~05-05, 연차 2일).
- A4: `planBreak` 는 run 마다 두 포인터로 "연차가 필요한 날 수 <= leaveDays 인 가장 긴 부분 구간"을 찾는다. 부분 구간은 run 의 어느 날에서 시작해도 된다. 전체에서 가장 긴 것을 고르고, 길이가 같으면 시작일이 이른 것이다(run 을 날짜순으로 보고 길이가 엄격히 클 때만 갱신). 기간 안에 아이 휴일이 하나도 없으면 null 이다. leaveDays 가 음수여도 예외 없이 같은 규칙을 따른다(필요한 날이 0인 구간만 남는다).
- A5: `breakHints` 는 기간 안 run 가운데 `days >= minDays` 인 것 전부를 시작일 순으로 낸다. `leaveNeeded` 는 그 run 의 연차가 필요한 날 수다. run 은 기간으로 잘린다(오늘 이전·학사일정 마지막 날 이후는 보지 않는다).
- A6: `upcomingClosures` 는 기간 안 `schoolClosures` 가운데 토·일이 아닌 날을 오름차순으로 낸다. 공휴일 여부는 매개변수에 없어 보지 않는다.
- A7: `CalendarDate` 는 `DateTime.utc` 로 날짜 산술을 한다(시간대·서머타임 영향 없음). `parse` 는 `YYYY-MM-DD` 꼴(숫자 4-2-2자리)이면서 실재하는 날짜(2027-02-30 은 아님)만 받고, 아니면 `FormatException` 이다. `fromDateTime` 은 그 `DateTime` 의 연·월·일 필드를 그대로 쓴다(시간대 변환 없음). `==`·`hashCode` 는 연·월·일, `compareTo` 는 연·월·일 순이다.
- A8: `fromJson` 은 키가 없거나 타입이 틀리면 `FormatException` 을 던진다(사전 조건 위반을 조용히 빈 값으로 두지 않는다). 예외는 `ClosureOverrides.fromJson` 의 `added`·`removed` 키가 없을 때뿐이며 이때는 빈 집합이다(저장소에 오래된 값이 있어도 열린다). `PlannerApi` 가 이 예외를 `PlannerServerError` 로 바꾸는 일은 TASK-0a 사본 6절대로 후속 task 몫이다.
- A9: 직렬화는 결정적이다. 날짜 집합은 오름차순 ISO 문자열 목록으로 낸다. `PlannerCalendar.toJson` 은 `scheduleEnd`(ISO 문자열 또는 null)·`schoolClosures`·`holidays`, `ClosureOverrides.toJson` 은 `added`·`removed`, `School.toJson` 은 다섯 필드(`level` 은 `level.name`)다.
- A10: 시그니처에 없는 공개 멤버를 더하는 것은 허용한다(시그니처 변경이 아니다). 더할 것: `CalendarDate.toString`(= `toIso()`), `BreakPlan`·`BreakHint` 의 `==`·`hashCode`·`toString`. V4 가 `BreakHint` 를 값으로 비교하고 시험 실패 메시지가 읽혀야 해서다. 기존 이름·매개변수·타입은 바꾸지 않는다.
- A11: `parseLeaveDays` 는 trim 한 뒤 `^[0-9]+$` 에 맞고 값이 0..25 일 때만 값을 낸다(`+3`·`-1`·`2.5`·`''`·`'abc'` 는 null). 앞자리 0(`007`)은 7로 받는다. `isSearchableQuery` 는 `trim()` 한 문자열의 `runes.length >= minSearchLength` 다. `validateSignup` 은 동의가 없으면 `consentMissing` 을 먼저 내고, 이메일이 `^[^\s@]+@[^\s@]+\.[^\s@]+$` 에 안 맞으면 `invalidEmail`, 아니면 null 이다.
- A12: 이 task 는 결함 수정이 아니라 근본 원인 표는 없다. 새 화면이 없어 컨테이너 대안 판단도 해당 없다.

## 2. 영향 파일

다섯 스텁은 모두 Read 로 실재와 현재 몸통(타입 기본값 반환)을 확인했다. 시험 파일은 `test/holiday_planner/` 가 아직 없어 신규다(`test/` 는 `acceptance/`·`widget_test.dart` 뿐). task 가 파일 이름을 직접 지정해 qmd 탐색 없이 Read 로 찾았으므로 출처는 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/core/calendar_date.dart` | 수정 | `CalendarDate`(parse·fromDateTime·toIso·weekday·isWeekend·addDays·daysUntil·compareTo·==·hashCode), `koreanWeekdayLabel` | read |
| `lib/holiday_planner/core/school.dart` | 수정 | `schoolLevelLabel`, `School.toJson`·`fromJson` | read |
| `lib/holiday_planner/core/planner_calendar.dart` | 수정 | `PlannerCalendar`·`ClosureOverrides` 의 JSON 왕복과 `add`·`remove`·`apply` | read |
| `lib/holiday_planner/core/break_planner.dart` | 수정 | `BreakPlan.leaveUsed`, `planBreak`, `breakHints`, `upcomingClosures`, 값 비교 | read |
| `lib/holiday_planner/core/validation.dart` | 수정 | `parseLeaveDays`, `isSearchableQuery`, `validateSignup` | read |
| `test/holiday_planner/core/calendar_date_test.dart` | 신규 | 경계값 시험(월말·연말·윤년·잘못된 꼴·요일) | read |
| `test/holiday_planner/core/school_calendar_json_test.dart` | 신규 | `School`·`PlannerCalendar`·`ClosureOverrides` 의 JSON 왕복과 오버라이드 판정 | read |
| `test/holiday_planner/core/plan_break_test.dart` | 신규 | `planBreak` 의 AC-006 사례와 경계(null·동률·기간 끝) | read |
| `test/holiday_planner/core/break_hints_test.dart` | 신규 | `breakHints`·`upcomingClosures` | read |
| `test/holiday_planner/core/validation_test.dart` | 신규 | `parseLeaveDays`·`isSearchableQuery`·`validateSignup` | read |
| `test/holiday_planner/core/core_purity_test.dart` | 신규 | `lib/holiday_planner/core/` 가 `package:flutter` 를 import 하지 않음 | read |

값 근거로 읽은 인수 테스트(수정 안 함): `test/acceptance/toy_venture_go/plan_result_test.dart`(TC-006~012), `closure_override_test.dart`(TC-014), `school_index_page_test.dart`(TC-018), `leave_input_test.dart`(TC-005), `school_search_test.dart`(TC-002), `alert_sheet_test.dart`(TC-023).

**손대지 말 것**: 공개 이름과 매개변수(위 A10 의 추가 멤버 말고는 변경 금지). `lib/holiday_planner/core/` 밖의 `lib/` 전부(`api`·`storage`·`ui`·`server`·`analytics`)와 `test/acceptance/`. 위젯·`dart:io`·`dart:ui` import 금지. `lib/main.dart`·`test/widget_test.dart`.

## 3. Commit 로드맵

의존 방향은 값 타입, 학교·자료, 계산, 검증 순이다. batch 마다 앞 batch 의 파일만 import 하고 `flutter analyze` 가 통과한다. 검증 명령은 모든 batch 에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 한 줄이다. 아래 검증 칸에는 그 위에 더하는 것만 적는다. 이 task 는 경계값·판정 순서·null 빈값 결함 종류를 새로 쓴다. 그래서 batch 마다 시험 파일을 포함 파일에 넣었다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 날짜 값 타입 | `lib/holiday_planner/core/calendar_date.dart`, `test/holiday_planner/core/calendar_date_test.dart` | gate_verify. 시험: parse 정상·잘못된 꼴(`2027-5-1`·`2027-02-30`·`''`)이 FormatException, 월말·연말·윤년 addDays, daysUntil 부호, weekday(2027-05-01 = 토), 동등·해시·정렬, `koreanWeekdayLabel` 월..일 |
| 2 | 학교·계산 자료 JSON 과 휴업일 보정 | `lib/holiday_planner/core/school.dart`, `lib/holiday_planner/core/planner_calendar.dart`, `test/holiday_planner/core/school_calendar_json_test.dart` | gate_verify. 시험: `School`·`PlannerCalendar`(scheduleEnd null 포함)·`ClosureOverrides` 왕복, 잘못된 타입이 FormatException, `ClosureOverrides().remove(05-04).apply({05-03, 05-04})` == `{05-03}`(V3), add 가 removed 를 먼저 푸는지, remove 가 added 를 먼저 푸는지, 같은 날 add 후 remove 하면 빈 값 |
| 3 | 가장 긴 연휴 구간 `planBreak` | `lib/holiday_planner/core/break_planner.dart`(BreakPlan·planBreak 부분), `test/holiday_planner/core/plan_break_test.dart` | gate_verify. 시험: AC-006 자료로 연차 2·1·0·5일(V1), TC-011·012 사례(V2), 오늘 이전·학사일정 마지막 날 이후 제외, 아이 휴일이 없는 기간은 null, 동률은 이른 시작일, leaveDays 25, 음수 |
| 4 | `breakHints`·`upcomingClosures` | `lib/holiday_planner/core/break_planner.dart`(나머지 두 함수), `test/holiday_planner/core/break_hints_test.dart` | gate_verify. 시험: `breakHints(AC-006 자료)` == `[BreakHint(05-01, 05-05, 5, 2)]`(V4), minDays 변경, 기간 끝에 걸린 run 이 잘림, `upcomingClosures` 가 주말 휴업일을 빼고 오름차순, 기간 밖 제외, scheduleEnd null |
| 5 | 입력 검증 | `lib/holiday_planner/core/validation.dart`, `test/holiday_planner/core/validation_test.dart` | gate_verify. 시험: `parseLeaveDays` null 4개와 0·25·` 3 `·`007`·`+3`·`abc`, `isSearchableQuery('예')`/`(' 예시 ')`, TC-023 세 사례, 둘 다 틀린 때 consent 우선, `a@b.c`·`parent@`·`@x.com`·`a b@x.com` |
| 6 | 순수 Dart 보장 시험 | `test/holiday_planner/core/core_purity_test.dart` | gate_verify. 시험: `Directory('lib/holiday_planner/core')` 의 모든 `.dart` 를 읽어 `package:flutter`·`dart:ui` import 가 없음을 단언(파일이 5개 이상 있는지도 확인해 빈 통과를 막는다) |

batch 3 은 `break_planner.dart` 를 처음 고치고 batch 4 가 같은 파일에 이어 쓴다. 한 파일이라도 책임이 다른 함수 묶음이라 나눴다. 각 batch 는 파일 5개·200줄 안이다. 넘으면 시험 파일을 함수별로 더 쪼갠다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | unit | `plan_break_test.dart`: AC-006 자료(today 05-01, scheduleEnd 05-09, holidays {05-05}, closures {05-03, 05-04})로 연차 2일 → 05-01~05-05, [05-03, 05-04] / 1일 → 05-01~05-03, [05-03] / 0일 → 05-01~05-02, [] / 5일 → 05-01~05-05, leaveUsed 2 | 인수 테스트 TC-toy-venture-go-006·007·008·009(widget 층)의 `planBreak` 단언이 모두 통과한다. AC-006 자료로 연차 2·1·0·5일을 넣으면 각각 아래가 나온다. 2일: 05-01~05-05, [05-03, 05-04] / 1일: 05-01~05-03, [05-03] / 0일: 05-01~05-02, [] / 5일: 05-01~05-05, leaveUsed 2 |
| V1 | 3 | out-of-scope | TC-006~009 의 위젯 단언(BreakRange·LeaveDates·LeaveUsed Text)은 결과 화면(TASK-6)이 있어야 돈다. task V1 이 스스로 "위젯 단언은 TASK-6 이 끝나야 green(deferred)"이라 적었다 | 위젯 단언은 TASK-6 이 끝나야 green 이다(deferred). |
| V2 | 3 | unit | `plan_break_test.dart`: `scheduleEnd: 05-04, holidays {05-05, 05-09}, closures {05-03, 05-04}, leaveDays: 25` 의 `end` 가 05-04 이하(4일). `scheduleEnd: null` 과 `2027-04-30`(today 05-01 보다 앞선 날) 둘 다 null | TC-toy-venture-go-011(widget 층)의 `planBreak(scheduleEnd: 05-04, ..., leaveDays: 25)` 에서 `end` 가 05-04 이하다. TC-toy-venture-go-012(widget 층)의 `planBreak` 가 `scheduleEnd` null 과 2027-04-30 에서 모두 null 이다. |
| V3 | 2 | unit | `school_calendar_json_test.dart`: `ClosureOverrides().remove(05-04).apply({05-03, 05-04})` == `{05-03}`. `add`/`remove` 상호 상쇄와 JSON 왕복 | TC-toy-venture-go-014(widget 층)의 `ClosureOverrides().remove(05-04).apply({05-03, 05-04})` 가 {05-03} 이다. |
| V4 | 4 | unit | `break_hints_test.dart`: `breakHints(AC-006 자료)` == `[BreakHint(05-01, 05-05, 5, 2)]` 하나(05-08~09 2일 구간 제외). `upcomingClosures` 는 평일 휴업일만 오름차순(주말 휴업일 입력을 섞어 빠지는지 확인) | `breakHints(AC-006 자료)` 가 `[BreakHint(05-01, 05-05, 5, 2)]` 하나다. `upcomingClosures` 가 평일 휴업일만 오름차순으로 돌려준다. (CIC-0002 와 같은 명령, unit 층) |
| V4 | 5 | unit | `validation_test.dart`: `parseLeaveDays` 가 `'-1'`·`'26'`·`'2.5'`·`''` 에서 null. `validateSignup` 은 (parent@example.com, false) → consentMissing, (parent@, true) → invalidEmail, (parent@, false) → consentMissing | `parseLeaveDays` 가 `'-1'`·`'26'`·`'2.5'`·`''` 에서 null 이다. `validateSignup` 의 세 사례(TC-023 의 값)가 맞다. |
| V5 | 1~6 | static | gate_verify 안의 `flutter analyze` 가 batch 마다 오류·경고·info 0건 | `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |
| V5 | 6 | unit | `core_purity_test.dart`: `lib/holiday_planner/core/` 의 모든 `.dart` 가 `package:flutter` 를 import 하지 않는다 | `lib/holiday_planner/core/` 가 `package:flutter` 를 import 하지 않는다. |

V5 의 import 금지는 analyze 가 잡지 못해 소스를 읽는 `unit` 시험으로 배정했다. 같은 시험이 `dart:ui` 도 막는 것은 "위젯 import 를 하지 않는다"(task 2절 non-goals)를 같은 뜻으로 읽은 것이다. 테스트는 `flutter test --exclude-tags acceptance` 가 돌리고 gate_verify 가 이를 포함한다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. `lib/holiday_planner/` 의 다른 8개 파일(`api/planner_api.dart`·`storage/planner_store.dart`·`ui/` 3개·`server/` 3개)이 core 를 import 한다(Grep 으로 import 줄을 센 결과, 16곳). 대응: 공개 이름·매개변수·타입을 바꾸지 않고 몸통만 채운다. 더하는 멤버는 A10 의 `toString`·`==`·`hashCode` 뿐이라 호출부는 컴파일된다. caller 가 5개를 넘지만 호환을 깨지 않아 batch 분할 대신 이 전략으로 갈음한다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있다.
- 리스크: 스텁 때 `CalendarDate` 의 `==` 가 없어 `Set<CalendarDate>` 가 값으로 중복을 거르지 않았다. 대응: batch 1 에서 `==`·`hashCode` 를 넣고 시험으로 `Set` 중복 제거와 `contains` 를 확인한다. 이후 모든 batch 가 이 위에 선다.
- 리스크: `DateTime` 로컬 산술의 서머타임 오차. 대응: `DateTime.utc` 로만 산술한다(A7). 시험에 월말·연말·윤년(2028-02-29)을 넣는다.
- 리스크: "연차 필요일"을 수업일까지 확장하는 해석. 대응: A3 대로 run 을 수업일에서 끊는다. TC-009(연차 5일에도 2일 사용)와 TC-013(휴업일 두 날을 더해야 9일 구간)이 같은 해석이다.
- 리스크: 두 포인터의 동률·경계 오류. 대응: batch 3 시험이 연차 0·1·2·5와 25, 기간 끝 잘림, 시작이 오늘인 run 을 낱낱이 본다. 인수 테스트의 숫자를 그대로 단위 시험에 옮겨 위젯 층과 같은 값을 갖게 한다.
- 리스크: 오래된 인수 테스트가 TASK-6 전에는 red 다. 대응: 이 task 게이트는 `--exclude-tags acceptance` 라 영향이 없다. 순수 함수 단언은 단위 시험이 받는다.
- 대응(분량): batch 3·4 가 한 파일을 나눠 쓴다. 커밋 순서를 바꾸지 않는다.

## 6. 자가검증 기록

<!-- batch 를 끝낸 워커가 채운다. 비어 있다는 것 자체가 미실행 신호다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 static 충족 (gate_verify 의 flutter analyze 0건, GATE_VERIFY_RESULT=green). 직접 V 배정 없는 기반 batch라 V1~V4 는 batch 2~5 에서 대조 | skip: worktree 에서 graphify MCP 가 막혀 있다. 시그니처는 그대로고 `==`·`hashCode`·`toString` 만 더했다(A10) | 안 돌림: 핵심 계산 규칙은 batch 3 에서 돌린다 | - 테스트: test/holiday_planner/core/calendar_date_test.dart ← V1~V4 의 날짜 산술 기반 — 케이스 18개 / 경계값 15·단위 변환 1·판정 순서 1·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 18개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개, 같은 방향 반복이던 비윤년 2월 29일 파싱 1개 삭제 — 2월 30일 사례가 같은 변이를 문다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit test/holiday_planner/core/school_calendar_json_test.dart (`ClosureOverrides().remove(05-04).apply({05-03, 05-04})` == `{05-03}`). V5 static 충족 (flutter analyze 0건, GATE_VERIFY_RESULT=green, tests_run=30) | skip: worktree 에서 graphify MCP 가 막혀 있다. 공개 이름·매개변수는 그대로 두고 몸통만 채웠다 | 안 돌림: 핵심 계산 규칙은 batch 3 에서 돌린다 | - 테스트: test/holiday_planner/core/school_calendar_json_test.dart ← V3 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 3개 삭제 — 정상값 보존만 보는 School 왕복·PlannerCalendar 값 있는 왕복·학교급 라벨(필드 매핑이라 대상 아님)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · unit test/holiday_planner/core/plan_break_test.dart (AC-006 자료로 연차 2·1·0·5일). V1 위젯 단언 out-of-scope — TASK-6 이후 deferred. V2 충족 · unit 같은 파일 (scheduleEnd 05-04 에서 end 05-04, null 과 04-30 은 null). V5 static 충족 (flutter analyze 0건, GATE_VERIFY_RESULT=green, tests_run=40) | skip: worktree 에서 graphify MCP 가 막혀 있다. 공개 이름·매개변수는 그대로고 BreakPlan 의 `==`·`hashCode`·`toString` 만 더했다(A10). caller 는 plan 문서 5절의 import 16곳 기준 | 연차 예산 비교 `leave.length > budget` 을 `>=` 로 바꿈 → 래퍼 red (plan_break_test 5건 실패, 연차 2·1·0일과 음수와 오늘 05-02 사례, 연차 0일 구간에서 List.first 예외). 되돌린 뒤 green 으로 복귀 | - 테스트: test/holiday_planner/core/plan_break_test.dart ← V1, V2 — 케이스 10개 / 경계값 7·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4(breakHints·upcomingClosures) 충족 · unit test/holiday_planner/core/break_hints_test.dart (`breakHints(AC-006 자료)` == `[BreakHint(05-01, 05-05, 5, 2)]`, `upcomingClosures` 가 주말 휴업일을 빼고 오름차순). V5 static 충족 (flutter analyze 0건, GATE_VERIFY_RESULT=green, tests_run=47) | skip: worktree 에서 graphify MCP 가 막혀 있다. 공개 이름·매개변수는 그대로고 BreakHint 의 `==`·`hashCode`·`toString` 만 더했다(A10) | 포함 비교 `run.length >= minDays` 를 `>` 로 바꿈 → 래퍼 red (최소 일수 2 사례와 05-03 에서 잘린 3일 사례 2건 실패). 되돌린 뒤 green 복귀 | - 테스트: test/holiday_planner/core/break_hints_test.dart ← V4 — 케이스 7개 / 경계값 5·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4(입력 검증) 충족 · unit test/holiday_planner/core/validation_test.dart (`parseLeaveDays` 가 '-1'·'26'·'2.5'·'' 에서 null, `validateSignup` TC-023 세 사례). V5 static 충족 (flutter analyze 0건, GATE_VERIFY_RESULT=green, tests_run=59) | skip: worktree 에서 graphify MCP 가 막혀 있다. 공개 이름·매개변수는 그대로 두고 몸통만 채웠다 | 안 돌림: 핵심 판정 변이는 batch 3·4 에서 돌렸다 | - 테스트: test/holiday_planner/core/validation_test.dart ← V4 — 케이스 12개 / 경계값 6·단위 변환 0·판정 순서 1·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 12개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 (리뷰 반영) | V4 유지. 리뷰가 짚은 긴 숫자열 예외를 고쳤다. `parseLeaveDays` 가 `int.parse` 대신 `int.tryParse` 로 받아 정수 범위를 넘는 입력에서 null 을 낸다. GATE_VERIFY_RESULT=green, tests_run=61 | skip: 몸통 한 줄 변경, 시그니처 그대로 | 시험을 먼저 더하고 수정 전 래퍼 red 확인(`정수 범위를 넘는 긴 숫자열은 예외 없이 값이 없다` 1건 실패). 수정 뒤 green | - 테스트: test/holiday_planner/core/validation_test.dart ← V4 — 케이스 1개 추가(누적 13개) / 경계값 1<br>- 테스트 이름: `parseLeaveDays 정수 범위를 넘는 긴 숫자열은 예외 없이 값이 없다` |
| 6 | V5(core 가 package:flutter 를 import 하지 않음) 충족 · unit test/holiday_planner/core/core_purity_test.dart. V5 static 충족 (flutter analyze 0건, GATE_VERIFY_RESULT=green, tests_run=60) | skip: 시험 파일만 더했고 lib 심볼 변경 없음 | 안 돌림: 소스 문자열 검사 시험이라 lib 로직 변이 대상이 아니다 | - 테스트: test/holiday_planner/core/core_purity_test.dart ← V5 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (V5 import 금지 단언이라 다섯 종류 밖, 파일 수 5개 이상 단언으로 빈 통과를 막음)<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V5 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

_N/A_
