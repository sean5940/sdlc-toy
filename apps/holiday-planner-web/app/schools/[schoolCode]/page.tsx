import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteUrl } from '../../../src/build/apiOrigin';
import { guideLines, loadGuideData } from '../../../src/build/guideData';
import { guideMetadata, guideSchoolLabel, guideWebPageJsonLd } from '../../../src/build/seo';
import { JsonLd } from '../../../src/ui/JsonLd';
import { SchoolGuideView } from '../../../src/ui/SchoolGuideView';

export const dynamicParams = false;

// output: export 는 경로가 하나도 없으면 빌드를 멈춘다. 서버 갈래는 대상 학교가 없으면
// loadGuideData 에서 먼저 던지므로 빈 목록이 여기까지 오지 않는다.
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
  return { entry, builtOn: data.builtOn, label: guideSchoolLabel(data.schools, schoolCode) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { entry, label } = await findEntry(params);
  return guideMetadata(label, entry.school.schoolCode);
}

export default async function SchoolGuidePage({ params }: PageProps) {
  const { entry, builtOn, label } = await findEntry(params);
  return (
    <>
      <JsonLd data={guideWebPageJsonLd(siteUrl(), entry.school, builtOn, label)} />
      <SchoolGuideView school={entry.school} lines={guideLines(entry, builtOn)} />
    </>
  );
}
