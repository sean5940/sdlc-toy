import type React from 'react';
import type { IsoDate } from '../core/calendarDate';
import type { School } from '../core/school';
import { GuideCalculator } from './screens';
import {
  toyVentureGoR306BreakItem,
  toyVentureGoR306BreakList,
  toyVentureGoR306ClosureItem,
  toyVentureGoR306ClosureList,
  toyVentureGoR306DataDate,
  toyVentureGoR306GuideEmpty,
  toyVentureGoR306PageTitle,
  toyVentureGoR306SchoolNotice,
  uxKey,
} from './uxKeys';

// lines 와 builtOn 이 없으면(메모리 앱) 기준일과 목록 없이 제목, 공지 안내, 계산 묶음만 그린다.
export function SchoolGuideView(props: {
  school: School;
  builtOn?: IsoDate;
  lines?: { closures: string[]; breaks: string[] };
}): React.JSX.Element {
  const { school, builtOn, lines } = props;
  const isEmpty = lines !== undefined && lines.closures.length === 0 && lines.breaks.length === 0;
  return (
    <div className="mx-auto flex min-w-0 max-w-2xl flex-col gap-6">
      <h1 {...uxKey(toyVentureGoR306PageTitle)} className="text-2xl font-bold">
        {school.name} 재량휴업일과 방학
      </h1>
      {builtOn !== undefined ? (
        <p {...uxKey(toyVentureGoR306DataDate)} className="text-sm text-muted-foreground">
          자료 기준일 {builtOn}
        </p>
      ) : null}
      {lines !== undefined && lines.closures.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">다가오는 재량휴업일·방학</h2>
          <ul {...uxKey(toyVentureGoR306ClosureList)} className="flex flex-col gap-1">
            {lines.closures.map((line) => (
              <li key={line} {...uxKey(toyVentureGoR306ClosureItem)}>
                {line}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {lines !== undefined && lines.breaks.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">함께 쉬려면 필요한 연차</h2>
          <ul {...uxKey(toyVentureGoR306BreakList)} className="flex flex-col gap-1">
            {lines.breaks.map((line) => (
              <li key={line} {...uxKey(toyVentureGoR306BreakItem)}>
                {line}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {isEmpty ? (
        <p {...uxKey(toyVentureGoR306GuideEmpty)}>다가오는 재량휴업일·방학 정보가 아직 없어요</p>
      ) : null}
      <p {...uxKey(toyVentureGoR306SchoolNotice)} className="text-sm">
        학교 공지로 날짜를 확인하세요
      </p>
      <GuideCalculator school={school} />
    </div>
  );
}
