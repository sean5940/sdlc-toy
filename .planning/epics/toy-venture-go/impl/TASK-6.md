<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-6
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 결과 화면·휴업일 보정·오류 신고 대화 상자 (UX-toy-venture-go-02·04)

## 판정 요약

- 만드는 것: TASK-5 가 빈 `SizedBox` 로 남긴 `PlanResultPage` 와 `ReportDialog` 의 본문. 추천 연휴 카드 / 휴업일 보정 목록 / 공지 안내와 신고 링크 / 알림 칸(가격 보기 버튼만)을 한 장에 쌓는다. `PlannerApi` 를 결과 화면까지 내리는 `PlannerApiScope`(신규 파일)를 더한다.
- 지금 판정할 것: 무인 모드라 아래 가정으로 진행한다. 승인자가 뒤집을 만한 것만 적는다.
  - A3: `PlannerApiScope` 는 task 2절 추정 영역(파일 2개) 밖의 신규 파일이다. 근거는 task N절 결정이다. `holiday_planner_app.dart` 안에 두면 `planner_home_page` → `plan_result_page` → app 순환 import 가 생겨 별도 파일로 뺐다.
  - A4: 보정 목록의 수업일 줄은 「계산 기간 안 평일 가운데 휴업일도 공휴일도 아닌 날」이다. brief 5.2절은 「수업일 평일」이라고만 적었고 공휴일 평일의 처리는 정하지 않았다. 공휴일은 이미 쉬는 날이라 보정 대상에서 뺐다.
  - A5: 「빼기」 로 뺀 휴업일은 목록에서 사라지지 않고 수업일 줄(「휴업일로 더하기」)로 바뀐다. 되돌릴 길을 남기려는 선택이다. `ClosureOverrides.remove`·`add` 의 상쇄 규칙과 맞는다.
  - TC-toy-venture-go-038(`layout_test.dart`)은 가격 시트 본문(TASK-7)이 있어야 끝까지 간다. 이 task V 에 없다. 결과 화면 구간 (나)까지만 이 task 가 맡는다.
- 남은 위험:
  - 인수 테스트가 `--exclude-tags acceptance` 로 빠지는 로컬 게이트면 V1~V5 의 widget 층이 래퍼에서 안 돌 수 있다. 워커가 첫 실행 로그로 확인한다(5절).
  - 390×844 첫 화면 안에 카드 셋이 들어야 한다(TC-010). 위 링크 줄과 고른 학교 줄이 높아지면 깨진다.
  - 기간이 548일이면 목록이 길다. `SliverList` 로 늦게 그려 막는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 신고의 서버 전송 | UXDR-0002 상류 확인 요청 | 이 task 는 보내지 않는다(non-goal). 상류가 정하면 별도 task |

## 1. 가정·전제

