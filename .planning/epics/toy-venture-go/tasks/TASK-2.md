<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: toy-venture-go
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-001, REQ-toy-venture-go-014, REQ-toy-venture-go-016, NFR-toy-venture-go-03]
tested-by: [TC-toy-venture-go-026, TC-toy-venture-go-030, TC-toy-venture-go-035, TC-toy-venture-go-036]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 외부 API 소스·사전 등록 저장소·서버 로거·폐기 명령

## 1. 목적

서버의 바깥 경계를 구현한다. 대상은 NEIS 와 한국천문연구원 특일 정보 호출, Firestore 사전 등록 저장소, 학교 정보를 남기지 않는 구조화 로그, 한 번에 지우는 폐기 명령이다.

- 연결되는 brief 능력:
  - REQ-toy-venture-go-001(초·중·고만)
  - REQ-toy-venture-go-014(외부 API 는 서버 하나로)
  - REQ-toy-venture-go-016(폐기 삭제)
  - NFR-toy-venture-go-03(로그)
- 끝나면: TASK-3 의 처리기가 진짜 소스·저장소·로거를 쓸 수 있다. 운영자는 명령 한 번으로 사전 등록을 모두 지운다.

## 2. 범위

- 영향 모듈(추정):
  - `lib/holiday_planner/server/sources.dart`: `HttpNeisSource`·`HttpKasiHolidaySource`·`UpstreamFailure`
  - `lib/holiday_planner/server/preregistration_store.dart`: Firestore·InMemory
  - `lib/holiday_planner/server/server_logger.dart`: Stdout·Recording
  - `bin/purge_preregistrations.dart`
- 규칙(`context/TASK-0a.md` 1절 부연 5·7·13):
  - `schoolInfo` 결과는 `SCHUL_KND_SC_NM` 이 초·중·고인 것만 남긴다.
  - `SchoolSchedule` 의 `SBTR_DD_SC_NM == '휴업일'` 인 날을 휴업일로 읽는다. 가장 늦은 `AA_YMD` 가 `lastDate` 다.
  - 특일 정보 `isHoliday == Y` 만 공휴일이다. 해마다 메모리에 24시간 둔다.
  - 외부 실패와 5초 초과는 `UpstreamFailure` 로 바꾼다.
  - 로그 줄에는 경로 틀·상태·걸린 시간·오류 종류만 적는다.
  - 폐기 명령은 `--yes` 가 없으면 종료 코드 2 다. 지운 뒤 `'<n> deleted'` 한 줄만 출력한다.
- 명시적 제외(non-goals):
  - HTTP 경로 처리(`createApiHandler`)는 TASK-3 이다.
  - 실제 NEIS·Firestore 호출 시험은 하지 않는다.
- 건드리면 회귀 나는 것: 인증키(`apiKey`·`serviceKey`)가 응답이나 로그로 나가면 안 된다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`School`·`CalendarDate`)
- 외부 자원·결정: NEIS 교육정보 개방 포털과 공공데이터포털 특일 정보 API 의 응답 꼴. 시험은 고정 응답을 쓴다.

## 4. 검증 기준

- [ ] V1: 인수 테스트 TC-toy-venture-go-035(integration 층)가 green 이다. 고정 `schoolInfo` 응답 넷에서 유치원을 뺀 셋이 elementary·middle·high 로 나오고, `officeCode` 가 `B10` 이다.
- [ ] V2: TC-toy-venture-go-036(integration 층)의 `HttpNeisSource.fetchSchedule` 단언이 green 이다. `closures` 가 {05-03, 05-04}, `lastDate` 가 2027-05-04 다. 처리기 단언은 TASK-3 뒤 green 이다(deferred).
- [ ] V3: TC-toy-venture-go-030(integration 층)이 green 이다. `InMemoryPreregistrationStore` 에 셋을 넣고 `deleteAll()` 하면 3 을 돌려주고 `count()` 가 0 이다. `bin/purge_preregistrations.dart` 가 같은 `deleteAll()` 을 부른다. `--yes` 없이 실행하면 종료 코드 2 이고 저장소를 건드리지 않는다.
- [ ] V4: TC-toy-venture-go-026(integration 층)의 서버 쪽 키 단언(응답 본문에 `NEIS-TEST-KEY-1234`·`KASI-TEST-KEY-5678` 이 없음)이 TASK-3 뒤 green 이 되도록 한다. 두 소스는 키를 쿼리로만 붙인다. 예외 메시지와 로그에 요청 URL 을 싣지 않는다.
- [ ] V5: 단위 시험(`flutter test --exclude-tags acceptance ...`, unit 층)으로 아래를 확인한다.
  - `RecordingServerLogger.lines` 의 한 줄이 JSON 이다.
  - 키가 `routeTemplate`·`status`·`elapsedMs`·`errorKind` 밖에 없다.
- [ ] V6: `flutter analyze` 가 오류·경고 0건이다(CIC-0001).

## N. Notes

_N/A_
