---
doc-type: task-context
created: 2026-11-01
last-reviewed: 2026-11-01
status: active
epic-key: toy-venture-go
task-id: TASK-11
input-docs:
  - .planning/epics/toy-venture-go/brief.md
related:
  - .planning/epics/toy-venture-go/tasks/TASK-11.md
  - .planning/epics/toy-venture-go/tasks/TASK-12.md
  - .planning/epics/toy-venture-go/tasks/TASK-13.md
  - .planning/epics/toy-venture-go/tasks/TASK-14.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-11~14 맥락: S3 재실행(UXDR-0004, ADR-0004 2절 부연 17~19)에서 바뀐 것

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 S3 재실행에서 바뀐 부분만 옮긴 사본이다. 정본은 Product 의 ADR-0004(brief 4절 승인 blob `6dc17095`), UXDR-0004(`f002c81b`), 테스트 계획(`1bd13785`)이다.

`context/TASK-0a.md`·`context/TASK-0b.md` 는 첫 S4a(2026-10-28) 때의 사본이다. 그 뒤 ADR-0004 6절과 테스트 계획이 아래만큼 바뀌었고 나머지는 같다. 두 파일과 이 파일이 다르면 이 파일이 새 판이다.

## 1. 결정 요지 (ADR-0004 2절 부연 17~19)

- 부연 17 시각 토큰: Product 루트 `DESIGN.md` 의 색 여섯 역할·글자 크기·여백·반경을 `lib/holiday_planner/ui/theme.dart` 한 파일에 상수와 `ThemeData` 로 옮긴다. `colors-dark` 는 따로 다크 테마로 옮기고 기기 설정을 따른다. 화면 위젯은 `Theme.of(context)` 와 이 파일의 상수만 쓰고 색 리터럴을 두지 않는다(ui_lint `raw_color`. 이 파일은 테마 파일이라 검사 대상 밖이다). 그림자는 0(`elevation: 0`)이다. 머리글은 높이 56 의 `AppBar(title: Text('가족 연휴 계산기'))` 다.
- 부연 18 글꼴: Pretendard Regular(400)·Bold(700) 두 파일을 앱 자산(`assets/fonts/`, `pubspec.yaml` 의 `fonts:` 가족 이름 `Pretendard`)으로 넣고 테마의 `fontFamily` 로 쓴다. 한글 글리프를 이 글꼴이 덮어 Flutter web 이 대체 글꼴을 외부에서 받지 않게 한다. 라이선스는 SIL OFL 1.1 이고 라이선스 파일을 같은 디렉토리에 둔다. 날짜·일수 숫자는 `FontFeature.tabularFigures()` 로 맞춘다.
- 부연 19 날짜 칸 띠: 띠는 추천 구간 시작일부터 7칸씩 줄을 쌓는다. 줄 수는 `ceil(days / 7)` 이고 칸 날짜는 순수 함수 `stripDates(plan, scheduleEnd)` 가 정한다. 9일 구간은 두 줄(14칸)이고 구간 밖 칸은 막대 없이 그린다. 계산 기간 뒤 날짜(scheduleEnd 다음 날부터)는 종류를 알 수 없어 글자 없는 빈 칸으로 둔다(「수업」 으로 잘못 보이지 않게, 새 문구를 더하지 않는다). 줄마다 7칸을 `Expanded` 로 나눠 화면 폭을 넘지 않으므로 360px 에서 가로 넘침이 없다(NFR-toy-venture-go-02). 가로 스크롤은 쓰지 않는다(AC-toy-venture-go-010 의 한 화면 표시를 지키려 칸을 숨기지 않는다). 칸의 종류 글자는 `dayKind` 가 정한다(공휴일이 주말이면 「공휴일」). 띠의 글자에는 Key 를 달지 않고 시험은 `break_range`·`leave_dates`·`leave_used` 로 한다. plan 이 null 이면 띠를 그리지 않는다(empty 상태).

UXDR-0004 결정 원문은 brief 5.7절에 있다. 화면별 띠 문구는 brief 5.2절(UX-toy-venture-go-02 default 둘째 불릿)이고 문구 표에 더한 글자는 아래다.

| 자리 | 문구 |
|---|---|
| 날짜 칸 요일 | 월·화·수·목·금·토·일 가운데 하나(`koreanWeekdayLabel`) |
| 날짜 칸 종류 | 주말 / 휴업 / 공휴일 / 수업 |
| 날짜 칸 연차 표시 | 연차 |
| 띠 막대 | 함께 쉬는 <N>일 (AC-006 자료면 「함께 쉬는 5일」) |
| 추천 연휴 제목 | 함께 쉬는 가장 긴 연휴 |
| 연차 날짜 이름 | 연차 쓸 날 |

## 2. 바뀐 공개 API 시그니처 (ADR-0004 6절 원문 발췌)