- A1: TASK-5 가 이미 머지돼 `PlannerHomePage` 가 `PlanResultPage(school, leaveDays, today, calendar, store, analytics)` 를 `Navigator.push` 한다. 공개 생성자(ADR-0004 6절)는 바꾸지 않는다. 직접 읽어 확인했다.
- A2: 인수 테스트(`test/acceptance/toy_venture_go/*`)는 이미 있다. 고치지 않는다. 기대하는 Key 와 문구는 4절과 N절에 옮겼다.
- A3~A5: 판정 요약 참조.
- A6: 컨테이너 대안. 결과 화면은 `Navigator.push` 라우트(TASK-5 가 이미 정함. 주소 불변)로 둔다. 모달이나 바텀시트나 화면 안 요소로 만들면 입력 화면의 상태(고른 학교와 연차 글자)를 두고 돌아오는 `Navigator.pop` 흐름과 맞지 않아 뺐다. 신고는 `showDialog`(UXDR-0002 6, brief 5.4절)로 고정이다. 가격은 `showModalBottomSheet`(task 2절)로 고정이다.
- A7: 계산은 `core/` 의 순수 함수 `planBreak` 와 `ClosureOverrides` 를 그대로 쓴다. 규칙을 화면에 다시 쓰지 않는다.
- A8: `store.loadOverrides` 가 비동기라 첫 프레임에는 위쪽 링크와 학교 줄만 있고 다음 프레임부터 카드가 보인다. `pumpAndSettle` 로 끝나는 인수 테스트에는 영향이 없다.
- A9: Dart ^3.13.4 라 `Radio` 의 `groupValue`·`onChanged` 직접 인자가 deprecated 일 수 있다. `RadioGroup<T>` 조상 위에 `RadioListTile(value:)` 를 두는 꼴로 쓴다. analyze 가 다른 안내를 내면 그 안내를 따른다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/ui/plan_result_page.dart` | 수정 | 빈 `SizedBox` 인 `_PlanResultPageState.build` 를 화면 본문으로 채운다. 생성자 필드는 유지 | read |
| `lib/holiday_planner/ui/report_dialog.dart` | 수정 | 빈 `SizedBox` 를 사유 셋과 보내기와 접수 안내와 닫기로 채운다. 생성자 유지 | read |
| `lib/holiday_planner/ui/planner_api_scope.dart` | 신규 | `PlannerApi` 를 내리는 `InheritedWidget`. `AlertSheet(api:)` 에 넘기려고 결과 화면이 읽는다 | read |
| `lib/holiday_planner/ui/holiday_planner_app.dart` | 수정 | `MaterialApp` 을 `PlannerApiScope` 로 감싼다. 공개 생성자와 필드는 유지 | read |

읽기만 한 파일(근거 확인용): `lib/holiday_planner/ui/ux_keys.dart`(02·04 Key 상수 실재 확인) / `lib/holiday_planner/ui/alert_sheet.dart`(생성자 `AlertSheet({api, analytics})`. 본문은 TASK-7) / `lib/holiday_planner/ui/planner_home_page.dart`(push 흐름). qmd codebase 컬렉션은 결과 0건이라 Glob 과 Read 로 실재를 확인했다.

**손대지 말 것**:
- `PlannerHomePage` 의 push·pop 흐름. 「학교·연차 바꾸기」 는 `Navigator.pop` 만 쓴다. 새 라우트를 만들지 않으므로 돌아오면 학교와 연차 칸 글자가 그대로 남는다.
- `alert_sheet.dart` 본문(TASK-7) / `ux_keys.dart` / `analysis_options.yaml`(작업 트리에 이미 변경이 있다. 잠금 집합이라 건드리지 않는다) / 인수 테스트 전부.
- `PlanResultPage` 공개 생성자 6절 시그니처.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면 카드: 바꾸기 링크 / 고른 학교 줄 / 추천 구간 카드 / 학사일정 없음 안내 / `plan_calculated` | `lib/holiday_planner/ui/plan_result_page.dart` | 기존 인수 테스트 `plan_result_test.dart`(TC-006~012) / `analytics_events_test.dart` TC-024 앞부분 / `leave_input_test.dart`(TC-005). 화면 동작 판정이며 테스트 파일이 이미 있어 새로 쓰지 않는다 |
| 2 | 휴업일 보정 목록과 미공개 줄 | `lib/holiday_planner/ui/plan_result_page.dart` | `closure_override_test.dart`(TC-013·014) / TC-011 의 `이후` 줄 / TC-024 뒷부분(보정 뒤에도 한 번) |
| 3 | 공지 안내 / 신고 링크 / `ReportDialog` | `lib/holiday_planner/ui/report_dialog.dart`, `lib/holiday_planner/ui/plan_result_page.dart` | `report_test.dart`(TC-015·016) / TC-025 의 신고 구간 |
| 4 | 알림 칸과 `PlannerApiScope` | `lib/holiday_planner/ui/planner_api_scope.dart`, `lib/holiday_planner/ui/holiday_planner_app.dart`, `lib/holiday_planner/ui/plan_result_page.dart` | `alert_sheet_test.dart` TC-020 의 탭 전 단언(시트 본문은 TASK-7) / 마지막에 래퍼 한 줄 |

검증 명령(전 batch 공통): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go`. 테스트 러너와 analyze 를 직접 부르지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 말고 그 줄을 보고서에 옮겨 끝낸다.

### Batch 설계 요지

