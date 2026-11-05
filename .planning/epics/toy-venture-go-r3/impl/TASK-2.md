<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-2
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-2.md
  - .planning/epics/toy-venture-go-r3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 날짜 종류 분류·목록·자료 날짜 순수 함수와 안내 페이지 문구

## 판정 요약

- 만드는 것: `scheduleClassifier.ts` 스텁 몸통(분류·목록 줄·자료 날짜·띠 글자)과 `calendarFromJson` 의 `scheduleRows` 읽기, `calendarDate.ts` 의 달력 보조 셋, `validateReport` 를 채운다. `guideLines` 를 새 규칙으로 바꾸고 `breakPlanner.ts` 의 옛 심볼 넷(`DayKind`·`dayKind`·`ClosureEntry`·`closureEntries`)을 지운다. 파일 15개(신규 1, 삭제 1, 수정 13)를 3개 batch 로 나눈다.
- 지금 판정할 것: 아래 네 건이다. 앞의 둘은 task 원문과 다르게 가는 결정이다.
  - (1) V3 는 `src` 전체의 `dayKind` 0줄을 요구한다. 그런데 task 2절 제외 목록은 `screens.tsx` 를 뺐다. `screens.tsx:19-20,361,388` 의 `planStrip` 이 `dayKind`·`DayKind` 를 쓰므로 지우면 타입 검사가 깨진다. 이 plan 은 `screens.tsx` 의 그 부분만 최소로 고치기로 했다. 지울 심볼을 쓰던 코드를 맞추는 일이 2절 범위의 「엔지니어 소유 코드 맞춤(`SchoolGuideView.tsx` 등)」 에 든다고 읽었다. 방식은 `planStrip` 안에 같은 판정을 하는 비공개 보조(`stripKindOf`)를 두어 지금 결과 화면 출력을 그대로 두는 것이다. `stripLabel`·`classifySchedule` 로 바꾸지 않는다. `planStrip` 은 추천 구간 하루 앞(`kindOf` 가 null 인 기간 밖 날)도 그리기 때문이다. 어긋나는 원문: task 2절 「명시적 제외 화면(`screens.tsx`)」 대 V3.
  - (2) V4 는 「`src/core/breakPlanner.test.ts` 의 `planBreak`·`breakHints` 시험이 고치지 않은 채 green」 이라 적었다. 그런데 그 파일 38행의 `planBreak` 시험 안에 지울 `dayKind('2027-05-06', ...)` 단언 한 줄이 들어 있다. 파일 맨 위 import 에도 지울 심볼이 있다. 이 plan 은 38행의 `dayKind` 단언 한 줄과 `dayKind`·`closureEntries` describe 둘과 import 의 두 이름만 지운다. `planBreak`·`breakHints` 기대값은 한 글자도 안 바꾼다. 지운 단언이 확인하던 「05-06 은 수업일」 은 `scheduleClassifier.test.ts` 가 `workday` 로 이어받는다. 어긋나는 원문: task V4.
  - (3) 「서버에 `scheduleRows` 가 없다」 의 검사 위치와 뜻. ADR 은 「`loadGuideData`: api 출처에서 `scheduleRows` 가 있는 학교가 0」 이라고만 적었다. 이 plan 은 두 가지를 정했다. 첫째 검사는 export 된 `loadApiGuideDataWithDiskCache` 안에 둔다. 이 함수는 api 출처만 거치므로 fixture 출처는 자연히 검사를 안 받는다. 새로 받은 자료는 디스크에 쓰기 전에 검사하고 디스크 cache 에서 읽은 자료는 돌려주기 전에 검사한다. 옛 자료가 cache 에 남아 새 문구로 배포되는 길을 막는다. 가짜 출처와 임시 경로만으로 단위 시험이 돈다는 이점도 있다. 둘째 「있는 학교」 는 `calendar.scheduleRows !== undefined`(빈 배열 포함)로 읽는다. 새 서버는 NEIS 행이 없는 학교에도 `[]` 를 준다. 다르게 읽을 근거가 있으면 알려 달라.
  - (4) `PlannerProvider.tsx:78` 의 주석은 「분류를 구현하는 task 가 `planInputOf` 로 바꾼다」 라며 이 task 를 가리킨다. 그러나 task 2절은 `PlannerProvider` 를 제외한다. 이 plan 은 task 를 따라 건드리지 않는다. 그러면 TASK-2 가 끝나도 결과 화면의 `planBreak` 입력은 여전히 `calendar.schoolClosures` 라서 시험 자료 A 에서 05-04 를 휴업으로 센다(AC-004 와 어긋남). 바꾸는 task 가 따로 있는지 확인이 필요하다(미결 사안 표).
- 남은 위험: 쉬는 날 값 목록(`휴업일`·`공휴일`)을 NEIS 로 다시 확인하지 못했다(task N절, ADR 3절 Risks 첫 행). `screens.tsx` 를 TASK-3 이 크게 고치면 같은 줄에서 병합 충돌이 날 수 있다. 그래프 조회가 이 worktree 에서 안 돼(graph.json 없음) fan-in 은 Grep 으로 셌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `PlannerProvider.calculate` 의 `planBreak` 입력을 `planInputOf(view, calendar, today)` 로 바꾸는 담당 task | 오케스트레이터(다른 task 파일은 이 문서가 읽지 않는다) | 담당 task 를 정하거나 이 task 에 `PlannerProvider.tsx` 한 줄 변경을 더하도록 task 2절을 고친다 |

