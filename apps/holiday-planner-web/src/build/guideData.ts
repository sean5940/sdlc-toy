import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { breakHints } from '../core/breakPlanner';
import { isIsoDate, todayInSeoul } from '../core/calendarDate';
import type { IsoDate } from '../core/calendarDate';
import { calendarFromJson } from '../core/plannerCalendar';
import type { PlannerCalendar } from '../core/plannerCalendar';
import { classifySchedule, closureLines, partialLines, planInputOf } from '../core/scheduleClassifier';
import { schoolFromJson } from '../core/school';
import type { School, SchoolLevel } from '../core/school';
import { buildApiOrigin } from './apiOrigin';

export const guideSchoolLevels: readonly SchoolLevel[] = ['elementary'];

export interface GuideSchool {
  school: School;
  calendar: PlannerCalendar;
}

export interface GuideData {
  builtOn: IsoDate;
  schools: GuideSchool[];
}

export interface GuideDataSource {
  load(builtOn: IsoDate): Promise<GuideData>;
}

const maxMissingRatio = 0.01;

const notFound = Symbol('notFound');

function sleep(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

class HttpStatusError extends Error {
  constructor(readonly status: number) {
    super(`응답이 실패했습니다(HTTP ${status})`);
  }
}

// 빌드 로그에 남길 실패 종류다. 오류 메시지에는 요청 주소가 섞일 수 있어 상태 코드나 오류 이름만 쓴다.
function failureKind(error: unknown): string {
  if (error instanceof HttpStatusError) return `HTTP ${error.status}`;
  return error instanceof Error ? error.name : 'unknown';
}

// 실패(던짐·non-2xx·본문 읽기 실패·시간 초과)는 retryDelaysMs 만큼 기다리며 다시 보낸다.
// allowNotFound 이면 404 는 재시도하지 않고 notFound 로 돌려준다. 끝까지 실패하면 던진다.
async function requestWithRetry<T>(
  send: (signal: AbortSignal) => Promise<Response>,
  read: (response: Response) => Promise<T>,
  options: { timeoutMs: number; retryDelaysMs: readonly number[]; allowNotFound: boolean },
): Promise<T | typeof notFound> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await send(AbortSignal.timeout(options.timeoutMs));
      if (options.allowNotFound && response.status === 404) return notFound;
      if (!response.ok) throw new HttpStatusError(response.status);
      return await read(response);
    } catch (error) {
      const delay = options.retryDelaysMs[attempt];
      if (delay === undefined) throw error;
      await sleep(delay);
    }
  }
}

// 동시에 concurrency 개씩 돌리고 결과는 입력 순서를 유지한다.
async function mapPool<T, R>(items: readonly T[], concurrency: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await work(items[index]!);
    }
  });
  await Promise.all(runners);
  return results;
}

