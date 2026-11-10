<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: toy-lite-forced
task-id: TASK-1
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/tasks/TASK-1.md
  - .planning/epics/toy-lite-forced/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 휴관 날짜 계산과 번들 공휴일 목록

## 판정 요약

- 만드는 것: `closureDaysInMonth` 의 정기 휴관(N째·마지막 요일)과 공휴일 휴관 계산, `bundledHolidayIsoDates` 의 2026·2027 법정공휴일·대체공휴일 값과 출처 주석, 단위 시험 `test/closure_calendar/closure_dates_test.dart`.
- 지금 판정할 것: 공휴일 목록의 두 경계. (1) 2026-06-03 전국동시지방선거일을 넣었다(규정 제2조 제10호의 임기만료 선거일). (2) 제헌절(7월 17일)과 근로자의 날(5월 1일)은 넣지 않았다. 제헌절 공휴일 재지정은 시행을 확인하지 못했고 근로자의 날은 관공서 공휴일이 아니다.
- 남은 위험: 공휴일 값은 네트워크 없이 손으로 옮겼다. 음력 날짜(설·추석·부처님오신날)와 대체공휴일 요일은 손으로 검산했지만 한국천문연구원 원문과 글자 대조는 못 했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 공휴일 목록을 한국천문연구원 특일 정보 원문과 대조 | 리뷰어 | `holidays.dart` 의 날짜 40개(2026년 20개·2027년 20개)를 월력요항과 견준다(특히 2026-06-03 선거일·제헌절 제외) |

## 1. 가정·전제

- A1: 시그니처 정본은 context/TASK-0a.md 1절(ADR-0003 6절)이다. 이름·매개변수·기본값은 바꾸지 않는다.
- A2: 「N째 X요일」 은 그 달 1일 이후 처음 오는 X요일을 첫째로 센다(context/TASK-1.md 1절). 다섯째처럼 그 달을 넘는 값은 버린다.
- A3: `month` 가 1..12 밖이면 빈 집합을 돌려준다. 예외를 던지지 않는다는 ADR 문장을 지키는 가장 단순한 선택이다.
- A4: `holidays` 의 값 가운데 `'YYYY-MM-'` 접두가 맞지 않거나 일이 말일을 넘는 값은 건너뛴다.
- A5: 2026-06-03 지방선거일은 「관공서의 공휴일에 관한 규정」 제2조 제10호(공직선거법상 임기만료에 의한 선거의 선거일)에 해당해 법정공휴일로 넣었다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/closure_calendar/closure_dates.dart` | 수정 | 스텁 본문을 정기 휴관·공휴일 계산으로 바꾼다 | read |
| `lib/closure_calendar/holidays.dart` | 수정 | `bundledHolidayIsoDates` 에 2026·2027 날짜와 출처 주석 | read |
| `test/closure_calendar/closure_dates_test.dart` | 신규 | V1·V2·V3 단위 시험 | - |

`library.dart` 의 규칙 표 값은 context/TASK-0a.md 2절과 같아 고치지 않았다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 휴관 날짜 계산과 번들 공휴일 | 위 세 파일 | 게이트 래퍼 green, 인수 시험의 TC-002 순수 함수 단언 success |

변경이 200줄 안팎이고 계산과 그 시험이 한 책임이라 batch 하나로 둔다. 결함 종류는 경계값(첫째 세기·말일)과 판정 순서(closesOnHolidays·주입 집합)다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | unit | 2026년 11월 네 곳 정기 휴관 |
| V2 | 1 | unit | 목록 형식·2026-12-25 포함, 12월 독산·가산 |
| V3 | 1 | unit | 2028년 1월, closesOnHolidays false, 주입 집합, 2026·2027 전수 범위 |
| V4 | 1 | static·unit | 게이트 래퍼 |
| V5 | 1 | widget | 인수 시험 명령의 TC-002 순수 함수 단언 |

## 5. 리스크·트레이드오프

- 리스크: 공휴일 값 오기. 대응: 요일을 손으로 검산했고 미결 사안 표에 원문 대조를 올렸다.
- 트레이드오프: 공휴일 날짜를 문자열 접두로 거른다. `DateTime.parse` 보다 단순하고 잘못된 값에서도 예외가 나지 않는다.
- graphify skip 사유: 기존 공개 심볼의 시그니처를 바꾸지 않았고 본문만 채웠다. 호출자는 인수 시험과 TASK-2 화면뿐이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3 충족 · unit closure_dates_test.dart 13개 green(리뷰 권고로 말일이 일요일인 달·1..12 밖 달 두 건을 더함). V4 충족 · gate_verify.sh GATE_VERIFY_RESULT=green(tests_run=14, skipped=0, analyze ok). V5 충족 · `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 에서 「TC-toy-lite-forced-002 독산도서관의 2026년 11월 휴관일은 2일과 16일이다」(testID 21) success. 화면 단언(TC-002 두 개·TC-003)은 TASK-2 몫이라 red. 인수 시험 파일은 바꾸지 않아 TC 별 테스트 수(TC-002 셋·TC-003 하나)가 그대로다 | skip: 시그니처 변경 없음, 본문만 채움 | 돌림: 첫째 계산에 「1일이 일요일인 달은 한 주 미룸」 변이를 Edit 로 넣자 V1 시험 셋(독산·가산·시흥)이 red(예: 시흥 Expected {6, 20} Actual {13, 27}). 되돌린 뒤 트리 해시가 처음 green 과 같다(52b72bd) | 테스트: test/closure_calendar/closure_dates_test.dart ← V1·V2·V3 — 케이스 13개 / 경계값 10·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

_N/A_