## 1. 가정·전제

새 화면을 띄우는 task 가 아니므로 컨테이너 대안은 해당 없다. 결함 수정 task 가 아니므로 근본 원인 표는 뺐다.

- A1: 쉬는 날 행은 `row.category` 가 `restCategories`(`휴업일`·`공휴일`)의 원소와 정확히 같은 행이다. `null`·`해당없음`·`기타구분` 등은 쉬는 날이 아니다. 값은 `restCategories` 한 곳에만 둔다(task N절).
- A2: 날짜 하나의 판정 순서는 다음과 같다(ADR 부연 4). (1) 토·일이거나 `calendar.holidays` 에 있으면 `holiday`. (2) 쉬는 날 행이 없으면 `workday`. (3) 일부 학년이 아닌 쉬는 날 행이 하나라도 있으면 `closure` 이고 모두 일부 학년 행이면 `partial_grade`. 새 응답에서 `calendar.schoolClosures` 는 읽지 않는다. 시험 자료 A 의 05-04 가 `schoolClosures` 에 있어도 `partial_grade` 다.
- A3: 옛 응답은 `calendar.scheduleRows === undefined` 일 때다(ADR 부연 6). 이때는 (1) 뒤에 `schoolClosures` 에 있는 날을 `closure`(행사 이름 `''`, 학년 `[]`)로 하고 나머지를 `workday` 로 한다. `partial_grade` 는 없다. 자료 날짜는 `null` 이다.
- A4: 일부 학년 행은 그 학교급 학년 칸(`gradeCount(level)`)만 본다. `Y` 가 하나 이상 있고 `N` 이 하나 이상 있으면 참이다. 그 밖 값(`null`·`''`·`*`)과 칸 수가 모자란 경우는 세지 않는다. 그래서 칸이 모두 `N`·모두 비거나 `*` 인 쉬는 날 행은 `closure` 다.
- A5: `eventName` 이 `null` 이면 `''` 로 본다. 이름 잇기는 응답 순서대로 `''` 를 빼고 겹치지 않게 `, ` 로 한다. `closure` 는 일부 학년이 아닌 쉬는 날 행의 이름만 잇고 `partial_grade` 는 쉬는 날 행 전부의 이름을 잇는다. `partial_grade` 의 학년은 쉬는 날 행들의 `Y` 학년 번호(1부터)의 합집합이고 오름차순이다. 번호는 `gradeCount(level)` 이하만 센다.
- A6: 자료 날짜 후보는 `scheduleRows` 전부의 `loadedAt` 가운데 앞 8자리가 숫자 8개인 값이다. 그 값을 `YYYY-MM-DD` 로 바꿔 `isIsoDate` 를 통과한 것만 남기고 가장 늦은 날짜를 고른다. 계산 기간(`period`)과 무관하게 정한다. 후보가 없으면 `null` 이다.
- A7: `period` 는 `scheduleEnd` 가 `null`·형식 오류이거나 `today` 형식 오류이거나 `scheduleEnd < today` 면 `null` 이다. 이때 `days` 는 `[]` 이고 `closureDates`·`partialDates` 도 `[]` 다.
- A8: `closureLines` 의 묶음은 `closure` 날을 날짜 순으로 훑으면서 만든다. 앞 묶음과 행사 이름이 같고 그 사이 날이 `view.days` 의 `holiday` 뿐이면 같은 묶음이다(사이에 날이 없어도 같은 묶음). 줄은 묶음 날이 하나면 `<날짜> <이름>` 이고 둘 이상이면 `<첫 날> ~ <끝 날> <이름>` 이다. 이름이 `''` 면 날짜(들)만 쓰고 끝 공백을 남기지 않는다.
- A9: `partialLines` 는 `<날짜> <이름>(<학년을 · 로 이은 것>학년)` 이다. 이름이 `''` 인 경우는 ADR 에 규칙이 없어 `<날짜>(<학년>학년)` 으로 둔다. NEIS 가 이름을 안 주는 경우뿐이라 영향이 작다.
- A10: `guideLines.breaks` 문구는 지금 코드의 두 갈래(`연차 없이 함께 쉬어요`, `연차 N일이면 함께 쉬어요`)를 그대로 둔다. ADR 예시는 연차 1일 갈래만 보이지만 기존 시험이 연차 0 갈래를 이미 고정했다.
- A11: `calendarFromJson` 은 `scheduleRows` 키가 없거나 `undefined` 면 결과에 그 키를 두지 않는다. 그래서 기존 `toEqual(valid)` 시험이 그대로 선다. 키가 있으면 배열이어야 하고 원소마다 `date`(ISO), `category`·`eventName`·`loadedAt`(문자열 또는 `null`), `grades`(문자열 또는 `null` 의 배열)를 갖춰야 한다. 아니면 `Error` 를 던진다. 칸 수 6 은 검사하지 않는다. 결과는 사본이다.
- A12: `formatKoreanDateLabel('2027-05-04')` 는 `2027년 5월 4일`(0 채우지 않음)이고 형식 오류는 `''` 다. `formatKoreanMonth(2027, 5)` 는 `2027년 5월` 이다. `monthsInPeriod(start, end)` 는 시작 달부터 끝 달까지 달마다 `{year, month}` 를 오름차순으로 돌려준다. 형식 오류이거나 `end < start` 면 `[]` 다.
- A13: `validateReport` 는 `reason` 이 `null` 이면 `['reason_missing']` 만 돌려준다(날짜는 보지 않는다). `'wrong_schedule'` 인데 `wrongDate` 가 `null` 이면 `['date_missing']` 이다. 그 밖은 `[]` 다.

