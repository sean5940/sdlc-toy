import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import { PlannerOffline, PlannerServerError } from '../api/plannerApi';
import type { PlannerApi, ReportPayload, ReportReason } from '../api/plannerApi';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { PlannerProvider } from './PlannerProvider';
import { ReportScreen } from './screens';
import {
  byUxKey,
  toyVentureGoR204BackToResultLink,
  toyVentureGoR204ReasonNotFit,
  toyVentureGoR204ReasonOther,
  toyVentureGoR204ReasonRequired,
  toyVentureGoR204ReportDone,
  toyVentureGoR204ReportSubmitButton,
  toyVentureGoR204RequestError,
  toyVentureGoR204RetryButton,
} from './uxKeys';

type Outcome = 'ok' | 'offline' | 'server' | 'pending';

// 요청마다 outcomes 의 다음 값으로 끝난다. 'pending' 은 끝나지 않는 요청이다.
function mount(outcomes: Outcome[]) {
  const sent: ReportReason[] = [];
  const api: PlannerApi = {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async () => ({ scheduleEnd: null, schoolClosures: [], holidays: [] }),
    preregister: async () => {},
    submitReport: async (reason: ReportPayload | ReportReason) => {
      const outcome = outcomes[sent.length] ?? 'ok';
      sent.push(typeof reason === 'string' ? reason : reason.reason);
      if (outcome === 'offline') throw new PlannerOffline();
      if (outcome === 'server') throw new PlannerServerError(500);
      if (outcome === 'pending') await new Promise<void>(() => {});
    },
  };
  const paths: string[] = [];
  const store = createMemoryPlannerStore();
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  const view = render(
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: (path) => paths.push(path), replace: (path) => paths.push(path) }}
      today="2027-05-01"
    >
      <ReportScreen />
    </PlannerProvider>,
  );
  const key = (uxKey: string) => view.container.querySelector<HTMLElement>(byUxKey(uxKey));
  const need = (uxKey: string): HTMLElement => {
    const element = key(uxKey);
    if (element === null) throw new Error(`${uxKey} 가 화면에 없습니다`);
    return element;
  };
  const radioOf = (uxKey: string) => need(uxKey).querySelector('input') as HTMLInputElement;
  return { sent, paths, key, need, radioOf, user: userEvent.setup() };
}

describe('ReportScreen 사유 선택', () => {
  it('사유를 고르지 않고 신고 보내기를 누르면 요청 없이 안내가 보이고 첫 사유로 초점이 간다', async () => {
    const { sent, key, need, radioOf, user } = mount([]);

    await user.click(need(toyVentureGoR204ReportSubmitButton));
    await user.click(need(toyVentureGoR204ReportSubmitButton));

    expect(sent).toHaveLength(0);
    expect(need(toyVentureGoR204ReasonRequired).textContent).toBe('사유를 하나 골라 주세요');
    expect(document.activeElement).toBe(document.querySelector('input[type="radio"]'));
    // 안내는 버튼 위에 있다.
    const follows = need(toyVentureGoR204ReasonRequired).compareDocumentPosition(need(toyVentureGoR204ReportSubmitButton));
    expect(follows & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(need(toyVentureGoR204ReasonNotFit));
    expect(radioOf(toyVentureGoR204ReasonNotFit).checked).toBe(true);
    expect(key(toyVentureGoR204ReasonRequired)).toBeNull();
  });
});

describe('ReportScreen 보내기', () => {
  it('요청이 끝나기 전에 신고 보내기를 두 번 눌러도 요청은 한 번이고 버튼은 보내는 중으로 막힌다', async () => {
    const { sent, need, radioOf, user } = mount(['pending']);

    await user.click(need(toyVentureGoR204ReasonOther));
    await user.click(need(toyVentureGoR204ReportSubmitButton));
    await user.click(need(toyVentureGoR204ReportSubmitButton));

    const button = need(toyVentureGoR204ReportSubmitButton) as HTMLButtonElement;
    expect(sent).toEqual(['other']);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('보내는 중');
    expect(radioOf(toyVentureGoR204ReasonOther).checked).toBe(true);
  });

  it('서버가 실패하면 잠시 후 다시 시도해 달라는 안내가 보이고 고른 사유가 남는다', async () => {
    const { need, radioOf, user } = mount(['server']);

    await user.click(need(toyVentureGoR204ReasonNotFit));
    await user.click(need(toyVentureGoR204ReportSubmitButton));

    await waitFor(() => expect(need(toyVentureGoR204RequestError).textContent).toBe('잠시 후 다시 시도해 주세요'));
    expect(radioOf(toyVentureGoR204ReasonNotFit).checked).toBe(true);
  });

  it('연결이 끊기면 연결이 끊겼다는 안내가 보인다', async () => {
    const { need, user } = mount(['offline']);

    await user.click(need(toyVentureGoR204ReasonOther));
    await user.click(need(toyVentureGoR204ReportSubmitButton));

    await waitFor(() => expect(need(toyVentureGoR204RequestError).textContent).toBe('연결이 끊겼어요'));
  });

  it('실패한 뒤 다시 시도를 누르면 같은 사유로 다시 보내고 성공하면 접수 완료가 보인다', async () => {
    const { sent, need, user } = mount(['server', 'ok']);

    await user.click(need(toyVentureGoR204ReasonNotFit));
    await user.click(need(toyVentureGoR204ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR204RetryButton)).toBeTruthy());
    await user.click(need(toyVentureGoR204RetryButton));

    await waitFor(() => expect(need(toyVentureGoR204ReportDone).textContent).toBe('신고가 접수됐어요'));
    expect(sent).toEqual(['not_fit', 'not_fit']);
  });

  it('접수된 뒤 결과로 돌아가기를 누르면 결과 화면 경로로 이동한다', async () => {
    const { paths, need, user } = mount(['ok']);

    await user.click(need(toyVentureGoR204ReasonOther));
    await user.click(need(toyVentureGoR204ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR204BackToResultLink)).toBeTruthy());
    await user.click(need(toyVentureGoR204BackToResultLink));

    expect(paths).toEqual(['/result']);
  });
});
