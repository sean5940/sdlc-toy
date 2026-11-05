<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-3
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-3.md
  - .planning/epics/toy-venture-go-r3/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 화면 Key 를 r3 로 옮기고 결과 화면에 두 목록·자료 날짜·날짜 종류 띠를 그린다

## 판정 요약

- 만드는 것: r2 상수 74개를 지우고 모든 `data-ux-key` 를 r3 상수로 바꾼다(batch 1). `calculate` 가 `planInputOf` 로 연휴를 계산하고 날짜 칸 띠가 `stripLabel` 로 칸 글자를 단다(batch 2). 학교 휴업일과 일부 학년 날 두 목록과 없음 안내를 그린다(batch 3). 자료 날짜 도장과 공지 안내와 신고 링크를 한 묶음으로 고정한다(batch 4). 파일 15개(신규 3개 수정 12개)를 batch 4개로 나눈다.
- 지금 판정할 것: 여섯 건이다. (2)~(5)는 brief 원문과 다르거나 원문에 없는 것을 이 plan 이 정했다. (6)은 분할 기준을 넘긴다.
  - (1) task 는 「`calculate` 가 `PlanResult.view` 를 채운다」 고 적었다. `PlannerProvider.tsx:77` 이 이미 채운다(TASK-0a). 남은 변경은 78-85행 `planBreak` 입력을 `planInputOf(view, calendar, today)` 로 바꾸는 한 줄이다.
  - (2) brief 5.2 문구 표에 「날짜 칸 띠 달 표시 2027년 5월」 이 있는데 Key 도 배치도 없다. 띠 바로 위 한 줄 캡션(Key 없음)으로 둔다. 달이 바뀌면 `2027년 4월 ~ 2027년 5월` 이다.
  - (3) 날짜 칸 고정 폭 104 에 방학 줄의 `시작 ~ 끝` 이 한 줄로 안 들어간다. 날짜 칸 안에서 접는다. DESIGN.md 는 「이름 칸만 줄을 바꾼다」 고 적어 어긋난다. 날짜를 두 요소로 가르면 줄 문구 `날짜 이름` 이 한 요소 문구로 안 읽힌다.
  - (4) 연차 날의 칸 글자. brief 는 「연차 글자를 더한다」 고 적었다. 지난 반복 구현과 단위 시험(`ResultScreen.test.tsx:86-92`)과 UXDR-0003 부연 1 은 「연차」 가 종류 글자를 대신한다. 지난 반복대로 대신한다. 더하는 쪽이면 칸 글자가 두 줄이 되고 단위 시험 하나가 바뀐다. PNG 는 Product 에만 있어 못 봤다.
  - (5) brief 5.2 순서는 띠 다음이 미공개 표시이고 그 다음이 연차 두 줄이다. 지금 코드는 연차 두 줄 뒤다. brief 순서로 옮긴다.
  - (6) batch 1 은 파일 10개에 치환 약 300곳이라 「파일 5개 또는 200줄」 을 넘는다. 오케스트레이터 지시가 Key 일괄 교체를 한 batch 로 두라고 했다. 한 요소에 `data-ux-key` 가 하나뿐이라 반쯤 옮긴 상태는 타입 검사를 못 넘는다. 책임이 하나라 한 커밋으로 둔다.
- 남은 위험: 375px 넘침은 jsdom 에서 못 잰다(클래스 단언뿐). `r3/resultScreen.test.tsx` 는 TC-003~008 이 한 파일에 있어 batch 4 에서야 파일 단위로 green 이 된다. TASK-4 도 `screens.tsx` 를 고쳐 import 블록에서 병합 충돌이 날 수 있다. 그래프가 없어 fan-in 은 Grep 으로 셌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| DESIGN.md 색 hex 를 `app/globals.css` 잠정 토큰에 옮기는 담당 task | 오케스트레이터(다른 task 파일은 이 문서가 읽지 않는다) | 담당 task 를 정하거나 이 task 테마 항을 「새 색을 더하지 않는다」 에서 「토큰 값을 DESIGN.md 로 맞춘다」 로 고친다. 그때까지 기존 토큰 이름으로만 쓴다(A8) |

## 1. 가정·전제

이미 있는 `/result` 화면에 요소를 더하는 일이라 컨테이너 대안(라우트 모달 시트)은 해당 없다. 결함 수정 task 가 아니라 근본 원인 표는 뺐다.

