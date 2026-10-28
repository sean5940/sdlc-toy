import 'dart:convert';
import 'dart:io';

abstract interface class ServerLogger {
  void request({
    required String routeTemplate,
    required int status,
    required Duration elapsed,
    String? errorKind,
  });
}

String _encode(
  String routeTemplate,
  int status,
  Duration elapsed,
  String? errorKind,
) => jsonEncode({
  'routeTemplate': routeTemplate,
  'status': status,
  'elapsedMs': elapsed.inMilliseconds,
  'errorKind': ?errorKind,
});

class StdoutServerLogger implements ServerLogger {
  StdoutServerLogger({void Function(String)? sink})
    : _sink = sink ?? stdout.writeln;

  final void Function(String) _sink;

  @override
  void request({
    required String routeTemplate,
    required int status,
    required Duration elapsed,
    String? errorKind,
  }) {
    _sink(_encode(routeTemplate, status, elapsed, errorKind));
  }
}

class RecordingServerLogger implements ServerLogger {
  final List<String> _lines = [];

  List<String> get lines => List.unmodifiable(_lines);

  @override
  void request({
    required String routeTemplate,
    required int status,
    required Duration elapsed,
    String? errorKind,
  }) {
    _lines.add(_encode(routeTemplate, status, elapsed, errorKind));
  }
}
