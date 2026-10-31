import type { AnalyticsTransport } from './consentAnalytics';
import type { AnalyticsParams } from './events';

type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export function createGtagTransport(measurementId: string, doc: Document = document): AnalyticsTransport | null {
  if (measurementId.trim() === '') return null;

  let gtag: ((...args: unknown[]) => void) | null = null;

  // 첫 전송 때 한 번만 스크립트를 넣고 dataLayer 를 준비한다.
  function init(): (...args: unknown[]) => void {
    const win = doc.defaultView as GtagWindow;
    const layer = (win.dataLayer ??= []);
    // gtag.js 는 push 된 항목이 Arguments 객체여야 읽는다. 배열로 바꾸면 이벤트가 무시된다.
    win.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments);
    };
    const script = doc.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    doc.head.appendChild(script);
    win.gtag('js', new Date());
    win.gtag('config', measurementId, { send_page_view: false });
    return win.gtag;
  }

  return {
    send(name: string, params: AnalyticsParams, pageLocation: string): void {
      gtag ??= init();
      gtag('event', name, { ...params, page_location: pageLocation });
    },
  };
}