- A1: 순수 함수는 `src/core/scheduleClassifier.ts` 에 있고 안 고친다. 쓰는 것은 `classifySchedule` `planInputOf` `closureLines` `partialLines` `dataDateText` `stripLabel` 이다. `stripLabel(day, holidays)` 는 `holiday` 종류에서 `holidays` 에 있으면 `공휴일` 이고 아니면 `주말` 이다.
- A2: `calculate` 는 `planBreak({ ...planInputOf(view, calendar, today), leaveDays })` 로 부른다. 옛 응답(`scheduleRows` 없음)은 `schoolClosures` 의 날이 `closure` 라 결과가 지난 반복과 같다. r2 인수 시험 달력은 모두 옛 응답 꼴이다(`acceptanceHelpers.tsx:36-56`).
- A3: 두 목록은 `plan !== null` 일 때만 그린다. `plan === null` 이면 지난 반복처럼 `result_empty` 하나만 보이고 띠와 연차 줄과 두 목록은 없다. 도장 묶음과 신고 링크와 알림 칸은 늘 남는다.
- A4: 목록 줄 문구는 `closureLines(view)`·`partialLines(view)` 가 준 문자열이다. 화면은 `splitListLine(line)` 으로 날짜 칸과 이름 칸을 가른다. 정규식 `^(\d{4}-\d{2}-\d{2}(?: ~ \d{4}-\d{2}-\d{2})?)(?: (.+))?$` 가 맞으면 `{ dates, name }` 이고 아니면 `{ dates: '', name: line }` 이다. 두 칸 사이에 공백 문자 `{' '}` 를 두어 요소 문구가 `2027-05-03 재량휴업일` 한 줄로 읽히게 한다.
- A5: 띠는 지난 반복처럼 추천 구간 앞뒤 하루씩 더 그린다. 칸 날짜가 `view.days` 에 없으면(계산 기간 밖) 주말이거나 `calendar.holidays` 에 있을 때 `holiday` 로 그리고 아니면 `workday` 로 그린다(`ResultScreen.test.tsx:78` 의 04-30 `수업` 단언 유지).
- A6: 칸 글자는 연차 날이면 `연차` 이고 아니면 `stripLabel` 이다. 숫자가 빨강(`text-destructive`)인 때는 일요일이거나 글자가 `공휴일` 이거나 종류가 `closure` 일 때다(토요일은 아니다. 이제 `DateKind.holiday` 가 주말도 든다). `휴업` 글자도 빨강 굵게 한다. `partial_grade` 칸은 `border border-dashed border-muted-foreground`(1px)를 두르고 `일부 학년` 은 좁으면 두 줄(`leading-tight text-center`)이며 숫자는 빨강이 아니다.
- A7: 결과 화면 순서는 기준 줄 제목 `break_range` 달 캡션 띠 `unpublished_note` 연차 두 줄 두 목록(또는 `closure_empty`) 도장 묶음(`data_date` 또는 `data_date_unknown` 아래 `school_notice` 아래 `report_link`) 알림 칸이다. 달 캡션은 첫 칸과 끝 칸의 달을 `monthsInPeriod` 로 구해 하나면 `formatKoreanMonth`, 둘 이상이면 첫 달 ` ~ ` 끝 달이다.
- A8: 새 색은 없다. ink 는 `foreground` ink-muted 는 `muted-foreground` holiday 는 `destructive` action 은 `primary` 로 쓴다. 추천 구간 칸의 raised 면은 `bg-secondary` 이고 알림 칸은 지금대로 `bg-card` 다. 반지름 4 는 `rounded-[4px]` 다. 날짜 칸은 `w-[104px] shrink-0 tabular-nums` 이고 일부 학년 날짜는 그 안 `border border-dashed border-muted-foreground rounded-[4px] px-1` 이다. 도장은 `border-2 border-foreground rounded-[4px] px-2 py-1 text-sm font-bold max-w-full break-words` 다.
- A9: `plan_calculated` 새 매개변수 값은 안 건드린다(TASK-5). `screens.tsx:446-449` 의 스텁 값과 `ResultScreen.test.tsx:224-234` 의 스텁 단언이 남는다.
- A10: 시험은 엔지니어 소유 `src/ui/*.test.tsx` 에 둔다. QA 의 `r3Helpers.tsx` 는 import 하지 않고(최상위 `afterEach` 와 앱 전체를 끌어온다) 시험 자료를 인라인으로 만든다. `ScheduleLists` 는 줄 배열을 받아 그리므로 시험이 `Provider` 없이 돈다.
- A11: 새 컴포넌트는 `DateStrip.tsx` 와 `ResultSections.tsx` 로 나눈다. `screens.tsx` 가 1108줄이고 TASK-4 가 같은 파일을 고쳐서 충돌 면을 줄이려는 것이다. `ResultScreen` 은 `screens.tsx` 에 남아 둘을 조립한다. `app/` 는 안 바꾼다(`app/` 에 r2 Key 없음을 Grep 으로 확인).

### 화면 명세 (brief 5.2 UX-toy-venture-go-r3-02 문구 표 원문. `na:` 상태는 loading error offline)

| 자리 | 문구 |
|---|---|
| 서비스 이름(머리글·문서 제목) | 가족 연휴 계산기 |
| 기준 줄(예시) | 예시초등학교, 연차 2일 기준 |
| 제목 | 함께 쉬는 가장 긴 연휴 |
| 추천 구간(꼴: `시작 ~ 끝, N일`, 예시) | 2027-05-01 ~ 2027-05-03, 3일 |
| 추천 구간(empty 예시) | 2027-05-01 ~ 2027-05-02, 2일 |
| 날짜 칸 띠 달 표시(꼴, 예시) | 2027년 5월 |
| 날짜 칸 종류 글자(주말) | 주말 |
| 날짜 칸 종류 글자(공휴일) | 공휴일 |
| 날짜 칸 종류 글자(학교 휴업일) | 휴업 |
| 날짜 칸 종류 글자(일부 학년 날) | 일부 학년 |
| 날짜 칸 종류 글자(수업일) | 수업 |
| 날짜 칸 연차 표시 | 연차 |
| 추천 구간 막대(꼴, 예시) | 함께 쉬는 3일 |
| 추천 구간 막대(empty 예시) | 함께 쉬는 2일 |
| 미공개 표시(날짜 포함 꼴, 예시) | 2027-05-10 이후 학사일정 미공개 |
| 연차 날짜 라벨 | 연차 쓸 날 |
| 연차 날짜 목록(꼴: 날짜를 쉼표로, 예시) | 2027-05-03 |
| 연차 0일일 때 | 연차 없이 쉬는 구간이에요 |
| 쓴 연차 라벨 | 쓴 연차 |
| 쓴 연차(꼴: `연차 N일 사용`, 예시) | 연차 1일 사용 |
| 쓴 연차(empty 예시) | 연차 0일 사용 |
| 학교 휴업일 목록 제목 | 계산에 넣은 학교 휴업일 |
| 학교 휴업일 줄(꼴: `날짜 행사 이름`, 예시) | 2027-05-03 재량휴업일 |
| 이어지는 휴업일 줄(꼴: `시작 ~ 끝 행사 이름`, 예시) | 2027-07-23 ~ 2027-08-16 여름방학 |
| 일부 학년 날 목록 제목 | 일부 학년만 쉬는 날(계산에서 뺌) |
| 일부 학년 날 줄(꼴: `날짜 행사 이름(N·N학년)`, 예시) | 2027-05-04 학년 체험학습 휴업(1·2학년) |
| 휴업일 없음 | 계산 기간에 학교 휴업일이 없어요 |
| 자료 날짜(꼴: `NEIS 자료 YYYY-MM-DD 기준`, 예시) | NEIS 자료 2027-04-28 기준 |
| 자료 날짜 모름 | 자료 날짜를 확인하지 못했어요 |
| 공지 확인 안내 | 학교 공지로 날짜를 확인하세요 |
| 신고 링크 | 학사일정 오류 신고 |
| 알림 칸 제목 | 학사일정이 바뀌면 알려 드려요 |
| 알림 칸 설명 | 고른 학교의 휴업일이 바뀌면 이메일로 알려 드리는 유료 알림을 준비하고 있어요. |
| 가격 보기 버튼 | 가격 보기 |
| 빈 결과(학사일정 미공개) | 이 학교의 다음 학사일정이 아직 공개되지 않았어요 |
| 바닥글 링크 | 서비스 안내 |

요소와 Key. 상수는 `uxKeys.ts` 의 `toyVentureGoR302<이름>` 이고 값은 `ux.toy_venture_go_r3.02.<snake 이름>` 이다.

