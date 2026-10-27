abstract interface class ServerLogger {
  void request({
    required String routeTemplate,
    required int status,
    required Duration elapsed,
    String? errorKind,
  });
}

class StdoutServerLogger implements ServerLogger {
  @override
  void request({
    required String routeTemplate,
    required int status,
    required Duration elapsed,
    String? errorKind,
  }) {}
}

class RecordingServerLogger implements ServerLogger {
  List<String> get lines => const [];

  @override
  void request({
    required String routeTemplate,
    required int status,
    required Duration elapsed,
    String? errorKind,
  }) {}
}
