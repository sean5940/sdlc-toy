<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
related:
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# toy-venture-go-r2 — Task Index

## 1. 개요

승인된 설계(ADR-0005, UXDR-0003, 화면 명세 UX-toy-venture-go-r2-01~06, 테스트 계획)대로 가족 연휴 계산기를 Next.js 정적 내보내기 앱 `apps/holiday-planner-web/` 로 다시 만든다. 서버(Cloud Run holiday-planner-api)와 지난 반복 Flutter 앱은 고치지 않는다. 진입 웨이브는 넷이다.

- 스텁(0a): 앱 골격과 ADR-0005 6절 시그니처
- 인수 테스트(0b): 자동 TC 38개(widget 28·integration 10)
- CI 골격(0c): 웹 앱용 새 workflow 와 로컬 게이트 맞춤. Flutter CI 는 있지만 이 앱을 돌리는 CI 가 없어 만든다(TASK-0c N절).
- 테스트 실행 환경(0d): 테스트 계획이 integration 층(Playwright)을 배정해 만든다.

구현 웨이브는 순수 계산(1), API·저장소(2), 앱 틀(3), 지표 이벤트·동의 판·서비스 안내(4), 화면 넷(5·6·7·8), SEO 파일(9), 바닥 법적 링크(10), 통합 흐름(11)이다. 웹 venture 기본 task 셋은 SEO 9, 지표·동의 4, 법적 링크 10 이다.

- brief: [brief.md](../brief.md)
- 맥락 사본(S4b 워커는 Product 를 읽지 못한다):
  - [context/TASK-0a.md](../context/TASK-0a.md): ADR-0005 2절 결정 요지, 6절 시그니처, N절 상류 확인 요청 요지
  - [context/TASK-0b.md](../context/TASK-0b.md): 테스트 계획 1~5절
  - [context/TASK-0c.md](../context/TASK-0c.md): ADR-0005 7절 CI 체크와 로컬 게이트 맞춤
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync toy-venture-go-r2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify toy-venture-go-r2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0005 Next.js 앱 골격과 공개 API 인터페이스 스텁 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 인수 테스트 작성 (자동 TC 38개) | todo | TASK-0a, TASK-0d | 6 |
| [TASK-0c](./TASK-0c.md) | 웹 앱 CI 골격 (holiday-planner-web.yml)과 로컬 게이트 맞춤 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 실행 환경 (vitest·Playwright 설정) | todo | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 날짜·학교 값과 연휴 계산 규칙·입력 검사 (순수 TypeScript) | todo | TASK-0m | 3 |
| [TASK-2](./TASK-2.md) | 브라우저 API 클라이언트와 저장소 | todo | TASK-0m, TASK-1 | 4 |
| [TASK-3](./TASK-3.md) | 앱 틀 — Provider·메모리 앱·공통 머리글과 바닥글·테마 토큰·없는 페이지·Hosting 설정 | todo | TASK-0m, TASK-2 | 4 |
| [TASK-4](./TASK-4.md) | 지표 이벤트 전송·분석 쿠키 동의 안내 판·서비스 안내 화면 (UX-toy-venture-go-r2-05) | todo | TASK-0m, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 학교 검색·계산 화면 (UX-toy-venture-go-r2-01) | todo | TASK-0m, TASK-4 | 5 |
| [TASK-6](./TASK-6.md) | 결과 화면과 학사일정 오류 신고 화면 (UX-toy-venture-go-r2-02·04) | todo | TASK-0m, TASK-5 | 5 |
| [TASK-7](./TASK-7.md) | 알림 가격 안내·사전 등록 칸 (UX-toy-venture-go-r2-03) | todo | TASK-0m, TASK-6 | 5 |
| [TASK-8](./TASK-8.md) | 학교별 안내 페이지 빌드 자료와 화면 (UX-toy-venture-go-r2-06) | todo | TASK-0m, TASK-7 | 4 |
| [TASK-9](./TASK-9.md) | SEO 파일 — 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt | todo | TASK-0m, TASK-8 | 4 |
| [TASK-10](./TASK-10.md) | 바닥 법적 링크 (/privacy·/operator) | todo | TASK-0m, TASK-9 | 3 |
| [TASK-11](./TASK-11.md) | 정적 산출물 통합 흐름 — 여섯 화면 이름·넘침·GA4 누출·동의 전 요청 0 | todo | TASK-0m, TASK-10 | 5 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0b  ‖  TASK-0c
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
  ↓
TASK-3
  ↓
TASK-4
  ↓
TASK-5
  ↓
TASK-6
  ↓
TASK-7
  ↓
TASK-8
  ↓
TASK-9
  ↓
TASK-10
  ↓
