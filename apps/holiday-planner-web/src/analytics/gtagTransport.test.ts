import { afterEach, describe, expect, it } from 'vitest';
import { createGtagTransport } from './gtagTransport';

type GtagWindow = Window & { dataLayer?: unknown[] };

function gtagScripts(): HTMLScriptElement[] {
  return Array.from(document.querySelectorAll<HTMLScriptElement>('script[src*="gtag/js?id="]'));
}

afterEach(() => {
  gtagScripts().forEach((script) => script.remove());
  delete (window as GtagWindow).dataLayer;
});

describe('createGtagTransport', () => {
  it('측정 ID 가 빈 문자열이면 null 을 돌려준다', () => {
    expect(createGtagTransport('', document)).toBeNull();
  });

  it('측정 ID 가 공백뿐이어도 null 을 돌려준다', () => {
    expect(createGtagTransport('   ', document)).toBeNull();
  });

  it('전송기를 만든 직후에는 gtag 스크립트를 넣지 않는다', () => {
    expect(createGtagTransport('g-unit-test', document)).not.toBeNull();
    expect(gtagScripts()).toHaveLength(0);
  });

  it('첫 전송 때 측정 ID 를 담은 gtag 스크립트 하나를 넣는다', () => {
    const transport = createGtagTransport('g-unit-test', document)!;
    transport.send('plan_calculated', { leave_days: 2 }, 'https://test.local/');
    const scripts = gtagScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe('https://www.googletagmanager.com/gtag/js?id=g-unit-test');
  });

  it('두 번 전송해도 gtag 스크립트는 하나다', () => {
    const transport = createGtagTransport('g-unit-test', document)!;
    transport.send('plan_calculated', {}, 'https://test.local/');
    transport.send('pricing_view', {}, 'https://test.local/pricing');
    expect(gtagScripts()).toHaveLength(1);
  });

  it('첫 전송은 js, config(send_page_view 끔), event 순서로 dataLayer 에 Arguments 꼴로 쌓는다', () => {
    const transport = createGtagTransport('g-unit-test', document)!;
    transport.send('plan_calculated', { leave_days: 2 }, 'https://test.local/result');
    const layer = (window as GtagWindow).dataLayer as unknown[][];
    expect(layer).toHaveLength(3);
    expect(Object.prototype.toString.call(layer[0])).toBe('[object Arguments]');
    expect(layer.map((entry) => entry[0])).toEqual(['js', 'config', 'event']);
    expect(Array.from(layer[1])).toEqual(['config', 'g-unit-test', { send_page_view: false }]);
    expect(Array.from(layer[2])).toEqual([
      'event',
      'plan_calculated',
      { leave_days: 2, page_location: 'https://test.local/result' },
    ]);
  });
});