```text
lib/holiday_planner/core/break_planner.dart   (더한 것)
  enum DayKind { weekend, holiday, closure, school }   // 날짜 칸 글자 '주말'·'공휴일'·'휴업'·'수업'
  DayKind dayKind(CalendarDate date, {required Set<CalendarDate> holidays, required Set<CalendarDate> schoolClosures})
  // 공휴일이면 holiday(주말이어도), 아니면 토·일이면 weekend, 아니면 학교 휴업일이면 closure, 아니면 school
  List<CalendarDate?> stripDates(BreakPlan plan, CalendarDate? scheduleEnd)
  // 날짜 칸 띠의 칸. plan.start 부터 ceil(days / 7) * 7 칸. scheduleEnd 뒤 날짜 자리는 null(빈 칸)
  // 예(AC-toy-venture-go-006 자료, scheduleEnd 05-09): 5일 구간 → 05-01..05-07 일곱 칸, null 없음.
  //   AC-toy-venture-go-013 의 9일 구간 → 05-01..05-14 열네 칸, 05-10..05-14 자리는 null

lib/holiday_planner/ui/theme.dart                  // 2절 부연 17·18. DESIGN.md 토큰을 옮긴 테마 파일(ui_lint 검사 밖)
  import 'package:flutter/material.dart';
  abstract final class PlannerColors   // DESIGN.md 색 역할 여섯. 값은 DESIGN.md 의 hex 그대로
    static const Color paper; static const Color raised; static const Color ink
    static const Color inkMuted; static const Color action; static const Color holiday
  const String plannerFontFamily = 'Pretendard'
  abstract final class PlannerDarkColors   // DESIGN.md colors-dark 여섯. 이름은 PlannerColors 와 같다
  ThemeData buildPlannerTheme()       // colorScheme(primary action, error holiday, surface paper), fontFamily,
                                      // 반경 8/4, elevation 0, AppBar 높이 56
  ThemeData buildPlannerDarkTheme()   // 같은 꼴에 PlannerDarkColors

lib/holiday_planner/ui/holiday_planner_app.dart   (바뀐 것)
    // MaterialApp(title: '가족 연휴 계산기', theme: buildPlannerTheme(), darkTheme: buildPlannerDarkTheme(),
    //   home: PlannerHomePage(...)).

lib/holiday_planner/ui/plan_result_page.dart      (더한 줄)
  // 날짜 칸 띠(2절 부연 19): stripDates 의 칸을 7칸씩 Row 로 쌓고 칸마다 요일·날짜 숫자·dayKind 글자, 연차 날 아래 Text('연차'),
  //   추천 구간 칸 아래 막대 Text('함께 쉬는 <N>일'). Key 없음
  // plan == null 이면 위 셋·날짜 칸 띠·보정 목록 대신 Text(key toyVentureGo02NoScheduleMessage)
```

## 3. DESIGN.md 토큰 값

S4a 입력 사본에 Product `DESIGN.md`(brief 4절 blob `d9c23c40`)가 들지 않아 값 전체를 옮기지 못했다. 승인된 UXDR-0004 1절·부연과 ADR-0004 부연 17 에 적힌 값만 아래에 옮긴다.

| 토큰 | 값 | 출처 |
|---|---|---|
| paper(바탕) | `#FFFFFF` | UXDR-0004 1절 |
| action(주 행동) | `#1F4FA3` | UXDR-0004 1절 |
| holiday(휴일 빨강, 오류 글자) | `#C62828` | UXDR-0004 1절 |
| raised·ink·inkMuted | TBD: DESIGN.md 값이 S4a 입력에 없다 | DESIGN.md |
| colors-dark 여섯 | TBD: DESIGN.md 값이 S4a 입력에 없다 | DESIGN.md |
| 글자 크기·여백 단계 | TBD: DESIGN.md 값이 S4a 입력에 없다 | DESIGN.md |
| 반경 | 8(카드·버튼)·4(작은 요소) | UXDR-0004 1절, ADR 6절 |
| 그림자 | 0(`elevation: 0`) | ADR 부연 17 |
| 머리글 | 높이 56, 「가족 연휴 계산기」 | UXDR-0004 부연 4 |
| 서체 | Pretendard 400·700 한 가족 | ADR 부연 18 |

TBD 값은 TASK-13 이 정본 DESIGN.md 에서 옮긴다. 워커가 DESIGN.md 를 읽을 수 없으면 값을 지어내지 말고 TASK-13 을 blocked 로 두고 재개 조건에 「DESIGN.md 토큰 사본을 이 파일 3절에 채움」 을 적는다.

UXDR-0004 부연 1·2 의 쓰임:

- 오류 문구는 holiday 글자색에 raised 면, 연결 끊김은 ink 글자에 raised 면이다(문장도 다르다).
- 화면마다 주 버튼(action 칠) 하나: 01 「계산하기」, 03 「사전 등록하기」, 04 「보내기」. 02 의 「가격 보기」 와 03 의 「구매하기」 는 보조 버튼이다. 05(서버 HTML)는 이 테마 범위 밖이다(ADR 부연 17 은 Flutter 테마만 정한다).

## 4. 바뀐 TC (테스트 계획 2·3절 원문)

TC ID·링크 줄·다른 TC 는 바뀌지 않았다. 아래 셋만 관측이 늘었다. 굵게 적은 문장이 새로 더해진 부분이다.

