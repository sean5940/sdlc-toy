<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-28
last-reviewed: 2026-11-01
status: active
epic-key: toy-venture-go
input-docs:
  - .planning/epics/toy-venture-go/brief.md
related:
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
  - .planning/epics/toy-venture-go/context/TASK-0c.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
supersedes: null
superseded-by: null
---

# toy-venture-go — Task Index

## 1. 개요

승인된 설계(ADR-0004, UXDR-0002·0004, 화면 명세 UX-toy-venture-go-01~05, 테스트 계획)대로 맞벌이 부모용 가족 연휴 계산기를 구현한다. 구성은 Flutter web 계산기와 Dart(shelf) 서버 하나(Cloud Run, Firebase Hosting 뒤)다.

첫 계획(2026-10-28)의 task 15개는 모두 done 이다.

- 진입 웨이브 넷:
  - 스텁(0a)
  - 인수 테스트(0b)
  - CI 골격(0c)
  - 테스트 실행 환경(0d)
- 구현 웨이브: 순수 계산(1), 서버 경계(2·3), 클라이언트 경계(4), 화면 셋(5·6·7)
- 웹 venture 기본 task 셋: SEO(8), 법적 링크(9), GA4·동의(10)

S3 재실행(2026-11-01, 디자이너 UXDR-0004 와 엔지니어 ADR-0004 2절 부연 17~19)이 바꾼 것은 넷이다. 이번 계획은 그 차이만 task 넷으로 더한다.

- 시안을 DESIGN.md 토큰으로 맞춤
- 테마 파일
- Pretendard 글꼴
- 결과 화면의 날짜 칸 띠와 순수 함수 `dayKind`·`stripDates`

| 새 task | 하는 일 |
|---|---|
| TASK-11 | 띠 함수 스텁 |
| TASK-12 | 띠 관측을 인수 테스트에 더함 |
| TASK-13 | 테마·글꼴 |
| TASK-14 | 띠 구현 |

- brief: [brief.md](../brief.md)
- 맥락 사본(S4b 워커는 Product 를 읽지 못한다):
  - [context/TASK-0a.md](../context/TASK-0a.md): ADR-0004 결정 요지와 6절 시그니처(첫 계획 판)
  - [context/TASK-0b.md](../context/TASK-0b.md): 테스트 계획 1~5절(첫 계획 판)
  - [context/TASK-0c.md](../context/TASK-0c.md): ADR-0004 7절 CI 체크
  - [context/TASK-11.md](../context/TASK-11.md): S3 재실행 차이. ADR 부연 17~19, 6절의 더한 시그니처, DESIGN.md 토큰, 바뀐 TC 셋(011·013·038), 배포 대상 보류
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync toy-venture-go     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify toy-venture-go   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0004 공개 API 인터페이스 스텁 | done | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 인수 테스트 작성 (자동 TC 36개) | done | TASK-0a, TASK-0d | 6 |
| [TASK-0c](./TASK-0c.md) | CI 골격 (.github/workflows/ci.yml) | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 실행 환경 (acceptance 태그 선언) | done | _N/A_ | 3 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 날짜·학교 값 타입과 연휴 계산 규칙 (순수 Dart) | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 외부 API 소스·사전 등록 저장소·서버 로거·폐기 명령 | done | TASK-0m, TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | API 처리기·학교별 색인 페이지·서버 진입점 | done | TASK-0m, TASK-2 | 6 |
| [TASK-4](./TASK-4.md) | 브라우저 쪽 API 클라이언트·저장소·분석 인터페이스 | done | TASK-0m, TASK-3 | 4 |
| [TASK-5](./TASK-5.md) | 앱 껍데기와 학교 검색·계산 화면 (UX-toy-venture-go-01) | done | TASK-0m, TASK-4 | 5 |
| [TASK-6](./TASK-6.md) | 결과 화면·휴업일 보정·오류 신고 대화 상자 (UX-toy-venture-go-02·04) | done | TASK-0m, TASK-5 | 6 |
| [TASK-7](./TASK-7.md) | 알림 이용권 안내 시트와 이메일 사전 등록 (UX-toy-venture-go-03) | done | TASK-0m, TASK-6 | 6 |
| [TASK-8](./TASK-8.md) | SEO 정적 파일·웹 빌드 스크립트·배포 설정 | done | TASK-0m | 6 |
| [TASK-9](./TASK-9.md) | 첫 화면 바닥 법적 링크 (/privacy·/operator) | done | TASK-0m, TASK-7, TASK-8 | 4 |
| [TASK-10](./TASK-10.md) | GA4 웹 어댑터·쿠키 동의 배너·지표 이벤트 통합 흐름 | done | TASK-0m, TASK-9 | 5 |
| [TASK-11](./TASK-11.md) | 날짜 칸 띠 계산 함수 스텁 (DayKind·dayKind·stripDates) | todo | TASK-0m, TASK-1 | 4 |
| [TASK-12](./TASK-12.md) | 날짜 칸 띠 관측을 인수 테스트에 더한다 (TC-011·013·038) | todo | TASK-0m, TASK-11 | 5 |
| [TASK-13](./TASK-13.md) | DESIGN.md 토큰 테마와 Pretendard 글꼴 (계산기 화면 넷) | todo | TASK-0m, TASK-10 | 6 |
| [TASK-14](./TASK-14.md) | 결과 화면의 추천 연휴를 날짜 칸 띠로 보인다 (UX-toy-venture-go-02) | todo | TASK-0m, TASK-12, TASK-13 | 6 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c  ‖  TASK-0d
  ↓
