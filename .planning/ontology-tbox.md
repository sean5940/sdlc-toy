# sdlc-toy 온톨로지 T-Box

개념 스키마(T-Box). 사람이 소유한다. 정렬(overlay)·A-Box(graph.json)와 분리한다.
첫 판은 2026-10-10 에이전트 초안이다(사용자 위임). SDLC 파이프라인 시험용 카운터 앱이라 도메인은
Product PRD(`~/Product/sdlc-toy/epics/toy/prd.md`) 「용어집」의 domain 행 셋을 이름 그대로 쓴다. 이름이 같아야
S2 승인 때 용어 후보 스냅샷이 용어집과 T-Box 를 같은 키로 맞대고 `sdlc trace domain` 이 개념을 찾는다.

```toml
version = 1

# 순서 주의: class 는 첫 매칭에서 멈춘다. 테스트와 앱 진입 파일을 앞에 둬서 도메인 없는 공용 계층으로 뺀다.
# 맨 끝의 Feature("lib/")는 lib 아래 새 기능 디렉토리가 생기면 새 도메인 후보로 잡히게 하는 레이어 루트다.
[[classes]]
name = "Test"
synonyms_ko = ["테스트"]
path_patterns = ["test/"]
domain_neutral = true

[[classes]]
name = "AppShell"
synonyms_ko = ["앱 진입"]
path_patterns = ["lib/main.dart", "lib/ux_keys.dart"]
domain_neutral = true

[[classes]]
name = "Screen"
synonyms_ko = ["화면"]
path_patterns = ["_screen.dart"]

[[classes]]
name = "Controller"
synonyms_ko = ["컨트롤러"]
path_patterns = ["_controller.dart"]

[[classes]]
name = "Feature"
synonyms_ko = ["기능 코드"]
path_patterns = ["lib/"]

[[domains]]
name = "counter-screen"
synonyms_ko = ["카운터 화면"]
description = "카운터 값을 보여 주고 증가·감소 버튼으로 값을 바꾸는 화면(PRD 용어집)."
path_hints = ["lib/counter/counter_screen.dart"]

[[domains]]
name = "counter-value"
synonyms_ko = ["카운터 값"]
description = "카운터 화면이 보여 주는 단위 없는 정수 횟수. 감소로 음수가 될 수 있다(PRD 용어집)."
path_hints = ["lib/counter/counter_controller.dart"]

# 되돌리기 동작은 컨트롤러 파일 안에 있는데 그 파일은 위 counter-value 가 먼저 잡는다. 그래서 인수 테스트를 멤버로 둔다.
[[domains]]
name = "reset"
synonyms_ko = ["되돌리기"]
description = "카운터 값을 0 으로 바꾸는 동작(PRD 용어집)."
path_hints = ["test/acceptance/counter_reset_test.dart"]
```