| 요소 | 상수 이름 | DOM·배치 |
|---|---|---|
| 서비스 이름과 바닥글 링크 | `ServiceName` `ServiceGuideLink` | `SiteHeader`·`SiteFooter` 의 화면 번호 표가 고른다. 이름만 r3 로 바꾼다 |
| 추천 구간 연차 날짜 쓴 연차 | `BreakRange` `LeaveDates` `LeaveUsed` | `p` 한 요소씩. 지금 그대로 |
| 미공개 표시 | `UnpublishedNote` | 띠 바로 아래. `scheduleEnd !== null` 일 때 |
| 휴업일 목록 | `ClosureList` `ClosureItem` | `section` 안에 `h2` 제목과 `ul`. 줄은 `li` |
| 일부 학년 목록 | `PartialList` `PartialItem` | 위와 같은 꼴 |
| 없음 안내 | `ClosureEmpty` | 두 줄 배열이 모두 비면 두 목록 자리에 `p` 하나 |
| 자료 날짜 도장 | `DataDate` 또는 `DataDateUnknown` | 도장 모양 `p`. 하나만 그린다 |
| 공지 안내와 신고 링크 | `SchoolNotice` `ReportLink` | 도장 아래 `p` 그 아래 `a`(누르면 `schedule_report_click` 뒤 `/report`. 지금 그대로) |
| 알림 칸 | `AlertTitle` `PricingOpenButton` | 맨 아래. 펼친 안쪽은 `toyVentureGoR303*` |
| 빈 결과 | `ResultEmpty` | `plan === null` 일 때 |

## 2. 영향 파일

경로는 Read 또는 Grep 으로 실재를 확인했다(앞 `apps/holiday-planner-web/` 생략). 신규 3개는 읽은 원본이 출처다. 이 worktree 에는 그래프가 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `src/ui/uxKeys.ts` | 수정(지움) | 1-75행 `toyVentureGoR2*` 74개와 빈 줄을 지운다. r3 91개(76-166행)와 `uxKey`·`byUxKey` 는 그대로 | read |
| `src/ui/screens.tsx` | 수정 | import 와 133곳 사용을 r3 로 바꾼다(batch 1). `ResultScreen` 을 A7 순서로 짜고 `stripKindOf` `StripKind` `stripKindLabels` `StripDay` `planStrip` `StripCell` `stripPadDays` 를 `DateStrip.tsx` 로 옮기거나 지운다(batch 2). 맨 위 「스텁」 주석을 지운다 | read |
| `src/ui/SchoolGuideView.tsx` | 수정(Key 이름만) | `toyVentureGoR206*` 8종을 `toyVentureGoR306*` 로 바꾼다. 목록 문구와 자료 날짜는 TASK-6 몫이다 | read |
| `src/ui/PlannerProvider.tsx` | 수정 | 78-85행 `planBreak` 입력을 `planInputOf` 로 바꾸고 낡은 주석을 지운다 | read |
| `src/ui/DateStrip.tsx` | 신규 | 날짜 칸 띠(달 캡션 칸 막대 칸 글자 A5~A7) | read |
| `src/ui/ResultSections.tsx` | 신규 | `ScheduleLists`(두 목록 없음 안내 `splitListLine`)와 `SourceStamp`(도장 공지 안내 신고 링크) | read |
| `src/ui/PlannerProvider.test.tsx` | 수정 | 일부 학년 날을 빼고 구간이 정해지는 시험(batch 2) | read |
| `src/ui/ResultScreen.test.tsx` | 수정 | batch 1 Key 이름. batch 2 띠 칸 시험. batch 4 도장과 빈 결과 시험 | read |
| `src/ui/ResultSections.test.tsx` | 신규 | 한쪽만 빌 때 제목 숨김 줄 분해 칸 클래스(batch 3) | read |
| `src/ui/AlertPanel.test.tsx` | 수정(Key 이름만) | 71곳 | read |
| `src/ui/SchoolSearchScreen.test.tsx` | 수정(Key 이름만) | 44곳 | read |
| `src/ui/ReportScreen.test.tsx` | 수정(Key 이름만) | 36곳. 단언은 TASK-4 몫이라 안 바꾼다 | read |
| `src/ui/AboutScreen.test.tsx` | 수정(Key 이름만) | 9곳 | read |
| `src/ui/ConsentBanner.test.tsx` | 수정(Key 이름만) | 6곳 | read |
| `src/ui/MemoryPlannerApp.test.tsx` | 수정(Key 이름만) | 6곳. 62-63행은 `ux.toy_venture_go_r2.${number}.…` 템플릿 문자열이라 타입 검사가 못 잡고 V3 문자열 검색이 잡는다 | read |

**손대지 말 것**:

