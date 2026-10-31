import type { Metadata } from 'next';
import { loadGuideData } from '../../../src/build/guideData';

export const dynamicParams = false;

// output: export 는 경로가 하나도 없으면 빌드를 멈춘다. fixture 없이 빌드하면 목록이 비는 것은
// 서버 갈래를 안내 페이지 task 가 채울 때까지 알려진 한계다.
export async function generateStaticParams(): Promise<{ schoolCode: string }[]> {
  const data = await loadGuideData();
  return data.schools.map((s) => ({ schoolCode: s.school.schoolCode }));
}

export function generateMetadata(): Metadata {
  return {};
}

export default function SchoolGuidePage() {
  return <div />;
}
