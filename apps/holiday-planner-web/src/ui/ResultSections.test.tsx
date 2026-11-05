import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScheduleLists } from './ResultSections';
import {
  byUxKey,
  toyVentureGoR302ClosureEmpty,
  toyVentureGoR302ClosureItem,
  toyVentureGoR302ClosureList,
  toyVentureGoR302PartialItem,
  toyVentureGoR302PartialList,
} from './uxKeys';

const closureTitle = '계산에 넣은 학교 휴업일';
const partialTitle = '일부 학년만 쉬는 날(계산에서 뺌)';

function mount(closureLines: string[], partialLines: string[]) {
  const { container } = render(<ScheduleLists closureLines={closureLines} partialLines={partialLines} />);
  const key = (uxKey: string) => container.querySelector<HTMLElement>(byUxKey(uxKey));
  const items = (uxKey: string) => Array.from(container.querySelectorAll<HTMLElement>(byUxKey(uxKey)));
  return { container, key, items };
}

describe('ScheduleLists 두 목록과 없음 안내', () => {
  it('두 목록에 줄이 있으면 제목 둘과 줄이 각자 목록 안에 보이고 없음 안내는 없다', () => {
    const { key, container } = mount(['2027-05-03 재량휴업일'], ['2027-05-04 학년 체험학습 휴업(1·2학년)']);

    const closureList = key(toyVentureGoR302ClosureList);
    const partialList = key(toyVentureGoR302PartialList);
    expect(closureList?.textContent).toContain(closureTitle);
    expect(closureList?.querySelector(byUxKey(toyVentureGoR302ClosureItem))?.textContent).toBe('2027-05-03 재량휴업일');
    expect(partialList?.textContent).toContain(partialTitle);
    expect(partialList?.querySelector(byUxKey(toyVentureGoR302PartialItem))?.textContent).toBe(
      '2027-05-04 학년 체험학습 휴업(1·2학년)',
    );
    expect(container.querySelector(byUxKey(toyVentureGoR302ClosureEmpty))).toBeNull();
  });

  it('휴업일 줄이 없고 일부 학년 줄만 있으면 휴업일 제목과 목록이 없다', () => {
    const { key, container } = mount([], ['2027-05-04 학년 체험학습 휴업(1·2학년)']);

    expect(key(toyVentureGoR302ClosureList)).toBeNull();
    expect(container.textContent).not.toContain(closureTitle);
    expect(key(toyVentureGoR302PartialList)?.textContent).toContain(partialTitle);
    expect(key(toyVentureGoR302ClosureEmpty)).toBeNull();
  });

  it('일부 학년 줄이 없고 휴업일 줄만 있으면 일부 학년 제목과 목록이 없다', () => {
    const { key, container } = mount(['2027-05-03 재량휴업일'], []);

    expect(key(toyVentureGoR302PartialList)).toBeNull();
    expect(container.textContent).not.toContain(partialTitle);
    expect(key(toyVentureGoR302ClosureList)?.textContent).toContain(closureTitle);
    expect(key(toyVentureGoR302ClosureEmpty)).toBeNull();
  });

  it('두 목록에 줄이 모두 없으면 없음 안내 하나만 보이고 두 제목은 없다', () => {
    const { key, container } = mount([], []);

    expect(key(toyVentureGoR302ClosureEmpty)?.textContent).toBe('계산 기간에 학교 휴업일이 없어요');
    expect(container.textContent).not.toContain(closureTitle);
    expect(container.textContent).not.toContain(partialTitle);
  });
});

describe('ScheduleLists 목록 줄의 날짜 칸과 이름 칸', () => {
  it('이어지는 휴업일 줄은 날짜 칸에 시작과 끝이 이름 칸에 행사 이름이 들어가고 요소 문구는 날짜 이름 한 줄이다', () => {
    const { items } = mount(['2027-07-23 ~ 2027-08-16 여름방학'], []);

    const row = items(toyVentureGoR302ClosureItem)[0];
    const [dateCell, nameCell] = Array.from(row?.children ?? []);
    expect(dateCell?.textContent).toBe('2027-07-23 ~ 2027-08-16');
    expect(nameCell?.textContent).toBe('여름방학');
    expect(row?.textContent).toBe('2027-07-23 ~ 2027-08-16 여름방학');
  });

  it('행사 이름이 없는 줄은 날짜만 보이고 문구 끝에 공백이 없다', () => {
    const { items } = mount(['2027-05-03'], []);

    const row = items(toyVentureGoR302ClosureItem)[0];
    expect(row?.textContent).toBe('2027-05-03');
    expect(row?.children).toHaveLength(1);
  });

  it('행사 이름이 없는 일부 학년 줄은 날짜 칸에 날짜가 이름 칸에 학년이 들어가고 요소 문구는 원문 줄과 같다', () => {
    const { items } = mount([], ['2027-05-04(1·2학년)']);

    const row = items(toyVentureGoR302PartialItem)[0];
    const [dateCell, nameCell] = Array.from(row?.children ?? []);
    expect(dateCell?.textContent).toBe('2027-05-04');
    expect(nameCell?.textContent).toBe('(1·2학년)');
    expect(row?.textContent).toBe('2027-05-04(1·2학년)');
  });
});