TASK-11
```

## N. Notes

- 2026-10-31 S4a 첫 반복. 직전 findings 없음.
- 구현 웨이브가 한 줄로 이어지는 이유:
  - ADR-0005 6절이 화면 컴포넌트 아홉을 `src/ui/screens.tsx` 한 파일에 두었다. 같은 파일을 건드리는 task 는 deps 로 잇는다(TASK-3·4·5·6·7·8·10).
  - 인수 테스트 한 TC 가 순수 함수와 화면을 함께 본다(TC-006~008·010·011, TC-016·033). 앞 task 에도 그 TC 를 배정했고 그 TC 는 뒤 task 가 끝날 때까지 red 로 미뤄진다(deferred). 이 미룸은 뒤 task 가 앞 task 에 기댈 때만 성립해 순서를 바꾸지 않는다.
  - TASK-1·2 는 `screens.tsx` 를 건드리지 않지만 TASK-2 가 TASK-1 의 타입을, TASK-3 이 TASK-2 의 인터페이스를 쓴다.
- TC 배정: 테스트 계획의 TC 44개가 모두 어느 task V 에 있다.
  - 자동 38개는 TASK-0b 가 `authors` 로 갖는다.
  - device_manual 여섯은 아래 task 가 맡는다. 산출물 쪽 전제만 V 로 보고 최종 판정은 배포 뒤 S5 서명이다.
    - TC-023·038·039·103: TASK-11
    - TC-101: TASK-9·10
    - TC-102: TASK-4·9
  - 이벤트 TC(observes): TC-026·040(EVT-01)은 TASK-4·5·11, TC-028(EVT-02)은 TASK-6, TC-029(EVT-03~06)는 TASK-7, TC-030(EVT-01)은 TASK-8, TC-103(EVT-07·01)은 TASK-11.
- 열린 점 1 — 하네스가 이 앱 시험을 셀 수 있는가(ADR-0005 N절 넷째, 테스트 계획 N절 첫째·둘째 상류 확인 요청, 둘 다 제안 표지 [S3]):
  - 하네스 시험 실행기(`task_checks.default_run_tc`)는 task worktree 루트에 `pubspec.yaml` 이 있으면 `flutter test` 만 돈다. Source 루트에 `pubspec.yaml` 이 있고 이 앱의 `package.json` 은 `apps/holiday-planner-web/` 아래다.
  - 그대로면 TASK-0b 의 red-first 와 구현 task 의 실행 TC 수가 vitest 시험을 세지 못해 `red_first_missing`·`tc_mismatch`·`verify_unavailable` 로 막힐 수 있다. Playwright 리포트(CIC-0010)는 하네스가 읽지 않는다.
  - 이 계획은 S3 승인본대로 TC 를 배정했다. S4b 에 들어가기 전에 사람이 정한다: (가) 하네스가 에픽마다 시험 루트와 실행기를 고르게 고친다 (나) 이 에픽 인수 테스트 task 와 integration TC 판정을 CI artifact 를 본 사람이 확인한다.
- 열린 점 2 — 소유 경로(Product `pipeline.yaml` 의 `owns`):
  - QA 소유 glob 은 Source 루트 기준(`test/acceptance/**`, `integration_test/acceptance/**`, `dart_test.yaml`·`flutter_test_config.dart`)이라 TASK-0b 의 `apps/holiday-planner-web/test/acceptance/**`·`e2e/acceptance/**` 와 TASK-0d 의 `vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts` 를 덮지 않는다(테스트 계획 4절).
  - 엔지니어 소유 glob 이 `apps/holiday-planner-web/**`·`firebase.json` 을, 인프라 소유 glob 이 `.github/workflows/holiday-planner-web.yml` 을 덮는지 이 세션은 확인하지 못했다(Product `pipeline.yaml` 이 입력 사본에 없다).
  - 그대로면 S4b 검증이 `scope_violation` 으로 막는다. S4b 전에 사람이 `pipeline.yaml` 을 고친다. 이 계획의 task 는 위 역할 나눔(시험·시험 설정은 QA, workflow·`ultra.config.json` 은 인프라, 나머지 앱 코드는 엔지니어)을 전제로 쓴다.
- 열린 점 3 — npm 과 네트워크: `ultra.config.json` 의 `allowlist` 에 npm 이 없고 `deny_examples` 에 「임의 네트워크」 가 있다. TASK-0c 가 머지되기 전의 진입 웨이브(TASK-0a·0d·0b)는 워커가 `npm install`·`npm run` 을 못 돌릴 수 있다. 워커가 막히면 사람이 `npm --prefix apps/holiday-planner-web install` 과 게이트 명령을 대신 돌린다. TASK-0c 가 allowlist 에 `npm --prefix apps/holiday-planner-web` 명령을 더한다.
- 열린 점 4 — ADR-0005 N절 상류 확인 요청 셋(이 계획은 ADR 의 지금 가정대로 쓴다):
  - 오류 신고 경로 `POST /api/reports`(TASK-2·6): 서버에 없어 운영에서는 실패 안내로 끝난다. 답이 (다)(요청을 보내지 않음)면 AC-013·TC-013 이 바뀌어 TASK-6 을 다시 계획한다.
  - 사전 등록 본문 `{"email", "consent": true}`(TASK-2·7, TC-016).
  - `defaultBuildApiOrigin` 값(TASK-8): 답이 오기 전에는 `''` 이고 운영 빌드는 `HOLIDAY_PLANNER_API_ORIGIN` 이 있어야 돈다.
- 열린 점 5 — DESIGN.md 토큰 값: TASK-3 이 테마 토큰을 Product 루트 `DESIGN.md`(brief 4절 blob `d9c23c40`)대로 넣어야 하는데 그 본문이 brief 와 이 계획의 맥락 사본에 없다(이 세션의 입력 사본에도 없었다). brief 5절의 UXDR-0003 요지(흰 종이·남색 잉크·휴일 빨강, 그림자 없음, Pretendard)만으로는 hex 값과 단계를 정할 수 없다. S4b 전에 사람이 DESIGN.md 사본을 `context/` 에 두거나 다음 반복에서 입력으로 받으면 `context/TASK-3.md` 로 옮긴다.
- `firebase.json` 은 TASK-3 이 새 사이트용으로 바꾼다(ADR-0005 2절 부연 1). 옛 Flutter 계산기 배포 설정이 사라지지만 옛 사이트는 S6 의 `redirect_from` 으로 넘긴다.
- 바닥 법적 링크 둘(`/privacy`·`/operator`)은 UX Key 레지스트리에 없는 요소라 Key 를 더하지 않는다(TASK-10).