- `src/core/` 전체(TASK-2 가 끝냈다)와 `PlanResult` 모양. `calculate` 의 순서(`fetchCalendar` 다음 분류 다음 계산 다음 `saveSchool` 다음 `setResult` 다음 `push('/result')`)는 `PlannerProvider.test.tsx` 에 걸려 있다.
- `screens.tsx` 의 `ReportScreen` `ReasonRow` `ReportCalendar` 스텁(TASK-4)과 `plan_calculated` 매개변수 값(`:441-451`). Key 이름만 바꾼다.
- `AppShell.tsx` `AppFrame.tsx` `HomeIntro.tsx` `MemoryPlannerApp.tsx`: r2 Key 가 없음을 Grep 으로 확인했다.
- `app/` 아래 전부(`globals.css` 포함)와 QA 소유 `test/acceptance/**` `e2e/**`.
- 결과 주소에 학교 정보를 싣지 않는 규칙 동의 안내 판 알림 칸 펼침·사전 등록 동작. `AlertPanel` 본문은 Key 이름만 바꾼다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 화면 Key 를 r3 상수로 옮기고 r2 상수를 지운다 | `src/ui/uxKeys.ts`, `src/ui/screens.tsx`, `src/ui/SchoolGuideView.tsx`, `src/ui/AlertPanel.test.tsx`, `src/ui/SchoolSearchScreen.test.tsx`, `src/ui/ReportScreen.test.tsx`, `src/ui/AboutScreen.test.tsx`, `src/ui/ConsentBanner.test.tsx`, `src/ui/MemoryPlannerApp.test.tsx`, `src/ui/ResultScreen.test.tsx` | 새 시험 없음(치환뿐). 전체 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 와 4절 V2 행의 `--only` 묶음 |
| 2 | 계산이 날짜 종류를 쓰고 날짜 칸 띠가 종류 글자를 단다 | `src/ui/PlannerProvider.tsx`, `src/ui/PlannerProvider.test.tsx`, `src/ui/DateStrip.tsx`(신규), `src/ui/screens.tsx`, `src/ui/ResultScreen.test.tsx` | 새 시험 `PlannerProvider.test.tsx`·`ResultScreen.test.tsx`. 중간 확인 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/ui/PlannerProvider.test.tsx --only apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` |
| 3 | 결과 화면에 학교 휴업일과 일부 학년 날 두 목록을 나눠 그린다 | `src/ui/ResultSections.tsx`(신규 `ScheduleLists`), `src/ui/ResultSections.test.tsx`(신규), `src/ui/screens.tsx` | 새 시험 `ResultSections.test.tsx`. 중간 확인 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/ui/ResultSections.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/guideCalculator.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/alertPanel.test.tsx` (TC-015 와 022 green) |
| 4 | 자료 날짜 도장과 공지 확인 안내와 신고 링크를 한 묶음으로 고정한다 | `src/ui/ResultSections.tsx`(`SourceStamp` 추가), `src/ui/screens.tsx`, `src/ui/ResultScreen.test.tsx` | 새 시험 `ResultScreen.test.tsx`. 중간 확인 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/ui/ResultScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/resultScreen.test.tsx`. 마무리는 아래 |

화면 batch(2 3 4)의 `design_md: .planning/epics/toy-venture-go-r3/brief.md 「5.9 프로젝트 DESIGN.md」`. batch 1 은 화면 모양이 안 바뀌어 해당 없다.

마무리(batch 4 뒤)는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 한 번과 4절 V1·V2 의 `--only` 묶음 한 번이다. 전체 게이트는 인수 시험을 뺀 unit 층이라 V1·V2 는 `--only` 로만 확인된다.

커밋 메시지 초안:

1. `refactor(holiday-planner-web): 화면 Key 를 r3 레지스트리 상수로 옮기고 r2 상수를 지운다`
2. `feat(holiday-planner-web): 결과 화면 계산과 날짜 칸 띠가 날짜 종류를 쓴다`
3. `feat(holiday-planner-web): 결과 화면에 학교 휴업일과 일부 학년 날 두 목록을 나눠 보인다`
4. `feat(holiday-planner-web): 결과 화면에 자료 날짜 도장과 공지 확인 안내를 묶어 고정한다`

batch 별 메모:

- batch 1 치환은 `toyVentureGoR2<NN><Name>` 을 `toyVentureGoR3<NN><Name>` 으로, `ux.toy_venture_go_r2.` 를 `ux.toy_venture_go_r3.` 로 바꾸는 두 가지다. r2 74개마다 같은 이름의 r3 상수가 있음을 `uxKeys.ts` 를 읽어 확인했다(91개에서 신규 17개를 뺀 수). 저장소 파일은 `Edit` 로 고친다. 편집 전 사본을 `$SCRATCH` 에 떠 두고 `git diff` 가 이름 치환 줄뿐인지 대조한다(`~/.ai-config/references/bulk-text-edit.md` 3절). `uxKeys.ts` 의 r2 블록은 마지막에 지운다. 먼저 지우면 중간 타입 검사가 깨진다. import 정렬은 새로 하지 않는다.
- batch 2 에서 `screens.tsx` 의 `isWeekend` `weekdayOf` `koreanWeekdayShort` `addDays` `daysBetween` `IsoDate` `BreakPlan` `PlanResult` import 가 옮겨 가거나 안 쓰인다. 안 쓰는 import 는 지운다(`no-unused-vars`).
- batch 3 이 끝나면 `r3/guideCalculator.test.tsx`(TC-015)와 `r3/alertPanel.test.tsx`(TC-022)가 파일 단위로 green 이다. `r3/resultScreen.test.tsx` 는 TC-007·008 때문에 batch 4 에서 green 이 된다.

## 4. 검증 매핑

명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 가 대신 돌린다. 래퍼의 `--only` 는 시험 파일 단위라 파일 안 일부 TC 만 고르지 못한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | widget | QA 소유 `r3/resultScreen.test.tsx` `r3/guideCalculator.test.tsx` `r3/alertPanel.test.tsx`(수정 금지)를 돌린다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/test/acceptance/r3/resultScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/guideCalculator.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/alertPanel.test.tsx`. 단언은 아래 「인수 시험 단언 요약」 | `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/resultScreen.test.tsx test/acceptance/r3/guideCalculator.test.tsx test/acceptance/r3/alertPanel.test.tsx` 에서 TC-toy-venture-go-r3-003·004·005·006·007·008·015·022 가 green 이다(widget 층, CIC-0009 와 같은 실행기). |
| V2 | 1, 4 | widget | r2 회귀 인수 시험 열 파일을 batch 1 직후와 batch 4 직후에 돈다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/test/acceptance/aboutConsent.test.tsx --only apps/holiday-planner-web/test/acceptance/alertPanel.test.tsx --only apps/holiday-planner-web/test/acceptance/breakPlanner.test.tsx --only apps/holiday-planner-web/test/acceptance/consentAnalytics.test.tsx --only apps/holiday-planner-web/test/acceptance/events.test.tsx --only apps/holiday-planner-web/test/acceptance/guideCalculator.test.tsx --only apps/holiday-planner-web/test/acceptance/leaveDays.test.tsx --only apps/holiday-planner-web/test/acceptance/requestStates.test.tsx --only apps/holiday-planner-web/test/acceptance/resultScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/schoolSearch.test.tsx`. 부딪쳐 못 고치는 r2 TC 가 있으면 TC-ID 를 6절에 적고 blocked 로 둔다 | TASK-0d 가 Key 를 옮긴 r2 회귀 widget TC 가 green 이다. `npm --prefix apps/holiday-planner-web run test -- test/acceptance --exclude 'test/acceptance/r3/**'` 의 실패가 0건이다(widget 층). 실패한 r2 TC 가 r3 요구(REQ-toy-venture-go-r3-001~013)와 부딪쳐 고칠 수 없으면 그 TC-ID 를 적고 이 task 를 blocked 로 둔다(테스트 계획 5절을 고칠 상류 결함). |
| V3 | 1 | static | Grep 도구(셸 재귀 grep 은 hook 이 막는다)로 패턴 `toyVentureGoR2\|ux\.toy_venture_go_r2` 를 `apps/holiday-planner-web/src` 와 `apps/holiday-planner-web/app` 에서 찾아 0건을 본다. 패턴 `^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = ` 를 `src/ui/uxKeys.ts` 에서 세어 91 을 본다. batch 2~4 끝에서 다시 센다 | r2 Key 가 코드에 없다. `grep -rlE "toyVentureGoR2\|ux\.toy_venture_go_r2" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 빈 출력이고 `grep -cE "^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = " apps/holiday-planner-web/src/ui/uxKeys.ts` 가 91 이다(static 층). |
| V4 | 1, 2, 3, 4 | static | 전체 래퍼 안의 `typecheck` 와 `lint` 가 batch 마다 오류 0건이다. batch 1 은 import 이름 누락 batch 2 는 안 쓰는 import 를 본다 | `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이고 `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이다. 결과 화면 단위 시험이 한쪽 목록만 빌 때 빈 목록의 제목이 없음과 띠 칸 글자(「주말」「공휴일」「휴업」「일부 학년」「수업」)를 확인한다(static·unit 층). |
| V4 | 2 | unit | `ResultScreen.test.tsx` 띠 칸 글자 다섯 | 위와 같음 |
| V4 | 3 | unit | `ResultSections.test.tsx` 한쪽만 빌 때 빈 목록 제목 없음 | 위와 같음 |
| V4 | 1, 2, 3, 4 | unit | 전체 unit 층(`--exclude '**/acceptance/**'`)이 래퍼 안에서 batch 마다 green 이다 | 위와 같음 |
| V5 | 4 | static | batch 마다 그리고 마무리에서 `git diff --name-only origin/epic/toy-venture-go-r3` 를 읽어 모든 경로가 `apps/holiday-planner-web/src/` 아래임을 본다. 구현 문서 `.planning/epics/toy-venture-go-r3/impl/TASK-3.md`(6절 기록 포함)는 뺀다 | 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `apps/holiday-planner-web/src/`·`apps/holiday-planner-web/app/` 아래다. |

