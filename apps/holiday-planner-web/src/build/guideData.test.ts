import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SchoolLevel } from '../core/school';
import {
  createApiGuideDataSource,
  createFixtureGuideDataSource,
  guideLines,
  loadApiGuideDataWithDiskCache,
  loadGuideData,
} from './guideData';
import type { GuideDataSource } from './guideData';

const fixture = resolve(__dirname, '../../e2e/acceptance/fixtures/guide-data.json');

function env(values: Record<string, string>): NodeJS.ProcessEnv {
  return values as NodeJS.ProcessEnv;
}

describe('loadApiGuideDataWithDiskCache', () => {
  function countingSource(): GuideDataSource & { calls: number } {
    const inner = createFixtureGuideDataSource(fixture);
    const source = {
      calls: 0,
      load: async (builtOn: string) => {
        source.calls += 1;
        return inner.load(builtOn as never);
      },
    };
    return source;
  }

  it('같은 주소·기준일이면 두 번째 프로세스는 서버에 묻지 않고 파일을 읽는다', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'guide-cache-')), 'nested', 'guide.json');
    const first = countingSource();
    const second = countingSource();

    const a = await loadApiGuideDataWithDiskCache(first, 'https://api.test.local', '2027-05-01', path);
    const b = await loadApiGuideDataWithDiskCache(second, 'https://api.test.local', '2027-05-01', path);

    expect([first.calls, second.calls]).toEqual([1, 0]);
    expect(b).toEqual(a);
  });

  it('기준일이나 주소가 다르면 다시 받는다', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'guide-cache-')), 'guide.json');
    await loadApiGuideDataWithDiskCache(countingSource(), 'https://api.test.local', '2027-05-01', path);
    const otherDay = countingSource();
    const otherOrigin = countingSource();

    await loadApiGuideDataWithDiskCache(otherDay, 'https://api.test.local', '2027-05-02', path);
    await loadApiGuideDataWithDiskCache(otherOrigin, 'https://other.test.local', '2027-05-02', path);

    expect([otherDay.calls, otherOrigin.calls]).toEqual([1, 1]);
  });
});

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

interface FakeServer {
  levels?: Record<string, SchoolLevel>;
  // 학교 조회가 처음 n번 실패한다. Infinity 면 끝내 실패한다.
  lookupFailures?: Record<string, number>;
  // 학사일정 요청이 끝내 실패하는 학교 코드
  calendarBroken?: string[];
  sitemapBroken?: boolean;
}

const builtOn = '2027-05-01';
const retryNow = [0, 0, 0];

function schoolName(code: string): string {
  return `비밀${code}초등학교`;
}

function fakeFetch(codes: string[], server: FakeServer = {}): { fetchImpl: typeof fetch; calls: string[] } {
  const calls: string[] = [];
  const lookupTries: Record<string, number> = {};
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  const fetchImpl = (async (input: string, init?: RequestInit) => {
    const path = new URL(input).pathname;
    calls.push(path);
    if (path === '/sitemap-schools.xml') {
      if (server.sitemapBroken) return json({}, 500);
      const locs = codes.map((code) => `<url><loc>https://site.test.local/schools/${code}</loc></url>`);
      return new Response(`<urlset>${locs.join('')}</urlset>`);
    }
    const body = JSON.parse(init?.body as string) as { schoolCode?: string; school?: { schoolCode: string } };
    if (path === '/api/schools/lookup') {
      const code = body.schoolCode!;
      lookupTries[code] = (lookupTries[code] ?? 0) + 1;
      if (lookupTries[code]! <= (server.lookupFailures?.[code] ?? 0)) throw new Error(`연결 실패 ${code}`);
      return json({
        school: {
          schoolCode: code,
          officeCode: 'B10',
          officeName: '서울특별시교육청',
          name: schoolName(code),
          level: server.levels?.[code] ?? 'elementary',
        },
      });
    }
    if (server.calendarBroken?.includes(body.school!.schoolCode)) return json({}, 500);
    return json({ scheduleEnd: '2027-05-10', schoolClosures: ['2027-05-03'], holidays: [] });
  }) as unknown as typeof fetch;
  return { fetchImpl, calls };
}

