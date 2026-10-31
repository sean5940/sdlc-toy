import type { Metadata } from 'next';
import { SchoolSearchScreen } from '../src/ui/screens';

export const metadata: Metadata = {
  title: '가족 연휴 계산기',
};

export default function HomePage() {
  return <SchoolSearchScreen />;
}