## 2. 영향 파일

경로는 모두 Read 또는 Grep 으로 실재를 확인했다(앞 `apps/holiday-planner-web/` 생략). 출처는 전부 `read` 다. 이 worktree 에는 그래프가 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `src/core/scheduleClassifier.ts` | 수정 | 스텁 몸통을 A1~A9 대로 채운다. 시그니처·export 이름은 ADR 6절 그대로(지금 스텁과 같다) | read |
| `src/core/scheduleClassifier.test.ts` | 신규 | V2 단위 시험. 시험 자료는 이 파일 안에 인라인으로 만든다. QA 소유 `r3Helpers.tsx` 는 React 시험 도구를 끌어오므로 import 하지 않는다 | read |
| `src/core/scheduleClassifier.stub.test.ts` | 삭제 | TASK-0a 임시 시험이다. 「스텁이 비어 있다」 단언이라 구현과 충돌한다. 이 파일이 하던 `validateReport` 단언은 `validation.test.ts` 가 이어받는다 | read |
| `src/core/plannerCalendar.ts` | 수정 | `calendarFromJson` 이 `scheduleRows` 를 읽는다(A11). 디스크 cache 와 fixture 출처의 왕복도 이 함수를 거친다 | read |
| `src/core/plannerCalendar.test.ts` | 수정 | `scheduleRows` 읽기 시험을 더한다 | read |
| `src/core/calendarDate.ts` | 수정 | 스텁 셋 `formatKoreanDateLabel`·`formatKoreanMonth`·`monthsInPeriod` 를 채운다(A12) | read |
| `src/core/calendarDate.test.ts` | 수정 | 위 셋의 경계 시험을 더한다 | read |
| `src/core/validation.ts` | 수정 | `validateReport` 몸통(A13) | read |
| `src/core/validation.test.ts` | 수정 | `validateReport` 시험을 더한다 | read |
| `src/core/breakPlanner.ts` | 수정(지움만) | `DayKind`·`dayKind`·`ClosureEntry`·`closureEntries` 와 이것만 쓰는 상수 `VACATION_MIN_WEEKDAYS` 를 지운다. 그 위 `planBreak`·`breakHints`·`PlanInput`·`BreakPlan`·`BreakHint`·`periodDays`·`childOffRuns`·`leaveNeeded` 는 한 줄도 안 바꾼다 | read |
| `src/core/breakPlanner.test.ts` | 수정(지움만) | 판정 요약 (2). `dayKind`·`closureEntries` describe 와 38행 단언과 import 의 두 이름 | read |
| `src/build/guideData.ts` | 수정 | `guideLines` 를 ADR 6절 꼴로 바꾸고 `loadApiGuideDataWithDiskCache` 에 `scheduleRows` 검사를 더한다. 안 쓰게 되는 import(`closureEntries`·`koreanWeekdayName`)를 지운다 | read |
| `src/build/guideData.test.ts` | 수정 | `guideLines` 두 시험의 기대값을 새 규칙으로 바꾸고 V5 시험을 더한다 | read |
| `src/ui/screens.tsx` | 수정(최소) | 판정 요약 (1). 19-20행 import 와 361-366행 `dayKindLabels` 와 388행 `dayKind(...)` 호출만 고친다. `ResultScreen` 의 `closure_days: 0` 스텁 값 등 다른 줄은 건드리지 않는다 | read |
| `src/ui/SchoolGuideView.tsx` | 수정(조건부) | `lines?: { closures: string[]; breaks: string[] }` 는 새 `GuideLines` 를 구조적으로 받으므로 변경이 필요 없을 것으로 본다. 타입 검사나 린트가 오류를 낼 때만 최소로 맞춘다. `partials`·`dataDate` 그리기는 TASK-6 몫이다 | read |

**손대지 말 것**:

