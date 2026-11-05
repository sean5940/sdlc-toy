import type React from 'react';
import {
  toyVentureGoR302ClosureEmpty,
  toyVentureGoR302ClosureItem,
  toyVentureGoR302ClosureList,
  toyVentureGoR302PartialItem,
  toyVentureGoR302PartialList,
  uxKey,
} from './uxKeys';

const listLinePattern = /^(\d{4}-\d{2}-\d{2}(?: ~ \d{4}-\d{2}-\d{2})?)(?: (.+))?$/;

// 목록 줄 문구를 날짜 칸과 이름 칸으로 나눈다. 날짜로 시작하지 않으면 줄 전체를 이름 칸에 둔다.
function splitListLine(line: string): { dates: string; name: string } {
  const match = listLinePattern.exec(line);
  if (match === null) return { dates: '', name: line };
  return { dates: match[1] ?? '', name: match[2] ?? '' };
}

function ListRow(props: { line: string; itemKey: string; partial: boolean }): React.JSX.Element {
  const { dates, name } = splitListLine(props.line);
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
          {' '}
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
