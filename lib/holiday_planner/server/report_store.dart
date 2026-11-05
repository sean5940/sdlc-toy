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

/// 스텁이다. 문서를 쓰는 몸통은 신고 접수 경로를 만드는 task 가 구현한다.
class FirestoreReportStore implements ReportStore {
  FirestoreReportStore({required this.firestore, required this.projectId});

  final FirestoreApi firestore;
  final String projectId;

  @override
  Future<void> add(ScheduleReport report) async {}

  @override
  Future<int> count() async => 0;

  @override
  Future<int> deleteAll() async => 0;
}

/// 스텁이다. 문서를 모으는 몸통은 신고 접수 경로를 만드는 task 가 구현한다.
class InMemoryReportStore implements ReportStore {
  InMemoryReportStore();

  List<Map<String, Object?>> get documents => const [];

  @override
  Future<void> add(ScheduleReport report) async {}

  @override
  Future<int> count() async => 0;

  @override
  Future<int> deleteAll() async => 0;
}