### 인수 시험 단언 요약 (시험 파일을 읽었다. 구현이 맞출 DOM·Key·문구)

공통: `openResult(leave, calendar)` 는 학교를 저장하고 `/` 에서 `toyVentureGoR301LeaveDaysInput` 에 연차를 치고 `toyVentureGoR301CalculateButton` 을 눌러 `/result` 로 간다. `text()` 는 공백을 접는다. 오늘은 `2027-05-01`(토)이고 초등학교다. 자료 A 는 05-03 이 `휴업일` 전 학년 `Y`(`재량휴업일`)이고 05-04 가 `휴업일` `Y,Y,N,N,N,N`(`학년 체험학습 휴업`)이다. 05-05 는 `holidays` 이고 `scheduleEnd` 는 05-09 다. 분류는 `schoolClosures` 가 아니라 `scheduleRows` 로 한다.

| TC | 파일 | 단언 | 구현이 맞출 것 |
|---|---|---|---|
| 003 | `r3/resultScreen` | `planInputOf(...).schoolClosures` 가 `['2027-05-03']`. 연차 2일에 `break_range` `2027-05-01 ~ 2027-05-03, 3일` `leave_dates` 정확히 `2027-05-03` `leave_used` `연차 1일 사용` | batch 2 의 `planInputOf` 전환. `leave_dates` 요소에는 날짜만 둔다(`연차 쓸 날` 라벨은 요소 밖) |
| 004 | 같은 파일 | 자료 B(05-04 가 `공휴일` 전 학년 `Y`)에서 `2027-05-01 ~ 2027-05-05, 5일` `2027-05-03, 2027-05-04` `연차 2일 사용` | 같음 |
| 005 | 같은 파일 | `closure_list` 안 `closure_item` 정확히 1개 `2027-05-03 재량휴업일` 이고 목록 문구에 제목 `계산에 넣은 학교 휴업일`. `partial_list` 안 `partial_item` 1개 `2027-05-04 학년 체험학습 휴업(1·2학년)` 이고 제목 `일부 학년만 쉬는 날(계산에서 뺌)`. 두 목록에 `2027-05-06` 없음. `closure_empty` 없음 | `section[Key]` 가 `h2` 와 `ul` 을 품는다. `li[Key]` 문구가 `날짜 이름` 한 줄이다(A4) |
| 006 | 같은 파일 | 자료 C(05-03·04 구분 `null`)에서 `closure_empty` `계산 기간에 학교 휴업일이 없어요`. 두 목록과 두 item 이 0개. `break_range` `2027-05-01 ~ 2027-05-02, 2일` | 두 배열이 모두 빌 때만 `closure_empty`. 띠와 연차 줄은 그대로 |
| 007 | 같은 파일 | `data_date` `NEIS 자료 2027-04-28 기준` `school_notice` `학교 공지로 날짜를 확인하세요`. `data_date_unknown` 없음 | `dataDateText(view.dataLoadDate)`. 요소 하나에 문구만 둔다(정확 비교) |
| 008 | 같은 파일 | 자료 D(모든 `loadedAt` null)와 옛 응답(`scheduleRows` 칸 없음) 모두 `data_date_unknown` `자료 날짜를 확인하지 못했어요`. `data_date` 없음. 화면 전체 문구에 `NEIS 자료` 없음 | `view.dataLoadDate === null` 이면 `data_date_unknown`. 화면 어디에도 `NEIS 자료` 를 안 쓴다 |
| 015 | `r3/guideCalculator` | `/schools/7010001` 에서 `toyVentureGoR306SelectedSchool` 에 `예시초등학교`. 연차 2 입력 후 계산. `fetchCalendar` 인자 `[school, '2027-05-01']`. `/result` 에서 `break_range` `2027-05-01 ~ 2027-05-03, 3일` 이고 두 item 문구가 TC-005 와 같다. 주소와 이동 경로에 `7010001`·`예시초등학교` 없음 | batch 1 Key 와 batch 3 목록. `GuideCalculator` 흐름은 그대로 |
| 022 | `r3/alertPanel` | 동의한 상태에서 알림 제목 `학사일정이 바뀌면 알려 드려요` 이고 두 목록 Key 가 같은 화면에 있다. `가격 보기` 뒤 `학년도 알림 이용권 3,900원`. 구매 버튼 뒤 주소 `/result` 와 `아직 결제를 받지 않아요` 와 초점 `ux.toy_venture_go_r3.03.email_input`. 등록 뒤 `preregister` 1회와 `등록됐어요`. 이벤트는 `pricing_view` `purchase_intent_click` `alert_signup_submit` 뿐이고 params 에 이메일 학교 코드 학교 이름 없음 | `AlertPanel` 동작은 그대로. Key 이름만 r3 로(batch 1). 두 목록은 알림 칸 위에 둔다 |

r2 회귀 인수 시험이 r3 요구와 부딪칠 곳은 찾지 못했다. 근거는 셋이다. (a) r2 달력 네 자료는 모두 `scheduleRows` 없는 옛 응답 꼴이라 A2 갈래로 계산 입력이 같다. r2 TC-009(`2027-05-01 ~ 2027-05-05, 5일`) 010(미공개 표시 `2027-05-05`) 011(빈 결과)이 선다. (b) r2 시험은 DOM 을 Key 로만 보고 `textContent`·`querySelectorAll` 은 헬퍼 `el`·`text` 에서만 쓴다(Grep 확인). (c) r2 `events`·`consentAnalytics` 는 `plan_calculated` 새 매개변수를 단언하지 않는다(Grep 확인). 그래도 batch 1 과 4 직후 실제로 돈다. 실패하면 TC-ID 를 6절에 적고 V2 규정대로 blocked 로 둔다.

### 쓸 시험 (시험 이름은 상황과 결과를 한 문장으로 쓴다)

batch 1: 새 시험 없음. 기존 시험은 이름 치환 외에 한 글자도 안 바꾼다.

batch 2 `src/ui/PlannerProvider.test.tsx`(결함 종류는 판정 순서):

