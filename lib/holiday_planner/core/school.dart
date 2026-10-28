enum SchoolLevel { elementary, middle, high }

String schoolLevelLabel(SchoolLevel level) => switch (level) {
  SchoolLevel.elementary => '초등학교',
  SchoolLevel.middle => '중학교',
  SchoolLevel.high => '고등학교',
};

class School {
  const School({
    required this.schoolCode,
    required this.officeCode,
    required this.officeName,
    required this.name,
    required this.level,
  });

  /// 키가 없거나 타입이 틀리면 [FormatException].
  factory School.fromJson(Map<String, Object?> json) {
    String text(String key) {
      final value = json[key];
      if (value is! String) {
        throw FormatException('$key 는 문자열이어야 합니다', value);
      }
      return value;
    }

    final levelName = text('level');
    final level = SchoolLevel.values.asNameMap()[levelName];
    if (level == null) {
      throw FormatException('알 수 없는 학교급입니다', levelName);
    }
    return School(
      schoolCode: text('schoolCode'),
      officeCode: text('officeCode'),
      officeName: text('officeName'),
      name: text('name'),
      level: level,
    );
  }

  final String schoolCode;
  final String officeCode;
  final String officeName;
  final String name;
  final SchoolLevel level;

  Map<String, Object> toJson() => {
    'schoolCode': schoolCode,
    'officeCode': officeCode,
    'officeName': officeName,
    'name': name,
    'level': level.name,
  };
}
