import type { Metadata } from 'next';
import { AboutScreen } from '../../src/ui/screens';

export const metadata: Metadata = {
  title: '가족 연휴 계산기',
};

export default function AboutPage() {
  return <AboutScreen />;
}
