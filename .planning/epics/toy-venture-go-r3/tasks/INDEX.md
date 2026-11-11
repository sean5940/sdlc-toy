<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0b.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# toy-venture-go-r3 — Task Index

## 1. 개요

승인된 설계(ADR-0007, UXDR-0005, 화면 명세 UX-toy-venture-go-r3-01~06, 테스트 계획)대로 가족 연휴 계산기의 학사일정 정확도를 고친다. 서버가 NEIS 행을 `scheduleRows` 로 넘기고 신고 접수 경로를 갖추며, 웹 앱은 날짜 종류 넷을 순수 함수 하나로 정해 결과 화면·오류 신고 화면·학교별 안내 페이지에 쓴다. 진입 웨이브는 셋이다.

- 스텁(0a): ADR-0007 6절 시그니처. QA 파일을 고치지 않고 컴파일되는 과도기 꼴(`context/TASK-0a.md` 3절)
- 테스트 실행 환경(0d): 지난 반복 인수 시험 정리(대체 TC 삭제, Key r3 이동, 도움 파일 맞춤)와 r3 공통 시험 준비·fixture
- 인수 테스트(0b): 자동 TC 30개(widget 23·integration 7)

구현 웨이브는 서버(1), 분류 순수 함수와 안내 문구(2), Key 전환과 결과 화면(3), 오류 신고 화면(4), 지표 이벤트·동의(5), 학교별 안내 페이지(6), SEO 파일(7), 바닥 법적 링크와 통합 흐름(8)이다. 웹 venture 기본 task 셋은 SEO 7, 지표·동의 5, 법적 링크 8 이다.

- brief: [brief.md](../brief.md)
- 맥락 사본(S4b 워커는 Product 를 읽지 못한다):
  - [context/TASK-0a.md](../context/TASK-0a.md): ADR-0007 2절 결정 원문, 6절 시그니처 원문, 과도기 꼴 표
  - [context/TASK-0b.md](../context/TASK-0b.md): 테스트 계획 머리말과 1~5절 원문
  - [context/TASK-0d.md](../context/TASK-0d.md): 테스트 계획 공통 준비·5절, ADR-0007 부연 13
  - `context/TASK-1.md`~`TASK-8.md`: task 마다 배정 TC 원문과 ADR 해당 절
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync toy-venture-go-r3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify toy-venture-go-r3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0007 공개 API 인터페이스 스텁 (과도기 꼴) | todo | _N/A_ | 6 |
| [TASK-0b](./TASK-0b.md) | r3 인수 테스트 작성 (자동 TC 30개) | todo | TASK-0a, TASK-0d | 7 |
| [TASK-0d](./TASK-0d.md) | 테스트 실행 환경 — 지난 반복 인수 시험 정리와 r3 공통 시험 준비 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 서버 — 학사일정 응답의 scheduleRows 와 신고 접수 경로 POST /api/reports | todo | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 날짜 종류 분류·목록·자료 날짜 순수 함수와 안내 페이지 문구 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 화면 Key 를 r3 로 옮기고 결과 화면에 두 목록·자료 날짜·날짜 종류 띠를 그린다 | todo | TASK-0m, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 오류 신고 화면 — 틀린 날짜 달력·날짜 종류 표시·신고 본문 | todo | TASK-0m, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 지표 이벤트와 동의 — plan_calculated 새 매개변수와 schedule_report_submit | todo | TASK-0m, TASK-4 | 5 |
| [TASK-6](./TASK-6.md) | 학교별 안내 페이지 — 새 규칙의 휴업일 목록·일부 학년 목록·자료 날짜 | todo | TASK-0m, TASK-3 | 4 |
| [TASK-7](./TASK-7.md) | SEO 파일 — 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt 를 바뀐 안내 페이지에 맞춘다 | todo | TASK-0m, TASK-6 | 4 |
| [TASK-8](./TASK-8.md) | 바닥 법적 링크와 정적 산출물 통합 흐름 — 넘침·GA4 누출·동의 전후·색 토큰 | todo | TASK-0m, TASK-5, TASK-7 | 5 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0b
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
             ↓
           TASK-3
             ↓
       TASK-4  ‖  TASK-6
         ↓          ↓
       TASK-5     TASK-7
         ↓          ↓
           TASK-8
