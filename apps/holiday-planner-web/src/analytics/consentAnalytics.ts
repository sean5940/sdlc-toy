// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { PlannerStore, ConsentChoice } from '../storage/plannerStore';
import type { AnalyticsParams } from './events';

export interface AnalyticsTransport {
  send(name: string, params: AnalyticsParams, pageLocation: string): void;
}

export interface PlannerAnalytics {
  logEvent(name: string, params?: AnalyticsParams): void;
  readonly consent: ConsentChoice | null;
  setConsent(choice: ConsentChoice): void;
  subscribe(listener: () => void): () => void;
}

export class ConsentGatedAnalytics implements PlannerAnalytics {
  readonly consent: ConsentChoice | null = null;

  constructor(options: {
    store: PlannerStore;
    createTransport: () => AnalyticsTransport | null;
    pageLocation?: () => string;
  }) {}

  logEvent(name: string, params?: AnalyticsParams): void {}

  setConsent(choice: ConsentChoice): void {}

  subscribe(listener: () => void): () => void {
    return () => {};
  }
}

export function currentPageLocation(loc?: Location): string {
  return '';
}

export class RecordingTransport implements AnalyticsTransport {
  readonly sent: Array<{ name: string; params: AnalyticsParams; pageLocation: string }> = [];

  send(name: string, params: AnalyticsParams, pageLocation: string): void {}
}
