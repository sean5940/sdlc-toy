import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadGuideData } from './guideData';

const fixture = resolve(__dirname, '../../e2e/acceptance/fixtures/guide-data.json');

function env(values: Record<string, string>): NodeJS.ProcessEnv {
  return values as NodeJS.ProcessEnv;
}

describe('loadGuideData fixture 갈래', () => {
  it('fixture 파일을 읽으면 학교 두 곳의 코드가 순서대로 나온다', async () => {
    const data = await loadGuideData(env({ HOLIDAY_PLANNER_FIXTURE: fixture }));

    expect(data.schools.map((s) => s.school.schoolCode)).toEqual(['7010001', '7010004']);
  });

  it('HOLIDAY_PLANNER_TODAY 를 주면 기준일이 그 값이 된다', async () => {
    const data = await loadGuideData(
      env({ HOLIDAY_PLANNER_FIXTURE: fixture, HOLIDAY_PLANNER_TODAY: '2027-06-15' }),
    );

    expect(data.builtOn).toBe('2027-06-15');
  });

  it('HOLIDAY_PLANNER_TODAY 가 없으면 기준일이 파일에 적힌 값이 된다', async () => {
    const data = await loadGuideData(env({ HOLIDAY_PLANNER_FIXTURE: fixture }));

    expect(data.builtOn).toBe('2027-05-01');
  });

  it('fixture 파일이 없으면 빌드를 멈추도록 던진다', async () => {
    await expect(
      loadGuideData(env({ HOLIDAY_PLANNER_FIXTURE: resolve(__dirname, 'no-such-guide-data.json') })),
    ).rejects.toThrow();
  });
});