```

## N. Notes

- 2026-11-05 S4a 첫 반복. 직전 findings 없음. 입력 questions.md 는 비었다.
- 기본 task 존재 조건:
  - TASK-0c(CI 골격)는 만들지 않았다. 대상 저장소에 CI 가 있다(`.github/workflows/ci.yml`·`holiday-planner-web.yml`). ADR-0007 7절이 새 CIC·새 job 을 두지 않고 필수 체크 셋(CIC-0006·0007·0008)이 이미 `ultra.config.json` 의 `gates` 에 글자 그대로 있다(ADR-0007 N절의 「로컬 게이트 맞춤」 은 지난 반복 TASK-0c 가 끝냈다). 필수 체크의 시험 명령은 둘 다 인수 시험을 뺀다(`--exclude-tags acceptance`, `--exclude '**/acceptance/**'`).
  - TASK-0d(테스트 실행 환경)는 만들었다. 테스트 계획이 integration 층(Playwright·Dart 서버)을 배정했다. 실행 설정 파일은 지난 반복 것이 r3 경로를 덮어 그대로 쓰고, 이 task 는 r2 시험 정리와 r3 공통 준비·fixture 를 맡는다.
- ADR-0007 2절 부연 13 의 「첫 task(인터페이스 스텁)가 r2 인수 시험을 지우거나 옮긴다」 를 이 계획은 TASK-0d(QA)에 맡겼다.
  - r2 인수 시험(`apps/holiday-planner-web/test/acceptance/**`·`e2e/acceptance/**`, Source 루트 `test/acceptance/**`)은 QA 소유라 엔지니어 스텁 PR 이 고치면 쓰기 범위 위반이다.
  - 그래서 스텁(0a)은 QA 파일을 고치지 않고 필수 체크가 green 인 과도기 꼴 넷(넓힌 `submitReport` 인자, 선택 `reports` 인자, r2 Key 상수 유지, `dayKind`·`closureEntries` 유지)을 두고, QA(0d)가 r2 시험을 ADR 꼴에 맞춘 뒤, 구현 task(1·2·3·4)가 ADR 꼴로 좁힌다(`context/TASK-0a.md` 3절 표). 엔지니어 task 가 QA 시험 수정을 기다리는 순서라 S4a 게이트의 `tc_rewritten_after` 에 걸리지 않는다.
- TC 배정: 테스트 계획의 TC 34개가 모두 어느 task V 에 있다.
  - 자동 30개는 TASK-0b 가 `authors` 로 갖는다. 구현 task 의 `tested-by`: TASK-1 016·030, TASK-2 029, TASK-3 003~008·015·022, TASK-4 001·002·009~012·023~025, TASK-5 017~021, TASK-6 013·014, TASK-7 013, TASK-8 026·027·031.
  - device_manual 넷: TC-028 은 TASK-8, TC-101·102 는 TASK-7, TC-103 은 TASK-5. 산출물 쪽 전제만 V 로 보고 최종 판정은 S5·배포 뒤 서명이다(101~103 은 `phase: post_deploy`).
  - must AC 의 V 위치: AC-001·002·009~012·023~025 → TASK-4, AC-003~008·015·022 → TASK-3, AC-010 → TASK-1(TC-030)도, AC-013·014 → TASK-6(TASK-2 의 TC-029, TASK-7 의 TC-013 도), AC-016 → TASK-1, AC-017~021 → TASK-5(020·021 은 TASK-8 의 TC-031 도), AC-026·027 → TASK-8. should AC-028 → TASK-8.
  - 이벤트 TC(observes): TC-017·019(EVT-02), 018(EVT-03·04), 020(EVT-01~04)은 TASK-5, TC-022(EVT-05~07)는 TASK-3, TC-031(EVT-01~04)은 TASK-8, TC-103(EVT-08·01)은 TASK-5. 모두 TASK-0b 의 V7 에 있다.
- 한 시험 파일에 여러 task 몫 TC 가 섞인다(`scheduleClassifier.test.tsx` 의 001·002 는 화면을 함께 보아 TASK-4, `resultScreen.test.tsx` 의 003~008 은 TASK-3). 각 task 는 자기 TC 이름만 green 으로 판정한다. 공통 머리 단언이 다른 task 몫을 견주지 않게 TASK-0b 범위에 적었다.
- 지난 반복 회귀 TC: TASK-0d 가 Key 를 옮긴 r2 TC 32개는 TASK-3 이 화면 Key 를 바꿀 때까지 red 다(인수 시험이라 필수 체크를 막지 않는다). TASK-3·4·5 의 V 가 r2 widget TC 를, TASK-6·8 의 V 가 r2 e2e TC 를 다시 본다. r2 TC-ID 는 이 에픽 테스트 계획에 없어 frontmatter 추적 키에 적지 않고 V 본문에만 적었다.
- 열린 점 1 — 하네스가 웹 시험을 셀 수 있는가(테스트 계획 N절 상류 확인 요청 첫째·둘째, 제안 표지 [S3]):
  - `ultra.config.json` 의 `tc_runners` 에 vitest·Playwright 가 있어 지난 반복보다 나아졌지만 Product `pipeline.yaml` 의 `trace.test_roots` 가 `apps/holiday-planner-web/` 아래를 덮는지는 이 세션이 확인하지 못했다(입력 사본에 없다).
  - Playwright 로만 보는 TC(013·014·026·027·031)를 하네스가 판정에 쓰지 못하면 TASK-6·7·8 의 실행 TC 수가 어긋난다. 013·014 는 TC-029(vitest)가, 020·021 은 TC-020·021(vitest)이 같은 핵심을 다시 본다. S4b 전에 사람이 정한다: (가) 하네스가 Playwright 리포트(`ultra-acceptance-e2e-report`)도 읽는다 (나) 그 TC 는 CI artifact 를 본 사람 확인으로 받는다.
- 열린 점 2 — 소유 경로: 이 계획은 지난 반복과 같은 역할 나눔(인수 시험·시험 fixture·도움 파일은 QA, `src/`·`app/`·`lib/`·`bin/`·엔지니어 단위 시험은 엔지니어)을 전제로 쓴다. Product `pipeline.yaml` 의 `owns` 가 `apps/holiday-planner-web/test/acceptance/**`·`e2e/acceptance/**` 를 QA 에 주는지 이 세션은 확인하지 못했다. 다르면 S4b 검증이 `scope_violation` 으로 막으니 S4b 전에 사람이 맞춘다.
- 열린 점 3 — 하네스 스크립트 허용 목록: `seo_static.py`·`ui_lint.py` 가 `ultra.config.json` 의 `allowlist` 에 없다. TASK-7·8 의 해당 V 를 워커가 돌리지 못하면 PR 에 적고 S5 가 돌린다.
- 열린 점 4 — 상류 확인 요청(이 계획은 각 문서의 지금 결정대로 쓴다):
  - 오류 신고 접수 경로(ADR-0007 N절, 제안 표지 [S3]): 이 계획은 (가) 서버가 `POST /api/reports` 로 넷을 저장한다를 따른다. 지금 서버에 이 경로가 없어 TASK-1 이 만든다. 답이 (나)·(다)면 TASK-1·4 와 TC-010·030 을 다시 계획한다.
  - 학사일정 미공개 결과의 신고(UXDR-0005 N절, 제안 표지 [S2]): 답 전에는 PRD 문장 그대로다(TASK-4 범위). TC 가 없다.
  - 쉬는 날 구분 값과 학년 칸 모양(ADR-0007 2절 부연 4, 3절 Risks): TASK-1 이 표본 실제 값을 확인할 수 있으면 PR 에 적는다. 값을 늘리려면 ADR 과 `restCategories` 를 함께 고친다.
- 배포 순서(서버 먼저, Hosting 나중)와 `Dockerfile.holiday_planner_server` 이미지 다시 올리기는 S6 몫이다(ADR-0007 7절 운영). 이 계획의 task 는 배포하지 않는다.
- 웹 화면 task(0a·3·4·5·6·8)는 N절에 `stack_references:` 를 적었다.
