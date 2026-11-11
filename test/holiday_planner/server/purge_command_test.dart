import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/purge_command.dart';

class _CountingStore implements PreregistrationStore {
  int deleteCalls = 0;

  @override
  Future<void> add(String email) async {}

  @override
  Future<int> count() async => 3;

  @override
  Future<int> deleteAll() async {
    deleteCalls++;
    return 3;
  }
}

class _Run {
  final store = _CountingStore();
  final List<String> opened = [];
  final List<String> out = [];
  final List<String> err = [];

  Future<int> run(List<String> args, {String? defaultProjectId}) => runPurge(
    args,
    openStore: (projectId) async {
      opened.add(projectId);
      return store;
    },
    out: out.add,
    err: err.add,
    defaultProjectId: defaultProjectId,
  );
}

void main() {
  test('--yes 와 프로젝트가 있으면 전부 지우고 "3 deleted" 한 줄만 출력한다', () async {
    final run = _Run();

    final code = await run.run(['--yes', '--project', 'demo']);

    expect(code, 0);
    expect(run.store.deleteCalls, 1);
    expect(run.out, ['3 deleted']);
    expect(run.opened, ['demo']);
  });

  test('--yes 가 없으면 종료 코드 2 로 끝나고 저장소에 접속하지 않는다', () async {
    final run = _Run();

    final code = await run.run(['--project', 'demo']);

    expect(code, 2);
    expect(run.opened, isEmpty);
    expect(run.store.deleteCalls, 0);
    expect(run.out, isEmpty);
  });

  test('--project 도 기본 프로젝트도 없으면 종료 코드 2 로 끝나고 저장소에 접속하지 않는다', () async {
    final run = _Run();

    final code = await run.run(['--yes']);

    expect(code, 2);
    expect(run.opened, isEmpty);
    expect(run.store.deleteCalls, 0);
  });

  test('--project 가 없으면 기본 프로젝트로 접속하고 --project 가 있으면 그쪽을 쓴다', () async {
    final fromDefault = _Run();
    await fromDefault.run(['--yes'], defaultProjectId: 'from-env');
    final fromFlag = _Run();
    await fromFlag.run([
      '--yes',
      '--project=flag',
    ], defaultProjectId: 'from-env');

    expect(fromDefault.opened, ['from-env']);
    expect(fromFlag.opened, ['flag']);
  });
}
