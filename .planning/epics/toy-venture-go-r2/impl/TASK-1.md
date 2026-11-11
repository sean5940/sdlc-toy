<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-1
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 날짜·학교 값과 연휴 계산 규칙·입력 검사 (순수 TypeScript)

## 판정 요약

- 만드는 것: `apps/holiday-planner-web/src/core/` 스텁 다섯 파일(`calendarDate`·`school`·`plannerCalendar`·`breakPlanner`·`validation`)의 몸통을 구현하고 같은 디렉토리에 단위 시험 다섯 개(`*.test.ts`)를 둔다. UI task 가 아니다(화면 없음). 공개 시그니처는 `context/TASK-0a.md` 2절 그대로 두며 `react`·`next`·DOM 전역을 import 하지 않는다.
- 지금 판정할 것: 없음. 규칙 모호점(A2~A8)은 무인 모드의 관습적 선택이고 1절에 적었다. task V·brief·ADR 사본과 어긋나는 결정은 없다.
- 남은 위험: (1) 래퍼 게이트는 acceptance 를 빼므로 V2 는 파일을 지정해 따로 돌려야 한다. 같은 TC 의 화면 단언은 TASK-6 까지 red 라 파일 전체 green 으로는 확인되지 않아 실패 지점으로 가른다(4절). (2) `breakPlanner.ts` 가 200줄을 넘기면 batch 3 을 둘로 쪼갠다. (3) A3(`dayKind` 우선순위)와 A5(방학 묶음 경계)는 ADR 이 글로 정하지 않은 해석이다. TASK-8 의 안내 페이지 문구와 맞는지 그 task 에서 한 번 대조가 필요하다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 날짜는 `IsoDate`(`'YYYY-MM-DD'`) 문자열이다. 날짜 산술은 `Date.UTC` 위에서 일 단위 정수로 한다. 시간대·`Intl`·로컬 `Date` 접근자를 쓰지 않는다. `todayInSeoul(now = new Date())` 는 `now.getTime() + 9h` 를 UTC 로 읽어 날짜 부분을 돌려준다(Asia/Seoul 은 DST 없음).
- A2: `isIsoDate` 는 `^\d{4}-\d{2}-\d{2}$` 에 더해 실재하는 달력 날짜인지(`2027-02-30` 불가)까지 본다. 형식이 틀린 입력을 받은 헬퍼는 던지지 않는다. `addDays` 는 `''` 를 돌려주고 `daysBetween`·`weekdayOf` 는 `NaN`, `isWeekend` 는 `false`, `koreanWeekday*` 는 `''` 를 돌려준다. 단위 시험이 이 값을 고정한다.
- A3: `dayKind` 우선순위는 공휴일 > 주말 > 휴업일 > `'school'` 이다. `holidays` 에 있으면 주말이어도 `'holiday'` 다(6절 주석). 주말이거나 공휴일인 날과 겹친 휴업일은 연차가 필요 없는 날이라 `'closure'` 로 표시하지 않는다. 계산 기간 밖 날짜도 같은 규칙으로 답한다.
- A4: `planBreak` 규칙(ADR 부연 6, task 2절). 부모 휴일 = 토·일 ∪ `holidays`. 아이 휴일 = 부모 휴일 ∪ `schoolClosures`. 연차 필요일 = 아이 휴일이면서 부모 휴일이 아닌 날. 계산 기간은 [today, scheduleEnd]. `scheduleEnd` 가 `null` 이거나 today 보다 앞서거나 today·scheduleEnd 가 `isIsoDate` 를 통과하지 못하면 `null`. 후보는 기간 안에서 아이 휴일만 이어진 구간의 모든 부분 연속 구간(윈도)이다. 그중 연차 필요일 수가 `leaveDays` 이하인 가장 긴 것을 고르고 같은 길이면 시작일이 이른 것을 고른다(ADR 문구 그대로 연휴가 한도보다 많은 연차를 요구하면 한도 안에 드는 가장 긴 부분을 고른다). 후보가 하나도 없으면(기간에 아이 휴일이 없음) `null`. `leaveDates` 는 선택한 윈도의 연차 필요일(오름차순). `leaveDays` 가 음수·`NaN`·무한대면 `null` 이고 소수는 내림한다. 어떤 입력에도 던지지 않는다.
- A5: `closureEntries` 규칙(ADR 부연 5). 계산 기간 안의 `schoolClosures` 중 평일 휴업일(주말도 공휴일도 아닌 날)만 대상이다. 오름차순으로 훑어 이웃한 평일 휴업일 둘 사이의 날이 모두 주말·공휴일이면 같은 묶음이다(수업일이 하나라도 끼면 끊긴다). 묶음의 평일 휴업일이 5개 이상이면 `{ kind: 'vacation', start: 묶음 첫 평일 휴업일, end: 묶음 마지막 평일 휴업일 }` 한 개를 낸다. 5개 미만이면 평일 휴업일마다 `{ kind: 'closure', date }` 를 낸다. 주말·공휴일에 겹친 휴업일은 줄을 만들지 않고 방학 `start`/`end` 로도 쓰지 않는다. 결과는 시작일 오름차순이고 기간이 비면 `[]`. 입력에 중복 날짜가 있어도 한 번만 센다.
- A6: `breakHints` 는 기간 안에서 아이 휴일만 이어진 최대 구간(부분 구간이 아님)마다 `{ start, end, days, leaveNeeded }` 를 낸다. `days >= minDays`(기본 3)인 것만 시작일 순으로 담는다. `leaveNeeded` 는 그 구간의 연차 필요일 수다. 기간이 비면 `[]`. 첫 구간은 today 에서 잘리고 마지막은 `scheduleEnd` 에서 잘린다.
- A7: `normalizeSearchQuery` 는 `/\s/g` 를 전부 제거한다. `isSearchableQuery` 는 제거한 값의 코드 포인트 길이가 `minSearchLength` 이상인지 본다. `parseLeaveDays` 는 앞뒤 공백을 뗀 값이 `^\d+$` 이고 0~25 이면 그 정수를 돌려주고(앞자리 0 허용 `'02'` → 2) 그 외에는 `null` 이다. `validateSignup` 은 `['consent_missing', 'invalid_email']` 순서로 해당하는 것만 담는다. 이메일은 `^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$` 를 통과해야 한다(공백 없는 로컬부 · 도메인에 점 하나 이상 · 빈 레이블 없음). 값을 trim 하지 않는다. 앞뒤 공백이 낀 이메일은 `invalid_email` 이다. 화면이 trim 할지는 TASK-6 이 정한다.
- A8: `schoolFromJson` 은 객체이며 `schoolCode`·`officeCode`·`officeName`·`name` 이 비지 않은 문자열이고 `level` 이 세 값 중 하나일 때만 `School` 을 만든다(여분 키는 버린다). 아니면 `Error`. `calendarFromJson` 은 객체이며 `schoolClosures`·`holidays` 가 `isIsoDate` 문자열 배열이고 `scheduleEnd` 가 `isIsoDate` 문자열이거나 `null`/키 없음(`null` 로 읽음)이면 통과하고 아니면 `Error`. 배열은 입력 순서를 보존한 사본을 돌려주며 입력 객체를 바꾸지 않는다. `schoolLevelLabel` 은 `'초등학교'`·`'중학교'`·`'고등학교'`.
- A9: 단위 시험 파일은 `src/core/` 에 두며 vitest 설정(`include: src/**/*.test.{ts,tsx}`, 환경 jsdom)이 이미 잡는다. 시험은 `vitest` 의 `describe`·`it`·`expect` 를 import 한다. 이름 앞머리에 TC-ID 를 둔다(TC-006·007·008·010·011 은 `breakPlanner.test.ts`). 시험 이름과 주석은 한국어로 쓴다.
- A10: 이 task 는 화면 컨테이너를 만들지 않아 컨테이너 대안 검토는 해당 없음이다. 결함 수정 task 가 아니라 근본 원인 표도 뺐다.

