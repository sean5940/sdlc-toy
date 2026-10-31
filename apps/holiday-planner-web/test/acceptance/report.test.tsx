import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR202ReportLink,
  toyVentureGoR204ReasonNotFit,
  toyVentureGoR204ReasonOther,
  toyVentureGoR204ReasonRequired,
  toyVentureGoR204ReasonWrongSchedule,
  toyVentureGoR204ReportDone,
  toyVentureGoR204ReportSubmitButton,
} from '../../src/ui/uxKeys';
import { expectPresent, leakStrings, openResult, text } from './acceptanceHelpers';

describe('학사일정 오류 신고', () => {
  it('TC-toy-venture-go-r2-013 신고는 사유 하나를 골라야 접수된다', async () => {
    const { container, user, api, navigated } = await openResult(2);

    await user.click(expectPresent(container, toyVentureGoR202ReportLink));
    expect(currentPath()).toBe('/report');
    expect(text(expectPresent(container, toyVentureGoR204ReasonWrongSchedule))).toBe('학사일정이 틀렸어요');
    expect(text(expectPresent(container, toyVentureGoR204ReasonNotFit))).toBe('추천이 우리 집과 맞지 않아요');
    expect(text(expectPresent(container, toyVentureGoR204ReasonOther))).toBe('기타');

    await user.click(expectPresent(container, toyVentureGoR204ReportSubmitButton));
    await waitFor(() => expect(container.querySelector('[data-ux-key="' + toyVentureGoR204ReasonRequired + '"]')).not.toBeNull());
    expect(api.calls.submitReport).toHaveLength(0);
    expect(text(expectPresent(container, toyVentureGoR204ReasonRequired))).toBe('사유를 하나 골라 주세요');

    await user.click(expectPresent(container, toyVentureGoR204ReasonNotFit));
    await user.click(expectPresent(container, toyVentureGoR204ReportSubmitButton));
    await waitFor(() => expect(container.querySelector('[data-ux-key="' + toyVentureGoR204ReportDone + '"]')).not.toBeNull());
    expect(api.calls.submitReport).toEqual(['not_fit']);
    expect(text(expectPresent(container, toyVentureGoR204ReportDone))).toBe('신고가 접수됐어요');

    const paths = [currentPath(), ...navigated].join('\n');
    for (const leak of leakStrings) expect(paths).not.toContain(leak);
  });
});
