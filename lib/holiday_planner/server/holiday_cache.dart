// 공휴일을 인스턴스 사이에 나눠 쓰는 캐시.
//
// 2026-11-05 운영에서 새로 뜬 Cloud Run 인스턴스 하나가 KASI(apis.data.go.kr) 응답을 끝내 못 받았다.
// 그 인스턴스의 /api/calendar 는 모두 5초 시간 제한 뒤 502 가 됐다. 같은 시각 다른 인스턴스는 미리 받아 둔
// 메모리 캐시로 200 을 냈다. 받은 해를 Firestore 에 남겨 새 인스턴스도 그 값으로 답한다.
// KASI 가 실패하면 지난 값으로 답한다.

// ADR-0004 6절 시그니처가 FirestoreApi 를 쓴다. googleapis 17 이 이 import 를 deprecated 로 표시한다.
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';

import '../core/calendar_date.dart';
import 'sources.dart';

class StoredHolidays {
  const StoredHolidays({required this.holidays, required this.storedAt});

  final Set<CalendarDate> holidays;
  final DateTime storedAt;
}

abstract interface class HolidayYearStore {
  Future<StoredHolidays?> read(int year);

  Future<void> write(int year, StoredHolidays entry);
}

const Duration _freshFor = Duration(hours: 24);
const Duration _retryAfterFailure = Duration(minutes: 10);

/// [upstream] 앞에 메모리와 [store] 를 둔다.
/// 24시간 안에 저장된 값이 있으면 [upstream] 을 부르지 않는다. [upstream] 이 실패하면 지난 값으로 답한다.
/// 그 뒤 10분 동안은 [upstream] 을 다시 부르지 않는다. 지난 값도 없을 때만 [UpstreamFailure] 다.
/// 저장소 오류는 저장된 값이 없는 것으로 본다.
class SharedHolidaySource implements HolidaySource {
  SharedHolidaySource({
    required this.upstream,
    required this.store,
    this.now = DateTime.now,
  });

  final HolidaySource upstream;
  final HolidayYearStore store;
  final DateTime Function() now;

  final Map<int, StoredHolidays> _memory = {};
  final Map<int, DateTime> _retryAt = {};

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async {
    var known = _memory[year];
    if (known == null || !_isFresh(known)) {
      final stored = await _readStore(year);
      if (stored != null &&
          (known == null || stored.storedAt.isAfter(known.storedAt))) {
        known = stored;
        _memory[year] = stored;
      }
    }
    if (known != null) {
      final retryAt = _retryAt[year];
      if (_isFresh(known) || (retryAt != null && now().isBefore(retryAt))) {
        return Set.of(known.holidays);
      }
    }
    try {
      final fetched = await upstream.holidaysOfYear(year);
      final entry = StoredHolidays(holidays: Set.of(fetched), storedAt: now());
      _memory[year] = entry;
      _retryAt.remove(year);
      await _writeStore(year, entry);
      return Set.of(fetched);
    } on UpstreamFailure {
      if (known == null) rethrow;
      _retryAt[year] = now().add(_retryAfterFailure);
      return Set.of(known.holidays);
    }
  }

  bool _isFresh(StoredHolidays entry) =>
      now().difference(entry.storedAt) < _freshFor;

  Future<StoredHolidays?> _readStore(int year) async {
    try {
      return await store.read(year);
    } catch (_) {
      return null;
    }
  }

  Future<void> _writeStore(int year, StoredHolidays entry) async {
    try {
      await store.write(year, entry);
    } catch (_) {
      // 저장에 실패해도 이번 응답은 막지 않는다. 다음 요청이 KASI 에서 다시 받는다.
    }
  }
}

const String _collectionId = 'holiday_years';

/// 해마다 문서 하나(`holiday_years/<해>`)에 `dates`(YYYY-MM-DD 문자열 배열)와 `stored_at` 을 둔다.
/// 공개 공휴일 날짜뿐이라 개인 정보가 없다.
class FirestoreHolidayYearStore implements HolidayYearStore {
  FirestoreHolidayYearStore({required this.firestore, required this.projectId});

  final FirestoreApi firestore;
  final String projectId;

  String _name(int year) =>
      'projects/$projectId/databases/(default)/documents/$_collectionId/$year';

  @override
  Future<StoredHolidays?> read(int year) async {
    final Document document;
    try {
      document = await firestore.projects.databases.documents.get(_name(year));
    } on DetailedApiRequestError catch (e) {
      if (e.status == 404) return null;
      rethrow;
    }
    final fields = document.fields ?? const <String, Value>{};
    final storedAt = fields['stored_at']?.timestampValue;
    if (storedAt == null) return null;
    return StoredHolidays(
      holidays: {
        for (final value in fields['dates']?.arrayValue?.values ?? <Value>[])
          CalendarDate.parse(value.stringValue!),
      },
      storedAt: DateTime.parse(storedAt).toUtc(),
    );
  }

  @override
  Future<void> write(int year, StoredHolidays entry) async {
    final dates = [for (final d in entry.holidays) d.toIso()]..sort();
    await firestore.projects.databases.documents.patch(
      Document(
        fields: {
          'dates': Value(
            arrayValue: ArrayValue(
              values: [for (final d in dates) Value(stringValue: d)],
            ),
          ),
          'stored_at': Value(
            timestampValue: entry.storedAt.toUtc().toIso8601String(),
          ),
        },
      ),
      _name(year),
    );
  }
}

class InMemoryHolidayYearStore implements HolidayYearStore {
  final Map<int, StoredHolidays> _entries = {};

  @override
  Future<StoredHolidays?> read(int year) async => _entries[year];

  @override
  Future<void> write(int year, StoredHolidays entry) async {
    _entries[year] = StoredHolidays(
      holidays: Set.of(entry.holidays),
      storedAt: entry.storedAt,
    );
  }
}
