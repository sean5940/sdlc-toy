// ADR-0004 6절 시그니처가 FirestoreApi 를 쓴다. googleapis 17 이 이 import 를 deprecated 로 표시한다.
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';

abstract interface class PreregistrationStore {
  Future<void> add(String email);

  Future<int> count();

  Future<int> deleteAll();
}

class FirestorePreregistrationStore implements PreregistrationStore {
  FirestorePreregistrationStore({
    required this.firestore,
    required this.projectId,
  });

  final FirestoreApi firestore;
  final String projectId;

  @override
  Future<void> add(String email) async {}

  @override
  Future<int> count() async => 0;

  @override
  Future<int> deleteAll() async => 0;
}

class InMemoryPreregistrationStore implements PreregistrationStore {
  InMemoryPreregistrationStore();

  List<Map<String, Object>> get documents => const [];

  @override
  Future<void> add(String email) async {}

  @override
  Future<int> count() async => 0;

  @override
  Future<int> deleteAll() async => 0;
}
