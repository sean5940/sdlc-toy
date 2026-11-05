// ADR-0004 6절 시그니처가 FirestoreApi 를 쓴다. googleapis 17 이 이 import 를 deprecated 로 표시한다.
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';

import '../core/calendar_date.dart';

class ScheduleReport {
  const ScheduleReport({
    required this.reason,
    required this.wrongDate,
    required this.dateKind,
    required this.receivedOn,
  });

  final String reason;
  final CalendarDate? wrongDate;
  final String? dateKind;
  final CalendarDate receivedOn;
}

abstract interface class ReportStore {
  Future<void> add(ScheduleReport report);

  Future<int> count();

  Future<int> deleteAll();
}

const String _collectionId = 'schedule_reports';
const int _listPageSize = 300;

class FirestoreReportStore implements ReportStore {
  FirestoreReportStore({required this.firestore, required this.projectId});

  final FirestoreApi firestore;
  final String projectId;

  String get _parent => 'projects/$projectId/databases/(default)/documents';

  @override
  Future<void> add(ScheduleReport report) async {
    await firestore.projects.databases.documents.createDocument(
      Document(
        fields: {
          'reason': Value(stringValue: report.reason),
          'wrong_date': _nullableString(report.wrongDate?.toIso()),
          'date_kind': _nullableString(report.dateKind),
          'received_on': Value(stringValue: report.receivedOn.toIso()),
        },
      ),
      _parent,
      _collectionId,
    );
  }

  @override
  Future<int> count() async {
    var total = 0;
    String? pageToken;
    do {
      final page = await _list(pageToken);
      total += page.documents?.length ?? 0;
      pageToken = page.nextPageToken;
    } while (pageToken != null && pageToken.isNotEmpty);
    return total;
  }

  /// 지우면서 pageToken 을 따르면 문서를 건너뛰므로 빈 쪽이 나올 때까지 첫 쪽부터 다시 읽는다.
  @override
  Future<int> deleteAll() async {
    var deleted = 0;
    while (true) {
      final documents = (await _list(null)).documents ?? const <Document>[];
      if (documents.isEmpty) return deleted;
      for (final document in documents) {
        await firestore.projects.databases.documents.delete(document.name!);
        deleted++;
      }
    }
  }

  Value _nullableString(String? value) => value == null
      ? Value(nullValue: 'NULL_VALUE')
      : Value(stringValue: value);

  Future<ListDocumentsResponse> _list(String? pageToken) =>
      firestore.projects.databases.documents.list(
        _parent,
        _collectionId,
        mask_fieldPaths: ['reason'],
        pageSize: _listPageSize,
        pageToken: pageToken,
      );
}

class InMemoryReportStore implements ReportStore {
  InMemoryReportStore();

  final List<Map<String, Object?>> _documents = [];

  List<Map<String, Object?>> get documents => [
    for (final document in _documents) Map.of(document),
  ];

  @override
  Future<void> add(ScheduleReport report) async {
    _documents.add({
      'reason': report.reason,
      'wrong_date': report.wrongDate?.toIso(),
      'date_kind': report.dateKind,
      'received_on': report.receivedOn.toIso(),
    });
  }

  @override
  Future<int> count() async => _documents.length;

  @override
  Future<int> deleteAll() async {
    final deleted = _documents.length;
    _documents.clear();
    return deleted;
  }
}
