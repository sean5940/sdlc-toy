// ADR-0004 6절 시그니처가 FirestoreApi 를 쓴다. googleapis 17 이 이 import 를 deprecated 로 표시한다.
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';

abstract interface class PreregistrationStore {
  Future<void> add(String email);

  Future<int> count();

  Future<int> deleteAll();
}

const String _collectionId = 'preregistrations';
const int _listPageSize = 300;

class FirestorePreregistrationStore implements PreregistrationStore {
  FirestorePreregistrationStore({
    required this.firestore,
    required this.projectId,
  });

  final FirestoreApi firestore;
  final String projectId;

  String get _parent => 'projects/$projectId/databases/(default)/documents';

  @override
  Future<void> add(String email) async {
    await firestore.projects.databases.documents.createDocument(
      Document(fields: {'email': Value(stringValue: email)}),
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

  Future<ListDocumentsResponse> _list(String? pageToken) =>
      firestore.projects.databases.documents.list(
        _parent,
        _collectionId,
        mask_fieldPaths: ['email'],
        pageSize: _listPageSize,
        pageToken: pageToken,
      );
}

class InMemoryPreregistrationStore implements PreregistrationStore {
  InMemoryPreregistrationStore();

  final List<Map<String, Object>> _documents = [];

  List<Map<String, Object>> get documents => [
    for (final document in _documents) Map.of(document),
  ];

  @override
  Future<void> add(String email) async {
    _documents.add({'email': email});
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