- `breakPlanner.ts` 의 `planBreak`·`breakHints` 몸통과 `PlanInput`·`BreakPlan`·`BreakHint`(V4, 지난 반복 계산 시험).
- `src/ui/PlannerProvider.tsx`(task 제외, 판정 요약 (4))와 `src/ui/uxKeys.ts`·`src/analytics/events.ts`·`src/api/plannerApi.ts`와 서버(`lib/`).
- `app/schools/[schoolCode]/page.tsx`: `lines={guideLines(entry, builtOn)}` 가 새 `GuideLines` 에 구조적으로 맞아 변경이 없다.
- QA 소유 `test/acceptance/**`·`e2e/**` 전부(특히 V1 의 `test/acceptance/r3/guideLines.test.ts`). 옛 서버 응답 경로와 r2 TC-020(「빈 학교」 안내 페이지)은 회귀 없이 돌아야 한다. `scheduleRows` 없는 자료는 `period null` 또는 옛 응답 갈래로 분류되고 안내 페이지 빈 문구 조건(`closures`·`breaks` 모두 빔)은 그대로다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 날짜 종류 분류와 목록·띠 글자 순수 함수 | `src/core/scheduleClassifier.ts`, `src/core/scheduleClassifier.test.ts`(신규), `src/core/scheduleClassifier.stub.test.ts`(삭제), `src/core/plannerCalendar.ts`, `src/core/plannerCalendar.test.ts` | 새 시험 `scheduleClassifier.test.ts`·`plannerCalendar.test.ts`. 중간 확인 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/core/scheduleClassifier.test.ts --only apps/holiday-planner-web/src/core/plannerCalendar.test.ts` |
| 2 | 신고 화면이 쓸 달력 보조와 신고 검사 | `src/core/calendarDate.ts`, `src/core/calendarDate.test.ts`, `src/core/validation.ts`, `src/core/validation.test.ts` | 새 시험 `calendarDate.test.ts`·`validation.test.ts`. 중간 확인 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/core/calendarDate.test.ts --only apps/holiday-planner-web/src/core/validation.test.ts` |
| 3 | 옛 심볼 삭제와 안내 페이지 문구 | `src/core/breakPlanner.ts`, `src/core/breakPlanner.test.ts`, `src/build/guideData.ts`, `src/build/guideData.test.ts`, `src/ui/screens.tsx`, (조건부) `src/ui/SchoolGuideView.tsx` | 새·바뀐 시험 `guideData.test.ts`, 바뀐 `breakPlanner.test.ts`. 중간 확인 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/build/guideData.test.ts --only apps/holiday-planner-web/src/core/breakPlanner.test.ts --only apps/holiday-planner-web/test/acceptance/r3/guideLines.test.ts` |

마무리(batch 3 뒤)는 `--only` 없이 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 한 번이다.

batch 별 메모:

- batch 1 은 새 파일 한 책임(분류와 문구)이라 한 커밋으로 둔다. 구현이 200줄을 넘기면 워커가 같은 batch 안에서 분류부(`gradeCount`·`isPartialGradeRow`·`classifySchedule`·`kindOf`·`planInputOf`)와 문구부(`closureLines` 이하)를 두 커밋으로 가른다. `plannerCalendar` 는 이 batch 에 넣었다. 분류 시험이 쓰는 입력 꼴이 `scheduleRows` 라서다. 시험은 `calendarFromJson` 을 거치지 않고 객체를 직접 넘기므로 순서 의존은 없다.
- batch 1 다음이 batch 3 이다. batch 3 이 `classifySchedule`·`planInputOf`·`closureLines`·`partialLines` 를 쓰기 때문이다. batch 2 는 어느 batch 와도 독립이다.
- batch 3 의 편집 순서는 다음과 같다. (a) `guideData.ts` 가 `closureEntries` 를 안 쓰게 한다. (b) `screens.tsx` 가 `dayKind`·`DayKind` 를 안 쓰게 한다. (c) 마지막으로 `breakPlanner.ts`·`breakPlanner.test.ts` 에서 지운다. 지우기를 먼저 하면 중간 타입 검사가 깨진다.
- `screens.tsx` 의 대체 보조는 `stripKindOf(date, calendar)` 와 타입 `StripKind`(`weekend`·`holiday`·`closure`·`school`)다. 이름에 `dayKind`·`closureEntries` 낱말을 쓰지 않는다. 판정 순서는 지운 `dayKind` 와 같은 공휴일 → 주말 → 휴업 → 수업이고 `calendar.holidays`·`calendar.schoolClosures`·`isWeekend` 를 쓴다. `dayKindLabels` 의 키 타입만 `StripKind` 로 바꾸고 `calendarDate` import 에 `isWeekend` 를 더한다. 그래서 `ResultScreen.test.tsx` 와 r2 `test/acceptance/resultScreen.test.tsx` 의 출력이 안 변한다. 이 보조는 결과 화면을 `stripLabel` 로 바꾸는 task 가 지운다.

## 4. 검증 매핑

명령은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 가 대신 돌린다. 테스트 러너·tsc·eslint 를 직접 적지 않는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | widget | QA 소유 `test/acceptance/r3/guideLines.test.ts`(수정 금지)의 TC-toy-venture-go-r3-029 를 그대로 돌린다. `guideLines(calA)` 가 `closures ['2027-05-03 재량휴업일']`·`partials ['2027-05-04 학년 체험학습 휴업(1·2학년)']`·`breaks ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요']`·`dataDate '2027-04-28'` 과 정확히 같다. `calD` 는 `dataDate null` 에 나머지 셋이 같다. fixture 출처의 `scheduleRows` 길이는 9 다. batch 3 의 `--only` 줄로 먼저 보고 마무리는 전체 게이트로 한다 | `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/guideLines.test.ts` 에서 TC-toy-venture-go-r3-029 가 green 이다(widget 층, CIC-0009 와 같은 실행기). |
| V2 | 1 | unit | `scheduleClassifier.test.ts`. 아래 「쓸 시험」 | 단위 시험 `src/core/scheduleClassifier.test.ts` 가 `context/TASK-2.md` 의 6절 예(시험 자료 A 의 `kinds` 아홉, `closureDates ['2027-05-03']`, `partialDates ['2027-05-04']`, `dataLoadDate '2027-04-28'`), 자료 B(05-04 `closure`), 학년 칸이 모두 `N`·모두 비거나 `*` 인 쉬는 날 행(`closure`), 쉬는 날 값이 아닌 구분(`workday`), 중학교 학년 칸 셋, 옛 응답(`schoolClosures` 의 날이 행사 이름 빈 `closure`, `dataLoadDate null`), `period null`, 방학 묶음 줄(`<첫 날> ~ <끝 날> <행사 이름>`)을 확인한다. |
| V2 | 1, 2, 3 | unit | 전체 unit 층(`--exclude '**/acceptance/**'`, CIC-0008)이 gate 안에서 green 이다. batch 1·2 의 새 시험(`plannerCalendar.test.ts`·`calendarDate.test.ts`·`validation.test.ts`)과 batch 3 의 바뀐 `guideData.test.ts`·`breakPlanner.test.ts` 를 포함한다 | `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008, unit 층)이 green 이다. |
| V3 | 3 | static | (a) Grep 도구로 패턴 `\b(dayKind\|closureEntries\|DayKind\|ClosureEntry)\b` 를 `apps/holiday-planner-web/src` 와 `apps/holiday-planner-web/app` 에서 찾아 0줄을 확인한다. 셸 grep 은 쓰지 않는다. (b) gate 안의 typecheck·lint 가 오류 0건이다 | 지운 심볼이 남지 않았다. `grep -rnwE "dayKind|closureEntries|DayKind|ClosureEntry" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 0줄이다. `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이다(static 층). |
| V4 | 3 | static | `git diff origin/epic/toy-venture-go-r3 -- apps/holiday-planner-web/src/core/breakPlanner.ts` 를 워커가 읽는다. `planBreak`·`breakHints` 몸통 줄에 `+`·`-` 가 없어야 하고 지운 줄은 `DayKind`·`dayKind` 블록과 `ClosureEntry` 이하뿐이어야 한다 | 계산 함수가 그대로다. `git diff epic/toy-venture-go-r3 -- apps/holiday-planner-web/src/core/breakPlanner.ts` 에 `planBreak`·`breakHints` 몸통 줄의 변경이 없고 `src/core/breakPlanner.test.ts` 의 `planBreak`·`breakHints` 시험이 고치지 않은 채 green 이다(unit 층). |
| V4 | 3 | unit | `breakPlanner.test.ts` 의 `planBreak` 열한 시험과 `breakHints` 세 시험이 기대값 변경 없이 green 이다(판정 요약 (2) 의 38행 단언 한 줄 삭제는 제외) | 위와 같음 |
| V5 | 3 | unit | `guideData.test.ts` 의 새 시험 넷. 아래 「쓸 시험」 | `guideData` 단위 시험이 api 출처에서 `scheduleRows` 가 있는 학교가 0 이면 `'guide build: server has no scheduleRows'` 오류를 내고 fixture 출처는 내지 않음을 확인한다(unit 층). |

### 쓸 시험

batch 1 `src/core/scheduleClassifier.test.ts` (시험 이름은 상황과 결과를 한 문장으로 쓴다):

- `초등학교는 학년 칸이 여섯이고 중학교와 고등학교는 셋이다`
- `학년 칸에 Y 와 N 이 함께 있는 행만 일부 학년 행이다`
- `학년 칸이 모두 N 이거나 모두 비었거나 * 이면 일부 학년 행이 아니다`
- `시험 자료 A 를 초등학교로 분류하면 아홉 날의 종류와 closureDates·partialDates·자료 날짜가 정해진다`: `kinds` 는 05-01 holiday · 02 holiday · 03 closure · 04 partial_grade · 05 holiday · 06 workday · 07 workday · 08 holiday · 09 holiday. `closureDates ['2027-05-03']`, `partialDates ['2027-05-04']`, `dataLoadDate '2027-04-28'`, `period {start '2027-05-01', end '2027-05-09'}`
- `closure 날은 행사 이름이 채워지고 partial_grade 날은 행사 이름과 해당 학년이 채워진다`: 05-03 은 `재량휴업일`·`[]`, 05-04 는 `학년 체험학습 휴업`·`[1, 2]`, 나머지는 `''`·`[]`
- `자료 B 처럼 05-04 가 공휴일 구분에 모든 학년 Y 이면 closure 가 된다`
- `schoolClosures 칸이 05-04 를 담아도 분류는 scheduleRows 로 정한다`: 자료 A 의 `schoolClosures ['2027-05-03', '2027-05-04']` 인데 05-04 가 `partial_grade` 다
- `학년 칸이 모두 N 이거나 모두 비었거나 * 인 쉬는 날 행은 closure 이다`
- `쉬는 날 값이 아닌 구분(해당없음·기타구분·null)의 행은 workday 이다`
- `같은 날짜에 일부 학년 행과 전체 행이 함께 있으면 closure 이고 이름은 전체 행 것만 잇는다`
- `같은 날짜의 일부 학년 행이 여럿이면 이름을 겹치지 않게 쉼표로 잇고 학년은 합집합 오름차순이다`
- `쉬는 날 행이 있어도 주말이거나 holidays 에 있는 날은 holiday 이다`
- `중학교는 학년 칸 앞 세 개만 보므로 4~6학년 칸의 N 은 일부 학년으로 세지 않는다`: 같은 행 `['Y','Y','Y','N','N','N']` 이 초등학교면 `partial_grade` 이고 중학교면 `closure` 다
- `scheduleRows 칸이 없는 옛 응답은 schoolClosures 의 날이 행사 이름 빈 closure 이고 자료 날짜는 null 이다`
- `scheduleEnd 가 null 이거나 오늘보다 앞서면 period 가 null 이고 날짜 목록이 비며 자료 날짜는 행에서 정한다`
- `loadedAt 은 앞 여덟 자리가 날짜로 읽히는 값만 후보로 하고 가장 늦은 날을 고른다`: `null`·`'abc'`·`'20271301...'` 을 섞는다. 후보가 없으면 `null` 이다(자료 D)
- `kindOf 는 계산 기간 밖 날짜에 null 을 돌려준다`
- `planInputOf 는 closure 날만 schoolClosures 에 넣고 partial_grade 는 넣지 않는다`: 자료 A 에서 `{ today, scheduleEnd '2027-05-09', holidays ['2027-05-05'], schoolClosures ['2027-05-03'] }`
- `시험 자료 A 의 휴업일 줄과 일부 학년 줄이 만들어진다`
- `행사 이름이 같고 사이 날이 모두 holiday 이면 방학 묶음 한 줄이다`: 2027-07-19(월)~23(금)과 07-26(월)~30(금)을 같은 이름 `여름방학` 의 `closure` 로 두면 `['2027-07-19 ~ 2027-07-30 여름방학']`
- `행사 이름이 다르거나 사이에 수업일이 끼면 묶지 않는다`
- `행사 이름이 빈 옛 응답 줄은 날짜만 쓴다`
- `일부 학년 줄은 묶지 않고 날마다 한 줄이다`
- `dataDateText 와 dataLoadDateParam 은 날짜가 있을 때와 null 일 때를 가른다`: `NEIS 자료 2027-04-28 기준` 대 `자료 날짜를 확인하지 못했어요`, `2027-04-28` 대 `unknown`
- `stripLabel 은 주말·공휴일·휴업·일부 학년·수업을 돌려주며 공휴일이 주말이어도 공휴일이다`

`dateKindLabel` 은 값 넷을 되읽는 매핑이라 따로 시험하지 않는다(`test-conventions.md` 「쓰지 않는 것」).

batch 1 `src/core/plannerCalendar.test.ts` 추가:

- `scheduleRows 가 있으면 행을 사본으로 돌려주고 입력을 바꾸지 않는다`
- `scheduleRows 키가 없으면 결과에도 그 키를 두지 않는다`
- `scheduleRows 가 배열이 아니거나 행의 날짜·칸 꼴이 틀리면 Error 를 던진다`

batch 2 `src/core/calendarDate.test.ts` 추가: `formatKoreanDateLabel 은 월과 일을 0 없이 쓴다`, `formatKoreanDateLabel 은 형식이 틀린 날짜에 빈 문자열을 돌려준다`, `formatKoreanMonth 는 연과 월을 쓴다`, `monthsInPeriod 는 한 달 안 기간에 달 하나를 돌려준다`, `monthsInPeriod 는 해를 넘기는 기간의 달을 순서대로 돌려준다`(2027-11-20 ~ 2028-02-03 네 달), `monthsInPeriod 는 끝이 시작보다 앞서거나 형식이 틀리면 빈 배열을 돌려준다`.

batch 2 `src/core/validation.test.ts` 추가: `사유가 없으면 날짜가 있어도 없어도 reason_missing 만 돌려준다`, `틀린 학사일정 사유에 날짜가 없으면 date_missing 이다`, `틀린 학사일정 사유에 날짜가 있으면 문제가 없다`, `맞지 않아요·기타 사유는 날짜가 없어도 문제가 없다`.

batch 3 `src/build/guideData.test.ts`:

- 바꾸는 시험 둘: 평일 닷새 휴업 시험의 기대값을 `closures ['2027-07-19 ~ 2027-07-23']`(옛 응답이라 이름 빈 `closure` 닷새 묶음이고 날짜만 쓴다), `partials []`, `breaks ['2027-07-17 ~ 2027-07-25, 연차 5일이면 함께 쉬어요']`, `dataDate null` 로 바꾼다. 이름은 「평일 휴업일이 닷새 이어지면 방학 한 줄」 에서 「옛 응답의 휴업일이 이어지면 날짜 범위 한 줄」 로 바꾼다. 연차 없이 시험은 기대값 그대로 두고 주석 `// partials·dataDate 는 스텁 값이다.` 만 지운다.
- 새 시험 넷(V5)은 `loadApiGuideDataWithDiskCache` 에 가짜 출처와 임시 경로를 넣어 돌린다.
  - `api 출처에서 scheduleRows 가 있는 학교가 하나도 없으면 server has no scheduleRows 오류로 멈추고 cache 파일을 만들지 않는다`
  - `scheduleRows 가 빈 배열이어도 칸이 있으면 새 서버로 보고 통과한다`
  - `디스크 cache 에서 읽은 옛 자료도 scheduleRows 가 없으면 같은 오류로 멈춘다`
  - `fixture 출처는 scheduleRows 가 없어도 던지지 않는다`: `createFixtureGuideDataSource(<임시 파일>)` 로 `scheduleRows` 없는 학교를 읽는다.
