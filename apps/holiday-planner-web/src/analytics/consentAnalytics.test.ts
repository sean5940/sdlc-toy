import { describe, expect, it, vi } from 'vitest';
import { createMemoryPlannerStore, type ConsentChoice } from '../storage/plannerStore';
import {
  ConsentGatedAnalytics,
  RecordingTransport,
  currentPageLocation,
  type AnalyticsTransport,
} from './consentAnalytics';

function setup(saved?: ConsentChoice) {
  const store = createMemoryPlannerStore();
  if (saved) store.saveConsent(saved);
  const transport = new RecordingTransport();
  const createTransport = vi.fn<() => AnalyticsTransport | null>(() => transport);
  const analytics = new ConsentGatedAnalytics({ store, createTransport, pageLocation: () => 'https://test.local/x' });
  return { store, transport, createTransport, analytics };
}

describe('ConsentGatedAnalytics', () => {
  it('선택 전에 이벤트를 남기면 아무것도 보내지 않고 전송기도 만들지 않는다', () => {
    const { transport, createTransport, analytics } = setup();
    analytics.logEvent('school_select_view');
    analytics.logEvent('pricing_view', { a: 1 });
    expect(transport.sent).toEqual([]);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it('동의하면 쌓아 둔 이벤트를 순서대로 한 번씩 보내고 전송기는 한 번만 만든다', () => {
    const { transport, createTransport, analytics } = setup();
    analytics.logEvent('school_select_view');
    analytics.logEvent('pricing_view', { a: 1 });
    analytics.setConsent('granted');
    analytics.setConsent('granted');
    expect(transport.sent).toEqual([
      { name: 'school_select_view', params: {}, pageLocation: 'https://test.local/x' },
      { name: 'pricing_view', params: { a: 1 }, pageLocation: 'https://test.local/x' },
    ]);
    expect(createTransport).toHaveBeenCalledTimes(1);
  });

  it('새 매개변수를 실은 plan_calculated 와 schedule_report_submit 도 동의 전에는 쌓였다가 동의 뒤에 그대로 나간다', () => {
    const { transport, createTransport, analytics } = setup();
    const planParams = {
      region_code: 'B10',
      school_level: 'elementary',
      leave_days: 2,
      max_streak_days: 3,
      closure_days: 1,
      partial_grade_days: 1,
      data_load_date: '2027-04-28',
    };
    const submitParams = { wrong_date: '2027-05-04', date_kind: 'partial_grade', region_code: 'B10', data_load_date: '2027-04-28' };
    analytics.logEvent('plan_calculated', planParams);
    analytics.logEvent('schedule_report_submit', submitParams);
    expect(createTransport).not.toHaveBeenCalled();
    analytics.setConsent('granted');
    expect(transport.sent).toEqual([
      { name: 'plan_calculated', params: planParams, pageLocation: 'https://test.local/x' },
      { name: 'schedule_report_submit', params: submitParams, pageLocation: 'https://test.local/x' },
    ]);
  });

  it('새 이벤트도 거절하면 버린다', () => {
    const { transport, createTransport, analytics } = setup();
    analytics.logEvent('plan_calculated', { closure_days: 1 });
    analytics.setConsent('denied');
    analytics.logEvent('schedule_report_submit', { wrong_date: '2027-05-04' });
    expect(transport.sent).toEqual([]);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it('거절하면 쌓아 둔 이벤트를 버리고 그 뒤 이벤트도 보내지 않는다', () => {
    const { transport, createTransport, analytics, store } = setup();
    analytics.logEvent('school_select_view');
    analytics.setConsent('denied');
    analytics.logEvent('pricing_view');
    expect(transport.sent).toEqual([]);
    expect(createTransport).not.toHaveBeenCalled();
    expect(store.loadConsent()).toBe('denied');
  });

  it('동의를 저장해 둔 방문자는 새로 만든 객체에서 바로 보낸다', () => {
    const { transport, analytics } = setup('granted');
    analytics.logEvent('pricing_view');
    expect(analytics.consent).toBe('granted');
    expect(transport.sent.map((event) => event.name)).toEqual(['pricing_view']);
  });

  it('거절을 저장해 둔 방문자는 새로 만든 객체에서 바로 버린다', () => {
    const { transport, createTransport, analytics } = setup('denied');
    analytics.logEvent('pricing_view');
    expect(analytics.consent).toBe('denied');
    expect(transport.sent).toEqual([]);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it('동의했다가 거절로 바꾸면 그 뒤 이벤트는 보내지 않는다', () => {
    const { transport, analytics } = setup();
    analytics.setConsent('granted');
    analytics.logEvent('pricing_view');
    analytics.setConsent('denied');
    analytics.logEvent('purchase_intent_click');
    expect(transport.sent.map((event) => event.name)).toEqual(['pricing_view']);
  });

  it('거절했다가 동의로 바꾸면 이후 이벤트부터 보낸다', () => {
    const { transport, analytics } = setup('denied');
    analytics.logEvent('school_select_view');
    analytics.setConsent('granted');
    analytics.logEvent('pricing_view');
    expect(transport.sent.map((event) => event.name)).toEqual(['pricing_view']);
  });

  it('전송기를 만들지 못하면(null) 동의해도 아무것도 보내지 않고 예외도 없다', () => {
    const store = createMemoryPlannerStore();
    const createTransport = vi.fn<() => AnalyticsTransport | null>(() => null);
    const analytics = new ConsentGatedAnalytics({ store, createTransport, pageLocation: () => '' });
    analytics.logEvent('pricing_view');
    expect(() => analytics.setConsent('granted')).not.toThrow();
    expect(() => analytics.logEvent('pricing_view')).not.toThrow();
    expect(createTransport).toHaveBeenCalledTimes(1);
  });

  it('전송기가 예외를 던져도 logEvent 는 예외를 밖으로 내지 않는다', () => {
    const store = createMemoryPlannerStore();
    const transport: AnalyticsTransport = {
      send() {
        throw new Error('boom');
      },
    };
    const analytics = new ConsentGatedAnalytics({ store, createTransport: () => transport, pageLocation: () => '' });
    analytics.setConsent('granted');
    expect(() => analytics.logEvent('pricing_view')).not.toThrow();
  });

  it('선택이 바뀌면 구독자에게 알리고 구독을 끊으면 알리지 않는다', () => {
    const { analytics } = setup();
    const listener = vi.fn();
    const unsubscribe = analytics.subscribe(listener);
    analytics.setConsent('granted');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    analytics.setConsent('denied');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('currentPageLocation', () => {
  function location(search: string): Location {
    return { origin: 'https://example.test', pathname: '/result', search } as Location;
  }

  it('sdlc_smoke 쿼리만 있으면 sdlc_smoke=1 을 붙인다', () => {
    expect(currentPageLocation(location('?sdlc_smoke=1'))).toBe('https://example.test/result?sdlc_smoke=1');
  });

  it('다른 쿼리와 함께 있어도 sdlc_smoke=1 만 붙인다', () => {
    expect(currentPageLocation(location('?a=1&sdlc_smoke=1'))).toBe('https://example.test/result?sdlc_smoke=1');
  });

  it('sdlc_smoke 가 없으면 쿼리 없이 주소와 경로만 돌려준다', () => {
    expect(currentPageLocation(location('?a=1'))).toBe('https://example.test/result');
  });
});
