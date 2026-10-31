import { describe, expect, it } from 'vitest';
import { schoolFromJson, schoolLevelLabel } from './school';

const valid = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '한빛초등학교',
  level: 'elementary',
};

describe('schoolLevelLabel', () => {
  it('학교급 세 값에 초등학교, 중학교, 고등학교를 돌려준다', () => {
    expect(schoolLevelLabel('elementary')).toBe('초등학교');
    expect(schoolLevelLabel('middle')).toBe('중학교');
    expect(schoolLevelLabel('high')).toBe('고등학교');
  });
});

describe('schoolFromJson', () => {
  it('여분 키가 있는 정상 입력은 다섯 필드만 남긴 학교를 돌려준다', () => {
    expect(schoolFromJson({ ...valid, extra: 'x' })).toEqual(valid);
  });

  it('null 이나 배열이면 Error 를 던진다', () => {
    expect(() => schoolFromJson(null)).toThrow(Error);
    expect(() => schoolFromJson([valid])).toThrow(Error);
  });

  it('필수 키가 하나 없으면 Error 를 던진다', () => {
    const withoutOffice: Record<string, unknown> = { ...valid };
    delete withoutOffice.officeName;
    expect(() => schoolFromJson(withoutOffice)).toThrow(Error);
  });

  it('학교급이 세 값이 아니면 Error 를 던진다', () => {
    expect(() => schoolFromJson({ ...valid, level: 'college' })).toThrow(Error);
  });

  it('학교 코드가 빈 문자열이면 Error 를 던진다', () => {
    expect(() => schoolFromJson({ ...valid, schoolCode: '' })).toThrow(Error);
  });

  it('필드가 문자열이 아닌 숫자면 Error 를 던진다', () => {
    expect(() => schoolFromJson({ ...valid, name: 123 })).toThrow(Error);
  });
});