- 기존 `loadApiGuideDataWithDiskCache` 두 시험은 `e2e/acceptance/fixtures/guide-data.json` 을 감싼다. 그 파일의 첫 학교에 `scheduleRows` 가 있음을 확인했다. 그래서 두 시험은 그대로 green 이어야 한다.

batch 3 `src/core/breakPlanner.test.ts`: 새 시험은 없다. 지운 심볼의 시험만 지운다.

## 5. 리스크·트레이드오프

- 리스크 1 (fan-in): graphify skip 사유는 이 worktree 에 `graphify-out/graph.json` 이 없다는 것이다(`graphify explain` 이 `graph file not found` 로 끝났다). 대신 Grep 으로 호출 쪽을 셌다. `dayKind` 는 `screens.tsx` 1곳과 `breakPlanner.test.ts`, `closureEntries` 는 `guideData.ts` 1곳과 `breakPlanner.test.ts`, `guideLines` 는 `app/schools/[schoolCode]/page.tsx` 1곳과 시험 둘, `calendarFromJson` 은 `plannerApi.ts` 1곳과 `guideData.ts` 2곳이다. 모두 5 이하라 batch 분할이나 호환 전략은 필요 없다. 대조군으로 같은 Grep 이 `planBreak` 를 `PlannerProvider.tsx` 등에서 찾아 호출 탐지가 동작함을 확인했다.
- 대응: 지우기를 마지막에 하고 batch 3 의 중간 확인을 `--only` 로 먼저 돌린다.
- 리스크 2 (병합): `screens.tsx` 를 TASK-3 이 크게 고친다. 같은 줄을 건드리면 충돌한다. 대응은 이 task 의 `screens.tsx` 변경을 import 두 줄과 상수 한 블록과 호출 한 줄로 가두는 것이다. 충돌하면 TASK-3 쪽이 `planStrip` 을 `stripLabel` 로 갈아 끼우면서 보조를 지운다.
- 리스크 3 (옛 응답 호환): 새 Hosting 이 옛 서버를 만나면 `scheduleRows` 가 없다(ADR 부연 6). 대응은 A3 갈래와 그 시험이다. 운영 안내 페이지는 반대로 빌드를 멈춘다(V5). 둘이 서로 다른 것이 의도다.
- 리스크 4 (값 목록): `restCategories` 가 실제 NEIS 값과 다르면 모든 학교가 `workday` 로 떨어진다. 대응은 값을 한 상수에만 두고 ADR 3절 Risks 첫 행이 지켜보는 것이다. 이 task 에서 NEIS 를 부르지 않는다.
- 리스크 5 (검사 위치): 검사를 `loadApiGuideDataWithDiskCache` 에 두면 `loadGuideData` 를 api 갈래로 부르는 시험이 서버 응답 모양의 영향을 받는다. 지금 그런 시험은 없다(Grep 확인).
- 리스크 6 (규칙 변경): `breakPlanner.ts` 에서 지운 `VACATION_MIN_WEEKDAYS` 의 「평일 5일 이상이면 방학」 규칙은 새 규칙에 없다. 새 규칙의 묶음은 행사 이름 같음과 사이 날 `holiday` 뿐이다(ADR 부연 7). 평일 닷새 휴업도 이름이 같으면 한 줄이지만 이름이 다르면 갈린다. 의도된 변경이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2(batch 1 몫) 충족 · unit `src/core/scheduleClassifier.test.ts` 24개 · `src/core/plannerCalendar.test.ts` 3개 추가. 부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 files=2`, 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=251 skipped=0`(flutter analyze·flutter test·npm ci·typecheck·lint·unit 층). V1·V3·V4·V5 는 batch 3 몫이라 이 batch 에서 돌리지 않음 | skip: 공용 심볼의 시그니처·이름 변경 없음(스텁 시그니처 그대로 몸통만 채움, `calendarFromJson` 도 시그니처 동일, 반환에 선택 칸 `scheduleRows` 만 더함). 이 worktree 에 graph.json 도 없음 | 판별자 `closureLines` 의 사이 날 검사를 `prev !== undefined` 로 임시 교체 → `행사 이름이 다르거나 사이에 수업일이 끼면 묶지 않는다` 1개 red(`2027-07-19 ~ 2027-07-21 여름방학`), 나머지 23개 green(`GATE_PARTIAL_RESULT=red`). 원복 뒤 green. 함께 시도한 `isPartialGradeRow` 의 `&&` → `\|\|` 교체는 12개 red | - 테스트: apps/holiday-planner-web/src/core/scheduleClassifier.test.ts ← V2 — 케이스 24개 / 경계값 6·단위 변환 0·판정 순서 9·null 빈값 9·화면 동작 0<br>- 테스트: apps/holiday-planner-web/src/core/plannerCalendar.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (키 없음 생략, 꼴 오류 Error, 사본)<br>- 테스트 이름: 제목 27개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 24개 = 케이스 24개(scheduleClassifier) + 3개(plannerCalendar), 모두 V2·결함 종류 대응. 계획의 25개에서 둘을 합쳤다. `schoolClosures 칸이 05-04 를 담아도 분류는 scheduleRows 로 정한다` 는 시험 자료 A 가 이미 `schoolClosures` 에 05-04 를 담아 첫 분류 시험이 같은 변이를 물어 합침. `학년 칸이 모두 N 이거나... 일부 학년 행이 아니다` 는 분류 시험(모두 N·비움·*)이 같은 판정을 물어 합침. `dataDateText` 와 `dataLoadDateParam` 은 결과가 달라 둘로 나눔<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(batch 2 몫) 충족 · unit `src/core/calendarDate.test.ts` 6개 · `src/core/validation.test.ts` 4개 추가. 부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 files=2`, 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=251 skipped=0`(flutter analyze·flutter test·npm ci·typecheck·lint·unit 층). V1·V3·V4·V5 는 batch 3 몫이라 이 batch 에서 돌리지 않음 | skip: 스텁 시그니처 그대로 몸통만 채움(공용 심볼의 시그니처·이름 변경 없음). 이 worktree 에 graph.json 없음 | 판별자 `validateReport` 의 `reason === 'wrong_schedule'` 를 `reason !== 'other'` 로, `monthsInPeriod` 의 `month <= endMonth` 를 `month < endMonth` 로 임시 교체 → 3개 red(`맞지 않아요·기타 사유는 날짜가 없어도 문제가 없다` 와 `monthsInPeriod` 의 달 순서 시험 둘), `GATE_PARTIAL_RESULT=red`. Edit 로 원복한 뒤 green | - 테스트: apps/holiday-planner-web/src/core/calendarDate.test.ts ← V2 — 케이스 6개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (0 채움 없는 월·일, 형식 오류 빈 문자열, 연·월 글자, 한 달·해 넘김·역순/오류 기간)<br>- 테스트: apps/holiday-planner-web/src/core/validation.test.ts ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V2·결함 종류 대응. 계획의 목록 그대로이며 `monthsInPeriod` 한 달 안 기간과 해 넘김은 결과가 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · widget `test/acceptance/r3/guideLines.test.ts` TC-029 green(부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=3b4a8be files=3`). V2(batch 3 몫) 충족 · 전체 unit 층 green. V3 충족 · static: Grep `\b(dayKind\|closureEntries\|DayKind\|ClosureEntry)\b` 를 `src`·`app` 각각에서 0건, 전체 래퍼의 typecheck·lint 오류 0건. V4 충족 · static `git diff origin/epic/toy-venture-go-r3 -- src/core/breakPlanner.ts` 에 `DayKind`·`dayKind` 블록과 `ClosureEntry` 이하 삭제뿐이고 `planBreak`·`breakHints` 몸통 줄 변경 없음, unit `breakPlanner.test.ts` 의 `planBreak`·`breakHints` 기대값 변경 없이 green(38행 단언 한 줄 삭제 제외). V5 충족 · unit `src/build/guideData.test.ts` 새 시험 넷 green. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=3b4a8be tree=a89a61ba25c7d391982808ae5be5e81a97d122b9 tests_run=251 skipped=0` | skip: graphify-out/graph.json 없음(`graphify explain "closureEntries"` 가 graph file not found). 대신 Grep 으로 확인: 삭제한 `dayKind`·`DayKind` 호출은 `screens.tsx` 1곳, `closureEntries` 는 `guideData.ts` 1곳과 `breakPlanner.test.ts`, 모두 이 batch 에서 고쳐 `src`·`app` 에 0건. caller 5 이하 | 판별자 `assertServerHasScheduleRows` 의 `!== undefined` 를 `=== undefined` 로 임시 교체 → `guideData.test.ts` 새 시험 3개 red(오류 없이 통과하는 첫 시험, 빈 배열을 옛 서버로 보는 둘째, cache 옛 자료를 통과시키는 셋째), `GATE_PARTIAL_RESULT=red`. Edit 로 원복한 뒤 green | - 테스트: apps/holiday-planner-web/src/build/guideData.test.ts ← V5 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (새 시험. scheduleRows 칸 없음 대 빈 배열, api 신규 자료 대 디스크 cache 자료, fixture 출처 면제)<br>- 테스트: apps/holiday-planner-web/src/build/guideData.test.ts ← V1 보조 — 기존 `guideLines` 시험 둘의 기대값 변경(케이스 수 변화 없음)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개(새 시험), 모두 V5·null 빈값 대응. 기존 시험 이름 하나를 `옛 응답의 휴업일이 이어지면 날짜 범위 한 줄로 나온다` 로 바꿈<br>- 지운 시험: `breakPlanner.test.ts` 의 `dayKind` describe 셋과 `closureEntries` describe 넷, 38행 단언 한 줄(지운 심볼의 시험이라 새 시험으로 이어받지 않음. 05-06 수업일 판정은 `scheduleClassifier.test.ts` 몫)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V5 충족 · unit `src/build/guideData.test.ts` green(부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 files=1`). 리뷰 지적: 이 검사가 생기기 전 빌드가 남긴 디스크 cache 에 `scheduleRows` 가 없으면 서버가 새것이어도 빌드가 멈췄다. 판정 요약 (3)의 「cache 자료도 돌려주기 전에 검사」 를 「cache 자료에 칸이 없으면 cache 를 버리고 다시 받는다」 로 바꿨다. 서버가 준 자료는 그대로 검사한다 | skip: export 심볼 시그니처 변경 없음(비공개 `hasScheduleRows` 만 더함) | `if (hasScheduleRows(cached)) return cached` 를 `return cached` 로 임시 교체 → 아래 두 시험 red(`GATE_PARTIAL_RESULT=red`, 2 failed / 21 passed). Edit 로 원복한 뒤 green | - 테스트: apps/holiday-planner-web/src/build/guideData.test.ts ← V5 — 기존 cache 시험 하나를 둘로 바꿈(케이스 1개 → 2개) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트 이름: `디스크 cache 의 옛 자료에 scheduleRows 가 없으면 cache 를 쓰지 않고 서버에서 다시 받는다`, `디스크 cache 가 옛 자료이고 서버도 scheduleRows 를 주지 않으면 같은 오류로 멈춘다`<br>- 케이스 판단: 다시 받기와 다시 받아도 옛 서버인 경우는 결과가 달라 둘로 나눔<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 시험 자료 값(`calA`~`calD`)의 원문은 `context/TASK-0d.md` 1절이다. `scheduleClassifier.test.ts` 는 그 값을 인라인으로 다시 쓴다. QA 파일 `r3Helpers.tsx` 를 import 하지 않는 이유는 2절 표에 있다.
- TC-toy-venture-go-r3-001~008 도 이 함수를 부르지만 화면을 함께 보아 TASK-3·4 에 배정됐다(task N절). 이 task 의 V1 은 TC-029 하나다.
- 결과 화면의 일부 학년 목록·자료 날짜 표시와 `PlannerProvider` 의 `planInputOf` 전환은 이 task 가 하지 않는다(판정 요약 (4), 미결 사안).