function codesOf(count: number): string[] {
  return Array.from({ length: count }, (_, i) => `70${String(i).padStart(5, '0')}`);
}

describe('createApiGuideDataSource', () => {
  it('공백만 있는 학교 코드는 조회하지 않고 뺀다', async () => {
    const { fetchImpl, calls } = fakeFetch(['7000001', '%20%20%20']);

    const data = await createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn);

    expect(data.schools.map((s) => s.school.schoolCode)).toEqual(['7000001']);
    expect(calls.filter((p) => p === '/api/schools/lookup')).toHaveLength(1);
  });

  it('중학교와 고등학교는 빼고 초등학교만 순서대로 남긴다', async () => {
    const { fetchImpl } = fakeFetch(['7000001', '7000002', '7000003'], {
      levels: { '7000002': 'middle', '7000003': 'high' },
    });

    const data = await createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn);

    expect(data.schools.map((s) => s.school.schoolCode)).toEqual(['7000001']);
  });

  it('조회가 한 번 실패해도 다시 시도해 성공하면 그 학교가 남는다', async () => {
    const { fetchImpl } = fakeFetch(['7000001'], { lookupFailures: { '7000001': 1 } });

    const data = await createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn);

    expect(data.schools.map((s) => s.school.schoolCode)).toEqual(['7000001']);
  });

  it('학사일정을 끝내 못 받은 학교 하나는 뺀 채 나머지 99곳으로 끝난다', async () => {
    const codes = codesOf(100);
    const { fetchImpl } = fakeFetch(codes, { calendarBroken: [codes[10]!] });

    const data = await createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn);

    expect(data.schools.map((s) => s.school.schoolCode)).toEqual(codes.filter((c) => c !== codes[10]));
  });

  it('100곳 중 2곳을 끝내 못 받으면 빌드를 멈추도록 던진다', async () => {
    const codes = codesOf(100);
    const { fetchImpl } = fakeFetch(codes, { calendarBroken: [codes[10]!, codes[11]!] });

    await expect(
      createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn),
    ).rejects.toThrow();
  });

  it('학교 조회가 끝내 실패한 학교도 빠진 수에 세어 1% 를 넘으면 던진다', async () => {
    const codes = codesOf(10);
    const { fetchImpl } = fakeFetch(codes, { lookupFailures: { [codes[0]!]: Infinity } });

    await expect(
      createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn),
    ).rejects.toThrow();
  });

  it('던진 오류 메시지에는 빠진 학교 수만 있고 학교 이름과 코드가 없다', async () => {
    const codes = codesOf(10);
    const { fetchImpl } = fakeFetch(codes, { calendarBroken: [codes[0]!, codes[1]!] });

    const error = await createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow })
      .load(builtOn)
      .catch((e: Error) => e);

    expect((error as Error).message).toContain('2곳');
    expect((error as Error).message).not.toContain('비밀');
    expect((error as Error).message).not.toContain('70000');
  });

  it('학교마다 학사일정이 실패하면 빠진 학교가 목록의 1% 를 넘는 순간 남은 학교에 요청을 보내지 않고 멈춘다', async () => {
    const codes = codesOf(1000);
    const { fetchImpl, calls } = fakeFetch(codes, { calendarBroken: codes });

    const error = await createApiGuideDataSource({
      origin: 'https://api.test.local',
      fetchImpl,
      concurrency: 1,
      retryDelaysMs: retryNow,
    })
      .load(builtOn)
      .catch((e: Error) => e);

    // 목록 1000곳의 1% 는 10곳이라 11곳째 실패에서 멈춘다.
    expect(calls.filter((p) => p === '/api/schools/lookup')).toHaveLength(11);
    expect((error as Error).message).toContain('11곳');
    expect((error as Error).message).toContain('학사일정 HTTP 500 11건');
    expect((error as Error).message).not.toContain('비밀');
    expect((error as Error).message).not.toContain('70000');
  });

  it('동시에 여러 곳을 받을 때도 1% 를 넘으면 진행 중이던 요청까지만 보내고 멈춘다', async () => {
    const codes = codesOf(1000);
    const { fetchImpl, calls } = fakeFetch(codes, { calendarBroken: codes });

    await expect(
      createApiGuideDataSource({
        origin: 'https://api.test.local',
        fetchImpl,
        concurrency: 5,
        retryDelaysMs: retryNow,
      }).load(builtOn),
    ).rejects.toThrow('1% 를 넘어');
    // 11곳째 실패가 나올 때 이미 출발한 요청 최대 4곳까지만 더 간다.
    expect(calls.filter((p) => p === '/api/schools/lookup').length).toBeLessThanOrEqual(11 + 4);
  });

  it('멈춘 오류 메시지에는 실패 종류만 있고 학교 이름과 코드가 없다', async () => {
    const codes = codesOf(200);
    const { fetchImpl } = fakeFetch(codes, {
      lookupFailures: Object.fromEntries(codes.slice(0, 3).map((c) => [c, Infinity])),
    });

    const error = await createApiGuideDataSource({
      origin: 'https://api.test.local',
      fetchImpl,
      concurrency: 1,
      retryDelaysMs: retryNow,
    })
      .load(builtOn)
      .catch((e: Error) => e);

    expect((error as Error).message).toContain('학교 조회 Error 3건');
    expect((error as Error).message).not.toContain('연결 실패');
    expect((error as Error).message).not.toContain('70000');
  });

  it('progressEvery 곳마다 받은 학교 수와 빠진 학교 수를 로그로 남긴다', async () => {
    const codes = codesOf(4);
    const { fetchImpl } = fakeFetch(codes);
    const lines: string[] = [];

    await createApiGuideDataSource({
      origin: 'https://api.test.local',
      fetchImpl,
      retryDelaysMs: retryNow,
      progressEvery: 2,
      log: (line) => lines.push(line),
    }).load(builtOn);

    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^안내 데이터 2\/4곳 받음\(\d+초, 빠진 학교 0곳\)$/);
    expect(lines[1]).toContain('4/4곳');
  });

  it('학교 목록 요청이 재시도 뒤에도 실패하면 던진다', async () => {
    const { fetchImpl } = fakeFetch(['7000001'], { sitemapBroken: true });

    await expect(
      createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn),
    ).rejects.toThrow();
  });

  it('학교 목록이 비어 대상 학교가 하나도 없으면 던진다', async () => {
    const { fetchImpl } = fakeFetch([]);

    await expect(
      createApiGuideDataSource({ origin: 'https://api.test.local', fetchImpl, retryDelaysMs: retryNow }).load(builtOn),
    ).rejects.toThrow('하나도 없습니다');
  });

  it('서버 주소가 빈 문자열이면 요청을 보내지 않고 던진다', async () => {
    const { fetchImpl, calls } = fakeFetch(['7000001']);

    await expect(createApiGuideDataSource({ origin: '', fetchImpl }).load(builtOn)).rejects.toThrow();
    expect(calls).toEqual([]);
  });
});

