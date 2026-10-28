import 'dart:io';

// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';
import 'package:googleapis_auth/auth_io.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/purge_command.dart';

Future<void> main(List<String> args) async {
  final client = await clientViaApplicationDefaultCredentials(
    scopes: [FirestoreApi.datastoreScope],
  );
  try {
    exitCode = await runPurge(
      args,
      openStore: (projectId) async => FirestorePreregistrationStore(
        firestore: FirestoreApi(client),
        projectId: projectId,
      ),
      out: stdout.writeln,
      err: stderr.writeln,
      defaultProjectId: Platform.environment['GOOGLE_CLOUD_PROJECT'],
    );
  } finally {
    client.close();
  }
}
