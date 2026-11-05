import type { IsoDate } from '../core/calendarDate';
import { calendarFromJson } from '../core/plannerCalendar';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { DateKind } from '../core/scheduleClassifier';
import { schoolFromJson } from '../core/school';
import type { School } from '../core/school';

export abstract class PlannerApiError extends Error {}

// 화면 문구 '연결이 끊겼어요'
export class PlannerOffline extends PlannerApiError {}

// 화면 문구 '잠시 후 다시 시도해 주세요'. status 는 2xx 가 아닌 응답의 상태 코드다.
// 시간 초과와 2xx 응답의 본문을 읽지 못한 경우는 null 이다.
export class PlannerServerError extends PlannerApiError {
  readonly status: number | null;

  constructor(status: number | null = null) {
    super(status === null ? 'planner server error' : `planner server error ${status}`);
    this.status = status;
  }
}

export type ReportReason = 'wrong_schedule' | 'not_fit' | 'other';

export interface ReportPayload {
  reason: ReportReason;
  wrongDate: IsoDate | null;
  dateKind: DateKind | null;
}

// 과도기 꼴이다. 뜻하는 값은 ReportPayload | ReportReason 이다.
// 합집합으로 두면 QA 인수 시험 헬퍼(test/acceptance/acceptanceHelpers.tsx)의 가짜 API 가
// 인자를 ReportReason[] 에 넣는 줄에서 타입 오류가 나서 any 로 둔다.
// 신고 화면을 바꾸는 task 가 이 별칭을 지우고 매개변수를 ReportPayload 로 좁힌다.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ReportArg = any;

export interface PlannerApi {
  searchSchools(normalizedQuery: string): Promise<School[]>;
  lookupSchool(schoolCode: string): Promise<School | null>;
  fetchCalendar(school: School, from: IsoDate): Promise<PlannerCalendar>;
  preregister(email: string): Promise<void>;
  submitReport(report: ReportArg): Promise<void>;
}

const defaultTimeoutMs = 10000;

function defaultIsOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

// 연결 상태를 알 수 없으면(isOnline 이 던지면) 연결된 것으로 보고 요청 결과로 가른다.
function safeIsOnline(isOnline: () => boolean): boolean {
  try {
    return isOnline();
  } catch {
    return true;
  }
}

// 서버 응답 꼴은 {"schools": [...]} 이다. 맨 배열도 받는다.
function schoolsFromJson(json: unknown): School[] {
  const list =
    typeof json === 'object' && json !== null && !Array.isArray(json)
      ? (json as Record<string, unknown>).schools
      : json;
  if (!Array.isArray(list)) throw new Error('학교 목록 JSON 이 배열이 아닙니다');
  return list.map(schoolFromJson);
}

// 서버 응답 꼴은 {"school": {...}} 이다. 학교 객체만 온 것도 받는다.
function lookupFromJson(json: unknown): School {
  if (typeof json === 'object' && json !== null && 'school' in json) {
    return schoolFromJson((json as Record<string, unknown>).school);
  }
  return schoolFromJson(json);
}

export function createHttpPlannerApi(options?: {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  isOnline?: () => boolean;
}): PlannerApi {
  const baseUrl = options?.baseUrl ?? '';
  const fetchImpl: typeof fetch = options?.fetchImpl ?? ((input, init) => fetch(input, init));
  const timeoutMs = options?.timeoutMs ?? defaultTimeoutMs;
  const isOnline = options?.isOnline ?? defaultIsOnline;

  // read 가 던지면 본문을 읽지 못한 것으로 본다. 404 처럼 상태 코드로 값을 정하는 경로는 onStatus 가 맡는다.
  async function post<T>(
    path: string,
    body: unknown,
    read: (response: Response) => Promise<T>,
    onStatus?: (status: number) => { value: T } | undefined,
  ): Promise<T> {
    if (!safeIsOnline(isOnline)) throw new PlannerOffline();
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new PlannerServerError(null));
      }, timeoutMs);
    });
    const request = (async () => {
      let response: Response;
      try {
        response = await fetchImpl(`${baseUrl}${path}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
      } catch {
        throw controller.signal.aborted ? new PlannerServerError(null) : new PlannerOffline();
      }
      const handled = onStatus?.(response.status);
      if (handled) return handled.value;
      if (!response.ok) throw new PlannerServerError(response.status);
      try {
        return await read(response);
      } catch {
        throw new PlannerServerError(null);
      }
    })();
    try {
      return await Promise.race([request, timeout]);
    } catch (e) {
      if (e instanceof PlannerApiError) throw e;
      throw new PlannerServerError(null);
    } finally {
      clearTimeout(timer);
    }
  }

  const ignoreBody = async () => {};

  return {
    searchSchools: (normalizedQuery) =>
      post('/api/schools/search', { query: normalizedQuery }, async (r) => schoolsFromJson(await r.json())),
    lookupSchool: (schoolCode) =>
      post<School | null>(
        '/api/schools/lookup',
        { schoolCode },
        async (r) => lookupFromJson(await r.json()),
        (status) => (status === 404 ? { value: null } : undefined),
      ),
    fetchCalendar: (school, from) =>
      post('/api/calendar', { school, from }, async (r) => calendarFromJson(await r.json())),
    preregister: (email) => post('/api/preregistrations', { email, consent: true }, ignoreBody),
    // 보내는 본문은 지금처럼 사유 하나다. 날짜와 종류는 신고 화면을 바꾸는 task 가 싣는다.
    submitReport: (report: ReportPayload | ReportReason) =>
      post('/api/reports', { reason: typeof report === 'string' ? report : report.reason }, ignoreBody),
  };
}
