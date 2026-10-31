import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { closureEntries, breakHints } from '../../src/core/breakPlanner';
import { createFixtureGuideDataSource, guideLines } from '../../src/build/guideData';
import { attempt, cal006, emptyCalendar, emptySchool, school } from './acceptanceHelpers';

const builtOn = '2027-05-01';
const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('학교별 안내 페이지 문구', () => {
  it('TC-toy-venture-go-r2-041 학교별 안내 페이지 문구를 빌드 없이 만든다', async () => {
    const guideSchool = { school, calendar: cal006 };
    const emptyGuide = { school: emptySchool, calendar: emptyCalendar };
    const dir = mkdtempSync(join(tmpdir(), 'guide-fixture-'));
    tempDirs.push(dir);
    const file = join(dir, 'guide-data.json');
    writeFileSync(
      file,
      JSON.stringify({ builtOn, schools: [guideSchool, emptyGuide] }),
      'utf-8',
    );

    const loaded = await Promise.resolve(createFixtureGuideDataSource(file).load(builtOn)).catch(
      (e: unknown) => ({ threw: String(e), schools: [] as Array<{ school: { schoolCode: string } }> }),
    );

    expect(attempt(() => guideLines(guideSchool, builtOn))).toEqual({
      closures: ['2027-05-03 월요일 재량휴업일', '2027-05-04 화요일 재량휴업일'],
      breaks: ['2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요'],
    });
    expect(attempt(() => guideLines(emptyGuide, builtOn))).toEqual({ closures: [], breaks: [] });
    expect(attempt(() => breakHints({ today: builtOn, ...cal006 }))).toEqual([
      { start: '2027-05-01', end: '2027-05-05', days: 5, leaveNeeded: 2 },
    ]);
    expect(attempt(() => closureEntries({ today: builtOn, ...cal006 }))).toEqual([
      { kind: 'closure', date: '2027-05-03' },
      { kind: 'closure', date: '2027-05-04' },
    ]);
    expect(loaded.schools.map((entry) => entry.school.schoolCode)).toEqual(['7010001', '7010004']);
  });
});
