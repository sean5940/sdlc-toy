import { afterEach, describe, expect, it, vi } from 'vitest';
import type { School } from '../core/school';
import { PlannerOffline, PlannerServerError, createHttpPlannerApi } from './plannerApi';

const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '한빛초등학교',
  level: 'elementary',
};

const calendar = {
  scheduleEnd: '2027-07-20',
  schoolClosures: ['2027-05-03'],
  holidays: ['2027-05-05'],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function recordingFetch(response: () => Response) {
  return vi.fn<typeof fetch>(async () => response());
}

function sentRequest(fetchImpl: ReturnType<typeof recordingFetch>) {
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  const [input, init] = fetchImpl.mock.calls[0];
  return { url: String(input), method: init?.method, body: JSON.parse(String(init?.body)) as unknown };
}

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => 'resolved',
    (e: unknown) => e,
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('createHttpPlannerApi 경로와 본문', () => {
  it('searchSchools 는 POST /api/schools/search 에 query 만 싣고 schools 배열을 학교로 읽는다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse({ schools: [school] }));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => true });

    await expect(api.searchSchools('한빛초')).resolves.toEqual([school]);
    expect(sentRequest(fetchImpl)).toEqual({ url: '/api/schools/search', method: 'POST', body: { query: '한빛초' } });
  });

  it('searchSchools 는 맨 배열 응답도 학교 목록으로 읽는다', async () => {
    const api = createHttpPlannerApi({ fetchImpl: recordingFetch(() => jsonResponse([school])), isOnline: () => true });
    await expect(api.searchSchools('한빛초')).resolves.toEqual([school]);
  });

  it('lookupSchool 은 POST /api/schools/lookup 에 schoolCode 만 싣고 school 을 읽는다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse({ school }));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => true });

    await expect(api.lookupSchool('7010001')).resolves.toEqual(school);
    expect(sentRequest(fetchImpl)).toEqual({
      url: '/api/schools/lookup',
      method: 'POST',
      body: { schoolCode: '7010001' },
    });
  });

  it('lookupSchool 은 404 면 null 을 돌려준다', async () => {
    const api = createHttpPlannerApi({
      fetchImpl: recordingFetch(() => jsonResponse({ error: 'not_found' }, 404)),
      isOnline: () => true,
    });
    await expect(api.lookupSchool('0000000')).resolves.toBeNull();
  });

  it('fetchCalendar 는 POST /api/calendar 에 school 과 from 을 싣고 학사일정을 읽는다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse(calendar));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => true });

    await expect(api.fetchCalendar(school, '2027-05-01')).resolves.toEqual(calendar);
    expect(sentRequest(fetchImpl)).toEqual({
      url: '/api/calendar',
      method: 'POST',
      body: { school, from: '2027-05-01' },
    });
  });

  it('preregister 는 POST /api/preregistrations 에 email 과 consent true 만 싣는다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse({}, 201));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => true });

    await expect(api.preregister('parent@example.com')).resolves.toBeUndefined();
    expect(sentRequest(fetchImpl)).toEqual({
      url: '/api/preregistrations',
      method: 'POST',
      body: { email: 'parent@example.com', consent: true },
    });
  });

  it('submitReport 는 날짜와 날짜 종류를 wrong_date 와 date_kind 로 바꿔 POST /api/reports 에 싣는다', async () => {
    const fetchImpl = recordingFetch(() => new Response(null, { status: 204 }));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => true });

    await expect(
      api.submitReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' }),
    ).resolves.toBeUndefined();
    expect(sentRequest(fetchImpl)).toEqual({
      url: '/api/reports',
      method: 'POST',
      body: { reason: 'wrong_schedule', wrong_date: '2027-05-04', date_kind: 'partial_grade' },
    });
  });

  it('날짜 없이 보낸 신고는 wrong_date 와 date_kind 를 null 로 싣는다', async () => {
    const fetchImpl = recordingFetch(() => new Response(null, { status: 204 }));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => true });

    await api.submitReport({ reason: 'not_fit', wrongDate: null, dateKind: null });
    expect(sentRequest(fetchImpl).body).toStrictEqual({ reason: 'not_fit', wrong_date: null, date_kind: null });
  });

  it('baseUrl 을 경로 앞에 붙이고 학교 코드는 URL 쿼리에 싣지 않는다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse({ school }));
    const api = createHttpPlannerApi({ baseUrl: 'https://api.example.com', fetchImpl, isOnline: () => true });

    await api.lookupSchool('7010001');
    const { url } = sentRequest(fetchImpl);
    expect(url).toBe('https://api.example.com/api/schools/lookup');
    expect(url).not.toContain('7010001');
  });
});