**Batch 1** (`plan_result_page.dart`)
- 구조: `Scaffold` → `SafeArea` → `CustomScrollView`. 첫 sliver 는 `SliverToBoxAdapter` 안 `Column` 이고 위에서부터 쌓는다. 가로 폭은 입력 화면처럼 `Center` 와 `ConstrainedBox(maxWidth: 560)` 로 한다.
- 상태: `ClosureOverrides? _overrides` 와 `bool _eventSent`. `initState` 가 `_load()` 를 부른다. `_load` 는 `store.loadOverrides(school.schoolCode)` 를 기다린 뒤 `mounted` 를 보고 `setState` 로 `_overrides` 를 넣는다. 그다음 `_eventSent` 가 false 일 때만 `logEvent(planCalculatedEvent, {...})` 를 보내고 true 로 바꾼다. 매개변수는 정확히 넷이다: `region_code`(`school.officeCode`) / `school_level`(`school.level.name`) / `leave_days` / `max_streak_days`(`plan?.days ?? 0`). 보정 뒤 다시 계산할 때는 보내지 않는다.
- 계산: `closures = _overrides!.apply(widget.calendar.schoolClosures)` 로 보정을 적용한다. `plan = planBreak(today: widget.today, scheduleEnd: widget.calendar.scheduleEnd, holidays: widget.calendar.holidays, schoolClosures: closures, leaveDays: widget.leaveDays)` 는 `build` 안에서 부른다(순수 함수이고 예외가 없다).
- 맨 위: `TextButton`(`toyVentureGo02EditInputsLink`. 「학교·연차 바꾸기」)이 `Navigator.of(context).pop()` 을 부른다. 아래 한 줄 `Text('${school.name} · ${schoolLevelLabel(school.level)}')` 로 고른 학교를 보인다.
- 카드: `plan != null` 이면 `Card` 안에 「함께 쉬는 가장 긴 연휴」 / `Text('<start> ~ <end>, <days>일', key: toyVentureGo02BreakRange)` / 「연차 쓸 날」 / `Text(leaveDates 를 iso 로 바꿔 ', ' 로 이은 값, key: toyVentureGo02LeaveDates)` / `Text('연차 <leaveUsed>일 사용', key: toyVentureGo02LeaveUsed)`. 연차 0일이면 LeaveDates 는 빈 문자열 `Text('')` 를 그대로 둔다(TC-008 이 `data == ''` 를 본다).
- `plan == null` 이면 카드 자리에 `Text('이 학교의 다음 학사일정이 아직 공개되지 않았어요', key: toyVentureGo02NoScheduleMessage)` 만 둔다. 카드 셋과 보정 목록은 만들지 않는다.
- 모든 Key 요소는 파일 안 private `_ux` 헬퍼로 `Semantics(identifier: uxKeyValue(key), container: true, child: ...)` 를 단다. `planner_home_page.dart` 와 같은 꼴을 따로 둔다(`ux_keys.dart` 는 건드리지 않는다). 날짜 글자는 `CalendarDate.toIso()`.
- 390×844: 링크(48dp)와 학교 줄과 카드 네 줄이 844 안에 든다. 카드 안쪽 패딩은 16 이하로 둔다. 위쪽에 안내 문구를 더 넣지 않는다.

