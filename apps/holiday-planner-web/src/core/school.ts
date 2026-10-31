export type SchoolLevel = 'elementary' | 'middle' | 'high';

export interface School {
  schoolCode: string;
  officeCode: string;
  officeName: string;
  name: string;
  level: SchoolLevel;
}

const LEVEL_LABEL: Record<SchoolLevel, string> = {
  elementary: '초등학교',
  middle: '중학교',
  high: '고등학교',
};

export function schoolLevelLabel(level: SchoolLevel): string {
  return LEVEL_LABEL[level];
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value !== '';
}

function isSchoolLevel(value: unknown): value is SchoolLevel {
  return value === 'elementary' || value === 'middle' || value === 'high';
}

// 꼴이 맞지 않으면 Error 를 던진다. 여분 키는 버린다.
export function schoolFromJson(json: unknown): School {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) {
    throw new Error('학교 JSON 이 객체가 아닙니다');
  }
  const { schoolCode, officeCode, officeName, name, level } = json as Record<string, unknown>;
  if (
    !isNonEmptyString(schoolCode) ||
    !isNonEmptyString(officeCode) ||
    !isNonEmptyString(officeName) ||
    !isNonEmptyString(name) ||
    !isSchoolLevel(level)
  ) {
    throw new Error('학교 JSON 의 필드가 올바르지 않습니다');
  }
  return { schoolCode, officeCode, officeName, name, level };
}
