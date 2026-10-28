import 'preregistration_store.dart';

/// 사전 등록을 모두 지우는 명령. 종료 코드를 돌려준다.
///
/// `--yes` 확인이 없거나 프로젝트 ID 를 알 수 없으면 저장소에 접속하기 전에 2 로 끝낸다.
Future<int> runPurge(
  List<String> args, {
  required Future<PreregistrationStore> Function(String projectId) openStore,
  required void Function(String) out,
  void Function(String)? err,
  String? defaultProjectId,
}) async {
  if (!args.contains('--yes')) {
    err?.call('사전 등록을 모두 지우려면 --yes 를 붙여 주세요.');
    return 2;
  }
  final projectId = _projectIdOf(args) ?? defaultProjectId;
  if (projectId == null || projectId.isEmpty) {
    err?.call('프로젝트 ID 를 --project 로 주거나 GOOGLE_CLOUD_PROJECT 를 설정해 주세요.');
    return 2;
  }
  final store = await openStore(projectId);
  final deleted = await store.deleteAll();
  out('$deleted deleted');
  return 0;
}

String? _projectIdOf(List<String> args) {
  for (var i = 0; i < args.length; i++) {
    final arg = args[i];
    if (arg == '--project') {
      return i + 1 < args.length ? args[i + 1] : null;
    }
    if (arg.startsWith('--project=')) {
      return arg.substring('--project='.length);
    }
  }
  return null;
}
