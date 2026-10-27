# TASK-0c 맥락: CI workflow job 표

S4b 워커는 Product 를 읽지 못한다. 아래는 ADR-0003 7절(S3 승인 blob 55d8f6f)과 Source `ultra.config.json` 에서 옮긴 값이다.

## 1. job 표

| CIC | job id | job name | 명령 | 필수 | 보고 artifact |
|---|---|---|---|---|---|
| CIC-0001 | `analyze` (제안) | `CIC-0001 analyze` (CIC-ID 앞머리는 고정, 뒷부분 제안) | `flutter analyze` | 필수 | 없음 |
| CIC-0002 | `test` (제안) | `CIC-0002 test` (같음) | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` | 필수 | `.dart_tool/ultra-test-report.json` |
| CIC-0003 | `acceptance` (제안) | `CIC-0003 acceptance` (같음) | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` (제안, `test/` 전체의 acceptance 태그) | 비필수 | `.dart_tool/ultra-acceptance-report.json` |
| CIC-0004 | `acceptance_toy_lite_forced` | `CIC-0004 acceptance toy-lite-forced` | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` | 비필수 | `.dart_tool/ultra-acceptance-toy-lite-forced-report.json` |

- CIC-0001·CIC-0002 의 명령은 `ultra.config.json` `gates` 와 글자까지 같아야 한다(ADR-0003 7절).
- 비필수 job 은 id 와 이름에 `acceptance` 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다. 브랜치 보호의 필수 체크에도 넣지 않는다.
- job name 앞머리 CIC-ID 는 추적의 코드 앵커(anchored-by)다. 앞머리를 바꾸지 않는다.

## 2. 실행 환경

- `runs-on: ubuntu-latest`, Flutter SDK 설치 action(stable 채널, `pubspec.yaml` 의 Dart `^3.13.4` 를 만족하는 판), `flutter pub get` 뒤 명령.
- workflow `permissions: contents: read`. 시크릿·서명 키 없음.
- 보고 artifact 는 `actions/upload-artifact` 를 `if: always()` 로 건다. 경로가 job 마다 달라 서로 덮지 않는다.
- 웹 빌드·배포는 CI 체크가 아니다(S6).

## 3. 출처 공백

- ADR-0003 7절은 「ADR-0002 의 `.github/workflows/ci.yml` 하나를 그대로 쓴다」 고 적었지만 이 Source 저장소에는 아직 workflow 가 없고 ADR-0002 원문은 이 S4a 입력에 없다. 표의 「제안」 칸은 그 공백을 메운 값이다. 사람이 ADR-0002 7절과 다르다고 알리면 ADR-0002 값을 따른다.
