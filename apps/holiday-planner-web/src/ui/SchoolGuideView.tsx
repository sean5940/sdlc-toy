import type React from 'react';
import type { GuideLines } from '../build/guideData';
import { dataDateText } from '../core/scheduleClassifier';
import type { School } from '../core/school';
import { ListRow } from './ResultSections';
import { GuideCalculator } from './screens';
import {
  toyVentureGoR306BreakItem,
  toyVentureGoR306BreakList,
  toyVentureGoR306ClosureItem,
  toyVentureGoR306ClosureList,
  toyVentureGoR306DataDate,
  toyVentureGoR306DataDateUnknown,
  toyVentureGoR306GuideEmpty,
  toyVentureGoR306PageTitle,
  toyVentureGoR306PartialItem,
  toyVentureGoR306PartialList,
  toyVentureGoR306SchoolNotice,
  uxKey,
} from './uxKeys';

// lines 가 없으면(메모리 앱) 자료 날짜와 목록 없이 제목, 공지 안내, 계산 묶음만 그린다.
// 휴업일 목록과 구간 목록이 모두 비면 두 목록 자리에 빈 안내 하나를 둔다. 일부 학년 목록은 그와 따로 보인다.
export function SchoolGuideView(props: { school: School; lines?: GuideLines }): React.JSX.Element {
  const { school, lines } = props;
  const isEmpty = lines !== undefined && lines.closures.length === 0 && lines.breaks.length === 0;
  return (
    <div className="mx-auto flex min-w-0 max-w-2xl flex-col gap-6">
      <h1 {...uxKey(toyVentureGoR306PageTitle)} className="text-2xl font-bold">
        {school.name} 재량휴업일과 방학
      </h1>
      {lines !== undefined ? (
        <p
          {...uxKey(lines.dataDate === null ? toyVentureGoR306DataDateUnknown : toyVentureGoR306DataDate)}
          className="max-w-full self-start break-words rounded-[4px] border-2 border-foreground px-2 py-1 text-sm font-bold tabular-nums"
        >
          {dataDateText(lines.dataDate)}
        </p>
      ) : null}
      {lines !== undefined && lines.closures.length > 0 ? (
        <section className="flex min-w-0 flex-col gap-2">
          <h2 className="text-lg font-bold">다가오는 재량휴업일·방학</h2>
          <ul {...uxKey(toyVentureGoR306ClosureList)} className="flex flex-col gap-2">
            {lines.closures.map((line) => (
              <ListRow key={line} line={line} itemKey={toyVentureGoR306ClosureItem} partial={false} />
            ))}
          </ul>
        </section>
      ) : null}
      {isEmpty ? <p {...uxKey(toyVentureGoR306GuideEmpty)}>다가오는 재량휴업일·방학 정보가 아직 없어요</p> : null}
      {lines !== undefined && lines.partials.length > 0 ? (
        <section {...uxKey(toyVentureGoR306PartialList)} className="flex min-w-0 flex-col gap-2">
          <h2 className="text-lg font-bold">일부 학년만 쉬는 날</h2>
          <p className="text-sm text-muted-foreground">학년마다 달라 구간 계산에서 뺐어요.</p>
          <ul className="flex flex-col gap-2">
            {lines.partials.map((line) => (
              <ListRow key={line} line={line} itemKey={toyVentureGoR306PartialItem} partial />
            ))}
          </ul>
        </section>
      ) : null}
      {lines !== undefined && lines.breaks.length > 0 ? (
        <section className="flex min-w-0 flex-col gap-2">
          <h2 className="text-lg font-bold">함께 쉬려면 필요한 연차</h2>
          <ul {...uxKey(toyVentureGoR306BreakList)} className="flex flex-col gap-1">
            {lines.breaks.map((line) => (
              <li key={line} {...uxKey(toyVentureGoR306BreakItem)} className="break-words">
                {line}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <p {...uxKey(toyVentureGoR306SchoolNotice)} className="text-sm">
        학교 공지로 날짜를 확인하세요
      </p>
      <GuideCalculator school={school} />
    </div>
  );
}
