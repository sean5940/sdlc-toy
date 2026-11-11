import type { Metadata } from 'next';
import { ReportScreen } from '../../src/ui/screens';

export const metadata: Metadata = {
  title: '가족 연휴 계산기',
};

export default function ReportPage() {
  return <ReportScreen />;
}
