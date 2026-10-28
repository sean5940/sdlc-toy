@Tags(['acceptance'])
library;

import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:sdlc_toy/holiday_planner/api/planner_api.dart';
import 'package:sdlc_toy/holiday_planner/server/api_handler.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/server_logger.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';

import 'fakes.dart';
import 'harness.dart';

const _neisKey = 'NEIS-TEST-KEY-1234';
const _kasiKey = 'KASI-TEST-KEY-5678';

http.Response _json(Object body, [int status = 200]) => http.Response(
  jsonEncode(body),
  status,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

/// 브라우저 쪽 클라이언트가 받은 요청을 쌓고 경로별 정상 JSON 을 돌려준다.
class _RecordingClient {
  _RecordingClient() {
    client = MockClient((request) async {
      requests.add(request);
      switch (request.url.path) {
        case '/api/schools/search':
          return _json({
            'schools': [school.toJson()],
          });
        case '/api/schools/lookup':
          return _json({'school': school.toJson()});
        case '/api/calendar':
          return _json(cal006.toJson());
        default:
          return _json({}, 201);
      }
    });
  }

  final List<http.Request> requests = [];
  late final MockClient client;
}

/// 외부 API(NEIS·특일 정보) 꼴의 고정 응답을 돌려주는 가짜.
MockClient _upstreamMock() => MockClient((request) async {
  if (request.url.host == 'open.neis.go.kr') {
    if (request.url.path.contains('SchoolSchedule')) {
      return _json({
        'SchoolSchedule': [
          {
            'row': [
              {'AA_YMD': '20270503', 'SBTR_DD_SC_NM': '휴업일'},
            ],
          },
        ],
      });
    }
    return _json({
      'schoolInfo': [
        {
          'row': [
            {
              'SD_SCHUL_CODE': '7010001',
              'SCHUL_NM': '예시초등학교',
              'SCHUL_KND_SC_NM': '초등학교',
              'ATPT_OFCDC_SC_CODE': 'B10',
              'ATPT_OFCDC_SC_NM': '서울특별시교육청',
            },
          ],
        },
      ],
    });
  }
  return _json({
    'response': {
      'body': {
        'items': {
          'item': [
            {'locdate': 20270505, 'isHoliday': 'Y', 'dateName': '어린이날'},
          ],
        },
      },
    },
  });
});

void main() {
  test(
    'TC-toy-venture-go-026 브라우저 쪽 요청은 모두 자기 서버의 /api/ 로만 가고 응답에 인증키가 없다',
    () async {
      final recording = _RecordingClient();
      final api = HttpPlannerApi(
        client: recording.client,
        baseUri: Uri.parse('https://example.test/'),
      );

      await api.searchSchools('예시');
      await api.lookupSchool('7010001');
      await api.fetchCalendar(school, today);
      await api.preregister(email: 'parent@example.com', consent: true);

      final handler = createApiHandler(
        neis: HttpNeisSource(client: _upstreamMock(), apiKey: _neisKey),
        holidays: HttpKasiHolidaySource(
          client: _upstreamMock(),
          serviceKey: _kasiKey,
        ),
        preregistrations: InMemoryPreregistrationStore(),
        logger: RecordingServerLogger(),
        siteBaseUrl: Uri.parse('https://example.test'),
        today: () => today,
      );
      final bodies = [
        await (await postJson(handler, '/api/schools/search', {
          'query': '예시',
        })).readAsString(),
        await (await postJson(handler, '/api/schools/lookup', {
          'schoolCode': '7010001',
        })).readAsString(),
        await (await postJson(handler, '/api/calendar', {
          'school': school.toJson(),
          'from': '2027-05-01',
        })).readAsString(),
        await (await getPath(handler, '/schools/7010001')).readAsString(),
      ];

      expect(recording.requests, hasLength(4));
      for (final request in recording.requests) {
        expect(request.url.host, 'example.test');
        expect(request.url.path, startsWith('/api/'));
      }
      expect(
        [for (final r in recording.requests) r.url.host],
        isNot(anyOf(contains('open.neis.go.kr'), contains('apis.data.go.kr'))),
      );
      expect(bodies, hasLength(4));
      for (final body in bodies) {
        expect(body, isNot(contains(_neisKey)));
        expect(body, isNot(contains(_kasiKey)));
      }
    },
  );

  test('TC-toy-venture-go-037 클라이언트가 전송 실패와 서버 오류를 두 예외로 나눈다', () async {
    Future<Object?> fetchWith(MockClientHandler handler) {
      final api = HttpPlannerApi(
        client: MockClient(handler),
        baseUri: Uri.parse('https://example.test/'),
      );
      return captureError(() => api.fetchCalendar(school, today));
    }

    final transport = await fetchWith(
      (request) async => throw http.ClientException('연결 끊김'),
    );
    expect(transport, isA<PlannerOffline>());

    final serverError = await fetchWith(
      (request) async => http.Response('', 502),
    );
    expect(serverError, isA<PlannerServerError>());
    expect((serverError as PlannerServerError).statusCode, 502);

    final notJson = await fetchWith(
      (request) async => http.Response('JSON 아님', 200),
    );
    expect(notJson, isA<PlannerServerError>());

    final server = ServerRig();
    server.neis.failSchedule = true;
    final response = await postJson(server.handler, '/api/calendar', {
      'school': school.toJson(),
      'from': '2027-05-01',
    });
    expect(response.statusCode, 502);
    expect(decodeBody(await response.readAsString()), {'error': 'upstream'});
  });
}