- `scheduleRows 로 일부 학년 날이 정해진 달력은 그날을 휴업으로 세지 않고 추천 구간을 계산한다`: `scheduleEnd '2027-05-09'` `holidays ['2027-05-05']` `schoolClosures ['2027-05-03','2027-05-04']` 에 `scheduleRows` 두 행(05-03 전 학년 `Y` 05-04 `Y,Y,N,N,N,N`)을 넣고 연차 2일로 계산한다. `result.plan` 이 `{ start '2027-05-01' end '2027-05-03' days 3 leaveDates ['2027-05-03'] }` 이고 `result.view.partialDates` 가 `['2027-05-04']` 이다.

batch 2 `src/ui/ResultScreen.test.tsx`(결함 종류는 화면 동작. 시험 자료는 인라인):

- `분류 결과가 휴업일인 칸은 휴업 글자와 빨간 숫자를 갖는다`: 연차 0일이면 구간 05-01~05-02 뒤 05-03 칸이 `휴업` 글자와 `text-destructive` 숫자를 갖는다.
- `일부 학년 날 칸은 점선 테두리와 일부 학년 글자를 갖고 숫자는 빨갛지 않다`: 연차 2일이면 05-04 칸이 `border-dashed` 와 `일부 학년` 을 갖는다.
- `띠 칸 글자는 주말 공휴일 휴업 일부 학년 수업 다섯 가지로 나온다`: 기존 `주말` `공휴일` `수업` 단언에 `휴업` 과 `일부 학년` 을 더해 합쳐도 된다.
- `달이 한 개인 구간은 달 하나를 달이 바뀌는 구간은 처음과 끝 달을 띠 위에 보인다`
- `미공개 표시는 띠 아래 연차 쓸 날 줄보다 앞에 있다`

batch 3 `src/ui/ResultSections.test.tsx` 신규(`ScheduleLists` 에 줄 배열을 넘긴다. 결함 종류는 null 빈값과 화면 동작):

- `두 목록에 줄이 있으면 제목 둘과 줄이 각자 목록 안에 보이고 없음 안내는 없다`
- `휴업일 줄이 없고 일부 학년 줄만 있으면 휴업일 제목과 목록이 없다`
- `일부 학년 줄이 없고 휴업일 줄만 있으면 일부 학년 제목과 목록이 없다`
- `두 배열이 모두 비면 없음 안내 하나만 보이고 두 제목은 없다`
- `이어지는 휴업일 줄은 날짜 칸에 시작과 끝이 이름 칸에 행사 이름이 들어가고 요소 문구는 날짜 이름 한 줄이다`
- `행사 이름이 없는 줄은 날짜만 보이고 문구 끝에 공백이 없다`
- `날짜 칸은 폭 104 와 숫자 맞춤 클래스를 갖고 휴업일 날짜는 빨갛고 일부 학년 날짜는 점선 테두리다`

batch 4 `src/ui/ResultScreen.test.tsx`(결함 종류는 null 빈값과 화면 동작):

- `적재 시각이 있는 자료는 자료 날짜 도장과 공지 확인 안내를 보이고 확인 못 함 도장은 없다`
- `적재 시각이 없는 자료와 옛 응답은 확인 못 함 도장만 보이고 화면에 NEIS 자료 글자가 없다`
- `계산 기간에 휴업일이 없으면 두 목록 자리에 없음 안내 하나가 보이고 띠와 연차 줄은 남는다`
- `다음 학사일정이 없으면 띠와 두 목록 대신 빈 결과 안내가 보이고 도장과 신고 링크와 알림 칸은 남는다`: 기존 `scheduleEnd: null` 시험(131-144행)에 도장 단언을 더해 합친다.

## 5. 리스크·트레이드오프

