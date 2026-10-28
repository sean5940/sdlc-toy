import 'dart:io';

// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';
import 'package:googleapis_auth/auth_io.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/purge_command.dart';

Future<void> main(List<String> args) async {
  // --yes 확인을 통과한 뒤에만 인증한다. 확인 없이 실행하면 외부에 닿지 않고 2 로 끝난다.
  AutoRefreshingAuthClient? client;
  try {
    exitCode = await runPurge(
      args,
      openStore: (projectId) async {
        client = await clientViaApplicationDefaultCredentials(
          scopes: [FirestoreApi.datastoreScope],
        );
        return FirestorePreregistrationStore(
          firestore: FirestoreApi(client!),
          projectId: projectId,
        );
      },
      out: stdout.writeln,
      err: stderr.writeln,
      defaultProjectId: Platform.environment['GOOGLE_CLOUD_PROJECT'],
    );
  } finally {
    client?.close();
  }
}