### TC-toy-venture-go-011 학사일정 자료 뒤 날짜는 미공개로 표시하고 계산에서 뺀다
verifies: AC-toy-venture-go-011; oracle: widget

- 게이트: CIC-0005, `plan_result_test.dart`
- 전제: `calendar = PlannerCalendar(scheduleEnd: 2027-05-04, schoolClosures: {05-03, 05-04}, holidays: {05-05, 05-09})`.
- 동작: `openResult(2, calendar: ...)`.
- 관측 결과: `find.text('2027-05-05 이후')` 가 `findsOneWidget`, `toyVentureGo02UnpublishedLabel` 의 `data` 가 `'학사일정 미공개'`. `toyVentureGo02BreakRange` 가 `'2027-05-01 ~ 2027-05-04, 4일'`. `planBreak(scheduleEnd: 05-04, holidays: {05-05, 05-09}, ..., leaveDays: 25)` 의 `end` 도 05-04 를 넘지 않는다. **날짜 칸 띠(ADR-0004 2절 부연 19)도 계산 기간 뒤를 휴일이나 수업으로 그리지 않는다: 그 4일 구간의 `stripDates(plan, 2027-05-04)` 가 일곱 칸 `[05-01, 05-02, 05-03, 05-04, null, null, null]` 이다. 함께 `dayKind` 가 05-01·05-02 에 weekend, 05-03 에 closure, 05-09(일요일 공휴일)에 holiday 다.**

### TC-toy-venture-go-013 휴업일 둘을 더하면 9일 구간으로 바뀌고 다시 들어와도 남는다
verifies: AC-toy-venture-go-013; oracle: widget

- 게이트: CIC-0005, `closure_override_test.dart`
- 동작: `openResult(4)`. 결과를 본 뒤 `'2027-05-06'` 줄과 `'2027-05-07'` 줄의 `toyVentureGo02ClosureAddButton` 을 차례로 탭하고 `pumpAndSettle`. 그다음 다시 들어와(1절 공통 준비) `openResult(4)` 를 다시 한다.
- 관측 결과: 처음 `toyVentureGo02BreakRange` 가 `'2027-05-01 ~ 2027-05-05, 5일'`. 두 날을 더한 뒤 `'2027-05-01 ~ 2027-05-09, 9일'`, `toyVentureGo02LeaveDates` 가 `'2027-05-03, 2027-05-04, 2027-05-06, 2027-05-07'`, 보정 동안 `fakeApi.fetchCalendar` 호출 수가 늘지 않는다. `await store.loadOverrides('7010001')` 의 `added` 가 {05-06, 05-07}. 다시 들어와 계산한 결과도 `'2027-05-01 ~ 2027-05-09, 9일'` 이다. **7일 넘는 구간의 띠(UXDR-0004 Negative, ADR-0004 2절 부연 19)는 칸을 숨기지 않는다: 9일 구간의 `stripDates(plan, 2027-05-09)` 가 열네 칸이고 앞 아홉 칸이 05-01~05-09, 뒤 다섯 칸이 null 이다. 보정 뒤 화면에 `find.text('함께 쉬는 9일')` 이 `findsOneWidget` 이다.**

### TC-toy-venture-go-038 360 논리 픽셀 너비에서 화면 넷이 넘치지 않는다
verifies: NFR-toy-venture-go-02; oracle: widget

- 게이트: CIC-0005, `layout_test.dart`
- 측정 방법: `physicalSize = const Size(360, 800)`·`devicePixelRatio = 1.0` 으로 두고 (가) TC-001 의 검색 결과 상태, (나) `openResult(2)`, (다) 그 위에서 가격 보기를 연 상태, (라) 신고 대화 상자를 연 상태, **(마) `openResult(4)` 뒤 05-06·05-07 을 휴업일로 더해 날짜 칸 띠가 두 줄(9일 구간)이 된 상태**마다 `pumpAndSettle` 한다.
- 기준값: 각 상태 뒤 `tester.takeException()` 이 null 이다(RenderFlex 넘침 오류가 없다). 브라우저의 `scrollWidth` 는 TC-032 가 본다.

테스트 계획의 다른 결정(이번 판 N절):

- 띠는 AC 가 직접 요구하지 않아 새 TC 를 두지 않고 닿는 AC·NFR 의 TC 에 관측을 더했다.
- 테마 파일(부연 17·18)은 AC·NFR 이 없어 TC 로 덮지 않는다.
- `baseline: green` 을 단 TC 는 여전히 없다.

## 5. 배포 대상 (ADR-0004 7절 「배포 대상 충돌」, N절 상류 확인 요청 둘째)

같은 venture 의 다음 반복 ADR-0005 가 Source 루트 `firebase.json` 을 Next.js 산출물(`apps/holiday-planner-web/out`)로 바꿨다. 어느 쪽을 배포 대상으로 둘지는 상류 답을 기다린다. 답 전에는 이 에픽의 S6 를 다시 돌리지 않는다. 그래서 TASK-11~14 는 `firebase.json`·`tool/build_holiday_planner_web.sh`·`web_holiday_planner/`·`Dockerfile.holiday_planner_server` 를 건드리지 않는다(ADR N절 선택지 (가) 와 같은 범위).