- 리스크 1 (fan-in): graphify skip 사유는 이 worktree 에 `graph.json` 이 없다는 것이다(`graphify explain "ResultScreen"` 이 `graph file not found`). Grep 으로 호출 쪽을 셌다. 지우는 r2 상수 74개는 `src/ui` 안 10개 파일에서만 쓰인다(`app/` `e2e/` `test/` 에는 없다). `ResultScreen` 호출은 `MemoryPlannerApp.tsx` `app/result/page.tsx` 시험이고 export 시그니처가 같다. `PlannerProvider.calculate` 호출은 `SchoolSearchScreen` `GuideCalculator` 시험이다. 모두 5 이하이거나 시그니처가 같아 분할이나 호환 전략은 필요 없다. 대조군으로 같은 Grep 이 `SchoolGuideView` 를 `app/schools/[schoolCode]/page.tsx` 에서 찾아 탐지가 동작함을 확인했다.
- 리스크 2 (병합): TASK-4 가 `screens.tsx` 를 함께 고친다. 대응은 새 컴포넌트를 별도 파일에 두고(A11) batch 1 을 먼저 끝내는 것이다. 충돌하면 r3 이름 쪽을 살린다.
- 리스크 3 (375px 넘침): 목록 줄은 `flex min-w-0` 에 날짜 칸 `w-[104px] shrink-0` 이름 칸 `min-w-0 flex-1 break-words` 이고 띠는 기존 `overflow-x-auto` 상자 안에서 스크롤한다. jsdom 은 레이아웃을 못 재서 클래스 단언뿐이다. 실제 넘침은 QA e2e 와 사람 확인 몫이라 남은 위험에 올렸다.
- 리스크 4 (연차 글자): 판정 요약 (4) 의 선택이 brief 와 어긋나면 `DateStrip.tsx` 한 줄과 단위 시험 하나가 바뀐다.
- 리스크 5 (치환 누락): 타입 검사가 못 잡는 곳은 문자열 Key(`MemoryPlannerApp.test.tsx:62-63`)다. V3 문자열 검색이 잡는다.
- 리스크 6 (토큰 값): `globals.css` 잠정 토큰이 DESIGN.md hex 와 달라 휴일 빨강 대비나 점선 색이 시안과 다를 수 있다. 미결 사안 표에 올렸다.
- 리스크 7 (스텁 주석): `screens.tsx:446-449` 와 `ResultScreen.test.tsx:224` 주석은 「결과 화면을 바꾸는 task 가 채운다」 고 적었으나 이 task 는 안 채운다(TASK-5). 주석은 남긴다.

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
| 1 | V2 충족 · widget r2 회귀 인수 시험 10개 파일(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/test/acceptance/{aboutConsent,alertPanel,breakPlanner,consentAnalytics,events,guideCalculator,leaveDays,requestStates,resultScreen,schoolSearch}.test.tsx`) → `GATE_PARTIAL_RESULT=green checks=1 sha=e608c32 files=10`. V3 충족 · static Grep 도구로 `toyVentureGoR2\|ux\.toy_venture_go_r2` 를 `src`·`app` 에서 0건, `^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = ` 를 `uxKeys.ts` 에서 91건. V4 충족 · static·unit 전체 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` → `GATE_VERIFY_RESULT=green checks=6 sha=e608c32 tree=abbc66a2b769e8899fb6940bafe53827b1a71575 tests_run=251 skipped=0`(typecheck·lint·unit 포함). V1·V5 는 batch 4 배정이라 이번에 안 셌다 | skip: worktree 에 `graph.json` 이 없다(`get_neighbors` 가 `graph.json not found`). 대신 Grep 으로 셌다. 지운 r2 상수 74개를 쓰던 곳은 `src/ui` 9개 파일이고 이번에 모두 고쳤다. `app/`·`test/`·`e2e/` 에는 0건이었다. 지운 뒤 앱 전체에서 0건이고 typecheck 가 green 이다 | `screens.tsx` 468행 `break_range` Key 를 옛 r2 문자열로 잠시 되돌리고 `--only apps/holiday-planner-web/test/acceptance/resultScreen.test.tsx` 를 돌렸다. TC-toy-venture-go-r2-009·010 이 red(4개 중 2개 실패, `ux.toy_venture_go_r3.02.break_range 요소가 있어야 한다`). 되돌린 줄을 복원한 뒤 회귀 10개 파일과 전체 래퍼가 green 이다 | 테스트: 미작성 — Key 상수 이름만 바꾼 치환이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 단위 시험 7개 파일은 Key 이름만 바꿨다(결함 종류: 회귀 유지): `src/ui/AlertPanel.test.tsx` `src/ui/SchoolSearchScreen.test.tsx` `src/ui/ReportScreen.test.tsx` `src/ui/AboutScreen.test.tsx` `src/ui/ConsentBanner.test.tsx` `src/ui/MemoryPlannerApp.test.tsx` `src/ui/ResultScreen.test.tsx`<br>테스트 이름: 제목 0개 대조, 바꾼 제목이 없다<br>케이스 판단: 새 케이스 0개, 기존 케이스 수 그대로<br>주석 문체: 직역·의인화·자리 0건(추가·수정한 주석 없음) |
| 2 | V4 충족 · unit `--only apps/holiday-planner-web/src/ui/PlannerProvider.test.tsx --only apps/holiday-planner-web/src/ui/ResultScreen.test.tsx`(base `e608c32`) → `GATE_PARTIAL_RESULT=green checks=1 sha=40c4075 files=2`. 띠 칸 글자 다섯 중 「주말」「공휴일」「수업」은 기존 첫 시험이 보고 「휴업」「일부 학년」은 새 시험 둘이 본다. V4 충족 · static·unit 전체 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base e608c32` → `GATE_VERIFY_RESULT=green checks=6 sha=40c4075 tree=d20c8688dfee71fe5d7014a4a97b75f8f1065ac6 tests_run=251 skipped=0`(typecheck·lint 포함). V3 다시 셈 · static Grep r2 0건, r3 상수 91건. 커밋 `7efa89b`(계산) `5a7acb2`(DateStrip) `407d140`(화면 연결·시험). 크기 가드(210줄)에 걸려 한 batch 를 세 커밋으로 나눴다. 오케스트레이터 지시로 base 는 `origin/epic` 대신 `e608c32` | skip: 공용 심볼 시그니처 변경 없음. 새 export `DateStrip` 하나를 더했고 지운 `stripKindOf` `planStrip` `StripCell` 은 `screens.tsx` 안에서만 쓰던 비공개 함수다. `PlannerProvider.calculate` 시그니처는 같다. worktree 에 `graph.json` 도 없다 | `PlannerProvider.tsx` 의 `planBreak` 입력에 `schoolClosures: calendar.schoolClosures` 를 다시 넣고 `DateStrip.tsx` 의 빨간 숫자 조건 `closure` 를 `partial_grade` 로 바꿔 같은 `--only` 두 파일을 돌렸다. 3개 실패(`scheduleRows 로 일부 학년 날이 ...`, `연차 0일 결과에서 전 학년이 쉬는 휴업일 칸은 ...` 의 `text-destructive` 단언, `일부 학년만 쉬는 날 칸은 ...` 의 `일부 학년` 단언). 되돌린 두 줄을 복원한 뒤 green | 테스트: `src/ui/PlannerProvider.test.tsx` ← V4 — 케이스 1개 / 판정 순서 1<br>테스트: `src/ui/ResultScreen.test.tsx` ← V4 — 케이스 4개 / 화면 동작 2·경계값 2<br>테스트 이름: 제목 5개 대조, 걸린 것 없음. plan 초안의 `달이 한 개인 구간은 ... 달이 바뀌는 구간은 ...` 은 결과가 둘이라 `띠의 칸이 모두 한 달 안에 있으면 띠 위에 그 달 하나만 보인다`·`띠의 칸이 두 달에 걸치면 띠 위에 처음 달과 끝 달이 이어서 보인다` 로 나눴다<br>케이스 판단: 시나리오 5개 = 케이스 5개, plan 초안 6개 중 2개 뺌 — `띠 칸 글자는 다섯 가지` 는 기존 첫 시험(주말·공휴일·수업)과 새 휴업·일부 학년 시험이 이미 보는 글자라 중복이다. `미공개 표시는 띠 아래 연차 쓸 날 줄보다 앞` 은 순서라 시안 대조 몫(test-conventions 「두 검증 수단」)이다. 달 표시 둘은 한 달과 두 달의 경계 쌍이다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족 · unit `--only apps/holiday-planner-web/src/ui/ResultSections.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/guideCalculator.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/alertPanel.test.tsx`(base `e608c32`) → `GATE_PARTIAL_RESULT=green checks=1 sha=407d140 files=3`. 한쪽 목록만 빌 때 빈 목록의 제목이 없음을 새 시험 둘이 본다. V1 일부(TC-015·022) 충족 · widget 같은 실행의 r3 인수 시험 두 파일. V4 충족 · static·unit 전체 래퍼 → `GATE_VERIFY_RESULT=green checks=6 sha=407d140 tree=1b9b2a3a8075dc1db90c7ca564805f03c9ff09be tests_run=251 skipped=0`. 커밋 `54a6ff1` | skip: 새 export `ScheduleLists` 하나를 더했고 바꾼 기존 공용 심볼은 없다. worktree 에 `graph.json` 도 없다 | 두 번 돌렸다. (1) 없음 안내 조건 `&&` 를 `\|\|` 로 바꾸자 4개 실패(한쪽만 빈 두 시험과 줄 분해 두 시험). (2) 이름 칸 조건 `name === ''` 를 `name === 'x'` 로 바꾸자 `행사 이름이 없는 줄은 ...` 1개 실패(`'2027-05-03 '`). 둘 다 복원한 뒤 green | 테스트: `src/ui/ResultSections.test.tsx` ← V4 — 케이스 6개 / null 빈값 4·화면 동작 2<br>테스트 이름: 제목 6개 대조. plan 초안 `두 배열이 모두 비면 ...` 의 `배열` 은 소스 어휘라 `두 목록에 줄이 모두 없으면 ...` 으로 고쳤다<br>케이스 판단: 시나리오 6개 = 케이스 6개, plan 초안 7개 중 1개 뺌 — `날짜 칸은 폭 104 와 숫자 맞춤 클래스를 갖고 ...` 는 코드에서 옮긴 디자인 상수와 색을 되읽는 시험이라(test-conventions 「두 검증 수단」 경계) 시안 대조 몫으로 넘겼다. 첫 시험은 한쪽만 빈 두 시험의 부정 단언과 짝을 이루는 양성 대조다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · widget `--only` 로 r3 인수 시험 세 파일(`r3/resultScreen` `r3/guideCalculator` `r3/alertPanel`)과 r2 회귀 열 파일을 한 번에 돌렸다(base `e608c32`) → `GATE_PARTIAL_RESULT=green checks=1 sha=54a6ff1 files=13`. 세 파일의 TC 는 003·004·005·006·007·008·015·022 뿐이고 모두 green 이다. V2 충족 · widget 같은 실행의 r2 회귀 열 파일 실패 0건. V4 충족 · unit `--only apps/holiday-planner-web/src/ui/ResultScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/resultScreen.test.tsx` → `GATE_PARTIAL_RESULT=green checks=1 sha=54a6ff1 files=2`. V4 충족 · static·unit 마무리 전체 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base e608c32` → `GATE_VERIFY_RESULT=green checks=6 sha=bbc021c tree=b0874f5645b468020909a96b853f48c5ced89224 tests_run=251 skipped=0`. V3 다시 셈 · static Grep r2 0건, r3 상수 91건. V5 충족 · static `git diff --name-only e608c32` 의 경로가 모두 `apps/holiday-planner-web/src/` 아래다(게이트가 다시 쓰는 `analysis_options.yaml` 은 커밋하지 않은 작업트리 변경). 커밋 `bbc021c` | skip: 새 export `SourceStamp` 하나를 더했고 바꾼 기존 공용 심볼은 없다. worktree 에 `graph.json` 도 없다 | `ResultSections.tsx` 도장 Key 조건 `dataLoadDate === null` 을 `!==` 로 뒤집고 `--only apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` 를 돌렸다. 3개 실패(새 도장 시험 둘과 빈 결과 시험의 `data_date_unknown` 단언). 복원한 뒤 green | 테스트: `src/ui/ResultScreen.test.tsx` ← V1·V4 — 새 케이스 2개와 기존 케이스 1개에 단언 더함 / null 빈값 2·화면 동작 1<br>테스트 이름: 제목 3개 대조. 기존 제목의 `plan 이 없으면` 은 소스 어휘라 `연휴가 없으면` 으로 고치고 결과 칸에 두 목록과 자료 날짜 도장을 더했다<br>케이스 판단: 시나리오 3개 = 케이스 3개, plan 초안 4개 중 1개 뺌 — `계산 기간에 휴업일이 없으면 ... 띠와 연차 줄은 남는다` 는 없음 안내를 `ResultSections.test.tsx` 가 이미 보고 띠·연차 줄을 숨기는 변이를 따로 물지 않는다. `적재 시각이 없는 자료와 옛 응답` 두 전제는 화면 판정이 `dataLoadDate === null` 하나라 학사일정 행이 있고 적재 시각이 빈 자료 하나로 줄였다(옛 응답은 인수 TC-008 이 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 후속 | V4 충족 · unit `--only apps/holiday-planner-web/src/ui/ResultSections.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/resultScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/resultScreen.test.tsx`(base `e608c32`) → `GATE_PARTIAL_RESULT=green checks=1 sha=bbc021c files=3`. 메인이 batch 4 보고의 남은 문제(이름 없는 일부 학년 줄 `2027-05-04(1·2학년)` 이 정규식에 안 걸려 날짜 칸이 비는 것)를 고쳤다. 커밋 `85cd889`. batch 1 은 크기 가드 때문에 메인이 커밋 셋(`c8ee6bf` 화면 01·02 Key, `edc317e` 화면 03~06 Key, `40c4075` 안내 페이지 Key·r2 상수 삭제·단위 시험)으로 나눴다 | skip: 비공개 함수 `splitListLine` 만 바꿨다 | 돌려 보지 않았다. 코드 읽기로만 판정했다: 옛 정규식은 이 줄에 일치하지 않아 날짜 칸이 빈 문자열이 되므로 첫 단언 `dateCell` 이 `'2027-05-04'` 가 아니다. 고친 뒤 green | 테스트: `src/ui/ResultSections.test.tsx` ← V4 — 케이스 1개 / 경계값 1(`행사 이름이 없는 일부 학년 줄은 날짜 칸에 날짜가 이름 칸에 학년이 들어가고 요소 문구는 원문 줄과 같다`)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1·V2·V4 충족 · widget·unit `--only` 15개 파일(단위 `AlertPanel`·`ResultScreen`, r3 인수 세 파일, r2 회귀 열 파일, base `e608c32`) → `GATE_PARTIAL_RESULT=green checks=1 sha=f4c448d files=15`. 사전 리뷰 소견 두 건(추천 구간 칸 raised 면 누락, 알림 칸 설명 한 줄 누락)과 낡은 스텁 주석을 고쳤다. 커밋 `ab2ab0e` | skip: 공용 심볼 시그니처 변경 없음 | 돌려 보지 않았다. 새 시험은 고치기 전 코드에 설명 문구가 앱 어디에도 없어(리뷰가 Grep 0건 확인) 실패한다고 코드 읽기로만 판정했다 | 테스트: `src/ui/AlertPanel.test.tsx` ← V4 — 케이스 1개 / 화면 동작 1(`접힌 알림 칸에도 유료 알림을 준비 중이라는 설명 한 줄이 보인다`)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. raised 면 클래스는 디자인 상수를 되읽는 시험이라 쓰지 않았다(시안 대조 몫)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md` 와 `~/.ai-config/references/ui-quality.md`. decided-by: ADR-0007 2절 부연 5·7·8·9·12 와 UXDR-0003 과 UXDR-0005 부연 2·3·5.
- 시험 자료 A~D 와 `openResult` 값 원문은 `context/TASK-0d.md` 1절이다.
- `r3/events.test.tsx` 와 `r3/consentAnalytics.test.tsx`(`plan_calculated` 새 값)는 TASK-5 가 끝나기까지 red 가 정상이다. 오류 신고 화면과 `r3/scheduleClassifier.test.tsx` 의 신고 단언은 TASK-4 몫이다. 학교별 안내 페이지의 새 목록은 TASK-6 몫이다.
