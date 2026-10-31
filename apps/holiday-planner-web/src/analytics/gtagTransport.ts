// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { AnalyticsTransport } from './consentAnalytics';

export function createGtagTransport(measurementId: string, doc?: Document): AnalyticsTransport | null {
  return null;
}
