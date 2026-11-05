import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createFixtureGuideDataSource, guideLines } from '../../../src/build/guideData';
import { calA, calD, school } from './r3Helpers';

const builtOn = '2027-05-01';

describe('학교별 안내 페이지 문구', () => {
  it('TC-toy-venture-go-r3-029 학교별 안내 페이지 문구를 빌드 없이 만든다', async () => {
    const guideSchool = { school, calendar: calA };
    const guideD = { school, calendar: calD };

    const lines = guideLines(guideSchool, builtOn);

    expect(lines).toEqual({
      closures: ['2027-05-03 재량휴업일'],
      partials: ['2027-05-04 학년 체험학습 휴업(1·2학년)'],
      breaks: ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'],
      dataDate: '2027-04-28',
    });

    const linesD = guideLines(guideD, builtOn);

    expect(linesD.dataDate).toBeNull();
    expect(linesD.closures).toEqual(lines.closures);
    expect(linesD.partials).toEqual(lines.partials);
    expect(linesD.breaks).toEqual(lines.breaks);

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'r3-guide-'));
    try {
      const file = path.join(dir, 'guide-data.json');
      fs.writeFileSync(file, JSON.stringify({ builtOn, schools: [{ school, calendar: calA }] }));
      const data = await createFixtureGuideDataSource(file).load(builtOn);

      expect(data.schools[0]?.calendar.scheduleRows?.length).toBe(9);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
