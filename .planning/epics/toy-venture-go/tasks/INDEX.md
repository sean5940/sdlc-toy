<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
input-docs:
  - .planning/epics/toy-venture-go/brief.md
related:
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
  - .planning/epics/toy-venture-go/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# toy-venture-go — Task Index

## 1. 개요

승인된 설계(ADR-0004, UXDR-0002, 화면 명세 UX-toy-venture-go-01~05, 테스트 계획)대로 맞벌이 부모용 가족 연휴 계산기를 구현한다. 구성은 Flutter web 계산기와 Dart(shelf) 서버 하나(Cloud Run, Firebase Hosting 뒤)다. 진입 웨이브는 넷이다.

- 스텁(0a)
- 인수 테스트(0b)
- CI 골격(0c). 이 Source 에 `.github/` 가 없어 만든다.
- 테스트 실행 환경(0d). 테스트 계획에 integration 층이 있어 만든다.

구현 웨이브는 순수 계산(1), 서버 경계(2·3), 클라이언트 경계(4), 화면 셋(5·6·7)이다. 웹 venture 기본 task 셋(SEO 8, 법적 링크 9, GA4·동의 10)을 더한다.

- brief: [brief.md](../brief.md)
- 맥락 사본(S4b 워커는 Product 를 읽지 못한다):
  - [context/TASK-0a.md](../context/TASK-0a.md): ADR-0004 결정 요지와 6절 시그니처
  - [context/TASK-0b.md](../context/TASK-0b.md): 테스트 계획 1~5절
  - [context/TASK-0c.md](../context/TASK-0c.md): ADR-0004 7절 CI 체크
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync toy-venture-go     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify toy-venture-go   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0004 공개 API 인터페이스 스텁 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 인수 테스트 작성 (자동 TC 36개) | todo | TASK-0a, TASK-0d | 6 |
| [TASK-0c](./TASK-0c.md) | CI 골격 (.github/workflows/ci.yml) | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 실행 환경 (acceptance 태그 선언) | todo | _N/A_ | 3 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 날짜·학교 값 타입과 연휴 계산 규칙 (순수 Dart) | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 외부 API 소스·사전 등록 저장소·서버 로거·폐기 명령 | todo | TASK-0m, TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | API 처리기·학교별 색인 페이지·서버 진입점 | todo | TASK-0m, TASK-2 | 6 |
| [TASK-4](./TASK-4.md) | 브라우저 쪽 API 클라이언트·저장소·분석 인터페이스 | todo | TASK-0m, TASK-3 | 4 |
| [TASK-5](./TASK-5.md) | 앱 껍데기와 학교 검색·계산 화면 (UX-toy-venture-go-01) | todo | TASK-0m, TASK-4 | 5 |
| [TASK-6](./TASK-6.md) | 결과 화면·휴업일 보정·오류 신고 대화 상자 (UX-toy-venture-go-02·04) | todo | TASK-0m, TASK-5 | 6 |
| [TASK-7](./TASK-7.md) | 알림 이용권 안내 시트와 이메일 사전 등록 (UX-toy-venture-go-03) | todo | TASK-0m, TASK-6 | 6 |
| [TASK-8](./TASK-8.md) | SEO 정적 파일·웹 빌드 스크립트·배포 설정 | todo | TASK-0m | 6 |
| [TASK-9](./TASK-9.md) | 첫 화면 바닥 법적 링크 (/privacy·/operator) | todo | TASK-0m, TASK-7, TASK-8 | 4 |
| [TASK-10](./TASK-10.md) | GA4 웹 어댑터·쿠키 동의 배너·지표 이벤트 통합 흐름 | todo | TASK-0m, TASK-9 | 5 |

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
```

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
- 열린 점 1 — CI 사실 불일치: ADR-0004 7절은 ADR-0002 의 `.github/workflows/ci.yml` 을 그대로 쓴다고 적었다. 하지만 이 Source(`epic/toy-venture-go`, `e950281`)에는 `.github/` 가 없다.
  - 그래서 TASK-0c 가 CIC-0001·0002·0005 job 을 만든다.
  - ADR-0002 의 CIC-0003 과 ADR-0003 의 CIC-0004 는 다른 에픽 몫이라 이 계획 밖이다. 다른 에픽이 `ci.yml` 을 먼저 main 에 올렸으면 TASK-0c 는 CIC-0005 만 더한다.
- 열린 점 2 — 의존 패키지: TASK-0a 는 `pubspec.yaml` 에 새 패키지 일곱을 더한다(ADR-0004 2절 부연 16). `ultra.config.json` 의 `deny_examples` 에는 「pubspec.yaml 의존성 편집」이 있다. 무인 워커가 막히면 사람이 `flutter pub add http shared_preferences shelf shelf_router googleapis googleapis_auth web` 을 대신 돌린다.
- 열린 점 3 — `PlanResultPage` 의 `api`: ADR-0004 6절의 `PlanResultPage` 생성자에는 `api` 가 없다. 그런데 `AlertSheet` 는 `api` 를 받는다. TASK-6 은 공개 시그니처를 그대로 두고, `HolidayPlannerApp` 이 내부 `InheritedWidget` 으로 내려 주는 길로 푼다. ADR 을 고칠 상류 결함으로 보면 S3 CR 로 생성자에 `api` 를 더한다.
- 열린 점 4 — 동의 배너: 화면 명세에 동의 배너가 없다. 누가 그리는지는 ADR-0004 N절 상류 확인 요청으로 열려 있다. TASK-10 은 ADR 의 지금 가정(배너가 localStorage 에 `granted` 를 쓴다)대로 정적 HTML 배너를 최소 문구로 둔다. 문구는 S6 개인정보처리방침과 함께 확정한다.
- 법적 링크 두 개와 동의 배너는 UX Key 레지스트리에 없는 요소다. Key 를 더하지 않는다.
- 2026-10-28 S4a 첫 반복. 직전 findings 없음.