**Batch 2** (`plan_result_page.dart`)
- 보정 목록은 `plan != null` 일 때만 만든다. 카드와 공지 아래에 둔다(UXDR-0002 부연 1 순서). `SliverList.builder` 로 줄을 늦게 만든다.
- 줄 만들기: `today` 부터 `scheduleEnd` 까지 하루씩 보며 평일(`!isWeekend`)만 고른다. 그 날이 `closures` 에 있으면 휴업일 줄이다. 없고 `holidays` 에도 없으면 수업일 줄이다. 공휴일이면 건너뛴다(A4). 줄은 `Row[Text(iso), Text('(요일)'), Spacer, 버튼]` 이다. 시험이 `find.text('2027-05-06')` 정확 일치로 줄을 찾으므로 날짜 `Text` 에는 날짜만 담는다. 요일은 별도 `Text` 다. 한 날짜가 두 줄에 나오지 않는다.
- 휴업일 줄 버튼: `TextButton(key: toyVentureGo02ClosureRemoveButton, child: Text('빼기'))`. 수업일 줄 버튼: `TextButton(key: toyVentureGo02ClosureAddButton, child: Text('휴업일로 더하기'))`.
- 누르면 `_apply(date, add)` 를 부른다: `next = add ? o.add(date) : o.remove(date)` 를 `setState` 로 먼저 반영하고 `await store.saveOverrides(school.schoolCode, next)` 를 부른다. `api` 는 부르지 않는다. 기다림 표시도 없다(UXDR-0002 부연 4).
- 목록 끝: `Text('${scheduleEnd.addDays(1).toIso()} 이후')` 와 `Text('학사일정 미공개', key: toyVentureGo02UnpublishedLabel)` 한 줄. 계산에는 넣지 않는 안내다.

**Batch 3** (`report_dialog.dart`, `plan_result_page.dart`)
- 결과 화면: 카드 바로 아래 `Text('학교 공지로 날짜를 확인하세요', key: toyVentureGo02NoticeCheck)` 와 `TextButton(key: toyVentureGo02ReportLink, child: Text('학사일정 오류 신고'))`. `plan == null`(empty) 일 때도 보인다(brief 5.2절 empty). 링크의 `onPressed` 는 `analytics.logEvent(scheduleReportClickEvent)` 를 보낸 뒤 `showDialog<void>(context: context, builder: (_) => const ReportDialog())` 를 부른다.
- `ReportDialog`: `StatefulWidget`이고 상태는 `_Reason? _reason` 과 `bool _submitted` 다. `AlertDialog` 제목은 「학사일정 오류 신고」다. 제출 전 본문은 「무엇이 다른지 하나 골라 주세요」 와 `RadioGroup` 아래 `RadioListTile` 셋(`toyVentureGo04ReasonWrongSchedule` / `ReasonNotFit` / `ReasonOther`. 문구 「학사일정이 틀렸어요」·「추천이 우리 집과 맞지 않아요」·「기타」)이다. 제출 뒤에는 사유 칸 자리에 `Text('신고가 접수됐어요', key: toyVentureGo04ReportDone)` 가 선다.
- 버튼: `TextButton(key: toyVentureGo04ReportCloseButton, child: Text('닫기'))` 가 `Navigator.pop` 을 부른다. `FilledButton(key: toyVentureGo04ReportSubmitButton, child: Text('보내기'))` 의 `onPressed` 는 `_reason == null ? null : () => setState(() => _submitted = true)` 다. 접수 뒤에는 보내기를 없애고 닫기만 남긴다. `ReportDialog` 는 `api` 도 `analytics` 도 받지 않는다. 어디로도 보내지 않는다(UXDR-0002 부연 6).
- 360 폭: 사유 문구가 길면 줄바꿈하도록 `RadioListTile` 을 그대로 쓴다. 고정 폭 `Row` 는 쓰지 않는다(TC-038 (라) 대비).

