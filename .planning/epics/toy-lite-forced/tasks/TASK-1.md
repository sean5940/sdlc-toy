<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-27
last-reviewed: 2026-10-27
status: todo
epic-key: toy-lite-forced
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-lite-forced-002]
tested-by: [TC-toy-lite-forced-002, TC-toy-lite-forced-003]
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 휴관 날짜 계산과 번들 공휴일 목록

## 1. 목적

ADR-0003 2절의 정기 휴관 규칙과 공휴일 휴관을 위젯 없는 순수 함수 `closureDaysInMonth` 로 구현하고 번들 공휴일 목록 `bundledHolidayIsoDates` 를 출처대로 채운다.

- 연결되는 brief 능력 (Capability): REQ-toy-lite-forced-002(고른 도서관의 이번 달 휴관일). 화면 표시는 TASK-2 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 도서관과 연·월을 주면 그 달 휴관일 집합을 얻는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `lib/closure_calendar/closure_dates.dart`, `lib/closure_calendar/holidays.dart`, 필요하면 `lib/closure_calendar/library.dart` 의 규칙 표 값 확인. 단위 시험 `test/closure_calendar/closure_dates_test.dart`(acceptance 태그 없음).
- 명시적 제외 (non-goals): 화면·이벤트·웹 파일(TASK-2), 이전·다음 달 이동, 임시 휴관, 2028년 이후 공휴일, 목록 밖 해 안내 문구.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ADR-0003 6절 공개 시그니처(이름·매개변수·기본값), `test/acceptance/` 의 인수 테스트(고치지 않는다), `lib/main.dart`.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: 공휴일 값의 출처 「관공서의 공휴일에 관한 규정」 과 한국천문연구원 특일 정보(ADR-0003 2절).

## 4. 검증 기준

- [ ] V1: 단위 시험(`test/closure_calendar/closure_dates_test.dart`, unit 층, 로컬 게이트가 돌린다)이 2026년 11월 정기 휴관을 단언한다: doksan `{2, 16}`, gasan `{9, 23}`, geumnarae `{29}`(마지막 일요일), siheung `{6, 20}`. 「첫째」 를 그 달 1일 이후 처음 오는 그 요일로 센다.
- [ ] V2: `bundledHolidayIsoDates` 가 2026·2027년 법정공휴일과 대체공휴일을 `'YYYY-MM-DD'` 로 담고 `'2026-12-25'` 를 포함한다. 해마다 날짜 줄 옆이나 묶음 머리에 출처 주석이 있다. 단위 시험이 `closureDaysInMonth(doksan, 2026, 12) == {7, 21, 25}`, `closureDaysInMonth(gasan, 2026, 12) == {14, 25, 28}` 를 단언한다.
- [ ] V3: 단위 시험이 목록 밖 해와 경계를 단언한다: `closureDaysInMonth(doksan, 2028, 1) == {3, 17}`(공휴일 휴관 없음), `closesOnHolidays: false` 인 `Library` 는 holidays 날짜를 넣지 않는다, 주입한 `holidays:` 집합이 기본 목록 대신 쓰인다, 2026·2027 의 1~12월 모든 도서관 호출이 예외 없이 1..말일 안의 값만 돌려준다.
- [ ] V4: 로컬 게이트 `flutter analyze`(No issues found!)와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이다(CIC-0001·CIC-0002 와 같은 명령).
- [ ] V5: widget 층 인수 시험 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 에서 TC-toy-lite-forced-002 의 `closureDaysInMonth(geumcheonLibraries[0], 2026, 11)` 단언이 통과한다. TC-toy-lite-forced-002·003 의 화면 단언은 TASK-2 가 끝나야 green 이라 이 task 에서는 TC 별 테스트 수만 진입 웨이브 기록과 같으면 된다(뒤 task 와 나눈 TC). 인수 시험 파일은 바뀌지 않는다.

## N. Notes

_N/A_