## 2. 영향 파일

아래 열 개의 경로를 확인했다. 스텁 다섯은 브랜치에 있고 Read 로 읽었다. 시험 다섯은 신규다(`src/core/` 에 `*.test.ts` 가 아직 없음을 `ls` 로 확인). 인수 테스트의 import 와 기대 값은 `test/acceptance/{breakPlanner,resultScreen,guideLines,leaveDays,schoolSearch,alertPanel}.test.ts(x)` 를 읽어 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/core/calendarDate.ts` | 수정 | 스텁 여덟 함수 구현(A1·A2) | read |
| `apps/holiday-planner-web/src/core/calendarDate.test.ts` | 신규 | 경계·무효 입력·`todayInSeoul` 자정 경계 시험 | read |
| `apps/holiday-planner-web/src/core/validation.ts` | 수정 | 정규화·검색 가능·연차 파싱·가입 검사(A7) | read |
| `apps/holiday-planner-web/src/core/validation.test.ts` | 신규 | 6절 예와 경계값 시험 | read |
| `apps/holiday-planner-web/src/core/school.ts` | 수정 | `schoolLevelLabel`·`schoolFromJson` 구현(A8) | read |
| `apps/holiday-planner-web/src/core/school.test.ts` | 신규 | 정상·꼴 오류 시험 | read |
| `apps/holiday-planner-web/src/core/plannerCalendar.ts` | 수정 | `calendarFromJson` 구현(A8) | read |
| `apps/holiday-planner-web/src/core/plannerCalendar.test.ts` | 신규 | 정상·`null`·꼴 오류 시험 | read |
| `apps/holiday-planner-web/src/core/breakPlanner.ts` | 수정 | `planBreak`·`dayKind`·`breakHints`·`closureEntries` 구현(A3~A6) | read |
| `apps/holiday-planner-web/src/core/breakPlanner.test.ts` | 신규 | AC-006 자료 TC-006·007·008·010·011 기대 값과 `breakHints`·`closureEntries`·`dayKind` 시험 | read |

**손대지 말 것**: 공개 시그니처(함수 이름·매개변수·반환 타입, `context/TASK-0a.md` 2절). `test/acceptance/` 전체(QA 소유 · 읽기만). `vitest.config.ts`. `src/ui`·`src/api`·`src/build` 등 `src/core` 밖 파일(`guideLines` 는 TASK-8). `src/core` 에서 `react`·`next`·`window`·`document`·`localStorage`·`navigator` 를 쓰지 않는다.

## 3. Commit 로드맵

의존 순서는 1 → 2 → 3 이다. `breakPlanner` 가 `calendarDate` 를 쓰고 `school`·`plannerCalendar` 도 `isIsoDate` 를 쓴다. 새 판정(경계값·null 빈값·판정 순서·단위 변환)은 해당 batch 의 시험 파일과 같은 commit 에 둔다. 검증 명령은 batch 마다 같은 한 줄이다.

게이트·테스트는 이 래퍼로만 돌린다. 테스트 러너·analyze 를 직접 부르거나 감싸지 않는다. 래퍼는 `ultra.config.json` 의 `gates`(flutter analyze · flutter test · `npm ci` · typecheck · lint · `test -- --exclude '**/acceptance/**'`)를 돌리고 마지막 줄에 `GATE_VERIFY_RESULT=...` 를 낸다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 날짜 산술과 입력 검사 | `src/core/calendarDate.ts`, `src/core/calendarDate.test.ts`, `src/core/validation.ts`, `src/core/validation.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` |
| 2 | 학교·학사일정 JSON 파싱 | `src/core/school.ts`, `src/core/school.test.ts`, `src/core/plannerCalendar.ts`, `src/core/plannerCalendar.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` |
| 3 | 연휴 구간 계산·구간 힌트·휴업일 묶음 | `src/core/breakPlanner.ts`, `src/core/breakPlanner.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` |

경로는 모두 `apps/holiday-planner-web/` 아래다. batch 3 은 책임이 하나(연휴 계산)이지만 구현과 시험을 합치면 200줄을 넘길 수 있다. 넘으면 `planBreak`·`dayKind` 를 3a 로 `breakHints`·`closureEntries` 를 3b 로 나눠 같은 두 파일에 commit 을 둘 낸다. V2 의 인수 TC 확인은 batch 3 이 끝난 뒤 4절의 맨 명령으로 한 번 한다. 래퍼가 acceptance 를 빼므로 batch 마다 돌리지 않는다.

batch 1 지침: `calendarDate` 시험은 윤년 `2028-02-29` · 월말 · 연말 `addDays`(음수 포함), `daysBetween` 부호, `weekdayOf('2027-05-01')` = 6 · `'2027-05-02'` = 0, `isWeekend`, `koreanWeekdayShort('2027-05-03')` = `'월'` · `koreanWeekdayName` = `'월요일'`, 무효 입력(A2)을 본다. `todayInSeoul(new Date('2027-04-30T15:00:00Z'))` 은 `'2027-05-01'`(UTC 15시는 서울 자정)이고 `'2027-04-30T14:59:59Z'` 는 `'2027-04-30'` 이다. `validation` 시험은 `normalizeSearchQuery(' 한빛 초등학교 ')` = `'한빛초등학교'`(탭·줄바꿈 포함)와 `isSearchableQuery(' 한 ')` false · `'한 빛'` true · `''` false, `minSearchLength` = 2 를 본다. `parseLeaveDays` 는 `'-1'`·`'26'`·`'2.5'`·`''`·`'abc'`·`'1e1'` 에 `null`, `'0'`·`'25'`·`' 25 '`·`'02'` 에 0·25·25·2 를 돌려줘야 한다. `validateSignup` 은 `{parent@example.com, false}` → `['consent_missing']`, `{parent@, true}` → `['invalid_email']`, `{parent@, false}` → 두 값 순서대로, `{parent@example.com, true}` → `[]`, `{a b@x.com, true}`·`{a@b, true}`·`{a@.com, true}` → `['invalid_email']` 이다.

batch 2 지침: `schoolFromJson` 시험은 정상(여분 키 버림)을 보고 `null`·배열·키 누락·`level: 'college'`·빈 `schoolCode`·숫자 필드가 각각 `Error` 인지 본다. `schoolLevelLabel` 은 세 값. `calendarFromJson` 시험은 정상 입력 · `scheduleEnd` `null`/키 없음 → `null` · 배열이 아닌 `holidays` · 형식이 틀린 날짜 문자열 · 입력 순서 보존 · 원본 불변을 본다.

batch 3 지침: 시험 입력은 `today '2027-05-01'`(토) 기준 AC-006 자료(`scheduleEnd '2027-05-09'`, `holidays ['2027-05-05']`, `schoolClosures ['2027-05-03','2027-05-04']`)를 쓴다. 구현은 기간 안 날짜를 한 번 훑어 날마다 (아이 휴일 여부, 연차 필요 여부) 두 값을 만든다. 아이 휴일이 이어진 구간은 `breakHints` 가 그대로 쓴다. `planBreak` 는 구간마다 두 포인터 윈도로 연차 합이 한도 이하인 가장 긴 부분을 찾는다. 같은 길이는 시작이 이른 윈도가 이기도록 `>` 로만 갱신한다. 시험 사례 목록은 4절 V1 행에 있다.

## 4. 검증 매핑

`ultra.config.json` 의 `gates` 가 `typecheck`·`lint`·`test -- --exclude '**/acceptance/**'` 를 모두 포함하므로 래퍼 한 줄이 V1 과 V3 의 명령을 대신한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `validation.test.ts`: 6절 예 전부(`normalizeSearchQuery` 공백 제거 · `isSearchableQuery` 한 글자와 두 글자 · `parseLeaveDays` `-1`·`26`·`2.5`·`''` null / `0`·`25` 통과 · `validateSignup` 세 조합). `calendarDate.test.ts`: A2 무효 입력 · 윤년 · `todayInSeoul` 자정 경계. 래퍼 한 줄이 green | `src/core/` 단위 시험이 있고 `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008·로컬 게이트, unit 층)가 green 이다. 단위 시험은 최소 다음을 본다: AC-006 자료로 `planBreak` 의 leaveDays 0·2·5 결과(TC-006·007·008 의 기대 값), `scheduleEnd '2027-05-04'` 결과(TC-010), `scheduleEnd '2027-04-30'` 의 `null`(TC-011), `breakHints` 가 2일 구간을 빼는 것, `parseLeaveDays`·`isSearchableQuery`·`validateSignup` 의 6절 예. |
| V1 | 2 | unit | `school.test.ts`·`plannerCalendar.test.ts`: 정상 JSON 과 꼴이 아닌 JSON 의 `Error`(경계값·null 빈값). 래퍼 한 줄이 green | (위 V1 과 같다) |
| V1 | 3 | unit | `breakPlanner.test.ts`. (a) TC-006 leaveDays 2 → `{start '2027-05-01', end '2027-05-05', days 5, leaveDates ['2027-05-03','2027-05-04']}`. (b) TC-007 leaveDays 0 → `{start '2027-05-01', end '2027-05-02', days 2, leaveDates []}`. (c) TC-008 leaveDays 5 → (a)와 같은 값이고 `dayKind('2027-05-06', input)` = `'school'`. (d) TC-010 `scheduleEnd '2027-05-04'` leaveDays 2 → `{start '2027-05-01', end '2027-05-04', days 4, leaveDates ['2027-05-03','2027-05-04']}`. (e) TC-011 `scheduleEnd '2027-04-30'` → `null`. (f) `scheduleEnd null` → `null`. 기간에 아이 휴일이 없으면 `null`. (g) leaveDays 1 → start `'2027-05-01'`, end `'2027-05-03'`, days 3, leaveDates `['2027-05-03']`(한도 안에서 가장 긴 부분 윈도). (h) `breakHints({today, ...cal006})` = `[{start '2027-05-01', end '2027-05-05', days 5, leaveNeeded 2}]` 이고 2일 구간 05-08~09 는 없다. `minDays: 2` 면 그 구간이 들어오고 시작일 순이다. (i) `closureEntries` = `closure` 둘(05-03 · 05-04). 평일 휴업일이 주말을 끼워 5일 이상 이어지면 `vacation` 한 줄. 수업일이 끼면 묶음이 끊긴다. 주말에 겹친 휴업일은 줄이 없다. (j) `dayKind` 네 값과 공휴일이 주말일 때 `'holiday'`. 래퍼 한 줄이 green | (위 V1 과 같다) |
| V2 | 3 | widget | `npm --prefix apps/holiday-planner-web run test -- test/acceptance/breakPlanner.test.tsx` 와 `npm --prefix apps/holiday-planner-web run test -- test/acceptance/resultScreen.test.tsx` 를 파일을 지정한 맨 명령으로 돌린다(파이프·리다이렉트 없이). TC-006·007·008·010·011 의 순수 함수 단언(`planBreak` `toEqual`/`toBeNull` 과 `dayKind`)은 `openResult` 호출보다 앞선다. 그래서 실패가 있다면 그 지점이 `openResult` 이후(화면 단언)여야 한다. 출력의 실패 위치가 `planBreak`·`dayKind` 줄이면 미충족 | 인수 테스트 TC-toy-venture-go-r2-006·007·008·010·011(widget, CIC-0009)의 순수 함수 단언이 지난다. |
| V2 | 3 | out-of-scope | 같은 TC 의 결과 화면 단언(`openResult` 이후의 `toyVentureGoR202BreakRange` 등)은 task V2 줄이 스스로 TASK-6 이 끝날 때까지 red 로 남는다(deferred)고 적었다. 이 task 는 화면을 구현하지 않으므로 검증하지 않는다 | 같은 TC 의 결과 화면 단언은 TASK-6 이 끝날 때까지 red 로 남는다(deferred). |
| V3 | 1~3 | static | 래퍼 한 줄 안의 `typecheck`·`lint` 가 오류 0건(CIC-0006·0007). 래퍼 마지막 줄이 `GATE_VERIFY_RESULT=green` | `npm --prefix apps/holiday-planner-web run typecheck`·`lint`(CIC-0006·0007, static 층)가 오류 0건이다. |
| V3 | 3 | static | `src/core` 다섯 `.ts` 와 시험 다섯 개에서 `from 'react`·`from 'next` 패턴을 Grep 도구로 찾아 0건을 확인한다(task 의 `grep -rE` 와 같은 패턴이며 Bash 재귀 grep 이 hook 에 막히면 Grep 도구를 쓴다). `window`·`document`·`localStorage`·`navigator` 식별자도 같은 방식으로 0건이어야 한다. `tsconfig.json` 의 `lib` 에 `dom` 이 있어 typecheck 는 DOM 전역 사용을 잡지 못하므로 이 검사가 유일한 방어선이다 | `src/core/` 가 `react`·`next`·DOM 전역을 import 하지 않는다(`grep -rE "from '(react|next)" apps/holiday-planner-web/src/core` 0건). |

