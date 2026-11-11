import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { GuideLines } from '../build/guideData';
import type { School } from '../core/school';
import { SchoolGuideView } from './SchoolGuideView';
import {
  byUxKey,
  toyVentureGoR306BreakItem,
  toyVentureGoR306ClosureItem,
  toyVentureGoR306DataDate,
  toyVentureGoR306DataDateUnknown,
  toyVentureGoR306GuideEmpty,
  toyVentureGoR306PartialItem,
  toyVentureGoR306PartialList,
  toyVentureGoR306SchoolNotice,
} from './uxKeys';

// 계산 묶음은 PlannerProvider 가 있어야 돈다. 이 시험은 안내 본문만 보므로 빈 묶음으로 바꾼다.
vi.mock('./screens', () => ({ GuideCalculator: () => null }));

const school = { name: '예시초등학교', schoolCode: '7010001' } as School;

const fullLines: GuideLines = {
  closures: ['2027-05-03 재량휴업일'],
  partials: ['2027-05-04 학년 체험학습 휴업(1·2학년)'],
  breaks: ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'],
  dataDate: '2027-04-28',
};

function mount(lines?: GuideLines) {
  const { container } = render(<SchoolGuideView school={school} lines={lines} />);
  const key = (uxKey: string) => container.querySelector<HTMLElement>(byUxKey(uxKey));
  const texts = (uxKey: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(byUxKey(uxKey))).map((el) => el.textContent);
  return { container, key, texts };
}

describe('SchoolGuideView 안내 본문', () => {
  it('세 목록과 자료 날짜 도장이 있으면 각 줄이 원문 줄 그대로 보이고 빈 안내는 없다', () => {
    const { key, texts } = mount(fullLines);

    expect(key(toyVentureGoR306DataDate)?.textContent).toBe('NEIS 자료 2027-04-28 기준');
    expect(key(toyVentureGoR306DataDateUnknown)).toBeNull();
    expect(texts(toyVentureGoR306ClosureItem)).toEqual(['2027-05-03 재량휴업일']);
    const partialList = key(toyVentureGoR306PartialList);
    expect(partialList?.textContent).toContain('일부 학년만 쉬는 날');
    expect(partialList?.textContent).toContain('학년마다 달라 구간 계산에서 뺐어요.');
    expect(texts(toyVentureGoR306PartialItem)).toEqual(['2027-05-04 학년 체험학습 휴업(1·2학년)']);
    expect(texts(toyVentureGoR306BreakItem)).toEqual(['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요']);
    expect(key(toyVentureGoR306GuideEmpty)).toBeNull();
  });

  it('휴업일 줄의 날짜는 휴일 빨강 굵게, 일부 학년 줄의 날짜는 점선 테두리 안에 있다', () => {
    const { key } = mount(fullLines);

    const closureDate = key(toyVentureGoR306ClosureItem)?.querySelector('span span');
    expect(closureDate?.textContent).toBe('2027-05-03');
    expect(closureDate?.className).toContain('text-destructive');
    expect(closureDate?.className).toContain('font-bold');
    const partialDate = key(toyVentureGoR306PartialItem)?.querySelector('span span');
    expect(partialDate?.textContent).toBe('2027-05-04');
    expect(partialDate?.className).toContain('border-dashed');
  });

  it('일부 학년 날이 없으면 일부 학년 목록은 제목까지 없다', () => {
    const { key, container } = mount({ ...fullLines, partials: [] });

    expect(key(toyVentureGoR306PartialList)).toBeNull();
    expect(container.textContent).not.toContain('일부 학년만 쉬는 날');
    expect(container.textContent).not.toContain('학년마다 달라');
  });

  it('자료 날짜가 null 이면 확인 못 함 도장만 보이고 NEIS 자료 글자가 없다', () => {
    const { key, container } = mount({ ...fullLines, dataDate: null });

    expect(key(toyVentureGoR306DataDateUnknown)?.textContent).toBe('자료 날짜를 확인하지 못했어요');
    expect(key(toyVentureGoR306DataDate)).toBeNull();
    expect(container.textContent).not.toContain('NEIS 자료');
  });

  it('휴업일 목록과 구간 목록이 모두 비면 빈 안내 하나가 보이고 일부 학년 목록은 따로 남는다', () => {
    const { key, texts, container } = mount({ ...fullLines, closures: [], breaks: [] });

    expect(texts(toyVentureGoR306GuideEmpty)).toEqual(['다가오는 재량휴업일·방학 정보가 아직 없어요']);
    expect(Array.from(container.querySelectorAll('h2')).map((h) => h.textContent)).toEqual(['일부 학년만 쉬는 날']);
    expect(texts(toyVentureGoR306ClosureItem)).toEqual([]);
    expect(texts(toyVentureGoR306BreakItem)).toEqual([]);
    expect(texts(toyVentureGoR306PartialItem)).toEqual(['2027-05-04 학년 체험학습 휴업(1·2학년)']);
    expect(key(toyVentureGoR306SchoolNotice)).not.toBeNull();
  });

  it('휴업일 목록만 비고 구간이 있으면 빈 안내가 없다', () => {
    const { key } = mount({ ...fullLines, closures: [] });

    expect(key(toyVentureGoR306GuideEmpty)).toBeNull();
  });

  it('목록 자료가 없으면(메모리 앱) 도장·목록·빈 안내 없이 공지 안내만 보인다', () => {
    const { key, texts } = mount();

    expect(key(toyVentureGoR306DataDate)).toBeNull();
    expect(key(toyVentureGoR306DataDateUnknown)).toBeNull();
    expect(key(toyVentureGoR306GuideEmpty)).toBeNull();
    expect(texts(toyVentureGoR306ClosureItem)).toEqual([]);
    expect(key(toyVentureGoR306SchoolNotice)?.textContent).toBe('학교 공지로 날짜를 확인하세요');
  });
});
