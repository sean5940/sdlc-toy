<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-27
last-reviewed: 2026-10-27
status: active
epic-key: toy-lite-forced
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
related: []
supersedes: null
superseded-by: null
---

# toy-lite-forced — Task Index

## 1. 개요

lite 경로(ADR-0028) 에픽이다. 승인된 spec(PRD-toy-lite-forced)과 S3 설계(ADR-0003, 테스트 계획)를 구립도서관 휴관일 겹침 달력 화면 하나의 구현으로 나눈다. 진입 웨이브는 스텁과 인수 테스트를 함께 쓰는 TASK-0a(lite 라 TASK-0b 없음)와 CI 골격 TASK-0c 이고, 머지 게이트 TASK-0m 뒤에 휴관 계산 TASK-1 과 화면·이벤트·웹 진입점 TASK-2 가 이어진다. 테스트 계획에 integration 층이 없어 TASK-0d 는 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync toy-lite-forced     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify toy-lite-forced   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 휴관일 달력 공개 API 스텁과 인수 테스트 | todo | _N/A_ | 6 |
| [TASK-0c](./TASK-0c.md) | CI 골격 workflow | todo | _N/A_ | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c | 2 |
| [TASK-1](./TASK-1.md) | 휴관 날짜 계산과 번들 공휴일 목록 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 휴관일 겹침 달력 화면과 GA4 이벤트, 웹 진입점 | todo | TASK-0m, TASK-1 | 6 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

- 커버리지: must AC-toy-lite-forced-001~008 과 TC-toy-lite-forced-001~008 은 모두 TASK-2 의 V1 이 덮는다(widget 층, CIC-0004 명령). TC-toy-lite-forced-002·003 은 TASK-1 과 나눠 가진 TC 라 TASK-1 검증에서는 테스트 수만 본다. REQ-toy-lite-forced-001~006 은 TASK-2 가, REQ-toy-lite-forced-002 의 계산은 TASK-1 이 implements 한다. 테스트 작성(authors)은 TASK-0a 하나다.
- 인수 테스트 제외: CI 필수 체크 CIC-0002 와 로컬 게이트 `gates[1]` 이 둘 다 `--exclude-tags acceptance` 를 쓴다(TASK-0a V5, TASK-0c V2·V3). 인수 테스트는 비필수 job CIC-0004 가 돈다.
- 열린 점 1: Source 에 `.github/workflows/` 가 없어 TASK-0c 를 만들었다. ADR-0003 7절은 ADR-0002 의 workflow 를 그대로 쓴다고 적었지만 ADR-0002 원문이 이 입력에 없어 CIC-0001~0003 의 job id·이름 뒷부분과 CIC-0003 명령은 context/TASK-0c.md 의 제안값이다. CIC-0001·CIC-0002 명령과 CIC-0004 전부는 ADR-0003 7절 값이다.
- 열린 점 2: `dart_test.yaml` 이 없어 `acceptance` 태그가 선언되지 않았다. 테스트 계획 4절은 「없으면 더한다」 고 적었지만 파일이 QA 소유이고 lite 라 QA task 가 없다. 선언하지 않은 태그는 경고만 내고 `--tags`·`--exclude-tags` 동작은 같아 게이트를 막지 않는다. 사람이 QA 몫으로 더할지 정한다.
- 열린 점 3: lite TASK-0a(엔지니어)가 인수 테스트를 `test/acceptance/` 에 쓴다(ADR-0028). 테스트 계획 4절은 그 경로를 QA 쓰기 범위로 적었다. S4b 소유 범위 검증이 lite TASK-0a 에 이 경로를 허용하는지 확인이 필요하다.
- 열린 점 4: `ultra.config.json` `deny_examples` 의 「pubspec.yaml 의존성 편집」 과 ADR-0003 의 새 의존 `url_launcher` 가 부딪힌다. TASK-0a 가 그 한 줄만 `flutter pub add` 로 더한다(TASK-0a N절).
