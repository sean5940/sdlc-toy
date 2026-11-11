import 'dart:async';
import 'dart:io';

// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';
import 'package:googleapis_auth/auth_io.dart';
import 'package:http/http.dart' as http;
import 'package:sdlc_toy/holiday_planner/server/api_handler.dart';
import 'package:sdlc_toy/holiday_planner/server/holiday_cache.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/report_store.dart';
import 'package:sdlc_toy/holiday_planner/server/server_config.dart';
import 'package:sdlc_toy/holiday_planner/server/server_logger.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';
import 'package:shelf/shelf_io.dart' as shelf_io;

Future<void> main() async {
  final ServerConfig config;
  try {
    config = ServerConfig.fromEnvironment(Platform.environment);
  } on FormatException catch (e) {
    stderr.writeln(e.message);
    exitCode = 1;
    return;
  }

  // 인증 클라이언트에 외부 API 키 요청이 섞이지 않도록 소스용 클라이언트를 따로 둔다.
  final authClient = await clientViaApplicationDefaultCredentials(
    scopes: [FirestoreApi.datastoreScope],
  );
  final sourceClient = http.Client();
  final firestore = FirestoreApi(authClient);
  final handler = createApiHandler(
    neis: HttpNeisSource(client: sourceClient, apiKey: config.neisApiKey),
    // 새 인스턴스가 KASI 응답을 못 받아도 다른 인스턴스가 받아 둔 해로 답하게 Firestore 를 앞에 둔다.
    holidays: SharedHolidaySource(
      upstream: HttpKasiHolidaySource(
        client: sourceClient,
        serviceKey: config.kasiServiceKey,
      ),
      store: FirestoreHolidayYearStore(
        firestore: firestore,
        projectId: config.projectId,
      ),
    ),
    preregistrations: FirestorePreregistrationStore(
      firestore: firestore,
      projectId: config.projectId,
    ),
    reports: FirestoreReportStore(
      firestore: firestore,
      projectId: config.projectId,
    ),
    logger: StdoutServerLogger(),
    siteBaseUrl: config.siteBaseUrl,
  );

  final server = await shelf_io.serve(
    handler,
    InternetAddress.anyIPv4,
    config.port,
  );
  stdout.writeln('서버가 포트 ${server.port} 에서 요청을 받습니다.');

  ProcessSignal.sigterm.watch().first.then((_) async {
    await server.close();
    authClient.close();
    sourceClient.close();
  });
}
