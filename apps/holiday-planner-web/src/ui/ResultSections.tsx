import type React from 'react';
import type { IsoDate } from '../core/calendarDate';
import { dataDateText } from '../core/scheduleClassifier';
import {
  toyVentureGoR302ClosureEmpty,
  toyVentureGoR302ClosureItem,
  toyVentureGoR302ClosureList,
  toyVentureGoR302DataDate,
  toyVentureGoR302DataDateUnknown,
  toyVentureGoR302PartialItem,
  toyVentureGoR302PartialList,
  toyVentureGoR302ReportLink,
  toyVentureGoR302SchoolNotice,
  uxKey,
} from './uxKeys';

// 이름 없는 일부 학년 줄은 날짜 바로 뒤에 「(1·2학년)」 이 공백 없이 붙어서 공백을 선택으로 두고 따로 잡는다.
const listLinePattern = /^(\d{4}-\d{2}-\d{2}(?: ~ \d{4}-\d{2}-\d{2})?)( ?)(.*)$/;

// 목록 줄 문구를 날짜 칸과 이름 칸으로 나눈다. 날짜로 시작하지 않으면 줄 전체를 이름 칸에 둔다.
// spaced 는 원문에 날짜와 이름 사이 공백이 있었는지다. 요소 문구가 원문 줄과 같게 그 공백만 되살린다.
function splitListLine(line: string): { dates: string; name: string; spaced: boolean } {
  const match = listLinePattern.exec(line);
  if (match === null) return { dates: '', name: line, spaced: false };
  return { dates: match[1] ?? '', name: match[3] ?? '', spaced: match[2] === ' ' };
}

// 학교별 안내 페이지도 같은 줄 모양을 쓴다. partial 이면 날짜를 점선 테두리 안에, 아니면 휴일 빨강 굵게 둔다.
export function ListRow(props: { line: string; itemKey: string; partial: boolean }): React.JSX.Element {
  const { dates, name, spaced } = splitListLine(props.line);
  return (
    <li {...uxKey(props.itemKey)} className="flex min-w-0 gap-2">
      <span className="w-[104px] shrink-0 tabular-nums">
        {props.partial ? (
          <span className="rounded-[4px] border border-dashed border-muted-foreground px-1">{dates}</span>
        ) : (
          <span className="font-bold text-destructive">{dates}</span>
        )}
      </span>
      {name === '' ? null : (
        <>
          {spaced ? ' ' : null}
          <span className="min-w-0 flex-1 break-words">{name}</span>
        </>
      )}
    </li>
  );
}

function ScheduleList(props: {
  title: string;
  lines: string[];
  listKey: string;
  itemKey: string;
  partial: boolean;
}): React.JSX.Element {
  return (
    <section {...uxKey(props.listKey)} className="flex min-w-0 flex-col gap-2">
      <h2 className="font-bold">{props.title}</h2>
      <ul className="flex flex-col gap-2">
        {props.lines.map((line) => (
          <ListRow key={line} line={line} itemKey={props.itemKey} partial={props.partial} />
        ))}
      </ul>
    </section>
  );
}

// 줄이 있는 목록만 제목과 함께 그린다. 두 목록이 모두 비면 없음 안내 한 줄만 둔다.
export function ScheduleLists(props: { closureLines: string[]; partialLines: string[] }): React.JSX.Element {
  const { closureLines, partialLines } = props;
  if (closureLines.length === 0 && partialLines.length === 0) {
    return <p {...uxKey(toyVentureGoR302ClosureEmpty)}>계산 기간에 학교 휴업일이 없어요</p>;
  }
  return (
    <>
      {closureLines.length > 0 ? (
        <ScheduleList
          title="계산에 넣은 학교 휴업일"
          lines={closureLines}
          listKey={toyVentureGoR302ClosureList}
          itemKey={toyVentureGoR302ClosureItem}
          partial={false}
        />
      ) : null}
      {partialLines.length > 0 ? (
        <ScheduleList
          title="일부 학년만 쉬는 날(계산에서 뺌)"
          lines={partialLines}
          listKey={toyVentureGoR302PartialList}
          itemKey={toyVentureGoR302PartialItem}
          partial
        />
      ) : null}
    </>
  );
}

// 자료 날짜 도장 아래에 공지 확인 안내와 신고 링크를 붙여 한 묶음으로 둔다. 적재 날짜를 모르면 확인 못 함 도장을 그린다.
export function SourceStamp(props: { dataLoadDate: IsoDate | null; onReportClick: () => void }): React.JSX.Element {
  const { dataLoadDate, onReportClick } = props;
  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <p
        {...uxKey(dataLoadDate === null ? toyVentureGoR302DataDateUnknown : toyVentureGoR302DataDate)}
        className="max-w-full break-words rounded-[4px] border-2 border-foreground px-2 py-1 text-sm font-bold tabular-nums"
      >
        {dataDateText(dataLoadDate)}
      </p>
      <p {...uxKey(toyVentureGoR302SchoolNotice)} className="text-sm">
        학교 공지로 날짜를 확인하세요
      </p>
      <a
        href="/report"
        onClick={(event) => {
          event.preventDefault();
          onReportClick();
        }}
        {...uxKey(toyVentureGoR302ReportLink)}
        className="text-sm underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        학사일정 오류 신고
      </a>
    </div>
  );
}
