import type { Metadata } from 'next';

export const dynamicParams = false;

export function generateStaticParams(): { schoolCode: string }[] {
  return [];
}

export function generateMetadata(): Metadata {
  return {};
}

export default function SchoolGuidePage() {
  return <div />;
}