describe('createHttpPlannerApi 실패 분류', () => {
  it('isOnline 이 거짓이면 요청 없이 PlannerOffline 으로 거절한다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse({ schools: [] }));
    const api = createHttpPlannerApi({ fetchImpl, isOnline: () => false });

    expect(await rejectionOf(api.searchSchools('한빛초'))).toBeInstanceOf(PlannerOffline);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('fetchImpl 이 TypeError 를 던지면 PlannerOffline 으로 거절한다', async () => {
    const api = createHttpPlannerApi({
      fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')),
      isOnline: () => true,
    });
    expect(await rejectionOf(api.preregister('parent@example.com'))).toBeInstanceOf(PlannerOffline);
  });

  it('500 응답이면 status 500 인 PlannerServerError 로 거절한다', async () => {
    const api = createHttpPlannerApi({
      fetchImpl: recordingFetch(() => jsonResponse({ error: 'internal' }, 500)),
      isOnline: () => true,
    });
    const rejected = await rejectionOf(api.fetchCalendar(school, '2027-05-01'));
    expect(rejected).toBeInstanceOf(PlannerServerError);
    expect((rejected as PlannerServerError).status).toBe(500);
  });

  it('lookupSchool 도 404 가 아닌 오류 상태는 PlannerServerError 로 거절한다', async () => {
    const api = createHttpPlannerApi({
      fetchImpl: recordingFetch(() => jsonResponse({ error: 'upstream' }, 502)),
      isOnline: () => true,
    });
    const rejected = await rejectionOf(api.lookupSchool('7010001'));
    expect((rejected as PlannerServerError).status).toBe(502);
  });

  it('2xx 인데 JSON 이 깨졌으면 status null 인 PlannerServerError 로 거절한다', async () => {
    const api = createHttpPlannerApi({
      fetchImpl: recordingFetch(() => new Response('{"schools": [', { status: 200 })),
      isOnline: () => true,
    });
    const rejected = await rejectionOf(api.searchSchools('한빛초'));
    expect(rejected).toBeInstanceOf(PlannerServerError);
    expect((rejected as PlannerServerError).status).toBeNull();
  });

  it('2xx 인데 학사일정 꼴이 아니면 status null 인 PlannerServerError 로 거절한다', async () => {
    const api = createHttpPlannerApi({
      fetchImpl: recordingFetch(() => jsonResponse({ holidays: 'x' })),
      isOnline: () => true,
    });
    const rejected = await rejectionOf(api.fetchCalendar(school, '2027-05-01'));
    expect((rejected as PlannerServerError).status).toBeNull();
  });

  it('timeoutMs 안에 응답이 없으면 status null 인 PlannerServerError 로 거절하고 요청을 중단한다', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const api = createHttpPlannerApi({
      fetchImpl: (_input, init) => {
        signal = init?.signal ?? undefined;
        return new Promise<Response>(() => {});
      },
      isOnline: () => true,
      timeoutMs: 50,
    });
    const pending = rejectionOf(api.searchSchools('한빛초'));
    await vi.advanceTimersByTimeAsync(49);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);

    const rejected = await pending;
    expect(rejected).toBeInstanceOf(PlannerServerError);
    expect((rejected as PlannerServerError).status).toBeNull();
    expect(signal?.aborted).toBe(true);
  });

  it('헤더는 왔는데 본문 읽기가 timeoutMs 를 넘으면 status null 인 PlannerServerError 로 거절한다', async () => {
    vi.useFakeTimers();
    const stalledBody = new ReadableStream<Uint8Array>({ start: () => {} });
    const api = createHttpPlannerApi({
      fetchImpl: async () => new Response(stalledBody, { status: 200 }),
      isOnline: () => true,
      timeoutMs: 50,
    });
    const pending = rejectionOf(api.fetchCalendar(school, '2027-05-01'));
    await vi.advanceTimersByTimeAsync(50);

    const rejected = await pending;
    expect(rejected).toBeInstanceOf(PlannerServerError);
    expect((rejected as PlannerServerError).status).toBeNull();
  });

  it('isOnline 을 넘기지 않으면 navigator.onLine 이 거짓일 때 요청 없이 PlannerOffline 이다', async () => {
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const fetchImpl = recordingFetch(() => jsonResponse({ schools: [] }));
    try {
      const rejected = await rejectionOf(createHttpPlannerApi({ fetchImpl }).searchSchools('한빛초'));
      expect(rejected).toBeInstanceOf(PlannerOffline);
      expect(fetchImpl).not.toHaveBeenCalled();
    } finally {
      onLine.mockRestore();
    }
  });

  it('isOnline 이 던지면 연결된 것으로 보고 요청을 보낸다', async () => {
    const fetchImpl = recordingFetch(() => jsonResponse({ schools: [school] }));
    const api = createHttpPlannerApi({
      fetchImpl,
      isOnline: () => {
        throw new Error('navigator 없음');
      },
    });
    await expect(api.searchSchools('한빛초')).resolves.toEqual([school]);
  });

  it('시간 초과로 fetchImpl 이 AbortError 를 던져도 PlannerOffline 이 아니라 PlannerServerError 다', async () => {
    vi.useFakeTimers();
    const api = createHttpPlannerApi({
      fetchImpl: (_input, init) =>
        new Promise<Response>((_, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
        }),
      isOnline: () => true,
    });
    const pending = rejectionOf(api.submitReport({ reason: 'other', wrongDate: null, dateKind: null }));
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toBeInstanceOf(PlannerServerError);
  });
});