TASK-0b
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-8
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
TASK-9
  ↓
TASK-10
  ↓
TASK-11  ‖  TASK-13
  ↓
TASK-12
  ↓
TASK-14
```

TASK-11 은 TASK-1 에만 기대어 TASK-13 과 나란히 돈다. TASK-14 는 TASK-12 와 TASK-13 을 모두 기다린다.

## N. Notes

- 구현 웨이브가 거의 한 줄로 이어진다. 인수 테스트의 TC 가 한 파일에 화면 단언과 서버 단언을 함께 두기 때문이다. 예: TC-002·019·026·033·036·037.
  - 앞 task 에도 그 TC 를 배정했다. 그 TC 는 뒤 task 가 끝날 때까지 red 로 미뤄진다(deferred).
  - 이 미룸은 뒤 task 가 앞 task 에 기댈 때만 성립한다. 그래서 서버(2·3)를 클라이언트(4)보다 앞에 두었다.
  - 병렬로 돌 수 있는 것은 진입 웨이브 셋과 TASK-1·TASK-8 이다.
- TC 배정: 테스트 계획의 TC 41개가 모두 어느 task V 에 있다.
  - 자동 36개는 TASK-0b 가 `authors` 로 갖는다.
  - device_manual 다섯은 아래 task 가 맡는다.
    - TC-101·102: TASK-8
    - TC-101: TASK-9
    - TC-031·032: TASK-10
    - TC-103: TASK-8·10
- 열린 점 1 — CI 사실 불일치: ADR-0004 7절은 ADR-0002 의 `.github/workflows/ci.yml` 을 그대로 쓴다고 적었다. 하지만 첫 계획 때 이 Source(`epic/toy-venture-go`, `e950281`)에는 `.github/` 가 없었다.
  - 그래서 TASK-0c 가 CIC-0001·0002·0005 job 을 만들었다.
  - ADR-0002 의 CIC-0003 과 ADR-0003 의 CIC-0004 는 다른 에픽 몫이라 이 계획 밖이다.
- 열린 점 2 — 의존 패키지: TASK-0a 는 `pubspec.yaml` 에 새 패키지 일곱을 더했다(ADR-0004 2절 부연 16). `ultra.config.json` 의 `deny_examples` 에는 「pubspec.yaml 의존성 편집」이 있다. 무인 워커가 막히면 사람이 대신 넣는다. TASK-13 의 `fonts:` 항목도 같은 처리다.
- 열린 점 3 — `PlanResultPage` 의 `api`: ADR-0004 6절의 `PlanResultPage` 생성자에는 `api` 가 없다. 그런데 `AlertSheet` 는 `api` 를 받는다. TASK-6 은 공개 시그니처를 그대로 두고, `HolidayPlannerApp` 이 내부 `InheritedWidget` 으로 내려 주는 길로 풀었다.
- 열린 점 4 — 동의 배너: 화면 명세에 동의 배너가 없다. 누가 그리는지는 ADR-0004 N절 상류 확인 요청으로 열려 있다. TASK-10 은 ADR 의 지금 가정대로 배너를 두었다.
- 법적 링크 두 개와 동의 배너는 UX Key 레지스트리에 없는 요소다. Key 를 더하지 않는다.
- 2026-10-28 S4a 첫 반복. 직전 findings 없음.
- 2026-11-01 S4a 재실행 첫 반복(S3 재실행 뒤). 직전 findings 없음. 입력 questions.md 에 질문이 없다.
  - 첫 계획 task 15개는 done 이라 본문을 고치지 않고 표의 상태 칸만 task 파일에 맞췄다. 바뀐 설계는 새 task 넷(TASK-11~14)이 맡는다.
  - 새 기본 task(TASK-0e 등)를 두지 않은 이유: L0 는 진입 웨이브 게이트를 TASK-0m 하나로만 연다(`gate-<epic>-TASK-0m`). TASK-0m 은 done 이고 본문(deps)은 박제라 새 진입 task 를 그 뒤에 넣을 수 없다. 그래서 스텁(TASK-11, scaffold, engineer)과 인수 테스트 보강(TASK-12, scaffold, qa)을 번호 task 로 두고 deps 사슬(11 → 12 → 14)로 스텁 → red-first 시험 → 구현 순서를 지킨다. 모든 새 task 는 TASK-0m 에 의존한다.
  - TC 배정:
    - 바뀐 TC 셋 가운데 TC-011·013 은 TASK-12 가 `authors` 로 갖는다. 스텁 위에서 assertion 으로 red 여야 한다.
    - TC-038 의 (마) 상태는 TASK-12 가 더하지만 `authors` 에 넣지 않는다. 지금 화면에서도 넘치지 않아 red-first 가 성립하지 않을 수 있고, 이 TC 의 작성 task 는 이미 TASK-0b 다. 그 상태의 green 은 TASK-13·14 의 V 가 본다.
    - TASK-12 는 TC 마다 시험 수를 바꾸지 않는다. 진입 웨이브 해제 때 얼린 TC 별 시험 수(`tc_counts`)와 어긋나지 않게 하려는 것이다.
  - 테마 파일과 글꼴(ADR 부연 17·18)은 테스트 계획이 TC 로 덮지 않는다(테스트 계획 N절). 그래서 TASK-13 은 회귀 TC(005·010·038)와 단위 시험·빌드·ui_lint 로 본다.
  - 상류 입력 빈칸: S4a 입력 사본에 Product `DESIGN.md` 가 없다. UXDR-0004 에 적힌 색 셋(paper·action·holiday)만 `context/TASK-11.md` 3절에 옮겼고 나머지 토큰은 TBD 다. 다음 S4a 입력에 DESIGN.md 를 실으면 그 절을 채운다. 그전에 TASK-13 워커가 값을 얻지 못하면 blocked 로 둔다.
  - 열린 점 5 — 배포 대상 충돌(ADR-0004 7절, N절 상류 확인 요청 둘째): ADR-0005(toy-venture-go-r2)가 Source 루트 `firebase.json` 을 Next.js 산출물로 바꿨다. 이번 task 넷은 `firebase.json`·빌드 스크립트·`web_holiday_planner/`·서버 이미지를 건드리지 않는다(선택지 (가) 와 같은 범위). 답 전에는 이 에픽의 S6 를 다시 돌리지 않는다고 ADR 이 적었다.
  - 9일 구간 띠는 7칸씩 두 줄로 쌓는다(ADR 부연 19). UXDR-0004 Negative 가 구현으로 넘긴 빈칸이다. TASK-14 와 TC-013·038 이 본다.
