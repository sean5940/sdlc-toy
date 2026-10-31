// 스텁: 몸통은 타입 기본값만 돌려준다.
export type SchoolLevel = 'elementary' | 'middle' | 'high';

export interface School {
  schoolCode: string;
  officeCode: string;
  officeName: string;
  name: string;
  level: SchoolLevel;
}

export function schoolLevelLabel(level: SchoolLevel): string {
  return '';
}

export function schoolFromJson(json: unknown): School {
  return { schoolCode: '', officeCode: '', officeName: '', name: '', level: 'elementary' };
}