// 빌드 때 서버에서 초등학교 목록과 학사일정을 받는다. 학교 하나가 끝내 실패하면 그 학교만 뺀다.
// 빠진 학교가 (초등학교로 확인된 학교 + 조회에 실패한 학교)의 1% 를 넘으면 던져 빌드를 멈춘다.
// 그 분모는 목록의 학교 수를 넘지 않는다. 그래서 빠진 학교가 목록의 1% 를 넘는 순간 결과가 정해지고
// 남은 학교에는 요청을 보내지 않고 바로 멈춘다. 서버가 학교마다 실패하면 재시도 대기가 쌓여
// S6 빌드가 30분 제한을 넘겼다(2026-11-05). 지금은 몇 분 안에 실패 종류를 적고 멈춘다.
export function createApiGuideDataSource(options: {
  origin: string;
  fetchImpl?: typeof fetch;
  concurrency?: number;
  timeoutMs?: number;
  listTimeoutMs?: number;
  retryDelaysMs?: readonly number[];
  progressEvery?: number;
  log?: (line: string) => void;
}): GuideDataSource {
  // 운영 서버는 학교 목록(약 1만 2천 곳) 사이트맵을 만드는 데 15~18초가 걸린다. 목록만 따로 60초를 준다.
  // 학교마다 조회와 학사일정 요청이 하나씩이라 동시 8개로는 S6 빌드 시간 제한(30분)을 넘어 24개로 돌린다.
  const {
    origin,
    fetchImpl = fetch,
    concurrency = 24,
    timeoutMs = 10000,
    listTimeoutMs = 60000,
    retryDelaysMs = [1000, 2000, 4000],
    progressEvery = 1000,
    log = (line: string) => console.log(line),
  } = options;

  return {
    load: async (builtOn) => {
      if (origin === '') throw new Error('안내 데이터를 받을 서버 주소가 없습니다');
      const retry = { timeoutMs, retryDelaysMs };
      const postJson = (path: string, body: unknown) => (signal: AbortSignal) =>
        fetchImpl(`${origin}${path}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
          signal,
        });

      const sitemap = await requestWithRetry(
        (signal) => fetchImpl(`${origin}/sitemap-schools.xml`, { signal }),
        (response) => response.text(),
        { ...retry, timeoutMs: listTimeoutMs, allowNotFound: false },
      );
      if (sitemap === notFound) throw new Error('학교 목록을 받지 못했습니다');
      // 운영 목록에 공백만 있는 학교 코드가 한 줄 섞여 있어 `/schools/       ` 페이지가 생겼다. 빈 코드는 뺀다.
      const codes = [
        ...new Set(
          [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)]
            .map((m) => decodeURIComponent(m[1]!.slice(m[1]!.lastIndexOf('/') + 1)).trim())
            .filter((code) => code !== ''),
        ),
      ];

      let confirmed = 0;
      let lookupFailures = 0;
      let calendarFailures = 0;
      let done = 0;
      // 실패 종류별 건수다. 멈출 때 오류 메시지에 그대로 적는다.
      const failureKinds = new Map<string, number>();
      const startedAt = Date.now();
      const missingLimit = maxMissingRatio * codes.length;
      const overLimit = () => lookupFailures + calendarFailures > missingLimit;
      const failed = (stage: string, error: unknown) => {
        const key = `${stage} ${failureKind(error)}`;
        failureKinds.set(key, (failureKinds.get(key) ?? 0) + 1);
      };
      const work = async (schoolCode: string): Promise<GuideSchool | null> => {
        let school: School;
        try {
          const found = await requestWithRetry(
            postJson('/api/schools/lookup', { schoolCode }),
            async (response) => schoolFromJson(((await response.json()) as { school?: unknown }).school),
            { ...retry, allowNotFound: true },
          );
          if (found === notFound) {
            lookupFailures += 1;
            failed('학교 조회', new HttpStatusError(404));
            return null;
          }
          school = found;
        } catch (error) {
          lookupFailures += 1;
          failed('학교 조회', error);
          return null;
        }
        if (!guideSchoolLevels.includes(school.level)) return null;
        confirmed += 1;
        try {
          const calendar = await requestWithRetry(
            postJson('/api/calendar', { school, from: builtOn }),
            async (response) => calendarFromJson(await response.json()),
            { ...retry, allowNotFound: false },
          );
          if (calendar === notFound) throw new Error('학사일정을 받지 못했습니다');
          return { school, calendar };
        } catch (error) {
          calendarFailures += 1;
          failed('학사일정', error);
          return null;
        }
      };
      const entries = await mapPool(codes, concurrency, async (schoolCode): Promise<GuideSchool | null> => {
        // 결과가 이미 정해졌으면 남은 학교는 요청 없이 건너뛴다.
        if (overLimit()) return null;
        const entry = await work(schoolCode);
        done += 1;
        if (done % progressEvery === 0) {
          const seconds = Math.round((Date.now() - startedAt) / 1000);
          log(`안내 데이터 ${done}/${codes.length}곳 받음(${seconds}초, 빠진 학교 ${lookupFailures + calendarFailures}곳)`);
        }
        return entry;
      });

      const schools = entries.filter((entry): entry is GuideSchool => entry !== null);
      const missing = lookupFailures + calendarFailures;
      if (overLimit()) {
        const kinds = [...failureKinds].map(([kind, count]) => `${kind} ${count}건`).join(', ');
        throw new Error(
          `안내 페이지 대상에서 빠진 학교 ${missing}곳이 목록 ${codes.length}곳의 1% 를 넘어 ${done}곳에서 멈췄습니다(${kinds})`,
        );
      }
      const denominator = confirmed + lookupFailures;
      // 분모가 0 이면 나눗셈이 NaN 이 돼 통과해 버린다. 대상 학교가 하나도 없는 목록은 못 받은 것으로 본다.
      if (denominator === 0) throw new Error('안내 페이지 대상 학교가 하나도 없습니다');
      if (missing / denominator > maxMissingRatio) {
        throw new Error(`안내 페이지 대상에서 빠진 학교 ${missing}곳이 기준을 넘었습니다`);
      }
      if (missing > 0) console.warn(`안내 페이지 대상에서 빠진 학교 ${missing}곳`);
      return { builtOn, schools };
    },
  };
}

// 파일이 없거나 꼴이 틀리면 던진다. 빌드가 멈추는 것이 맞다.
export function createFixtureGuideDataSource(path: string): GuideDataSource {
  return {
    load: async (builtOn) => {
      const json: unknown = JSON.parse(await readFile(path, 'utf8'));
      if (typeof json !== 'object' || json === null) {
        throw new Error('안내 fixture 가 객체가 아닙니다');
      }
      const { schools } = json as { schools?: unknown };
      if (!Array.isArray(schools)) {
        throw new Error('안내 fixture 의 schools 가 배열이 아닙니다');
      }
      return {
        builtOn,
        schools: schools.map((entry: { school?: unknown; calendar?: unknown }) => ({
          school: schoolFromJson(entry.school),
          calendar: calendarFromJson(entry.calendar),
        })),
      };
    },
  };
}

const guideDataCache = new Map<string, Promise<GuideData>>();

const defaultDiskCachePath = '.next/cache/holiday-guide-data.json';

// 새 서버는 NEIS 행이 없는 학교에도 scheduleRows: [] 를 준다. 어느 학교에도 이 칸이 없으면 옛 서버다.
function hasScheduleRows(data: GuideData): boolean {
  return data.schools.some((entry) => entry.calendar.scheduleRows !== undefined);
}

function assertServerHasScheduleRows(data: GuideData): void {
  if (!hasScheduleRows(data)) {
    throw new Error('guide build: server has no scheduleRows');
  }
}

// API 에서 받은 안내 데이터를 파일에 한 번 적고 같은 기준일·주소면 그 파일을 읽는다.
// next build 는 페이지 수집과 내보내기를 여러 worker 프로세스로 돌려 메모리 cache 를 나누지 못한다.
// worker 마다 학교 1만 2천 곳을 다시 받으면 페이지 하나가 60초 제한을 넘는다(2026-10-31 S6 운영 빌드).
export async function loadApiGuideDataWithDiskCache(
  source: GuideDataSource,
  origin: string,
  builtOn: IsoDate,
  cachePath: string,
): Promise<GuideData> {
  try {
    const saved = JSON.parse(await readFile(cachePath, 'utf8')) as { origin?: unknown; builtOn?: unknown };
    if (saved.origin === origin && saved.builtOn === builtOn) {
      const cached = await createFixtureGuideDataSource(cachePath).load(builtOn);
      // 이 검사가 생기기 전 빌드가 남긴 옛 응답 cache 는 쓰지 않고 서버에서 다시 받는다.
      if (hasScheduleRows(cached)) return cached;
    }
  } catch {
    // 파일이 없거나 깨졌으면 새로 받는다.
  }
  const data = await source.load(builtOn);
  assertServerHasScheduleRows(data);
  await mkdir(dirname(cachePath), { recursive: true });
  // 다른 worker 가 반쯤 쓴 파일을 읽지 않게 임시 파일에 쓴 뒤 이름을 바꾼다.
  const tmp = `${cachePath}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify({ origin, builtOn: data.builtOn, schools: data.schools }));
  await rename(tmp, cachePath);
  return data;
}

// 같은 환경 값으로는 한 번만 읽는다. fixture 를 쓰지 않으면 API 갈래이고 기준일은 서울 오늘이다.
export function loadGuideData(env: NodeJS.ProcessEnv = process.env): Promise<GuideData> {
  const fixture = env.HOLIDAY_PLANNER_FIXTURE;
  const today = env.HOLIDAY_PLANNER_TODAY;
  const key = JSON.stringify([fixture ?? null, today ?? null, buildApiOrigin(env)]);
  const cached = guideDataCache.get(key);
  if (cached) return cached;

  const loading = (async () => {
    if (!fixture) {
      const origin = buildApiOrigin(env);
      return loadApiGuideDataWithDiskCache(
        createApiGuideDataSource({ origin }),
        origin,
        todayInSeoul(),
        resolve(process.cwd(), defaultDiskCachePath),
      );
    }
    const path = resolve(process.cwd(), fixture);
    const builtOn = today ?? (JSON.parse(await readFile(path, 'utf8')) as { builtOn: string }).builtOn;
    if (!isIsoDate(builtOn)) {
      throw new Error('안내 데이터 기준일이 올바른 날짜가 아닙니다');
    }
    return createFixtureGuideDataSource(path).load(builtOn);
  })();
  guideDataCache.set(key, loading);
  return loading;
}

export interface GuideLines {
  closures: string[];
  partials: string[];
  breaks: string[];
  dataDate: IsoDate | null;
}

export function guideLines(data: GuideSchool, builtOn: IsoDate): GuideLines {
  const view = classifySchedule({ today: builtOn, calendar: data.calendar, level: data.school.level });
  const breaks = breakHints({ ...planInputOf(view, data.calendar, builtOn), minDays: 3 }).map((hint) =>
    hint.leaveNeeded === 0
      ? `${hint.start} ~ ${hint.end}, 연차 없이 함께 쉬어요`
      : `${hint.start} ~ ${hint.end}, 연차 ${hint.leaveNeeded}일이면 함께 쉬어요`,
  );
  return { closures: closureLines(view), partials: partialLines(view), breaks, dataDate: view.dataLoadDate };
}
