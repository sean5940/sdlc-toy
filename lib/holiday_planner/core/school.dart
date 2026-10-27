enum SchoolLevel { elementary, middle, high }

String schoolLevelLabel(SchoolLevel level) => '';

class School {
  const School({
    required this.schoolCode,
    required this.officeCode,
    required this.officeName,
    required this.name,
    required this.level,
  });

  factory School.fromJson(Map<String, Object?> json) => const School(
    schoolCode: '',
    officeCode: '',
    officeName: '',
    name: '',
    level: SchoolLevel.elementary,
  );

  final String schoolCode;
  final String officeCode;
  final String officeName;
  final String name;
  final SchoolLevel level;

  Map<String, Object> toJson() => const {};
}
