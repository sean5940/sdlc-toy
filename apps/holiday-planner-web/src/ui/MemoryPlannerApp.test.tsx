import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import type { School } from '../core/school';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { AppFrame } from './AppFrame';
import { MemoryPlannerApp, currentPath } from './MemoryPlannerApp';
import { PlannerProvider } from './PlannerProvider';
import { byUxKey } from './uxKeys';

const api: PlannerApi = {
  searchSchools: async () => [],
  lookupSchool: async () => null,
  fetchCalendar: async () => ({ scheduleEnd: null, schoolClosures: [], holidays: [] }),
  preregister: async () => {},
  submitReport: async () => {},
};

const analytics: PlannerAnalytics = {
  logEvent: () => {},
  consent: null,
  setConsent: () => {},
  subscribe: () => () => {},
};

const guideSchool: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

function mount(initialPath: string, onNavigate?: (path: string) => void) {
  return render(
    <MemoryPlannerApp
      api={api}
      store={createMemoryPlannerStore()}
      analytics={analytics}
      today="2027-05-01"
      initialPath={initialPath}
      guideSchool={guideSchool}
      onNavigate={onNavigate}
    />,
  );
}

// /result 와 /report 는 계산 결과가 없으면 첫 화면으로 돌려보내므로 아래 따로 본다.
const screens = [
  { path: '/', number: '01' },
  { path: '/about', number: '05' },
  { path: '/schools/7010001', number: '06' },
];

describe('MemoryPlannerApp 의 공통 머리글과 바닥글', () => {
  it.each(screens)('$path 에서 열면 서비스 이름과 서비스 안내 링크가 $number 번 화면 Key 를 단다', ({ path, number }) => {
    const { container } = mount(path);

    const name = container.querySelector(byUxKey(`ux.toy_venture_go_r3.${number}.service_name`));
    const guide = container.querySelector(byUxKey(`ux.toy_venture_go_r3.${number}.service_guide_link`));
    expect(name?.textContent).toBe('가족 연휴 계산기');
    expect(guide?.textContent).toBe('서비스 안내');
  });

  it.each(screens)('$path 에서 열면 현재 경로가 $path 로 읽힌다', ({ path }) => {
    mount(path);

    expect(currentPath()).toBe(path);
  });

  it('계산 결과 없이 /result 로 열면 첫 화면으로 돌아가 01 번 화면 Key 를 단다', () => {
    const { container } = mount('/result');

    expect(currentPath()).toBe('/');
    expect(container.querySelector(byUxKey('ux.toy_venture_go_r3.01.service_name'))?.textContent).toBe('가족 연휴 계산기');
  });

  it('계산 결과 없이 /report 로 열면 첫 화면으로 돌아간다', () => {
    const { container } = mount('/report');

    expect(currentPath()).toBe('/');
    expect(container.querySelector(byUxKey('ux.toy_venture_go_r3.01.service_name'))?.textContent).toBe('가족 연휴 계산기');
  });

  it('바닥글 서비스 안내를 누르면 서비스 안내 경로로 이동하고 이동 알림을 한 번 받는다', async () => {
    const onNavigate = vi.fn();
    const { container } = mount('/', onNavigate);
    expect(onNavigate).not.toHaveBeenCalled();

    await userEvent.click(container.querySelector(byUxKey('ux.toy_venture_go_r3.01.service_guide_link')) as Element);

    expect(currentPath()).toBe('/about');
    expect(onNavigate.mock.calls).toEqual([['/about']]);
  });

  it.each([...screens, { path: '/nowhere', number: '01' }])(
    '$path 에서 열면 바닥글에 개인정보처리방침과 운영자 정보 링크가 하나씩 보이고 화면 Key 를 달지 않는다',
    ({ path }) => {
      const { container } = mount(path);

      const privacy = container.querySelectorAll('footer a[href="/privacy"]');
      const operator = container.querySelectorAll('footer a[href="/operator"]');
      expect(privacy).toHaveLength(1);
      expect(privacy[0].textContent).toBe('개인정보처리방침');
      expect(privacy[0].hasAttribute('data-ux-key')).toBe(false);
      expect(operator).toHaveLength(1);
      expect(operator[0].textContent).toBe('운영자 정보');
      expect(operator[0].hasAttribute('data-ux-key')).toBe(false);
    },
  );

  it('결과 화면 틀을 직접 그리면 바닥글에 개인정보처리방침과 운영자 정보 링크가 하나씩 보이고 서비스 안내 Key 는 그대로다', () => {
    const { container } = render(
      <PlannerProvider
        api={api}
        store={createMemoryPlannerStore()}
        analytics={analytics}
        navigator={{ push: () => {}, replace: () => {} }}
        today="2027-05-01"
      >
        <AppFrame path="/result">
          <div />
        </AppFrame>
      </PlannerProvider>,
    );

    expect(container.querySelectorAll('footer a[href="/privacy"]')).toHaveLength(1);
    expect(container.querySelectorAll('footer a[href="/operator"]')).toHaveLength(1);
    expect(container.querySelector(byUxKey('ux.toy_venture_go_r3.02.service_guide_link'))?.textContent).toBe('서비스 안내');
  });

  it('머리글 서비스 이름을 누르면 첫 화면으로 돌아가고 이동 알림을 한 번 받는다', async () => {
    const onNavigate = vi.fn();
    const { container } = mount('/about', onNavigate);

    await userEvent.click(container.querySelector(byUxKey('ux.toy_venture_go_r3.05.service_name')) as Element);

    expect(currentPath()).toBe('/');
    expect(onNavigate.mock.calls).toEqual([['/']]);
  });
});
