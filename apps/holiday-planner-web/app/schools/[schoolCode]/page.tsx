import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { guideLines, loadGuideData } from '../../../src/build/guideData';
import { SchoolGuideView } from '../../../src/ui/SchoolGuideView';

export const dynamicParams = false;

// output: export 는 경로가 하나도 없으면 빌드를 멈춘다. fixture 없이 빌드하면 목록이 비는 것은
// 서버 갈래를 안내 페이지 task 가 채울 때까지 알려진 한계다.
export async function generateStaticParams(): Promise<{ schoolCode: string }[]> {
  const data = await loadGuideData();
  return data.schools.map((s) => ({ schoolCode: s.school.schoolCode }));
}

type PageProps = { params: Promise<{ schoolCode: string }> };

async function findEntry(params: PageProps['params']) {
  const { schoolCode } = await params;
  const data = await loadGuideData();
  const entry = data.schools.find((s) => s.school.schoolCode === schoolCode);
  if (!entry) notFound();
  return { entry, builtOn: data.builtOn };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { entry } = await findEntry(params);
  return { title: `${entry.school.name} 재량휴업일과 방학 - 가족 연휴 계산기` };
}

export default async function SchoolGuidePage({ params }: PageProps) {
  const { entry, builtOn } = await findEntry(params);
  return <SchoolGuideView school={entry.school} builtOn={builtOn} lines={guideLines(entry, builtOn)} />;
}
