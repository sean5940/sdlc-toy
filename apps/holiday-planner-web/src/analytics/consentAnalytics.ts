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

interface QueuedEvent {
  name: string;
  params: AnalyticsParams;
  pageLocation: string;
}

export class ConsentGatedAnalytics implements PlannerAnalytics {
  private currentConsent: ConsentChoice | null;
  private queue: QueuedEvent[] = [];
  private readonly listeners = new Set<() => void>();
  private transport: AnalyticsTransport | null | undefined;
  private readonly store: PlannerStore;
  private readonly createTransport: () => AnalyticsTransport | null;
  private readonly pageLocation: () => string;

  constructor(options: {
    store: PlannerStore;
    createTransport: () => AnalyticsTransport | null;
    pageLocation?: () => string;
  }) {
    this.store = options.store;
    this.createTransport = options.createTransport;
    this.pageLocation = options.pageLocation ?? (() => currentPageLocation());
    this.currentConsent = options.store.loadConsent();
  }

  get consent(): ConsentChoice | null {
    return this.currentConsent;
  }

  logEvent(name: string, params: AnalyticsParams = {}): void {
    try {
      if (this.currentConsent === 'denied') return;
      const event = { name, params, pageLocation: this.pageLocation() };
      if (this.currentConsent === 'granted') this.deliver(event);
      else this.queue.push(event);
    } catch {
      // 지표 실패가 화면 흐름을 끊지 않게 삼킨다.
    }
  }

  setConsent(choice: ConsentChoice): void {
    this.store.saveConsent(choice);
    const changed = this.currentConsent !== choice;
    this.currentConsent = choice;
    const pending = this.queue;
    this.queue = [];
    if (choice === 'granted') pending.forEach((event) => this.deliver(event));
    if (!changed) return;
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch {
        // 구독자 하나의 예외가 나머지 알림을 막지 않게 삼킨다.
      }
    });
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private deliver(event: QueuedEvent): void {
    try {
      // 동의 뒤 처음 보낼 때 한 번만 만들고 결과(null 포함)를 기억한다.
      if (this.transport === undefined) this.transport = this.createTransport();
      this.transport?.send(event.name, event.params, event.pageLocation);
    } catch {
      // 전송 실패가 화면 흐름을 끊지 않게 삼킨다.
    }
  }
}

export function currentPageLocation(loc?: Location): string {
  const target = loc ?? (typeof window === 'undefined' ? undefined : window.location);
  if (!target) return '';
  const base = target.origin + target.pathname;
  return new URLSearchParams(target.search).has('sdlc_smoke') ? `${base}?sdlc_smoke=1` : base;
}

export class RecordingTransport implements AnalyticsTransport {
  readonly sent: Array<{ name: string; params: AnalyticsParams; pageLocation: string }> = [];

  send(name: string, params: AnalyticsParams, pageLocation: string): void {
    this.sent.push({ name, params, pageLocation });
  }
}