## 5. 리스크·트레이드오프

- 리스크 1: 규칙 해석이 ADR 문구와 어긋날 수 있다. 특히 윈도(부분 구간) 선택(A4)과 `closureEntries` 의 방학 경계(A5)와 `dayKind` 우선순위(A3)가 그렇다. 대응은 인수 테스트가 이미 고정한 값(TC-006~011 과 TC-041 의 `closureEntries`·`breakHints`)을 시험에 그대로 옮기는 것이다. 해석에 의존하는 나머지 시험은 이름에 가정 번호를 달아 TASK-8 이 바꿀 때 바로 드러나게 한다.
- 리스크 2: V2 의 인수 파일은 화면 단언 때문에 전체로는 red 라 `GATE_VERIFY` 로 확인되지 않는다. 대응은 4절의 파일 지정 명령과 실패 위치 판정이다. 순서가 반대인 TC(001·002·005·017)의 순수 단언은 화면 단언 뒤에 있어 이번에는 닿지 않는다. 그 값은 이 task 의 단위 시험(`validation.test.ts`)이 대신 고정하며 인수 쪽 확인은 TASK-5·6 몫이다.
- 리스크 3: `todayInSeoul` 이 날짜 경계에서 하루 어긋나면 모든 계산 기간이 틀어진다. 대응은 UTC 14:59:59 / 15:00:00 두 경계 시험(batch 1)이다.
- 리스크 4: 계산량. `planBreak` 는 기간 길이에 선형이지만 `schoolClosures` 에 중복이 많으면 느려질 수 있다. 대응은 `Set` 으로 한 번 모으는 것이다. 기간 상한은 두지 않는다(학사일정은 길어야 1년).
- 리스크 5: 호출자(fan-in). `src/core` 심볼은 인수 테스트 여섯 파일(`breakPlanner`·`resultScreen`·`guideLines`·`leaveDays`·`schoolSearch`·`alertPanel`)이 import 하고 후속 task(`src/ui`·`src/build`·`src/api`)가 쓸 예정이다. 이 task 는 시그니처를 바꾸지 않고 몸통만 채우므로 호환성 전략이 따로 필요 없다. graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혀 있다. 변경은 export 시그니처가 그대로인 구현 채움과 신규 시험뿐이다. 호출자 수는 위 열거가 읽기로 확인한 전부이고 대조군은 두지 않았다.
- 트레이드오프: 단위 시험이 TC 기대 값을 인수 테스트와 중복해서 쓴다. 인수 테스트는 acceptance 층이라 로컬 게이트와 필수 체크(CIC-0008)에서 빠지므로 이 계산 규칙이 게이트에 걸리지 않기 때문이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/holiday-planner-web/src/core/validation.test.ts, calendarDate.test.ts (래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=249`). V3 충족 · static 래퍼 안 typecheck·lint 오류 0건 (batch 1 범위) | skip: export 시그니처는 그대로이고 스텁 몸통만 채움. 호출자는 acceptance 시험과 후속 task 뿐이라 5절 열거로 갈음 | 미실행: 구현과 시험을 같이 썼고 되돌려 보지 않음 | 테스트: calendarDate.test.ts ← V1 — 케이스 17개 / 경계값 11·단위 변환 2·판정 순서 0·null 빈값 4·화면 동작 0<br>테스트: validation.test.ts ← V1 — 케이스 14개 / 경계값 10·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 31개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 31개 = 케이스 31개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit apps/holiday-planner-web/src/core/school.test.ts, plannerCalendar.test.ts (래퍼 `GATE_VERIFY_RESULT=green checks=6`, 첫 회차는 테스트의 미사용 변수 lint 2건으로 red 였고 고쳐 green). V3 충족 · static 래퍼 안 typecheck·lint 오류 0건 | skip: export 시그니처는 그대로이고 스텁 몸통만 채움. 호출자는 acceptance 시험과 후속 task 뿐이라 5절 열거로 갈음 | 미실행: 구현과 시험을 같이 썼고 되돌려 보지 않음 | 테스트: school.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 6·화면 동작 0 (나머지 1개는 학교급 라벨 변환)<br>테스트: plannerCalendar.test.ts ← V1 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 6·화면 동작 0<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · unit apps/holiday-planner-web/src/core/breakPlanner.test.ts (23개 통과, 래퍼 `GATE_VERIFY_RESULT=green checks=6`). V2 충족(순수 함수 단언 범위) · widget test/acceptance/breakPlanner.test.tsx 3개 실패, resultScreen.test.tsx 4개 실패. 실패 위치는 모두 `openResult`(`leave_days_input` 요소 없음, TASK-6 화면 미구현)이고 `planBreak` 단언(breakPlanner 15·30·46줄, resultScreen 24·40줄)은 그 앞에서 지났다. 008 의 `dayKind('2027-05-06')` 단언은 openResult 뒤(59줄)라 닿지 않았고 단위 시험이 대신 고정. V3 충족 · static 래퍼 안 typecheck·lint 오류 0건, `src/core` 에서 react·next·window·document·localStorage·navigator 0건(Grep) | skip: export 시그니처는 그대로이고 스텁 몸통만 채움. 호출자는 acceptance 시험과 후속 task 뿐이라 5절 열거로 갈음 | 미실행: 구현과 시험을 같이 썼고 되돌려 보지 않음 | 테스트: breakPlanner.test.ts ← V1·V2 — 케이스 23개 / 경계값 9·단위 변환 0·판정 순서 5·null 빈값 9·화면 동작 0<br>테스트 이름: 제목 23개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 게이트·테스트는 래퍼(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2`)로만 돌린다. 테스트 러너·analyze 를 직접 부르거나 감싸지 않는다. V2 의 파일 지정 `npm --prefix apps/holiday-planner-web run test -- <파일>` 만 예외이며 이것도 파이프·리다이렉트 없이 맨 명령으로 쓴다(`npm --prefix apps/holiday-planner-web run:*` 가 allowlist 에 있다).
- `ultra.config.json` 의 `tc_runners` 에 vitest 가 있어 TC 앵커(테스트 이름 앞머리 TC-ID)는 `breakPlanner.test.ts` 의 시험 이름에 `TC-toy-venture-go-r2-006` 같은 형태로 둔다.