describe('안내 데이터의 scheduleRows 확인', () => {
  const school = { schoolCode: '7000001', officeCode: 'B10', officeName: '교육청', name: '예시초등학교', level: 'elementary' as const };
  const oldCalendar = { scheduleEnd: '2027-05-10', schoolClosures: ['2027-05-03'], holidays: [] };
  const apiOrigin = 'https://api.test.local';

  function sourceOf(calendar: object): GuideDataSource & { calls: number } {
    const source = {
      calls: 0,
      load: async () => {
        source.calls += 1;
        return { builtOn, schools: [{ school, calendar }] } as never;
      },
    };
    return source;
  }

  function tempCachePath(): string {
    return join(mkdtempSync(join(tmpdir(), 'guide-rows-')), 'guide.json');
  }

  it('api 출처에서 scheduleRows 가 있는 학교가 하나도 없으면 server has no scheduleRows 오류로 멈추고 cache 파일을 만들지 않는다', async () => {
    const path = tempCachePath();

    await expect(loadApiGuideDataWithDiskCache(sourceOf(oldCalendar), apiOrigin, builtOn, path)).rejects.toThrow(
      'guide build: server has no scheduleRows',
    );
    expect(existsSync(path)).toBe(false);
  });

  it('scheduleRows 가 빈 배열이어도 칸이 있으면 새 서버로 보고 통과한다', async () => {
    const data = await loadApiGuideDataWithDiskCache(
      sourceOf({ ...oldCalendar, scheduleRows: [] }),
      apiOrigin,
      builtOn,
      tempCachePath(),
    );

    expect(data.schools).toHaveLength(1);
  });

  it('디스크 cache 의 옛 자료에 scheduleRows 가 없으면 cache 를 쓰지 않고 서버에서 다시 받는다', async () => {
    const path = tempCachePath();
    writeFileSync(path, JSON.stringify({ origin: apiOrigin, builtOn, schools: [{ school, calendar: oldCalendar }] }));
    const fresh = sourceOf({ ...oldCalendar, scheduleRows: [] });

    const data = await loadApiGuideDataWithDiskCache(fresh, apiOrigin, builtOn, path);

    expect(fresh.calls).toBe(1);
    expect(data.schools[0]?.calendar.scheduleRows).toEqual([]);
  });

  it('디스크 cache 가 옛 자료이고 서버도 scheduleRows 를 주지 않으면 같은 오류로 멈춘다', async () => {
    const path = tempCachePath();
    writeFileSync(path, JSON.stringify({ origin: apiOrigin, builtOn, schools: [{ school, calendar: oldCalendar }] }));

    await expect(loadApiGuideDataWithDiskCache(sourceOf(oldCalendar), apiOrigin, builtOn, path)).rejects.toThrow(
      'guide build: server has no scheduleRows',
    );
  });

  it('fixture 출처는 scheduleRows 가 없어도 던지지 않는다', async () => {
    const path = tempCachePath();
    writeFileSync(path, JSON.stringify({ builtOn, schools: [{ school, calendar: oldCalendar }] }));

    const data = await createFixtureGuideDataSource(path).load(builtOn);

    expect(data.schools).toHaveLength(1);
  });
});

