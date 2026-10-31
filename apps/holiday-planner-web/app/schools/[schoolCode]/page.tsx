import type { Metadata } from 'next';

export const dynamicParams = false;

// 스텁이다. output: export 는 경로가 하나도 없으면 빌드를 멈춘다. 그러면 e2e 인수 테스트가 단언 전에 빌드에서 막혀
// red-first 를 판정하지 못한다. 실제 학교 목록은 안내 페이지 task 가 채운다.
export function generateStaticParams(): { schoolCode: string }[] {
  return [{ schoolCode: '0000000' }];
}

export function generateMetadata(): Metadata {
  return {};
}

export default function SchoolGuidePage() {
  return <div />;
}
