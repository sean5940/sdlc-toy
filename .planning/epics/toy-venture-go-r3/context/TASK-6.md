---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-6
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-6.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-6 맥락: 학교별 안내 페이지

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문의 사본이다. 규칙과 시그니처는 `context/TASK-0a.md` 에 ADR-0007 원문으로 있다. 이 task 가 따르는 절은 그 파일 1절의 부연 6·7·15 와 2절의 `guideData.ts` 블록이다. 화면 문구·요소·Key 는 brief 5.6 원문(UX-toy-venture-go-r3-06)이다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`
- 원본 3: Product `epics/toy-venture-go-r3/ux/screens/UX-toy-venture-go-r3-06.md`, git_blob `82e0a40fe2dc9d20e04672956070f066728056dd`(brief 5.6 에 원문)
- fixture 와 빌드 전제: `context/TASK-0d.md` 1절 「공통 준비(integration, 웹)」 원문. 로컬 빌드는 `npm --prefix apps/holiday-planner-web run build:fixture`(같은 fixture·같은 오늘 2027-05-01)다.

## 1. TC 원문

### TC-toy-venture-go-r3-013 학교별 안내 페이지의 처음 받은 HTML 에 새 목록과 자료 날짜가 있다
verifies: AC-toy-venture-go-r3-013; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/guidePage.spec.ts`
- 전제: 공통 준비(integration, 웹)의 fixture 빌드 산출물.
- 동작: 스크립트를 돌리지 않는 HTTP 요청(`request.get('/schools/7010001')`)으로 HTML 을 받아 파싱한다.
- 관측 결과: 응답 200 이다. `data-ux-key="ux.toy_venture_go_r3.06.page_title"` 문구에 `'예시초등학교'` 가 있다. `06.closure_item` 문구 목록에 `'2027-05-03 재량휴업일'` 이 있고 어느 `06.closure_item` 에도 `'2027-05-06'` 이 없다. `06.partial_list` 문구에 `'일부 학년만 쉬는 날'` 이 있고 그 안 `06.partial_item` 문구가 `'2027-05-04 학년 체험학습 휴업(1·2학년)'` 이다. `06.data_date` 문구가 `'NEIS 자료 2027-04-28 기준'`, `06.school_notice` 문구가 `'학교 공지로 날짜를 확인하세요'` 다. 주소 꼴이 지난 반복과 같아 `out/schools/7010001.html` 이 있고 `out/sitemap.xml` 에 `/schools/7010001` 로 끝나는 `<loc>` 이 있다. 같은 값을 빌드 없이 TC-029 가 본다.

### TC-toy-venture-go-r3-014 학교별 안내 페이지의 구간 안내가 새 규칙을 따른다
verifies: AC-toy-venture-go-r3-014; oracle: integration

- 게이트: CIC-0010, `guidePage.spec.ts`
- 전제: TC-013 과 같다.
- 동작: 브라우저로 `/schools/7010001` 을 연다.
- 관측 결과: `06.break_item` 이 정확히 1개이고 문구가 `'2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'` 다. 어느 `06.break_item` 에도 `'2027-05-04'`·`'2027-05-05'` 가 없다.