**Batch 4** (`planner_api_scope.dart`, `holiday_planner_app.dart`, `plan_result_page.dart`)
- `planner_api_scope.dart`: `PlannerApiScope extends InheritedWidget` 에 `final PlannerApi api` 와 `static PlannerApi of(BuildContext)`(`dependOnInheritedWidgetOfExactType` 뒤 assert)를 둔다. `updateShouldNotify` 는 `api != old.api` 다.
- `holiday_planner_app.dart`: `build` 가 `PlannerApiScope(api: api, child: MaterialApp(...))` 를 돌려준다. 필드와 생성자와 `MaterialApp` 인자는 그대로다. `MaterialApp` 이 scope 아래라 push 된 `PlanResultPage` 와 `showModalBottomSheet` 모두 scope 를 읽는다.
- 결과 화면 맨 아래 알림 칸: `Text('학사일정이 바뀌면 알려 드려요', key: toyVentureGo02AlertTitle)` 와 `FilledButton(key: toyVentureGo02PricingOpenButton, child: Text('가격 보기'))`. 탭하면 `showModalBottomSheet<void>(context: context, isScrollControlled: true, builder: (_) => AlertSheet(api: PlannerApiScope.of(context), analytics: widget.analytics))` 를 부른다. scope 는 탭 시점에 읽는다. 알림 칸은 `plan == null` 이어도 보인다.
- 이 batch 뒤에도 `AlertSheet` 본문은 `SizedBox` 다. 가격 시트 단언(TC-020 뒷부분 / 021~023 / 027 다 / 029 나)은 red 이고 TASK-7 에서 닫힌다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `plan_result_test.dart` TC-006(연차 2일 → `2027-05-01 ~ 2027-05-05, 5일` / LeaveDates `2027-05-03, 2027-05-04`) / 007(연차 1일) / 008(연차 0일 LeaveDates `''` 와 `연차 0일 사용`) / 009(연차 5일에도 `연차 2일 사용`) / 010(390×844 에서 세 요소 Rect 가 `Rect.fromLTWH(0,0,390,844)` 안) | TC-toy-venture-go-006·007·008·009·010(widget 층)이 green 이다. BreakRange·LeaveDates·LeaveUsed 문구가 테스트 계획과 같다. 390×844 에서 세 요소의 Rect 가 화면 안에 든다. |
| V2 | 1, 2 | widget | TC-011: 학사일정 끝 2027-05-04 → `find.text('2027-05-05 이후')` 하나와 UnpublishedLabel `학사일정 미공개` 와 BreakRange `... 2027-05-04, 4일`(batch 2). TC-012: scheduleEnd null → NoScheduleMessage `이 학교의 다음 학사일정이 아직 공개되지 않았어요` 와 카드 셋 `findsNothing`(batch 1) | TC-toy-venture-go-011·012(widget 층)가 green 이다. 「2027-05-05 이후」 와 「학사일정 미공개」 가 보인다. 학사일정이 없으면 `NoScheduleMessage` 만 보이고 카드 셋이 없다. |
| V3 | 2 | widget | `closure_override_test.dart` TC-013: 연차 4 에서 `2027-05-06`·`2027-05-07` 줄의 ClosureAddButton 탭 → BreakRange `2027-05-01 ~ 2027-05-09, 9일` / LeaveDates `2027-05-03, 2027-05-04, 2027-05-06, 2027-05-07` / `calendarCalls.length` 불변 / `loadOverrides('7010001').added == {05-06, 05-07}` / 다시 들어와도 9일. TC-014: `2027-05-04` 줄 ClosureRemoveButton → `2027-05-01 ~ 2027-05-03, 3일` 과 `removed == {05-04}` | TC-toy-venture-go-013·014(widget 층)가 green 이다. 보정 버튼으로 결과가 9일·3일 구간으로 바뀐다. 그동안 `fetchCalendar` 호출 수가 늘지 않는다. `store.loadOverrides` 에 보정이 남고, 다시 들어와도 같다. |
| V4 | 3 | widget | `report_test.dart` TC-015: NoticeCheck 안 `학교 공지로 날짜를 확인하세요` 와 ReportLink 안 `학사일정 오류 신고`. TC-016: 링크 탭 → 사유 셋 문구 / 사유 전 보내기 `onPressed == null` 과 ReportDone `findsNothing` / ReasonNotFit 탭 뒤 보내기 → ReportDone 안 `신고가 접수됐어요` / `api.totalCalls` 불변 | TC-toy-venture-go-015·016(widget 층)이 green 이다. 공지 문구와 신고 링크가 보인다. 사유 전 보내기가 `onPressed == null` 이다. 사유를 고르고 보내면 「신고가 접수됐어요」 가 보이고 api 호출이 없다. |
| V5 | 1, 2 | widget | `analytics_events_test.dart` TC-024: `openResult(2)` 뒤 `recorder.named('plan_calculated')` 길이 1 과 매개변수 `{'region_code': 'B10', 'school_level': 'elementary', 'leave_days': 2, 'max_streak_days': 5}` / `2027-05-06` 줄 더하기 뒤에도 길이 1. `leave_input_test.dart` TC-005: 0·25 로 `PlanResultPage findsOneWidget` / EditInputsLink 로 돌아온 뒤 학교와 연차 칸 유지 | TC-toy-venture-go-024(widget 층, EVT-toy-venture-go-02)가 green 이다. `plan_calculated` 가 정확히 `{'region_code': 'B10', 'school_level': 'elementary', 'leave_days': 2, 'max_streak_days': 5}` 로 한 번 나가고 보정 뒤에도 한 번이다. TC-toy-venture-go-005(widget 층)의 0·25 결과 화면과 되돌아오기 단언도 green 이다. |
| V6 | 1, 2, 3, 4 | static | 각 batch 끝 래퍼 안 `flutter analyze` 가 오류·경고 0건. deprecated 안내가 나오면 그 안내대로 맞춘다 | `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |

## 5. 리스크·트레이드오프

- 리스크 1(게이트 범위): 인수 테스트는 `@Tags(['acceptance'])` 라 로컬 필수 게이트에서 빠질 수 있다. 대응: batch 1 첫 실행 때 래퍼 출력에 `plan_result_test.dart` 가 돌았는지 본다. 안 돌았다면 보고서 V 대조 칸에 "acceptance 층 미실행. 래퍼 범위 밖"을 적어 오케스트레이터가 CIC-0005 로 확인하게 한다. 워커는 러너를 직접 부르지 않는다.
- 리스크 2(공용 심볼 fan-in): 고치는 공개 심볼은 `HolidayPlannerApp.build` 와 `PlanResultPage` 내부 State 뿐이다. 공개 생성자와 필드가 그대로라 호환이 깨지지 않는다. 호출자는 `planner_home_page.dart` 1건 / `lib/main_holiday_planner.dart` / 인수 테스트 `harness.dart` 로 5 이하다. graphify skip 사유: worktree 에서 graphify MCP 차단. 이 수치는 읽기와 Grep 으로 얻은 값이라 대조군은 없다.
- 리스크 3(Key 중복): 보정 줄 버튼 Key 가 줄마다 같다. 시험은 줄 안에서 찾으므로 문제없다. `ValueKey` 이고 글로벌 Key 가 아니라 오류도 없다. 줄에 별도 Key 를 줄 때는 접두 `row-` 를 쓴다.
- 리스크 4(비동기): `_load` 가 끝나기 전에 화면이 사라지면 `setState` 가 예외를 낸다. `mounted` 검사로 막는다. 화면당 `plan_calculated` 한 번은 `_eventSent` 가 보장한다.
- 리스크 5(문구): UX 문구는 brief 5.2·5.4절 원문과 한 글자도 다르지 않게 쓴다.
- 트레이드오프: `PlannerApiScope` 는 `api` 하나만 내리는 얇은 `InheritedWidget` 이다. 생성자에 `api` 를 더하면 ADR-0004 6절 시그니처가 바뀐다. TASK-5 호출부와 시험이 모두 흔들려 쓰지 않았다(task N절).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 코드 반영 · widget plan_result_test.dart 미실행(래퍼가 acceptance 태그 제외, satisfied: not-yet) / V2 중 TC-012 부분 같은 사유로 미실행(`이후` 줄은 batch 2) / V5 plan_calculated 코드 반영, analytics_events_test.dart·leave_input_test.dart 미실행 / V6 static 래퍼 analyze green (GATE_VERIFY_RESULT=green, tests_run=217) | skip: worktree 에서 graphify MCP 차단. 공개 심볼 변경 없음(private State 내부만 수정) | 안 돌림: 새 테스트 없음, 기존 인수 테스트가 래퍼에서 빠짐 | 테스트: 새로 쓰지 않음(기존 인수 테스트 plan_result_test.dart 가 판정을 단언. 순수 함수 planBreak 는 core 에 이미 있어 화면은 그 결과를 표시만 한다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 `이후`·미공개 줄 코드 반영 · widget plan_result_test.dart 미실행(래퍼가 acceptance 태그 제외, satisfied: not-yet) / V3 보정 목록·버튼 코드 반영 · widget closure_override_test.dart 미실행(같은 사유, not-yet) / V5 보정 뒤 이벤트는 `_eventSent` 로 한 번, analytics_events_test.dart 미실행(not-yet) / V6 static 래퍼 analyze green (GATE_VERIFY_RESULT=green, tests_run=217) | skip: worktree 에서 graphify MCP 차단. 공개 심볼 변경 없음(private State 내부만 수정) | 안 돌림: 새 테스트 없음, 기존 인수 테스트가 래퍼에서 빠짐 | 테스트: 새로 쓰지 않음(기존 인수 테스트 closure_override_test.dart 가 판정을 단언. 줄 구성 판정은 화면 안 평일·공휴일 걸러내기이며 인수 테스트가 소유)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 후속 | batch 2 후속: 360 폭 넘침 수정. 휴업일 보정 줄이 360 논리 픽셀 너비에서 2픽셀 넘쳐(TC-toy-venture-go-038) 요일 Text 를 Spacer 대신 Expanded(말줄임)로 바꿨다. 날짜 Text 와 버튼은 같은 Row 에 남겨 tapInRow 탐색은 그대로다 | skip: 공개 심볼 변경 없음(private 메서드 내부) | 안 돌림: 새 테스트 없음 | 테스트: 새로 쓰지 않음(기존 인수 테스트 layout_test.dart 가 단언)<br>주석 문체: 주석 추가 0건 |
| 3 | V4 공지 문구·신고 링크·ReportDialog 코드 반영 · widget report_test.dart 미실행(래퍼가 acceptance 태그 제외, satisfied: not-yet) / V6 static 래퍼 analyze green (GATE_VERIFY_RESULT=green, tests_run=217) | skip: worktree 에서 graphify MCP 차단. 공개 심볼 변경 없음(ReportDialog 생성자 유지, 본문만 채움) | 안 돌림: 새 테스트 없음, 기존 인수 테스트가 래퍼에서 빠짐 | 테스트: 새로 쓰지 않음(기존 인수 테스트 report_test.dart 가 사유 선택 전 보내기 비활성 판정을 단언. 판정은 `_reason == null` 한 줄이라 추출할 순수 함수가 없다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 알림 칸(AlertTitle·PricingOpenButton)·PlannerApiScope 코드 반영 · widget alert_sheet_test.dart TC-020 탭 전 단언 미실행(래퍼가 acceptance 태그 제외, satisfied: not-yet) / V6 static 래퍼 analyze green (GATE_VERIFY_RESULT=green, tests_run=217) | skip: worktree 에서 graphify MCP 차단. 신규 PlannerApiScope 추가와 HolidayPlannerApp.build 내부만 변경, 공개 생성자·필드 유지 | 안 돌림: 새 테스트 없음, 기존 인수 테스트가 래퍼에서 빠짐 | 테스트: 새로 쓰지 않음(기존 인수 테스트 alert_sheet_test.dart 가 단언. 판정 로직 없이 위젯 배치와 시트 열기뿐)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 테스트 계약: `harness.dart` 의 `tapInRow`/`keyInRowOf` 는 `find.text('<iso>')` 정확 일치로 줄을 찾는다. 그 줄 조상 가운데 대상 Key 를 자손으로 가진 가장 가까운 조상 안의 버튼을 탭한다. 따라서 날짜 `Text` 는 줄마다 하나여야 하고 줄 위젯 안에 Add/Remove 버튼이 있어야 한다. `buttonOf` 는 `ButtonStyleButton` 을 요구하므로 `ReportSubmitButton` 은 `FilledButton` 이다(`GestureDetector` 금지).
- `openResult` 는 `store.saveSchool(school)` 뒤 앱을 띄우고 `LeaveDaysInput` 과 `CalculateButton` 을 쓴다. `today` 는 harness 의 `2027-05-01` 이다.
- 이 task 로 green 이 되지 않는 것: 알림 시트 본문 시험(TC-020 뒷부분~023 / 027 다 / 029 나 / 038 (다)(라))은 TASK-7 몫이다. `driveSixEventFlow` 의 `pricing_view` 이후 이벤트도 같다(TC-025 전체는 TASK-7 뒤 green).