describe('guideLines', () => {
  it('옛 응답의 휴업일이 이어지면 날짜 범위 한 줄로 나온다', () => {
    const school = { schoolCode: '7000001', officeCode: 'B10', officeName: '교육청', name: '예시초등학교', level: 'elementary' as const };
    const calendar = {
      scheduleEnd: '2027-08-31',
      schoolClosures: ['2027-07-19', '2027-07-20', '2027-07-21', '2027-07-22', '2027-07-23'],
      holidays: [],
    };

    const lines = guideLines({ school, calendar }, builtOn);

    expect(lines).toEqual({
      closures: ['2027-07-19 ~ 2027-07-23'],
      partials: [],
      breaks: ['2027-07-17 ~ 2027-07-25, 연차 5일이면 함께 쉬어요'],
      dataDate: null,
    });
  });

  it('연차 없이 사흘을 쉬는 구간은 연차 없이 쉰다는 문구가 나온다', () => {
    const school = { schoolCode: '7000001', officeCode: 'B10', officeName: '교육청', name: '예시초등학교', level: 'elementary' as const };
    const calendar = { scheduleEnd: '2027-05-10', schoolClosures: [], holidays: ['2027-05-03'] };

    const lines = guideLines({ school, calendar }, builtOn);

    expect(lines).toEqual({
      closures: [],
      partials: [],
      breaks: ['2027-05-01 ~ 2027-05-03, 연차 없이 함께 쉬어요'],
      dataDate: null,
    });
  });
});
